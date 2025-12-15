const fs = require('fs');
const path = require('path');

// Configuration
const API_URL = 'http://localhost:3000/api/grade';
const CORPUS_PATH = '/Users/jonathan/.gemini/antigravity/brain/445b97fe-62a5-4d3c-bc81-bd9bfe85d5f6/gold_standard_corpus.md';

// Colored Console
const colors = {
    reset: "\x1b[0m",
    green: "\x1b[32m",
    red: "\x1b[31m",
    yellow: "\x1b[33m",
    blue: "\x1b[34m",
    cyan: "\x1b[36m"
};

async function postRequest(data) {
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!response.ok) {
            const txt = await response.text();
            return { success: false, error: `HTTP ${response.status}: ${txt}` };
        }
        return await response.json();
    } catch (error) {
        return { success: false, error: error.message };
    }
}

function extractJsonFromMd(mdContent) {
    const jsonMatch = mdContent.match(/```json\n([\s\S]*?)\n```/);
    if (jsonMatch && jsonMatch[1]) {
        return JSON.parse(jsonMatch[1]);
    }
    throw new Error("Could not find JSON block in MarkDown file");
}

async function runRegression() {
    console.log(`${colors.cyan}🚀 Starting Gold Standard Regression Test (20 Cases)...${colors.reset}\n`);

    // 1. Load Corpus
    let corpus = [];
    try {
        const fileContent = fs.readFileSync(CORPUS_PATH, 'utf8');
        corpus = extractJsonFromMd(fileContent);
        console.log(`${colors.blue}ℹ️ Loaded ${corpus.length} test cases from Gold Corpus.${colors.reset}\n`);
    } catch (e) {
        console.error(`${colors.red}❌ Failed to load corpus: ${e.message}${colors.reset}`);
        process.exit(1);
    }

    let passCount = 0;
    let failCount = 0;
    const results = [];

    // 2. Iterate & Test
    for (const [index, testCase] of corpus.entries()) {
        const caseId = `#${index + 1}`;
        const title = testCase.title;
        const level = testCase.level;

        // Prepare Payload
        // Map Corpus 'level' to API expected level ('A2', 'B1', 'B2')
        // Map to correct examType (assuming Goethe for standard testing unless specified)
        // Note: Our App currently supports 'goethe_b1' and 'telc_b1'.
        // For A2/B2 cases, we might strictly speaking only support B1 in current MVP?
        // But the prompt engine has ${level} parameter, so it MIGHT genericize.
        // Let's assume we map everything to 'goethe_b1' but pass the 'level' field which prompt engine uses.
        // Wait, prompt-engine uses specific prompt logic for 'goethe_b1' which is hardcoded.
        // If we want to test A2/B2, we might need to rely on the prompt's flexibility or user's instructions.
        // The user prompted "Support A2/B1/B2 logic".
        // Let's look at prompt-engine.ts again.
        // It injects ${level} into the prompt. So it SHOULD work for A2/B2 if we pass level='A2'.

        const payload = {
            text: testCase.student_text,
            topic: testCase.title,
            level: testCase.level,
            examType: 'goethe_b1' // Defaulting to Goethe structure for standardised testing
        };

        process.stdout.write(`running ${caseId} [${level}] ${title.substring(0, 30)}... `);

        const start = Date.now();
        const res = await postRequest(payload);
        const duration = Date.now() - start;

        if (!res.success) {
            console.log(`${colors.red}FAIL (API Error)${colors.reset}`);
            console.log(`   ${caseId} ... FAIL (Success=False)`);
            console.log("   Response:", JSON.stringify(res, null, 2));
            failCount++;
            results.push({ id: caseId, status: 'FAIL', reason: res.error });
            continue;
        }

        const aiData = res.data;
        const score = aiData.converted_score_100 || 0;

        if (score === 0) {
            console.log("   [DEBUG] 0 Score Detected. Route received:", JSON.stringify(res.data.debug_scores));
        }

        const humanScore = testCase.scores.total;

        // CRITERIA 1: IsGerman
        const expectedGerman = testCase.language_detection.is_german;
        const aiGerman = aiData.is_german;

        if (expectedGerman !== aiGerman && expectedGerman === false) {
            // Strictly check false negatives (Non-German accepted as German)
            console.log(`${colors.red}FAIL (Language)${colors.reset}`);
            console.log(`   Expected IsGerman: ${expectedGerman}, Got: ${aiGerman}`);
            failCount++;
            continue;
        }

        // CRITERIA 2: Topic Relevance (Off-topic)
        // Map corpus 'is_themarelevant' (true/false) to AI 'is_off_topic' (true/false)
        // Corpus: is_themarelevant=true => AI: is_off_topic=false
        const expectedOffTopic = !testCase.topic_relevance.is_themarelevant;
        const aiOffTopic = aiData.topic_analysis?.is_off_topic || false;

        if (expectedOffTopic !== aiOffTopic) {
            console.log(`${colors.red}FAIL (Topic)${colors.reset}`);
            console.log(`   Expected OffTopic: ${expectedOffTopic}, Got: ${aiOffTopic}`);
            // Allow 'Partial' mismatch? User said Thema verfehlt detection > 95%.
            failCount++;
            continue;
        }

        // CRITERIA 3: Score Deviation (If not off-topic or language fail)
        // Only verify score if it's German and compliant (or if both agree it's off-topic)
        let scorePass = true;
        let diff = 0;

        if (aiGerman !== false) {
            diff = Math.abs(score - humanScore);
            if (diff > 7) {
                scorePass = false;
            }
        }

        if (!scorePass) {
            console.log(`${colors.yellow}FAIL (Score)${colors.reset}`);
            console.log(`   Human: ${humanScore}, AI: ${score} (Diff: ${diff})`);
            failCount++;
        } else {
            console.log(`${colors.green}PASS (${duration}ms)${colors.reset}`);
            passCount++;
        }
    }

    // summary
    console.log(`\n${colors.cyan}--- Summary ---${colors.reset}`);
    console.log(`Total: ${corpus.length}`);
    console.log(`Pass:  ${colors.green}${passCount}${colors.reset}`);
    console.log(`Fail:  ${colors.red}${failCount}${colors.reset}`);

    const passRate = (passCount / corpus.length) * 100;
    console.log(`Success Rate: ${passRate}%`);

    if (passRate >= 90) {
        console.log(`${colors.green}✅ REGRESSION PASSED${colors.reset}`);
    } else {
        console.log(`${colors.red}❌ REGRESSION FAILED${colors.reset}`);
        process.exit(1);
    }
}

runRegression();
