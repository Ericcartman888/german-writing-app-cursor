import OpenAI from 'openai';
import { cleanAndParseJSON, repairJSON } from './utils';

export interface LLMCallOptions {
    client: OpenAI;
    model: string;
    systemPrompt: string;
    userContent: string;
    temperature?: number;
    timeout?: number; // 超时时间（毫秒）
    maxRetries?: number; // 最大重试次数
    traceId?: string; // 追踪ID
}

export interface LLMCallResult<T = any> {
    success: boolean;
    data?: T;
    error?: string;
    retryCount: number;
    rawResponse?: string;
    status: 'SUCCESS' | 'PARTIAL_SUCCESS' | 'FAILED_RETRYABLE' | 'FAILED_FINAL';
}

/**
 * 带重试和超时的LLM调用
 */
export async function callLLMWithRetry<T = any>(
    options: LLMCallOptions
): Promise<LLMCallResult<T>> {
    const {
        client,
        model,
        systemPrompt,
        userContent,
        temperature = 0.1,
        timeout = 20000, // 默认20秒超时
        maxRetries = 2, // 默认重试2次
        traceId = 'unknown'
    } = options;

    let lastError: Error | null = null;
    let retryCount = 0;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
            console.log(`[LLM_CALL][${traceId}] Attempt ${attempt + 1}/${maxRetries + 1}`);

            // 创建超时Promise
            const timeoutPromise = new Promise<never>((_, reject) => {
                setTimeout(() => reject(new Error('LLM_TIMEOUT')), timeout);
            });

            // 创建LLM调用Promise
            const llmPromise = client.chat.completions.create({
                model,
                messages: [
                    { role: "system", content: systemPrompt },
                    { role: "user", content: userContent }
                ],
                temperature: attempt > 0 ? Math.min(temperature + 0.1, 0.3) : temperature, // 重试时稍微提高温度
            });

            // 竞态：超时或LLM响应
            const completion = await Promise.race([llmPromise, timeoutPromise]);

            const raw = completion.choices[0]?.message?.content || "{}";
            
            // 尝试解析JSON
            let json: any;
            try {
                // 先尝试直接解析
                json = JSON.parse(raw);
            } catch {
                // 失败则尝试修复
                console.log(`[LLM_CALL][${traceId}] JSON parse failed, attempting repair...`);
                const repaired = repairJSON(raw);
                try {
                    json = JSON.parse(repaired);
                    console.log(`[LLM_CALL][${traceId}] JSON repair successful`);
                } catch (repairError) {
                    // 修复也失败，使用cleanAndParseJSON作为最后手段
                    json = cleanAndParseJSON(raw);
                    if (!json || Object.keys(json).length === 0) {
                        throw new Error('JSON_PARSE_FAILED');
                    }
                    console.log(`[LLM_CALL][${traceId}] Using cleanAndParseJSON fallback`);
                }
            }

            // 验证关键字段
            if (!json || typeof json !== 'object') {
                throw new Error('INVALID_JSON_STRUCTURE');
            }

            console.log(`[LLM_CALL][${traceId}] Success on attempt ${attempt + 1}`);
            return {
                success: true,
                data: json as T,
                retryCount: attempt,
                rawResponse: raw,
                status: attempt > 0 ? 'PARTIAL_SUCCESS' : 'SUCCESS'
            };

        } catch (error: any) {
            lastError = error;
            const errorType = error.message || 'UNKNOWN_ERROR';
            
            console.error(`[LLM_CALL][${traceId}] Attempt ${attempt + 1} failed:`, errorType);

            // 如果是最后一次尝试，返回失败
            if (attempt >= maxRetries) {
                const isRetryable = errorType === 'LLM_TIMEOUT' || errorType.includes('network');
                
                return {
                    success: false,
                    error: errorType,
                    retryCount: attempt,
                    status: isRetryable ? 'FAILED_RETRYABLE' : 'FAILED_FINAL'
                };
            }

            // 等待后重试（指数退避）
            const delay = Math.min(1000 * Math.pow(2, attempt), 5000);
            console.log(`[LLM_CALL][${traceId}] Retrying in ${delay}ms...`);
            await new Promise(resolve => setTimeout(resolve, delay));
        }
    }

    // 理论上不会到达这里
    return {
        success: false,
        error: lastError?.message || 'UNKNOWN_ERROR',
        retryCount: maxRetries,
        status: 'FAILED_FINAL'
    };
}

