import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BarChart3,
  GraduationCap,
  Users,
  CalendarCheck,
  AlertTriangle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ScatterChart,
  Scatter,
  ZAxis,
  ComposedChart,
  Line,
  Legend,
} from 'recharts';
import { studentApi, extractApiError } from '../services/api';
import StatCard from '../components/StatCard';
import Avatar from '../components/Avatar';
import { IntelligenceList } from '../components/IntelligenceBadge';
import { DashboardSkeleton } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await studentApi.getAnalytics();
      setData(res);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load academic analytics.').message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  if (loading) return <DashboardSkeleton />;

  if (error || !data) {
    return (
      <EmptyState
        icon={BarChart3}
        title="Unable to load analytics"
        description={error || 'No analytics data returned.'}
        action={
          <button
            type="button"
            onClick={fetchAnalytics}
            className="rounded-lg bg-indigo-700 px-4 py-2 text-xs font-semibold text-white"
          >
            Retry
          </button>
        }
      />
    );
  }

  const { overview } = data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Academic Analytics
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Real-time institutional metrics derived directly from database records.
        </p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Average CGPA"
          value={overview.average_cgpa.toFixed(2)}
          subtitle={`Range: ${overview.lowest_cgpa.toFixed(2)} – ${overview.highest_cgpa.toFixed(2)}`}
          icon={GraduationCap}
          accent="indigo"
        />
        <StatCard
          title="Average Attendance"
          value={`${overview.average_attendance}%`}
          subtitle={`${data.attendance_analysis.compliance_rate}% meeting >=75% goal`}
          icon={CalendarCheck}
          accent="violet"
        />
        <StatCard
          title="Total Analyzed"
          value={overview.total_students}
          subtitle={`${overview.active_students} currently active`}
          icon={Users}
          accent="emerald"
        />
        <StatCard
          title="Requiring Attention"
          value={data.insights_summary.students_needing_attention_count}
          subtitle={`${data.insights_summary.academic_risk_count} academic risk (<5.0)`}
          icon={AlertTriangle}
          accent="amber"
        />
      </div>

      {/* Department CGPA & Performance Distribution */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Department Distribution &amp; Avg CGPA
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Enrollment headcount vs average CGPA by department
          </p>

          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={data.department_distribution}
                margin={{ top: 10, right: 12, left: -16, bottom: 24 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.5} />
                <XAxis
                  dataKey="department"
                  tick={{ fontSize: 10 }}
                  angle={-15}
                  textAnchor="end"
                  interval={0}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis yAxisId="left" allowDecimals={false} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="right" orientation="right" domain={[0, 10]} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Bar yAxisId="left" dataKey="count" name="Students" fill="#4F46E5" radius={[6, 6, 0, 0]} barSize={24} />
                <Line yAxisId="right" type="monotone" dataKey="avg_cgpa" name="Avg CGPA" stroke="#7C3AED" strokeWidth={2.5} dot={{ r: 4 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Performance Distribution
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Student counts across institutional CGPA bands
          </p>

          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.performance_distribution}
                margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.5} />
                <XAxis dataKey="range" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
                <Bar dataKey="count" name="Students" fill="#7C3AED" radius={[6, 6, 0, 0]} barSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Attendance vs CGPA Scatter & Year-wise Trends */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Attendance vs. Academic Performance Correlation
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Each point represents an individual student record
          </p>

          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 12, right: 16, left: -12, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.5} />
                <XAxis
                  type="number"
                  dataKey="attendance_percentage"
                  name="Attendance"
                  unit="%"
                  domain={[40, 100]}
                  tick={{ fontSize: 11 }}
                />
                <YAxis
                  type="number"
                  dataKey="cgpa"
                  name="CGPA"
                  domain={[0, 10]}
                  tick={{ fontSize: 11 }}
                />
                <ZAxis range={[65, 65]} />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const p = payload[0].payload;
                    return (
                      <div className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs shadow-md dark:border-slate-700 dark:bg-slate-900">
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {p.full_name}
                        </p>
                        <p className="text-slate-500">{p.department}</p>
                        <p className="mt-1 font-mono">
                          CGPA: {p.cgpa} • Att: {p.attendance_percentage}%
                        </p>
                      </div>
                    );
                  }}
                />
                <Scatter data={data.scatter_points} fill="#4F46E5" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Academic Year Cohort Analysis
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Average CGPA and attendance across academic years 1–4
          </p>

          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={data.year_wise_distribution}
                margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.5} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="left" domain={[0, 100]} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="right" orientation="right" domain={[0, 10]} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar yAxisId="left" dataKey="avg_attendance" name="Avg Attendance %" fill="#818CF8" radius={[6, 6, 0, 0]} barSize={28} />
                <Line yAxisId="right" type="monotone" dataKey="avg_cgpa" name="Avg CGPA" stroke="#4338CA" strokeWidth={2.5} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Top Performers & Attention List */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200/80 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-violet-600 dark:text-violet-400" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Top-Performing Students
              </h2>
            </div>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.top_performing_students.map((student, idx) => (
              <Link
                key={student.id}
                to={`/students/${student.id}`}
                className="flex items-center justify-between gap-3 px-5 py-3.5 transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="w-5 font-mono text-xs font-semibold text-slate-400">
                    #{idx + 1}
                  </span>
                  <Avatar
                    name={student.full_name}
                    src={student.profile_image_url}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                      {student.full_name}
                    </p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {student.department} • {student.enrollment_id}
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-right font-mono text-xs tabular-nums">
                  <p className="font-bold text-indigo-700 dark:text-indigo-300">
                    {Number(student.cgpa).toFixed(2)} CGPA
                  </p>
                  <p className="text-slate-500">
                    {Number(student.attendance_percentage).toFixed(1)}% Att.
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200/80 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Students Requiring Attention
              </h2>
            </div>
            <span className="font-mono text-xs font-semibold text-amber-600">
              {data.students_requiring_attention.length}
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.students_requiring_attention.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  title="No students require intervention"
                  description="All records currently satisfy institutional thresholds."
                />
              </div>
            ) : (
              data.students_requiring_attention.slice(0, 6).map((student) => (
                <Link
                  key={student.id}
                  to={`/students/${student.id}`}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar
                      name={student.full_name}
                      src={student.profile_image_url}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                        {student.full_name}
                      </p>
                      <div className="mt-1">
                        <IntelligenceList categories={student.categories} compact />
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0 text-right font-mono text-xs tabular-nums">
                    <p className="font-semibold text-slate-800 dark:text-slate-200">
                      {Number(student.cgpa).toFixed(2)} CGPA
                    </p>
                    <p
                      className={
                        Number(student.attendance_percentage) < 75
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-slate-500'
                      }
                    >
                      {Number(student.attendance_percentage).toFixed(1)}% Att.
                    </p>
                  </div>
                </Link>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
