import { useCallback, useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, X, CalendarDays, MapPin, Image as ImageIcon } from 'lucide-react';
import { eventsApi, galleryApi } from '../../services/api';
import ImageUploader from '../../components/admin/ImageUploader';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import ToastBanner from '../../components/admin/ToastBanner';
import PageHeader from '../../components/admin/PageHeader';
import SearchBar from '../../components/admin/SearchBar';
import DataTable from '../../components/admin/DataTable';
import FormField from '../../components/admin/FormField';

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
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [coverFile, setCoverFile] = useState(null);
  const [removeCover, setRemoveCover] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [notice, setNotice] = useState(null);

  const fetchData = useCallback(async () => {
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
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filtered = events.filter((ev) => {
    if (statusFilter !== 'all' && ev.status !== statusFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        ev.title?.toLowerCase().includes(q) ||
        ev.venue?.toLowerCase().includes(q) ||
        ev.category?.toLowerCase().includes(q)
      );
    }
    return true;
  });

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

  const columns = [
    {
      key: 'title',
      label: 'Event',
      render: (ev) => (
        <div>
          <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
            <span className="font-bold text-slate-900">{ev.title}</span>
            {ev.isFeatured && (
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-800">
                Featured
              </span>
            )}
            {!ev.isPublished && (
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                Draft
              </span>
            )}
          </div>
          {ev.venue && (
            <p className="text-xs text-slate-500 flex items-center gap-1">
              <MapPin size={12} /> {ev.venue}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'category',
      label: 'Category',
      render: (ev) => (
        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
          {ev.category}
        </span>
      ),
    },
    {
      key: 'eventDate',
      label: 'Date & Time',
      render: (ev) => (
        <div className="text-xs text-slate-600">
          <p className="font-semibold text-slate-800">{new Date(ev.eventDate).toLocaleDateString()}</p>
          {ev.timeLabel && <p className="text-slate-400">{ev.timeLabel}</p>}
        </div>
      ),
    },
    {
      key: 'album',
      label: 'Linked Album',
      render: (ev) =>
        ev.galleryAlbumId ? (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
            <ImageIcon size={13} /> {ev.galleryAlbumId.title}
          </span>
        ) : (
          <span className="text-xs text-slate-400">—</span>
        ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (ev) => (
        <span
          className={`px-2.5 py-1 rounded-full text-xs font-bold capitalize ${
            ev.status === 'upcoming'
              ? 'bg-emerald-50 text-emerald-700'
              : ev.status === 'completed'
              ? 'bg-blue-50 text-blue-700'
              : 'bg-red-50 text-red-700'
          }`}
        >
          {ev.status}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (ev) => (
        <div className="inline-flex items-center gap-1">
          <button type="button" onClick={() => openEdit(ev)} className="p-2 rounded-lg text-blue-600 hover:bg-blue-50">
            <Edit3 size={16} />
          </button>
          <button type="button" onClick={() => setConfirmDelete(ev)} className="p-2 rounded-lg text-red-600 hover:bg-red-50">
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="School Events"
        subtitle="Manage upcoming and completed events and link them directly to Gallery photo albums"
        badge={`${events.length} events`}
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold shadow-sm"
          >
            <Plus size={16} />
            Add Event
          </button>
        }
      />

      <ToastBanner notice={notice} onDismiss={() => setNotice(null)} />

      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search events by title, venue, or category..."
        filters={
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium"
          >
            <option value="all">All Statuses</option>
            <option value="upcoming">Upcoming</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        }
      />

      <DataTable
        columns={columns}
        data={filtered}
        loading={loading}
        loadingText="Loading events..."
        emptyState={{
          icon: CalendarDays,
          title: 'No events found',
          description: 'Create an upcoming or completed event for the school calendar.',
        }}
      />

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

              <FormField
                label="Event Title"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <FormField
                  label="Event Date"
                  required
                  type="date"
                  value={form.eventDate}
                  onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                />
                <FormField
                  label="Time"
                  placeholder="9:00 AM - 1:00 PM"
                  value={form.timeLabel}
                  onChange={(e) => setForm({ ...form, timeLabel: e.target.value })}
                />
                <FormField
                  label="Venue"
                  value={form.venue}
                  onChange={(e) => setForm({ ...form, venue: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <FormField label="Category">
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm"
                  >
                    {['Academic', 'Holiday', 'PTM', 'Competition', 'Celebration', 'Ceremony', 'Observation', 'Sports', 'Cultural', 'Other'].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </FormField>
                <FormField label="Status">
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm"
                  >
                    <option value="upcoming">Upcoming</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </FormField>
                <FormField label="Linked Gallery Album">
                  <select
                    value={form.galleryAlbumId}
                    onChange={(e) => setForm({ ...form, galleryAlbumId: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm"
                  >
                    <option value="">None</option>
                    {albums.map((a) => (
                      <option key={a._id} value={a._id}>{a.title}</option>
                    ))}
                  </select>
                </FormField>
              </div>

              <FormField
                as="textarea"
                label="Description"
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  label="Registration Info"
                  value={form.registrationInfo}
                  onChange={(e) => setForm({ ...form, registrationInfo: e.target.value })}
                />
                <FormField
                  label="External Link (Optional)"
                  type="url"
                  value={form.externalLink}
                  onChange={(e) => setForm({ ...form, externalLink: e.target.value })}
                />
              </div>

              <div className="flex flex-wrap gap-5 pt-1">
                <FormField
                  as="checkbox"
                  label="Published"
                  checked={form.isPublished}
                  onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                />
                <FormField
                  as="checkbox"
                  label="Featured"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                />
                <FormField
                  as="checkbox"
                  label="Highlight"
                  checked={form.highlight}
                  onChange={(e) => setForm({ ...form, highlight: e.target.checked })}
                />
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
