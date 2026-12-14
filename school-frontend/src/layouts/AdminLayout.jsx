import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Award,
  Image as ImageIcon,
  CalendarDays,
  Bell,
  Info,
  BookOpen,
  GraduationCap,
  Mail,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
  Shield,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSiteSettings } from '../context/SiteSettingsContext';

const navSections = [
  {
    title: 'Overview',
    items: [{ to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    title: 'People & Content',
    items: [
      { to: '/admin/teachers', label: 'Teachers', icon: Users },
      { to: '/admin/leadership', label: 'Guiding Minds', icon: Award },
      { to: '/admin/about', label: 'About & Committees', icon: Info },
      { to: '/admin/academics', label: 'Academics', icon: BookOpen },
    ],
  },
  {
    title: 'Media & Updates',
    items: [
      { to: '/admin/gallery', label: 'Gallery Albums', icon: ImageIcon },
      { to: '/admin/events', label: 'Events', icon: CalendarDays },
      { to: '/admin/announcements', label: 'Announcements', icon: Bell },
    ],
  },
  {
    title: 'Admissions & Inbox',
    items: [
      { to: '/admin/admissions', label: 'Admissions', icon: GraduationCap },
      { to: '/admin/contacts', label: 'Contact Messages', icon: Mail },
    ],
  },
  {
    title: 'System',
    items: [{ to: '/admin/settings', label: 'Settings & Security', icon: Settings }],
  },
];

const allNavItems = navSections.flatMap((s) => s.items);

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const { settings } = useSiteSettings();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const currentNav = allNavItems.find((item) => location.pathname.startsWith(item.to));

  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [sidebarOpen]);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="relative z-10 h-screen overflow-hidden bg-transparent flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Independent Scrollable Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-slate-100 flex flex-col h-full flex-shrink-0 border-r border-slate-800 transition-transform duration-300 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0 shadow-md shadow-blue-900/40">
              <Shield size={18} className="text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold truncate">{settings?.schoolName || 'School CMS'}</p>
              <p className="text-[11px] text-slate-400">Admin Console</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white p-1.5 rounded-lg"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 min-h-0 overflow-y-auto px-3 py-4 space-y-5 overscroll-contain">
          {navSections.map((section) => (
            <div key={section.title}>
              <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                {section.title}
              </p>
              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                          isActive
                            ? 'bg-blue-600 text-white shadow-md shadow-blue-950/40'
                            : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                        }`
                      }
                    >
                      <Icon size={17} className="flex-shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-2 flex-shrink-0 bg-slate-900/95">
          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition"
          >
            <ExternalLink size={14} />
            View Public Website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 w-full py-2 px-3 rounded-xl bg-red-600/15 hover:bg-red-600/25 text-xs font-semibold text-red-300 transition"
          >
            <LogOut size={14} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Independent Scrollable Main Content */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-y-auto">
        <header className="bg-sky-50/75 backdrop-blur-md border-b border-sky-200/75 px-4 lg:px-8 py-3.5 flex items-center justify-between sticky top-0 z-30 flex-shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
            <div className="min-w-0">
              <h1 className="text-base md:text-lg font-bold text-slate-800 truncate">
                {currentNav?.label || 'Administration'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-slate-800">{user?.name}</p>
              <p className="text-[11px] text-slate-500">{user?.email}</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-800 font-bold text-sm flex items-center justify-center ring-2 ring-blue-50">
              {user?.name?.[0]?.toUpperCase() || 'A'}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
