'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import type { UserFeedback } from '@/lib/schema';

interface FeedbackSurveyProps {
    onClose: () => void;
    onSubmit: (feedback: UserFeedback) => Promise<void>;
}

export function FeedbackSurvey({ onClose, onSubmit }: FeedbackSurveyProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    
    const [formData, setFormData] = useState<Partial<UserFeedback>>({
        overall_satisfaction: 0,
        accuracy_satisfaction: 0,
        feedback_helpfulness: 0,
        most_helpful_features: [],
        desired_features: [],
    });

    const handleRatingChange = (field: keyof UserFeedback, value: number) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleCheckboxChange = (field: 'most_helpful_features' | 'desired_features', value: string) => {
        setFormData(prev => {
            const current = prev[field] || [];
            const newValue = current.includes(value)
                ? current.filter(v => v !== value)
                : [...current, value];
            return { ...prev, [field]: newValue };
        });
    };

    const handleSubmit = async () => {
        if (!formData.overall_satisfaction || !formData.accuracy_satisfaction || !formData.feedback_helpfulness) {
            alert('请完成所有必填项');
            return;
        }

        setIsSubmitting(true);
        try {
            const feedback: UserFeedback = {
                overall_satisfaction: formData.overall_satisfaction!,
                accuracy_satisfaction: formData.accuracy_satisfaction!,
                feedback_helpfulness: formData.feedback_helpfulness!,
                most_helpful_features: formData.most_helpful_features || [],
                desired_features: formData.desired_features || [],
                positive_feedback: formData.positive_feedback || '',
                improvement_suggestions: formData.improvement_suggestions || '',
                other_comments: formData.other_comments || '',
                user_agent: typeof window !== 'undefined' ? window.navigator.userAgent : '',
                timestamp: new Date().toISOString(),
            };
            
            await onSubmit(feedback);
            setSubmitted(true);
            setTimeout(() => {
                onClose();
            }, 2000);
        } catch (error) {
            console.error('提交反馈失败:', error);
            alert('提交失败，请稍后重试');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (submitted) {
        return (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 text-center">
                    <div className="text-6xl mb-4">🎉</div>
                    <h3 className="text-xl font-bold text-gray-800 mb-2">感谢您的反馈！</h3>
                    <p className="text-gray-600">您的意见对我们非常重要，将帮助我们改进产品。</p>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
            <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                {/* 头部 */}
                <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">用户反馈问卷</h2>
                        <p className="text-sm text-gray-500 mt-1">帮助我们改进产品体验（约2分钟）</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* 内容 */}
                <div className="p-6 space-y-8">
                    {/* 1. 整体满意度 */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-3">
                            1. 整体满意度 <span className="text-red-500">*</span>
                        </label>
                        <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-500">非常不满意</span>
                            <div className="flex space-x-2">
                                {[1, 2, 3, 4, 5].map(score => (
                                    <button
                                        key={score}
                                        onClick={() => handleRatingChange('overall_satisfaction', score)}
                                        className={`w-12 h-12 rounded-lg border-2 transition-all ${
                                            formData.overall_satisfaction === score
                                                ? 'bg-purple-600 border-purple-600 text-white'
                                                : 'border-gray-300 text-gray-600 hover:border-purple-300'
                                        }`}
                                    >
                                        {score}
                                    </button>
                                ))}
                            </div>
                            <span className="text-sm text-gray-500">非常满意</span>
                        </div>
                    </div>

                    {/* 2. 评分准确性满意度 */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-3">
                            2. 评分准确性满意度 <span className="text-red-500">*</span>
                        </label>
                        <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-500">非常不满意</span>
                            <div className="flex space-x-2">
                                {[1, 2, 3, 4, 5].map(score => (
                                    <button
                                        key={score}
                                        onClick={() => handleRatingChange('accuracy_satisfaction', score)}
                                        className={`w-12 h-12 rounded-lg border-2 transition-all ${
                                            formData.accuracy_satisfaction === score
                                                ? 'bg-purple-600 border-purple-600 text-white'
                                                : 'border-gray-300 text-gray-600 hover:border-purple-300'
                                        }`}
                                    >
                                        {score}
                                    </button>
                                ))}
                            </div>
                            <span className="text-sm text-gray-500">非常满意</span>
                        </div>
                    </div>

                    {/* 3. 反馈有用性满意度 */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-3">
                            3. 反馈有用性满意度 <span className="text-red-500">*</span>
                        </label>
                        <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-500">非常不满意</span>
                            <div className="flex space-x-2">
                                {[1, 2, 3, 4, 5].map(score => (
                                    <button
                                        key={score}
                                        onClick={() => handleRatingChange('feedback_helpfulness', score)}
                                        className={`w-12 h-12 rounded-lg border-2 transition-all ${
                                            formData.feedback_helpfulness === score
                                                ? 'bg-purple-600 border-purple-600 text-white'
                                                : 'border-gray-300 text-gray-600 hover:border-purple-300'
                                        }`}
                                    >
                                        {score}
                                    </button>
                                ))}
                            </div>
                            <span className="text-sm text-gray-500">非常满意</span>
                        </div>
                    </div>

                    {/* 4. 最有帮助的功能 */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-3">
                            4. 您觉得哪些功能最有帮助？（可多选）
                        </label>
                        <div className="space-y-2">
                            {[
                                '详细语法错误分析',
                                '逐句精修建议',
                                '官方评分标准',
                                '学习提升建议',
                                '语言检测功能',
                                '跑题检测功能'
                            ].map(feature => (
                                <label key={feature} className="flex items-center space-x-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={(formData.most_helpful_features || []).includes(feature)}
                                        onChange={() => handleCheckboxChange('most_helpful_features', feature)}
                                        className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                                    />
                                    <span className="text-sm text-gray-700">{feature}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* 5. 希望添加的功能 */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-3">
                            5. 您希望添加哪些功能？（可多选）
                        </label>
                        <div className="space-y-2">
                            {[
                                '更多考试类型支持（A2, B2, C1等）',
                                '作文模板和示例',
                                '词汇量测试',
                                '学习进度追踪',
                                '导出PDF报告',
                                '多语言界面支持',
                                '移动端APP',
                                '其他（请在下方填写）'
                            ].map(feature => (
                                <label key={feature} className="flex items-center space-x-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={(formData.desired_features || []).includes(feature)}
                                        onChange={() => handleCheckboxChange('desired_features', feature)}
                                        className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                                    />
                                    <span className="text-sm text-gray-700">{feature}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* 6. 正面反馈 */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            6. 您最喜欢这个应用的哪些方面？
                        </label>
                        <textarea
                            value={formData.positive_feedback || ''}
                            onChange={(e) => setFormData(prev => ({ ...prev, positive_feedback: e.target.value }))}
                            placeholder="请分享您的正面反馈..."
                            rows={3}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-200 outline-none resize-none"
                        />
                    </div>

                    {/* 7. 改进建议 */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            7. 您有什么改进建议？
                        </label>
                        <textarea
                            value={formData.improvement_suggestions || ''}
                            onChange={(e) => setFormData(prev => ({ ...prev, improvement_suggestions: e.target.value }))}
                            placeholder="请分享您的改进建议..."
                            rows={3}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-200 outline-none resize-none"
                        />
                    </div>

                    {/* 8. 其他意见 */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            8. 其他意见或建议
                        </label>
                        <textarea
                            value={formData.other_comments || ''}
                            onChange={(e) => setFormData(prev => ({ ...prev, other_comments: e.target.value }))}
                            placeholder="任何其他想法..."
                            rows={2}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-200 outline-none resize-none"
                        />
                    </div>
                </div>

                {/* 底部按钮 */}
                <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6 flex justify-end space-x-3">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        稍后再说
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? '提交中...' : '提交反馈'}
                    </button>
                </div>
            </div>
        </div>
    );
}

