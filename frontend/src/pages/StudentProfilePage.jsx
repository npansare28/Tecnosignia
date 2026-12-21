import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Mail,
  Phone,
  Calendar,
  Building2,
  BookOpen,
  Award,
  UserCheck,
  ShieldAlert,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { studentApi, extractApiError } from '../services/api';
import { useApp } from '../context/AppContext';
import Avatar from '../components/Avatar';
import StatusBadge from '../components/StatusBadge';
import { IntelligenceList } from '../components/IntelligenceBadge';
import ConfirmDialog from '../components/ConfirmDialog';
import { DashboardSkeleton } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';
import { formatDate, formatYearLabel } from '../utils/formatters';

export default function StudentProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useApp();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await studentApi.getById(id);
      setStudent(data);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load student profile.').message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleDelete = async () => {
    if (!student) return;
    setDeleting(true);
    try {
      await studentApi.remove(student.id);
      addToast({
        type: 'success',
        title: 'Student deleted',
        description: `${student.full_name} (${student.enrollment_id}) has been removed.`,
      });
      navigate('/students');
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Delete failed',
        description: extractApiError(err).message,
      });
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <DashboardSkeleton />;

  if (error || !student) {
    return (
      <EmptyState
        title="Student profile unavailable"
        description={error || 'The requested student does not exist.'}
        action={
          <Link
            to="/students"
            className="rounded-lg bg-indigo-700 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-800"
          >
            Back to Directory
          </Link>
        }
      />
    );
  }

  const cgpaVal = Number(student.cgpa);
  const attVal = Number(student.attendance_percentage);
  const benchmarks = student.benchmarks || {};

  const comparisonData = [
    {
      metric: 'CGPA (Scale 0-10)',
      Student: cgpaVal,
      DepartmentAvg: benchmarks.department_avg_cgpa ?? cgpaVal,
      InstitutionAvg: benchmarks.institution_avg_cgpa ?? cgpaVal,
    },
  ];

  const attendanceComparison = [
    {
      metric: 'Attendance (%)',
      Student: attVal,
      DepartmentAvg: benchmarks.department_avg_attendance ?? attVal,
      InstitutionAvg: benchmarks.institution_avg_attendance ?? attVal,
    },
  ];

  const signals = student.intelligence?.signals || [];

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/students"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-indigo-700 dark:text-slate-400 dark:hover:text-indigo-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Student Directory
        </Link>

        <div className="flex items-center gap-2.5">
          <Link
            to={`/students/${student.id}/edit`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit Profile
          </Link>
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-900/70 dark:bg-rose-950/60 dark:text-rose-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </button>
        </div>
      </div>

      {/* Hero Profile Header */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-start gap-4 sm:items-center">
            <Avatar
              name={student.full_name}
              src={student.profile_image_url}
              size="xl"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {student.full_name}
                </h1>
                <StatusBadge status={student.status} />
              </div>
              <p className="mt-1 font-mono text-xs font-medium text-indigo-600 dark:text-indigo-400">
                {student.enrollment_id}
              </p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {student.course} • {student.department}
              </p>
              <div className="mt-3">
                <IntelligenceList categories={student.intelligence?.categories} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/60">
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                CGPA
              </p>
              <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums dark:text-white">
                {cgpaVal.toFixed(2)}
                <span className="text-xs font-normal text-slate-400"> / 10</span>
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/60">
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                Attendance
              </p>
              <p
                className={`mt-1 font-mono text-xl font-bold tabular-nums ${
                  attVal < 75
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-slate-900 dark:text-white'
                }`}
              >
                {attVal.toFixed(1)}%
              </p>
            </div>
            <div className="col-span-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 sm:col-span-1 dark:border-slate-800 dark:bg-slate-950/60">
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                Dept. Rank
              </p>
              <p className="mt-1 font-mono text-xl font-bold text-indigo-700 tabular-nums dark:text-indigo-300">
                #{benchmarks.department_cgpa_rank || 1}
                <span className="text-xs font-normal text-slate-400">
                  {' '}
                  / {benchmarks.department_student_count || 1}
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Details & Intelligence Signals */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Information Card */}
        <section className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Student Information
          </h2>
          <dl className="mt-4 space-y-3.5 text-sm">
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <div>
                <dt className="text-xs text-slate-400">Email</dt>
                <dd className="font-medium text-slate-800 dark:text-slate-200">
                  {student.email}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <div>
                <dt className="text-xs text-slate-400">Phone</dt>
                <dd className="font-medium text-slate-800 dark:text-slate-200">
                  {student.phone_number}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <div>
                <dt className="text-xs text-slate-400">Date of Birth &amp; Gender</dt>
                <dd className="font-medium text-slate-800 dark:text-slate-200">
                  {formatDate(student.date_of_birth)} • {student.gender}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <div>
                <dt className="text-xs text-slate-400">Department</dt>
                <dd className="font-medium text-slate-800 dark:text-slate-200">
                  {student.department}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <div>
                <dt className="text-xs text-slate-400">Academic Standing</dt>
                <dd className="font-medium text-slate-800 dark:text-slate-200">
                  {formatYearLabel(student.academic_year)} • Semester {student.semester}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <div>
                <dt className="text-xs text-slate-400">Admission Date</dt>
                <dd className="font-medium text-slate-800 dark:text-slate-200">
                  {formatDate(student.admission_date)}
                </dd>
              </div>
            </div>
          </dl>
        </section>

        {/* Visual Academic & Attendance Analytics */}
        <section className="space-y-6 lg:col-span-2">
          <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Academic &amp; Attendance Benchmarking
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Live comparison against {student.department} and institutional averages.
            </p>

            {/* Progress Bars */}
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/50">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-slate-600 dark:text-slate-300">
                    Academic Progress (CGPA)
                  </span>
                  <span className="font-mono font-semibold text-indigo-700 dark:text-indigo-300">
                    {((cgpaVal / 10) * 100).toFixed(0)}%
                  </span>
                </div>
                <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all"
                    style={{ width: `${Math.min(100, (cgpaVal / 10) * 100)}%` }}
                  />
                </div>
                <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                  Dept avg: {benchmarks.department_avg_cgpa ?? '—'} • Inst avg:{' '}
                  {benchmarks.institution_avg_cgpa ?? '—'}
                </p>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/50">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-slate-600 dark:text-slate-300">
                    Attendance Compliance
                  </span>
                  <span
                    className={`font-mono font-semibold ${
                      attVal < 75
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {attVal.toFixed(1)}%
                  </span>
                </div>
                <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all ${
                      attVal < 75
                        ? 'bg-rose-500'
                        : attVal >= 90
                        ? 'bg-emerald-500'
                        : 'bg-violet-600'
                    }`}
                    style={{ width: `${Math.min(100, attVal)}%` }}
                  />
                </div>
                <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                  Required: 75.0% • Dept avg: {benchmarks.department_avg_attendance ?? '—'}%
                </p>
              </div>
            </div>

            {/* Recharts Benchmark Charts */}
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={comparisonData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.5} />
                    <XAxis dataKey="metric" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 10]} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Bar dataKey="Student" fill="#4F46E5" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="DepartmentAvg" name="Dept Avg" fill="#7C3AED" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="InstitutionAvg" name="Inst Avg" fill="#94A3B8" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={attendanceComparison} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.5} />
                    <XAxis dataKey="metric" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Bar dataKey="Student" fill={attVal < 75 ? '#F43F5E' : '#4F46E5'} radius={[6, 6, 0, 0]} />
                    <Bar dataKey="DepartmentAvg" name="Dept Avg" fill="#7C3AED" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="InstitutionAvg" name="Inst Avg" fill="#94A3B8" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Student Intelligence Assessment */}
          <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Student Intelligence Assessment
              </h2>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                Standing: {student.intelligence?.attention_level || 'On Track'}
              </span>
            </div>

            {signals.length === 0 ? (
              <div className="mt-4 flex items-center gap-3 rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30">
                <Award className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <div>
                  <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                    Steady Academic Standing
                  </p>
                  <p className="text-xs text-emerald-700 dark:text-emerald-400">
                    No warning rules triggered. Attendance is compliant and CGPA is above 7.00.
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {signals.map((sig) => (
                  <div
                    key={sig.code}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/50"
                  >
                    <div className="flex items-center gap-2">
                      <ShieldAlert className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                      <p className="text-xs font-semibold text-slate-900 dark:text-white">
                        {sig.label}
                      </p>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
                      {sig.message}
                    </p>
                    <p className="mt-1.5 text-[11px] font-medium text-indigo-700 dark:text-indigo-300">
                      Recommended action: {sig.recommendation}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete student record?"
        description={`Are you sure you want to permanently remove ${student.full_name} (${student.enrollment_id})?`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
}
