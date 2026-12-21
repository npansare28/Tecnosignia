import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { studentApi, extractApiError } from '../services/api';
import { useApp } from '../context/AppContext';
import StudentForm from '../components/StudentForm';
import { DashboardSkeleton } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';

export default function EditStudentPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useApp();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState({});

  useEffect(() => {
    setLoading(true);
    studentApi
      .getById(id)
      .then((res) => setStudent(res))
      .catch((err) => setLoadError(extractApiError(err, 'Student not found.').message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleUpdate = async (payload) => {
    setSubmitting(true);
    setServerErrors({});
    try {
      const updated = await studentApi.update(id, payload);
      addToast({
        type: 'success',
        title: 'Student updated',
        description: `${updated.full_name} (${updated.enrollment_id}) was updated successfully.`,
      });
      navigate(`/students/${id}`);
    } catch (err) {
      const parsed = extractApiError(err, 'Could not update student.');
      setServerErrors(parsed.fieldErrors || {});
      addToast({
        type: 'error',
        title: 'Update failed',
        description: parsed.message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <DashboardSkeleton />;

  if (loadError || !student) {
    return (
      <EmptyState
        title="Student record not found"
        description={loadError || 'Unable to load the requested student.'}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Edit Student Profile
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Updating <span className="font-medium text-slate-700 dark:text-slate-200">{student.full_name}</span>{' '}
          (<span className="font-mono">{student.enrollment_id}</span>)
        </p>
      </div>

      <StudentForm
        initialData={student}
        serverErrors={serverErrors}
        submitting={submitting}
        submitLabel="Save Changes"
        onSubmit={handleUpdate}
        cancelTo={`/students/${id}`}
      />
    </div>
  );
}
