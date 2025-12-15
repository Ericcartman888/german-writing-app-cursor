import { getAIClient, cleanAndParseJSON } from '@/lib/ai/utils';
import { B1_PRE_ANALYSIS_PROMPT } from '@/lib/ai/prompt-engine';
import { B1EssayInput, B1PreAnalysisResult } from './types';

export async function preAnalysisB1(input: B1EssayInput): Promise<B1PreAnalysisResult> {
    const client = getAIClient();
    const prompt = B1_PRE_ANALYSIS_PROMPT(input.topic);

    try {
        const completion = await client.chat.completions.create({
            model: process.env.AI_MODEL || 'glm-4',
            messages: [
                { role: "system", content: prompt },
                { role: "user", content: input.text }
            ],
            temperature: 0.1,
        });

        const raw = completion.choices[0].message.content || "{}";
        const json = cleanAndParseJSON(raw);

        // Strict Debug Validation
        if (!json || typeof json.coverageRatio !== 'number') {
            throw new Error("PreAnalysis Failed. Raw Output: " + raw);
        }

        return {
            isGerman: typeof json.isGerman === 'boolean' ? json.isGerman : false,
            mixingRatio: json.mixingRatio || "unknown",
            themaVerfehlt: typeof json.themaVerfehlt === 'boolean' ? json.themaVerfehlt : false,
            coverageRatio: typeof json.coverageRatio === 'number' ? json.coverageRatio : 0,
        };
    } catch (error) {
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
