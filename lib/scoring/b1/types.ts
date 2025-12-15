export interface B1EssayInput {
    text: string;
    topic: string;
    feedbackLanguage?: 'de' | 'zh' | 'en'; // Default 'zh'
}

export interface SentenceError {
    type: 'grammar' | 'word_order' | 'word_choice' | 'spelling' | 'coherence' | 'format';
    severity: 'major' | 'minor';
    position: string; // e.g., "Sentence 2"
    original: string;
    correction: string;
    explanation: string;
}

export interface RangeFeatures {
    subClauseCount: number;
    connectorVariety: number;
    complexSentenceCount: number;
    vocabularyLevel: 'A1/A2' | 'B1' | 'B2+';
}

export interface B1AnalysisRaw {
    language_detection: {
        is_german: boolean;
        mixing_ratio: string;
    };
    topic_relevance: {
        is_off_topic: boolean;
        coverage_ratio: number; // 0-1
        missed_points: string[];
        reason: string;
    };
    scores: {
        task: number;
        coherence: number;
        range: number;
        accuracy: number;
    };
    sentence_errors: SentenceError[];
    features: RangeFeatures;
    examiner_feedback: {
        summary: string;
        positive_points: string[];
        improvement_suggestions: string[];
    };
}

export interface B1PreAnalysisResult {
    isGerman: boolean;
    mixingRatio: string;
    themaVerfehlt: boolean;
    coverageRatio: number;
}

export interface B1EvaluationResult extends Omit<B1AnalysisRaw, 'scores'> {
    // Override scores to include total
    scores: {
        task: number;
        coherence: number;
        range: number;
        accuracy: number;
        total: number; // Calculated by pipeline
    };

    originalScores?: {
        task: number;
        coherence: number;
        range: number;
        accuracy: number;
    };
}
