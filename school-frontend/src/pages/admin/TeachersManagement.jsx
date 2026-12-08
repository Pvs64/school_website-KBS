import { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  X,
  Users,
  Eye,
  EyeOff,
} from 'lucide-react';
import { teachersApi, resolveMediaUrl } from '../../services/api';
import ImageUploader from '../../components/admin/ImageUploader';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import ToastBanner from '../../components/admin/ToastBanner';

const emptyForm = {
  name: '',
  designation: '',
  qualification: '',
  subjects: '',
  section: 'Primary',
  experience: 0,
  email: '',
  phone: '',
  bio: '',
  achievements: '',
  joiningDate: '',
  isActive: true,
  displayOrder: 0,
};

const TeachersManagement = () => {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sectionFilter, setSectionFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [photoFile, setPhotoFile] = useState(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [saving, setSaving] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState(null);
  const [notice, setNotice] = useState(null);

  const fetchTeachers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await teachersApi.getAll({
        includeAll: 'true',
        search,
        section: sectionFilter,
        page,
        limit: 12,
      });
      setTeachers(res.data?.data || []);
      setPages(res.data?.pages || 1);
      setTotal(res.data?.total || 0);
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to load teachers' });
    } finally {
      setLoading(false);
    }
  }, [search, sectionFilter, page]);

  useEffect(() => {
    fetchTeachers();
  }, [fetchTeachers]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setPhotoFile(null);
    setRemovePhoto(false);
    setModalOpen(true);
  };

  const openEdit = (teacher) => {
    setEditing(teacher);
    setForm({
      name: teacher.name || '',
      designation: teacher.designation || '',
      qualification: Array.isArray(teacher.qualification)
        ? teacher.qualification.join(', ')
        : teacher.qualification || '',
      subjects: Array.isArray(teacher.subjects)
        ? teacher.subjects.join(', ')
        : teacher.subjects || '',
      section: teacher.section || 'Primary',
      experience: teacher.experience ?? 0,
      email: teacher.email || '',
      phone: teacher.phone || '',
      bio: teacher.bio || '',
      achievements: teacher.achievements || '',
      joiningDate: teacher.joiningDate ? teacher.joiningDate.slice(0, 10) : '',
      isActive: teacher.isActive !== false,
      displayOrder: teacher.displayOrder ?? 0,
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
      Object.entries(form).forEach(([key, val]) => {
        fd.append(key, val);
      });
      if (photoFile) {
        fd.append('photo', photoFile);
      } else if (removePhoto) {
        fd.append('removePhoto', 'true');
      }

      if (editing) {
        await teachersApi.update(editing._id, fd);
        setNotice({ type: 'success', text: `Updated teacher "${form.name}".` });
      } else {
        await teachersApi.create(fd);
        setNotice({ type: 'success', text: `Added teacher "${form.name}".` });
      }
      setModalOpen(false);
      fetchTeachers();
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to save teacher' });
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (teacher) => {
    try {
      await teachersApi.update(teacher._id, { isActive: !teacher.isActive });
      setNotice({
        type: 'success',
        text: `${teacher.name} marked as ${!teacher.isActive ? 'active' : 'inactive'}.`,
      });
      fetchTeachers();
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Update failed' });
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      await teachersApi.remove(confirmDelete._id);
      setNotice({ type: 'success', text: `Deleted "${confirmDelete.name}".` });
      setConfirmDelete(null);
      fetchTeachers();
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Delete failed' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">Teachers & Faculty</h2>
          <p className="text-sm text-slate-500">Manage faculty profiles, photos, subjects, and display order ({total} total)</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold shadow-sm"
        >
          <Plus size={16} />
          Add Teacher
        </button>
      </div>

      <ToastBanner notice={notice} onDismiss={() => setNotice(null)} />

      {/* Search & Filter */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, designation, qualification, or subject..."
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
        <select
          value={sectionFilter}
          onChange={(e) => {
            setPage(1);
            setSectionFilter(e.target.value);
          }}
          className="px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium"
        >
          {['All', 'Pre-Primary', 'Primary', 'Middle', 'High', 'Administration'].map((s) => (
            <option key={s} value={s}>
              {s === 'All' ? 'All Sections' : s}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading faculty...</div>
        ) : teachers.length === 0 ? (
          <div className="p-10 text-center">
            <Users size={36} className="mx-auto text-slate-300 mb-2" />
            <p className="text-sm text-slate-500">No teachers found matching your criteria.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-3.5 px-4">Order</th>
                  <th className="py-3.5 px-4">Faculty</th>
                  <th className="py-3.5 px-4">Section</th>
                  <th className="py-3.5 px-4">Qualifications</th>
                  <th className="py-3.5 px-4">Exp</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {teachers.map((t) => (
                  <tr key={t._id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono text-xs text-slate-500">{t.displayOrder ?? 0}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        {t.photo?.url ? (
                          <img
                            src={resolveMediaUrl(t.photo.url)}
                            alt={t.name}
                            className="w-10 h-10 rounded-xl object-cover border border-slate-200"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 font-bold flex items-center justify-center">
                            {t.name?.[0]}
                          </div>
                        )}
                        <div>
                          <p className="font-bold text-slate-900">{t.name}</p>
                          <p className="text-xs text-slate-500">{t.designation}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700">
                        {t.section}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 max-w-xs truncate">
                      {Array.isArray(t.qualification) ? t.qualification.join(', ') : t.qualification}
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold text-slate-700">{t.experience} yrs</td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => toggleActive(t)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                          t.isActive
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {t.isActive ? <Eye size={12} /> : <EyeOff size={12} />}
                        {t.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEdit(t)}
                        className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                        title="Edit teacher"
                      >
                        <Edit3 size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(t)}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                        title="Delete teacher"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pages > 1 && (
          <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
            <span>
              Page {page} of {pages}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40"
              >
                Prev
              </button>
              <button
                type="button"
                disabled={page >= pages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <h3 className="text-lg font-bold text-slate-900">
                {editing ? `Edit Teacher: ${editing.name}` : 'Add New Teacher'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-600">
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
                    value={form.designation}
                    onChange={(e) => setForm({ ...form, designation: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Qualifications * (comma separated)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="M.Sc. Physics, B.Ed."
                    value={form.qualification}
                    onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Subjects (comma separated)
                  </label>
                  <input
                    type="text"
                    placeholder="Physics, General Science"
                    value={form.subjects}
                    onChange={(e) => setForm({ ...form, subjects: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Section</label>
                  <select
                    value={form.section}
                    onChange={(e) => setForm({ ...form, section: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  >
                    {['Pre-Primary', 'Primary', 'Middle', 'High', 'Administration'].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Experience (Years)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.experience}
                    onChange={(e) => setForm({ ...form, experience: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Display Order</label>
                  <input
                    type="number"
                    value={form.displayOrder}
                    onChange={(e) => setForm({ ...form, displayOrder: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Joining Date</label>
                  <input
                    type="date"
                    value={form.joiningDate}
                    onChange={(e) => setForm({ ...form, joiningDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Biography</label>
                <textarea
                  rows={3}
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Achievements</label>
                <input
                  type="text"
                  value={form.achievements}
                  onChange={(e) => setForm({ ...form, achievements: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="rounded"
                />
                Active (visible on public Teachers page)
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
                  {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Teacher'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(confirmDelete)}
        title="Delete Teacher"
        message={`Are you sure you want to permanently remove "${confirmDelete?.name}"? Their uploaded photo will also be deleted.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
};

export default TeachersManagement;
