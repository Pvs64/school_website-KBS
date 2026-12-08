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

const EventsPage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('upcoming'); // upcoming | past | all
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    eventsApi
      .getAll()
      .then((res) => setEvents(res.data?.data || []))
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
    <div className="min-h-screen bg-slate-50 pb-20">
      <section className="bg-gradient-to-r from-blue-900 via-indigo-900 to-purple-900 text-white py-14 md:py-20">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-white/10 text-blue-200 text-xs font-semibold uppercase tracking-wider mb-4 border border-white/10">
            <CalendarDays size={14} className="mr-2 text-yellow-300" />
            School Calendar &amp; Activities
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4">
            Events &amp;{' '}
            <span className="bg-gradient-to-r from-yellow-300 to-amber-400 bg-clip-text text-transparent">
              Celebrations
            </span>
          </h1>
          <p className="text-blue-100 text-sm md:text-base">
            Explore upcoming campus activities, examinations, PTMs, and photo memories from past events.
          </p>
        </div>
      </section>

      <div className="container mx-auto px-4 max-w-6xl -mt-6">
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-4 md:p-5 mb-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex gap-2 bg-slate-100 p-1 rounded-xl">
              <button
                onClick={() => setTab('upcoming')}
                className={`px-4 py-2 rounded-lg text-xs font-bold ${
                  tab === 'upcoming' ? 'bg-blue-900 text-white' : 'text-slate-600'
                }`}
              >
                Upcoming ({upcomingCount})
              </button>
              <button
                onClick={() => setTab('past')}
                className={`px-4 py-2 rounded-lg text-xs font-bold ${
                  tab === 'past' ? 'bg-blue-900 text-white' : 'text-slate-600'
                }`}
              >
                Past Events ({pastCount})
              </button>
              <button
                onClick={() => setTab('all')}
                className={`px-4 py-2 rounded-lg text-xs font-bold ${
                  tab === 'all' ? 'bg-blue-900 text-white' : 'text-slate-600'
                }`}
              >
                All ({events.length})
              </button>
            </div>

            <div className="flex flex-wrap gap-3 flex-1 justify-end">
              <div className="relative min-w-[220px]">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search events..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
              </div>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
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
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-10 w-10 border-2 border-blue-200 border-t-blue-700" />
          </div>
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
                    src={resolveMediaUrl(ev.coverImage.url)}
                    alt={ev.title}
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
