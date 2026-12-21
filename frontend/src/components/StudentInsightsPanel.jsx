import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  AlertTriangle,
  ShieldAlert,
  Users,
  ArrowUpRight,
  SlidersHorizontal,
} from 'lucide-react';
import Avatar from './Avatar';
import { IntelligenceList } from './IntelligenceBadge';
import EmptyState from './EmptyState';

const TABS = [
  {
    key: 'students_needing_attention',
    label: 'Needing Attention',
    countKey: 'students_needing_attention_count',
    icon: Users,
    activeCls: 'border-indigo-600 text-indigo-700 bg-indigo-50/70 dark:border-indigo-400 dark:text-indigo-300 dark:bg-indigo-950/50',
  },
  {
    key: 'excellent_performers',
    label: 'Excellent Performers',
    countKey: 'excellent_performers_count',
    icon: Award,
    activeCls: 'border-violet-600 text-violet-700 bg-violet-50/70 dark:border-violet-400 dark:text-violet-300 dark:bg-violet-950/50',
  },
  {
    key: 'attendance_alerts',
    label: 'Attendance Alerts',
    countKey: 'attendance_alerts_count',
    icon: AlertTriangle,
    activeCls: 'border-amber-600 text-amber-700 bg-amber-50/70 dark:border-amber-400 dark:text-amber-300 dark:bg-amber-950/50',
  },
  {
    key: 'academic_risk',
    label: 'Academic Risk',
    countKey: 'academic_risk_count',
    icon: ShieldAlert,
    activeCls: 'border-rose-600 text-rose-700 bg-rose-50/70 dark:border-rose-400 dark:text-rose-300 dark:bg-rose-950/50',
  },
];

export default function StudentInsightsPanel({ insights }) {
  const [activeTab, setActiveTab] = useState('students_needing_attention');
  const [showRules, setShowRules] = useState(false);

  if (!insights) return null;

  const summary = insights.summary || {};
  const records = insights[activeTab] || [];

  return (
    <section className="rounded-xl border border-slate-200/80 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Student Insights
            </h2>
            <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700 ring-1 ring-inset ring-indigo-600/20 dark:bg-indigo-950/70 dark:text-indigo-300 dark:ring-indigo-500/30">
              Rule-Based Engine
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Automated deterministic evaluation across {summary.total_analyzed ?? 0} student records. Updates live on every record change.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowRules((prev) => !prev)}
          className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          {showRules ? 'Hide Engine Rules' : 'View Engine Rules'}
        </button>
      </div>

      {showRules && insights.rules && (
        <div className="grid grid-cols-1 gap-3 border-b border-slate-100 bg-slate-50/70 p-4 sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-800 dark:bg-slate-950/40">
          {insights.rules.map((rule) => (
            <div
              key={rule.id}
              className="rounded-lg border border-slate-200/80 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
            >
              <p className="text-xs font-semibold text-slate-900 dark:text-white">
                {rule.title}
              </p>
              <p className="mt-1 font-mono text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
                {rule.condition}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                {rule.description}
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-b border-slate-100 px-5 py-3 dark:border-slate-800">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          const count = summary[tab.countKey] ?? 0;

          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                isActive
                  ? tab.activeCls
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
              <span className="rounded-full bg-black/5 px-1.5 py-0.5 font-mono text-[11px] tabular-nums dark:bg-white/10">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="p-5">
        {records.length === 0 ? (
          <EmptyState
            title="No students in this category"
            description="No student records currently match this analytical rule."
          />
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {records.map((student) => (
              <Link
                key={student.id}
                to={`/students/${student.id}`}
                className="group flex items-start justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/40 p-4 transition hover:border-indigo-300 hover:bg-white dark:border-slate-800 dark:bg-slate-950/40 dark:hover:border-indigo-700 dark:hover:bg-slate-900"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <Avatar
                    name={student.full_name}
                    src={student.profile_image_url}
                    size="md"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-semibold text-slate-900 group-hover:text-indigo-700 dark:text-white dark:group-hover:text-indigo-300">
                        {student.full_name}
                      </p>
                      <span className="font-mono text-[11px] text-slate-400">
                        {student.enrollment_id}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                      {student.department} • Year {student.academic_year}
                    </p>
                    <div className="mt-2">
                      <IntelligenceList categories={student.categories} />
                    </div>
                    {student.signals && student.signals[0] && (
                      <p className="mt-2 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                        {student.signals[0].message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 opacity-0 transition group-hover:opacity-100 dark:text-indigo-400">
                    View
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                  <div className="text-right font-mono text-xs tabular-nums">
                    <p className="font-semibold text-slate-800 dark:text-slate-200">
                      {Number(student.cgpa).toFixed(2)} CGPA
                    </p>
                    <p
                      className={
                        Number(student.attendance_percentage) < 75
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }
                    >
                      {Number(student.attendance_percentage).toFixed(1)}% Att.
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
