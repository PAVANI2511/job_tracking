import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Briefcase,
  Calendar,
  MapPin,
  ExternalLink,
  Pencil,
  Trash2,
  Clock,
  FileText,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { getApplicationById, deleteApplication } from '../services/applicationService';
import { getErrorMessage } from '../services/api';
import { formatDate } from '../utils/constants';
import StatusBadge from '../components/StatusBadge';
import ConfirmModal from '../components/ConfirmModal';
import LoadingSpinner from '../components/LoadingSpinner';

export default function ApplicationDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getApplicationById(id);
        if (active) setApplication(data.application);
      } catch (err) {
        if (active) setError(getErrorMessage(err, 'Application not found.'));
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [id]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteApplication(id);
      toast.success('Application deleted successfully');
      navigate('/applications', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete application.'));
      setDeleting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading application details..." />;
  }

  if (error || !application) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs">
        <p className="text-base font-semibold text-slate-900">{error || 'Application not found'}</p>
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
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/applications"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition-colors hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Applications
        </Link>

        <div className="flex items-center gap-2.5">
          <Link
            to={`/applications/${application._id}/edit`}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
          >
            <Pencil className="h-4 w-4" />
            Edit
          </Link>
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-100"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
        </div>
      </div>

      {/* Main Detail Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="border-b border-slate-100 bg-gradient-to-r from-slate-50 to-indigo-50/40 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 text-xl font-bold text-white shadow-sm">
                {application.company.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                    {application.position}
                  </h2>
                  <StatusBadge status={application.status} size="md" />
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-base font-medium text-slate-600">
                  <Building2 className="h-4 w-4 text-slate-400" />
                  {application.company}
                </p>
              </div>
            </div>

            {application.jobUrl && (
              <a
                href={application.jobUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 shrink-0"
              >
                Open Job Posting
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>

        {/* Metadata Grid */}
        <div className="grid grid-cols-1 gap-6 border-b border-slate-100 p-6 sm:grid-cols-2 lg:grid-cols-4 sm:p-8">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
              <Calendar className="h-3.5 w-3.5" />
              Applied Date
            </p>
            <p className="mt-1.5 text-sm font-semibold text-slate-900">
              {formatDate(application.appliedDate)}
            </p>
          </div>
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
              <Briefcase className="h-3.5 w-3.5" />
              Job Type
            </p>
            <p className="mt-1.5 text-sm font-semibold text-slate-900">{application.jobType}</p>
          </div>
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
              <MapPin className="h-3.5 w-3.5" />
              Location
            </p>
            <p className="mt-1.5 text-sm font-semibold text-slate-900">
              {application.location || 'Not specified'}
            </p>
          </div>
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
              <Clock className="h-3.5 w-3.5" />
              Last Updated
            </p>
            <p className="mt-1.5 text-sm font-semibold text-slate-900">
              {formatDate(application.updatedAt)}
            </p>
          </div>
        </div>

        {/* Notes / Description */}
        <div className="p-6 sm:p-8">
          <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
            <FileText className="h-4 w-4 text-slate-400" />
            Job Description / Notes
          </h3>
          {application.notes ? (
            <div className="mt-3 whitespace-pre-wrap rounded-xl border border-slate-100 bg-slate-50/70 p-5 text-sm leading-relaxed text-slate-700">
              {application.notes}
            </div>
          ) : (
            <p className="mt-3 text-sm italic text-slate-400">
              No notes or description added for this application yet.
            </p>
          )}

          {application.jobUrl && (
            <div className="mt-6 border-t border-slate-100 pt-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Application URL
              </p>
              <a
                href={application.jobUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-1.5 break-all text-sm font-medium text-indigo-600 hover:underline"
              >
                {application.jobUrl}
                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              </a>
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={confirmOpen}
        title="Delete Application"
        message={`Are you sure you want to delete your ${application.position} application at ${application.company}? This action cannot be undone.`}
        confirmLabel="Delete Application"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => !deleting && setConfirmOpen(false)}
      />
    </div>
  );
}
