import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { getApplicationById, updateApplication } from '../services/applicationService';
import { getErrorMessage } from '../services/api';
import ApplicationForm from '../components/ApplicationForm';
import LoadingSpinner from '../components/LoadingSpinner';

export default function EditApplicationPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      setLoadError('');
      try {
        const data = await getApplicationById(id);
        if (active) setApplication(data.application);
      } catch (err) {
        if (active) setLoadError(getErrorMessage(err, 'Application not found.'));
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [id]);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setSubmitError('');
    try {
      await updateApplication(id, payload);
      toast.success('Application updated successfully!');
      navigate(`/applications/${id}`);
    } catch (err) {
      const msg = getErrorMessage(err, 'Failed to update application.');
      setSubmitError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading application..." />;
  }

  if (loadError || !application) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs">
        <p className="text-base font-semibold text-slate-900">
          {loadError || 'Application not found'}
        </p>
        <Link
          to="/applications"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Applications
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          to={`/applications/${id}`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition-colors hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Application Details
        </Link>
        <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
          Edit Application
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Update status, notes, or job details for <span className="font-semibold text-slate-700">{application.company}</span>.
        </p>
      </div>

      {submitError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {submitError}
        </div>
      )}

      <ApplicationForm
        initialValues={application}
        submitLabel="Save Changes"
        submitting={submitting}
        onSubmit={handleSubmit}
        onCancel={() => navigate(`/applications/${id}`)}
      />
    </div>
  );
}
