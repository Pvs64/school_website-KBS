import { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  X,
  Users,
  Eye,
  EyeOff,
  Archive,
  RotateCcw,
} from 'lucide-react';
import { teachersApi, resolveMediaUrl } from '../../services/api';
import ImageUploader from '../../components/admin/ImageUploader';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import ToastBanner from '../../components/admin/ToastBanner';
import PageHeader from '../../components/admin/PageHeader';
import SearchBar from '../../components/admin/SearchBar';
import DataTable from '../../components/admin/DataTable';
import FormField from '../../components/admin/FormField';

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
  isArchived: false,
  displayOrder: 0,
};

const TeachersManagement = () => {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sectionFilter, setSectionFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('active'); // all | active | inactive | archived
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

  const visibleTeachers = teachers.filter((t) => {
    if (statusFilter === 'active') return t.isActive !== false && !t.isArchived;
    if (statusFilter === 'inactive') return t.isActive === false && !t.isArchived;
    if (statusFilter === 'archived') return Boolean(t.isArchived);
    return true;
  });

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, displayOrder: total + 1 });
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
      isArchived: Boolean(teacher.isArchived),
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
      Object.entries(form).forEach(([key, val]) => fd.append(key, val));
      if (photoFile) fd.append('photo', photoFile);
      else if (removePhoto) fd.append('removePhoto', 'true');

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

  const toggleArchive = async (teacher) => {
    try {
      await teachersApi.update(teacher._id, { isArchived: !teacher.isArchived });
      setNotice({
        type: 'success',
        text: `${teacher.name} ${!teacher.isArchived ? 'archived' : 'restored'}.`,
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

  const columns = [
    {
      key: 'displayOrder',
      label: 'Order',
      render: (t) => <span className="font-mono text-xs text-slate-500">{t.displayOrder ?? 0}</span>,
    },
    {
      key: 'name',
      label: 'Faculty Member',
      render: (t) => (
        <div className="flex items-center gap-3">
          {t.photo?.url ? (
            <img
              src={resolveMediaUrl(t.photo.url)}
              alt={t.name}
              className="w-10 h-10 rounded-xl object-cover border border-slate-200 flex-shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 font-bold flex items-center justify-center flex-shrink-0">
              {t.name?.[0]}
            </div>
          )}
          <div>
            <p className="font-bold text-slate-900">{t.name}</p>
            <p className="text-xs text-slate-500">{t.designation}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'section',
      label: 'Section',
      render: (t) => (
        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700">
          {t.section}
        </span>
      ),
    },
    {
      key: 'qualification',
      label: 'Qualifications',
      render: (t) => (
        <span className="text-xs text-slate-600 block max-w-xs truncate">
          {Array.isArray(t.qualification) ? t.qualification.join(', ') : t.qualification}
        </span>
      ),
    },
    {
      key: 'experience',
      label: 'Exp',
      render: (t) => <span className="text-xs font-semibold text-slate-700">{t.experience} yrs</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (t) => (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => toggleActive(t)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
              t.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
            }`}
          >
            {t.isActive ? <Eye size={12} /> : <EyeOff size={12} />}
            {t.isActive ? 'Active' : 'Inactive'}
          </button>
          {t.isArchived && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
              Archived
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (t) => (
        <div className="inline-flex items-center gap-1">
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
            onClick={() => toggleArchive(t)}
            className="p-2 rounded-lg text-amber-600 hover:bg-amber-50"
            title={t.isArchived ? 'Restore teacher' : 'Archive teacher'}
          >
            {t.isArchived ? <RotateCcw size={16} /> : <Archive size={16} />}
          </button>
          <button
            type="button"
            onClick={() => setConfirmDelete(t)}
            className="p-2 rounded-lg text-red-600 hover:bg-red-50"
            title="Delete teacher"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Teachers & Faculty"
        subtitle="Manage faculty profiles, photos, qualifications, subjects, and public display order"
        badge={`${total} total`}
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold shadow-sm"
          >
            <Plus size={16} />
            Add Teacher
          </button>
        }
      />

      <ToastBanner notice={notice} onDismiss={() => setNotice(null)} />

      <SearchBar
        value={search}
        onChange={(val) => {
          setPage(1);
          setSearch(val);
        }}
        placeholder="Search by name, designation, qualification, or subject..."
        filters={
          <>
            <select
              value={sectionFilter}
              onChange={(e) => {
                setPage(1);
                setSectionFilter(e.target.value);
              }}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium"
            >
              {['All', 'Pre-Primary', 'Primary', 'Middle', 'High', 'Administration'].map((s) => (
                <option key={s} value={s}>
                  {s === 'All' ? 'All Sections' : s}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
              <option value="archived">Archived</option>
            </select>
          </>
        }
      />

      <DataTable
        columns={columns}
        data={visibleTeachers}
        loading={loading}
        loadingText="Loading faculty directory..."
        emptyState={{
          icon: Users,
          title: 'No teachers found',
          description: 'Try clearing your search filters or add a new faculty member.',
          action: (
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold"
            >
              <Plus size={14} /> Add Teacher
            </button>
          ),
        }}
        pagination={{
          page,
          pages,
          total,
          onPageChange: (next) => setPage(next),
        }}
      />

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <h3 className="text-lg font-bold text-slate-900">
                {editing ? `Edit Teacher: ${editing.name}` : 'Add New Teacher'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600"
              >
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
                <FormField
                  label="Full Name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
                <FormField
                  label="Designation"
                  required
                  value={form.designation}
                  onChange={(e) => setForm({ ...form, designation: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  label="Qualifications (comma separated)"
                  required
                  placeholder="M.Sc. Physics, B.Ed."
                  value={form.qualification}
                  onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                />
                <FormField
                  label="Subjects (comma separated)"
                  placeholder="Physics, General Science"
                  value={form.subjects}
                  onChange={(e) => setForm({ ...form, subjects: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <FormField
                  as="select"
                  label="Section"
                  value={form.section}
                  onChange={(e) => setForm({ ...form, section: e.target.value })}
                >
                  <select
                    value={form.section}
                    onChange={(e) => setForm({ ...form, section: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm"
                  >
                    {['Pre-Primary', 'Primary', 'Middle', 'High', 'Administration'].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </FormField>
                <FormField
                  label="Experience (Years)"
                  type="number"
                  min="0"
                  value={form.experience}
                  onChange={(e) => setForm({ ...form, experience: e.target.value })}
                />
                <FormField
                  label="Display Order"
                  type="number"
                  value={form.displayOrder}
                  onChange={(e) => setForm({ ...form, displayOrder: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <FormField
                  label="Email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
                <FormField
                  label="Phone"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
                <FormField
                  label="Joining Date"
                  type="date"
                  value={form.joiningDate}
                  onChange={(e) => setForm({ ...form, joiningDate: e.target.value })}
                />
              </div>

              <FormField
                as="textarea"
                label="Biography"
                rows={3}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
              />

              <FormField
                label="Achievements"
                value={form.achievements}
                onChange={(e) => setForm({ ...form, achievements: e.target.value })}
              />

              <div className="flex flex-wrap gap-5 pt-1">
                <FormField
                  as="checkbox"
                  label="Active (visible on public Teachers page)"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                />
                <FormField
                  as="checkbox"
                  label="Archived"
                  checked={form.isArchived}
                  onChange={(e) => setForm({ ...form, isArchived: e.target.checked })}
                />
              </div>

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
