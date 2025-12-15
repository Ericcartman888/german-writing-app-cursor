import { getAIClient, cleanAndParseJSON } from '@/lib/ai/utils';
import { B1_PRE_ANALYSIS_PROMPT } from '@/lib/ai/prompt-engine';
import { B1EssayInput, B1PreAnalysisResult } from './types';

export async function preAnalysisB1(input: B1EssayInput): Promise<B1PreAnalysisResult> {
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/921b983f-7387-4562-9cf6-799362b1c98b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/scoring/b1/preAnalysisB1.ts:5',message:'Pre-analysis entry',data:{textLength:input.text.length},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
    // #endregion
    const client = getAIClient();
    const prompt = B1_PRE_ANALYSIS_PROMPT(input.topic);

    try {
        // #region agent log
        fetch('http://127.0.0.1:7243/ingest/921b983f-7387-4562-9cf6-799362b1c98b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/scoring/b1/preAnalysisB1.ts:10',message:'Before pre-analysis AI call',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
        // #endregion
        const completion = await client.chat.completions.create({
            model: process.env.AI_MODEL || 'glm-4',
            messages: [
                { role: "system", content: prompt },
                { role: "user", content: input.text }
            ],
            temperature: 0.1,
        });
        // #region agent log
        fetch('http://127.0.0.1:7243/ingest/921b983f-7387-4562-9cf6-799362b1c98b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/scoring/b1/preAnalysisB1.ts:19',message:'Pre-analysis AI call completed',data:{hasContent:!!completion.choices[0]?.message?.content},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
        // #endregion

        const raw = completion.choices[0].message.content || "{}";
        const json = cleanAndParseJSON(raw);
        // #region agent log
        fetch('http://127.0.0.1:7243/ingest/921b983f-7387-4562-9cf6-799362b1c98b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/scoring/b1/preAnalysisB1.ts:22',message:'Pre-analysis JSON parsed',data:{hasJson:!!json,hasCoverageRatio:typeof json?.coverageRatio==='number'},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B,C'})}).catch(()=>{});
        // #endregion

        // Strict Debug Validation
        if (!json || typeof json.coverageRatio !== 'number') {
            // #region agent log
            fetch('http://127.0.0.1:7243/ingest/921b983f-7387-4562-9cf6-799362b1c98b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/scoring/b1/preAnalysisB1.ts:23',message:'Pre-analysis validation failed',data:{hasJson:!!json,hasCoverageRatio:typeof json?.coverageRatio==='number',rawPreview:raw.substring(0,200)},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
            // #endregion
            throw new Error("PreAnalysis Failed. Raw Output: " + raw);
        }

        const result = {
            isGerman: typeof json.isGerman === 'boolean' ? json.isGerman : false,
            mixingRatio: json.mixingRatio || "unknown",
            themaVerfehlt: typeof json.themaVerfehlt === 'boolean' ? json.themaVerfehlt : false,
            coverageRatio: typeof json.coverageRatio === 'number' ? json.coverageRatio : 0,
        };
        // #region agent log
        fetch('http://127.0.0.1:7243/ingest/921b983f-7387-4562-9cf6-799362b1c98b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/scoring/b1/preAnalysisB1.ts:31',message:'Pre-analysis result',data:result,timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
        // #endregion
        return result;
    } catch (error: any) {
        // #region agent log
        fetch('http://127.0.0.1:7243/ingest/921b983f-7387-4562-9cf6-799362b1c98b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/scoring/b1/preAnalysisB1.ts:34',message:'Pre-analysis error caught',data:{errorMessage:error?.message,errorName:error?.name},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
        // #endregion
        console.error("PreAnalysis Error:", error);
        // Fail safe default
        return {
            isGerman: true,
            mixingRatio: "unknown",
            themaVerfehlt: false,
            coverageRatio: 0.5
        };
    }
}
