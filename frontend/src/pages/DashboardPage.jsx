import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Award,
  Code2,
  ClipboardCheck,
  Sparkles,
  CheckCircle2,
  Circle,
  ArrowRight,
  ChevronRight,
  Loader2,
  TrendingUp,
  Bot,
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function DashboardPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [agentReport, setAgentReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      try {
        const [res, agentRes] = await Promise.all([
          api.getDashboard(),
          api.getAgentMonitor().catch(() => null),
        ]);
        if (active) {
          setData(res);
          setAgentReport(agentRes);
        }
      } catch (err) {
        toast.error(err.message || 'Could not load dashboard metrics.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadDashboard();
    return () => {
      active = false;
    };
  }, [toast]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
          <p className="text-sm font-medium">Loading your AI career intelligence...</p>
        </div>
      </div>
    );
  }

  const kpis = data?.kpis || {
    cgpa: 0,
    skillsCount: 0,
    assessmentsDone: 0,
    assessmentsTotal: 3,
    topMatchScore: 0,
    topMatchTitle: 'Pending Analysis',
  };
  const chartCareers = data?.chartCareers || [];
  const checklist = data?.checklist || [];
  const completedSteps = checklist.filter((c) => c.completed).length;

  const chartData = {
    labels: chartCareers.map((c) =>
      c.title.length > 18 ? `${c.title.slice(0, 16)}…` : c.title
    ),
    datasets: [
      {
        label: 'Overall AI Match %',
        data: chartCareers.map((c) => c.match_score),
        backgroundColor: chartCareers.map((_, idx) =>
          idx === 0
            ? '#4f46e5'
            : idx === 1
            ? '#0d9488'
            : idx === 2
            ? '#6366f1'
            : '#94a3b8'
        ),
        borderRadius: 10,
        maxBarThickness: 42,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0f172a',
        padding: 12,
        cornerRadius: 10,
        titleFont: { size: 13, family: 'Plus Jakarta Sans', weight: '700' },
        bodyFont: { size: 12, family: 'Inter' },
        callbacks: {
          title: (items) => {
            const idx = items[0]?.dataIndex ?? 0;
            return chartCareers[idx]?.title || '';
          },
          label: (ctx) => {
            const c = chartCareers[ctx.dataIndex];
            if (!c) return `Match: ${ctx.parsed.y}%`;
            return [
              `AI Match Score: ${c.match_score}%`,
              `Skill: ${c.skill_fit}% · Interest: ${c.interest_fit}% · Aptitude: ${c.aptitude_fit}%`,
            ];
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        ticks: {
          callback: (value) => `${value}%`,
          color: '#64748b',
          font: { size: 12, family: 'Inter' },
        },
        grid: { color: '#e2e8f0' },
      },
      x: {
        ticks: {
          color: '#334155',
          font: { size: 11, weight: '600', family: 'Inter' },
          maxRotation: 25,
          minRotation: 0,
        },
        grid: { display: false },
      },
    },
  };

  const kpiCards = [
    {
      label: 'Current CGPA',
      value: kpis.cgpa ? `${Number(kpis.cgpa).toFixed(2)}` : '—',
      subtext: 'Out of 10.0 Scale',
      icon: Award,
      iconBg: 'bg-indigo-50 text-indigo-600',
      badge: kpis.cgpa >= 8.0 ? 'Distinction' : 'Academic',
      badgeStyle: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Technical Skills',
      value: `${kpis.skillsCount}`,
      subtext: 'Verified Profile Tags',
      icon: Code2,
      iconBg: 'bg-teal-50 text-teal-600',
      badge: kpis.skillsCount >= 6 ? 'Strong Stack' : 'Growing',
      badgeStyle:
        kpis.skillsCount >= 6
          ? 'bg-emerald-50 text-emerald-700'
          : 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Assessments Done',
      value: `${kpis.assessmentsDone} / ${kpis.assessmentsTotal}`,
      subtext: 'Aptitude · Skill · Interest',
      icon: ClipboardCheck,
      iconBg: 'bg-amber-50 text-amber-600',
      badge: kpis.assessmentsDone === 3 ? 'Complete' : 'In Progress',
      badgeStyle:
        kpis.assessmentsDone === 3
          ? 'bg-emerald-50 text-emerald-700'
          : 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Top AI Career Match',
      value: `${kpis.topMatchScore}%`,
      subtext: kpis.topMatchTitle,
      icon: Sparkles,
      iconBg: 'bg-violet-50 text-violet-600',
      badge: 'Scikit-learn ML',
      badgeStyle: 'bg-indigo-50 text-indigo-700',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Gradient Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0f172a] via-indigo-700 to-teal-600 p-5 sm:p-7 text-white shadow-lg shadow-indigo-900/15">
        <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="absolute right-24 -bottom-16 w-48 h-48 rounded-full bg-teal-300/20 blur-2xl pointer-events-none" />

        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold tracking-wide mb-3">
              <TrendingUp className="w-3.5 h-3.5 text-teal-200 shrink-0" />
              <span>Personalized AI Career Intelligence</span>
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
              Welcome back, {user?.full_name || 'Student'}
            </h1>
            <p className="text-sm sm:text-[15px] text-indigo-100 mt-2 max-w-2xl leading-relaxed">
              {user?.department || 'Computer Engineering'} ·{' '}
              {user?.year_of_study || 'Final Year'} — Your #1 AI-predicted career match is{' '}
              <strong className="text-white font-semibold">{kpis.topMatchTitle}</strong> at{' '}
              <strong className="text-teal-200 font-semibold tabular-nums">
                {kpis.topMatchScore}%
              </strong>{' '}
              compatibility.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              to="/recommendations"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-indigo-700 hover:bg-indigo-50 text-sm font-semibold shadow-sm transition"
            >
              <span>View AI Matches</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/profile"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-sm font-semibold transition"
            >
              <span>Update Profile</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="saas-card-interactive p-5">
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className={`p-2.5 rounded-xl ${card.iconBg}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span
                  className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${card.badgeStyle}`}
                >
                  {card.badge}
                </span>
              </div>
              <p className="text-[13px] font-medium text-slate-500">{card.label}</p>
              <p className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 tabular-nums">
                {card.value}
              </p>
              <p className="text-xs text-slate-500 mt-1 truncate">{card.subtext}</p>
            </div>
          );
        })}
      </section>

      {/* Live AI Mentor Agent Monitoring Card */}
      {agentReport && (
        <section className="saas-card p-5 sm:p-6 border-indigo-200/90 bg-gradient-to-r from-indigo-50/70 via-white to-teal-50/70 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-600 to-teal-500 text-white flex items-center justify-center shadow-md shadow-indigo-500/20 shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  AI Agent Monitoring Active
                </span>
                <span className="text-xs font-bold text-indigo-700 tabular-nums">
                  Momentum: {agentReport.momentum_score}/100 · {agentReport.momentum_label}
                </span>
              </div>
              <p className="text-sm font-semibold text-slate-900">
                {agentReport.new_suggestions?.weekly_focus?.[0] ||
                  'AI Agent is tracking your profile, assessments, skill gaps, and roadmap.'}
              </p>
              {agentReport.new_suggestions?.project_ideas?.[0] && (
                <p className="text-xs text-slate-600 mt-1">
                  New Idea Suggested:{' '}
                  <strong className="text-slate-800">
                    {agentReport.new_suggestions.project_ideas[0].title}
                  </strong>
                </p>
              )}
            </div>
          </div>

          <Link
            to="/ai-agent"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition shrink-0"
          >
            <span>Open AI Mentor & Plans</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </section>
      )}

      {/* Analytics Row: Live Chart.js Bar Chart + Clickable Readiness Checklist */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 saas-card p-5 sm:p-6 flex flex-col min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div className="min-w-0">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Top AI Career Match Comparison
              </h3>
              <p className="text-[13px] text-slate-500 mt-0.5">
                Live multi-factor match scores across your top 6 predicted career paths
              </p>
            </div>
            <Link
              to="/recommendations"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1 shrink-0"
            >
              <span>Full Breakdown</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="relative w-full h-[270px] sm:h-[310px]">
            {chartCareers.length > 0 ? (
              <Bar data={chartData} options={chartOptions} />
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">
                Add skills to your Career Profile to generate live match charts.
              </div>
            )}
          </div>
        </div>

        <div className="xl:col-span-5 saas-card p-5 sm:p-6 flex flex-col min-w-0">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="min-w-0">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Career Readiness Checklist
              </h3>
              <p className="text-[13px] text-slate-500 mt-0.5">
                Click any milestone to open that module
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 tabular-nums shrink-0">
              {completedSteps} / {checklist.length} Done
            </span>
          </div>

          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden mb-4">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-teal-500 transition-all duration-500"
              style={{
                width: `${checklist.length ? Math.round((completedSteps / checklist.length) * 100) : 0}%`,
              }}
            />
          </div>

          <div className="space-y-2.5 flex-1">
            {checklist.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.path)}
                className="w-full text-left flex items-start gap-3 p-3 rounded-xl border border-slate-200/80 hover:border-indigo-300 hover:bg-indigo-50/40 transition group"
              >
                {item.completed ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-300 group-hover:text-indigo-500 shrink-0 mt-0.5" />
                )}
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-sm font-semibold leading-snug ${
                      item.completed ? 'text-slate-700' : 'text-slate-900'
                    }`}
                  >
                    {item.title}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5 truncate">
                    {item.description}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 shrink-0 mt-1" />
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
