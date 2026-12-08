import { useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, X, CalendarDays, MapPin, Image as ImageIcon } from 'lucide-react';
import { eventsApi, galleryApi } from '../../services/api';
import ImageUploader from '../../components/admin/ImageUploader';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import ToastBanner from '../../components/admin/ToastBanner';

const emptyForm = {
  title: '',
  description: '',
  eventDate: new Date().toISOString().slice(0, 10),
  timeLabel: '',
  venue: '',
  category: 'Academic',
  registrationInfo: '',
  externalLink: '',
  status: 'upcoming',
  highlight: false,
  isPublished: true,
  isFeatured: false,
  galleryAlbumId: '',
};

const EventsManagement = () => {
  const [events, setEvents] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [coverFile, setCoverFile] = useState(null);
  const [removeCover, setRemoveCover] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [notice, setNotice] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [evRes, albRes] = await Promise.all([
        eventsApi.getAll({ includeAll: 'true' }),
        galleryApi.getAll({ includeAll: 'true' }),
      ]);
      setEvents(evRes.data?.data || []);
      setAlbums(albRes.data?.data || []);
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to load events' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setCoverFile(null);
    setRemoveCover(false);
    setModalOpen(true);
  };

  const openEdit = (ev) => {
    setEditing(ev);
    setForm({
      title: ev.title || '',
      description: ev.description || '',
      eventDate: ev.eventDate ? new Date(ev.eventDate).toISOString().slice(0, 10) : '',
      timeLabel: ev.timeLabel || '',
      venue: ev.venue || '',
      category: ev.category || 'Academic',
      registrationInfo: ev.registrationInfo || '',
      externalLink: ev.externalLink || '',
      status: ev.status || 'upcoming',
      highlight: Boolean(ev.highlight),
      isPublished: ev.isPublished !== false,
      isFeatured: Boolean(ev.isFeatured),
      galleryAlbumId: ev.galleryAlbumId?._id || ev.galleryAlbumId || '',
    });
    setCoverFile(null);
    setRemoveCover(false);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (coverFile) fd.append('coverImage', coverFile);
      else if (removeCover) fd.append('removeCover', 'true');

      if (editing) {
        await eventsApi.update(editing._id, fd);
        setNotice({ type: 'success', text: `Updated event "${form.title}".` });
      } else {
        await eventsApi.create(fd);
        setNotice({ type: 'success', text: `Created event "${form.title}".` });
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to save event' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      await eventsApi.remove(confirmDelete._id);
      setNotice({ type: 'success', text: `Deleted event "${confirmDelete.title}".` });
      setConfirmDelete(null);
      fetchData();
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Delete failed' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">School Events</h2>
          <p className="text-sm text-slate-500">Manage upcoming and completed events and link them to Gallery photo albums</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold"
        >
          <Plus size={16} />
          Add Event
        </button>
      </div>

      <ToastBanner notice={notice} onDismiss={() => setNotice(null)} />

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading events...</div>
        ) : events.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">No events created yet.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {events.map((ev) => (
              <div key={ev._id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold capitalize ${
                        ev.status === 'upcoming'
                          ? 'bg-emerald-50 text-emerald-700'
                          : ev.status === 'completed'
                          ? 'bg-blue-50 text-blue-700'
                          : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {ev.status}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                      {ev.category}
                    </span>
                    {!ev.isPublished && (
                      <span className="px-2 py-0.5 rounded text-xs font-semibold bg-amber-100 text-amber-800">
                        Draft
                      </span>
                    )}
                    {ev.isFeatured && (
                      <span className="px-2 py-0.5 rounded text-xs font-semibold bg-purple-100 text-purple-800">
                        Featured
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{ev.title}</h3>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <CalendarDays size={13} />
                      {new Date(ev.eventDate).toLocaleDateString()} {ev.timeLabel ? `(${ev.timeLabel})` : ''}
                    </span>
                    {ev.venue && (
                      <span className="flex items-center gap-1">
                        <MapPin size={13} />
                        {ev.venue}
                      </span>
                    )}
                    {ev.galleryAlbumId && (
                      <span className="flex items-center gap-1 text-blue-600 font-semibold">
                        <ImageIcon size={13} />
                        Album: {ev.galleryAlbumId.title}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 self-end md:self-center">
                  <button type="button" onClick={() => openEdit(ev)} className="p-2 rounded-lg text-blue-600 hover:bg-blue-50">
                    <Edit3 size={16} />
                  </button>
                  <button type="button" onClick={() => setConfirmDelete(ev)} className="p-2 rounded-lg text-red-600 hover:bg-red-50">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <h3 className="text-lg font-bold text-slate-900">{editing ? 'Edit Event' : 'Create Event'}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 text-slate-400">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <ImageUploader
                label="Event Cover Image (Optional)"
                currentUrl={!removeCover ? editing?.coverImage?.url : ''}
                onSelectFile={(f) => {
                  setCoverFile(f);
                  setRemoveCover(false);
                }}
                onRemove={() => {
                  setCoverFile(null);
                  setRemoveCover(true);
                }}
              />

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Event Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Event Date *</label>
                  <input
                    type="date"
                    required
                    value={form.eventDate}
                    onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Time</label>
                  <input
                    type="text"
                    placeholder="9:00 AM - 1:00 PM"
                    value={form.timeLabel}
                    onChange={(e) => setForm({ ...form, timeLabel: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Venue</label>
                  <input
                    type="text"
                    value={form.venue}
                    onChange={(e) => setForm({ ...form, venue: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  >
                    {['Academic', 'Holiday', 'PTM', 'Competition', 'Celebration', 'Ceremony', 'Observation', 'Sports', 'Cultural', 'Other'].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  >
                    <option value="upcoming">Upcoming</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Linked Gallery Album</label>
                  <select
                    value={form.galleryAlbumId}
                    onChange={(e) => setForm({ ...form, galleryAlbumId: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  >
                    <option value="">None</option>
                    {albums.map((a) => (
                      <option key={a._id} value={a._id}>{a.title}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Registration Info</label>
                  <input
                    type="text"
                    value={form.registrationInfo}
                    onChange={(e) => setForm({ ...form, registrationInfo: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">External Link (Optional)</label>
                  <input
                    type="url"
                    value={form.externalLink}
                    onChange={(e) => setForm({ ...form, externalLink: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-5 pt-1">
                <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                  <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} />
                  Published
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                  <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} />
                  Featured
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                  <input type="checkbox" checked={form.highlight} onChange={(e) => setForm({ ...form, highlight: e.target.checked })} />
                  Highlight
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold disabled:opacity-60">
                  {saving ? 'Saving...' : 'Save Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(confirmDelete)}
        title="Delete Event"
        message={`Permanently delete "${confirmDelete?.title}"?`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
};

export default EventsManagement;
