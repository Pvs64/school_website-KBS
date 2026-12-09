import { useCallback, useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, X, FileText, Star, Bell } from 'lucide-react';
import { announcementsApi, resolveMediaUrl } from '../../services/api';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import ToastBanner from '../../components/admin/ToastBanner';
import PageHeader from '../../components/admin/PageHeader';
import SearchBar from '../../components/admin/SearchBar';
import DataTable from '../../components/admin/DataTable';
import FormField from '../../components/admin/FormField';

const emptyForm = {
  title: '',
  body: '',
  type: 'news',
  category: 'General',
  priority: 'normal',
  publishedAt: new Date().toISOString().slice(0, 10),
  expiresAt: '',
  isFeatured: false,
  isActive: true,
  status: 'published',
};

const AnnouncementsManagement = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [attachmentFile, setAttachmentFile] = useState(null);
  const [removeAttachment, setRemoveAttachment] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [notice, setNotice] = useState(null);

  const fetchItems = useCallback(async () => {
    try {
      setLoading(true);
      const res = await announcementsApi.getAll({ includeAll: 'true' });
      setItems(res.data?.data || []);
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to load announcements' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const filtered = items.filter((item) => {
    if (typeFilter !== 'all' && item.type !== typeFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        item.title?.toLowerCase().includes(q) ||
        item.body?.toLowerCase().includes(q) ||
        item.category?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setAttachmentFile(null);
    setRemoveAttachment(false);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      title: item.title || '',
      body: item.body || '',
      type: item.type || 'general',
      category: item.category || 'General',
      priority: item.priority || 'normal',
      publishedAt: item.publishedAt ? new Date(item.publishedAt).toISOString().slice(0, 10) : '',
      expiresAt: item.expiresAt ? new Date(item.expiresAt).toISOString().slice(0, 10) : '',
      isFeatured: Boolean(item.isFeatured),
      isActive: item.isActive !== false,
      status: item.status || 'published',
    });
    setAttachmentFile(null);
    setRemoveAttachment(false);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (attachmentFile) fd.append('attachment', attachmentFile);
      else if (removeAttachment) fd.append('removeAttachment', 'true');

      if (editing) {
        await announcementsApi.update(editing._id, fd);
        setNotice({ type: 'success', text: 'Announcement updated.' });
      } else {
        await announcementsApi.create(fd);
        setNotice({ type: 'success', text: 'Announcement created.' });
      }
      setModalOpen(false);
      fetchItems();
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to save announcement' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      await announcementsApi.remove(confirmDelete._id);
      setNotice({ type: 'success', text: 'Announcement deleted.' });
      setConfirmDelete(null);
      fetchItems();
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Delete failed' });
    }
  };

  const columns = [
    {
      key: 'title',
      label: 'Notice',
      render: (item) => (
        <div className="max-w-md">
          <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
            <span className="font-bold text-slate-900">{item.title}</span>
            {item.isFeatured && (
              <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded">
                <Star size={10} /> Featured
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 line-clamp-1">{item.body}</p>
        </div>
      ),
    },
    {
      key: 'type',
      label: 'Type / Category',
      render: (item) => (
        <div className="flex flex-wrap gap-1.5">
          <span className="px-2 py-0.5 rounded-full text-xs font-bold capitalize bg-blue-50 text-blue-700">
            {item.type}
          </span>
          <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
            {item.category}
          </span>
        </div>
      ),
    },
    {
      key: 'dates',
      label: 'Schedule',
      render: (item) => (
        <div className="text-xs text-slate-500">
          <p>{new Date(item.publishedAt || item.createdAt).toLocaleDateString()}</p>
          {item.expiresAt && <p className="text-[11px]">Exp: {new Date(item.expiresAt).toLocaleDateString()}</p>}
        </div>
      ),
    },
    {
      key: 'attachment',
      label: 'File',
      render: (item) =>
        item.attachment?.url ? (
          <a
            href={resolveMediaUrl(item.attachment.url)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
          >
            <FileText size={13} /> File
          </a>
        ) : (
          <span className="text-xs text-slate-400">—</span>
        ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (item) => (
        <span
          className={`px-2.5 py-1 rounded-full text-xs font-bold ${
            item.status === 'published' && item.isActive
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-amber-50 text-amber-800'
          }`}
        >
          {item.status === 'draft' ? 'Draft' : item.isActive ? 'Published' : 'Inactive'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (item) => (
        <div className="inline-flex items-center gap-1">
          <button type="button" onClick={() => openEdit(item)} className="p-2 rounded-lg text-blue-600 hover:bg-blue-50">
            <Edit3 size={16} />
          </button>
          <button type="button" onClick={() => setConfirmDelete(item)} className="p-2 rounded-lg text-red-600 hover:bg-red-50">
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Announcements & Notices"
        subtitle="Manage school circulars, news, holidays, expiry dates, and downloadable PDF attachments"
        badge={`${items.length} notices`}
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold shadow-sm"
          >
            <Plus size={16} />
            New Announcement
          </button>
        }
      />

      <ToastBanner notice={notice} onDismiss={() => setNotice(null)} />

      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search circulars by title, body, or category..."
        filters={
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium"
          >
            <option value="all">All Types</option>
            {['news', 'academic', 'event', 'holiday', 'general'].map((t) => (
              <option key={t} value={t} className="capitalize">{t}</option>
            ))}
          </select>
        }
      />

      <DataTable
        columns={columns}
        data={filtered}
        loading={loading}
        loadingText="Loading announcements..."
        emptyState={{
          icon: Bell,
          title: 'No announcements found',
          description: 'Post news, exam notices, or holiday circulars for parents and students.',
        }}
      />

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <h3 className="text-lg font-bold text-slate-900">
                {editing ? 'Edit Announcement' : 'New Announcement'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 text-slate-400">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <FormField
                label="Title"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />

              <FormField
                as="textarea"
                label="Message / Details"
                required
                rows={4}
                value={form.body}
                onChange={(e) => setForm({ ...form, body: e.target.value })}
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <FormField label="Type">
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm"
                  >
                    {['news', 'academic', 'event', 'holiday', 'general'].map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </FormField>
                <FormField
                  label="Category"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                />
                <FormField label="Priority">
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm"
                  >
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </FormField>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <FormField
                  label="Publish Date"
                  type="date"
                  value={form.publishedAt}
                  onChange={(e) => setForm({ ...form, publishedAt: e.target.value })}
                />
                <FormField
                  label="Expiry Date (Optional)"
                  type="date"
                  value={form.expiresAt}
                  onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
                />
                <FormField label="Status">
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </FormField>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Attachment (PDF / Image, max 10MB)
                </label>
                {editing?.attachment?.url && !removeAttachment && !attachmentFile && (
                  <div className="flex items-center justify-between bg-slate-50 px-3 py-2 rounded-xl mb-2 text-xs border border-slate-200">
                    <span>Current: {editing.attachment.name || 'Attachment'}</span>
                    <button
                      type="button"
                      onClick={() => setRemoveAttachment(true)}
                      className="text-red-600 font-semibold"
                    >
                      Remove
                    </button>
                  </div>
                )}
                <input
                  type="file"
                  accept="application/pdf,image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    setAttachmentFile(e.target.files?.[0] || null);
                    setRemoveAttachment(false);
                  }}
                  className="text-xs text-slate-600"
                />
              </div>

              <div className="flex flex-wrap gap-5 pt-1">
                <FormField
                  as="checkbox"
                  label="Active"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                />
                <FormField
                  as="checkbox"
                  label="Featured (Highlight in Ticker)"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold disabled:opacity-60">
                  {saving ? 'Saving...' : 'Save Announcement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(confirmDelete)}
        title="Delete Announcement"
        message={`Delete "${confirmDelete?.title}"?`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
};

export default AnnouncementsManagement;
