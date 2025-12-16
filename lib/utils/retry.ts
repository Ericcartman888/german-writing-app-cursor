/**
 * 重试机制工具函数
 */

export interface RetryOptions {
    maxRetries?: number;
    delayMs?: number;
    onRetry?: (attempt: number, error: any) => void;
}

/**
 * 带重试的异步函数执行
 */
export async function withRetry<T>(
    fn: () => Promise<T>,
    options: RetryOptions = {}
): Promise<{ result: T; attempts: number }> {
    const { maxRetries = 2, delayMs = 1000, onRetry } = options;
    let lastError: any;
    let attempts = 0;

    for (let i = 0; i <= maxRetries; i++) {
        attempts = i + 1;
        try {
            const result = await fn();
            return { result, attempts };
        } catch (error) {
            lastError = error;
            if (i < maxRetries) {
                if (onRetry) {
                    onRetry(attempts, error);
                }
                await new Promise(resolve => setTimeout(resolve, delayMs * attempts));
            }
        }
    }

    throw lastError;
}

/**
 * 带超时的异步函数执行
 */
export async function withTimeout<T>(
    fn: () => Promise<T>,
    timeoutMs: number = 20000
): Promise<T> {
    return Promise.race([
        fn(),
        new Promise<T>((_, reject) => {
            setTimeout(() => {
                reject(new Error(`Operation timed out after ${timeoutMs}ms`));
            }, timeoutMs);
        }),
    ]);
}

