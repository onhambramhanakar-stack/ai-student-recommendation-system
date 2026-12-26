import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  UserCheck,
  BookOpen,
  ClipboardCheck,
  Search,
  PlusCircle,
  Trash2,
  ShieldCheck,
  ExternalLink,
  Loader2,
  BarChart3,
  ArrowRight,
  GraduationCap,
  Bot,
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const INITIAL_RESOURCE_FORM = {
  title: '',
  resource_type: 'Course',
  provider: '',
  difficulty: 'Intermediate',
  duration: '',
  target_skill: '',
  related_career_slug: 'ai-ml-engineer',
  url: '',
  description: '',
};

const RESOURCE_TYPES = ['All', 'Course', 'Certification', 'Project', 'Practice'];

export default function AdminPanelPage({ section = 'overview' }) {
  const { toast } = useToast();

  const [kpis, setKpis] = useState({
    registeredStudents: 0,
    careerProfiles: 0,
    learningResources: 0,
    assessmentsTaken: 0,
  });
  const [careers, setCareers] = useState([]);
  const [students, setStudents] = useState([]);
  const [resources, setResources] = useState([]);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [resTypeFilter, setResTypeFilter] = useState('All');
  const [resSearch, setResSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState(INITIAL_RESOURCE_FORM);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    const loadAdminData = async () => {
      setLoading(true);
      try {
        const [overviewRes, studentsRes, resourcesRes] = await Promise.all([
          api.getAdminOverview(),
          api.getAdminStudents(''),
          api.getAdminResources(),
        ]);
        if (!active) return;
        setKpis(overviewRes.kpis || kpis);
        setCareers(overviewRes.careers || []);
        setStudents(studentsRes.students || []);
        setResources(resourcesRes.resources || []);
      } catch (err) {
        toast.error(err.message || 'Could not load Admin Console data.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadAdminData();
    return () => {
      active = false;
    };
  }, [toast]);

  const departments = useMemo(() => {
    const unique = new Set(students.map((s) => s.department).filter(Boolean));
    return ['All', ...Array.from(unique)];
  }, [students]);

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((st) => {
      const matchDept = deptFilter === 'All' || st.department === deptFilter;
      const matchQuery =
        !q ||
        st.full_name.toLowerCase().includes(q) ||
        st.email.toLowerCase().includes(q) ||
        (st.department || '').toLowerCase().includes(q) ||
        (st.top_career || '').toLowerCase().includes(q);
      return matchDept && matchQuery;
    });
  }, [students, search, deptFilter]);

  const filteredResources = useMemo(() => {
    const q = resSearch.trim().toLowerCase();
    return resources.filter((res) => {
      const matchType = resTypeFilter === 'All' || res.resource_type === resTypeFilter;
      const matchQuery =
        !q ||
        res.title.toLowerCase().includes(q) ||
        res.provider.toLowerCase().includes(q) ||
        res.target_skill.toLowerCase().includes(q);
      return matchType && matchQuery;
    });
  }, [resources, resTypeFilter, resSearch]);

  // Analytics chart: Top AI Career Distribution across registered students
  const careerDistribution = useMemo(() => {
    const counts = {};
    students.forEach((st) => {
      const label = st.top_career || 'Pending Analysis';
      counts[label] = (counts[label] || 0) + 1;
    });
    const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    return {
      labels: entries.map(([name]) =>
        name.length > 22 ? `${name.slice(0, 20)}…` : name
      ),
      fullLabels: entries.map(([name]) => name),
      values: entries.map(([, c]) => c),
    };
  }, [students]);

  const chartData = {
    labels: careerDistribution.labels,
    datasets: [
      {
        label: 'Students Matched',
        data: careerDistribution.values,
        backgroundColor: ['#4f46e5', '#0d9488', '#6366f1', '#14b8a6', '#8b5cf6'],
        borderRadius: 10,
        maxBarThickness: 44,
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
        callbacks: {
          title: (items) =>
            careerDistribution.fullLabels[items[0]?.dataIndex ?? 0] || '',
          label: (ctx) =>
            `${ctx.parsed.y} Student${ctx.parsed.y === 1 ? '' : 's'} Matched`,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1,
          color: '#64748b',
          font: { size: 12, family: 'Inter' },
        },
        grid: { color: '#e2e8f0' },
      },
      x: {
        ticks: {
          color: '#334155',
          font: { size: 12, weight: '500', family: 'Inter' },
        },
        grid: { display: false },
      },
    },
  };

  const handleAddResource = async (e) => {
    e.preventDefault();
    if (
      !form.title.trim() ||
      !form.provider.trim() ||
      !form.target_skill.trim() ||
      !form.url.trim()
    ) {
      toast.error('Please fill in all required resource fields.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.addAdminResource(form);
      setResources((prev) => [res.resource, ...prev]);
      setKpis((prev) => ({
        ...prev,
        learningResources: prev.learningResources + 1,
      }));
      setForm(INITIAL_RESOURCE_FORM);
      toast.success(`Added "${res.resource.title}" to the Learning Resources catalog!`);
    } catch (err) {
      toast.error(err.message || 'Could not add learning resource.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteResource = async (id, title) => {
    try {
      await api.deleteAdminResource(id);
      setResources((prev) => prev.filter((r) => r.id !== id));
      setKpis((prev) => ({
        ...prev,
        learningResources: Math.max(0, prev.learningResources - 1),
      }));
      toast.info(`Removed "${title}" from catalog.`);
    } catch (err) {
      toast.error(err.message || 'Failed to delete resource.');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
          <p className="text-sm font-medium">Loading Admin Console...</p>
        </div>
      </div>
    );
  }

  const adminKpiCards = [
    {
      label: 'Registered Students',
      value: kpis.registeredStudents,
      sub: 'Active college accounts',
      icon: Users,
      bg: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Career Profiles',
      value: kpis.careerProfiles,
      sub: 'With skills & CGPA data',
      icon: UserCheck,
      bg: 'bg-teal-50 text-teal-600',
    },
    {
      label: 'Learning Resources',
      value: kpis.learningResources,
      sub: 'Courses, certs & projects',
      icon: BookOpen,
      bg: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Assessments Taken',
      value: kpis.assessmentsTaken,
      sub: 'Aptitude, Skill & Interest',
      icon: ClipboardCheck,
      bg: 'bg-amber-50 text-amber-600',
    },
  ];

  // Reusable Student Directory Component (Responsive Desktop Table + Mobile Cards)
  const renderStudentDirectory = (compact = false) => (
    <section className="saas-card overflow-hidden">
      <div className="p-5 sm:px-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900">
            Registered Students Directory
          </h3>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Track CGPA, technical stack breadth, assessments, and top AI career recommendations
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, career..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          {compact && (
            <Link
              to="/admin/students"
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold transition shrink-0"
            >
              <span>Full Directory</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Department Filter Pills */}
      {!compact && (
        <div className="px-5 sm:px-6 py-3 bg-slate-50/70 border-b border-slate-100 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 mr-1">Department:</span>
          {departments.map((dept) => (
            <button
              key={dept}
              type="button"
              onClick={() => setDeptFilter(dept)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                deptFilter === dept
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {dept}
            </button>
          ))}
        </div>
      )}

      {/* Mobile / Narrow Card View */}
      <div className="md:hidden divide-y divide-slate-100">
        {filteredStudents.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-400">
            No students match "{search}".
          </p>
        ) : (
          filteredStudents.map((st) => (
            <div key={st.id} className="p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 text-sm truncate">{st.full_name}</p>
                  <p className="text-xs text-slate-500 truncate">{st.email}</p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 tabular-nums shrink-0">
                  {st.cgpa ? `${Number(st.cgpa).toFixed(2)} CGPA` : '—'}
                </span>
              </div>
              <p className="text-xs text-slate-600">
                {st.department} · {st.year_of_study}
              </p>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold">
                  {st.skills_count} skills
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-md font-bold ${
                    st.assessments_done === 3
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {st.assessments_done}/3 Quizzes
                </span>
                <span className="px-2.5 py-0.5 rounded-md bg-teal-50 text-teal-800 font-semibold">
                  {st.top_career}
                  {st.top_match_score ? ` (${st.top_match_score}%)` : ''}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full min-w-[760px] text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200/70 text-xs font-bold uppercase tracking-wider text-slate-500">
              <th className="px-6 py-3.5">Student</th>
              <th className="px-6 py-3.5">Department & Year</th>
              <th className="px-6 py-3.5">CGPA</th>
              <th className="px-6 py-3.5">Skills</th>
              <th className="px-6 py-3.5">Assessments</th>
              <th className="px-6 py-3.5">Top AI Career Match</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filteredStudents.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-10 text-center text-slate-400">
                  No students match "{search}".
                </td>
              </tr>
            ) : (
              filteredStudents.map((st) => (
                <tr key={st.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-bold text-slate-900">{st.full_name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{st.email}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-semibold text-slate-800">{st.department}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{st.year_of_study}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 tabular-nums">
                      {st.cgpa ? Number(st.cgpa).toFixed(2) : '—'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-semibold text-slate-700 tabular-nums">
                      {st.skills_count} skills
                    </p>
                    {!compact && st.technical_skills?.length > 0 && (
                      <p className="text-xs text-slate-400 truncate max-w-[180px] mt-0.5">
                        {st.technical_skills.slice(0, 3).join(', ')}
                      </p>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold tabular-nums ${
                        st.assessments_done === 3
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {st.assessments_done} / 3
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-900">{st.top_career}</span>
                      {st.top_match_score && (
                        <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-teal-50 text-teal-700 tabular-nums">
                          {st.top_match_score}%
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );

  // Reusable Resource Management Panel
  const renderResourceManager = () => (
    <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      <form
        onSubmit={handleAddResource}
        className="xl:col-span-5 saas-card p-6 space-y-4 h-fit"
      >
        <div className="flex items-center gap-3 pb-3.5 border-b border-slate-100">
          <div className="p-2.5 rounded-xl bg-teal-50 text-teal-600 shrink-0">
            <PlusCircle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Add Learning Resource
            </h3>
            <p className="text-xs text-slate-500">
              Publish a new Course, Certification, Project, or Practice track
            </p>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Resource Title *
          </label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            placeholder="e.g., Generative AI & LLM Engineering Bootcamp"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Resource Type *
            </label>
            <select
              value={form.resource_type}
              onChange={(e) => setForm((p) => ({ ...p, resource_type: e.target.value }))}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="Course">Course</option>
              <option value="Certification">Certification</option>
              <option value="Project">Project</option>
              <option value="Practice">Practice</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Difficulty *
            </label>
            <select
              value={form.difficulty}
              onChange={(e) => setForm((p) => ({ ...p, difficulty: e.target.value }))}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Provider *
            </label>
            <input
              type="text"
              required
              value={form.provider}
              onChange={(e) => setForm((p) => ({ ...p, provider: e.target.value }))}
              placeholder="Coursera / AWS / Kaggle"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Duration *
            </label>
            <input
              type="text"
              required
              value={form.duration}
              onChange={(e) => setForm((p) => ({ ...p, duration: e.target.value }))}
              placeholder="e.g., 6 Weeks"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Target Skill *
            </label>
            <input
              type="text"
              required
              value={form.target_skill}
              onChange={(e) => setForm((p) => ({ ...p, target_skill: e.target.value }))}
              placeholder="e.g., Deep Learning, Docker"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Related Career
            </label>
            <select
              value={form.related_career_slug}
              onChange={(e) =>
                setForm((p) => ({ ...p, related_career_slug: e.target.value }))
              }
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {careers.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            External URL *
          </label>
          <input
            type="url"
            required
            value={form.url}
            onChange={(e) => setForm((p) => ({ ...p, url: e.target.value }))}
            placeholder="https://www.coursera.org/..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Short Description
          </label>
          <textarea
            rows={2}
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            placeholder="Brief overview of skills and hands-on outcomes..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-teal-600 hover:from-indigo-500 hover:to-teal-500 text-white text-sm font-semibold shadow-md transition disabled:opacity-60"
        >
          {submitting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <PlusCircle className="w-4 h-4" />
          )}
          <span>Add Resource to Database</span>
        </button>
      </form>

      {/* Active Catalog List */}
      <div className="xl:col-span-7 saas-card flex flex-col overflow-hidden">
        <div className="p-5 sm:px-6 border-b border-slate-100 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Active Learning Resources ({filteredResources.length})
              </h3>
              <p className="text-xs text-slate-500">
                Resources automatically feed Student Skill Gap & Course Recommendations
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
            <div className="flex flex-wrap gap-1.5">
              {RESOURCE_TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setResTypeFilter(t)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                    resTypeFilter === t
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="relative sm:w-52">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={resSearch}
                onChange={(e) => setResSearch(e.target.value)}
                placeholder="Filter resources..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        <div className="divide-y divide-slate-100 max-h-[580px] overflow-y-auto">
          {filteredResources.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-400">
              No resources match the selected filter.
            </p>
          ) : (
            filteredResources.map((res) => (
              <div
                key={res.id}
                className="px-5 sm:px-6 py-4 flex items-start justify-between gap-3 hover:bg-slate-50/70 transition"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                    <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-indigo-50 text-indigo-700">
                      {res.resource_type}
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-teal-50 text-teal-700">
                      {res.target_skill}
                    </span>
                    <span className="text-xs text-slate-500">
                      {res.difficulty} · {res.duration}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-slate-900 leading-snug">
                    {res.title}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">{res.provider}</p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition"
                    aria-label={`Open ${res.title}`}
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                  <button
                    type="button"
                    onClick={() => handleDeleteResource(res.id, res.title)}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                    aria-label={`Delete ${res.title}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );

  // Route-focused views inside Admin Console
  if (section === 'students') {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="saas-card p-5 flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-indigo-50 text-indigo-600">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">Total Registered</p>
              <p className="font-display text-2xl font-extrabold text-slate-900 tabular-nums">
                {students.length}
              </p>
            </div>
          </div>
          <div className="saas-card p-5 flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-teal-50 text-teal-600">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">Average CGPA</p>
              <p className="font-display text-2xl font-extrabold text-slate-900 tabular-nums">
                {students.length
                  ? (
                      students.reduce((acc, s) => acc + Number(s.cgpa || 0), 0) /
                      students.length
                    ).toFixed(2)
                  : '0.00'}
              </p>
            </div>
          </div>
          <div className="saas-card p-5 flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-amber-50 text-amber-600">
              <ClipboardCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">Total Quiz Attempts</p>
              <p className="font-display text-2xl font-extrabold text-slate-900 tabular-nums">
                {kpis.assessmentsTaken}
              </p>
            </div>
          </div>
        </div>
        {renderStudentDirectory(false)}
      </div>
    );
  }

  if (section === 'resources') {
    return <div className="space-y-6">{renderResourceManager()}</div>;
  }

  // Default Admin Overview (`/admin`)
  return (
    <div className="space-y-6">
      {/* Admin Command Center Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0f172a] via-indigo-800 to-teal-700 p-6 sm:p-7 text-white shadow-lg shadow-indigo-950/15">
        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold tracking-wide mb-2.5">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-200" />
              <span>Training & Placement Officer Console</span>
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
              Institutional Career Analytics & Administration
            </h1>
            <p className="text-sm text-indigo-100 mt-1.5 max-w-2xl">
              Monitor registered engineering students, review AI career trend distributions,
              and curate courses, certifications, and capstone projects.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              to="/admin/students"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-indigo-700 hover:bg-indigo-50 text-sm font-semibold shadow-sm transition"
            >
              <Users className="w-4 h-4" />
              <span>Student Directory</span>
            </Link>
            <Link
              to="/admin/resources"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-sm font-semibold transition"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add Resource</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 4 Platform KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {adminKpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="saas-card p-5 flex items-start gap-4">
              <div className={`p-3 rounded-2xl shrink-0 ${card.bg}`}>
                <Icon className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-500">{card.label}</p>
                <p className="font-display text-3xl font-extrabold text-slate-900 mt-0.5 tabular-nums">
                  {card.value}
                </p>
                <p className="text-xs text-slate-500 mt-0.5 truncate">{card.sub}</p>
              </div>
            </div>
          );
        })}
      </section>

      {/* AI Campus Monitoring Insight Card */}
      <section className="saas-card p-5 sm:p-6 border-indigo-200/80 bg-gradient-to-r from-indigo-50/70 via-white to-teal-50/70 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-600 to-teal-500 text-white flex items-center justify-center shrink-0 shadow-md shadow-indigo-500/20">
            <Bot className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                AI Campus Monitor
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Automated Institutional Diagnostics
              </span>
            </div>
            <p className="text-sm font-bold text-slate-900">
              {students.filter((s) => s.assessments_done < 3).length} of {students.length}{' '}
              registered students have pending career assessments.
            </p>
            <p className="text-xs text-slate-600 mt-0.5">
              Top campus career demand:{' '}
              <strong className="text-slate-900">
                {careerDistribution.fullLabels[0] || 'AI / Machine Learning Engineer'}
              </strong>{' '}
              — ensure targeted certifications & hands-on workshops are published in Manage Resources.
            </p>
          </div>
        </div>
        <Link
          to="/admin/resources"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold shrink-0 transition"
        >
          <span>Publish New Resource</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </section>

      {/* Live Placement Career Distribution Chart */}
      <section className="saas-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Predicted Career Path Distribution Across Campus
              </h3>
              <p className="text-xs text-slate-500">
                Count of registered students by their #1 AI-recommended career
              </p>
            </div>
          </div>
        </div>
        <div className="relative w-full h-[240px] sm:h-[260px]">
          <Bar data={chartData} options={chartOptions} />
        </div>
      </section>

      {/* Registered Students Directory */}
      {renderStudentDirectory(true)}

      {/* Resource Publisher & Catalog */}
      {renderResourceManager()}
    </div>
  );
}
