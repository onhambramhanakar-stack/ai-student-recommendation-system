import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Mail,
  Lock,
  User,
  Building2,
  Calendar,
  ArrowRight,
  ShieldCheck,
  UserCheck,
  Loader2,
  Eye,
  EyeOff,
} from 'lucide-react';
import ThreeLoginScene from '../components/ThreeLoginScene';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const DEPARTMENTS = [
  'Computer Engineering',
  'Information Technology',
  'AI & Data Science',
  'Electronics & Telecom',
  'Mechanical Engineering',
  'Software Engineering',
];

const STUDY_YEARS = [
  'First Year (FE)',
  'Second Year (SE)',
  'Third Year (TE)',
  'Final Year (BE/B.Tech)',
  'Postgraduate (ME/M.Tech/MCA)',
];

export default function LoginPage() {
  const [activeTab, setActiveTab] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [fullName, setFullName] = useState('');
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [yearOfStudy, setYearOfStudy] = useState(STUDY_YEARS[3]);
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const { login, register } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const finishAuthNavigation = (result, defaultDestination = '/dashboard') => {
    if (result.mode === 'demo') {
      toast.warning(
        `Backend offline — signed in as ${result.user.full_name} in interactive Demo Mode.`
      );
    } else {
      toast.success(`Welcome back, ${result.user.full_name}!`);
    }
    const target = result.user.role === 'admin' ? '/admin' : defaultDestination;
    navigate(target, { replace: true });
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword) {
      toast.error('Please enter both your email and password.');
      return;
    }
    setSubmitting(true);
    try {
      const result = await login(loginEmail.trim(), loginPassword);
      finishAuthNavigation(result);
    } catch (err) {
      toast.error(err.message || 'Sign in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!fullName.trim() || !regEmail.trim() || !regPassword) {
      toast.error('Please fill in all required registration fields.');
      return;
    }
    if (regPassword.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }
    setSubmitting(true);
    try {
      const result = await register({
        full_name: fullName.trim(),
        department,
        year_of_study: yearOfStudy,
        email: regEmail.trim(),
        password: regPassword,
      });
      if (result.mode === 'demo') {
        toast.warning('Account created in Demo Mode (backend offline).');
      } else {
        toast.success('Student account created successfully!');
      }
      navigate('/profile', { replace: true });
    } catch (err) {
      toast.error(err.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickDemo = async (portalType) => {
    setSubmitting(true);
    try {
      const email =
        portalType === 'admin' ? 'admin@college.edu' : 'pratik.rokade@college.edu';
      const password = portalType === 'admin' ? 'admin123' : 'student123';
      const result = await login(email, password);
      finishAuthNavigation(result, portalType === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      toast.error(err.message || 'Demo login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-[100dvh] w-full flex items-center justify-center px-4 py-6 overflow-y-auto overflow-x-hidden bg-[#050816]">
      {/* Live Full-Viewport Three.js 3D Neural Core Scene */}
      <ThreeLoginScene />

      {/* Centered Translucent Frosted Glassmorphic Card (3D core gleams behind & around) */}
      <div className="relative z-10 w-full max-w-[405px] my-auto">
        <div className="rounded-3xl bg-[#070d1f]/45 backdrop-blur-md border border-white/20 ring-1 ring-indigo-400/20 shadow-[0_24px_80px_rgba(0,0,0,0.65)] p-5 sm:p-7 text-white">
          {/* Compact Brand Header */}
          <div className="text-center mb-5">
            <div className="mx-auto w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-teal-400 flex items-center justify-center shadow-lg shadow-indigo-500/35 mb-3">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-white">
              CareerAI
            </h1>
            <p className="text-[13px] text-slate-200/85 mt-1 font-medium">
              Personalized Career Recommendation System
            </p>
          </div>

          {/* Segmented Tabs */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-slate-950/60 border border-white/15 mb-5">
            <button
              type="button"
              onClick={() => setActiveTab('login')}
              className={`py-2 px-2.5 rounded-xl text-[13px] font-semibold transition-all ${
                activeTab === 'login'
                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md shadow-indigo-600/35'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Student / Admin
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('register')}
              className={`py-2 px-2.5 rounded-xl text-[13px] font-semibold transition-all ${
                activeTab === 'register'
                  ? 'bg-gradient-to-r from-indigo-600 to-teal-500 text-white shadow-md shadow-indigo-600/35'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Register Student
            </button>
          </div>

          {activeTab === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                  College Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-indigo-300/80 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="pratik.rokade@college.edu"
                    required
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/60 border border-white/20 text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-indigo-300/80 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-950/60 border border-white/20 text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 hover:text-white"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-teal-500 hover:from-indigo-500 hover:to-teal-400 text-sm font-semibold text-white shadow-lg shadow-indigo-600/35 transition disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-indigo-300/80 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Pratik Mangesh Rokade"
                    required
                    className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950/60 border border-white/20 text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1">
                    Department
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-indigo-300/80 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full pl-9 pr-2.5 py-2 rounded-xl bg-slate-950/80 border border-white/20 text-xs sm:text-[13px] text-white focus:outline-none focus:ring-2 focus:ring-indigo-400 transition"
                    >
                      {DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept} className="bg-slate-900">
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1">
                    Year of Study
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-indigo-300/80 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      value={yearOfStudy}
                      onChange={(e) => setYearOfStudy(e.target.value)}
                      className="w-full pl-9 pr-2.5 py-2 rounded-xl bg-slate-950/80 border border-white/20 text-xs sm:text-[13px] text-white focus:outline-none focus:ring-2 focus:ring-indigo-400 transition"
                    >
                      {STUDY_YEARS.map((yr) => (
                        <option key={yr} value={yr} className="bg-slate-900">
                          {yr}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1">
                  College Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-indigo-300/80 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="student@college.edu"
                    required
                    className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950/60 border border-white/20 text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-indigo-300/80 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    required
                    minLength={6}
                    className="w-full pl-10 pr-10 py-2 rounded-xl bg-slate-950/60 border border-white/20 text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 hover:text-white"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-teal-500 hover:from-indigo-500 hover:to-teal-400 text-sm font-semibold text-white shadow-lg shadow-indigo-600/35 transition disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>Create Student Account</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Quick Demo Access Divider */}
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/15" />
            </div>
            <div className="relative flex justify-center text-[11px] uppercase tracking-wider">
              <span className="px-3 bg-[#091026]/85 rounded-full text-slate-300 font-semibold">
                Quick Demo Access
              </span>
            </div>
          </div>

          {/* Quick Demo Buttons */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleQuickDemo('student')}
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-indigo-500/25 hover:bg-indigo-500/40 border border-indigo-400/35 text-[13px] font-semibold text-indigo-50 transition disabled:opacity-60"
            >
              <UserCheck className="w-4 h-4 text-indigo-200 shrink-0" />
              <span>Student Portal</span>
            </button>

            <button
              type="button"
              disabled={submitting}
              onClick={() => handleQuickDemo('admin')}
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-teal-500/25 hover:bg-teal-500/40 border border-teal-400/35 text-[13px] font-semibold text-teal-50 transition disabled:opacity-60"
            >
              <ShieldCheck className="w-4 h-4 text-teal-200 shrink-0" />
              <span>Admin Portal</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
