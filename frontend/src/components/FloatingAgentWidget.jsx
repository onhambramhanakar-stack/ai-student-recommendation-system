import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bot, X, Send, Sparkles, ArrowRight, Loader2 } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

const MINI_PROMPTS = [
  'How do I boost my top match %?',
  '7-day learning plan for my #1 gap',
  'Suggest a new project idea',
];

export default function FloatingAgentWidget() {
  const { isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [summary, setSummary] = useState(null);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [replyObj, setReplyObj] = useState(null);

  // Only show floating assistant on student workspace pages (not on Admin or /ai-agent itself)
  const hidden = isAdmin || location.pathname === '/ai-agent';

  useEffect(() => {
    if (hidden) return undefined;
    let active = true;
    api
      .getAgentMonitor()
      .then((res) => {
        if (active) setSummary(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [hidden, location.pathname]);

  if (hidden) return null;

  const handleAsk = async (prompt) => {
    const clean = String(prompt ?? input).trim();
    if (!clean || sending) return;
    if (prompt === undefined) setInput('');
    setSending(true);
    try {
      const res = await api.askAgentMentor(clean);
      setReplyObj({ question: clean, ...res });
    } catch {
      setReplyObj({
        question: clean,
        reply: 'Open the full AI Mentor Agent page to view your live monitoring dashboard.',
        suggested_actions: [{ label: 'Open AI Mentor', path: '/ai-agent' }],
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-30 flex flex-col items-end gap-3">
      {open && (
        <div className="w-[min(360px,calc(100vw-2rem))] rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden animate-page-enter">
          {/* Header */}
          <div className="px-4 py-3.5 bg-gradient-to-r from-[#0f172a] via-indigo-800 to-teal-700 text-white flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 text-teal-200" />
              </div>
              <div className="min-w-0">
                <p className="font-display text-sm font-bold leading-none truncate">
                  AI Career Mentor
                </p>
                <p className="text-[11px] text-emerald-200 mt-1 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>
                    Monitoring · Momentum {summary?.momentum_score ?? '--'}/100
                  </span>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 rounded-lg text-white/75 hover:text-white hover:bg-white/10"
              aria-label="Close AI Mentor popup"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body */}
          <div className="p-4 space-y-3 max-h-[340px] overflow-y-auto bg-slate-50/60">
            {replyObj ? (
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-3 py-2 rounded-xl">
                  You: {replyObj.question}
                </div>
                <div className="text-[13px] text-slate-700 bg-white border border-slate-200 p-3.5 rounded-xl leading-relaxed whitespace-pre-line">
                  {String(replyObj.reply || '').replace(/\*\*/g, '')}
                </div>
                {replyObj.suggested_actions?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {replyObj.suggested_actions.map((act) => (
                      <button
                        key={act.label}
                        type="button"
                        onClick={() => {
                          setOpen(false);
                          navigate(act.path);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition"
                      >
                        <span>{act.label}</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-700 leading-relaxed">
                  <p className="font-bold text-slate-900 flex items-center gap-1.5 mb-1">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Live Monitoring Insight</span>
                  </p>
                  <p>
                    {summary?.new_suggestions?.weekly_focus?.[0] ||
                      'I am monitoring your profile, quizzes, skill gaps, and roadmap to guide your next step.'}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {MINI_PROMPTS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      disabled={sending}
                      onClick={() => handleAsk(p)}
                      className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-xs font-semibold text-slate-700 hover:text-indigo-700 transition text-left"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {sending && (
              <div className="inline-flex items-center gap-2 text-xs text-slate-500">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" />
                <span>Thinking...</span>
              </div>
            )}
          </div>

          {/* Input + Open Full Dashboard */}
          <div className="p-3 bg-white border-t border-slate-200 space-y-2">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAsk();
              }}
              className="flex gap-1.5"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask AI Mentor anything..."
                className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-50 transition"
                aria-label="Send question"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                navigate('/ai-agent');
              }}
              className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 text-xs font-bold transition"
            >
              <span>Open Full AI Agent Monitor & Plans</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Floating Launcher Pill */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="group inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-indigo-600 via-indigo-600 to-teal-500 hover:from-indigo-500 hover:to-teal-400 text-white shadow-xl shadow-indigo-600/35 transition-all"
        aria-label="Toggle AI Career Mentor Agent"
      >
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
        </span>
        <Bot className="w-5 h-5" />
        <span className="text-xs sm:text-[13px] font-bold">AI Mentor</span>
      </button>
    </div>
  );
}
