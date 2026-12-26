import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  UserCheck,
  ClipboardCheck,
  Sparkles,
  Target,
  BookOpen,
  Milestone,
  Bot,
  ShieldCheck,
  Users,
  FolderPlus,
  LogOut,
  GraduationCap,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const STUDENT_NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/ai-agent', label: 'AI Mentor Agent', icon: Bot, liveBadge: true },
  { to: '/profile', label: 'Career Profile', icon: UserCheck },
  { to: '/assessments', label: 'Assessments', icon: ClipboardCheck },
  { to: '/recommendations', label: 'AI Recommendations', icon: Sparkles },
  { to: '/skill-gap', label: 'Skill Gap Analysis', icon: Target },
  { to: '/courses', label: 'Course Catalog', icon: BookOpen },
  { to: '/roadmap', label: 'Career Roadmap', icon: Milestone },
];

const ADMIN_NAV_ITEMS = [
  { to: '/admin', label: 'Admin Overview', icon: ShieldCheck, end: true },
  { to: '/admin/students', label: 'Registered Students', icon: Users, end: false },
  { to: '/admin/resources', label: 'Manage Resources', icon: FolderPlus, end: false },
];

export default function Sidebar({ open, onClose, onLogout }) {
  const { user, isAdmin } = useAuth();
  const navItems = isAdmin ? ADMIN_NAV_ITEMS : STUDENT_NAV_ITEMS;

  return (
    <>
      {/* Mobile drawer backdrop */}
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-gradient-to-b from-[#0b1120] via-[#0f172a] to-[#0b1120] text-slate-200 flex flex-col border-r border-slate-800/80 transition-transform duration-300 ease-out lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-slate-800/80">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-teal-400 flex items-center justify-center shadow-lg shadow-indigo-500/25 shrink-0">
              {isAdmin ? (
                <ShieldCheck className="w-5 h-5 text-white" />
              ) : (
                <GraduationCap className="w-5 h-5 text-white" />
              )}
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-lg font-extrabold text-white tracking-tight leading-none">
                CareerAI
              </h1>
              <p className="text-xs text-slate-400 mt-1 truncate">
                {isAdmin ? 'Admin TPO Console' : 'Student Career Advisor'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Role-Specific Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1.5">
          <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            {isAdmin ? 'Administration' : 'Student Modules'}
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={Boolean(item.end)}
                onClick={onClose}
                className={({ isActive }) =>
                  `group relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[14px] font-medium transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md shadow-indigo-600/25 font-semibold'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`
                }
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span className="truncate flex-1">{item.label}</span>
                {item.liveBadge && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Live
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* User Profile & Sign Out */}
        <div className="p-3.5 border-t border-slate-800/80 space-y-2.5">
          <div className="flex items-center gap-3 px-2.5 py-2.5 rounded-xl bg-slate-800/60 border border-slate-700/40">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-teal-400 flex items-center justify-center text-xs font-bold text-white shrink-0">
              {(user?.full_name || 'U')
                .split(' ')
                .map((n) => n[0])
                .slice(0, 2)
                .join('')
                .toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-white truncate">
                {user?.full_name || 'User'}
              </p>
              <p className="text-[11px] text-slate-400 truncate">
                {isAdmin ? 'Admin · Placement Cell' : user?.department || 'Student'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-[13px] font-semibold text-slate-300 hover:text-white bg-slate-800/75 hover:bg-rose-600/90 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
