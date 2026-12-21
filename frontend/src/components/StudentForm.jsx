import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Save, ArrowLeft, Info } from 'lucide-react';
import {
  ACADEMIC_YEARS,
  DEPARTMENTS,
  GENDERS,
  STUDENT_STATUSES,
} from '../utils/formatters';
import { IntelligenceList } from './IntelligenceBadge';

const INITIAL_VALUES = {
  full_name: '',
  email: '',
  phone_number: '',
  date_of_birth: '',
  gender: 'Female',
  profile_image_url: '',
  enrollment_id: '',
  department: 'Computer Science',
  course: '',
  academic_year: 1,
  semester: 1,
  admission_date: new Date().toISOString().slice(0, 10),
  cgpa: '',
  attendance_percentage: '',
  status: 'Active',
};

function FieldError({ message }) {
  if (!message) return null;
  return (
    <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
      {message}
    </p>
  );
}

export default function StudentForm({
  initialData = null,
  serverErrors = {},
  submitting = false,
  submitLabel = 'Create Student',
  onSubmit,
  cancelTo = '/students',
}) {
  const [values, setValues] = useState(() => ({
    ...INITIAL_VALUES,
    ...(initialData || {}),
  }));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setValues({
        ...INITIAL_VALUES,
        ...initialData,
        cgpa: initialData.cgpa !== undefined ? String(initialData.cgpa) : '',
        attendance_percentage:
          initialData.attendance_percentage !== undefined
            ? String(initialData.attendance_percentage)
            : '',
      });
    }
  }, [initialData]);

  const mergedErrors = useMemo(
    () => ({ ...errors, ...serverErrors }),
    [errors, serverErrors]
  );

  const liveIntelligencePreview = useMemo(() => {
    const cgpa = parseFloat(values.cgpa);
    const att = parseFloat(values.attendance_percentage);
    if (Number.isNaN(cgpa) || Number.isNaN(att)) return null;

    const cats = [];
    if (att < 75) cats.push('attendance_alert');
    if (cgpa < 5) cats.push('academic_risk');
    else if (cgpa >= 5 && cgpa <= 7) cats.push('needs_improvement');
    if (att > 90 && cgpa > 8) cats.push('excellent_performer');
    return cats;
  }, [values.cgpa, values.attendance_percentage]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => {
      const next = { ...prev, [name]: value };
      if (name === 'academic_year' && !initialData) {
        next.semester = Math.min(8, Math.max(1, Number(value) * 2 - 1));
      }
      return next;
    });
    if (errors[name]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  };

  const validateClient = () => {
    const nextErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!values.full_name.trim() || values.full_name.trim().length < 2) {
      nextErrors.full_name = 'Full name must be at least 2 characters.';
    }
    if (!values.email.trim() || !emailRegex.test(values.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    const phoneDigits = values.phone_number.replace(/\D/g, '');
    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      nextErrors.phone_number = 'Phone number must contain 7 to 15 digits.';
    }
    if (!values.date_of_birth) {
      nextErrors.date_of_birth = 'Date of birth is required.';
    } else if (new Date(values.date_of_birth) >= new Date()) {
      nextErrors.date_of_birth = 'Date of birth must be in the past.';
    }
    if (values.profile_image_url.trim()) {
      try {
        new URL(values.profile_image_url.trim());
      } catch {
        nextErrors.profile_image_url = 'Please enter a valid URL (including https://).';
      }
    }
    if (!values.enrollment_id.trim()) {
      nextErrors.enrollment_id = 'Enrollment ID is required.';
    } else if (!/^[A-Za-z0-9\-_]+$/.test(values.enrollment_id.trim())) {
      nextErrors.enrollment_id =
        'Use only letters, numbers, hyphens, and underscores.';
    }
    if (!values.department.trim()) {
      nextErrors.department = 'Department is required.';
    }
    if (!values.course.trim()) {
      nextErrors.course = 'Course name is required.';
    }
    if (!values.admission_date) {
      nextErrors.admission_date = 'Admission date is required.';
    } else if (
      values.date_of_birth &&
      values.admission_date <= values.date_of_birth
    ) {
      nextErrors.admission_date = 'Admission date must be after date of birth.';
    }

    const cgpaNum = Number(values.cgpa);
    if (values.cgpa === '' || Number.isNaN(cgpaNum) || cgpaNum < 0 || cgpaNum > 10) {
      nextErrors.cgpa = 'CGPA must be between 0.00 and 10.00.';
    }

    const attNum = Number(values.attendance_percentage);
    if (
      values.attendance_percentage === '' ||
      Number.isNaN(attNum) ||
      attNum < 0 ||
      attNum > 100
    ) {
      nextErrors.attendance_percentage = 'Attendance must be between 0 and 100%.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateClient()) return;

    onSubmit({
      ...values,
      full_name: values.full_name.trim(),
      email: values.email.trim().toLowerCase(),
      phone_number: values.phone_number.trim(),
      profile_image_url: values.profile_image_url.trim(),
      enrollment_id: values.enrollment_id.trim().toUpperCase(),
      department: values.department.trim(),
      course: values.course.trim(),
      academic_year: Number(values.academic_year),
      semester: Number(values.semester),
      cgpa: Number(values.cgpa).toFixed(2),
      attendance_percentage: Number(values.attendance_percentage).toFixed(2),
    });
  };

  const inputBase =
    'mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:ring-2 dark:bg-slate-950 dark:text-slate-100';
  const inputNormal =
    'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20 dark:border-slate-700 dark:focus:border-indigo-400';
  const inputError =
    'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20 dark:border-rose-500';

  const cls = (field) =>
    `${inputBase} ${mergedErrors[field] ? inputError : inputNormal}`;

  return (
    <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        {/* Personal Information */}
        <section className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Personal Information
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Student identity and contact details.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="full_name"
                value={values.full_name}
                onChange={handleChange}
                placeholder="e.g. Aarav Mehta"
                className={cls('full_name')}
              />
              <FieldError message={mergedErrors.full_name} />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Email Address <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                name="email"
                value={values.email}
                onChange={handleChange}
                placeholder="student@studentsphere.edu"
                className={cls('email')}
              />
              <FieldError message={mergedErrors.email} />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Phone Number <span className="text-rose-500">*</span>
              </label>
              <input
                type="tel"
                name="phone_number"
                value={values.phone_number}
                onChange={handleChange}
                placeholder="+1-555-0199"
                className={cls('phone_number')}
              />
              <FieldError message={mergedErrors.phone_number} />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Date of Birth <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                name="date_of_birth"
                value={values.date_of_birth}
                onChange={handleChange}
                className={cls('date_of_birth')}
              />
              <FieldError message={mergedErrors.date_of_birth} />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Gender <span className="text-rose-500">*</span>
              </label>
              <select
                name="gender"
                value={values.gender}
                onChange={handleChange}
                className={cls('gender')}
              >
                {GENDERS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
              <FieldError message={mergedErrors.gender} />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Profile Image URL <span className="text-slate-400">(optional)</span>
              </label>
              <input
                type="url"
                name="profile_image_url"
                value={values.profile_image_url}
                onChange={handleChange}
                placeholder="https://example.com/avatar.jpg"
                className={cls('profile_image_url')}
              />
              <FieldError message={mergedErrors.profile_image_url} />
            </div>
          </div>
        </section>

        {/* Academic Information */}
        <section className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Academic Information
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Program enrollment, department placement, and standing.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Enrollment ID <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="enrollment_id"
                value={values.enrollment_id}
                onChange={handleChange}
                placeholder="SS-2026-019"
                className={`${cls('enrollment_id')} font-mono uppercase`}
              />
              <FieldError message={mergedErrors.enrollment_id} />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Department <span className="text-rose-500">*</span>
              </label>
              <select
                name="department"
                value={values.department}
                onChange={handleChange}
                className={cls('department')}
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
              <FieldError message={mergedErrors.department} />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Course / Degree Program <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="course"
                value={values.course}
                onChange={handleChange}
                placeholder="e.g. B.Tech Computer Science & Engineering"
                className={cls('course')}
              />
              <FieldError message={mergedErrors.course} />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Academic Year <span className="text-rose-500">*</span>
              </label>
              <select
                name="academic_year"
                value={values.academic_year}
                onChange={handleChange}
                className={cls('academic_year')}
              >
                {ACADEMIC_YEARS.map((y) => (
                  <option key={y.value} value={y.value}>
                    {y.label}
                  </option>
                ))}
              </select>
              <FieldError message={mergedErrors.academic_year} />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Semester <span className="text-rose-500">*</span>
              </label>
              <select
                name="semester"
                value={values.semester}
                onChange={handleChange}
                className={cls('semester')}
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                  <option key={sem} value={sem}>
                    Semester {sem}
                  </option>
                ))}
              </select>
              <FieldError message={mergedErrors.semester} />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Admission Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                name="admission_date"
                value={values.admission_date}
                onChange={handleChange}
                className={cls('admission_date')}
              />
              <FieldError message={mergedErrors.admission_date} />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Student Status <span className="text-rose-500">*</span>
              </label>
              <select
                name="status"
                value={values.status}
                onChange={handleChange}
                className={cls('status')}
              >
                {STUDENT_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
              <FieldError message={mergedErrors.status} />
            </div>
          </div>
        </section>

        {/* Performance Information */}
        <section className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Performance Information
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Academic GPA and attendance metrics evaluated by the Intelligence Engine.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                CGPA (0.00 – 10.00) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="10"
                name="cgpa"
                value={values.cgpa}
                onChange={handleChange}
                placeholder="8.50"
                className={`${cls('cgpa')} font-mono`}
              />
              <FieldError message={mergedErrors.cgpa} />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Attendance Percentage (0 – 100%) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="100"
                name="attendance_percentage"
                value={values.attendance_percentage}
                onChange={handleChange}
                placeholder="91.5"
                className={`${cls('attendance_percentage')} font-mono`}
              />
              <FieldError message={mergedErrors.attendance_percentage} />
            </div>
          </div>
        </section>
      </div>

      {/* Sidebar Summary & Actions */}
      <div className="space-y-6">
        <div className="sticky top-24 space-y-5">
          <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Intelligence Engine Preview
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Live rule evaluation based on CGPA and attendance inputs.
            </p>

            <div className="mt-4 rounded-lg border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/50">
              {liveIntelligencePreview ? (
                <IntelligenceList categories={liveIntelligencePreview} />
              ) : (
                <p className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <Info className="h-3.5 w-3.5 text-indigo-500" />
                  Enter CGPA and Attendance % to preview automated flags.
                </p>
              )}
            </div>

            <ul className="mt-4 space-y-2 text-[11px] text-slate-500 dark:text-slate-400">
              <li>• Attendance &lt; 75% → Attendance Alert</li>
              <li>• CGPA &lt; 5.0 → Academic Risk</li>
              <li>• CGPA 5.0–7.0 → Needs Improvement</li>
              <li>• Attendance &gt; 90% &amp; CGPA &gt; 8.0 → Excellent Performer</li>
            </ul>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col gap-2.5">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-indigo-600 dark:hover:bg-indigo-500"
              >
                <Save className="h-4 w-4" />
                {submitting ? 'Saving Record...' : submitLabel}
              </button>

              <Link
                to={cancelTo}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <ArrowLeft className="h-4 w-4" />
                Cancel
              </Link>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
