'use client';

import { useState, useMemo, useEffect } from 'react';
import type {
  GradeEssayRequest,
  GradeEssayResponse,
  NormalizedResult,
  ExamType,
  UserFeedback
} from '@/lib/schema';
import { Loader2 } from 'lucide-react';
import { FeedbackSurvey } from './components/FeedbackSurvey';

// --------------------------------------------------------
// 简单的加载动画组件
// --------------------------------------------------------
function GradingLoader() {
  const [textIndex, setTextIndex] = useState(0);
  const LOADING_TEXTS = [
    '正在用心阅读您的德语作文...',
    '正在分析语法结构和动词变位...',
    '正在检查拼写错误...',
    'AI 老师正在斟酌修改建议...',
    '正在生成最后的评分报告...',
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setTextIndex((i) => (i + 1) % LOADING_TEXTS.length);
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center py-12 space-y-4">
      <Loader2 className="w-10 h-10 text-purple-600 animate-spin" />
      <p className="text-gray-600 text-lg animate-pulse">
        {LOADING_TEXTS[textIndex]}
      </p>
    </div>
  );
}

// --------------------------------------------------------
// 主页面组件
// --------------------------------------------------------
export default function Home() {
  // 状态管理
  const [text, setText] = useState('');
  const [topic, setTopic] = useState('');
  const [level, setLevel] = useState('B1'); // 固定为B1，当前版本仅支持B1 // 固定为B1，暂不开放其他级别
  const [examType, setExamType] = useState<ExamType>('goethe_b1');
  const [feedbackLanguage, setFeedbackLanguage] = useState<'de' | 'zh' | 'en'>('zh');

  // 词数统计 (前端简单版)
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<NormalizedResult | null>(null);
  const [traceId, setTraceId] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [retryMessage, setRetryMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // 历史记录状态
  const [historyList, setHistoryList] = useState<any[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  // 反馈问卷状态
  const [showFeedbackSurvey, setShowFeedbackSurvey] = useState(false);

  // 简单的前端字数统计
  const wordCount = useMemo(() => {
    const trimmed = text.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }, [text]);

  // 加载历史记录
  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/history');
      const json = await res.json();
      if (json.success) {
        setHistoryList(json.data);
      }
    } catch (err) {
      console.error('Failed to fetch history', err);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [result]); // 每次有新结果也刷新

  // 智能反馈问卷弹窗逻辑
  const checkAndShowFeedbackSurvey = () => {
    if (typeof window === 'undefined') return;

    const FEEDBACK_STORAGE_KEY = 'german_writing_feedback';
    const POSTPONE_STORAGE_KEY = 'german_writing_feedback_postponed';
    const GRADING_COUNT_KEY = 'german_writing_grading_count';

    // 检查是否已经提交过问卷
    const hasSubmitted = localStorage.getItem(FEEDBACK_STORAGE_KEY);
    if (hasSubmitted === 'submitted') {
      return; // 已经提交过，不再弹出
    }

    // 检查是否在推迟期内（7天内不再弹出）
    const postponedUntil = localStorage.getItem(POSTPONE_STORAGE_KEY);
    if (postponedUntil) {
      const postponeDate = new Date(postponedUntil);
      const now = new Date();
      if (now < postponeDate) {
        return; // 还在推迟期内，不弹出
      }
    }

    // 增加批改计数
    const currentCount = parseInt(localStorage.getItem(GRADING_COUNT_KEY) || '0', 10);
    const newCount = currentCount + 1;
    localStorage.setItem(GRADING_COUNT_KEY, newCount.toString());

    // 智能弹窗策略：
    // 1. 第3次批改后弹出
    // 2. 之后每完成5次批改弹出一次（但不超过7天内的推迟期）
    if (newCount === 3 || (newCount > 3 && newCount % 5 === 0)) {
      // 延迟2秒弹出，让用户先看到批改结果
      setTimeout(() => {
        setShowFeedbackSurvey(true);
      }, 2000);
    }
  };

  // 处理问卷提交
  const handleFeedbackSubmit = async (feedback: UserFeedback) => {
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ feedback }),
      });

      const json = await res.json();
      if (json.success) {
        // 标记已提交，不再弹出
        localStorage.setItem('german_writing_feedback', 'submitted');
        return;
      } else {
        throw new Error(json.error || '提交失败');
      }
    } catch (error) {
      console.error('提交反馈失败:', error);
      throw error;
    }
  };

  // 处理问卷关闭（用户选择"稍后再说"）
  const handleFeedbackClose = () => {
    setShowFeedbackSurvey(false);
    // 设置推迟期：7天内不再弹出
    const postponeDate = new Date();
    postponeDate.setDate(postponeDate.getDate() + 7);
    localStorage.setItem('german_writing_feedback_postponed', postponeDate.toISOString());
  };

  // 恢复历史
  const loadFromHistory = (item: any) => {
    if (!item.grading_result) return;
    const data = item.grading_result;
    setResult(data);
    setText(data.text || '');
    setTopic(data.topic || '');
    setLevel(data.level || 'B1');
    setExamType(data.exam_type || 'goethe_b1');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGrade = async (attempt: number = 0) => {
    if (!text.trim()) {
      alert('请输入德语作文');
      return;
    }
    if (!topic.trim()) {
      alert('请输入作文题目');
      return;
    }

    const maxRetries = 2; // 最多重试2次（总共3次尝试）
    
    setLoading(true);
    setResult(null);
    setErrorMessage(null);
    setRetryMessage(null);
    setRetryCount(attempt);

    // 如果是重试，显示提示
    if (attempt > 0) {
      setRetryMessage(`正在重新尝试批改（第 ${attempt + 1} 次 / 共 ${maxRetries + 1} 次）...`);
    }

    try {
      const payload: GradeEssayRequest = {
        text,
        topic,
        level,
        examType,
        feedbackLanguage,
      };

      const res = await fetch('/api/grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json: GradeEssayResponse = await res.json();
      
      // 保存Trace ID
      if (json.trace_id) {
        setTraceId(json.trace_id);
      }

      // 处理成功情况
      if (json.success && json.data) {
        setResult(json.data);
        setRetryCount(0);
        setRetryMessage(null);
        
        // 显示警告（如果有）
        if (json.warnings && json.warnings.length > 0) {
          console.warn('批改警告:', json.warnings);
        }
        
        // 如果是部分成功，显示提示
        if (json.status === 'PARTIAL_SUCCESS') {
          setRetryMessage('本次生成了简化版报告（已包含评分与核心建议），部分功能可能受限。');
          setTimeout(() => setRetryMessage(null), 5000);
        }
        
        // 智能弹窗逻辑：批改成功后检查是否需要显示问卷
        checkAndShowFeedbackSurvey();
        return;
      }

      // 处理失败情况
      const isRetryable = json.status === 'FAILED_RETRYABLE' && attempt < maxRetries;
      
      if (isRetryable) {
        // 可重试错误：等待后自动重试
        const delay = Math.min(1000 * Math.pow(2, attempt), 3000);
        setRetryMessage(`批改遇到临时问题，${Math.round(delay / 1000)}秒后自动重试...`);
        
        await new Promise(resolve => setTimeout(resolve, delay));
        return handleGrade(attempt + 1);
      } else {
        // 不可重试或已达到最大重试次数
        const errorMsg = json.error || json.retry_message || '批改失败';
        setErrorMessage(attempt >= maxRetries 
          ? `抱歉，经过 ${maxRetries + 1} 次尝试后仍无法完成批改。${errorMsg}。如问题持续，请联系客服。`
          : errorMsg
        );
        console.error('批改失败:', json);
      }
    } catch (err: any) {
      // 网络错误：如果是前两次尝试，自动重试
      if (attempt < maxRetries) {
        const delay = Math.min(1000 * Math.pow(2, attempt), 3000);
        setRetryMessage(`网络请求失败，${Math.round(delay / 1000)}秒后自动重试...`);
        
        await new Promise(resolve => setTimeout(resolve, delay));
        return handleGrade(attempt + 1);
      } else {
        setErrorMessage(`抱歉，经过 ${maxRetries + 1} 次尝试后仍无法连接服务器。请检查网络连接后重试。`);
        console.error('请求失败:', err);
      }
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------------------------------
  // 渲染函数：结果展示
  // --------------------------------------------------------
  const renderOfficialScore = () => {
    if (!result) return null;

    // 1. Goethe 模式展示
    if (result.exam_type === 'goethe_b1' && result.official_score_goethe_100) {
      const s = result.official_score_goethe_100;
      return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-8">
          <div className="flex items-baseline space-x-2 mb-4">
            <h2 className="text-4xl font-black text-purple-600">{s.total_score}</h2>
            <span className="text-gray-400">/ 100 分</span>
            <span className="text-sm px-2 py-1 bg-purple-100 text-purple-700 rounded ml-2">Goethe B1 官方标准</span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <ScoreCard
              label="Task"
              value={s.task_achievement}
              max={30}
              comment={s.task_achievement_comment}
            />
            <ScoreCard
              label="Coherence"
              value={s.coherence_structure}
              max={25}
              comment={s.coherence_structure_comment}
            />
            <ScoreCard
              label="Range"
              value={s.vocabulary_range}
              max={20}
              comment={s.vocabulary_range_comment}
            />
            <ScoreCard
              label="Accuracy"
              value={s.grammar_accuracy}
              max={25}
              comment={s.grammar_accuracy_comment}
            />
          </div>
        </div>
      );
    }

    // 2. TELC 模式展示
    if (result.exam_type === 'telc_b1' && result.official_score_telc_15) {
      const s = result.official_score_telc_15;
      return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-8">
          <div className="flex items-baseline space-x-2 mb-4">
            <h2 className="text-4xl font-black text-blue-600">{s.total}</h2>
            <span className="text-gray-400">/ 15 分</span>
            <span className="text-sm px-2 py-1 bg-blue-100 text-blue-700 rounded ml-2">TELC B1 官方标准</span>
          </div>

          <div className="text-sm text-gray-500 mb-4">
            (折算为 100 分制约: {result.converted_score_100} 分)
          </div>

          <div className="grid grid-cols-3 gap-4">
            <ScoreCard
              label="Aufgabe"
              value={s.task}
              max={5}
              comment={s.task_comment}
            />
            <ScoreCard
              label="Struktur"
              value={s.structure}
              max={5}
              comment={s.structure_comment}
            />
            <ScoreCard
              label="Sprache"
              value={s.language}
              max={5}
              comment={s.language_comment}
            />
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4 md:px-8">
      <div className="max-w-5xl mx-auto">
        <header className="mb-10 text-center md:text-left">
          <h1 className="text-3xl font-bold text-gray-900">🇩🇪 德语 B1 写作智能批改</h1>
          <p className="text-gray-500 mt-2">支持 Goethe / TELC 官方评分标准，基于用词、语法与逻辑深度分析</p>
        </header>

        {/* 左输入 / 右(下)预览 结构 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

          {/* 左侧：输入区 */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border space-y-4">
              {/* 配置行 */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">考试类型</label>
                  <select
                    value={examType}
                    onChange={(e) => setExamType(e.target.value as ExamType)}
                    className="w-full p-2 border rounded-md bg-gray-50 focus:ring-2 focus:ring-purple-200 outline-none"
                  >
                    <option value="goethe_b1">Goethe-Zertifikat B1</option>
                    <option value="telc_b1">telc Deutsch B1</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">目标等级</label>
                  <select
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                    className="w-full p-2 border rounded-md bg-gray-50 focus:ring-2 focus:ring-purple-200 outline-none"
                    disabled
                  >
                    <option value="B1">B1 (进阶)</option>
                  </select>
                  <p className="text-xs text-gray-500 mt-1">当前版本仅支持B1级别</p>
                </div>
              </div>

              {/* 第二行：反馈语言 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">反馈语言 (Feedback Language)</label>
                <div className="flex space-x-4">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="radio"
                      name="feedbackLang"
                      value="zh"
                      checked={feedbackLanguage === 'zh'}
                      onChange={() => setFeedbackLanguage('zh')}
                      className="text-purple-600 focus:ring-purple-500"
                    />
                    <span className="text-sm text-gray-700">中文反馈</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="radio"
                      name="feedbackLang"
                      value="de"
                      checked={feedbackLanguage === 'de'}
                      onChange={() => setFeedbackLanguage('de')}
                      className="text-purple-600 focus:ring-purple-500"
                    />
                    <span className="text-sm text-gray-700">Deutsch Feedback</span>
                  </label>
                </div>
              </div>

              {/* 题目 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">作文题目</label>
                <input
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="例如: Einladung zur Party (建议包含字数要求如 80-100字)"
                  className="w-full p-3 border rounded-md focus:ring-2 focus:ring-purple-200 outline-none"
                />
              </div>

              {/* 正文 */}
              <div className="relative">
                <label className="block text-sm font-medium text-gray-700 mb-1">作文内容</label>
                <textarea
                  rows={15}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Sehr geehrte Damen und Herren..."
                  className="w-full p-4 border rounded-md focus:ring-2 focus:ring-purple-200 outline-none resize-none font-mono text-sm leading-relaxed"
                />
                <div className="absolute bottom-3 right-3 text-xs text-gray-400 bg-white px-2 py-1 rounded border">
                  {wordCount} 词
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={() => handleGrade(0)}
                disabled={loading}
                className={`w-full py-3 rounded-lg font-semibold text-white transition-all
                  ${loading
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-purple-600 to-blue-600 hover:shadow-lg transform active:scale-[0.99]'}
                `}
              >
                {loading ? '正在分析中...' : '开始智能批改'}
              </button>
            </div>
          </div>

          {/* 右侧：结果区 */}
          <div className="space-y-6">
            {loading && (
              <div>
                <GradingLoader />
                {retryMessage && (
                  <div className="mt-4 p-4 bg-blue-50 border-l-4 border-blue-500 rounded-lg">
                    <p className="text-blue-700 text-sm">{retryMessage}</p>
                  </div>
                )}
              </div>
            )}
            
            {/* 错误提示 */}
            {errorMessage && !loading && (
              <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-xl shadow-sm">
                <h3 className="text-red-700 font-bold text-lg mb-2">❌ 批改失败</h3>
                <p className="text-red-600 mb-3">{errorMessage}</p>
                {traceId && (
                  <p className="text-xs text-red-500 mt-2">
                    分析编号: <code className="bg-red-100 px-2 py-1 rounded">{traceId}</code>
                  </p>
                )}
                <button
                  onClick={() => {
                    setErrorMessage(null);
                    handleGrade(0);
                  }}
                  className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  重新尝试
                </button>
              </div>
            )}

            {!loading && !result && (
              <div className="h-full flex items-center justify-center text-gray-400 border-2 border-dashed border-gray-200 rounded-xl min-h-[400px]">
                <p>在此处查看详细的 AI 批改报告</p>
              </div>
            )}

            {!loading && result && (
              <div className="animate-fade-in-up space-y-6">
                {/* Trace ID显示 */}
                {traceId && (
                  <div className="text-xs text-gray-400 text-right mb-2">
                    分析编号: <code className="bg-gray-100 px-2 py-1 rounded">{traceId}</code>
                  </div>
                )}
                
                {/* 部分成功提示 */}
                {retryMessage && (
                  <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-lg">
                    <p className="text-yellow-700 text-sm">⚠️ {retryMessage}</p>
                  </div>
                )}

                {/* 语言检测拦截 */}
                {result.is_german === false && (
                  <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-xl shadow-sm">
                    <h3 className="text-red-700 font-bold text-lg mb-2 basis-full">
                      🚫 非德语内容 / Language Mismatch
                    </h3>
                    <p className="text-red-600 mb-2">
                      系统检测到您的作文主要语言不是德语 (Detected: {result.detected_language})。
                    </p>
                    <p className="text-red-600 text-sm">
                      本系统仅支持标准的 **德语写作 (German Writing)** 批改。英语或其他语言无法获得准确评分。
                      请用德语重写后再次提交。
                    </p>
                  </div>
                )}

                {/* 前置：跑题警告 (不熔断，但严重扣分) */}
                {result.is_german !== false && result.topic_analysis?.is_off_topic && (
                  <div className="bg-orange-50 border-l-4 border-orange-500 p-6 rounded-xl shadow-sm">
                    <h3 className="text-orange-800 font-bold text-lg mb-2 flex items-center">
                      ⚠️ 严重跑题警告 (Thema verfehlt)
                    </h3>
                    <p className="text-orange-700 font-medium mb-1">
                      您的作文内容未回应题目要求的核心点，分数已被强制扣减。
                    </p>
                    <div className="text-sm text-orange-600 mt-2 p-3 bg-orange-100/50 rounded-lg">
                      <strong>原因：</strong> {result.topic_analysis.reason}
                      {result.topic_analysis.missed_aspects && result.topic_analysis.missed_aspects.length > 0 && (
                        <div className="mt-1">
                          <strong>遗漏点：</strong> {result.topic_analysis.missed_aspects.join('; ')}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 只有是德语时才显示分数 */}
                {result.is_german !== false && (
                  <>
                    {/* 1. 分数卡片 */}
                    {renderOfficialScore()}

                    {/* 2. 考官评语 */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                      <h3 className="font-bold text-gray-800 mb-3 flex items-center">
                        👨‍🏫 考官点评 <span className="text-xs font-normal text-gray-500 ml-2">(DE / ZH)</span>
                      </h3>
                      <div className="space-y-4">
                        <div className="p-3 bg-purple-50 text-purple-900 rounded-lg text-sm italic border-l-4 border-purple-300">
                          "{result.examiner_comment}"
                        </div>
                        <div className="text-gray-700 text-sm leading-relaxed">
                          {result.teacher_feedback.summary}
                        </div>
                      </div>
                    </div>

                    {/* 3. 详细修改建议 */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                      <h3 className="font-bold text-gray-800 mb-4 flex items-center">
                        📝 逐句精修
                        <span className="ml-2 px-2 py-0.5 bg-red-100 text-red-600 text-xs rounded-full">
                          {result.teacher_feedback.errors_detailed.length} 处问题
                        </span>
                      </h3>

                      <div className="space-y-4">
                        {result.teacher_feedback.errors_detailed.map((err, idx) => (
                          <div key={idx} className="p-4 rounded-lg border border-red-100 bg-red-50/30">
                            <div className="flex justify-between items-start mb-2">
                              <span className="text-xs font-bold uppercase tracking-wider text-red-500 bg-red-100 px-2 py-0.5 rounded">
                                {err.type}
                              </span>
                              <span className="text-xs text-gray-400">{err.position}</span>
                            </div>

                            <div className="grid grid-cols-1 gap-2 text-sm">
                              <div className="line-through text-gray-400">{err.original}</div>
                              <div className="text-green-700 font-medium flex items-center">
                                ➔ {err.correction}
                              </div>
                            </div>

                            <div className="mt-2 text-xs text-gray-600 border-t border-red-100/50 pt-2">
                              💡 {err.explanation}
                            </div>
                          </div>
                        ))}

                        {result.teacher_feedback.errors_detailed.length === 0 && (
                          <div className="text-center text-gray-500 py-4">
                            太棒了！AI 没有发现明显的语法或拼写错误 🎉
                          </div>
                        )}
                      </div>
                    </div>

                    {/* 4. 学习建议 */}
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-xl border border-blue-100">
                      <h3 className="font-bold text-blue-900 mb-3">🚀 提升建议</h3>
                      <ul className="space-y-2">
                        {result.teacher_feedback.suggestions.map((s, i) => (
                          <li key={i} className="flex items-start text-sm text-blue-800">
                            <span className="mr-2">•</span>
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </>
                )}

              </div>
            )}
          </div>
        </div>
      </div>

      {/* 历史记录区域 */}
      {historyList.length > 0 && (
        <div className="max-w-5xl mx-auto mt-12 pt-8 border-t border-gray-200">
          <h2 className="text-xl font-bold text-gray-800 mb-6">📜 最近的批改记录 (Database Verification)</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {historyList.map((item) => {
              // 简化显示
              const score = item.grading_result?.official_score_goethe_100?.total_score
                || item.grading_result?.converted_score_100
                || '?';
              const dateStr = new Date(item.created_at).toLocaleString('zh-CN', { hour12: false });

              return (
                <button
                  key={item.id}
                  onClick={() => loadFromHistory(item)}
                  className="text-left p-4 bg-white border rounded-xl hover:shadow-md transition-all group"
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-mono text-gray-400">{dateStr}</span>
                    <span className="text-sm font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded">
                      {score} 分
                    </span>
                  </div>
                  <div className="font-semibold text-gray-800 truncate mb-1 group-hover:text-purple-700">
                    {item.topic || '无标题'}
                  </div>
                  <div className="text-xs text-gray-500">
                    {item.grading_result?.level} · {item.grading_result?.exam_type === 'telc_b1' ? 'TELC' : 'Goethe'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 反馈问卷弹窗 */}
      {showFeedbackSurvey && (
        <FeedbackSurvey
          onClose={handleFeedbackClose}
          onSubmit={handleFeedbackSubmit}
        />
      )}
    </main>
  );
}

// 小组件：分数展示块
function ScoreCard({ label, value, max, comment }: { label: string, value: number, max: number, comment?: string }) {
  const percentage = Math.round((value / max) * 100);
  let colorClass = 'bg-gray-200';
  if (percentage >= 80) colorClass = 'bg-green-500';
  else if (percentage >= 60) colorClass = 'bg-yellow-500';
  else colorClass = 'bg-red-500';

  return (
    <div className="p-4 bg-gray-50 rounded-lg flex flex-col h-full border border-gray-100">
      <div className="text-xs text-gray-500 mb-1 uppercase tracking-wide font-semibold">{label}</div>

      <div className="flex items-end space-x-2 mb-2">
        <span className="font-bold text-gray-800 text-2xl leading-none">{value}</span>
        <span className="text-xs text-gray-400 font-normal mb-0.5">/ {max}</span>
      </div>

      <div className="w-full bg-gray-200 h-1.5 rounded-full mb-3 overflow-hidden">
        <div
          className={`h-full ${colorClass} transition-all duration-500`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* 新增：显示分项评语 */}
      {comment && (
        <div className="mt-auto pt-2 text-xs text-gray-600 border-t border-gray-200 leading-relaxed">
          {comment}
        </div>
      )}
    </div>
  );
}
