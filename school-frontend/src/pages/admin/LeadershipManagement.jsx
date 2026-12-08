import { useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, X, Eye, EyeOff } from 'lucide-react';
import { leadershipApi, resolveMediaUrl } from '../../services/api';
import ImageUploader from '../../components/admin/ImageUploader';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import ToastBanner from '../../components/admin/ToastBanner';

const emptyForm = {
  name: '',
  roleLabel: '',
  designation: '',
  qualifications: '',
  experience: '',
  message: '',
  sinceLabel: '',
  align: 'left',
  displayOrder: 0,
  isVisible: true,
};

const LeadershipManagement = () => {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [photoFile, setPhotoFile] = useState(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [notice, setNotice] = useState(null);

  const fetchProfiles = async () => {
    try {
      setLoading(true);
      const res = await leadershipApi.getAll({ includeAll: 'true' });
      setProfiles(res.data?.data || []);
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to load leadership profiles' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfiles();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, displayOrder: profiles.length + 1 });
    setPhotoFile(null);
    setRemovePhoto(false);
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      name: p.name || '',
      roleLabel: p.roleLabel || '',
      designation: p.designation || '',
      qualifications: p.qualifications || '',
      experience: p.experience || '',
      message: p.message || '',
      sinceLabel: p.sinceLabel || '',
      align: p.align || 'left',
      displayOrder: p.displayOrder ?? 0,
      isVisible: p.isVisible !== false,
    });
    setPhotoFile(null);
    setRemovePhoto(false);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (photoFile) fd.append('photo', photoFile);
      else if (removePhoto) fd.append('removePhoto', 'true');

      if (editing) {
        await leadershipApi.update(editing._id, fd);
        setNotice({ type: 'success', text: `Updated profile for "${form.name}".` });
      } else {
        await leadershipApi.create(fd);
        setNotice({ type: 'success', text: `Added profile for "${form.name}".` });
      }
      setModalOpen(false);
      fetchProfiles();
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to save profile' });
    } finally {
      setSaving(false);
    }
  };

  const toggleVisibility = async (p) => {
    try {
      await leadershipApi.update(p._id, { isVisible: !p.isVisible });
      fetchProfiles();
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to toggle visibility' });
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      await leadershipApi.remove(confirmDelete._id);
      setNotice({ type: 'success', text: `Deleted "${confirmDelete.name}".` });
      setConfirmDelete(null);
      fetchProfiles();
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to delete profile' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">Guiding Minds (Leadership)</h2>
          <p className="text-sm text-slate-500">Manage Chairman, Manager, Principal, Vice Principal & Director profiles shown on About page</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold"
        >
          <Plus size={16} />
          Add Profile
        </button>
      </div>

      <ToastBanner notice={notice} onDismiss={() => setNotice(null)} />

      {loading ? (
        <div className="bg-white rounded-2xl p-10 text-center text-sm text-slate-500 border border-slate-200">
          Loading leadership profiles...
        </div>
      ) : (
        <div className="space-y-4">
          {profiles.map((p) => (
            <div
              key={p._id}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col md:flex-row gap-5 items-start"
            >
              {p.photo?.url ? (
                <img
                  src={resolveMediaUrl(p.photo.url)}
                  alt={p.name}
                  className="w-20 h-20 rounded-2xl object-cover border border-slate-200 flex-shrink-0"
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-blue-100 text-blue-700 font-bold text-xl flex items-center justify-center flex-shrink-0">
                  {p.name?.[0]}
                </div>
              )}

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-600">{p.roleLabel}</span>
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600">Order: {p.displayOrder}</span>
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600 capitalize">Align: {p.align}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">{p.name}</h3>
                <p className="text-xs font-semibold text-slate-500 mb-2">
                  {p.designation} {p.qualifications ? `• ${p.qualifications}` : ''} {p.experience ? `• ${p.experience}` : ''}
                </p>
                <p className="text-sm text-slate-600 line-clamp-3">{p.message}</p>
              </div>

              <div className="flex items-center gap-2 self-end md:self-center">
                <button
                  type="button"
                  onClick={() => toggleVisibility(p)}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold ${
                    p.isVisible ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {p.isVisible ? <Eye size={13} /> : <EyeOff size={13} />}
                  {p.isVisible ? 'Visible' : 'Hidden'}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(p)}
                  className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                >
                  <Edit3 size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(p)}
                  className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <h3 className="text-lg font-bold text-slate-900">
                {editing ? 'Edit Leadership Profile' : 'Add Leadership Profile'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 text-slate-400">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <ImageUploader
                label="Profile Photo"
                currentUrl={!removePhoto ? editing?.photo?.url : ''}
                onSelectFile={(file) => {
                  setPhotoFile(file);
                  setRemovePhoto(false);
                }}
                onRemove={() => {
                  setPhotoFile(null);
                  setRemovePhoto(true);
                }}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Designation *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Principal, Manager, Chairman"
                    value={form.designation}
                    onChange={(e) => setForm({ ...form, designation: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Section Heading Label</label>
                  <input
                    type="text"
                    placeholder="e.g. Principal's Message"
                    value={form.roleLabel}
                    onChange={(e) => setForm({ ...form, roleLabel: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Qualifications</label>
                  <input
                    type="text"
                    value={form.qualifications}
                    onChange={(e) => setForm({ ...form, qualifications: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Experience</label>
                  <input
                    type="text"
                    placeholder="e.g. 15+ Years Leadership"
                    value={form.experience}
                    onChange={(e) => setForm({ ...form, experience: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Alignment</label>
                  <select
                    value={form.align}
                    onChange={(e) => setForm({ ...form, align: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  >
                    <option value="left">Left</option>
                    <option value="right">Right</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Order</label>
                  <input
                    type="number"
                    value={form.displayOrder}
                    onChange={(e) => setForm({ ...form, displayOrder: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Footer Note (optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Guiding KBS Public School"
                  value={form.sinceLabel}
                  onChange={(e) => setForm({ ...form, sinceLabel: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Message *</label>
                <textarea
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={form.isVisible}
                  onChange={(e) => setForm({ ...form, isVisible: e.target.checked })}
                  className="rounded"
                />
                Visible on public About page
              </label>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(confirmDelete)}
        title="Delete Leadership Profile"
        message={`Remove "${confirmDelete?.name}" from Guiding Minds?`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
};

export default LeadershipManagement;
