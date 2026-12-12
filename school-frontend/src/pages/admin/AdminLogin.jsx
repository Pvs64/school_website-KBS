import { useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  School,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { resolveMediaUrl } from '../../services/api';

const TILE_COUNT = 2200;
const TILES = Array.from({ length: TILE_COUNT }, (_, idx) => idx);

const AdminLogin = () => {
  const { isAuthenticated, isAdmin, loading, login } = useAuth();
  const { settings } = useSiteSettings();
  const navigate = useNavigate();
  const location = useLocation();
  const backdropRef = useRef(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!loading && isAuthenticated && isAdmin) {
    const target = location.state?.from?.pathname || '/admin/dashboard';
    return <Navigate to={target} replace />;
  }

  const handlePointerMove = (e) => {
    const el = backdropRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await login(email.trim(), password);
      const target = location.state?.from?.pathname || '/admin/dashboard';
      navigate(target, { replace: true });
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid credentials. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const schoolName = settings?.schoolName || 'KBS Public School';
  const logoUrl = resolveMediaUrl(settings?.logo?.url);

  return (
    <div
      ref={backdropRef}
      onPointerMove={handlePointerMove}
      className="relative min-h-screen w-full overflow-hidden bg-white flex items-center justify-center p-3 sm:p-6 lg:p-10"
      style={{ '--spot-x': '50%', '--spot-y': '45%' }}
    >
      {/* Ambient White-Base Theme Halos */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-blue-200/45 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 -right-24 h-[28rem] w-[28rem] rounded-full bg-purple-200/40 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/3 h-80 w-80 rounded-full bg-amber-100/60 blur-3xl"
      />

      {/* Pointer Glow Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(420px circle at var(--spot-x) var(--spot-y), rgba(59, 130, 246, 0.14), rgba(147, 51, 234, 0.07) 40%, transparent 72%)',
        }}
      />

      {/* Interactive Render-Style Small Square Tile Grid */}
      <div
        aria-hidden="true"
        className="kbs-tile-grid absolute inset-0 z-0 overflow-hidden select-none"
      >
        {TILES.map((idx) => (
          <div key={idx} className="kbs-tile" />
        ))}
      </div>

      {/* Main Responsive Book Shell */}
      <div className="relative z-10 w-full max-w-md sm:max-w-lg lg:max-w-4xl pointer-events-none">
        {/* Stacked Page Depth Under-Layer on Desktop */}
        <div
          aria-hidden="true"
          className="hidden lg:block absolute inset-x-4 -bottom-3 h-8 rounded-b-[2rem] bg-gradient-to-r from-slate-200 via-white to-slate-200 border border-slate-300/70 shadow-xl"
        />

        {/* Hardcover Book Frame */}
        <div className="pointer-events-auto relative rounded-[1.75rem] lg:rounded-[2.1rem] bg-gradient-to-br from-blue-950 via-indigo-900 to-purple-950 p-2 sm:p-3 lg:p-3.5 shadow-[0_28px_80px_-16px_rgba(30,58,138,0.45)] ring-1 ring-amber-300/35">
          {/* Top-Center Gold Satin Bookmark Ribbon */}
          <div
            aria-hidden="true"
            className="hidden lg:flex absolute -top-2 left-1/2 -translate-x-1/2 z-30 flex-col items-center"
          >
            <div className="w-6 h-11 bg-gradient-to-b from-amber-400 via-amber-500 to-yellow-500 shadow-lg rounded-t-sm [clip-path:polygon(0_0,100%_0,100%_100%,50%_76%,0_100%)] border-x border-amber-200/60" />
          </div>

          {/* Open Two-Page Spread (lg+) / Bound Vertical Folio (< lg) */}
          <div className="relative flex flex-col lg:grid lg:grid-cols-[1fr_26px_1fr] rounded-[1.35rem] lg:rounded-[1.6rem] overflow-hidden border border-white/25 bg-white/60 backdrop-blur-2xl shadow-inner">
            {/* LEFT BOOK PAGE */}
            <section className="relative overflow-hidden bg-gradient-to-br from-white/90 via-blue-50/75 to-indigo-50/80 backdrop-blur-2xl p-6 sm:p-8 lg:p-10 flex flex-col justify-center border-b lg:border-b-0 border-indigo-200/60">
              <div
                aria-hidden="true"
                className="pointer-events-none hidden sm:block absolute inset-4 rounded-xl border border-blue-900/10"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-gradient-to-tr from-blue-500/15 to-purple-500/15 blur-2xl"
              />

              <div className="relative space-y-6">
                {/* School Logo + School Name */}
                <div className="flex items-center gap-3.5">
                  {logoUrl ? (
                    <img
                      src={logoUrl}
                      alt={`${schoolName} Logo`}
                      className="w-12 h-12 sm:w-14 sm:h-14 object-contain flex-shrink-0"
                    />
                  ) : (
                    <School size={36} className="text-blue-900 flex-shrink-0" />
                  )}
                  <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug">
                    {schoolName}
                  </h2>
                </div>

                {/* Formal Welcome Message */}
                <div className="space-y-3">
                  <h1 className="text-2xl sm:text-3xl lg:text-[2.1rem] font-extrabold text-slate-900 leading-tight tracking-tight">
                    Welcome Back,{' '}
                    <span className="bg-gradient-to-r from-blue-900 via-indigo-700 to-purple-800 bg-clip-text text-transparent">
                      Administrator
                    </span>
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-md">
                    We are pleased to have you back at the school desk. Manage faculty records,
                    official notices, event calendars, admissions enquiries, and campus galleries
                    from one unified ledger.
                  </p>
                </div>
              </div>
            </section>

            {/* CENTRAL EMBOSSED BOOK SPINE */}
            <div
              aria-hidden="true"
              className="hidden lg:flex flex-col items-center justify-between py-8 bg-gradient-to-r from-slate-200/95 via-slate-50 to-slate-200/95 border-x border-slate-300/80 shadow-[inset_0_0_14px_rgba(30,41,59,0.22)] relative z-20"
            >
              <span className="w-2.5 h-[1px] bg-slate-400/70" />
              <div className="flex flex-col gap-5 items-center opacity-50">
                <span className="w-1.5 h-4 rounded-full bg-indigo-900/30" />
                <span className="w-1.5 h-4 rounded-full bg-indigo-900/30" />
                <span className="w-1.5 h-4 rounded-full bg-indigo-900/30" />
                <span className="w-1.5 h-4 rounded-full bg-indigo-900/30" />
              </div>
              <span className="w-2.5 h-[1px] bg-slate-400/70" />
            </div>

            {/* RIGHT BOOK PAGE */}
            <section className="relative bg-white/90 backdrop-blur-2xl p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
              <div
                aria-hidden="true"
                className="pointer-events-none hidden sm:block absolute inset-4 rounded-xl border border-slate-200/70"
              />

              <div className="relative">
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mb-2">
                  Sign In to Console
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mb-6 leading-relaxed">
                  Please enter your authorized school administrator email and password to unlock
                  the dashboard.
                </p>

                {error && (
                  <div
                    role="alert"
                    className="flex items-center gap-2.5 p-3.5 rounded-xl bg-red-50/90 backdrop-blur-sm border border-red-200 text-red-700 text-xs sm:text-sm mb-5 shadow-sm"
                  >
                    <AlertCircle size={17} className="flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="admin-email"
                      className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      Administrator Email
                    </label>
                    <div className="relative">
                      <Mail
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-indigo-600/80"
                      />
                      <input
                        id="admin-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        autoComplete="email"
                        placeholder="admin@kbsschool.edu"
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/85 backdrop-blur-md border border-slate-200/90 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-700 focus:border-blue-700 focus:bg-white transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-password"
                      className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <Lock
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-indigo-600/80"
                      />
                      <input
                        id="admin-password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        autoComplete="current-password"
                        placeholder="Enter your password"
                        className="w-full pl-10 pr-11 py-3 rounded-xl bg-white/85 backdrop-blur-md border border-slate-200/90 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-700 focus:border-blue-700 focus:bg-white transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-blue-800 rounded-md transition"
                      >
                        {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full mt-2 py-3.5 px-5 rounded-xl bg-gradient-to-r from-blue-900 via-indigo-800 to-purple-800 hover:from-blue-950 hover:via-indigo-900 hover:to-purple-900 text-white font-bold text-sm shadow-lg shadow-blue-900/25 transition flex items-center justify-center gap-2 disabled:opacity-60 border border-amber-300/30"
                  >
                    <span>{submitting ? 'Signing In...' : 'Sign In to Dashboard'}</span>
                    {!submitting && <ArrowRight size={16} className="text-amber-300" />}
                  </button>
                </form>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
