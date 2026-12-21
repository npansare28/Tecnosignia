import React from 'react';
import { Award, AlertTriangle, ShieldAlert, TrendingUp, CheckCircle2 } from 'lucide-react';

const BADGE_CONFIG = {
  excellent_performer: {
    label: 'Excellent Performer',
    icon: Award,
    cls: 'bg-violet-50 text-violet-700 ring-violet-600/20 dark:bg-violet-950/60 dark:text-violet-300 dark:ring-violet-500/30',
  },
  attendance_alert: {
    label: 'Attendance Alert',
    icon: AlertTriangle,
    cls: 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-500/30',
  },
  academic_risk: {
    label: 'Academic Risk',
    icon: ShieldAlert,
    cls: 'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-500/30',
  },
  needs_improvement: {
    label: 'Needs Improvement',
    icon: TrendingUp,
    cls: 'bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-950/60 dark:text-sky-300 dark:ring-sky-500/30',
  },
};

export function IntelligenceBadge({ category }) {
  const cfg = BADGE_CONFIG[category];
  if (!cfg) return null;
  const Icon = cfg.icon;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${cfg.cls}`}
    >
      <Icon className="h-3 w-3 shrink-0" />
      {cfg.label}
    </span>
  );
}

export function IntelligenceList({ categories = [], compact = false }) {
  if (!categories || categories.length === 0) {
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-inset ring-slate-500/15 dark:bg-slate-800 dark:text-slate-300">
        <CheckCircle2 className="h-3 w-3 text-emerald-500" />
        On Track
      </span>
    );
  }

  const displayed = compact ? categories.slice(0, 2) : categories;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {displayed.map((cat) => (
        <IntelligenceBadge key={cat} category={cat} />
      ))}
    </div>
  );
}
