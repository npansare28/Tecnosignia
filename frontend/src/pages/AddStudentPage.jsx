import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { studentApi, extractApiError } from '../services/api';
import { useApp } from '../context/AppContext';
import StudentForm from '../components/StudentForm';

export default function AddStudentPage() {
  const navigate = useNavigate();
  const { addToast } = useApp();
  const [submitting, setSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState({});

  const handleCreate = async (payload) => {
    setSubmitting(true);
    setServerErrors({});
    try {
      const created = await studentApi.create(payload);
      addToast({
        type: 'success',
        title: 'Student registered',
        description: `${created.full_name} (${created.enrollment_id}) was added to StudentSphere.`,
      });
      navigate(`/students/${created.id}`);
    } catch (err) {
      const parsed = extractApiError(err, 'Could not create student.');
      setServerErrors(parsed.fieldErrors || {});
      addToast({
        type: 'error',
        title: 'Registration failed',
        description: parsed.message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Add Student
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Register a new student record with full academic and performance tracking.
        </p>
      </div>

      <StudentForm
        serverErrors={serverErrors}
        submitting={submitting}
        submitLabel="Register Student"
        onSubmit={handleCreate}
        cancelTo="/students"
      />
    </div>
  );
}
