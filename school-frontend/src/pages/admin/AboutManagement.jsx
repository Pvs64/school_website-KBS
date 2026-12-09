import { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2, Save, Edit3, X, ShieldCheck, Info } from 'lucide-react';
import { cmsApi, committeesApi } from '../../services/api';
import ToastBanner from '../../components/admin/ToastBanner';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import PageHeader from '../../components/admin/PageHeader';
import AdminCard from '../../components/admin/AdminCard';
import FormField from '../../components/admin/FormField';
import EmptyState from '../../components/admin/EmptyState';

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

  const loadData = useCallback(async () => {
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
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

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
    return (
      <AdminCard>
        <div className="py-10 text-center text-sm text-slate-500">Loading About content...</div>
      </AdminCard>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="About Page & Committees"
        subtitle="Manage school introduction, vision, mission, core values, history, infrastructure highlights, and committees"
      />

      <ToastBanner notice={notice} onDismiss={() => setNotice(null)} />

      <form onSubmit={handleSaveAbout} className="space-y-6">
        <AdminCard title="Hero, Introduction & History" icon={Info}>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField
                label="Hero Eyebrow"
                value={about.heroEyebrow || ''}
                onChange={(e) => setAbout({ ...about, heroEyebrow: e.target.value })}
              />
              <FormField
                label="Hero Title"
                value={about.heroTitle || ''}
                onChange={(e) => setAbout({ ...about, heroTitle: e.target.value })}
              />
              <FormField
                label="Hero Highlight"
                value={about.heroHighlight || ''}
                onChange={(e) => setAbout({ ...about, heroHighlight: e.target.value })}
              />
            </div>

            <FormField
              as="textarea"
              label="Hero Description"
              rows={2}
              value={about.heroDescription || ''}
              onChange={(e) => setAbout({ ...about, heroDescription: e.target.value })}
            />

            <FormField
              as="textarea"
              label="School Introduction"
              rows={3}
              value={about.schoolIntroduction || ''}
              onChange={(e) => setAbout({ ...about, schoolIntroduction: e.target.value })}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                as="textarea"
                label="Our Mission"
                rows={4}
                value={about.missionText || ''}
                onChange={(e) => setAbout({ ...about, missionText: e.target.value })}
              />
              <FormField
                as="textarea"
                label="Our Vision"
                rows={4}
                value={about.visionText || ''}
                onChange={(e) => setAbout({ ...about, visionText: e.target.value })}
              />
            </div>

            <FormField
              as="textarea"
              label="School History"
              rows={3}
              value={about.historyText || ''}
              onChange={(e) => setAbout({ ...about, historyText: e.target.value })}
            />
          </div>
        </AdminCard>

        <AdminCard
          title="Core Values"
          subtitle="Pillars displayed on the About page"
          headerRight={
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
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(about.coreValues || []).map((val, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5 relative">
                <button
                  type="button"
                  onClick={() =>
                    setAbout({ ...about, coreValues: about.coreValues.filter((_, i) => i !== idx) })
                  }
                  className="absolute top-2.5 right-2.5 text-red-500 p-1"
                >
                  <Trash2 size={14} />
                </button>
                <FormField
                  label="Title"
                  value={val.title || ''}
                  onChange={(e) => {
                    const next = [...about.coreValues];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setAbout({ ...about, coreValues: next });
                  }}
                />
                <FormField
                  as="textarea"
                  label="Description"
                  rows={2}
                  value={val.description || ''}
                  onChange={(e) => {
                    const next = [...about.coreValues];
                    next[idx] = { ...next[idx], description: e.target.value };
                    setAbout({ ...about, coreValues: next });
                  }}
                />
                <div className="grid grid-cols-2 gap-2">
                  <FormField
                    label="Stat (e.g. 95%)"
                    value={val.stats || ''}
                    onChange={(e) => {
                      const next = [...about.coreValues];
                      next[idx] = { ...next[idx], stats: e.target.value };
                      setAbout({ ...about, coreValues: next });
                    }}
                  />
                  <FormField
                    label="Stat Label"
                    value={val.statsLabel || ''}
                    onChange={(e) => {
                      const next = [...about.coreValues];
                      next[idx] = { ...next[idx], statsLabel: e.target.value };
                      setAbout({ ...about, coreValues: next });
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </AdminCard>

        <AdminCard
          title="Infrastructure & Achievements"
          subtitle="Highlights shown below leadership profiles"
          headerRight={
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() =>
                  setAbout({
                    ...about,
                    infrastructureHighlights: [
                      ...(about.infrastructureHighlights || []),
                      { title: '', description: '' },
                    ],
                  })
                }
                className="text-xs font-bold text-blue-600 flex items-center gap-1"
              >
                <Plus size={14} /> Add Facility Highlight
              </button>
              <button
                type="button"
                onClick={() =>
                  setAbout({
                    ...about,
                    achievements: [...(about.achievements || []), { title: '', year: '', description: '' }],
                  })
                }
                className="text-xs font-bold text-amber-700 flex items-center gap-1"
              >
                <Plus size={14} /> Add Achievement
              </button>
            </div>
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase text-slate-500">Infrastructure Highlights</h4>
              {(about.infrastructureHighlights || []).map((item, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2 relative">
                  <button
                    type="button"
                    onClick={() =>
                      setAbout({
                        ...about,
                        infrastructureHighlights: about.infrastructureHighlights.filter((_, i) => i !== idx),
                      })
                    }
                    className="absolute top-2 right-2 text-red-500 p-1"
                  >
                    <Trash2 size={13} />
                  </button>
                  <input
                    type="text"
                    placeholder="Title"
                    value={item.title || ''}
                    onChange={(e) => {
                      const next = [...about.infrastructureHighlights];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setAbout({ ...about, infrastructureHighlights: next });
                    }}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold bg-white pr-7"
                  />
                  <input
                    type="text"
                    placeholder="Description"
                    value={item.description || ''}
                    onChange={(e) => {
                      const next = [...about.infrastructureHighlights];
                      next[idx] = { ...next[idx], description: e.target.value };
                      setAbout({ ...about, infrastructureHighlights: next });
                    }}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                  />
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase text-slate-500">School Achievements</h4>
              {(about.achievements || []).map((item, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-amber-50/40 border border-amber-200 space-y-2 relative">
                  <button
                    type="button"
                    onClick={() =>
                      setAbout({
                        ...about,
                        achievements: about.achievements.filter((_, i) => i !== idx),
                      })
                    }
                    className="absolute top-2 right-2 text-red-500 p-1"
                  >
                    <Trash2 size={13} />
                  </button>
                  <div className="grid grid-cols-3 gap-2 pr-7">
                    <input
                      type="text"
                      placeholder="Achievement Title"
                      value={item.title || ''}
                      onChange={(e) => {
                        const next = [...about.achievements];
                        next[idx] = { ...next[idx], title: e.target.value };
                        setAbout({ ...about, achievements: next });
                      }}
                      className="col-span-2 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold bg-white"
                    />
                    <input
                      type="text"
                      placeholder="Year"
                      value={item.year || ''}
                      onChange={(e) => {
                        const next = [...about.achievements];
                        next[idx] = { ...next[idx], year: e.target.value };
                        setAbout({ ...about, achievements: next });
                      }}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Description"
                    value={item.description || ''}
                    onChange={(e) => {
                      const next = [...about.achievements];
                      next[idx] = { ...next[idx], description: e.target.value };
                      setAbout({ ...about, achievements: next });
                    }}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                  />
                </div>
              ))}
            </div>
          </div>
        </AdminCard>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold shadow-sm disabled:opacity-60"
          >
            <Save size={16} />
            {saving ? 'Saving...' : 'Save About Page Content'}
          </button>
        </div>
      </form>

      {/* Committees */}
      <AdminCard
        title="School Committees"
        subtitle="Manage Disciplinary, POCSO, Child Protection, Safety and other committees"
        icon={ShieldCheck}
        headerRight={
          <button
            type="button"
            onClick={openCreateCommittee}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-blue-700"
          >
            <Plus size={14} /> Add Committee
          </button>
        }
      >
        {committees.length === 0 ? (
          <EmptyState
            icon={ShieldCheck}
            title="No committees configured"
            description="Add committees with member names, responsibilities, and scope."
          />
        ) : (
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
        )}
      </AdminCard>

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
              <FormField
                label="Committee Name"
                required
                value={committeeForm.name}
                onChange={(e) => setCommitteeForm({ ...committeeForm, name: e.target.value })}
              />
              <FormField
                as="textarea"
                label="Purpose"
                required
                rows={2}
                value={committeeForm.purpose}
                onChange={(e) => setCommitteeForm({ ...committeeForm, purpose: e.target.value })}
              />
              <FormField
                label="Members / Teachers In-charge (comma separated)"
                value={committeeForm.teachers}
                onChange={(e) => setCommitteeForm({ ...committeeForm, teachers: e.target.value })}
              />
              <FormField
                as="textarea"
                label="Responsibilities (one per line)"
                rows={3}
                value={committeeForm.responsibilities}
                onChange={(e) => setCommitteeForm({ ...committeeForm, responsibilities: e.target.value })}
              />
              <FormField
                as="textarea"
                label="Key Features (one per line)"
                rows={3}
                value={committeeForm.features}
                onChange={(e) => setCommitteeForm({ ...committeeForm, features: e.target.value })}
              />
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  label="Scope"
                  value={committeeForm.scope}
                  onChange={(e) => setCommitteeForm({ ...committeeForm, scope: e.target.value })}
                />
                <FormField
                  label="Display Order"
                  type="number"
                  value={committeeForm.displayOrder}
                  onChange={(e) => setCommitteeForm({ ...committeeForm, displayOrder: e.target.value })}
                />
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
