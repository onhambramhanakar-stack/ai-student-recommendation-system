import React from 'react';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import { useToast } from '../context/ToastContext';

const STYLES = {
  success: {
    container: 'bg-white border-emerald-200 text-slate-800',
    icon: CheckCircle2,
    iconColor: 'text-emerald-600',
    bar: 'bg-emerald-500',
  },
  error: {
    container: 'bg-white border-rose-200 text-slate-800',
    icon: AlertCircle,
    iconColor: 'text-rose-600',
    bar: 'bg-rose-500',
  },
  warning: {
    container: 'bg-white border-amber-200 text-slate-800',
    icon: AlertTriangle,
    iconColor: 'text-amber-600',
    bar: 'bg-amber-500',
  },
  info: {
    container: 'bg-white border-indigo-200 text-slate-800',
    icon: Info,
    iconColor: 'text-indigo-600',
    bar: 'bg-indigo-500',
  },
};

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (!toasts.length) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)]"
    >
      {toasts.map((item) => {
        const cfg = STYLES[item.type] || STYLES.info;
        const Icon = cfg.icon;
        return (
          <div
            key={item.id}
            className={`animate-toast-in relative overflow-hidden flex items-start gap-3 p-3.5 rounded-2xl border shadow-lg ${cfg.container}`}
          >
            <div className={`absolute left-0 top-0 bottom-0 w-1 ${cfg.bar}`} />
            <Icon className={`w-5 h-5 shrink-0 mt-0.5 ml-1 ${cfg.iconColor}`} />
            <p className="text-sm font-medium leading-snug flex-1">{item.message}</p>
            <button
              type="button"
              onClick={() => removeToast(item.id)}
              className="text-slate-400 hover:text-slate-600 p-0.5 rounded-lg transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
