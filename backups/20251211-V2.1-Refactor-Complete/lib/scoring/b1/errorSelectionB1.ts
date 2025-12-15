import { SentenceError } from './types';

export function selectErrors(errors: SentenceError[]): SentenceError[] {
    if (!errors || !Array.isArray(errors)) return [];

    // 1. Priority Mapping
    const severityScore = (s: string) => (s === 'major' ? 2 : 1);
    const typeScore = (t: string) => {
        switch (t) {
            case 'grammar': return 6;
            case 'word_order': return 5;
            case 'word_choice': return 4;
            case 'spelling': return 3;
            case 'coherence': return 2;
            case 'format': return 1;
            default: return 0;
        }
    };

    // 2. Sort
    const sorted = [...errors].sort((a, b) => {
        // Primary: Severity
        const secDiff = severityScore(b.severity) - severityScore(a.severity);
        if (secDiff !== 0) return secDiff;
        // Secondary: Type
        return typeScore(b.type) - typeScore(a.type);
    });

    // 3. Limit (Min 5, Max 10)
    // Logic: "At least 5" means we try to return all if count < 10.
    // We effectively just slice top 10.
    return sorted.slice(0, 10);
}
