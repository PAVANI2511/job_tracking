export const STATUS_OPTIONS = ['Applied', 'Assessment', 'Interview', 'Selected', 'Rejected'];

export const JOB_TYPES = ['Full-time', 'Internship', 'Part-time'];

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Applied Date (Newest)' },
  { value: 'oldest', label: 'Applied Date (Oldest)' },
  { value: 'company_asc', label: 'Company (A–Z)' },
  { value: 'company_desc', label: 'Company (Z–A)' },
];

export const STATUS_STYLES = {
  Applied: {
    badge: 'bg-blue-50 text-blue-700 ring-blue-600/20',
    dot: 'bg-blue-500',
    bar: '#3b82f6',
    softBg: 'bg-blue-50',
    iconText: 'text-blue-600',
  },
  Assessment: {
    badge: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    dot: 'bg-amber-500',
    bar: '#f59e0b',
    softBg: 'bg-amber-50',
    iconText: 'text-amber-600',
  },
  Interview: {
    badge: 'bg-purple-50 text-purple-700 ring-purple-600/20',
    dot: 'bg-purple-500',
    bar: '#8b5cf6',
    softBg: 'bg-purple-50',
    iconText: 'text-purple-600',
  },
  Selected: {
    badge: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    dot: 'bg-emerald-500',
    bar: '#10b981',
    softBg: 'bg-emerald-50',
    iconText: 'text-emerald-600',
  },
  Rejected: {
    badge: 'bg-rose-50 text-rose-700 ring-rose-600/20',
    dot: 'bg-rose-500',
    bar: '#f43f5e',
    softBg: 'bg-rose-50',
    iconText: 'text-rose-600',
  },
};

export const formatDate = (dateValue) => {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
};

export const toDateInputValue = (dateValue) => {
  if (!dateValue) return new Date().toISOString().split('T')[0];
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return new Date().toISOString().split('T')[0];
  return date.toISOString().split('T')[0];
};
