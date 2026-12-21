import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  Search,
  ArrowUpRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { studentApi, extractApiError } from '../services/api';
import { useDebounce } from '../hooks/useDebounce';
import { DEPARTMENTS } from '../utils/formatters';
import StatCard from '../components/StatCard';
import Avatar from '../components/Avatar';
import { DashboardSkeleton } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';

export default function AttendancePage() {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 250);
  const [department, setDepartment] = useState('all');
  const [bracket, setBracket] = useState('all');

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAttendance = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await studentApi.getAttendance({
        search: debouncedSearch,
        department,
        bracket,
      });
      setData(res);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load attendance data.').message);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, department, bracket]);

  useEffect(() => {
    fetchAttendance();
  }, [fetchAttendance]);

  if (loading && !data) return <DashboardSkeleton />;

  if (error) {
    return (
      <EmptyState
        icon={CalendarCheck}
        title="Unable to load attendance overview"
        description={error}
        action={
          <button
            type="button"
            onClick={fetchAttendance}
            className="rounded-lg bg-indigo-700 px-4 py-2 text-xs font-semibold text-white"
          >
            Retry
          </button>
        }
      />
    );
  }

  const summary = data?.summary || {};
  const below75 = data?.students_below_75 || [];
  const students = data?.students || [];
  const deptStats = data?.department_attendance || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Attendance Management
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Monitor institutional attendance compliance and identify students below the 75% threshold.
        </p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Average Attendance"
          value={`${summary.average_attendance ?? 0}%`}
          subtitle={`Across ${summary.total_students ?? 0} students`}
          icon={CalendarCheck}
          accent="indigo"
        />
        <StatCard
          title="Compliance Rate (>=75%)"
          value={`${summary.compliance_rate ?? 0}%`}
          subtitle={`${(summary.optimal_count ?? 0) + (summary.satisfactory_count ?? 0)} students compliant`}
          icon={ShieldCheck}
          accent="emerald"
        />
        <StatCard
          title="Optimal (>=90%)"
          value={summary.optimal_count ?? 0}
          subtitle="High consistency cohort"
          icon={CheckCircle2}
          accent="violet"
        />
        <StatCard
          title="Below 75% Alert"
          value={summary.below_75_count ?? 0}
          subtitle="Requires attendance intervention"
          icon={AlertTriangle}
          accent="rose"
        />
      </div>

      {/* Below 75% Alert Section + Department Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-rose-200/80 bg-white p-5 shadow-card dark:border-rose-900/50 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Students Below 75% Threshold
              </h2>
            </div>
            <span className="rounded-full bg-rose-50 px-2.5 py-0.5 font-mono text-xs font-semibold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
              {below75.length} flagged
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {below75.length === 0 ? (
              <EmptyState
                icon={CheckCircle2}
                title="Zero attendance warnings"
                description="Every student currently meets the 75% minimum attendance requirement."
              />
            ) : (
              below75.map((student) => (
                <Link
                  key={student.id}
                  to={`/students/${student.id}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-rose-100 bg-rose-50/40 p-3.5 transition hover:border-rose-300 dark:border-rose-900/40 dark:bg-rose-950/20"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar
                      name={student.full_name}
                      src={student.profile_image_url}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {student.full_name}
                      </p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {student.enrollment_id} • {student.department}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="font-mono text-sm font-bold text-rose-600 tabular-nums dark:text-rose-400">
                      {Number(student.attendance_percentage).toFixed(1)}%
                    </p>
                    <p className="font-mono text-[11px] text-rose-500">
                      -{student.deficit}% below goal
                    </p>
                  </div>
                </Link>
              ))
            )}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Department Attendance Average
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Average attendance percentage per department
          </p>

          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={deptStats}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} opacity={0.5} />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="department"
                  width={130}
                  tick={{ fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
                <Bar
                  dataKey="avg_attendance"
                  name="Avg Attendance %"
                  fill="#4F46E5"
                  radius={[0, 6, 6, 0]}
                  barSize={18}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Filterable Student Attendance Table */}
      <section className="rounded-xl border border-slate-200/80 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Student Attendance Roster
          </h2>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search student..."
                className="rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="all">All Departments</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <select
              value={bracket}
              onChange={(e) => setBracket(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="all">All Brackets</option>
              <option value="below_75">Below 75% (At Risk)</option>
              <option value="satisfactory">75% – 89.9% (Satisfactory)</option>
              <option value="optimal">&gt;= 90% (Optimal)</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950/60">
                <th className="px-5 py-3">Student</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Attendance Progress</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {students.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-xs text-slate-500">
                    No student attendance records match the current filter.
                  </td>
                </tr>
              ) : (
                students.map((student) => {
                  const pct = Number(student.attendance_percentage);
                  return (
                    <tr
                      key={student.id}
                      className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar
                            name={student.full_name}
                            src={student.profile_image_url}
                            size="sm"
                          />
                          <div>
                            <p className="font-medium text-slate-900 dark:text-white">
                              {student.full_name}
                            </p>
                            <p className="font-mono text-[11px] text-slate-400">
                              {student.enrollment_id}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                        {student.department}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="h-2 w-36 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                            <div
                              className={`h-full rounded-full ${
                                pct < 75
                                  ? 'bg-rose-500'
                                  : pct >= 90
                                  ? 'bg-emerald-500'
                                  : 'bg-indigo-600'
                              }`}
                              style={{ width: `${Math.min(100, pct)}%` }}
                            />
                          </div>
                          <span
                            className={`font-mono text-xs font-semibold tabular-nums ${
                              pct < 75
                                ? 'text-rose-600 dark:text-rose-400'
                                : 'text-slate-800 dark:text-slate-200'
                            }`}
                          >
                            {pct.toFixed(1)}%
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            pct < 75
                              ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                              : pct >= 90
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                          }`}
                        >
                          {student.attendance_status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Link
                          to={`/students/${student.id}`}
                          className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                        >
                          Inspect
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
