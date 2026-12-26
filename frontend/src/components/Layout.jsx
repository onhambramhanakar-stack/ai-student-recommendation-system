import React, { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Radio, Sparkles, ShieldCheck } from 'lucide-react';
import Sidebar from './Sidebar';
import FloatingAgentWidget from './FloatingAgentWidget';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const PAGE_META = {
  '/dashboard': {
    title: 'Student Dashboard',
    subtitle: 'Your academic standing, AI career matches, and readiness overview.',
  },
  '/ai-agent': {
    title: 'AI Mentor & Growth Agent',
    subtitle: 'Live monitoring across all work, skill learning plans, and new project ideas.',
  },
  '/profile': {
    title: 'Career Profile',
    subtitle: 'Manage CGPA, technical skills, and interests for live ML scoring.',
  },
  '/assessments': {
    title: 'Career Assessments',
    subtitle: 'Aptitude, Technical Skill, and RIASEC Interest profiling quizzes.',
  },
  '/recommendations': {
    title: 'AI Career Recommendations',
    subtitle: 'Ranked career matches computed via TF-IDF & weighted ML scoring.',
  },
  '/skill-gap': {
    title: 'Skill Gap Analysis',
    subtitle: 'Measure readiness and close missing skills for your target career.',
  },
  '/courses': {
    title: 'Course & Resource Catalog',
    subtitle: 'Curated courses, certifications, projects, and coding practice.',
  },
  '/roadmap': {
    title: 'Career Roadmap & Progress',
    subtitle: 'Track 5-step career milestones saved live to your account.',
  },
  '/admin': {
    title: 'Admin Overview',
    subtitle: 'Platform KPIs, placement analytics, and institutional management.',
  },
  '/admin/students': {
    title: 'Registered Students',
    subtitle: 'Search, filter, and review college student profiles and AI career matches.',
  },
  '/admin/resources': {
    title: 'Manage Learning Resources',
    subtitle: 'Publish and curate courses, certifications, projects, and practice tracks.',
  },
};

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, mode, isAdmin, logout } = useAuth();
  const { toast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const meta = PAGE_META[location.pathname] || {
    title: isAdmin ? 'Admin Console' : 'CareerAI Workspace',
    subtitle: 'AI-Based Personalized Career Recommendation System',
  };

  const handleLogout = () => {
    logout();
    toast.info('Signed out successfully.');
    navigate('/login');
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#f1f5f9] text-slate-900">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />

      <div className="lg:pl-64 flex flex-col min-h-screen min-w-0">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="max-w-[1400px] mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 shrink-0"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <h2 className="font-display text-lg sm:text-[22px] font-extrabold text-slate-900 truncate leading-tight">
                  {meta.title}
                </h2>
                <p className="text-[13px] text-slate-500 hidden sm:block truncate mt-0.5">
                  {meta.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${
                  mode === 'demo'
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                }`}
                title={
                  mode === 'demo'
                    ? 'Backend offline — running interactive local Demo Mode'
                    : 'Connected to live Node.js + MySQL + Python ML API'
                }
              >
                <Radio className="w-3.5 h-3.5 shrink-0" />
                <span>{mode === 'demo' ? 'Demo Mode' : 'Live API'}</span>
              </span>

              <span
                className={`hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${
                  isAdmin
                    ? 'bg-teal-50 text-teal-700 border-teal-200'
                    : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                }`}
              >
                {isAdmin ? (
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>{isAdmin ? 'Admin Portal' : user?.year_of_study || 'Student'}</span>
              </span>
            </div>
          </div>
        </header>

        {/* Responsive Main Workspace Canvas */}
        <main className="flex-1 w-full min-w-0 px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
          <div
            key={location.pathname}
            className="max-w-[1400px] mx-auto w-full min-w-0 animate-page-enter"
          >
            <Outlet />
          </div>
        </main>

        {/* Academic Project Footer */}
        <footer className="px-4 sm:px-6 lg:px-8 py-4 border-t border-slate-200/70 bg-white/60">
          <div className="max-w-[1400px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 text-center sm:text-left">
            <span className="font-medium text-slate-600">
              AI-Based Personalized Career Recommendation System for College Students
            </span>
            <span>
              Pratik Mangesh Rokade · Harshdip Gajanan Mankar · Khushal Paresh Kotti
            </span>
          </div>
        </footer>
      </div>

      <FloatingAgentWidget />
    </div>
  );
}
