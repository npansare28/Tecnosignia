import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  UserPlus,
  Eye,
  Pencil,
  Trash2,
  LayoutGrid,
  List,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Users,
} from 'lucide-react';
import { studentApi, extractApiError } from '../services/api';
import { useDebounce } from '../hooks/useDebounce';
import { useApp } from '../context/AppContext';
import {
  ACADEMIC_YEARS,
  DEPARTMENTS,
  STUDENT_STATUSES,
  formatDate,
  formatYearLabel,
} from '../utils/formatters';
import Avatar from '../components/Avatar';
import StatusBadge from '../components/StatusBadge';
import { IntelligenceList } from '../components/IntelligenceBadge';
import { TableSkeleton } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';
import ConfirmDialog from '../components/ConfirmDialog';

export default function StudentDirectoryPage() {
  const { settings, addToast } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const debouncedSearch = useDebounce(searchInput, 280);

  const [department, setDepartment] = useState(searchParams.get('department') || 'all');
  const [academicYear, setAcademicYear] = useState(
    searchParams.get('academic_year') || 'all'
  );
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'all');
  const [ordering, setOrdering] = useState(
    searchParams.get('ordering') || '-created_at'
  );
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [viewMode, setViewMode] = useState('table');

  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState({
    count: 0,
    total_pages: 1,
    current_page: 1,
  });
  const [availableDepts, setAvailableDepts] = useState(DEPARTMENTS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const urlSearch = searchParams.get('search') || '';
    if (urlSearch && urlSearch !== searchInput) {
      setSearchInput(urlSearch);
    }
  }, [searchParams]);

  useEffect(() => {
    studentApi
      .getFilters()
      .then((res) => {
        if (res.departments && res.departments.length > 0) {
          setAvailableDepts(Array.from(new Set([...DEPARTMENTS, ...res.departments])));
        }
      })
      .catch(() => {});
  }, []);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await studentApi.list({
        search: debouncedSearch,
        department,
        academic_year: academicYear,
        status: statusFilter,
        ordering,
        page,
        page_size: settings.defaultPageSize,
      });
      setStudents(data.results || []);
      setPagination({
        count: data.count || 0,
        total_pages: data.total_pages || 1,
        current_page: data.current_page || 1,
      });
    } catch (err) {
      setError(extractApiError(err, 'Failed to fetch student directory.').message);
    } finally {
      setLoading(false);
    }
  }, [
    debouncedSearch,
    department,
    academicYear,
    statusFilter,
    ordering,
    page,
    settings.defaultPageSize,
  ]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const handleResetFilters = () => {
    setSearchInput('');
    setDepartment('all');
    setAcademicYear('all');
    setStatusFilter('all');
    setOrdering('-created_at');
    setPage(1);
    setSearchParams({});
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await studentApi.remove(deleteTarget.id);
      addToast({
        type: 'success',
        title: 'Student deleted',
        description: `${deleteTarget.full_name} (${deleteTarget.enrollment_id}) was removed.`,
      });
      setDeleteTarget(null);
      if (students.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        fetchStudents();
      }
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

  const rowPad = settings.compactRows ? 'py-2.5' : 'py-3.5';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Student Directory
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage enrolled students, academic records, and real-time intelligence flags.
          </p>
        </div>

        <Link
          to="/students/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-800 dark:bg-indigo-600 dark:hover:bg-indigo-500"
        >
          <UserPlus className="h-4 w-4" />
          Add Student
        </Link>
      </div>

      {/* Filters Toolbar */}
      <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-6">
          {/* Search */}
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setPage(1);
              }}
              placeholder="Search by name, enrollment ID, or email..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          {/* Department */}
          <select
            aria-label="Filter by department"
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
          >
            <option value="all">All Departments</option>
            {availableDepts.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>

          {/* Academic Year */}
          <select
            aria-label="Filter by academic year"
            value={academicYear}
            onChange={(e) => {
              setAcademicYear(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
          >
            <option value="all">All Years</option>
            {ACADEMIC_YEARS.map((y) => (
              <option key={y.value} value={y.value}>
                {y.label}
              </option>
            ))}
          </select>

          {/* Status */}
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
          >
            <option value="all">All Statuses</option>
            {STUDENT_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          {/* Sort */}
          <select
            aria-label="Sort students"
            value={ordering}
            onChange={(e) => {
              setOrdering(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
          >
            <option value="-created_at">Recently Added</option>
            <option value="full_name">Name (A → Z)</option>
            <option value="-full_name">Name (Z → A)</option>
            <option value="-admission_date">Enrollment Date (Newest)</option>
            <option value="admission_date">Enrollment Date (Oldest)</option>
            <option value="-cgpa">CGPA (Highest)</option>
            <option value="-attendance_percentage">Attendance (Highest)</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Showing{' '}
              <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                {students.length}
              </span>{' '}
              of{' '}
              <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                {pagination.count}
              </span>{' '}
              students
            </span>
            {(searchInput ||
              department !== 'all' ||
              academicYear !== 'all' ||
              statusFilter !== 'all') && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
              >
                <RotateCcw className="h-3 w-3" />
                Reset filters
              </button>
            )}
          </div>

          <div className="inline-flex rounded-lg border border-slate-200 p-0.5 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                viewMode === 'table'
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
              }`}
              aria-label="Table view"
            >
              <List className="h-3.5 w-3.5" />
              Table
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                viewMode === 'cards'
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
              }`}
              aria-label="Card view"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Cards
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <TableSkeleton rows={6} />
      ) : error ? (
        <EmptyState
          icon={Users}
          title="Could not load student directory"
          description={error}
          action={
            <button
              type="button"
              onClick={fetchStudents}
              className="rounded-lg bg-indigo-700 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-800"
            >
              Retry
            </button>
          }
        />
      ) : students.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching students found"
          description="Try clearing your search or filters, or register a new student."
          action={
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleResetFilters}
                className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Clear Filters
              </button>
              <Link
                to="/students/new"
                className="rounded-lg bg-indigo-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-800"
              >
                Add Student
              </Link>
            </div>
          }
        />
      ) : viewMode === 'table' ? (
        <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                  <th className="px-5 py-3">Student</th>
                  <th className="px-4 py-3">Enrollment ID</th>
                  <th className="px-4 py-3">Department &amp; Year</th>
                  <th className="px-4 py-3">CGPA</th>
                  <th className="px-4 py-3">Attendance</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Intelligence</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {students.map((student) => (
                  <tr
                    key={student.id}
                    className="transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <td className={`px-5 ${rowPad}`}>
                      <Link
                        to={`/students/${student.id}`}
                        className="flex items-center gap-3 group"
                      >
                        <Avatar
                          name={student.full_name}
                          src={student.profile_image_url}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-slate-900 group-hover:text-indigo-700 dark:text-white dark:group-hover:text-indigo-300">
                            {student.full_name}
                          </p>
                          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                            {student.email}
                          </p>
                        </div>
                      </Link>
                    </td>
                    <td className={`px-4 ${rowPad} font-mono text-xs text-slate-700 dark:text-slate-300`}>
                      {student.enrollment_id}
                    </td>
                    <td className={`px-4 ${rowPad}`}>
                      <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                        {student.department}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {formatYearLabel(student.academic_year)} • Admitted{' '}
                        {formatDate(student.admission_date)}
                      </p>
                    </td>
                    <td className={`px-4 ${rowPad} font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-white`}>
                      {Number(student.cgpa).toFixed(2)}
                    </td>
                    <td className={`px-4 ${rowPad}`}>
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                          <div
                            className={`h-full rounded-full ${
                              Number(student.attendance_percentage) < 75
                                ? 'bg-rose-500'
                                : Number(student.attendance_percentage) >= 90
                                ? 'bg-emerald-500'
                                : 'bg-indigo-600'
                            }`}
                            style={{
                              width: `${Math.min(
                                100,
                                Number(student.attendance_percentage)
                              )}%`,
                            }}
                          />
                        </div>
                        <span
                          className={`font-mono text-xs tabular-nums ${
                            Number(student.attendance_percentage) < 75
                              ? 'font-semibold text-rose-600 dark:text-rose-400'
                              : 'text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {Number(student.attendance_percentage).toFixed(1)}%
                        </span>
                      </div>
                    </td>
                    <td className={`px-4 ${rowPad}`}>
                      <StatusBadge status={student.status} />
                    </td>
                    <td className={`px-4 ${rowPad}`}>
                      <IntelligenceList
                        categories={student.intelligence?.categories}
                        compact
                      />
                    </td>
                    <td className={`px-5 ${rowPad} text-right`}>
                      <div className="inline-flex items-center gap-1">
                        <Link
                          to={`/students/${student.id}`}
                          title="View student profile"
                          className="rounded-lg p-1.5 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-700 dark:text-slate-400 dark:hover:bg-indigo-950/60 dark:hover:text-indigo-300"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        <Link
                          to={`/students/${student.id}/edit`}
                          title="Edit student"
                          className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(student)}
                          title="Delete student"
                          className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {students.map((student) => (
            <div
              key={student.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-5 shadow-card transition hover:border-indigo-200 hover:shadow-card-hover dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-800"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <Link
                    to={`/students/${student.id}`}
                    className="flex min-w-0 items-center gap-3"
                  >
                    <Avatar
                      name={student.full_name}
                      src={student.profile_image_url}
                      size="md"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900 hover:text-indigo-700 dark:text-white">
                        {student.full_name}
                      </p>
                      <p className="font-mono text-xs text-slate-500">
                        {student.enrollment_id}
                      </p>
                    </div>
                  </Link>
                  <StatusBadge status={student.status} />
                </div>

                <div className="mt-4 space-y-1 text-xs text-slate-600 dark:text-slate-400">
                  <p className="font-medium text-slate-800 dark:text-slate-200">
                    {student.department}
                  </p>
                  <p className="truncate">{student.course}</p>
                  <p>
                    {formatYearLabel(student.academic_year)} • Sem {student.semester}
                  </p>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-3 dark:bg-slate-950/60">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-slate-400">
                      CGPA
                    </p>
                    <p className="font-mono text-sm font-semibold text-slate-900 dark:text-white">
                      {Number(student.cgpa).toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-slate-400">
                      Attendance
                    </p>
                    <p
                      className={`font-mono text-sm font-semibold ${
                        Number(student.attendance_percentage) < 75
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {Number(student.attendance_percentage).toFixed(1)}%
                    </p>
                  </div>
                </div>

                <div className="mt-3">
                  <IntelligenceList categories={student.intelligence?.categories} compact />
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                <Link
                  to={`/students/${student.id}`}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                >
                  View Profile →
                </Link>
                <div className="flex items-center gap-1">
                  <Link
                    to={`/students/${student.id}/edit`}
                    className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                    title="Edit student"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(student)}
                    className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50"
                    title="Delete student"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.total_pages > 1 && (
        <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-5 py-3 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Page{' '}
            <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
              {pagination.current_page}
            </span>{' '}
            of{' '}
            <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
              {pagination.total_pages}
            </span>
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Previous
            </button>
            <button
              type="button"
              disabled={page >= pagination.total_pages}
              onClick={() => setPage((p) => Math.min(pagination.total_pages, p + 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete student record?"
        description={
          deleteTarget
            ? `Are you sure you want to permanently delete ${deleteTarget.full_name} (${deleteTarget.enrollment_id})? This will immediately update dashboard analytics and insights.`
            : ''
        }
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
