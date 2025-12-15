import { B1AnalysisRaw, B1PreAnalysisResult } from './types';

export function calibrateB1(
    rawScores: B1AnalysisRaw['scores'],
    pre: B1PreAnalysisResult,
    features: B1AnalysisRaw['features'],
    errors: B1AnalysisRaw['sentence_errors']
) {
    let { task, coherence, range, accuracy } = rawScores;

    // 1. Topic & Coverage Calibration
    if (pre.themaVerfehlt) {
        task = 0;
    } else {
        // Calibration based on coverage
        if (pre.coverageRatio >= 0.75) {
            // Keep raw or ensure high? Raw is trusted if > 0.75
        } else if (pre.coverageRatio >= 0.5) {
            task = Math.min(task, 18);
        } else if (pre.coverageRatio > 0) {
            task = Math.min(task, 10);
        } else {
            task = 0;
        }
    }

    // 2. Accuracy Calibration (Error Density)
    if (errors) {
        const majorErrors = errors.filter(e => e.severity === 'major').length;
        if (majorErrors >= 10) accuracy = Math.min(accuracy, 10);
        else if (majorErrors >= 7) accuracy = Math.min(accuracy, 14);
        else if (majorErrors >= 5) accuracy = Math.min(accuracy, 18);
        else if (majorErrors >= 3) accuracy = Math.min(accuracy, 22);
    }

    // 3. Range Calibration
    if (features) {
        const { subClauseCount, connectorVariety } = features;
        if (subClauseCount === 0 && connectorVariety <= 1) {
            range = Math.min(range, 10);
        } else if (subClauseCount <= 1) {
            range = Math.min(range, 15);
        }
    }

    // 4. Total Calculation
    let total = task + coherence + range + accuracy;

    // Global Override: Severe Topic Fail
    if (pre.themaVerfehlt) {
        total = Math.min(total, 40);
    }

    return {
        task,
        coherence,
        range,
        accuracy,
        total
    };
}
