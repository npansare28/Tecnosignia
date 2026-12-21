import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

const STYLES = {
  success: {
    icon: CheckCircle2,
    border: 'border-emerald-200 dark:border-emerald-800/70',
    iconCls: 'text-emerald-600 dark:text-emerald-400',
  },
  error: {
    icon: AlertCircle,
    border: 'border-rose-200 dark:border-rose-800/70',
    iconCls: 'text-rose-600 dark:text-rose-400',
  },
  info: {
    icon: Info,
    border: 'border-indigo-200 dark:border-indigo-800/70',
    iconCls: 'text-indigo-600 dark:text-indigo-400',
  },
};

export default function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2.5 sm:bottom-6 sm:right-6">
      {toasts.map((toast) => {
        const cfg = STYLES[toast.type] || STYLES.info;
        const Icon = cfg.icon;
        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border bg-white p-4 shadow-lg transition-all dark:bg-slate-900 ${cfg.border}`}
          >
            <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${cfg.iconCls}`} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {toast.title}
              </p>
              {toast.description && (
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
