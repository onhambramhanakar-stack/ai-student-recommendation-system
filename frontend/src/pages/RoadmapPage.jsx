import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Milestone,
  CheckCircle2,
  Circle,
  Clock,
  FileCheck2,
  Trophy,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function RoadmapPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [careers, setCareers] = useState([]);
  const [selectedCareer, setSelectedCareer] = useState(null);
  const [milestones, setMilestones] = useState([]);
  const [progress, setProgress] = useState({
    completedCount: 0,
    totalCount: 5,
    progressPercent: 0,
  });
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);

  const { toast } = useToast();

  const loadRoadmap = async (careerSlug) => {
    setLoading(true);
    try {
      const res = await api.getRoadmap(careerSlug);
      setCareers(res.careers || []);
      setSelectedCareer(res.selectedCareer || null);
      setMilestones(res.milestones || []);
      setProgress(
        res.progress || { completedCount: 0, totalCount: 5, progressPercent: 0 }
      );
    } catch (err) {
      toast.error(err.message || 'Failed to load career roadmap.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRoadmap(searchParams.get('career') || '');
  }, [searchParams]);

  const handleCareerSelect = (slug) => {
    setSearchParams({ career: slug });
  };

  const handleToggleMilestone = async (milestone) => {
    const nextState = !milestone.is_completed;
    setTogglingId(milestone.id);

    const updatedList = milestones.map((m) =>
      m.id === milestone.id ? { ...m, is_completed: nextState } : m
    );
    const completedCount = updatedList.filter((m) => m.is_completed).length;
    const totalCount = updatedList.length || 5;
    setMilestones(updatedList);
    setProgress({
      completedCount,
      totalCount,
      progressPercent: Math.round((completedCount / totalCount) * 100),
    });

    try {
      await api.toggleRoadmapMilestone(milestone.id, nextState);
      toast.success(
        nextState
          ? `Step ${milestone.step_number} marked completed!`
          : `Step ${milestone.step_number} marked incomplete.`
      );
    } catch (err) {
      toast.error(err.message || 'Could not save milestone progress.');
      await loadRoadmap(selectedCareer?.slug || '');
    } finally {
      setTogglingId(null);
    }
  };

  if (loading && !selectedCareer) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Career Selector & Progress Header */}
      <section className="saas-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 mb-1">
              <Milestone className="w-4 h-4 shrink-0" />
              <span>Modules 9 & 10 · Career Roadmap & Live Progress Tracking</span>
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
              {selectedCareer?.title} — 5-Step Action Plan
            </h3>
            <p className="text-[13px] text-slate-500 mt-1">
              {selectedCareer?.domain} · Avg Package: {selectedCareer?.avg_salary_inr} ·{' '}
              Outlook: {selectedCareer?.growth_outlook}
            </p>
          </div>

          <div className="w-full lg:w-80 shrink-0">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Select Career Roadmap
            </label>
            <select
              value={selectedCareer?.slug || ''}
              onChange={(e) => handleCareerSelect(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {careers.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Completion Progress Bar */}
        <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-display text-sm sm:text-base font-bold text-slate-900">
                Roadmap Completion Progress
              </span>
              <span className="px-3 py-0.5 rounded-full text-xs font-extrabold bg-indigo-50 text-indigo-700 border border-indigo-200 tabular-nums">
                {progress.completedCount} / {progress.totalCount} Milestones
              </span>
            </div>
            <span className="font-display text-xl font-extrabold text-teal-600 tabular-nums">
              {progress.progressPercent}%
            </span>
          </div>

          <div className="w-full h-3 bg-slate-200/80 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-indigo-500 to-teal-500 transition-all duration-500"
              style={{ width: `${progress.progressPercent}%` }}
            />
          </div>

          {progress.completedCount === progress.totalCount && progress.totalCount > 0 && (
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 rounded-xl">
              <Trophy className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                Congratulations! You completed all 5 milestones for {selectedCareer?.title}.
              </span>
            </div>
          )}
        </div>
      </section>

      {/* 5-Step Vertical Milestone Checklist */}
      <section className="relative space-y-4">
        <div
          aria-hidden="true"
          className="hidden sm:block absolute left-11 top-10 bottom-10 w-0.5 bg-slate-200"
        />

        {milestones.map((step) => {
          const isCompleted = Boolean(step.is_completed);
          const isBusy = togglingId === step.id;

          return (
            <div
              key={step.id}
              className={`relative saas-card p-5 sm:p-6 transition-all ${
                isCompleted
                  ? 'border-emerald-300 bg-emerald-50/20'
                  : 'hover:border-indigo-300'
              }`}
            >
              <div className="flex items-start gap-4 sm:gap-5">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleToggleMilestone(step)}
                  className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all border-2 ${
                    isCompleted
                      ? 'bg-emerald-500 border-emerald-500 text-white shadow-md shadow-emerald-500/25'
                      : 'bg-white border-indigo-400 text-indigo-600 hover:bg-indigo-50'
                  }`}
                  aria-label={`Toggle milestone ${step.step_number}: ${step.title}`}
                >
                  {isBusy ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : isCompleted ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <span className="font-display text-sm font-extrabold">
                      {step.step_number}
                    </span>
                  )}
                </button>

                <div className="flex-1 min-w-0 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                          Milestone {step.step_number} of 5
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold">
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                          {step.estimated_duration}
                        </span>
                        {isCompleted && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">
                            Completed
                          </span>
                        )}
                      </div>
                      <h4
                        className={`font-display text-base sm:text-lg font-bold leading-snug ${
                          isCompleted ? 'text-slate-500 line-through' : 'text-slate-900'
                        }`}
                      >
                        {step.title}
                      </h4>
                    </div>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleMilestone(step)}
                      className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-[13px] font-semibold shrink-0 transition w-full sm:w-auto ${
                        isCompleted
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                          : 'bg-indigo-600 text-white hover:bg-indigo-700'
                      }`}
                    >
                      {isCompleted ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          <span>Completed</span>
                        </>
                      ) : (
                        <>
                          <Circle className="w-4 h-4 shrink-0" />
                          <span>Mark Complete</span>
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed">
                    {step.description}
                  </p>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2.5 border-t border-slate-100">
                    <div className="inline-flex items-start sm:items-center gap-2 text-[13px] text-slate-700 font-medium">
                      <FileCheck2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5 sm:mt-0" />
                      <span>
                        <strong className="font-semibold">Deliverable:</strong>{' '}
                        {step.key_deliverable}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-400 mr-0.5 shrink-0" />
                      {(step.focus_skills || []).map((skill) => (
                        <span
                          key={skill}
                          className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/70"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
