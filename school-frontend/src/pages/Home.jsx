import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion as Motion, useInView } from 'framer-motion';
import {
  CalendarDays,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
} from 'lucide-react';
import { announcementsApi, resolveMediaUrl } from '../services/api';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { renderIcon } from '../utils/iconMap';
import { stripEmojis } from '../utils/text';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { readSwrCache, writeSwrCache, fetchWithDedupe } from '../utils/swrCache';

const Home = () => {
  const { settings, loading: settingsLoading } = useSiteSettings();
  const [announcements, setAnnouncements] = useState(() => readSwrCache('public_announcements') || []);
  const [loading, setLoading] = useState(() => !readSwrCache('public_announcements'));
  const [error, setError] = useState(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [loadedSlides, setLoadedSlides] = useState({});
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const autoPlayRef = useRef(null);

  const heroRef = useRef(null);
  const heroInView = useInView(heroRef, { once: true, margin: '-100px' });
  const navigate = useNavigate();

  const homepage = settings?.homepage || {};
  const heroImages = homepage.heroImages || [];
  const stats = homepage.stats || [];
  const features = homepage.features || [];
  const amenities = homepage.amenities || [];
  const quickLinks = homepage.quickLinks || [];

  const goTo = (path) => {
    navigate(path);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  };

  const fetchAnnouncements = async () => {
    try {
      if (!readSwrCache('public_announcements')) setLoading(true);
      setError(null);
      const res = await fetchWithDedupe('public_announcements', () => announcementsApi.getAll({ limit: 6 }));
      const list = res.data?.data || [];
      writeSwrCache('public_announcements', list);
      setAnnouncements(list);
    } catch (err) {
      if (!readSwrCache('public_announcements')) {
        setError(err.response?.data?.error || 'Failed to load announcements');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  useEffect(() => {
    if (isAutoPlaying && heroImages.length > 1) {
      autoPlayRef.current = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % heroImages.length);
      }, 8000);
    }
    return () => {
      if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    };
  }, [isAutoPlaying, heroImages.length]);

  const nextSlide = () => {
    if (!heroImages.length) return;
    setCurrentSlide((prev) => (prev + 1) % heroImages.length);
  };

  const prevSlide = () => {
    if (!heroImages.length) return;
    setCurrentSlide((prev) => (prev - 1 + heroImages.length) % heroImages.length);
  };

  const amenityAccent = {
    green: 'from-green-500/20 via-emerald-500/15 to-cyan-500/20',
    rose: 'from-rose-500/20 via-red-500/15 to-orange-500/20',
    sky: 'from-sky-500/20 via-cyan-500/15 to-blue-500/20',
    indigo: 'from-indigo-500/20 via-blue-500/15 to-slate-500/20',
    amber: 'from-amber-500/20 via-yellow-500/15 to-lime-500/20',
    emerald: 'from-emerald-500/20 via-teal-500/15 to-green-500/20',
  };

  const quickColor = {
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    purple: 'bg-purple-50 text-purple-700 border-purple-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
  };

  return (
    <div className="min-h-screen bg-transparent overflow-x-hidden">
      {/* Hero Carousel */}
      <section ref={heroRef} className="relative min-h-[460px] h-[72vh] sm:h-[78vh] lg:h-[85vh] max-h-[780px] overflow-hidden bg-slate-900">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-900 to-purple-900">
          {heroImages.map((img, index) => {
            const nextIndex = heroImages.length ? (currentSlide + 1) % heroImages.length : 0;
            const shouldMount =
              index === currentSlide || index === nextIndex || Boolean(loadedSlides[index]);
            if (!shouldMount) return null;

            const isLoaded = Boolean(loadedSlides[index]);
            return (
              <div
                key={img.url || index}
                className={`absolute inset-0 transition-all duration-1000 ease-in-out transform ${
                  index === currentSlide ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
                }`}
              >
                <img
                  src={resolveMediaUrl(img.url, { width: 1440 })}
                  alt={img.caption || ''}
                  loading={index === 0 ? 'eager' : 'lazy'}
                  fetchPriority={index === 0 ? 'high' : 'low'}
                  decoding="async"
                  onLoad={() => setLoadedSlides((prev) => (prev[index] ? prev : { ...prev, [index]: true }))}
                  className={`w-full h-full object-cover transition-opacity duration-700 ${
                    index === 0 || isLoaded ? 'opacity-100' : 'opacity-0'
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-blue-900/75 to-purple-900/55" />
              </div>
            );
          })}
        </div>

        <div className="relative z-10 container max-w-7xl mx-auto px-4 sm:px-6 h-full flex flex-col justify-center">
          <Motion.div
            className="max-w-3xl pr-8 sm:pr-0"
            initial={{ opacity: 0, y: 40 }}
            animate={heroInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7 }}
          >
            {heroImages.length > 1 && (
              <div className="mb-6 flex items-center space-x-2">
                {heroImages.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentSlide(index)}
                    className={`h-3 rounded-full transition-all duration-500 ${
                      index === currentSlide ? 'bg-yellow-400 w-8' : 'bg-white/50 w-3 hover:bg-white/80'
                    }`}
                    aria-label={`Slide ${index + 1}`}
                  />
                ))}
              </div>
            )}

            <h1 className="text-3xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold mb-4 sm:mb-6 text-white leading-tight">
              {homepage.heroHeading || settings?.schoolName || 'KBS Public School'}
              {homepage.heroHighlight && (
                <span className="block text-yellow-400 mt-1.5 sm:mt-2">{homepage.heroHighlight}</span>
              )}
            </h1>

            {homepage.heroDescription && (
              <p className="text-sm sm:text-lg lg:text-xl mb-6 sm:mb-8 text-white/90 max-w-2xl leading-relaxed">
                {homepage.heroDescription}
              </p>
            )}

            <div className="flex flex-wrap gap-3 sm:gap-4">
              <Link
                to="/admissions"
                onClick={(e) => {
                  e.preventDefault();
                  goTo('/admissions');
                }}
                className="bg-gradient-to-r from-yellow-500 to-amber-500 text-gray-900 px-5 sm:px-8 py-2.5 sm:py-4 rounded-lg text-sm sm:text-base font-bold hover:from-yellow-600 hover:to-amber-600 transition flex items-center group"
              >
                Start Your Journey
                <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" size={18} />
              </Link>
              <Link
                to="/about"
                onClick={(e) => {
                  e.preventDefault();
                  goTo('/about');
                }}
                className="bg-transparent border-2 border-white/80 text-white px-5 sm:px-8 py-2.5 sm:py-4 rounded-lg text-sm sm:text-base font-semibold hover:bg-white hover:text-gray-900 transition"
              >
                Explore Our School
              </Link>
            </div>
          </Motion.div>
        </div>

        {heroImages.length > 1 && (
          <>
            <button
              onClick={prevSlide}
              className="hidden sm:flex absolute left-4 md:left-8 top-1/2 -translate-y-1/2 bg-black/30 hover:bg-black/50 text-white p-3 rounded-full z-20"
              aria-label="Previous slide"
            >
              <ChevronLeft size={24} />
            </button>
            <button
              onClick={nextSlide}
              className="hidden sm:flex absolute right-4 md:right-8 top-1/2 -translate-y-1/2 bg-black/30 hover:bg-black/50 text-white p-3 rounded-full z-20"
              aria-label="Next slide"
            >
              <ChevronRight size={24} />
            </button>
            <button
              onClick={() => setIsAutoPlaying(!isAutoPlaying)}
              className="absolute bottom-4 sm:bottom-8 right-4 sm:right-8 bg-black/30 hover:bg-black/50 text-white p-2.5 sm:p-3 rounded-full z-20"
              aria-label={isAutoPlaying ? 'Pause slideshow' : 'Play slideshow'}
            >
              {isAutoPlaying ? <Pause size={18} /> : <Play size={18} />}
            </button>
            <div className="absolute bottom-4 sm:bottom-8 left-4 sm:left-8 text-white/80 text-xs sm:text-sm bg-black/30 px-3 py-1 rounded-full z-20">
              {currentSlide + 1} / {heroImages.length}
            </div>
          </>
        )}
      </section>

      {/* Latest Announcements */}
      <section className="py-12 md:py-16 bg-sky-50/55 backdrop-blur-[2px]">
        <div className="container max-w-7xl mx-auto px-4 sm:px-6">
          <div className="mb-10">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-blue-500">Updates</p>
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mt-1">
              Latest Announcements
            </h2>
            <p className="text-slate-600 mt-2 text-sm md:text-base">
              Stay updated with school news, events, and important notices.
            </p>
          </div>

          {loading ? (
            <LoadingSpinner compact label="Loading announcements..." />
          ) : error ? (
            <div className="bg-red-50 text-red-700 p-6 rounded-xl max-w-md mx-auto text-center">
              <p className="font-semibold">{error}</p>
              <button
                onClick={fetchAnnouncements}
                className="mt-3 bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-semibold"
              >
                Try Again
              </button>
            </div>
          ) : announcements.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 mb-8">
                {announcements.slice(0, 3).map((ann) => (
                  <div
                    key={ann._id}
                    className="group relative overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                  >
                    <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-500 via-sky-400 to-purple-500" />
                    <div className="p-6">
                      <div className="flex items-center mb-4 gap-2">
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full capitalize bg-blue-100 text-blue-800">
                          {ann.type || 'general'}
                        </span>
                        <span className="ml-auto text-slate-500 text-xs flex items-center">
                          <CalendarDays size={12} className="mr-1" />
                          {new Date(ann.publishedAt || ann.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold mb-2 text-slate-900 line-clamp-2">
                        {stripEmojis(ann.title)}
                      </h3>
                      <p className="text-slate-600 text-sm line-clamp-3">{stripEmojis(ann.body)}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="text-center">
                <Link
                  to="/announcements"
                  className="inline-flex items-center px-6 py-3 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition"
                >
                  View all announcements ({announcements.length})
                </Link>
              </div>
            </>
          ) : (
            <div className="text-center py-10 text-slate-500 text-sm">
              No announcements published at the moment.
            </div>
          )}
        </div>
      </section>

      {/* Loading State for School Sections When Uncached */}
      {settingsLoading && !settings && (
        <section className="py-10 bg-sky-50/50 backdrop-blur-[2px]">
          <div className="container max-w-7xl mx-auto px-4 sm:px-6">
            <LoadingSpinner compact label="Loading school profile & campus highlights..." />
          </div>
        </section>
      )}

      {/* Why Choose Us */}
      {features.length > 0 && (
        <section className="py-12 md:py-16 bg-blue-50/35">
          <div className="container max-w-7xl mx-auto px-4 sm:px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-10 text-gray-800">
              Why Parents Choose {settings?.schoolName || 'Our School'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, index) => (
                <div
                  key={index}
                  className="text-center p-6 bg-white rounded-xl shadow-lg hover:shadow-xl transition hover:-translate-y-1"
                >
                  <div className="bg-blue-50 text-blue-600 w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4">
                    {renderIcon(feature.iconKey, { size: 24 })}
                  </div>
                  <h3 className="text-lg font-bold mb-2 text-gray-800">{feature.title}</h3>
                  <p className="text-gray-600 text-sm">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Amenities */}
      {amenities.length > 0 && (
        <section className="py-12 md:py-16 bg-slate-900">
          <div className="container max-w-7xl mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mx-auto text-center mb-10">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-sky-400">
                Our Amenities
              </p>
              <h2 className="mt-2 text-2xl md:text-3xl font-bold text-white">
                Comprehensive facilities designed for student success
              </h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {amenities.map((item, index) => (
                <div
                  key={index}
                  className="group relative overflow-hidden rounded-2xl bg-slate-800/80 border border-slate-700 hover:border-sky-500/60 transition"
                >
                  <div
                    className={`absolute inset-0 opacity-0 group-hover:opacity-100 bg-gradient-to-br ${
                      amenityAccent[item.colorKey] || amenityAccent.green
                    } transition-opacity`}
                  />
                  <div className="relative p-6">
                    <div className="inline-flex items-center justify-center rounded-xl w-12 h-12 mb-4 bg-white/10 text-sky-300">
                      {renderIcon(item.iconKey, { size: 22 })}
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-1.5">{item.title}</h3>
                    <p className="text-sm text-slate-300">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Stats */}
      {stats.length > 0 && (
        <section className="py-14 bg-sky-50/50 backdrop-blur-[2px]">
          <div className="container max-w-7xl mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mx-auto text-center mb-10">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-blue-500">
                Our Impact in Numbers
              </p>
              <h2 className="mt-2 text-2xl md:text-3xl font-extrabold text-slate-900">
                A thriving, growing school community
              </h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {stats.map((stat, index) => (
                <div
                  key={index}
                  className="text-center p-6 rounded-2xl bg-white border border-slate-100 shadow-md"
                >
                  <div className="mb-3 flex justify-center">
                    <div className="p-3 rounded-full bg-blue-50 text-blue-600">
                      {renderIcon(stat.iconKey, { size: 28 })}
                    </div>
                  </div>
                  <div className="text-2xl md:text-3xl font-extrabold text-slate-900 mb-1">
                    {stat.value}
                  </div>
                  <div className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Quick Access */}
      {quickLinks.length > 0 && (
        <section className="py-12 md:py-16 bg-transparent">
          <div className="container max-w-7xl mx-auto px-4 sm:px-6">
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-10 text-gray-800">
              Quick Access
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {quickLinks.map((link, index) => {
                const cls = quickColor[link.colorKey] || quickColor.blue;
                return (
                  <Link
                    key={index}
                    to={link.link}
                    onClick={(e) => {
                      e.preventDefault();
                      goTo(link.link);
                    }}
                    className="group flex flex-col h-full bg-white p-6 rounded-2xl shadow-md hover:shadow-xl border border-slate-100 transition hover:-translate-y-1"
                  >
                    <div className={`inline-flex items-center justify-center p-3 rounded-xl mb-4 w-12 h-12 ${cls}`}>
                      {renderIcon(link.iconKey, { size: 24 })}
                    </div>
                    <h3 className="text-lg font-bold mb-2 text-gray-800">{link.title}</h3>
                    <p className="text-gray-500 text-sm flex-grow">{link.description}</p>
                    <span className="mt-4 text-blue-700 font-semibold text-sm flex items-center">
                      Explore <ArrowRight className="ml-2" size={16} />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      {!settingsLoading && (
        <section className="py-12 md:py-20 text-white bg-gradient-to-r from-blue-800 to-purple-800">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              {homepage.ctaTitle || 'Ready to Join Our Community?'}
            </h2>
            {homepage.ctaDescription && (
              <p className="text-lg mb-8 text-blue-100 max-w-2xl mx-auto">
                {homepage.ctaDescription}
              </p>
            )}
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                to="/admissions"
                className="bg-gradient-to-r from-yellow-500 to-amber-500 text-gray-900 px-8 py-3 rounded-lg font-bold"
              >
                Apply Now
              </Link>
              <Link
                to="/contact"
                className="border-2 border-white/80 text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-gray-900 transition"
              >
                Contact Admissions
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;
