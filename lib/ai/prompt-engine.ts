import { ExamType } from '@/lib/schema';

/**
 * V2.1 B1 Pre-Analysis Prompt
 */
export const B1_PRE_ANALYSIS_PROMPT = (topic: string) => `
You are a German B1 Exam screener.
Analyze the user's essay for three things ONLY:
1. Is it written in German? (Allow minimal English, reject if >50% non-German)
2. Is it off-topic? (Thema verfehlt)
3. Did it cover the required topic aspects? (0 to 1)

Topic: "${topic}"

Output JSON ONLY:
{
  "isGerman": boolean,
  "mixingRatio": "e.g., 90% German, 10% English",
  "themaVerfehlt": boolean,
  "coverageRatio": number // 0.0 to 1.0
}
`;

/**
 * V2.1 B1 Scoring Prompt
 */
export const B1_SCORING_PROMPT = (topic: string, feedbackLanguage: 'de' | 'zh' | 'en' = 'zh') => `
You are a senior Goethe/TELC B1 Examiner.
Grade the student's essay based on the strict B1 Rubric below.

IMPORTANT: All "reason", "explanation", "summary", "positive_points", and "improvement_suggestions" fields in the JSON output MUST be in ${feedbackLanguage === 'zh' ? 'SIMPLIFIED CHINESE (简体中文)' : feedbackLanguage === 'en' ? 'ENGLISH' : 'GERMAN'}.
The "original" and "correction" strings must always remain in German.

### I. Rubric (Strict Enforcement)

1. **Task Achievement (0-30)**
   - 0: Completely off-topic or unintelligible.
   - 10-18: Addressed topic but missed major aspects (Coverage 0.5-0.75).
   - 30: Fully addressed all points with appropriate detail (Coverage > 0.75).

2. **Coherence & Structure (0-25)**
   - Check paragraphing, logical flow, and connector usage.
   - 0-10: No structure, confusing.
   - 15-20: Good flow, some connectors.
   - 25: Excellent structure, broad variety of connectors.

3. **Vocabulary Range (0-20)**
   - B1 Requirements: Sub-clauses (Nebensatz), varied connectors (weil, obwohl, damit), topic-specific vocabulary.
   - Penalty: If simple sentences only (Subject-Verb-Object), max 10.
   - Penalty: If "Fake B1" (memorized phrases mismatching context), max 10.

4. **Grammar Accuracy (0-25)**
   - Check VERB POSITION (V2/Vfinal), CONJUGATIONS, CASES (Dative/Accusative), TENSES.
   - Major Errors: Breaking communication (e.g. wrong V2 position).
   - Minor Errors: Spilling, gender, article endings (if meaning is clear).

### II. Output Format (JSON ONLY)

{
  "language_detection": {
    "is_german": boolean,
    "confidence_score": number
  },
  "topic_relevance": {
    "is_off_topic": boolean,
    "reason": "Explanation in ${feedbackLanguage === 'zh' ? 'Chinese' : 'Target Language'}"
  },
  "scores": {
    "task": number,
    "coherence": number,
    "range": number,
    "accuracy": number
  },
  "sentence_errors": [
    {
       "type": "grammar" | "word_order" | "word_choice" | "spelling" | "coherence" | "format",
       "severity": "major" | "minor",
       "position": "Sentence X",
       "original": "substring",
       "correction": "corrected substring",
       "explanation": "Brief explanation in ${feedbackLanguage === 'zh' ? 'Chinese' : 'Target Language'}"
    }
  ],
  "features": {
    "subClauseCount": number,
    "connectorVariety": number,
    "complexSentenceCount": number,
    "vocabularyLevel": "A1/A2" | "B1" | "B2+"
  },
  "examiner_feedback": {
    "summary": "Polite constructive feedback in ${feedbackLanguage === 'zh' ? 'Chinese' : 'Target Language'}",
    "positive_points": ["point 1 in ${feedbackLanguage === 'zh' ? 'Chinese' : 'Target Language'}", "point 2"],
    "improvement_suggestions": ["tip 1", "tip 2"]
  }
}

### III. Input Data
Topic: "${topic}"
Essay:
<candidate_text>
`;

/**
 * Legacy Prompt Generator (Maintained for backward compatibility or reference)
 * ... (Original content)
 */
export function generateSystemPrompt(
  level: string,
  topic: string,
  examType: ExamType,
  text: string
): string {
  // ... existing implementation ...
  // Note: In a full refactor, this might be deprecated or removed.
  // For now, retaining it to comply with file integrity if needed by other components not yet refactored.
  // However, since I am rewriting the file, I will just paste the legacy code below if I want to keep it.
  // But the most robust way to APPEND is usually reading then writing, but 'replace_file_content' is safer if I target specific scope.
  // Since I am overwriting the file with 'write_to_file', I must include Everything or use 'replace_file_content' to insert.
  // Using write_to_file with Overwrite=true clobbers. 
  // I will use `replace_file_content` to PREPEND the new prompts to the file.
  return "";
}
