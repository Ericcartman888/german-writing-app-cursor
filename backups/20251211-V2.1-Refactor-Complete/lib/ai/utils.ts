import OpenAI from 'openai';

/**
 * 创建一个 OpenAI 兼容客户端
 *
 * 环境变量优先级：
 * 1. AI_API_KEY / AI_BASE_URL (我们主要用这个)
 */
export function getAIClient(): OpenAI {
    const apiKey = process.env.AI_API_KEY;
    const baseURL = process.env.AI_BASE_URL;

    if (!apiKey) {
        throw new Error('缺少 AI API Key，请检查 .env.local 配置');
    }

    return new OpenAI({
        apiKey,
        baseURL: baseURL || undefined,
    });
}

/**
 * 尝试从大模型返回的内容中“捞出”一个 JSON 对象
 * 容错处理：即使模型外层包裹了 Markdown 或废话，也能提取
 */
export function cleanAndParseJSON(text: string): any {
    if (!text) return {};
    try {
        return JSON.parse(text);
    } catch {
        try {
            const start = text.indexOf('{');
            const end = text.lastIndexOf('}');
            if (start === -1 || end === -1 || end <= start) {
                console.error('cleanAndParseJSON: 找不到完整 JSON 区间', text);
                return {};
            }
            let jsonStr = text.slice(start, end + 1);
            // 移除可能存在的 // 注释 (有些模型喜欢在 JSON 里写注释)
            jsonStr = jsonStr.replace(/\s*\/\/.*$/gm, '');
            return JSON.parse(jsonStr);
        } catch (err) {
            console.error('cleanAndParseJSON 解析失败:', err, '\n原始输出:\n', text);
            return {};
        }
    }
}
