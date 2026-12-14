import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Menu,
  X,
  School,
  Home,
  Users,
  BookOpen,
  GraduationCap,
  Image,
  Phone,
  Sparkles,
  CalendarDays,
} from 'lucide-react';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { resolveMediaUrl } from '../../services/api';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { settings } = useSiteSettings();

  const navItems = [
    { name: 'Home', path: '/', icon: <Home size={18} /> },
    { name: 'About', path: '/about', icon: <Users size={18} /> },
    { name: 'Academics', path: '/academics', icon: <BookOpen size={18} /> },
    { name: 'Admissions', path: '/admissions', icon: <GraduationCap size={18} /> },
    { name: 'Teachers', path: '/teachers', icon: <Users size={18} /> },
    { name: 'Events', path: '/events', icon: <CalendarDays size={18} /> },
    { name: 'Gallery', path: '/gallery', icon: <Image size={18} /> },
    { name: 'Contact', path: '/contact', icon: <Phone size={18} /> },
  ];

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : 'unset';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const handleNavClick = () => {
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  };

  const schoolName = settings?.schoolName || 'KBS Public School';
  const affiliation = settings?.affiliationText || '';
  const logoUrl = resolveMediaUrl(settings?.logo?.url);
  const primaryPhone = settings?.contact?.primaryPhone || '';
  const tagline = settings?.tagline || '';

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? 'bg-gradient-to-r from-blue-950/90 to-purple-950/95 backdrop-blur-2xl shadow-2xl py-2.5 md:py-3 border-b border-blue-900/60'
            : 'bg-gradient-to-r from-blue-900/90 to-purple-900/90 backdrop-blur-2xl py-3 md:py-4'
        }`}
      >
        <div className="container max-w-7xl mx-auto px-3 sm:px-4">
          <div className="flex justify-between items-center gap-3">
            <Link to="/" onClick={handleNavClick} className="flex items-center space-x-2.5 sm:space-x-3 group relative min-w-0">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center shadow-2xl transition-all duration-300 group-hover:scale-105 bg-white/10 flex-shrink-0">
                {logoUrl ? (
                  <img
                    src={resolveMediaUrl(settings?.logo?.url, { width: 160 })}
                    alt={`${schoolName} Logo`}
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                    className="w-8 h-8 sm:w-9 sm:h-9 object-contain"
                  />
                ) : (
                  <School size={22} className="text-white" />
                )}
              </div>
              <div className="min-w-0">
                <h1 className="text-base sm:text-lg xl:text-xl font-bold bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent truncate">
                  {schoolName}
                </h1>
                {affiliation && (
                  <p className={`text-[11px] sm:text-xs truncate ${scrolled ? 'text-blue-200' : 'text-blue-100'}`}>
                    {affiliation}
                  </p>
                )}
              </div>
            </Link>

            <div className="hidden lg:flex items-center gap-0.5 xl:gap-1 flex-shrink-0">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={handleNavClick}
                  className={`relative flex items-center px-2.5 xl:px-4 py-2 rounded-lg text-sm xl:text-[15px] font-medium whitespace-nowrap transition-all duration-300 group ${
                    scrolled
                      ? 'text-blue-100 hover:text-white hover:bg-white/10'
                      : 'text-white/90 hover:text-white hover:bg-white/15'
                  } ${location.pathname === item.path ? 'bg-white/20 text-white shadow-inner' : ''}`}
                >
                  <span className="mr-1.5 group-hover:scale-110 transition-transform">{item.icon}</span>
                  {item.name}
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0.5 bg-gradient-to-r from-blue-300 to-purple-300 group-hover:w-3/4 transition-all duration-300" />
                </Link>
              ))}
            </div>

            <button
              onClick={() => setIsOpen(!isOpen)}
              className="lg:hidden p-2.5 rounded-xl text-white hover:bg-white/15 transition flex-shrink-0"
              aria-label="Toggle Menu"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <div
        className={`lg:hidden fixed inset-0 z-40 transition-all duration-500 ${
          isOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
        }`}
      >
        <div
          className="absolute inset-0 bg-gradient-to-br from-blue-900/60 to-purple-900/60 backdrop-blur-2xl"
          onClick={() => setIsOpen(false)}
        />
        <div
          className={`absolute top-0 right-0 h-full w-[85vw] max-w-xs bg-gradient-to-b from-blue-900 to-purple-900 shadow-2xl transform transition-transform duration-500 ease-out border-l border-white/10 ${
            isOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-xl">
                  <School size={24} className="text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">{schoolName}</h2>
                  {affiliation && <p className="text-xs text-blue-200">{affiliation}</p>}
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 text-blue-200 hover:text-white hover:bg-white/10 rounded-xl"
              >
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-2 mb-8">
                {navItems.map((item) => (
                  <Link
                    key={item.name}
                    to={item.path}
                    onClick={() => {
                      setIsOpen(false);
                      handleNavClick();
                    }}
                    className={`flex items-center justify-between px-4 py-3.5 rounded-xl transition-all ${
                      location.pathname === item.path
                        ? 'bg-gradient-to-r from-blue-600/50 to-purple-600/50 text-white font-semibold'
                        : 'text-blue-100 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center">
                      <span className="mr-3">{item.icon}</span>
                      {item.name}
                    </div>
                  </Link>
                ))}
              </div>

              <div className="mb-6 p-5 bg-gradient-to-r from-blue-800/50 to-purple-800/50 rounded-2xl border border-white/10">
                <h3 className="font-bold text-white mb-2 flex items-center">
                  <Sparkles size={16} className="mr-2 text-yellow-300" />
                  Admissions
                </h3>
                <div className="space-y-2.5 mt-3">
                  <Link
                    to="/admissions"
                    onClick={() => setIsOpen(false)}
                    className="block w-full bg-gradient-to-r from-pink-500 to-rose-500 text-white text-center py-3 rounded-xl font-bold"
                  >
                    Apply Online
                  </Link>
                  <Link
                    to="/contact"
                    onClick={() => setIsOpen(false)}
                    className="block w-full bg-white/10 text-white text-center py-3 rounded-xl font-semibold border border-white/20"
                  >
                    Schedule Visit
                  </Link>
                </div>
              </div>

              {primaryPhone && (
                <div className="p-4 bg-blue-800/30 rounded-xl text-sm text-blue-100">
                  Admissions: {primaryPhone}
                </div>
              )}

              {tagline && (
                <div className="mt-8 pt-6 border-t border-white/10 text-center">
                  <p className="text-xs text-blue-200/70 italic">&ldquo;{tagline}&rdquo;</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className={`transition-all duration-300 ${scrolled ? 'h-16' : 'h-[68px] md:h-[76px]'}`} />
    </>
  );
};

export default Navbar;
