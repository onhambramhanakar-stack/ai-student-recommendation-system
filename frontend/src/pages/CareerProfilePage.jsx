import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Save,
  Plus,
  X,
  Sparkles,
  GraduationCap,
  Code2,
  Compass,
  HeartHandshake,
  BookMarked,
  Trophy,
  Target,
  Loader2,
  ArrowRight,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const SKILL_SUGGESTIONS = [
  'Python',
  'Machine Learning',
  'Deep Learning',
  'Scikit-learn',
  'TensorFlow',
  'JavaScript',
  'TypeScript',
  'React',
  'Node.js',
  'Express.js',
  'SQL',
  'Java',
  'Data Structures & Algorithms',
  'Docker',
  'Kubernetes',
  'AWS',
  'Linux',
  'Cybersecurity',
  'Figma',
  'Flutter',
  'Power BI',
  'Statistics',
  'System Design',
  'Git',
];

const INTEREST_SUGGESTIONS = [
  'AI & Machine Learning',
  'Data Science',
  'Full-Stack Web',
  'Cloud Computing',
  'DevOps',
  'Cybersecurity',
  'Backend Architecture',
  'Big Data',
  'UI/UX Design',
  'Mobile Development',
  'Product Management',
  'Research & Algorithms',
];

const DEGREES = [
  'B.E. / B.Tech',
  'B.Sc. Computer Science',
  'BCA',
  'M.E. / M.Tech',
  'MCA',
  'M.Sc. Data Science',
];

const BRANCHES = [
  'Computer Engineering',
  'Information Technology',
  'AI & Data Science',
  'Software Engineering',
  'Electronics & Telecom',
  'Cybersecurity',
  'Mechanical Engineering',
];

function TagBuilder({
  label,
  icon: Icon,
  items,
  onAdd,
  onRemove,
  placeholder,
  suggestions = [],
  chipClass = 'bg-indigo-50 text-indigo-700 border-indigo-200',
}) {
  const [inputVal, setInputVal] = useState('');

  const handleAdd = (val) => {
    const clean = String(val ?? inputVal).trim();
    if (!clean) return;
    if (!items.some((i) => i.toLowerCase() === clean.toLowerCase())) {
      onAdd(clean);
    }
    if (val === undefined) setInputVal('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      handleAdd();
    }
  };

  const availableSuggestions = suggestions
    .filter((s) => !items.some((i) => i.toLowerCase() === s.toLowerCase()))
    .slice(0, 10);

  return (
    <div className="space-y-3">
      <label className="flex items-center gap-2 text-sm font-bold text-slate-900">
        <Icon className="w-4 h-4 text-indigo-600 shrink-0" />
        <span>{label}</span>
        <span className="text-xs font-semibold text-slate-400 tabular-nums">
          ({items.length})
        </span>
      </label>

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />
        <button
          type="button"
          onClick={() => handleAdd()}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-sm font-semibold transition shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add</span>
        </button>
      </div>

      {/* Active Chips */}
      <div className="flex flex-wrap gap-2 min-h-[34px]">
        {items.length === 0 ? (
          <span className="text-xs text-slate-400 italic py-1">
            No items added yet. Type above or select a quick suggestion below.
          </span>
        ) : (
          items.map((item) => (
            <span
              key={item}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border max-w-full break-words ${chipClass}`}
            >
              <span>{item}</span>
              <button
                type="button"
                onClick={() => onRemove(item)}
                className="hover:opacity-70 shrink-0"
                aria-label={`Remove ${item}`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          ))
        )}
      </div>

      {/* Quick Suggestions */}
      {availableSuggestions.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-xs font-medium text-slate-400 mr-1">Quick add:</span>
          {availableSuggestions.map((sug) => (
            <button
              key={sug}
              type="button"
              onClick={() => handleAdd(sug)}
              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-xs font-medium text-slate-600 transition"
            >
              + {sug}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function CareerProfilePage() {
  const { updateLocalUser } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [liveTopMatch, setLiveTopMatch] = useState(null);

  const [form, setForm] = useState({
    degree: 'B.E. / B.Tech',
    branch: 'Computer Engineering',
    cgpa: '8.50',
    technical_skills: [],
    areas_of_interest: [],
    soft_skills: [],
    preferred_subjects: [],
    achievements: '',
    career_goals: '',
  });

  useEffect(() => {
    let active = true;
    const loadProfile = async () => {
      try {
        const res = await api.getProfile();
        if (active && res.profile) {
          setForm({
            degree: res.profile.degree || 'B.E. / B.Tech',
            branch: res.profile.branch || 'Computer Engineering',
            cgpa: String(res.profile.cgpa ?? ''),
            technical_skills: res.profile.technical_skills || [],
            areas_of_interest: res.profile.areas_of_interest || [],
            soft_skills: res.profile.soft_skills || [],
            preferred_subjects: res.profile.preferred_subjects || [],
            achievements: res.profile.achievements || '',
            career_goals: res.profile.career_goals || '',
          });
        }
      } catch (err) {
        toast.error(err.message || 'Failed to load your career profile.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadProfile();
    return () => {
      active = false;
    };
  }, [toast]);

  const addTag = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: [...prev[field], value],
    }));
  };

  const removeTag = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].filter((item) => item !== value),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const numericCgpa = Number(form.cgpa);
    if (Number.isNaN(numericCgpa) || numericCgpa < 0 || numericCgpa > 10) {
      toast.error('Please enter a valid CGPA between 0.00 and 10.00.');
      return;
    }
    setSaving(true);
    try {
      const result = await api.updateProfile({
        ...form,
        cgpa: numericCgpa,
      });
      updateLocalUser({ department: form.branch });
      const top = result.recommendations?.[0] || null;
      setLiveTopMatch(top);
      toast.success(
        top
          ? `Profile saved! Top AI match updated: ${top.title} (${top.match_score}%).`
          : 'Career profile saved and AI matches recalculated.'
      );
    } catch (err) {
      toast.error(err.message || 'Could not save career profile.');
    } finally {
      setSaving(false);
    }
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
      {liveTopMatch && (
        <div className="rounded-2xl bg-gradient-to-r from-indigo-600 to-teal-600 p-4 sm:p-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-white/15 shrink-0">
              <Sparkles className="w-5 h-5 text-teal-200" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider font-semibold text-indigo-100">
                Live ML Recalculation Complete
              </p>
              <p className="font-display text-sm sm:text-base font-bold">
                #1 Match: {liveTopMatch.title} — {liveTopMatch.match_score}% Compatibility
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/recommendations')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white text-indigo-700 hover:bg-indigo-50 text-sm font-semibold shrink-0 transition"
          >
            <span>Explore Recommendations</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Academic Details */}
        <div className="saas-card p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Academic Background
              </h3>
              <p className="text-[13px] text-slate-500">
                Used for academic fit scoring and eligibility calibration
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-[13px] font-semibold text-slate-700 mb-1.5">
                Degree Program
              </label>
              <select
                value={form.degree}
                onChange={(e) => setForm((p) => ({ ...p, degree: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {DEGREES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[13px] font-semibold text-slate-700 mb-1.5">
                Engineering Branch / Specialization
              </label>
              <select
                value={form.branch}
                onChange={(e) => setForm((p) => ({ ...p, branch: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {BRANCHES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[13px] font-semibold text-slate-700 mb-1.5">
                Current CGPA (0.00 – 10.00)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="10"
                value={form.cgpa}
                onChange={(e) => setForm((p) => ({ ...p, cgpa: e.target.value }))}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Interactive Skills & Interests */}
        <div className="saas-card p-5 sm:p-6 space-y-6">
          <TagBuilder
            label="Technical Skills"
            icon={Code2}
            items={form.technical_skills}
            onAdd={(v) => addTag('technical_skills', v)}
            onRemove={(v) => removeTag('technical_skills', v)}
            placeholder="Type a skill (e.g., Python, React, Docker) and press Enter"
            suggestions={SKILL_SUGGESTIONS}
            chipClass="bg-indigo-50 text-indigo-700 border-indigo-200"
          />

          <hr className="border-slate-100" />

          <TagBuilder
            label="Areas of Interest"
            icon={Compass}
            items={form.areas_of_interest}
            onAdd={(v) => addTag('areas_of_interest', v)}
            onRemove={(v) => removeTag('areas_of_interest', v)}
            placeholder="Type an interest domain (e.g., AI & Machine Learning)"
            suggestions={INTEREST_SUGGESTIONS}
            chipClass="bg-teal-50 text-teal-700 border-teal-200"
          />

          <hr className="border-slate-100" />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <TagBuilder
              label="Soft Skills"
              icon={HeartHandshake}
              items={form.soft_skills}
              onAdd={(v) => addTag('soft_skills', v)}
              onRemove={(v) => removeTag('soft_skills', v)}
              placeholder="e.g., Problem Solving, Leadership"
              suggestions={[
                'Problem Solving',
                'Communication',
                'Team Leadership',
                'Critical Thinking',
                'Agile Execution',
              ]}
              chipClass="bg-emerald-50 text-emerald-700 border-emerald-200"
            />

            <TagBuilder
              label="Preferred Academic Subjects"
              icon={BookMarked}
              items={form.preferred_subjects}
              onAdd={(v) => addTag('preferred_subjects', v)}
              onRemove={(v) => removeTag('preferred_subjects', v)}
              placeholder="e.g., Data Structures, DBMS, Machine Learning"
              suggestions={[
                'Data Structures',
                'Machine Learning',
                'DBMS',
                'Computer Networks',
                'Operating Systems',
              ]}
              chipClass="bg-amber-50 text-amber-700 border-amber-200"
            />
          </div>
        </div>

        {/* Achievements & Career Goals */}
        <div className="saas-card p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div>
            <label className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-2">
              <Trophy className="w-4 h-4 text-amber-600" />
              <span>Achievements & Projects</span>
            </label>
            <textarea
              rows={4}
              value={form.achievements}
              onChange={(e) => setForm((p) => ({ ...p, achievements: e.target.value }))}
              placeholder="Mention hackathons, internships, certifications, published papers, or capstone projects..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-2">
              <Target className="w-4 h-4 text-teal-600" />
              <span>Career Goals & Aspirations</span>
            </label>
            <textarea
              rows={4}
              value={form.career_goals}
              onChange={(e) => setForm((p) => ({ ...p, career_goals: e.target.value }))}
              placeholder="Describe the target roles, industries, or impact you aim to achieve after graduation..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Submit Bar */}
        <div className="saas-card p-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[13px] text-slate-500 text-center sm:text-left">
            Saving updates MySQL and triggers live Scikit-learn TF-IDF career scoring.
          </p>
          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-teal-600 hover:from-indigo-500 hover:to-teal-500 text-white text-sm font-semibold shadow-md shadow-indigo-600/20 transition disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving & Recalculating...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Profile & Recalculate AI Matches</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
