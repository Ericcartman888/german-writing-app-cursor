import { B1EssayInput, B1EvaluationResult } from './types';
import { preAnalysisB1 } from './preAnalysisB1';
import { scoringChainB1 } from './scoringChainB1';
import { calibrateB1 } from './calibrationB1';
import { selectErrors } from './errorSelectionB1';

export async function evaluateB1Essay(input: B1EssayInput): Promise<B1EvaluationResult> {
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/921b983f-7387-4562-9cf6-799362b1c98b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/scoring/b1/evaluationPipeline.ts:7',message:'Pipeline entry',data:{textLength:input.text.length,topicLength:input.topic.length},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
    // #endregion
    // Step 1: Pre-Analysis
    const pre = await preAnalysisB1(input);
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/921b983f-7387-4562-9cf6-799362b1c98b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/scoring/b1/evaluationPipeline.ts:9',message:'Pre-analysis completed',data:{isGerman:pre.isGerman,coverageRatio:pre.coverageRatio,themaVerfehlt:pre.themaVerfehlt},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
    // #endregion

    // Guard: If not German (<50%), fail early (or handle in scoringChain, but prompt spec implies scoringChain does detection too).
    // Implementation choice: Let scoringChain run for full feedback, OR fail fast.
    // The V2.1 spec doesn't explicitly restart, but preAnalysis is input to Calibration.

    // Step 2: Main Scoring
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/921b983f-7387-4562-9cf6-799362b1c98b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/scoring/b1/evaluationPipeline.ts:16',message:'Before scoring chain',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
    // #endregion
    const raw = await scoringChainB1(input);
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/921b983f-7387-4562-9cf6-799362b1c98b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/scoring/b1/evaluationPipeline.ts:17',message:'Scoring chain completed',data:{hasScores:!!raw?.scores,hasErrors:!!raw?.sentence_errors,hasFeatures:!!raw?.features,hasExaminerFeedback:!!raw?.examiner_feedback},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B,C'})}).catch(()=>{});
    // #endregion

    // Step 3: Calibration
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/921b983f-7387-4562-9cf6-799362b1c98b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/scoring/b1/evaluationPipeline.ts:19',message:'Before calibration',data:{rawScores:raw?.scores},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
    // #endregion
    const calibratedScores = calibrateB1(raw.scores, pre, raw.features, raw.sentence_errors);
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/921b983f-7387-4562-9cf6-799362b1c98b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/scoring/b1/evaluationPipeline.ts:20',message:'Calibration completed',data:{calibratedScores},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
    // #endregion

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
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/921b983f-7387-4562-9cf6-799362b1c98b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/scoring/b1/evaluationPipeline.ts:50',message:'Pipeline result assembled',data:{hasScores:!!result.scores,hasLanguageDetection:!!result.language_detection,hasTopicRelevance:!!result.topic_relevance,hasExaminerFeedback:!!result.examiner_feedback,errorsCount:result.sentence_errors?.length||0},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B,D'})}).catch(()=>{});
    // #endregion

    return result;
}
