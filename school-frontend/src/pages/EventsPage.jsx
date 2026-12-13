import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  MapPin,
  Clock,
  Search,
  Image as ImageIcon,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import { eventsApi, resolveMediaUrl } from '../services/api';
import PageHero from '../components/common/PageHero';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { readSwrCache, writeSwrCache } from '../utils/swrCache';

const EventsPage = () => {
  const [events, setEvents] = useState(() => readSwrCache('public_events') || []);
  const [loading, setLoading] = useState(() => !readSwrCache('public_events'));
  const [tab, setTab] = useState('upcoming'); // upcoming | past | all
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    eventsApi
      .getAll()
      .then((res) => {
        const list = res.data?.data || [];
        setEvents(list);
        writeSwrCache('public_events', list);
      })
      .finally(() => setLoading(false));
  }, []);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const isUpcoming = (ev) => {
    if (ev.status === 'completed') return false;
    if (ev.status === 'upcoming') return true;
    return new Date(ev.eventDate) >= today;
  };

  const categories = ['all', ...new Set(events.map((e) => e.category).filter(Boolean))];

  const filtered = events.filter((ev) => {
    if (tab === 'upcoming' && !isUpcoming(ev)) return false;
    if (tab === 'past' && isUpcoming(ev)) return false;
    if (categoryFilter !== 'all' && ev.category !== categoryFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        ev.title?.toLowerCase().includes(q) ||
        ev.description?.toLowerCase().includes(q) ||
        ev.venue?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const upcomingCount = events.filter(isUpcoming).length;
  const pastCount = events.length - upcomingCount;

  return (
    <div className="min-h-screen bg-transparent pb-20">
      <PageHero
        eyebrow="School Calendar & Activities"
        title="Events &"
        highlight="Celebrations"
        description="Explore upcoming campus activities, examinations, PTMs, and photo memories from past events."
      />

      <div className="relative z-20 container mx-auto px-4 max-w-6xl -mt-8">
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-4 md:p-5 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3.5">
            <div className="grid grid-cols-3 sm:inline-flex gap-1.5 bg-slate-100 p-1 rounded-xl w-full lg:w-auto">
              <button
                type="button"
                onClick={() => setTab('upcoming')}
                className={`px-3 sm:px-4 py-2 rounded-lg text-xs font-bold text-center whitespace-nowrap transition ${
                  tab === 'upcoming' ? 'bg-blue-900 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Upcoming ({upcomingCount})
              </button>
              <button
                type="button"
                onClick={() => setTab('past')}
                className={`px-3 sm:px-4 py-2 rounded-lg text-xs font-bold text-center whitespace-nowrap transition ${
                  tab === 'past' ? 'bg-blue-900 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Past ({pastCount})
              </button>
              <button
                type="button"
                onClick={() => setTab('all')}
                className={`px-3 sm:px-4 py-2 rounded-lg text-xs font-bold text-center whitespace-nowrap transition ${
                  tab === 'all' ? 'bg-blue-900 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All ({events.length})
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto lg:flex-1 lg:justify-end">
              <div className="relative w-full sm:flex-1 lg:max-w-xs">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search events..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white"
                />
              </div>
              <select
                aria-label="Filter events by category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full sm:w-44 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'all' ? 'All Categories' : cat}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading events..." />
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 text-slate-500">
            No events found in this view.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.map((ev) => (
              <div
                key={ev._id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl transition overflow-hidden flex flex-col"
              >
                {ev.coverImage?.url && (
                  <img
                    src={resolveMediaUrl(ev.coverImage.url, { width: 900 })}
                    alt={ev.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-48 object-cover"
                  />
                )}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold capitalize ${
                          isUpcoming(ev)
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {isUpcoming(ev) ? 'Upcoming' : 'Completed'}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700">
                        {ev.category}
                      </span>
                      {ev.isFeatured && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600">
                          <Sparkles size={12} /> Featured
                        </span>
                      )}
                    </div>

                    <h2 className="text-xl font-bold text-slate-900">{ev.title}</h2>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">{ev.description}</p>

                    <div className="mt-4 space-y-1.5 text-xs text-slate-500">
                      <p className="flex items-center gap-1.5">
                        <CalendarDays size={14} className="text-blue-600" />
                        {new Date(ev.eventDate).toLocaleDateString(undefined, {
                          weekday: 'short',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </p>
                      {ev.timeLabel && (
                        <p className="flex items-center gap-1.5">
                          <Clock size={14} className="text-purple-600" />
                          {ev.timeLabel}
                        </p>
                      )}
                      {ev.venue && (
                        <p className="flex items-center gap-1.5">
                          <MapPin size={14} className="text-emerald-600" />
                          {ev.venue}
                        </p>
                      )}
                    </div>

                    {ev.registrationInfo && (
                      <p className="mt-3 text-xs bg-blue-50 text-blue-800 p-2.5 rounded-lg">
                        {ev.registrationInfo}
                      </p>
                    )}
                  </div>

                  {(ev.galleryAlbumId?.slug || ev.externalLink) && (
                    <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-3">
                      {ev.galleryAlbumId?.slug && (
                        <Link
                          to={`/gallery/${ev.galleryAlbumId.slug}`}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-900 text-white text-xs font-bold hover:bg-blue-800"
                        >
                          <ImageIcon size={14} />
                          View Photo Album
                        </Link>
                      )}
                      {ev.externalLink && (
                        <a
                          href={ev.externalLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50"
                        >
                          <ExternalLink size={14} />
                          Details / Register
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default EventsPage;
