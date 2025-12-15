import { getAIClient, cleanAndParseJSON } from '@/lib/ai/utils';
import { B1_SCORING_PROMPT } from '@/lib/ai/prompt-engine';
import { B1EssayInput, B1AnalysisRaw } from './types';

export async function scoringChainB1(input: B1EssayInput): Promise<B1AnalysisRaw> {
    const client = getAIClient();
    const prompt = B1_SCORING_PROMPT(input.topic);
    const essayContent = `<candidate_text>\n${input.text}\n</candidate_text>`; // Prompt injection guard

    const completion = await client.chat.completions.create({
        model: process.env.AI_MODEL || 'glm-4',
        messages: [
            { role: "system", content: prompt },
            { role: "user", content: essayContent }
        ],
        temperature: 0.1,
    });

    const raw = completion.choices[0].message.content || "{}";
    const json = cleanAndParseJSON(raw);

    // Strict Debug Validation
    if (!json || !json.scores || typeof json.scores.task !== 'number') {
        throw new Error("ScoringChain Failed. Raw Output: " + raw);
    }

    // Return parsed JSON, relying on TS interface but validating at runtime via cleanAndParseJSON
    // TODO: Add runtime schema validation if needed (e.g. Zod). For now assuming AI adheres well due to strict prompt.

    return json as B1AnalysisRaw;
}
