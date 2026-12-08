import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Image as ImageIcon,
  CalendarDays,
  Bell,
  Mail,
  GraduationCap,
  Award,
  Activity,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { dashboardApi } from '../../services/api';

const Dashboard = () => {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOverview = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await dashboardApi.getOverview();
      setOverview(res.data?.data || null);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load dashboard overview');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  const stats = overview?.stats || {};
  const recentActivity = overview?.recentActivity || [];

  const statCards = [
    {
      label: 'Active Faculty',
      value: `${stats.activeTeachers ?? 0} / ${stats.teachers ?? 0}`,
      to: '/admin/teachers',
      icon: Users,
      color: 'bg-blue-50 text-blue-700',
    },
    {
      label: 'Gallery Albums',
      value: `${stats.publishedAlbums ?? 0} / ${stats.galleryAlbums ?? 0}`,
      to: '/admin/gallery',
      icon: ImageIcon,
      color: 'bg-purple-50 text-purple-700',
    },
    {
      label: 'Upcoming Events',
      value: `${stats.upcomingEvents ?? 0} / ${stats.events ?? 0}`,
      to: '/admin/events',
      icon: CalendarDays,
      color: 'bg-indigo-50 text-indigo-700',
    },
    {
      label: 'Unread Messages',
      value: `${stats.unreadMessages ?? 0} / ${stats.contactMessages ?? 0}`,
      to: '/admin/contacts',
      icon: Mail,
      color: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Pending Admissions',
      value: `${stats.pendingAdmissions ?? 0} / ${stats.admissions ?? 0}`,
      to: '/admin/admissions',
      icon: GraduationCap,
      color: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Active Notices',
      value: stats.announcements ?? 0,
      to: '/admin/announcements',
      icon: Bell,
      color: 'bg-rose-50 text-rose-700',
    },
  ];

  const quickActions = [
    { label: 'Add Teacher', to: '/admin/teachers', icon: Users },
    { label: 'New Gallery Album', to: '/admin/gallery', icon: ImageIcon },
    { label: 'Create Event', to: '/admin/events', icon: CalendarDays },
    { label: 'Post Notice', to: '/admin/announcements', icon: Bell },
    { label: 'Edit Guiding Minds', to: '/admin/leadership', icon: Award },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">Dashboard Overview</h2>
          <p className="text-sm text-slate-500">Live website metrics and recent administrative activity</p>
        </div>
        <button
          type="button"
          onClick={fetchOverview}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Stat Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition flex items-center justify-between"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {card.label}
                </p>
                <p className="text-2xl font-extrabold text-slate-900 mt-1">
                  {loading ? '...' : card.value}
                </p>
              </div>
              <div className={`p-3 rounded-xl ${card.color}`}>
                <Icon size={22} />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
        <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Plus size={18} className="text-blue-600" />
          Quick Actions
        </h3>
        <div className="flex flex-wrap gap-3">
          {quickActions.map((act) => {
            const Icon = act.icon;
            return (
              <Link
                key={act.label}
                to={act.to}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-800 text-sm font-semibold transition"
              >
                <Icon size={16} />
                {act.label}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Recent Activity Logs */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
        <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Activity size={18} className="text-blue-600" />
          Recent Admin Activity
        </h3>

        {loading ? (
          <p className="text-sm text-slate-500">Loading activity logs...</p>
        ) : recentActivity.length === 0 ? (
          <p className="text-sm text-slate-500">No administrative activity recorded yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentActivity.map((log) => (
              <div key={log._id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                <div>
                  <span className="inline-block px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-700 mr-2">
                    {log.action}
                  </span>
                  <span className="font-semibold text-slate-800">{log.summary || log.resource}</span>
                  <span className="text-xs text-slate-500 ml-2">by {log.adminName}</span>
                </div>
                <span className="text-xs text-slate-400">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
