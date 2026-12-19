import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { createApplication } from '../services/applicationService';
import { getErrorMessage } from '../services/api';
import ApplicationForm from '../components/ApplicationForm';

export default function AddApplicationPage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setServerError('');
    try {
      const data = await createApplication(payload);
      toast.success('Application added successfully!');
      navigate(`/applications/${data.application._id}`);
    } catch (err) {
      const msg = getErrorMessage(err, 'Failed to add application.');
      setServerError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          to="/applications"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition-colors hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Applications
        </Link>
        <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">Add Job Application</h2>
        <p className="mt-1 text-sm text-slate-500">
          Capture the key details so you can track every step of your application process.
        </p>
      </div>

      {serverError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {serverError}
        </div>
      )}

      <ApplicationForm
        submitLabel="Add Application"
        submitting={submitting}
        onSubmit={handleSubmit}
        onCancel={() => navigate('/applications')}
      />
    </div>
  );
}
