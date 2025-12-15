import { getAIClient, cleanAndParseJSON } from '@/lib/ai/utils';
import { B1_SCORING_PROMPT } from '@/lib/ai/prompt-engine';
import { B1EssayInput, B1AnalysisRaw } from './types';

export async function scoringChainB1(input: B1EssayInput): Promise<B1AnalysisRaw> {
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/921b983f-7387-4562-9cf6-799362b1c98b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/scoring/b1/scoringChainB1.ts:5',message:'Scoring chain entry',data:{textLength:input.text.length},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
    // #endregion
    const client = getAIClient();
    const prompt = B1_SCORING_PROMPT(input.topic, input.feedbackLanguage || 'zh');
    const essayContent = `<candidate_text>\n${input.text}\n</candidate_text>`; // Prompt injection guard

    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/921b983f-7387-4562-9cf6-799362b1c98b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/scoring/b1/scoringChainB1.ts:10',message:'Before AI API call',data:{model:process.env.AI_MODEL||'glm-4'},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
    // #endregion
    const completion = await client.chat.completions.create({
        model: process.env.AI_MODEL || 'glm-4',
        messages: [
            { role: "system", content: prompt },
            { role: "user", content: essayContent }
        ],
        temperature: 0.1,
    });
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/921b983f-7387-4562-9cf6-799362b1c98b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/scoring/b1/scoringChainB1.ts:19',message:'AI API call completed',data:{hasContent:!!completion.choices[0]?.message?.content,contentLength:completion.choices[0]?.message?.content?.length||0},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
    // #endregion

    const raw = completion.choices[0].message.content || "{}";
    const json = cleanAndParseJSON(raw);
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/921b983f-7387-4562-9cf6-799362b1c98b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/scoring/b1/scoringChainB1.ts:22',message:'JSON parsed from AI response',data:{hasJson:!!json,hasScores:!!json?.scores,jsonKeys:Object.keys(json||{}).slice(0,5)},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B,C'})}).catch(()=>{});
    // #endregion

    // Strict Debug Validation
    if (!json || !json.scores || typeof json.scores.task !== 'number') {
        // #region agent log
        fetch('http://127.0.0.1:7243/ingest/921b983f-7387-4562-9cf6-799362b1c98b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/scoring/b1/scoringChainB1.ts:23',message:'Scoring chain validation failed',data:{hasJson:!!json,hasScores:!!json?.scores,rawPreview:raw.substring(0,200)},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
        // #endregion
        throw new Error("ScoringChain Failed. Raw Output: " + raw);
    }

    // Return parsed JSON, relying on TS interface but validating at runtime via cleanAndParseJSON
    // TODO: Add runtime schema validation if needed (e.g. Zod). For now assuming AI adheres well due to strict prompt.

    return json as B1AnalysisRaw;
}
