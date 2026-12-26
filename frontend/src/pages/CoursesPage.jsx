import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Search,
  ExternalLink,
  Clock,
  Sparkles,
  Award,
  Code2,
  FolderGit2,
  GraduationCap,
  Filter,
  Loader2,
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

const RESOURCE_TYPES = ['All', 'Course', 'Certification', 'Project', 'Practice'];

const TYPE_ICONS = {
  Course: GraduationCap,
  Certification: Award,
  Project: FolderGit2,
  Practice: Code2,
};

const DIFFICULTY_STYLES = {
  Beginner: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Intermediate: 'bg-amber-50 text-amber-700 border-amber-200',
  Advanced: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function CoursesPage() {
  const [activeType, setActiveType] = useState('All');
  const [search, setSearch] = useState('');
  const [onlyGaps, setOnlyGaps] = useState(false);

  const [resources, setResources] = useState([]);
  const [primaryCareer, setPrimaryCareer] = useState(null);
  const [gapClosingCount, setGapClosingCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const { toast } = useToast();

  useEffect(() => {
    let active = true;
    const loadCourses = async () => {
      setLoading(true);
      try {
        const res = await api.getCourses({
          type: activeType,
          search: search.trim(),
          onlyGaps,
        });
        if (!active) return;
        setResources(res.resources || []);
        setPrimaryCareer(res.primaryCareer || null);
        setGapClosingCount(res.gapClosingCount || 0);
      } catch (err) {
        toast.error(err.message || 'Could not load learning resources.');
      } finally {
        if (active) setLoading(false);
      }
    };

    const timer = setTimeout(loadCourses, 150);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [activeType, search, onlyGaps, toast]);

  return (
    <div className="space-y-6">
      {/* Header & Filter Bar */}
      <section className="saas-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 mb-1">
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Module 8 · Personalized Learning Recommendations</span>
            </div>
            <h3 className="font-display text-lg sm:text-xl font-extrabold text-slate-900">
              Curated Courses, Certifications, Projects & Practice Tracks
            </h3>
            {primaryCareer && (
              <p className="text-[13px] text-slate-500 mt-1 leading-relaxed">
                Prioritizing resources closing gaps for your #1 match:{' '}
                <strong className="text-slate-800">{primaryCareer.title}</strong>
                {primaryCareer.missing_skills?.length > 0 && (
                  <span>
                    {' '}
                    (Missing:{' '}
                    <span className="text-rose-600 font-semibold">
                      {primaryCareer.missing_skills.slice(0, 4).join(', ')}
                    </span>
                    )
                  </span>
                )}
              </p>
            )}
          </div>

          <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold shrink-0 w-fit tabular-nums">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{gapClosingCount} Gap-Closing Matches</span>
          </span>
        </div>

        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="flex flex-wrap gap-2">
            {RESOURCE_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setActiveType(type)}
                className={`px-3.5 py-2 rounded-xl text-[13px] font-semibold transition ${
                  activeType === type
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search skill, provider, or title..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <button
              type="button"
              onClick={() => setOnlyGaps((prev) => !prev)}
              className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border text-xs font-semibold transition shrink-0 ${
                onlyGaps
                  ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              <Filter className="w-3.5 h-3.5" />
              <span>Only My Skill Gaps</span>
            </button>
          </div>
        </div>
      </section>

      {/* Catalog Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        </div>
      ) : resources.length === 0 ? (
        <div className="saas-card p-12 text-center space-y-2">
          <p className="font-display text-base font-bold text-slate-800">
            No matching resources found
          </p>
          <p className="text-[13px] text-slate-500">
            Try switching category filters, clearing the search query, or turning off "Only My Skill Gaps".
          </p>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {resources.map((item) => {
            const TypeIcon = TYPE_ICONS[item.resource_type] || BookOpen;
            const diffStyle =
              DIFFICULTY_STYLES[item.difficulty] || DIFFICULTY_STYLES.Intermediate;

            return (
              <article
                key={item.id}
                className={`saas-card-interactive p-5 flex flex-col justify-between gap-4 ${
                  item.closes_primary_gap
                    ? 'border-indigo-300 ring-1 ring-indigo-500/15'
                    : item.closes_skill_gap
                    ? 'border-teal-200'
                    : ''
                }`}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold">
                      <TypeIcon className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      {item.resource_type}
                    </span>

                    {item.closes_skill_gap && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <Sparkles className="w-3 h-3 shrink-0" />
                        <span>
                          {item.closes_primary_gap ? 'Top Skill Gap' : 'Closes Gap'}
                        </span>
                      </span>
                    )}
                  </div>

                  <div>
                    <h4 className="font-display text-base font-bold text-slate-900 leading-snug">
                      {item.title}
                    </h4>
                    <p className="text-[13px] font-medium text-slate-500 mt-1">
                      {item.provider}
                    </p>
                  </div>

                  {item.description && (
                    <p className="text-[13px] text-slate-600 leading-relaxed line-clamp-3">
                      {item.description}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200/70 text-xs font-bold">
                      {item.target_skill}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-lg border text-xs font-semibold ${diffStyle}`}
                    >
                      {item.difficulty}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-xs font-semibold">
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      {item.duration}
                    </span>
                  </div>
                </div>

                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-sm font-semibold transition"
                >
                  <span>Open Learning Resource</span>
                  <ExternalLink className="w-4 h-4 shrink-0" />
                </a>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
