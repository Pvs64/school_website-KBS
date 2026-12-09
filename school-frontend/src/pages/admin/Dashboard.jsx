import { useCallback, useEffect, useState } from 'react';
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
  ArrowUpRight,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import { dashboardApi } from '../../services/api';
import PageHeader from '../../components/admin/PageHeader';
import AdminCard from '../../components/admin/AdminCard';
import EmptyState from '../../components/admin/EmptyState';
import ToastBanner from '../../components/admin/ToastBanner';

const ACTION_BADGE = {
  CREATE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  UPDATE: 'bg-blue-50 text-blue-700 border-blue-200',
  DELETE: 'bg-red-50 text-red-700 border-red-200',
  UPLOAD: 'bg-purple-50 text-purple-700 border-purple-200',
  LOGIN: 'bg-slate-100 text-slate-700 border-slate-200',
  LOGOUT: 'bg-slate-100 text-slate-600 border-slate-200',
  PASSWORD_CHANGE: 'bg-amber-50 text-amber-800 border-amber-200',
};

const Dashboard = () => {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOverview = useCallback(async () => {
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
  }, []);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  const stats = overview?.stats || {};
  const recentActivity = overview?.recentActivity || [];

  const kpiCards = [
    {
      label: 'Active Faculty',
      value: stats.activeTeachers ?? 0,
      meta: `${stats.teachers ?? 0} total profiles`,
      to: '/admin/teachers',
      icon: Users,
      accent: 'from-blue-500 to-indigo-600',
      pill: 'bg-blue-50 text-blue-700',
    },
    {
      label: 'Published Albums',
      value: stats.publishedAlbums ?? 0,
      meta: `${stats.galleryAlbums ?? 0} total albums`,
      to: '/admin/gallery',
      icon: ImageIcon,
      accent: 'from-purple-500 to-indigo-600',
      pill: 'bg-purple-50 text-purple-700',
    },
    {
      label: 'Upcoming Events',
      value: stats.upcomingEvents ?? 0,
      meta: `${stats.events ?? 0} scheduled events`,
      to: '/admin/events',
      icon: CalendarDays,
      accent: 'from-indigo-500 to-sky-600',
      pill: 'bg-indigo-50 text-indigo-700',
    },
    {
      label: 'Unread Inquiries',
      value: stats.unreadMessages ?? 0,
      meta: `${stats.contactMessages ?? 0} total messages`,
      to: '/admin/contacts',
      icon: Mail,
      accent: 'from-amber-500 to-orange-500',
      pill: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Pending Admissions',
      value: stats.pendingAdmissions ?? 0,
      meta: `${stats.admissions ?? 0} applications`,
      to: '/admin/admissions',
      icon: GraduationCap,
      accent: 'from-emerald-500 to-teal-600',
      pill: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Active Notices',
      value: stats.announcements ?? 0,
      meta: `${stats.leadership ?? 0} guiding minds`,
      to: '/admin/announcements',
      icon: Bell,
      accent: 'from-rose-500 to-pink-600',
      pill: 'bg-rose-50 text-rose-700',
    },
  ];

  const quickActions = [
    { label: 'Add Teacher', sub: 'Faculty directory', to: '/admin/teachers', icon: Users },
    { label: 'Create Gallery Album', sub: 'Upload event photos', to: '/admin/gallery', icon: ImageIcon },
    { label: 'Schedule Event', sub: 'Calendar & venue', to: '/admin/events', icon: CalendarDays },
    { label: 'Post Announcement', sub: 'Notices & circulars', to: '/admin/announcements', icon: Bell },
    { label: 'Review Admissions', sub: 'Online applications', to: '/admin/admissions', icon: GraduationCap },
    { label: 'Guiding Minds', sub: 'Leadership profiles', to: '/admin/leadership', icon: Award },
    { label: 'Site Settings', sub: 'Contacts & branding', to: '/admin/settings', icon: Settings },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard Overview"
        subtitle="Real-time school website metrics, pending queues, and recent admin activity"
        badge="Live CMS"
        actions={
          <button
            type="button"
            onClick={fetchOverview}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 shadow-sm disabled:opacity-60"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        }
      />

      {error && <ToastBanner notice={{ type: 'error', text: error }} onDismiss={() => setError('')} />}

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className="group relative bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm hover:shadow-md hover:border-blue-200 transition overflow-hidden"
            >
              <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${card.accent} opacity-80`} />
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {card.label}
                  </p>
                  <p className="text-3xl font-extrabold text-slate-900 mt-1.5">
                    {loading ? '—' : card.value}
                  </p>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                    <span>{card.meta}</span>
                    <ArrowUpRight size={13} className="opacity-0 group-hover:opacity-100 text-blue-600 transition" />
                  </p>
                </div>
                <div className={`p-3 rounded-xl ${card.pill}`}>
                  <Icon size={22} />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Main Split: Quick Actions + Pending Attention & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <AdminCard
          title="Quick Actions"
          subtitle="Jump directly to common publishing workflows"
          icon={Plus}
          className="lg:col-span-1"
        >
          <div className="space-y-2.5">
            {quickActions.map((act) => {
              const Icon = act.icon;
              return (
                <Link
                  key={act.label}
                  to={act.to}
                  className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50/70 hover:bg-blue-50/70 hover:border-blue-200 transition group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-700 group-hover:text-blue-700 flex items-center justify-center flex-shrink-0">
                      <Icon size={16} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-800 truncate">{act.label}</p>
                      <p className="text-[11px] text-slate-500 truncate">{act.sub}</p>
                    </div>
                  </div>
                  <ArrowUpRight size={15} className="text-slate-400 group-hover:text-blue-600 flex-shrink-0" />
                </Link>
              );
            })}
          </div>
        </AdminCard>

        <div className="lg:col-span-2 space-y-6">
          {/* Attention Banner */}
          <div className="bg-gradient-to-r from-slate-900 to-blue-950 rounded-2xl p-5 text-white flex flex-wrap items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center">
                <ShieldCheck size={22} className="text-emerald-300" />
              </div>
              <div>
                <p className="text-sm font-bold">Action Queue Summary</p>
                <p className="text-xs text-blue-200 mt-0.5">
                  {stats.unreadMessages ?? 0} unread contact message(s) and {stats.pendingAdmissions ?? 0} pending admission application(s)
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Link
                to="/admin/contacts"
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold transition"
              >
                Open Inbox
              </Link>
              <Link
                to="/admin/admissions"
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold transition"
              >
                Review Admissions
              </Link>
            </div>
          </div>

          <AdminCard
            title="Recent Admin Activity"
            subtitle="Audit trail of latest changes across the CMS"
            icon={Activity}
            noPadding
          >
            {loading ? (
              <div className="p-8 text-center text-sm text-slate-500">Loading activity logs...</div>
            ) : recentActivity.length === 0 ? (
              <EmptyState
                icon={Activity}
                title="No activity logged yet"
                description="Administrative actions such as edits, uploads, and sign-ins appear here."
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {recentActivity.map((log) => (
                  <div
                    key={log._id}
                    className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 text-sm hover:bg-slate-50/70"
                  >
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                          ACTION_BADGE[log.action] || ACTION_BADGE.LOGIN
                        }`}
                      >
                        {log.action}
                      </span>
                      <span className="font-semibold text-slate-800 truncate">
                        {log.summary || log.resource}
                      </span>
                      <span className="text-xs text-slate-500">by {log.adminName}</span>
                    </div>
                    <span className="text-xs text-slate-400 whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </AdminCard>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
