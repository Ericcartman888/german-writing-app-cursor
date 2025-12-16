import { getAIClient } from '@/lib/ai/utils';
import { callLLMWithRetry } from '@/lib/ai/llm-with-retry';
import { B1_PRE_ANALYSIS_PROMPT } from '@/lib/ai/prompt-engine';
import { B1EssayInput, B1PreAnalysisResult } from './types';

export async function preAnalysisB1(input: B1EssayInput, traceId?: string): Promise<B1PreAnalysisResult> {
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/921b983f-7387-4562-9cf6-799362b1c98b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/scoring/b1/preAnalysisB1.ts:5',message:'Pre-analysis entry',data:{textLength:input.text.length},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
    // #endregion
    const client = getAIClient();
    const prompt = B1_PRE_ANALYSIS_PROMPT(input.topic);

    try {
        console.log(`[PRE_ANALYSIS][${traceId || 'unknown'}] Starting LLM call`);
        
        const result = await callLLMWithRetry<any>({
            client,
            model: process.env.AI_MODEL || 'glm-4',
            systemPrompt: prompt,
            userContent: input.text,
            temperature: 0.1,
            timeout: 15000, // 预分析可以更快
            maxRetries: 1, // 预分析失败影响较小，只重试1次
            traceId: traceId || 'unknown'
        });

        if (!result.success || !result.data) {
            console.warn(`[PRE_ANALYSIS][${traceId || 'unknown'}] LLM call failed, using defaults`);
            return {
                isGerman: true,
                mixingRatio: "unknown",
                themaVerfehlt: false,
                coverageRatio: 0.5
            };
        }

        const json = result.data;

        // Strict Debug Validation
        if (!json || typeof json.coverageRatio !== 'number') {
            console.warn(`[PRE_ANALYSIS][${traceId || 'unknown'}] Validation failed, using defaults`);
            return {
                isGerman: true,
                mixingRatio: "unknown",
                themaVerfehlt: false,
                coverageRatio: 0.5
            };
        }

        const preResult = {
            isGerman: typeof json.isGerman === 'boolean' ? json.isGerman : true,
            mixingRatio: json.mixingRatio || "unknown",
            themaVerfehlt: typeof json.themaVerfehlt === 'boolean' ? json.themaVerfehlt : false,
            coverageRatio: typeof json.coverageRatio === 'number' ? json.coverageRatio : 0.5,
        };
        
        console.log(`[PRE_ANALYSIS][${traceId || 'unknown'}] Success`);
        return preResult;
    } catch (error: any) {
        console.error(`[PRE_ANALYSIS][${traceId || 'unknown'}] Error:`, error);
        // Fail safe default
        return {
            isGerman: true,
            mixingRatio: "unknown",
            themaVerfehlt: false,
            coverageRatio: 0.5
        };
    }
}
