import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  RefreshCw,
  IndianRupee,
  TrendingUp,
  Target,
  Milestone,
  CheckCircle2,
  AlertCircle,
  Cpu,
  Loader2,
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function RecommendationsPage() {
  const [recommendations, setRecommendations] = useState([]);
  const [engineInfo, setEngineInfo] = useState('');
  const [source, setSource] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const { toast } = useToast();
  const navigate = useNavigate();

  const fetchRecommendations = async (forceRefresh = false) => {
    if (forceRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const res = await api.getRecommendations(forceRefresh);
      setRecommendations(res.recommendations || []);
      setEngineInfo(res.engine || 'Scikit-learn TF-IDF + Multi-Factor Weighted Scoring');
      setSource(res.source || '');
      if (forceRefresh) {
        toast.success('AI career matches recalculated via ML engine!');
      }
    } catch (err) {
      toast.error(err.message || 'Could not load AI career recommendations.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchRecommendations(false);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
          <p className="text-sm font-medium">Running Scikit-learn TF-IDF Career Engine...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ML Engine Banner */}
      <section className="saas-card p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-indigo-600 to-teal-500 text-white shadow-md shadow-indigo-500/20 shrink-0">
            <Cpu className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
                AI Multi-Factor Career Matching Engine
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                {source === 'python-ml-service'
                  ? 'Live Python Flask ML'
                  : source === 'demo-local-engine'
                  ? 'Demo ML Engine'
                  : 'Hybrid ML Pipeline'}
              </span>
            </div>
            <p className="text-[13px] text-slate-500 mt-1 leading-relaxed">
              {engineInfo} — Weights: Skill Fit (42%) · Interest & RIASEC (26%) · Aptitude (20%) · CGPA (12%)
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={refreshing}
          onClick={() => fetchRecommendations(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition disabled:opacity-60 shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          <span>{refreshing ? 'Recalculating...' : 'Recalculate via ML API'}</span>
        </button>
      </section>

      {/* Ranked Career Cards */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {recommendations.map((career, idx) => {
          const isTop = idx === 0;
          const matchBadgeClass =
            career.match_score >= 80
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : career.match_score >= 65
              ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
              : 'bg-amber-50 text-amber-700 border-amber-200';

          return (
            <article
              key={career.slug}
              className={`saas-card-interactive p-5 sm:p-6 flex flex-col justify-between gap-5 ${
                isTop ? 'border-indigo-400 ring-2 ring-indigo-500/15' : ''
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          isTop
                            ? 'bg-gradient-to-r from-indigo-600 to-teal-500 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {isTop && <Sparkles className="w-3 h-3" />}
                        <span>#{idx + 1} {isTop ? 'Best AI Match' : 'Recommended'}</span>
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        {career.domain}
                      </span>
                    </div>
                    <h3 className="font-display text-lg sm:text-xl font-extrabold text-slate-900 leading-snug">
                      {career.title}
                    </h3>
                  </div>

                  <div
                    className={`px-3.5 py-2 rounded-xl border text-center shrink-0 ${matchBadgeClass}`}
                  >
                    <div className="font-display text-xl font-extrabold leading-none tabular-nums">
                      {career.match_score}%
                    </div>
                    <div className="text-[10px] font-bold uppercase tracking-wide mt-1">
                      Match
                    </div>
                  </div>
                </div>

                {/* Gradient Progress Bar */}
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-indigo-500 to-teal-500 transition-all duration-700"
                    style={{ width: `${Math.min(100, career.match_score)}%` }}
                  />
                </div>

                {/* Breakdown Badges */}
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="px-2.5 py-2.5 rounded-xl bg-indigo-50/85 border border-indigo-100 text-center">
                    <p className="text-[11px] font-semibold text-indigo-600">Skill Fit</p>
                    <p className="font-display text-base font-extrabold text-indigo-800 mt-0.5 tabular-nums">
                      {career.skill_fit}%
                    </p>
                  </div>
                  <div className="px-2.5 py-2.5 rounded-xl bg-teal-50/85 border border-teal-100 text-center">
                    <p className="text-[11px] font-semibold text-teal-600">Interest Fit</p>
                    <p className="font-display text-base font-extrabold text-teal-800 mt-0.5 tabular-nums">
                      {career.interest_fit}%
                    </p>
                  </div>
                  <div className="px-2.5 py-2.5 rounded-xl bg-amber-50/85 border border-amber-100 text-center">
                    <p className="text-[11px] font-semibold text-amber-700">Aptitude Fit</p>
                    <p className="font-display text-base font-extrabold text-amber-800 mt-0.5 tabular-nums">
                      {career.aptitude_fit}%
                    </p>
                  </div>
                </div>

                {/* Salary & Growth */}
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 font-semibold">
                    <IndianRupee className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                    <span>{career.avg_salary_inr}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200/80">
                    <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                    <span>{career.growth_outlook}</span>
                  </span>
                </div>

                {/* AI Rationale */}
                <p className="text-[13px] text-slate-600 leading-relaxed bg-slate-50 rounded-xl p-3.5 border border-slate-100">
                  {career.rationale || career.description}
                </p>

                {/* Skill Pills Preview */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {(career.matched_skills || []).slice(0, 4).map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      {skill}
                    </span>
                  ))}
                  {(career.missing_skills || []).slice(0, 3).map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200/80"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => navigate(`/skill-gap?career=${career.slug}`)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white text-sm font-semibold transition"
                >
                  <Target className="w-4 h-4 shrink-0" />
                  <span>Skill Gap Analysis</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/roadmap?career=${career.slug}`)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-teal-50 hover:bg-teal-600 text-teal-700 hover:text-white text-sm font-semibold transition"
                >
                  <Milestone className="w-4 h-4 shrink-0" />
                  <span>Career Roadmap</span>
                </button>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
