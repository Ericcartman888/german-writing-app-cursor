import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// 简单定义历史记录返回的类型
// 注意：grading_result 在 DB 里是 string (JSON)，前端拿到后需要 parse
export async function GET() {
    try {
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

        if (!supabaseUrl || !supabaseKey) {
            return NextResponse.json({ success: false, error: 'Supabase 未配置' }, { status: 500 });
        }

        const supabase = createClient(supabaseUrl, supabaseKey);

        // 查询最近 10 条记录
        const { data, error } = await supabase
            .from('essays')
            .select('id, created_at, topic, level, grading_result')
            .order('created_at', { ascending: false })
            .limit(10);

        if (error) {
            console.error('Supabase 查询失败:', error);
            return NextResponse.json({ success: false, error: error.message }, { status: 500 });
        }

        // 简单清洗一下数据，确保 grading_result 是对象
        const history = data.map((item: any) => {
            let parsedResult = null;
            try {
                if (typeof item.grading_result === 'string') {
                    parsedResult = JSON.parse(item.grading_result);
                } else {
                    parsedResult = item.grading_result;
                }
            } catch (e) {
                console.error('解析历史记录 JSON 失败', e);
            }

            return {
                ...item,
                grading_result: parsedResult
            };
        });

        return NextResponse.json({ success: true, data: history });

    } catch (err: any) {
        return NextResponse.json(
            { success: false, error: '服务器内部错误', details: err.message },
            { status: 500 }
        );
    }
}
