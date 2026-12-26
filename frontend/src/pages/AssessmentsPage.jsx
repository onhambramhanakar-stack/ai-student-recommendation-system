import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Brain,
  Code2,
  Compass,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Sparkles,
  History,
  Award,
  Loader2,
  ArrowRight,
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

const TABS = [
  {
    id: 'aptitude',
    label: 'Aptitude Assessment',
    moduleTag: 'Module 3',
    subtitle: 'Quantitative, Logical & Verbal Reasoning',
    icon: Brain,
  },
  {
    id: 'skill',
    label: 'Skill Assessment',
    moduleTag: 'Module 4',
    subtitle: 'DSA, SQL, Machine Learning, React & Web APIs',
    icon: Code2,
  },
  {
    id: 'interest',
    label: 'Interest Assessment',
    moduleTag: 'Module 5',
    subtitle: 'Domain Affinity & RIASEC Career Profiling',
    icon: Compass,
  },
];

function formatDate(dateStr) {
  try {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateStr || '—';
  }
}

export default function AssessmentsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = ['aptitude', 'skill', 'interest'].includes(searchParams.get('tab'))
    ? searchParams.get('tab')
    : 'aptitude';

  const [activeTab, setActiveTab] = useState(initialTab);
  const [questionsMap, setQuestionsMap] = useState({ aptitude: [], skill: [], interest: [] });
  const [history, setHistory] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const [answersByTab, setAnswersByTab] = useState({ aptitude: {}, skill: {}, interest: {} });
  const [questionIndexByTab, setQuestionIndexByTab] = useState({
    aptitude: 0,
    skill: 0,
    interest: 0,
  });
  const [latestResultByTab, setLatestResultByTab] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && ['aptitude', 'skill', 'interest'].includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      try {
        const [qRes, hRes] = await Promise.all([
          api.getAssessmentQuestions(),
          api.getAssessmentHistory(),
        ]);
        if (!active) return;
        setQuestionsMap(qRes.questions || { aptitude: [], skill: [], interest: [] });
        setHistory(hRes.history || []);
        setSummary(hRes.summary || null);
      } catch (err) {
        toast.error(err.message || 'Failed to load assessment modules.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadData();
    return () => {
      active = false;
    };
  }, [toast]);

  const activeQuestions = useMemo(
    () => questionsMap[activeTab] || [],
    [questionsMap, activeTab]
  );
  const currentAnswers = answersByTab[activeTab] || {};
  const currentIdx = questionIndexByTab[activeTab] || 0;
  const currentQuestion = activeQuestions[currentIdx] || null;
  const answeredCount = Object.keys(currentAnswers).length;
  const activeResult = latestResultByTab[activeTab] || null;

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId });
  };

  const handleSelectOption = (questionId, optionIdx) => {
    setAnswersByTab((prev) => ({
      ...prev,
      [activeTab]: {
        ...prev[activeTab],
        [questionId]: optionIdx,
      },
    }));
  };

  const setCurrentIdx = (idx) => {
    setQuestionIndexByTab((prev) => ({
      ...prev,
      [activeTab]: Math.max(0, Math.min(activeQuestions.length - 1, idx)),
    }));
  };

  const handleSubmitQuiz = async () => {
    if (answeredCount < activeQuestions.length) {
      toast.warning(
        `Please answer all ${activeQuestions.length} questions (${answeredCount}/${activeQuestions.length} completed).`
      );
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.submitAssessment(activeTab, currentAnswers);
      setLatestResultByTab((prev) => ({ ...prev, [activeTab]: res.attempt }));
      setSummary(res.summary || summary);
      setHistory((prev) => [res.attempt, ...prev]);
      toast.success(
        `${activeTab.toUpperCase()} completed — Score: ${res.attempt.score}%! AI recommendations updated.`
      );
    } catch (err) {
      toast.error(err.message || 'Could not submit assessment.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetake = () => {
    setLatestResultByTab((prev) => {
      const copy = { ...prev };
      delete copy[activeTab];
      return copy;
    });
    setAnswersByTab((prev) => ({ ...prev, [activeTab]: {} }));
    setQuestionIndexByTab((prev) => ({ ...prev, [activeTab]: 0 }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 3 Category Tabs */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          const latest = summary?.latestByCategory?.[tab.id];

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSelectTab(tab.id)}
              className={`text-left p-5 rounded-2xl border transition-all ${
                isActive
                  ? 'bg-gradient-to-br from-indigo-600 to-indigo-700 text-white border-indigo-600 shadow-lg shadow-indigo-600/20'
                  : 'saas-card-interactive text-slate-900'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <div
                  className={`p-2.5 rounded-xl ${
                    isActive ? 'bg-white/15 text-white' : 'bg-indigo-50 text-indigo-600'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span
                  className={`text-xs font-bold px-2.5 py-0.5 rounded-full tabular-nums ${
                    latest
                      ? isActive
                        ? 'bg-emerald-400/25 text-emerald-100'
                        : 'bg-emerald-50 text-emerald-700'
                      : isActive
                      ? 'bg-white/15 text-indigo-100'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {latest ? `Latest: ${latest.score}%` : tab.moduleTag}
                </span>
              </div>
              <h3 className="font-display text-base font-bold">{tab.label}</h3>
              <p
                className={`text-[13px] mt-1 ${
                  isActive ? 'text-indigo-100' : 'text-slate-500'
                }`}
              >
                {tab.subtitle}
              </p>
            </button>
          );
        })}
      </section>

      {/* Active Quiz Card OR Instant Result Card */}
      <section className="saas-card overflow-hidden">
        {activeResult ? (
          <div className="p-5 sm:p-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 pb-6 border-b border-slate-100">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-600 to-teal-500 flex flex-col items-center justify-center text-white shadow-lg shadow-indigo-500/25 shrink-0">
                  <span className="font-display text-2xl font-extrabold leading-none tabular-nums">
                    {activeResult.score}%
                  </span>
                  <span className="text-[10px] uppercase tracking-wider mt-1 opacity-90 font-semibold">
                    {activeTab === 'interest' ? 'Clarity' : 'Score'}
                  </span>
                </div>
                <div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 mb-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Assessment Recorded & ML Updated</span>
                  </span>
                  <h3 className="font-display text-xl font-extrabold text-slate-900 capitalize">
                    {activeTab} Assessment Summary
                  </h3>
                  <p className="text-[13px] text-slate-500 mt-0.5">
                    {activeTab === 'interest'
                      ? `Profiled across ${activeResult.total_questions} RIASEC & engineering domain scenarios.`
                      : `Answered ${activeResult.correct_answers} out of ${activeResult.total_questions} questions correctly.`}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handleRetake}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-semibold transition"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Retake Quiz</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/recommendations')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>View Updated Matches</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h4 className="font-display text-sm font-bold text-slate-900 flex items-center gap-2 mb-3">
                  <Award className="w-4 h-4 text-teal-600" />
                  <span>Detected Strength & Trait Tags</span>
                </h4>
                <div className="flex flex-wrap gap-2">
                  {(activeResult.strength_tags || []).map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-display text-sm font-bold text-slate-900 mb-3">
                  {activeTab === 'interest'
                    ? 'RIASEC Trait Distribution'
                    : 'Sub-Topic Accuracy Breakdown'}
                </h4>
                <div className="space-y-2.5">
                  {Object.entries(activeResult.section_scores || {}).map(([topic, pct]) => (
                    <div key={topic}>
                      <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                        <span>{topic}</span>
                        <span className="tabular-nums">{pct}%</span>
                      </div>
                      <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-teal-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : currentQuestion ? (
          <div className="p-5 sm:p-8 space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 tabular-nums">
                    Question {currentIdx + 1} of {activeQuestions.length}
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-teal-50 text-teal-700">
                    {currentQuestion.sub_topic}
                  </span>
                </div>
                <span className="text-xs font-semibold text-slate-500 tabular-nums">
                  {answeredCount} / {activeQuestions.length} Answered
                </span>
              </div>

              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-teal-500 transition-all duration-300"
                  style={{
                    width: `${Math.round((answeredCount / activeQuestions.length) * 100)}%`,
                  }}
                />
              </div>
            </div>

            <h3 className="font-display text-base sm:text-xl font-bold text-slate-900 leading-relaxed">
              {currentQuestion.question_text}
            </h3>

            <div className="space-y-3">
              {(currentQuestion.options || []).map((optionText, optIdx) => {
                const isSelected = currentAnswers[currentQuestion.id] === optIdx;
                const letter = String.fromCharCode(65 + optIdx);

                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => handleSelectOption(currentQuestion.id, optIdx)}
                    className={`w-full text-left flex items-center gap-3.5 p-4 rounded-xl border transition-all ${
                      isSelected
                        ? 'bg-indigo-50/85 border-indigo-500 ring-2 ring-indigo-500/20 text-indigo-950'
                        : 'bg-white border-slate-200 hover:border-indigo-300 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                        isSelected
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {letter}
                    </span>
                    <span className="text-sm sm:text-[15px] font-medium leading-snug">
                      {optionText}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pt-4 border-t border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex flex-wrap justify-center md:justify-start gap-1.5">
                {activeQuestions.map((q, idx) => {
                  const answered = currentAnswers[q.id] !== undefined;
                  const active = idx === currentIdx;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIdx(idx)}
                      className={`w-8 h-8 rounded-lg text-xs font-bold tabular-nums transition ${
                        active
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : answered
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                          : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2.5 w-full md:w-auto justify-end">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx(currentIdx - 1)}
                  className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Prev</span>
                </button>

                {currentIdx < activeQuestions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentIdx(currentIdx + 1)}
                    className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-sm font-semibold transition"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleSubmitQuiz}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-teal-600 hover:from-indigo-500 hover:to-teal-500 text-white text-sm font-semibold shadow-md transition disabled:opacity-60"
                  >
                    {submitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                    <span>Submit Assessment</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="p-8 text-center text-sm text-slate-500">
            No questions available for this category.
          </div>
        )}
      </section>

      {/* Live Assessment History (Responsive Mobile Cards + Desktop Table) */}
      <section className="saas-card overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <History className="w-5 h-5 text-indigo-600 shrink-0" />
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Assessment History
              </h3>
              <p className="text-xs text-slate-500">
                All completed Aptitude, Skill, and Interest runs saved to your profile
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 tabular-nums">
            {history.length} Attempts
          </span>
        </div>

        {/* Mobile Card Stack */}
        <div className="md:hidden divide-y divide-slate-100">
          {history.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-400">
              No assessments taken yet.
            </p>
          ) : (
            history.map((item) => (
              <div key={item.id} className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 capitalize text-sm">
                    {item.category} Assessment
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 tabular-nums">
                    {item.score}%
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  {item.category === 'interest'
                    ? `${item.total_questions} scenarios`
                    : `${item.correct_answers} / ${item.total_questions} correct`}{' '}
                  · {formatDate(item.taken_at)}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(item.strength_tags || []).map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-xs font-semibold"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full min-w-[680px] text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200/70 text-xs font-bold uppercase tracking-wider text-slate-500">
                <th className="px-6 py-3.5">Category</th>
                <th className="px-6 py-3.5">Score</th>
                <th className="px-6 py-3.5">Responses</th>
                <th className="px-6 py-3.5">Strength / Trait Tags</th>
                <th className="px-6 py-3.5">Completed On</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {history.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-slate-400">
                    No assessments taken yet. Complete any quiz above to populate your history.
                  </td>
                </tr>
              ) : (
                history.map((item) => {
                  const scoreBadge =
                    item.score >= 80
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : item.score >= 60
                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200';
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-900 capitalize">
                        {item.category}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold border tabular-nums ${scoreBadge}`}
                        >
                          {item.score}%
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-600 tabular-nums">
                        {item.category === 'interest'
                          ? `${item.total_questions} scenarios`
                          : `${item.correct_answers} / ${item.total_questions} correct`}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1.5">
                          {(item.strength_tags || []).map((tag) => (
                            <span
                              key={tag}
                              className="px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-xs font-semibold"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500 whitespace-nowrap">
                        {formatDate(item.taken_at)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
