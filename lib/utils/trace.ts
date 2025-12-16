import { randomUUID } from 'crypto';

/**
 * 生成Trace ID
 * 格式: b1-YYYYMMDD-{uuid前8位}
 */
export function generateTraceId(): string {
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    const uuid = randomUUID().replace(/-/g, '').slice(0, 8);
    return `b1-${dateStr}-${uuid}`;
}

/**
 * 日志记录辅助函数
 */
export function logWithTrace(traceId: string, stage: string, message: string, data?: any) {
    const logEntry = {
        trace_id: traceId,
        stage,
        message,
        timestamp: new Date().toISOString(),
        ...(data && { data }),
    };
    console.log(`[B1_EVAL][${stage}]`, JSON.stringify(logEntry));
    return logEntry;
}

