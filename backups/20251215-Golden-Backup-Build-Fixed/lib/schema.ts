export type ExamType = 'goethe_b1' | 'telc_b1';

// ------------------------------------------------------------------
// 核心数据结构 (Single Source of Truth)
// ------------------------------------------------------------------

export interface ScorePayload {
    task_completion: number;
    coherence: number;
    range: number;
    accuracy: number;
}

export interface TeacherFeedback {
    summary: string;
    error_summary: {
        total_errors: number;
        spelling_errors: number;
        grammar_errors: number;
        syntax_errors: number;
        vocabulary_errors: number;
    };
    errors_detailed: {
        type: string;
        position: string;
        original: string;
        correction: string;
        explanation: string;
    }[];
    feedback: string;
    suggestions: string[];
}

export interface OfficialScoreGoethe100 {
    total_score: number;
    task_achievement: number;
    task_achievement_comment?: string; // 新增：分项评语
    coherence_structure: number;
    coherence_structure_comment?: string; // 新增：分项评语
    vocabulary_range: number;
    vocabulary_range_comment?: string; // 新增：分项评语
    grammar_accuracy: number;
    grammar_accuracy_comment?: string; // 新增：分项评语
}

export interface OfficialScoreTelc15 {
    total: number;
    task: number;
    task_comment?: string; // 新增：分项评语
    structure: number;
    structure_comment?: string; // 新增：分项评语
    language: number;
    language_comment?: string; // 新增：分项评语
}

export interface NormalizedResult {
    exam_type: ExamType;
    level: string;
    topic: string;
    text: string;
    word_count: number;
    word_requirement: { min: number | null; max: number | null } | null;
    task_upper_bound: number;

    // 语言检测结果
    is_german?: boolean;
    detected_language?: string;

    // 跑题检测 (新功能)
    topic_analysis?: {
        is_off_topic: boolean; // 是否跑题
        reason?: string;       // 跑题理由
        missed_aspects?: string[]; // 遗漏的点
    };

    scores: {
        task_completion: number;
        raw_task_completion: number;
        coherence: number;
        range: number;
        accuracy: number;
    };
    converted_score_100: number;

    official_score_goethe_100?: OfficialScoreGoethe100;
    official_score_telc_15?: OfficialScoreTelc15;

    examiner_comment: string;
    teacher_feedback: TeacherFeedback;
}

// ------------------------------------------------------------------
// API 交互类型
// ------------------------------------------------------------------

export interface GradeEssayRequest {
    text: string;
    topic: string;
    level: string; // "A1", "B1", etc.
    examType: ExamType;
    feedbackLanguage?: 'de' | 'zh' | 'en';
}

export interface GradeEssayResponse {
    success: boolean;
    examType: ExamType;
    data?: NormalizedResult;
    saved?: any;
    error?: string;
    details?: string;
}
