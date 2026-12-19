import { useState, useEffect } from 'react';
import { Loader2, Save, Link as LinkIcon, MapPin, Building2, Briefcase, Calendar } from 'lucide-react';
import { STATUS_OPTIONS, JOB_TYPES, toDateInputValue } from '../utils/constants';

const INITIAL_FORM = {
  company: '',
  position: '',
  status: 'Applied',
  appliedDate: toDateInputValue(),
  location: '',
  jobType: 'Full-time',
  notes: '',
  jobUrl: '',
};

export default function ApplicationForm({
  initialValues,
  onSubmit,
  onCancel,
  submitLabel = 'Save Application',
  submitting = false,
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialValues) {
      setForm({
        company: initialValues.company || '',
        position: initialValues.position || '',
        status: initialValues.status || 'Applied',
        appliedDate: toDateInputValue(initialValues.appliedDate),
        location: initialValues.location || '',
        jobType: initialValues.jobType || 'Full-time',
        notes: initialValues.notes || '',
        jobUrl: initialValues.jobUrl || '',
      });
    }
  }, [initialValues]);

  const validate = () => {
    const nextErrors = {};
    if (!form.company.trim()) nextErrors.company = 'Company name is required';
    if (!form.position.trim()) nextErrors.position = 'Job position is required';
    if (!form.appliedDate) nextErrors.appliedDate = 'Applied date is required';
    if (!STATUS_OPTIONS.includes(form.status)) nextErrors.status = 'Invalid status';
    if (!JOB_TYPES.includes(form.jobType)) nextErrors.jobType = 'Invalid job type';
    if (form.jobUrl.trim()) {
      try {
        const parsed = new URL(form.jobUrl.trim());
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          nextErrors.jobUrl = 'URL must start with http:// or https://';
        }
      } catch {
        nextErrors.jobUrl = 'Please enter a valid URL (e.g., https://company.com/jobs/123)';
      }
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      company: form.company.trim(),
      position: form.position.trim(),
      status: form.status,
      appliedDate: form.appliedDate,
      location: form.location.trim(),
      jobType: form.jobType,
      notes: form.notes.trim(),
      jobUrl: form.jobUrl.trim(),
    });
  };

  const inputBase = (hasError) =>
    `w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-all focus:outline-none focus:ring-2 ${
      hasError
        ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
        : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20'
    }`;

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8"
      noValidate
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Company Name */}
        <div>
          <label htmlFor="company" className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
            <Building2 className="h-4 w-4 text-slate-400" />
            Company Name <span className="text-rose-500">*</span>
          </label>
          <input
            id="company"
            name="company"
            type="text"
            value={form.company}
            onChange={handleChange}
            placeholder="e.g., Google, Stripe, Vercel"
            className={inputBase(errors.company)}
          />
          {errors.company && <p className="mt-1 text-xs font-medium text-rose-600">{errors.company}</p>}
        </div>

        {/* Job Position */}
        <div>
          <label htmlFor="position" className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
            <Briefcase className="h-4 w-4 text-slate-400" />
            Job Position <span className="text-rose-500">*</span>
          </label>
          <input
            id="position"
            name="position"
            type="text"
            value={form.position}
            onChange={handleChange}
            placeholder="e.g., Full Stack Developer"
            className={inputBase(errors.position)}
          />
          {errors.position && <p className="mt-1 text-xs font-medium text-rose-600">{errors.position}</p>}
        </div>

        {/* Application Status */}
        <div>
          <label htmlFor="status" className="mb-1.5 block text-sm font-semibold text-slate-700">
            Application Status <span className="text-rose-500">*</span>
          </label>
          <select
            id="status"
            name="status"
            value={form.status}
            onChange={handleChange}
            className={inputBase(errors.status)}
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          {errors.status && <p className="mt-1 text-xs font-medium text-rose-600">{errors.status}</p>}
        </div>

        {/* Applied Date */}
        <div>
          <label htmlFor="appliedDate" className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
            <Calendar className="h-4 w-4 text-slate-400" />
            Applied Date <span className="text-rose-500">*</span>
          </label>
          <input
            id="appliedDate"
            name="appliedDate"
            type="date"
            value={form.appliedDate}
            onChange={handleChange}
            className={inputBase(errors.appliedDate)}
          />
          {errors.appliedDate && (
            <p className="mt-1 text-xs font-medium text-rose-600">{errors.appliedDate}</p>
          )}
        </div>

        {/* Location */}
        <div>
          <label htmlFor="location" className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
            <MapPin className="h-4 w-4 text-slate-400" />
            Location
          </label>
          <input
            id="location"
            name="location"
            type="text"
            value={form.location}
            onChange={handleChange}
            placeholder="e.g., Remote, Bengaluru, San Francisco"
            className={inputBase(errors.location)}
          />
        </div>

        {/* Job Type */}
        <div>
          <label htmlFor="jobType" className="mb-1.5 block text-sm font-semibold text-slate-700">
            Job Type <span className="text-rose-500">*</span>
          </label>
          <select
            id="jobType"
            name="jobType"
            value={form.jobType}
            onChange={handleChange}
            className={inputBase(errors.jobType)}
          >
            {JOB_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        {/* Job Application URL */}
        <div className="md:col-span-2">
          <label htmlFor="jobUrl" className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
            <LinkIcon className="h-4 w-4 text-slate-400" />
            Job Application URL
          </label>
          <input
            id="jobUrl"
            name="jobUrl"
            type="url"
            value={form.jobUrl}
            onChange={handleChange}
            placeholder="https://careers.company.com/jobs/..."
            className={inputBase(errors.jobUrl)}
          />
          {errors.jobUrl && <p className="mt-1 text-xs font-medium text-rose-600">{errors.jobUrl}</p>}
        </div>

        {/* Description / Notes */}
        <div className="md:col-span-2">
          <label htmlFor="notes" className="mb-1.5 block text-sm font-semibold text-slate-700">
            Job Description or Notes
          </label>
          <textarea
            id="notes"
            name="notes"
            rows={5}
            value={form.notes}
            onChange={handleChange}
            placeholder="Paste key job requirements, recruiter contact, interview dates, or preparation notes..."
            className={`${inputBase(errors.notes)} resize-y`}
          />
          <p className="mt-1 text-xs text-slate-400">{form.notes.length} / 5000 characters</p>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-8 flex flex-col-reverse items-stretch justify-end gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-indigo-700 hover:to-purple-700 hover:shadow-md disabled:opacity-60"
        >
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
