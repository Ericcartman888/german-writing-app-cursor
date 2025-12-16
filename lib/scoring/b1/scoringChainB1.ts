import { getAIClient } from '@/lib/ai/utils';
import { callLLMWithRetry } from '@/lib/ai/llm-with-retry';
import { B1_SCORING_PROMPT } from '@/lib/ai/prompt-engine';
import { B1EssayInput, B1AnalysisRaw } from './types';

export async function scoringChainB1(input: B1EssayInput, traceId?: string): Promise<B1AnalysisRaw> {
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/921b983f-7387-4562-9cf6-799362b1c98b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/scoring/b1/scoringChainB1.ts:5',message:'Scoring chain entry',data:{textLength:input.text.length},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
    // #endregion
    const client = getAIClient();
    const prompt = B1_SCORING_PROMPT(input.topic, input.feedbackLanguage || 'zh');
    const essayContent = `<candidate_text>\n${input.text}\n</candidate_text>`; // Prompt injection guard

    console.log(`[SCORING_CHAIN][${traceId || 'unknown'}] Starting LLM call`);
    
    const result = await callLLMWithRetry<B1AnalysisRaw>({
        client,
        model: process.env.AI_MODEL || 'glm-4',
        systemPrompt: prompt,
        userContent: essayContent,
        temperature: 0.1,
        timeout: 20000,
        maxRetries: 2,
        traceId: traceId || 'unknown'
    });

    if (!result.success || !result.data) {
        console.error(`[SCORING_CHAIN][${traceId || 'unknown'}] LLM call failed:`, result.error);
        throw new Error(`ScoringChain Failed: ${result.error}`);
    }

    const json = result.data;

    // Strict Debug Validation
    if (!json || !json.scores || typeof json.scores.task !== 'number') {
        console.error(`[SCORING_CHAIN][${traceId || 'unknown'}] Validation failed`);
        throw new Error("ScoringChain Validation Failed: Missing required scores");
    }

    console.log(`[SCORING_CHAIN][${traceId || 'unknown'}] Success after ${result.retryCount} retries`);
    return json;
}
