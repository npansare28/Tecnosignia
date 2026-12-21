import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  UserCheck,
  CalendarCheck,
  GraduationCap,
  UserPlus,
  ArrowRight,
  BarChart3,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { studentApi, extractApiError } from '../services/api';
import { useApp } from '../context/AppContext';
import StatCard from '../components/StatCard';
import Avatar from '../components/Avatar';
import StatusBadge from '../components/StatusBadge';
import { IntelligenceList } from '../components/IntelligenceBadge';
import StudentInsightsPanel from '../components/StudentInsightsPanel';
import { DashboardSkeleton } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';
import { formatDate, getGreeting } from '../utils/formatters';

const ATTENDANCE_COLORS = ['#4F46E5', '#7C3AED', '#F43F5E'];

export default function DashboardPage() {
  const { settings } = useApp();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await studentApi.getDashboard();
      setData(result);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load dashboard metrics.').message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  return (
    <div className="space-y-6">
      {/* Welcome Banner + Quick Actions */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card lg:flex-row lg:items-center dark:border-slate-800 dark:bg-slate-900">
        <div>
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
            {settings.academicTerm} • Live Institutional Overview
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {getGreeting(settings.adminName)}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Here&apos;s what&apos;s happening across your institution today.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/students/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-700 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-800 dark:bg-indigo-600 dark:hover:bg-indigo-500"
          >
            <UserPlus className="h-3.5 w-3.5" />
            Add Student
          </Link>
          <Link
            to="/students"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Users className="h-3.5 w-3.5" />
            Student Directory
          </Link>
          <Link
            to="/attendance"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <CalendarCheck className="h-3.5 w-3.5" />
            Attendance
          </Link>
          <Link
            to="/analytics"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Analytics
          </Link>
        </div>
      </div>

      {loading ? (
        <DashboardSkeleton />
      ) : error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-6 text-center dark:border-rose-900 dark:bg-rose-950/30">
          <AlertCircle className="mx-auto h-8 w-8 text-rose-600 dark:text-rose-400" />
          <p className="mt-2 text-sm font-semibold text-rose-900 dark:text-rose-200">
            {error}
          </p>
          <button
            type="button"
            onClick={fetchDashboard}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      ) : data ? (
        <>
          {/* KPI Stats Row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Students"
              value={data.stats.total_students}
              subtitle={`${data.department_distribution.length} active departments`}
              icon={Users}
              accent="indigo"
            />
            <StatCard
              title="Active Students"
              value={data.stats.active_students}
              subtitle={`${data.stats.probation_students} probation • ${data.stats.graduated_students} graduated`}
              icon={UserCheck}
              accent="emerald"
            />
            <StatCard
              title="Average Attendance"
              value={`${data.stats.average_attendance}%`}
              subtitle={`${data.attendance_overview.compliance_rate}% meeting >=75% goal`}
              icon={CalendarCheck}
              accent="violet"
            />
            <StatCard
              title="Average Academic Perf."
              value={`${data.stats.average_cgpa.toFixed(2)}`}
              subtitle={`${data.stats.excellent_performers_count} excellent performers`}
              icon={GraduationCap}
              accent="indigo"
            />
          </div>

          {/* Primary Charts Row */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Enrollment Growth */}
            <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card lg:col-span-2 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Student Enrollment Growth
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Cumulative student headcount by admission month
                  </p>
                </div>
                <span className="font-mono text-xs font-medium text-indigo-600 dark:text-indigo-400">
                  {data.stats.total_students} total
                </span>
              </div>

              <div className="mt-4 h-64 w-full">
                {data.enrollment_growth.length === 0 ? (
                  <EmptyState
                    title="No enrollment history yet"
                    description="Add students with admission dates to populate enrollment trends."
                  />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={data.enrollment_growth}
                      margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="enrollGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.28} />
                          <stop offset="95%" stopColor="#4F46E5" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#E2E8F0"
                        opacity={0.6}
                      />
                      <XAxis
                        dataKey="label"
                        tick={{ fontSize: 11, fill: '#64748B' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fontSize: 11, fill: '#64748B' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '10px',
                          border: '1px solid #E2E8F0',
                          fontSize: '12px',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="total_students"
                        name="Total Enrolled"
                        stroke="#4338CA"
                        strokeWidth={2.2}
                        fill="url(#enrollGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Attendance Overview */}
            <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Attendance Overview
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Distribution across compliance bands
                  </p>
                </div>
                <Link
                  to="/attendance"
                  className="text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                >
                  Details
                </Link>
              </div>

              <div className="mt-2 h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.attendance_overview.brackets}
                      dataKey="count"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={74}
                      paddingAngle={3}
                    >
                      {data.attendance_overview.brackets.map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill={ATTENDANCE_COLORS[idx % ATTENDANCE_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: '10px',
                        border: '1px solid #E2E8F0',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                {data.attendance_overview.brackets.map((b, idx) => (
                  <div
                    key={b.name}
                    className="flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{
                          backgroundColor:
                            ATTENDANCE_COLORS[idx % ATTENDANCE_COLORS.length],
                        }}
                      />
                      <span className="text-slate-600 dark:text-slate-300">
                        {b.name}
                      </span>
                    </div>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums dark:text-white">
                      {b.count} ({b.percentage}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Secondary Charts Row: Department Distribution + Academic Performance */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Department-wise Distribution */}
            <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Department-wise Student Distribution
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Headcount across academic departments
                  </p>
                </div>
              </div>

              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={data.department_distribution}
                    layout="vertical"
                    margin={{ top: 4, right: 16, left: 20, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      horizontal={false}
                      stroke="#E2E8F0"
                      opacity={0.6}
                    />
                    <XAxis
                      type="number"
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: '#64748B' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="department"
                      width={130}
                      tick={{ fontSize: 11, fill: '#475569' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '10px',
                        border: '1px solid #E2E8F0',
                        fontSize: '12px',
                      }}
                    />
                    <Bar
                      dataKey="count"
                      name="Students"
                      fill="#4F46E5"
                      radius={[0, 6, 6, 0]}
                      barSize={18}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Academic Performance Distribution */}
            <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Academic Performance Distribution
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Students grouped by CGPA tier
                  </p>
                </div>
                <Link
                  to="/analytics"
                  className="text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                >
                  Full analytics
                </Link>
              </div>

              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={data.performance_distribution}
                    margin={{ top: 8, right: 12, left: -18, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#E2E8F0"
                      opacity={0.6}
                    />
                    <XAxis
                      dataKey="range"
                      tick={{ fontSize: 11, fill: '#64748B' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: '#64748B' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '10px',
                        border: '1px solid #E2E8F0',
                        fontSize: '12px',
                      }}
                    />
                    <Bar
                      dataKey="count"
                      name="Students"
                      fill="#7C3AED"
                      radius={[6, 6, 0, 0]}
                      barSize={34}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Student Intelligence Engine Insights */}
          {settings.showIntelligenceOnDashboard && (
            <StudentInsightsPanel insights={data.student_insights} />
          )}

          {/* Recently Added & Students Requiring Attention */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Recently Added Students */}
            <section className="rounded-xl border border-slate-200/80 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Recently Added Students
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Latest enrollments registered in the platform
                  </p>
                </div>
                <Link
                  to="/students"
                  className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                >
                  View all
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {data.recently_added_students.length === 0 ? (
                  <div className="p-5">
                    <EmptyState
                      title="No students registered"
                      description="Add your first student to begin tracking."
                    />
                  </div>
                ) : (
                  data.recently_added_students.map((student) => (
                    <Link
                      key={student.id}
                      to={`/students/${student.id}`}
                      className="flex items-center justify-between gap-3 px-5 py-3.5 transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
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
                          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                            {student.department} • Admitted{' '}
                            {formatDate(student.admission_date)}
                          </p>
                        </div>
                      </div>
                      <StatusBadge status={student.status} />
                    </Link>
                  ))
                )}
              </div>
            </section>

            {/* Students Requiring Attention */}
            <section className="rounded-xl border border-slate-200/80 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Students Requiring Attention
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Prioritized by attendance (&lt;75%) and CGPA (&le;7.0)
                  </p>
                </div>
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-mono text-xs font-semibold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                  {data.stats.attention_required_count}
                </span>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {data.students_requiring_attention.length === 0 ? (
                  <div className="p-5">
                    <EmptyState
                      title="All students on track"
                      description="No students currently trigger attention or risk rules."
                    />
                  </div>
                ) : (
                  data.students_requiring_attention.map((student) => (
                    <Link
                      key={student.id}
                      to={`/students/${student.id}`}
                      className="flex items-center justify-between gap-3 px-5 py-3.5 transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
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
                            <IntelligenceList
                              categories={student.categories}
                              compact
                            />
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
                              : 'text-slate-500 dark:text-slate-400'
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
        </>
      ) : null}
    </div>
  );
}
