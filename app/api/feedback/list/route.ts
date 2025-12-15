import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// 开发者查看反馈的API
// 注意：在生产环境中应该添加身份验证
export async function GET(request: NextRequest) {
    try {
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

        if (!supabaseUrl || !supabaseKey) {
            return NextResponse.json(
                { success: false, error: 'Supabase not configured' },
                { status: 500 }
            );
        }

        const supabase = createClient(supabaseUrl, supabaseKey);
        
        // 获取查询参数
        const searchParams = request.nextUrl.searchParams;
        const limit = parseInt(searchParams.get('limit') || '50', 10);
        const offset = parseInt(searchParams.get('offset') || '0', 10);

        // 查询反馈数据
        const { data, error, count } = await supabase
            .from('user_feedback')
            .select('*', { count: 'exact' })
            .order('created_at', { ascending: false })
            .range(offset, offset + limit - 1);

        if (error) {
            console.error('Supabase Error:', error);
            return NextResponse.json(
                { success: false, error: error.message },
                { status: 500 }
            );
        }

        // 解析JSON字段
        const feedback = (data || []).map((item: any) => ({
            ...item,
            most_helpful_features: typeof item.most_helpful_features === 'string' 
                ? JSON.parse(item.most_helpful_features) 
                : item.most_helpful_features,
            desired_features: typeof item.desired_features === 'string'
                ? JSON.parse(item.desired_features)
                : item.desired_features,
        }));

        return NextResponse.json({
            success: true,
            data: feedback,
            total: count || 0,
            limit,
            offset,
        });

    } catch (error: any) {
        console.error('API Error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal Server Error', details: error.message },
            { status: 500 }
        );
    }
}

