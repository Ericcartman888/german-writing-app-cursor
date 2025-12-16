import OpenAI from 'openai';

/**
 * 创建一个 OpenAI 兼容客户端
 *
 * 环境变量优先级：
 * 1. AI_API_KEY / AI_BASE_URL (我们主要用这个)
 */
export function getAIClient(): OpenAI {
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/921b983f-7387-4562-9cf6-799362b1c98b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/ai/utils.ts:9',message:'AI client initialization',data:{hasApiKey:!!process.env.AI_API_KEY,hasBaseUrl:!!process.env.AI_BASE_URL,apiKeyLength:process.env.AI_API_KEY?.length||0},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
    // #endregion
    const apiKey = process.env.AI_API_KEY;
    const baseURL = process.env.AI_BASE_URL;

    if (!apiKey) {
        // #region agent log
        fetch('http://127.0.0.1:7243/ingest/921b983f-7387-4562-9cf6-799362b1c98b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/ai/utils.ts:14',message:'AI API key missing',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
        // #endregion
        throw new Error('缺少 AI API Key，请检查 .env.local 配置');
    }

    return new OpenAI({
        apiKey,
        baseURL: baseURL || undefined,
    });
}

/**
 * 增强的JSON修复层
 * 尝试多种方法修复非标准JSON
 */
export function repairJSON(text: string): string {
    if (!text) return '{}';
    
    // 1. 移除Markdown代码块标记
    text = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '');
    
    // 2. 提取第一个完整的JSON对象
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start !== -1 && end !== -1 && end > start) {
        text = text.slice(start, end + 1);
    }
    
    // 3. 移除单行注释和多行注释
    text = text.replace(/\/\/.*$/gm, '');
    text = text.replace(/\/\*[\s\S]*?\*\//g, '');
    
    // 4. 移除尾随逗号（在对象/数组最后一个元素后）
    text = text.replace(/,(\s*[}\]])/g, '$1');
    
    // 5. 修复常见的JSON错误
    // 修复单引号为双引号（但要小心，避免破坏字符串内容）
    text = text.replace(/'/g, '"');
    
    // 6. 修复未转义的控制字符
    text = text.replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/\t/g, '\\t');
    
    // 7. 确保键名被引号包裹
    text = text.replace(/([{,]\s*)([a-zA-Z_$][a-zA-Z0-9_$]*)\s*:/g, '$1"$2":');
    
    return text;
}

/**
 * 尝试从大模型返回的内容中"捞出"一个 JSON 对象
 * 容错处理：即使模型外层包裹了 Markdown 或废话，也能提取
 */
export function cleanAndParseJSON(text: string): any {
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/921b983f-7387-4562-9cf6-799362b1c98b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/ai/utils.ts:27',message:'cleanAndParseJSON entry',data:{textLength:text?.length||0,textPreview:text?.substring(0,100)||''},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
    // #endregion
    if (!text) return {};
    try {
        const result = JSON.parse(text);
        // #region agent log
        fetch('http://127.0.0.1:7243/ingest/921b983f-7387-4562-9cf6-799362b1c98b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/ai/utils.ts:30',message:'JSON parse success (direct)',data:{hasResult:!!result,resultKeys:Object.keys(result||{}).slice(0,5)},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
        // #endregion
        return result;
    } catch {
        try {
            const start = text.indexOf('{');
            const end = text.lastIndexOf('}');
            if (start === -1 || end === -1 || end <= start) {
                // #region agent log
                fetch('http://127.0.0.1:7243/ingest/921b983f-7387-4562-9cf6-799362b1c98b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/ai/utils.ts:36',message:'JSON parse failed - no valid range',data:{textLength:text.length},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
                // #endregion
                console.error('cleanAndParseJSON: 找不到完整 JSON 区间', text);
                return {};
            }
            let jsonStr = text.slice(start, end + 1);
            // 移除可能存在的 // 注释 (有些模型喜欢在 JSON 里写注释)
            jsonStr = jsonStr.replace(/\s*\/\/.*$/gm, '');
            const result = JSON.parse(jsonStr);
            // #region agent log
            fetch('http://127.0.0.1:7243/ingest/921b983f-7387-4562-9cf6-799362b1c98b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/ai/utils.ts:42',message:'JSON parse success (extracted)',data:{hasResult:!!result,resultKeys:Object.keys(result||{}).slice(0,5)},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
            // #endregion
            return result;
        } catch (err: any) {
            // #region agent log
            fetch('http://127.0.0.1:7243/ingest/921b983f-7387-4562-9cf6-799362b1c98b',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/ai/utils.ts:44',message:'JSON parse failed - all attempts',data:{errorMessage:err?.message,textLength:text.length},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
            // #endregion
            console.error('cleanAndParseJSON 解析失败:', err, '\n原始输出:\n', text);
            return {};
        }
    }
}
