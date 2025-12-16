import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getAIClient, cleanAndParseJSON } from '@/lib/ai/utils';
import { generateSystemPrompt } from '@/lib/ai/prompt-engine';
import {
    GradeEssayRequest,
    GradeEssayResponse,
    NormalizedResult,
    ExamType,
    EvaluationStatus,
    generateTraceId
} from '@/lib/schema';

// ------------------------------------------------------------------
// 辅助函数
// ------------------------------------------------------------------

/** 统一词数统计 */
function countWords(text: string): number {
    const trimmed = text.trim();
    if (!trimmed) return 0;
    return trimmed.replace(/\n+/g, ' ').split(/\s+/).filter(Boolean).length;
}

/** 解析题目中的字数要求 (如 "100-120") */
function parseWordRequirement(topic: string): { min: number | null; max: number | null } | null {
    if (!topic) return null;
    const match = topic.match(/(\d+)\s*[-–~到]\s*(\d+)/);
    if (!match) return null;
    const min = parseInt(match[1], 10);
    const max = parseInt(match[2], 10);
    if (Number.isNaN(min) || Number.isNaN(max)) return null;
    return { min, max };
}

/** 根据字数计算 Task 上限 (规则：字数不够扣分) */
function getTaskUpperBound(
    wordCount: number,
    requirement: { min: number | null; max: number | null } | null
): number {
    if (!requirement || requirement.min == null || requirement.max == null) {
        return 30; // 满分 30 (Goethe) 或 5 (TELC) - 这里先不做严格限制
    }
    const { min } = requirement;
    if (wordCount <= 0) return 0;
    // 简单逻辑：如果少于最低要求的 80%，则扣分预警 (这里只做标记，具体由 AI 给分)
    return 100;
}

// ------------------------------------------------------------------
// 主逻辑
// ------------------------------------------------------------------

export async function POST(request: NextRequest) {
    // 生成Trace ID
    const traceId = generateTraceId();
    console.log(`[API_GRADE][${traceId}] Request received`);
    
    try {
        const body = await request.json() as GradeEssayRequest;
        console.log(`[API_GRADE][${traceId}] Body parsed`, { 
            hasText: !!body.text, 
            hasTopic: !!body.topic,
            examType: body.examType 
        });
        // #region agent log
        fetch('http://127.0.0.1:7243/ingest/921b983f-7387-4562-9cf6-799362b1c98b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/grade/route.ts:55',message:'Request body parsed',data:{hasText:!!body.text,hasTopic:!!body.topic,hasLevel:!!body.level,examType:body.examType},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
        // #endregion
        const { text, topic, level, feedbackLanguage = 'zh' } = body;

        // Default to Goethe B1 if generic
        const examType: ExamType = (body.examType === 'telc_b1' || body.examType === 'goethe_b1')
            ? body.examType
            : 'goethe_b1';

        if (!text || !topic || !level) {
            console.error(`[API_GRADE][${traceId}] Validation failed: missing fields`);
            return NextResponse.json({
                success: false,
                status: 'FAILED_FINAL' as EvaluationStatus,
                trace_id: traceId,
                error: 'Missing required fields: text, topic, level'
            }, { status: 400 });
        }

        // 1. Execution Pipeline V2.1
        console.log(`[API_GRADE][${traceId}] Starting pipeline execution`);
        const { evaluateB1Essay } = await import('@/lib/scoring/b1/evaluationPipeline');
        
        let pipelineResult;
        let pipelineStatus: EvaluationStatus = 'SUCCESS';
        let warnings: string[] = [];
        
        try {
            pipelineResult = await evaluateB1Essay({ text, topic, feedbackLanguage }, traceId);
            console.log(`[API_GRADE][${traceId}] Pipeline completed successfully`);
        } catch (error: any) {
            console.error(`[API_GRADE][${traceId}] Pipeline failed:`, error.message);
            pipelineStatus = error.message?.includes('timeout') || error.message?.includes('network') 
                ? 'FAILED_RETRYABLE' 
                : 'FAILED_FINAL';
            
            // 如果是可重试错误，返回给前端
            if (pipelineStatus === 'FAILED_RETRYABLE') {
                return NextResponse.json({
                    success: false,
                    status: pipelineStatus,
                    trace_id: traceId,
                    error: error.message || 'Pipeline execution failed',
                    retry_message: '网络或服务暂时不可用，请稍后重试'
                }, { status: 500 });
            }
            
            // 最终失败
            return NextResponse.json({
                success: false,
                status: 'FAILED_FINAL',
                trace_id: traceId,
                error: error.message || '批改失败，请稍后重试或联系客服'
            }, { status: 500 });
        }
        // #region agent log
        fetch('http://127.0.0.1:7243/ingest/921b983f-7387-4562-9cf6-799362b1c98b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/grade/route.ts:72',message:'Pipeline result received',data:{hasScores:!!pipelineResult?.scores,hasErrors:!!pipelineResult?.sentence_errors,hasLanguageDetection:!!pipelineResult?.language_detection,hasTopicRelevance:!!pipelineResult?.topic_relevance,hasExaminerFeedback:!!pipelineResult?.examiner_feedback},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
        // #endregion

        // 2. Data Normalization
        const wordCount = countWords(text);

        // Destructure pipeline result
        // #region agent log
        fetch('http://127.0.0.1:7243/ingest/921b983f-7387-4562-9cf6-799362b1c98b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/grade/route.ts:77',message:'Before destructuring',data:{pipelineResultKeys:Object.keys(pipelineResult||{}),hasScores:!!pipelineResult?.scores},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
        // #endregion
        const { scores, sentence_errors, language_detection, topic_relevance, examiner_feedback } = pipelineResult;
        // #region agent log
        fetch('http://127.0.0.1:7243/ingest/921b983f-7387-4562-9cf6-799362b1c98b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/grade/route.ts:78',message:'After destructuring',data:{hasScores:!!scores,hasSentenceErrors:!!sentence_errors,hasLanguageDetection:!!language_detection,hasTopicRelevance:!!topic_relevance,hasExaminerFeedback:!!examiner_feedback},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
        // #endregion

        // Map to Goethe Structure
        const goetheScore = {
            total_score: scores.total,
            task_achievement: scores.task,
            coherence_structure: scores.coherence,
            vocabulary_range: scores.range,
            grammar_accuracy: scores.accuracy
        };

        // Map to TELC Structure
        const telcTask = Math.round((scores.task / 30) * 5);
        const telcStructure = Math.round((scores.coherence / 25) * 5);
        const telcLanguage = Math.round(((scores.range + scores.accuracy) / 45) * 5);
        const telcTotal = telcTask + telcStructure + telcLanguage;

        const telcScore = {
            total: telcTotal,
            task: telcTask,
            structure: telcStructure,
            language: telcLanguage
        };

        // Determine Converted Score
        const convertedScore = examType === 'telc_b1'
            ? Math.round((telcTotal / 15) * 100)
            : scores.total;

        // Construct Normalized Result
        const normalized: NormalizedResult = {
            exam_type: examType,
            level: 'B1',
            topic,
            text,
            word_count: wordCount,
            word_requirement: null,
            task_upper_bound: 30,

            is_german: language_detection.is_german,
            detected_language: 'de',

            topic_analysis: {
                is_off_topic: topic_relevance.is_off_topic,
                reason: topic_relevance.reason,
                missed_aspects: topic_relevance.missed_points || []
            },

            scores: {
                task_completion: examType === 'telc_b1' ? telcTask : scores.task,
                raw_task_completion: scores.task,
                coherence: scores.coherence,
                range: scores.range,
                accuracy: scores.accuracy
            },
            // AI 返回是具体结构
            converted_score_100: convertedScore,

            // Goethe 结构
            official_score_goethe_100: goetheScore,
            official_score_telc_15: telcScore,

            examiner_comment: examiner_feedback.summary || "No comment",
            teacher_feedback: {
                summary: examiner_feedback.summary,
                error_summary: {
                    total_errors: sentence_errors.length,
                    spelling_errors: 0,
                    grammar_errors: sentence_errors.length,
                    syntax_errors: 0,
                    vocabulary_errors: 0
                },
                errors_detailed: sentence_errors.map(e => ({
                    type: e.type,
                    position: e.position,
                    original: e.original,
                    correction: e.correction,
                    explanation: e.explanation
                })),
                feedback: examiner_feedback.summary,
                suggestions: examiner_feedback.improvement_suggestions || []
            }
        };

        // 6. Persistence
        // #region agent log
        fetch('http://127.0.0.1:7243/ingest/921b983f-7387-4562-9cf6-799362b1c98b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/grade/route.ts:162',message:'Before Supabase save',data:{hasSupabaseUrl:!!process.env.NEXT_PUBLIC_SUPABASE_URL,hasSupabaseKey:!!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'})}).catch(()=>{});
        // #endregion
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
        let savedData = null;

        if (supabaseUrl && supabaseKey) {
            const supabase = createClient(supabaseUrl, supabaseKey);
            const { data, error } = await supabase
                .from('essays')
                .insert({
                    text,
                    topic,
                    level,
                    grading_result: JSON.stringify(normalized),
                    created_at: new Date().toISOString(),
                })
                .select()
                .single();

            if (!error) {
                savedData = data;
                // #region agent log
                fetch('http://127.0.0.1:7243/ingest/921b983f-7387-4562-9cf6-799362b1c98b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/grade/route.ts:180',message:'Supabase save success',data:{hasData:!!data},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'})}).catch(()=>{});
                // #endregion
            } else {
                // #region agent log
                fetch('http://127.0.0.1:7243/ingest/921b983f-7387-4562-9cf6-799362b1c98b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/grade/route.ts:182',message:'Supabase save error',data:{errorMessage:error?.message,errorCode:error?.code},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'})}).catch(()=>{});
                // #endregion
                console.error('Supabase Error:', error);
            }
        }

        // 7. Response
        console.log(`[API_GRADE][${traceId}] Preparing response`, { 
            status: pipelineStatus,
            hasData: !!normalized 
        });
        
        const response: GradeEssayResponse = {
            success: true,
            status: pipelineStatus,
            trace_id: traceId,
            examType,
            data: { ...normalized, debug_scores: scores } as any,
            saved: savedData,
            warnings: warnings.length > 0 ? warnings : undefined
        };

        return NextResponse.json(response);

    } catch (error: any) {
        console.error(`[API_GRADE][${traceId}] Unhandled error:`, error);
        return NextResponse.json({
            success: false,
            status: 'FAILED_FINAL' as EvaluationStatus,
            trace_id: traceId,
            error: 'Internal Server Error',
            details: error.message
        }, { status: 500 });
    }
}
