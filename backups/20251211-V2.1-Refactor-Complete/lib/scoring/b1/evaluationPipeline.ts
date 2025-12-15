import { B1EssayInput, B1EvaluationResult } from './types';
import { preAnalysisB1 } from './preAnalysisB1';
import { scoringChainB1 } from './scoringChainB1';
import { calibrateB1 } from './calibrationB1';
import { selectErrors } from './errorSelectionB1';

export async function evaluateB1Essay(input: B1EssayInput): Promise<B1EvaluationResult> {
    // Step 1: Pre-Analysis
    const pre = await preAnalysisB1(input);

    // Guard: If not German (<50%), fail early (or handle in scoringChain, but prompt spec implies scoringChain does detection too).
    // Implementation choice: Let scoringChain run for full feedback, OR fail fast.
    // The V2.1 spec doesn't explicitly restart, but preAnalysis is input to Calibration.

    // Step 2: Main Scoring
    const raw = await scoringChainB1(input);

    // Step 3: Calibration
    const calibratedScores = calibrateB1(raw.scores, pre, raw.features, raw.sentence_errors);

    // Step 4: Error Selection
    const selectedErrors = selectErrors(raw.sentence_errors);

    // Step 5: Assembly
    // Mapping calibrated scores back to the structure expected by the result
    // Note: B1EvaluationResult extends B1AnalysisRaw.
    // We override 'scores' with the calibrated version.

    const result: B1EvaluationResult = {
        ...raw,
        scores: {
            task: calibratedScores.task,
            coherence: calibratedScores.coherence,
            range: calibratedScores.range,
            accuracy: calibratedScores.accuracy,
            total: calibratedScores.total
        },
        // We add a synthetic 'total_score' or similar if needed by UI?
        // The current UI might expect specific fields. 
        // The previous route mapped AI result to 'NormalizedResult'.
        // We should ensure compatibility or update the route to map this `result` to NormalizedResult.

        // We update sentence_errors
        sentence_errors: selectedErrors,

        // Store original scores for debugging/reference?
        originalScores: raw.scores
    };

    return result;
}
