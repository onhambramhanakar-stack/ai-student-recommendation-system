import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Target,
  CheckCircle2,
  PlusCircle,
  Sparkles,
  BookOpen,
  ExternalLink,
  Loader2,
  ArrowRight,
  IndianRupee,
  TrendingUp,
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function SkillGapPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCareer = searchParams.get('career') || '';

  const [careers, setCareers] = useState([]);
  const [selectedSlug, setSelectedSlug] = useState(initialCareer);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [addingSkill, setAddingSkill] = useState('');

  const { toast } = useToast();

  const loadGapAnalysis = async (slugToLoad) => {
    setLoading(true);
    try {
      const res = await api.getSkillGap(slugToLoad);
      setCareers(res.careers || []);
      setAnalysis(res.analysis || null);
      if (res.analysis?.slug) {
        setSelectedSlug(res.analysis.slug);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to compute skill gap analysis.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGapAnalysis(searchParams.get('career') || '');
  }, [searchParams]);

  const handleCareerChange = (slug) => {
    setSelectedSlug(slug);
    setSearchParams({ career: slug });
  };

  const handleAcquireSkill = async (skill) => {
    setAddingSkill(skill);
    try {
      await api.addAcquiredSkill(skill);
      toast.success(`"${skill}" added to your Career Profile! Readiness updated live.`);
      await loadGapAnalysis(selectedSlug);
    } catch (err) {
      toast.error(err.message || 'Could not update skill.');
    } finally {
      setAddingSkill('');
    }
  };

  if (loading && !analysis) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  const readiness = analysis?.readiness_percent ?? 0;
  const statusBadge =
    readiness >= 80
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : readiness >= 50
      ? 'bg-amber-50 text-amber-700 border-amber-200'
      : 'bg-rose-50 text-rose-700 border-rose-200';

  return (
    <div className="space-y-6">
      {/* Career Selector + Technical Readiness Meter */}
      <section className="saas-card p-5 sm:p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 mb-1">
              <Target className="w-4 h-4 shrink-0" />
              <span>Module 7 · Technical Readiness Diagnostic</span>
            </span>
            <h3 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
              {analysis?.title || 'Select Target Career'}
            </h3>
            <p className="text-[13px] sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
              {analysis?.description}
            </p>
          </div>

          <div className="w-full lg:w-80 shrink-0">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Switch Target Career Path
            </label>
            <select
              value={selectedSlug}
              onChange={(e) => handleCareerChange(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {careers.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.title} ({c.domain})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Readiness Meter Bar */}
        <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Technical Readiness Meter
              </p>
              <div className="flex flex-wrap items-baseline gap-2.5 mt-1">
                <span className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tabular-nums">
                  {readiness}%
                </span>
                <span className="text-[13px] text-slate-500 font-medium tabular-nums">
                  ({analysis?.matched_skills?.length || 0} of{' '}
                  {analysis?.required_skills?.length || 0} core skills matched)
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold border ${statusBadge}`}
              >
                {analysis?.readiness_status || 'Evaluating'}
              </span>
              {analysis?.avg_salary_inr && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-white border border-slate-200 text-slate-700">
                  <IndianRupee className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                  {analysis.avg_salary_inr}
                </span>
              )}
              {analysis?.growth_outlook && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                  {analysis.growth_outlook}
                </span>
              )}
            </div>
          </div>

          <div className="w-full h-3.5 bg-slate-200/80 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                readiness >= 80
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
                  : readiness >= 50
                  ? 'bg-gradient-to-r from-indigo-600 to-teal-500'
                  : 'bg-gradient-to-r from-rose-500 to-amber-500'
              }`}
              style={{ width: `${Math.min(100, readiness)}%` }}
            />
          </div>
        </div>
      </section>

      {/* Side-by-Side Comparison */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="saas-card p-5 sm:p-6 border-emerald-200/90 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-emerald-100">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-display text-base font-bold text-slate-900">
                  Skills You Already Have
                </h4>
                <p className="text-xs text-slate-500">
                  Verified matches from your Career Profile
                </p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 tabular-nums shrink-0">
              {analysis?.matched_skills?.length || 0} Matched
            </span>
          </div>

          {(analysis?.matched_skills || []).length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center bg-slate-50 rounded-xl">
              No direct skill overlaps yet. Click any red chip once you learn that skill.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2.5">
              {analysis.matched_skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[13px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{skill}</span>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="saas-card p-5 sm:p-6 border-rose-200/90 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-rose-100">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600 shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-display text-base font-bold text-slate-900">
                  Skill Gaps to Close
                </h4>
                <p className="text-xs text-slate-500">
                  Click any chip to mark acquired and add to your profile
                </p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 tabular-nums shrink-0">
              {analysis?.missing_skills?.length || 0} Missing
            </span>
          </div>

          {(analysis?.missing_skills || []).length === 0 ? (
            <div className="p-6 text-center rounded-xl bg-emerald-50/70 border border-emerald-200 text-emerald-800 space-y-1">
              <p className="font-display text-sm font-bold">100% Core Skills Covered!</p>
              <p className="text-xs text-emerald-700">
                You have acquired every required technical skill for {analysis?.title}.
              </p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2.5">
              {analysis.missing_skills.map((skill) => {
                const isBusy = addingSkill === skill;
                return (
                  <button
                    key={skill}
                    type="button"
                    disabled={Boolean(addingSkill)}
                    onClick={() => handleAcquireSkill(skill)}
                    className="group inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[13px] font-semibold bg-rose-50 hover:bg-emerald-600 text-rose-700 hover:text-white border border-rose-200 hover:border-emerald-600 transition-all disabled:opacity-60"
                    title={`Click to mark "${skill}" as acquired`}
                  >
                    {isBusy ? (
                      <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                    ) : (
                      <PlusCircle className="w-4 h-4 text-rose-500 group-hover:text-white shrink-0 transition-colors" />
                    )}
                    <span>{skill}</span>
                    <span className="text-[11px] opacity-75 ml-0.5 hidden sm:inline">
                      · Acquire
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Targeted Resources */}
      <section className="saas-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-indigo-600 shrink-0" />
            <div>
              <h4 className="font-display text-base font-bold text-slate-900">
                Targeted Resources for {analysis?.title}
              </h4>
              <p className="text-xs text-slate-500">
                Curated courses, certifications, and projects to close your gaps
              </p>
            </div>
          </div>
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
          >
            <span>Browse Full Catalog</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {(analysis?.recommended_resources || []).length === 0 ? (
          <p className="text-sm text-slate-500 py-4">
            Visit the Course Catalog to explore all learning resources.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {analysis.recommended_resources.slice(0, 6).map((res) => (
              <div
                key={res.id}
                className="p-4 rounded-xl border border-slate-200/80 hover:border-indigo-300 bg-slate-50/70 flex flex-col justify-between gap-3 transition"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-indigo-50 text-indigo-700">
                      {res.resource_type}
                    </span>
                    <span className="text-xs font-semibold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-md">
                      {res.target_skill}
                    </span>
                  </div>
                  <h5 className="font-display text-sm font-bold text-slate-900 leading-snug">
                    {res.title}
                  </h5>
                  <p className="text-xs text-slate-500 mt-1">
                    {res.provider} · {res.duration} · {res.difficulty}
                  </p>
                </div>

                <a
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                >
                  <span>Open Resource</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
