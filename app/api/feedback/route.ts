import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import type { FeedbackSubmissionRequest, FeedbackSubmissionResponse } from '@/lib/schema';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json() as FeedbackSubmissionRequest;
        const { feedback } = body;

        if (!feedback) {
            return NextResponse.json(
                { success: false, error: 'Missing feedback data' },
                { status: 400 }
            );
        }

        // 验证必填字段
        if (!feedback.overall_satisfaction || !feedback.accuracy_satisfaction || !feedback.feedback_helpfulness) {
            return NextResponse.json(
                { success: false, error: 'Missing required fields' },
                { status: 400 }
            );
        }

        // 保存到Supabase
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

        if (!supabaseUrl || !supabaseKey) {
            return NextResponse.json(
                { success: false, error: 'Supabase not configured' },
                { status: 500 }
            );
        }

        const supabase = createClient(supabaseUrl, supabaseKey);
        
        const { data, error } = await supabase
            .from('user_feedback')
            .insert({
                overall_satisfaction: feedback.overall_satisfaction,
                accuracy_satisfaction: feedback.accuracy_satisfaction,
                feedback_helpfulness: feedback.feedback_helpfulness,
                most_helpful_features: JSON.stringify(feedback.most_helpful_features || []),
                desired_features: JSON.stringify(feedback.desired_features || []),
                positive_feedback: feedback.positive_feedback || null,
                improvement_suggestions: feedback.improvement_suggestions || null,
                other_comments: feedback.other_comments || null,
                user_agent: feedback.user_agent || null,
                created_at: feedback.timestamp || new Date().toISOString(),
            })
            .select()
            .single();

        if (error) {
            console.error('Supabase Error:', error);
            return NextResponse.json(
                { success: false, error: error.message },
                { status: 500 }
            );
        }

        const response: FeedbackSubmissionResponse = {
            success: true,
            message: 'Feedback submitted successfully',
        };

        return NextResponse.json(response);

    } catch (error: any) {
        console.error('API Error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal Server Error', details: error.message },
            { status: 500 }
        );
    }
}

