import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Send,
  ClipboardCheck,
  MessageSquare,
  Trophy,
  XCircle,
  TrendingUp,
  ArrowRight,
  Plus,
  RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { getApplicationStats } from '../services/applicationService';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { STATUS_STYLES, formatDate } from '../utils/constants';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const count = payload[0].value;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-lg">
      <p className="text-xs font-semibold text-slate-500">{label}</p>
      <p className="mt-0.5 text-lg font-bold text-slate-900">
        {count} <span className="text-xs font-medium text-slate-500">{count === 1 ? 'application' : 'applications'}</span>
      </p>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getApplicationStats();
      setStats(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load dashboard statistics.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  if (loading) {
    return <LoadingSpinner label="Loading your dashboard..." />;
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
        <p className="text-sm font-semibold text-rose-700">{error}</p>
        <button
          type="button"
          onClick={loadStats}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      </div>
    );
  }

  const counts = stats?.counts || {
    Applied: 0,
    Assessment: 0,
    Interview: 0,
    Selected: 0,
    Rejected: 0,
  };
  const total = stats?.total ?? 0;
  const responseRate = stats?.responseRate ?? 0;
  const respondedCount = stats?.respondedCount ?? 0;
  const chartData = stats?.statusBreakdown || [];
  const recentApplications = stats?.recentApplications || [];

  const firstName = user?.name?.split(' ')[0] || 'there';

  return (
    <div className="space-y-6">
      {/* Greeting Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-600 via-indigo-600 to-purple-600 p-6 text-white shadow-sm sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
            Welcome back, {firstName}
          </h2>
          <p className="mt-1 text-sm text-indigo-100">
            {total === 0
              ? 'Add your first application to start tracking your progress.'
              : `Tracking ${total} ${total === 1 ? 'application' : 'applications'} · Response rate: ${responseRate}%.`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            to="/applications"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/25"
          >
            View All
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/applications/new"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 shadow-xs transition-all hover:bg-indigo-50"
          >
            <Plus className="h-4 w-4" />
            Add Application
          </Link>
        </div>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Applications"
          value={total}
          icon={Briefcase}
          iconBg="bg-indigo-50"
          iconColor="text-indigo-600"
          subtitle="All saved opportunities"
        />
        <StatCard
          title="Applied"
          value={counts.Applied}
          icon={Send}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
          subtitle="Awaiting initial response"
        />
        <StatCard
          title="Assessment"
          value={counts.Assessment}
          icon={ClipboardCheck}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
          subtitle="Online tests & tasks"
        />
        <StatCard
          title="Interview"
          value={counts.Interview}
          icon={MessageSquare}
          iconBg="bg-purple-50"
          iconColor="text-purple-600"
          subtitle="Active interview rounds"
        />
        <StatCard
          title="Selected"
          value={counts.Selected}
          icon={Trophy}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
          subtitle="Offers received"
        />
        <StatCard
          title="Rejected"
          value={counts.Rejected}
          icon={XCircle}
          iconBg="bg-rose-50"
          iconColor="text-rose-600"
          subtitle="Closed applications"
        />
      </div>

      {/* Chart + Response Rate */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Bar Chart */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs lg:col-span-2">
          <div className="mb-6 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Application Status Breakdown</h3>
              <p className="text-xs text-slate-500">Live counts grouped from MongoDB</p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
              {total} total
            </span>
          </div>

          {total === 0 ? (
            <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70">
              <p className="text-sm text-slate-500">Add applications to visualize your pipeline.</p>
            </div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="status"
                    tick={{ fill: '#475569', fontSize: 12, fontWeight: 500 }}
                    axisLine={{ stroke: '#e2e8f0' }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#64748b', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f1f5f9' }} />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={56} isAnimationActive={false}>
                    {chartData.map((entry) => (
                      <Cell
                        key={entry.status}
                        fill={STATUS_STYLES[entry.status]?.bar || '#6366f1'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Response Rate Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">Response Rate</h3>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <TrendingUp className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Share of applications that progressed beyond Applied
            </p>

            <div className="mt-6">
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-bold tracking-tight text-slate-900">
                  {responseRate}%
                </span>
              </div>
              <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 transition-all duration-500"
                  style={{ width: `${Math.min(100, Math.max(0, responseRate))}%` }}
                />
              </div>
              <p className="mt-2.5 text-xs font-medium text-slate-600">
                {respondedCount} of {total} {total === 1 ? 'application' : 'applications'} received a status update
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-2.5 border-t border-slate-100 pt-5">
            {chartData.map((item) => {
              const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
              return (
                <div key={item.status} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: STATUS_STYLES[item.status]?.bar }}
                    />
                    <span className="font-medium text-slate-700">{item.status}</span>
                  </div>
                  <span className="font-semibold text-slate-900">
                    {item.count} <span className="font-normal text-slate-400">({pct}%)</span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Applications */}
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Recent Applications</h3>
            <p className="text-xs text-slate-500">Your latest 5 tracked applications</p>
          </div>
          <Link
            to="/applications"
            className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 transition-colors hover:text-indigo-700"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {recentApplications.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No applications yet"
              description="Once you log your first job application, your recent activity will appear here."
            />
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full divide-y divide-slate-100 text-left">
                <thead>
                  <tr className="bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-6 py-3">Company</th>
                    <th className="px-6 py-3">Position</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3">Applied Date</th>
                    <th className="px-6 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white text-sm">
                  {recentApplications.map((app) => (
                    <tr key={app._id} className="transition-colors hover:bg-slate-50/80">
                      <td className="px-6 py-4 font-semibold text-slate-900">{app.company}</td>
                      <td className="px-6 py-4 text-slate-600">{app.position}</td>
                      <td className="px-6 py-4">
                        <StatusBadge status={app.status} />
                      </td>
                      <td className="px-6 py-4 text-slate-500">{formatDate(app.appliedDate)}</td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          to={`/applications/${app._id}`}
                          className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="divide-y divide-slate-100 md:hidden">
              {recentApplications.map((app) => (
                <div key={app._id} className="flex items-start justify-between gap-3 px-5 py-4">
                  <div className="min-w-0">
                    <Link
                      to={`/applications/${app._id}`}
                      className="block truncate text-sm font-semibold text-slate-900 hover:text-indigo-600"
                    >
                      {app.company}
                    </Link>
                    <p className="mt-0.5 truncate text-xs text-slate-600">{app.position}</p>
                    <p className="mt-1 text-xs text-slate-400">{formatDate(app.appliedDate)}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <StatusBadge status={app.status} />
                    <Link
                      to={`/applications/${app._id}`}
                      className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      View
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
