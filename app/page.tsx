'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Identity, Answer, ArticleStyle } from '@/lib/types';
import { IDENTITY_DESC, getTitleByScore } from '@/lib/questions';

export default function Home() {
  const [stage, setStage] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [identity, setIdentity] = useState<Identity | ''>('');
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [showWarning, setShowWarning] = useState(false);
  const [totalScore, setTotalScore] = useState(0);
  const [title, setTitle] = useState('');
  const [article, setArticle] = useState('');
  const [displayedArticle, setDisplayedArticle] = useState('');
  const [articleStyle, setArticleStyle] = useState<ArticleStyle>('romantic');
  const [isTyping, setIsTyping] = useState(false);
  const [userName, setUserName] = useState('');  // 用户的名字
  const [partnerName, setPartnerName] = useState('');  // 伴侣的名字

  // 选择身份
  const handleSelectIdentity = async (selectedIdentity: Identity) => {
    setIdentity(selectedIdentity);
    setLoading(true);

    try {
      const response = await fetch('/api/generate-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identity: selectedIdentity }),
      });

      const data = await response.json();
      setQuestions(data.questions);
      setStage(2);
    } catch (error) {
      console.error('生成问题失败:', error);
      alert('生成问题失败,请重试');
    } finally {
      setLoading(false);
    }
  };

  // 下一题
  const handleNextQuestion = () => {
    const wordCount = currentAnswer.trim().length;

    if (wordCount < 20 && !showWarning) {
      setShowWarning(true);
      return;
    }

    const newAnswer: Answer = {
      questionId: currentIndex + 1,
      question: questions[currentIndex],
      answer: currentAnswer.trim(),
      wordCount,
      timestamp: new Date(),
      isSkipped: wordCount < 20,
    };

    setAnswers([...answers, newAnswer]);
    setCurrentAnswer('');
    setShowWarning(false);

    if (currentIndex < 9) {
      setCurrentIndex(currentIndex + 1);
    } else {
      // 所有问题回答完毕,开始评分
      handleEvaluateScore([...answers, newAnswer]);
    }
  };

  // 评分
  const handleEvaluateScore = async (allAnswers: Answer[]) => {
    setStage(3); // 显示加载

    try {
      const response = await fetch('/api/evaluate-score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identity, answers: allAnswers }),
      });

      const data = await response.json();
      setTotalScore(data.total_score);
      setTitle(getTitleByScore(data.total_score));

      // 生成文章
      await handleGenerateArticle(data.total_score, data.highlights, allAnswers);
    } catch (error) {
      console.error('评分失败:', error);
      alert('评分失败,请重试');
      setStage(2);
    }
  };

  // 生成文章
  const handleGenerateArticle = async (score: number, highlights: string[], allAnswers: Answer[]) => {
    try {
      const response = await fetch('/api/generate-article', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identity,
          total_score: score,
          answers: allAnswers,
          highlights,
          style: articleStyle,
          userName: userName || '朋友',
          partnerName: partnerName || '',
        }),
      });

      const data = await response.json();
      setArticle(data.article);
      setStage(4);

      // 打字机效果
      typewriterEffect(data.article);
    } catch (error) {
      console.error('生成文章失败:', error);
      alert('生成文章失败,请重试');
      setStage(2);
    }
  };

  // 打字机效果
  const typewriterEffect = (text: string) => {
    setIsTyping(true);
    setDisplayedArticle('');
    let index = 0;

    const timer = setInterval(() => {
      if (index < text.length) {
        setDisplayedArticle((prev) => prev + text[index]);
        index++;
      } else {
        clearInterval(timer);
        setIsTyping(false);
      }
    }, 30);

    return () => clearInterval(timer);
  };

  // 重新生成文章
  const handleRegenerateArticle = async () => {
    setStage(3);
    await handleGenerateArticle(totalScore, [], answers);
  };

  // 换风格
  const handleChangeStyle = async (newStyle: ArticleStyle) => {
    setArticleStyle(newStyle);
    setStage(3);
    await handleGenerateArticle(totalScore, [], answers);
  };

  // 重新测试
  const handleRestart = () => {
    setStage(1);
    setIdentity('');
    setQuestions([]);
    setCurrentIndex(0);
    setCurrentAnswer('');
    setAnswers([]);
    setTotalScore(0);
    setTitle('');
    setArticle('');
    setDisplayedArticle('');
    setArticleStyle('romantic');
    setUserName('');
    setPartnerName('');
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <AnimatePresence mode="wait">
        {/* Stage 1: 选择身份 */}
        {stage === 1 && (
          <motion.div
            key="stage1"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            className="text-center max-w-4xl w-full"
          >
            <h1 className="text-4xl md:text-5xl font-bold text-rose-400 mb-4">情人节限定</h1>
            <p className="text-gray-400 mb-8 italic text-lg">—— 探寻爱的深度 ——</p>

            {/* 名字输入区域 */}
            <div className="max-w-md mx-auto mb-12 space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-2">你的名字 (用于文章中的称呼)</label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="例如: 小明"
                  className="w-full px-4 py-3 border-2 border-rose-100 rounded-xl focus:border-rose-300 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">TA的名字 (可选,用于文章结尾署名)</label>
                <input
                  type="text"
                  value={partnerName}
                  onChange={(e) => setPartnerName(e.target.value)}
                  placeholder="例如: 小红 (可选)"
                  className="w-full px-4 py-3 border-2 border-rose-100 rounded-xl focus:border-rose-300 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-8">
              {(['心动恋人', '灵魂伴侣', '暧昧观察'] as Identity[]).map((id) => (
                <motion.div
                  key={id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleSelectIdentity(id)}
                  className="group cursor-pointer"
                >
                  <div className="w-40 h-40 md:w-48 md:h-48 rounded-full border-2 border-rose-200 bg-white shadow-lg flex items-center justify-center p-6 transition-all duration-500 group-hover:bg-rose-50 group-hover:border-rose-400">
                    <span className="text-xl font-bold text-rose-400 transition-colors group-hover:text-rose-600">{id}</span>
                  </div>
                  <p className="mt-4 text-sm text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity text-center">
                    {IDENTITY_DESC[id]}
                  </p>
                </motion.div>
              ))}
            </div>

            {loading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-12 text-rose-300 flex items-center justify-center gap-2"
              >
                <div className="w-2 h-2 bg-rose-300 rounded-full loading-dot"></div>
                <div className="w-2 h-2 bg-rose-300 rounded-full loading-dot"></div>
                <div className="w-2 h-2 bg-rose-300 rounded-full loading-dot"></div>
                <span className="ml-2">正在编织专属话题...</span>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* Stage 2: 回答问题 */}
        {stage === 2 && (
          <motion.div
            key="stage2"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            className="w-full max-w-md bg-white rounded-[2rem] p-8 md:p-10 shadow-2xl border border-rose-50"
          >
            <div className="flex justify-between items-center mb-8">
              <span className="px-4 py-1 bg-rose-50 text-rose-400 rounded-full text-xs tracking-widest uppercase font-sans">
                {identity} · Q {currentIndex + 1}/10
              </span>
              <div className="w-12 h-1 bg-rose-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-rose-400 transition-all duration-300"
                  style={{ width: `${((currentIndex + 1) / 10) * 100}%` }}
                ></div>
              </div>
            </div>

            <h2 className="text-xl md:text-2xl leading-relaxed min-h-[120px] text-[#4A3731]">
              {questions[currentIndex]}
            </h2>

            <div className="mt-8 space-y-6">
              <textarea
                value={currentAnswer}
                onChange={(e) => setCurrentAnswer(e.target.value)}
                placeholder="在这里写下你的回答...说得越多,爱意越浓 💕"
                className="w-full h-32 p-4 border-2 border-rose-100 rounded-xl focus:border-rose-300 focus:outline-none resize-none text-gray-700"
              ></textarea>

              <div className="flex justify-between items-center text-sm text-gray-400">
                <span>已输入 {currentAnswer.trim().length}/20字</span>
                {currentAnswer.trim().length >= 20 && <span className="text-rose-400">✓</span>}
              </div>

              <button
                onClick={handleNextQuestion}
                className="w-full py-4 bg-rose-400 text-white rounded-2xl font-bold shadow-xl shadow-rose-100 hover:bg-rose-500 hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                {currentIndex === 9 ? "生成深度洞察报告" : "下一题 →"}
              </button>
            </div>

            {/* 温馨提示弹窗 */}
            <AnimatePresence>
              {showWarning && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
                >
                  <div className="bg-white rounded-2xl p-8 max-w-sm w-full text-center">
                    <h3 className="text-2xl mb-4">💕 温馨提示</h3>
                    <p className="text-gray-600 mb-6">说得越多,爱意越浓哦~<br/>再多写几个字吧,至少需要20字呢</p>
                    <div className="flex gap-4">
                      <button
                        onClick={() => setShowWarning(false)}
                        className="flex-1 py-3 bg-rose-100 text-rose-400 rounded-xl font-bold hover:bg-rose-200 transition-colors"
                      >
                        继续编辑
                      </button>
                      <button
                        onClick={() => {
                          setShowWarning(false);
                          handleNextQuestion();
                        }}
                        className="flex-1 py-3 bg-gray-100 text-gray-400 rounded-xl font-bold hover:bg-gray-200 transition-colors"
                      >
                        直接跳过
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Stage 3: 加载中 */}
        {stage === 3 && (
          <motion.div
            key="stage3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-center"
          >
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="w-3 h-3 bg-rose-300 rounded-full loading-dot"></div>
              <div className="w-3 h-3 bg-rose-300 rounded-full loading-dot"></div>
              <div className="w-3 h-3 bg-rose-300 rounded-full loading-dot"></div>
            </div>
            <p className="text-rose-400 text-lg">正在分析爱意...</p>
          </motion.div>
        )}

        {/* Stage 4: 结果展示 */}
        {stage === 4 && (
          <motion.div
            key="stage4"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            className="w-full max-w-2xl bg-white rounded-2xl p-8 md:p-12 shadow-2xl border-t-[12px] border-rose-200"
          >
            <h2 className="text-center text-3xl font-bold text-rose-500 mb-8">深度关系洞察报告</h2>

            <div className="mb-10 flex justify-center gap-8 md:gap-12 text-center">
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">关系身份</p>
                <p className="font-bold text-lg">{identity}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">关系深度</p>
                <p className="font-bold text-lg text-rose-400">{totalScore}/100</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">契合等级</p>
                <p className="font-bold text-lg text-rose-400">{title}</p>
              </div>
            </div>

            <div className="text-lg leading-loose text-gray-700 whitespace-pre-wrap italic border-l-2 border-rose-100 pl-6 py-4 min-h-[300px]">
              <span className={isTyping ? 'typing-cursor' : ''}>{displayedArticle}</span>
            </div>

            {!isTyping && displayedArticle && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-12 pt-8 border-t border-dashed"
              >
                <div className="mb-6 flex flex-wrap gap-2 justify-center">
                  <button
                    onClick={() => handleChangeStyle('romantic')}
                    className={`px-4 py-2 rounded-full text-sm font-bold transition-colors ${
                      articleStyle === 'romantic'
                        ? 'bg-rose-400 text-white'
                        : 'bg-rose-100 text-rose-400 hover:bg-rose-200'
                    }`}
                  >
                    浪漫诗意
                  </button>
                  <button
                    onClick={() => handleChangeStyle('humorous')}
                    className={`px-4 py-2 rounded-full text-sm font-bold transition-colors ${
                      articleStyle === 'humorous'
                        ? 'bg-rose-400 text-white'
                        : 'bg-rose-100 text-rose-400 hover:bg-rose-200'
                    }`}
                  >
                    幽默轻松
                  </button>
                  <button
                    onClick={() => handleChangeStyle('insightful')}
                    className={`px-4 py-2 rounded-full text-sm font-bold transition-colors ${
                      articleStyle === 'insightful'
                        ? 'bg-rose-400 text-white'
                        : 'bg-rose-100 text-rose-400 hover:bg-rose-200'
                    }`}
                  >
                    深度洞察
                  </button>
                </div>

                <div className="flex flex-wrap gap-4 justify-center">
                  <button
                    onClick={handleRegenerateArticle}
                    className="px-6 py-3 bg-rose-100 text-rose-400 rounded-xl font-bold hover:bg-rose-200 transition-colors"
                  >
                    重新生成
                  </button>
                  <button
                    onClick={handleRestart}
                    className="px-6 py-3 bg-gray-100 text-gray-400 rounded-xl font-bold hover:bg-gray-200 transition-colors"
                  >
                    重新测试
                  </button>
                </div>

                <div className="mt-8 text-center text-gray-400 text-sm">
                  <p className="mb-1 font-bold">2026.02.14 · VALENTINE'S DAY</p>
                  <p>长按截图分享给TA 💕</p>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
