import { useEffect, useState } from 'react';
import { Plus, Trash2, Save, Edit3, X } from 'lucide-react';
import { cmsApi, committeesApi } from '../../services/api';
import ToastBanner from '../../components/admin/ToastBanner';
import ConfirmDialog from '../../components/admin/ConfirmDialog';

const emptyCommittee = {
  name: '',
  purpose: '',
  teachers: '',
  responsibilities: '',
  features: '',
  scope: '',
  colorKey: 'blue',
  displayOrder: 0,
  isActive: true,
};

const AboutManagement = () => {
  const [about, setAbout] = useState(null);
  const [committees, setCommittees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);

  const [committeeModal, setCommitteeModal] = useState(false);
  const [editingCommittee, setEditingCommittee] = useState(null);
  const [committeeForm, setCommitteeForm] = useState(emptyCommittee);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [aboutRes, commRes] = await Promise.all([
        cmsApi.getAbout(),
        committeesApi.getAll({ includeAll: 'true' }),
      ]);
      setAbout(aboutRes.data?.data || {});
      setCommittees(commRes.data?.data || []);
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to load About content' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveAbout = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await cmsApi.updateAbout(about);
      setAbout(res.data?.data);
      setNotice({ type: 'success', text: 'About page content saved successfully.' });
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to save About content' });
    } finally {
      setSaving(false);
    }
  };

  const openCreateCommittee = () => {
    setEditingCommittee(null);
    setCommitteeForm({ ...emptyCommittee, displayOrder: committees.length + 1 });
    setCommitteeModal(true);
  };

  const openEditCommittee = (c) => {
    setEditingCommittee(c);
    setCommitteeForm({
      name: c.name || '',
      purpose: c.purpose || '',
      teachers: (c.teachers || []).join(', '),
      responsibilities: (c.responsibilities || []).join('\n'),
      features: (c.features || []).join('\n'),
      scope: c.scope || '',
      colorKey: c.colorKey || 'blue',
      displayOrder: c.displayOrder ?? 0,
      isActive: c.isActive !== false,
    });
    setCommitteeModal(true);
  };

  const handleSaveCommittee = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: committeeForm.name,
        purpose: committeeForm.purpose,
        teachers: committeeForm.teachers.split(',').map((s) => s.trim()).filter(Boolean),
        responsibilities: committeeForm.responsibilities.split('\n').map((s) => s.trim()).filter(Boolean),
        features: committeeForm.features.split('\n').map((s) => s.trim()).filter(Boolean),
        scope: committeeForm.scope,
        colorKey: committeeForm.colorKey,
        displayOrder: Number(committeeForm.displayOrder) || 0,
        isActive: committeeForm.isActive,
      };
      if (editingCommittee) {
        await committeesApi.update(editingCommittee._id, payload);
        setNotice({ type: 'success', text: 'Committee updated.' });
      } else {
        await committeesApi.create(payload);
        setNotice({ type: 'success', text: 'Committee added.' });
      }
      setCommitteeModal(false);
      loadData();
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to save committee' });
    }
  };

  const handleDeleteCommittee = async () => {
    if (!confirmDelete) return;
    try {
      await committeesApi.remove(confirmDelete._id);
      setConfirmDelete(null);
      setNotice({ type: 'success', text: 'Committee deleted.' });
      loadData();
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Delete failed' });
    }
  };

  if (loading || !about) {
    return <div className="p-10 text-center text-sm text-slate-500">Loading About content...</div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">About Page & Committees</h2>
        <p className="text-sm text-slate-500">Manage school introduction, vision, mission, core values, history, achievements, and committees</p>
      </div>

      <ToastBanner notice={notice} onDismiss={() => setNotice(null)} />

      <form onSubmit={handleSaveAbout} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Hero Eyebrow</label>
            <input
              type="text"
              value={about.heroEyebrow || ''}
              onChange={(e) => setAbout({ ...about, heroEyebrow: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Hero Title & Highlight</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={about.heroTitle || ''}
                onChange={(e) => setAbout({ ...about, heroTitle: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="text"
                value={about.heroHighlight || ''}
                onChange={(e) => setAbout({ ...about, heroHighlight: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Hero Description</label>
          <textarea
            rows={2}
            value={about.heroDescription || ''}
            onChange={(e) => setAbout({ ...about, heroDescription: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">School Introduction</label>
          <textarea
            rows={3}
            value={about.schoolIntroduction || ''}
            onChange={(e) => setAbout({ ...about, schoolIntroduction: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Our Mission</label>
            <textarea
              rows={4}
              value={about.missionText || ''}
              onChange={(e) => setAbout({ ...about, missionText: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Our Vision</label>
            <textarea
              rows={4}
              value={about.visionText || ''}
              onChange={(e) => setAbout({ ...about, visionText: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">School History</label>
          <textarea
            rows={3}
            value={about.historyText || ''}
            onChange={(e) => setAbout({ ...about, historyText: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>

        {/* Core Values */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-800">Core Values</h3>
            <button
              type="button"
              onClick={() =>
                setAbout({
                  ...about,
                  coreValues: [
                    ...(about.coreValues || []),
                    { title: '', description: '', stats: '', statsLabel: '', iconKey: 'book', colorKey: 'blue' },
                  ],
                })
              }
              className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
            >
              <Plus size={14} /> Add Value
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(about.coreValues || []).map((val, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 relative">
                <button
                  type="button"
                  onClick={() =>
                    setAbout({ ...about, coreValues: about.coreValues.filter((_, i) => i !== idx) })
                  }
                  className="absolute top-2 right-2 text-red-500 p-1"
                >
                  <Trash2 size={14} />
                </button>
                <input
                  type="text"
                  placeholder="Title"
                  value={val.title || ''}
                  onChange={(e) => {
                    const next = [...about.coreValues];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setAbout({ ...about, coreValues: next });
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-semibold bg-white"
                />
                <textarea
                  rows={2}
                  placeholder="Description"
                  value={val.description || ''}
                  onChange={(e) => {
                    const next = [...about.coreValues];
                    next[idx] = { ...next[idx], description: e.target.value };
                    setAbout({ ...about, coreValues: next });
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Stat (e.g. 95%)"
                    value={val.stats || ''}
                    onChange={(e) => {
                      const next = [...about.coreValues];
                      next[idx] = { ...next[idx], stats: e.target.value };
                      setAbout({ ...about, coreValues: next });
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Label (e.g. Pass Rate)"
                    value={val.statsLabel || ''}
                    onChange={(e) => {
                      const next = [...about.coreValues];
                      next[idx] = { ...next[idx], statsLabel: e.target.value };
                      setAbout({ ...about, coreValues: next });
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-slate-100">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold disabled:opacity-60"
          >
            <Save size={16} />
            {saving ? 'Saving...' : 'Save About Page Content'}
          </button>
        </div>
      </form>

      {/* Committees Management */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">School Committees</h3>
            <p className="text-xs text-slate-500">Manage Disciplinary, POCSO, Child Protection, Safety and other committees</p>
          </div>
          <button
            type="button"
            onClick={openCreateCommittee}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-blue-700"
          >
            <Plus size={15} /> Add Committee
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {committees.map((c) => (
            <div key={c._id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h4 className="font-bold text-slate-900">{c.name}</h4>
                  <div className="flex gap-1">
                    <button type="button" onClick={() => openEditCommittee(c)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg">
                      <Edit3 size={15} />
                    </button>
                    <button type="button" onClick={() => setConfirmDelete(c)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-slate-600 mt-1">{c.purpose}</p>
                <p className="text-xs text-blue-700 font-medium mt-2">
                  Members: {(c.teachers || []).join(', ') || 'Not assigned'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {committeeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <h3 className="text-lg font-bold text-slate-900">
                {editingCommittee ? 'Edit Committee' : 'Add Committee'}
              </h3>
              <button type="button" onClick={() => setCommitteeModal(false)} className="p-1 text-slate-400">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSaveCommittee} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Committee Name *</label>
                <input
                  type="text"
                  required
                  value={committeeForm.name}
                  onChange={(e) => setCommitteeForm({ ...committeeForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Purpose *</label>
                <textarea
                  rows={2}
                  required
                  value={committeeForm.purpose}
                  onChange={(e) => setCommitteeForm({ ...committeeForm, purpose: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Members / Teachers In-charge (comma separated)</label>
                <input
                  type="text"
                  value={committeeForm.teachers}
                  onChange={(e) => setCommitteeForm({ ...committeeForm, teachers: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Responsibilities (one per line)</label>
                <textarea
                  rows={3}
                  value={committeeForm.responsibilities}
                  onChange={(e) => setCommitteeForm({ ...committeeForm, responsibilities: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Key Features (one per line)</label>
                <textarea
                  rows={3}
                  value={committeeForm.features}
                  onChange={(e) => setCommitteeForm({ ...committeeForm, features: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Scope</label>
                  <input
                    type="text"
                    value={committeeForm.scope}
                    onChange={(e) => setCommitteeForm({ ...committeeForm, scope: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Display Order</label>
                  <input
                    type="number"
                    value={committeeForm.displayOrder}
                    onChange={(e) => setCommitteeForm({ ...committeeForm, displayOrder: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setCommitteeModal(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-blue-700 text-white text-sm font-semibold">
                  Save Committee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(confirmDelete)}
        title="Delete Committee"
        message={`Remove "${confirmDelete?.name}"?`}
        confirmLabel="Delete"
        onConfirm={handleDeleteCommittee}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
};

export default AboutManagement;
