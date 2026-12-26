import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bot,
  Activity,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  TrendingUp,
  Lightbulb,
  Rocket,
  BookOpen,
  ExternalLink,
  PlusCircle,
  Send,
  ArrowRight,
  Clock,
  Target,
  Loader2,
  Flame,
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

const QUICK_PROMPTS = [
  'How do I boost my top career match %?',
  'Build a 7-day learning plan for my #1 missing skill',
  'Suggest a fresh capstone project idea for me',
  'Analyze my weak assessment areas',
  'What emerging tech trends should I learn next?',
];

const STATUS_STYLE = {
  strong: {
    label: 'On Track',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: CheckCircle2,
    iconColor: 'text-emerald-600',
  },
  attention: {
    label: 'Needs Focus',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: AlertTriangle,
    iconColor: 'text-amber-600',
  },
  action_needed: {
    label: 'Action Needed',
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    icon: AlertCircle,
    iconColor: 'text-rose-600',
  },
};

function renderFormattedText(text) {
  const lines = String(text || '').split('\n');
  return lines.map((line, lineIdx) => {
    const parts = line.split(/(\*\*.*?\*\*)/g);
    return (
      <p key={lineIdx} className={lineIdx > 0 ? 'mt-1.5' : ''}>
        {parts.map((part, idx) =>
          part.startsWith('**') && part.endsWith('**') ? (
            <strong key={idx} className="font-bold text-slate-900">
              {part.slice(2, -2)}
            </strong>
          ) : (
            <span key={idx}>{part}</span>
          )
        )}
      </p>
    );
  });
}

export default function AiAgentPage() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [acquiringSkill, setAcquiringSkill] = useState('');

  // Interactive Mentor Chat state
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatSending, setChatSending] = useState(false);
  const chatEndRef = useRef(null);

  const { toast } = useToast();
  const navigate = useNavigate();

  const loadMonitor = async (isManualRefresh = false) => {
    if (isManualRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const res = await api.getAgentMonitor();
      setReport(res);
      if (isManualRefresh) {
        toast.success('AI Agent re-scanned all your work and refreshed skill plans!');
      } else {
        setMessages((prev) =>
          prev.length
            ? prev
            : [
                {
                  id: 'welcome',
                  role: 'agent',
                  text: `Hello! I'm your **CareerAI Autonomous Mentor Agent**. I am actively monitoring your Career Profile, Assessments, Skill Gaps, and Roadmap.\n\nYour current **Momentum Score is ${res.momentum_score}/100** (${res.momentum_label})${
                    res.top_career
                      ? ` with **${res.top_career.title}** at **${res.top_career.match_score}%** match.`
                      : '.'
                  } Ask me how to gain new skills, improve weak quiz areas, or brainstorm fresh capstone projects!`,
                  highlights: res.new_suggestions?.weekly_focus || [],
                  actions: res.top_career
                    ? [
                        { label: 'Skill Gap Analysis', path: `/skill-gap?career=${res.top_career.slug}` },
                        { label: 'Career Roadmap', path: `/roadmap?career=${res.top_career.slug}` },
                      ]
                    : [],
                },
              ]
        );
      }
    } catch (err) {
      toast.error(err.message || 'Could not load AI Agent monitor.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadMonitor(false);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleMarkSkillLearned = async (skill) => {
    setAcquiringSkill(skill);
    try {
      await api.addAcquiredSkill(skill);
      toast.success(`Awesome! "${skill}" added to your profile — recalculating AI monitoring & match score.`);
      await loadMonitor(true);
    } catch (err) {
      toast.error(err.message || 'Could not add skill.');
    } finally {
      setAcquiringSkill('');
    }
  };

  const handleSendChat = async (promptText) => {
    const clean = String(promptText ?? chatInput).trim();
    if (!clean || chatSending) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: clean };
    setMessages((prev) => [...prev, userMsg]);
    if (promptText === undefined) setChatInput('');
    setChatSending(true);

    try {
      const res = await api.askAgentMentor(clean);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'agent',
          text: res.reply,
          highlights: res.highlights || [],
          actions: res.suggested_actions || [],
        },
      ]);
    } catch (err) {
      toast.error(err.message || 'AI Mentor failed to respond.');
    } finally {
      setChatSending(false);
    }
  };

  if (loading && !report) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
          <p className="text-sm font-medium">
            AI Agent scanning your Profile, Assessments, Skills & Roadmap...
          </p>
        </div>
      </div>
    );
  }

  const momentum = report?.momentum_score ?? 0;
  const monitors = report?.module_monitors || [];
  const weakTopics = report?.weak_topics || [];
  const skillPlans = report?.skill_improvement_plan || [];
  const emergingTech = report?.new_suggestions?.emerging_tech || [];
  const projectIdeas = report?.new_suggestions?.project_ideas || [];
  const weeklyFocus = report?.new_suggestions?.weekly_focus || [];

  return (
    <div className="space-y-6">
      {/* Live AI Monitoring Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0b1120] via-indigo-800 to-teal-700 p-5 sm:p-7 text-white shadow-lg shadow-indigo-950/20">
        <div className="absolute -right-12 -top-12 w-60 h-60 rounded-full bg-teal-400/20 blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 -bottom-16 w-52 h-52 rounded-full bg-indigo-400/20 blur-3xl pointer-events-none" />

        <div className="relative flex flex-col xl:flex-row xl:items-center justify-between gap-6">
          <div className="space-y-2.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>AI Agent Active · Monitoring All {monitors.length} Work Streams</span>
              </span>
              {report?.top_career && (
                <span className="px-3 py-1 rounded-full bg-white/15 text-xs font-semibold text-indigo-100">
                  Target: {report.top_career.title} ({report.top_career.match_score}%)
                </span>
              )}
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
              AI Career Mentor & Growth Monitor
            </h1>
            <p className="text-sm sm:text-[15px] text-indigo-100 max-w-2xl leading-relaxed">
              Continuously tracks your academic profile, quiz diagnostics, skill coverage,
              and roadmap execution — simulating exact match boosts, building learning plans,
              and suggesting fresh project ideas to accelerate your career readiness.
            </p>
          </div>

          {/* Momentum Gauge + Refresh */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-4 shrink-0">
            <div className="flex items-center gap-4 px-5 py-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-teal-400 flex flex-col items-center justify-center shadow-lg">
                <span className="font-display text-2xl font-extrabold leading-none tabular-nums">
                  {momentum}
                </span>
                <span className="text-[9px] uppercase font-bold opacity-90">/ 100</span>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider font-semibold text-indigo-200">
                  AI Momentum Score
                </p>
                <p className="font-display text-base font-bold text-white mt-0.5">
                  {report?.momentum_label || 'Analyzing'}
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={refreshing}
              onClick={() => loadMonitor(true)}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white text-indigo-700 hover:bg-indigo-50 text-sm font-bold shadow-sm transition disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span>Re-Scan Work</span>
            </button>
          </div>
        </div>
      </section>

      {/* Section 1: Continuous Monitoring Across All 4 Student Work Streams */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-indigo-600" />
          <h2 className="font-display text-lg font-extrabold text-slate-900">
            Live Monitoring Over All Your Work
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {monitors.map((item) => {
            const cfg = STATUS_STYLE[item.status] || STATUS_STYLE.attention;
            const StatusIcon = cfg.icon;

            return (
              <div
                key={item.id}
                className="saas-card-interactive p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <StatusIcon className={`w-5 h-5 shrink-0 ${cfg.iconColor}`} />
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${cfg.badge}`}
                    >
                      {cfg.label}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">{item.title}</p>
                    <p className="font-display text-xl font-extrabold text-slate-900 mt-0.5 tabular-nums">
                      {item.metric}
                    </p>
                  </div>
                  <p className="text-[13px] text-slate-600 leading-relaxed">
                    {item.insight}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(item.action_path)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800"
                >
                  <span>{item.action_label}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Weak Assessment Sub-Topics Alert */}
        {weakTopics.length > 0 && (
          <div className="rounded-2xl bg-amber-50 border border-amber-200/90 p-4 sm:px-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-display text-sm font-bold text-amber-950">
                  AI Detected Assessment Sub-Topics to Strengthen
                </p>
                <div className="flex flex-wrap gap-2 mt-1.5">
                  {weakTopics.map((w) => (
                    <span
                      key={`${w.category}-${w.topic}`}
                      className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-white text-amber-800 border border-amber-300 tabular-nums"
                    >
                      {w.category.toUpperCase()} · {w.topic}: {w.score}%
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/assessments')}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shrink-0 transition"
            >
              <span>Practice & Retake Quiz</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </section>

      {/* Section 2: Skill Improvement & Micro-Learning Plans (Gain New Skills) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-teal-600" />
            <div>
              <h2 className="font-display text-lg font-extrabold text-slate-900">
                Personalized Skill-Improvement & Learning Blueprint
              </h2>
              <p className="text-[13px] text-slate-500">
                Ranked by ML-simulated match score gain — follow the steps and mark acquired once mastered
              </p>
            </div>
          </div>
        </div>

        {skillPlans.length === 0 ? (
          <div className="saas-card p-8 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
            <h3 className="font-display text-lg font-bold text-slate-900">
              All Core Skills Mastered for {report?.top_career?.title}!
            </h3>
            <p className="text-sm text-slate-500">
              Jump to the Emerging Technologies & Capstone Project Ideas below to gain next-level skills.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            {skillPlans.map((plan) => {
              const isBusy = acquiringSkill === plan.skill;
              return (
                <article
                  key={plan.skill}
                  className="saas-card-interactive p-5 sm:p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                              plan.priority === 'Critical'
                                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                            }`}
                          >
                            #{plan.rank} {plan.priority} Skill
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                            <Clock className="w-3.5 h-3.5" />
                            {plan.study_time} · {plan.difficulty}
                          </span>
                        </div>
                        <h3 className="font-display text-xl font-extrabold text-slate-900">
                          Learn {plan.skill}
                        </h3>
                      </div>

                      <div className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-right shrink-0">
                        <p className="font-display text-sm font-extrabold text-emerald-700 tabular-nums">
                          +{plan.projected_match_boost}% Match
                        </p>
                        <p className="text-[11px] font-semibold text-emerald-600 tabular-nums">
                          → ~{plan.projected_new_score}% Fit
                        </p>
                      </div>
                    </div>

                    {/* 3-Step Learning Plan */}
                    <div className="space-y-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Step-by-Step Study Plan
                      </p>
                      <ol className="space-y-2">
                        {(plan.steps || []).map((stepText, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2.5 text-[13px] text-slate-700 leading-relaxed"
                          >
                            <span className="w-5 h-5 rounded-full bg-indigo-50 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                              {idx + 1}
                            </span>
                            <span>{stepText}</span>
                          </li>
                        ))}
                      </ol>
                    </div>

                    {/* Hands-On Micro Task */}
                    <div className="p-3.5 rounded-xl bg-teal-50/70 border border-teal-200/80 text-[13px] text-teal-950">
                      <span className="font-bold text-teal-800">Hands-On Challenge: </span>
                      {plan.micro_task}
                    </div>
                  </div>

                  {/* Action Footer: Resource Link + Mark Learned */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-3 border-t border-slate-100">
                    {plan.recommended_resource ? (
                      <a
                        href={plan.recommended_resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                        <span className="truncate max-w-[200px]">
                          {plan.recommended_resource.title}
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => navigate('/courses')}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Find Learning Courses</span>
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={Boolean(acquiringSkill)}
                      onClick={() => handleMarkSkillLearned(plan.skill)}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-emerald-600 text-white text-xs font-bold transition disabled:opacity-60 shrink-0"
                    >
                      {isBusy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <PlusCircle className="w-3.5 h-3.5" />
                      )}
                      <span>Mark Learned & Add Skill</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 3: Suggest New Things (Capstone Projects + Emerging Tech + Weekly Habits) */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Fresh Capstone Project Ideas */}
        <div className="xl:col-span-6 saas-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <Rocket className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
                New Project Ideas Suggested for You
              </h3>
              <p className="text-xs text-slate-500">
                High-impact portfolio & capstone builds combining your stack with new skills
              </p>
            </div>
          </div>

          <div className="space-y-3.5">
            {projectIdeas.map((proj) => (
              <div
                key={proj.title}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-display text-sm sm:text-base font-bold text-slate-900">
                    {proj.title}
                  </h4>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white border border-slate-200 text-slate-600">
                    {proj.duration} · {proj.difficulty}
                  </span>
                </div>
                <p className="text-[13px] text-slate-600 leading-relaxed">{proj.impact}</p>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-semibold text-slate-500 mr-1">
                    Skills you gain:
                  </span>
                  {(proj.skills_gained || []).map((sk) => (
                    <span
                      key={sk}
                      className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/70"
                    >
                      + {sk}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Emerging Tech Trends + Weekly Study Focus */}
        <div className="xl:col-span-6 space-y-5">
          <div className="saas-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
              <div className="p-2 rounded-xl bg-teal-50 text-teal-600">
                <Lightbulb className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
                  Emerging Tech & New Skills to Explore
                </h3>
                <p className="text-xs text-slate-500">
                  Stay ahead of campus peers with 2026 industry-trending capabilities
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {emergingTech.map((trend) => (
                <div
                  key={trend.name}
                  className="p-3.5 rounded-xl border border-slate-200/80 hover:border-teal-300 bg-white transition"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <span className="font-display text-sm font-bold text-slate-900">
                      {trend.name}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-50 text-teal-700 border border-teal-200">
                      <TrendingUp className="w-3 h-3" />
                      {trend.tag}
                    </span>
                  </div>
                  <p className="text-[13px] text-slate-600 leading-relaxed">
                    {trend.reason}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Weekly Focus Nudges */}
          <div className="saas-card p-5 sm:p-6 space-y-3">
            <h3 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-500" />
              <span>AI Agent Weekly Improvement Focus</span>
            </h3>
            <ul className="space-y-2">
              {weeklyFocus.map((tip, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-[13px] text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100"
                >
                  <Sparkles className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Section 4: Interactive AI Career Mentor Chat */}
      <section className="saas-card overflow-hidden">
        <div className="px-5 sm:px-6 py-4 bg-gradient-to-r from-[#0f172a] to-indigo-900 text-white flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-teal-400 flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold leading-tight">
                Ask Your AI Career Mentor
              </h3>
              <p className="text-xs text-indigo-200">
                Grounded in your live CGPA, skills, quiz results, and roadmap progress
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-200 text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Ready to Coach
          </span>
        </div>

        {/* Chat History */}
        <div className="p-5 sm:p-6 space-y-4 max-h-[420px] overflow-y-auto bg-slate-50/70">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[90%] sm:max-w-[78%] rounded-2xl p-4 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-indigo-600 text-white rounded-br-md shadow-sm'
                    : 'bg-white text-slate-700 border border-slate-200/80 rounded-bl-md shadow-sm space-y-3'
                }`}
              >
                {msg.role === 'user' ? (
                  <p>{msg.text}</p>
                ) : (
                  <>
                    <div>{renderFormattedText(msg.text)}</div>
                    {msg.actions?.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                        {msg.actions.map((act) => (
                          <button
                            key={act.label}
                            type="button"
                            onClick={() => navigate(act.path)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white text-xs font-bold transition"
                          >
                            <span>{act.label}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          ))}
          {chatSending && (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-white border border-slate-200 text-xs font-semibold text-slate-500">
                <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                <span>Analyzing your skills & roadmap...</span>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Quick Prompts + Input Bar */}
        <div className="p-4 sm:px-6 bg-white border-t border-slate-200/80 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={chatSending}
                onClick={() => handleSendChat(prompt)}
                className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-xs font-semibold text-slate-600 transition disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendChat();
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask anything — e.g., 'How do I learn Docker fast?' or 'Suggest a new ML project'"
              className="flex-1 min-w-0 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              disabled={chatSending || !chatInput.trim()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-teal-600 hover:from-indigo-500 hover:to-teal-500 text-white text-sm font-semibold shadow-sm transition disabled:opacity-50 shrink-0"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Ask Agent</span>
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
