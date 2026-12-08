import { useCallback, useEffect, useState } from 'react';
import { Save, Trash2, Search, Plus, Upload, FileText } from 'lucide-react';
import { admissionsApi, cmsApi, resolveMediaUrl } from '../../services/api';
import uploadService from '../../services/uploadService';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import ToastBanner from '../../components/admin/ToastBanner';

const statusOptions = ['Under Review', 'Interview Scheduled', 'Pending Documents', 'Approved', 'Rejected'];

const AdmissionsManagement = () => {
  const [tab, setTab] = useState('enquiries');
  const [enquiries, setEnquiries] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [docTitle, setDocTitle] = useState('');
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [notice, setNotice] = useState(null);

  const loadEnquiries = useCallback(async () => {
    try {
      const res = await admissionsApi.getEnquiries({ search, status: statusFilter });
      setEnquiries(res.data?.data || []);
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to load enquiries' });
    }
  }, [search, statusFilter]);

  const loadContent = useCallback(async () => {
    try {
      const res = await cmsApi.getAdmissionsContent();
      setContent(res.data?.data || {});
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to load admission content' });
    }
  }, []);

  useEffect(() => {
    loadContent().finally(() => setLoading(false));
  }, [loadContent]);

  useEffect(() => {
    loadEnquiries();
  }, [loadEnquiries]);

  const handleStatusChange = async (id, status) => {
    try {
      await admissionsApi.updateEnquiryStatus(id, status);
      setNotice({ type: 'success', text: `Application status updated to "${status}".` });
      loadEnquiries();
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Update failed' });
    }
  };

  const handleDeleteEnquiry = async () => {
    if (!confirmDelete) return;
    try {
      await admissionsApi.removeEnquiry(confirmDelete._id);
      setConfirmDelete(null);
      setNotice({ type: 'success', text: 'Admission enquiry deleted.' });
      loadEnquiries();
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Delete failed' });
    }
  };

  const handleSaveContent = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await cmsApi.updateAdmissionsContent(content);
      setContent(res.data?.data);
      setNotice({ type: 'success', text: 'Admissions page content saved.' });
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to save admission content' });
    } finally {
      setSaving(false);
    }
  };

  const handleUploadDocument = async (file) => {
    if (!file) return;
    setUploadingDoc(true);
    try {
      const res = await uploadService.uploadDocument(file, 'admissions');
      const uploaded = res.data?.data;
      const nextDocs = [
        ...(content.documents || []),
        {
          title: docTitle.trim() || uploaded.name || 'Admission Form',
          fileUrl: uploaded.url,
          publicId: uploaded.publicId,
        },
      ];
      const saved = await cmsApi.updateAdmissionsContent({ ...content, documents: nextDocs });
      setContent(saved.data?.data);
      setDocTitle('');
      setNotice({ type: 'success', text: 'Admission form/PDF uploaded.' });
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Upload failed' });
    } finally {
      setUploadingDoc(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">Admissions Management</h2>
          <p className="text-sm text-slate-500">Review online admission enquiries and manage admission criteria, dates, fees, and forms</p>
        </div>
        <div className="flex gap-2 bg-white p-1 rounded-xl border border-slate-200">
          <button
            type="button"
            onClick={() => setTab('enquiries')}
            className={`px-4 py-2 rounded-lg text-xs font-bold ${
              tab === 'enquiries' ? 'bg-blue-700 text-white' : 'text-slate-600'
            }`}
          >
            Enquiries ({enquiries.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('content')}
            className={`px-4 py-2 rounded-lg text-xs font-bold ${
              tab === 'content' ? 'bg-blue-700 text-white' : 'text-slate-600'
            }`}
          >
            Page Content & Forms
          </button>
        </div>
      </div>

      <ToastBanner notice={notice} onDismiss={() => setNotice(null)} />

      {loading ? (
        <div className="p-10 text-center text-sm text-slate-500 bg-white rounded-2xl border border-slate-200">
          Loading admissions...
        </div>
      ) : tab === 'enquiries' ? (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by application #, student, parent, or phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            >
              <option value="all">All Statuses</option>
              {statusOptions.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            {enquiries.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">No admission enquiries found.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="py-3 px-4">App #</th>
                      <th className="py-3 px-4">Student & Class</th>
                      <th className="py-3 px-4">Parent Contact</th>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {enquiries.map((item) => (
                      <tr key={item._id} className="hover:bg-slate-50/60">
                        <td className="py-3 px-4 font-mono text-xs font-bold text-blue-700">{item.applicationNumber}</td>
                        <td className="py-3 px-4">
                          <p className="font-bold text-slate-900">{item.studentName}</p>
                          <p className="text-xs text-slate-500">{item.gradeApplying} • {item.academicYear}</p>
                        </td>
                        <td className="py-3 px-4 text-xs">
                          <p className="font-semibold text-slate-800">{item.parentName}</p>
                          <p className="text-slate-500">{item.phone}</p>
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-500">
                          {new Date(item.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4">
                          <select
                            value={item.status}
                            onChange={(e) => handleStatusChange(item._id, e.target.value)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold bg-white"
                          >
                            {statusOptions.map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(item)}
                            className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : (
        content && (
          <form onSubmit={handleSaveContent} className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Academic Year</label>
                  <input
                    type="text"
                    value={content.academicYear || ''}
                    onChange={(e) => setContent({ ...content, academicYear: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Hero Badge</label>
                  <input
                    type="text"
                    value={content.heroBadge || ''}
                    onChange={(e) => setContent({ ...content, heroBadge: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={content.showFees !== false}
                      onChange={(e) => setContent({ ...content, showFees: e.target.checked })}
                    />
                    Publish Fee Structure on Public Page
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Hero Description</label>
                <textarea
                  rows={2}
                  value={content.heroDescription || ''}
                  onChange={(e) => setContent({ ...content, heroDescription: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Enquiry Details Text</label>
                <input
                  type="text"
                  value={content.enquiryContactText || ''}
                  onChange={(e) => setContent({ ...content, enquiryContactText: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            {/* Important Dates */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">Important Admission Dates</h3>
                <button
                  type="button"
                  onClick={() =>
                    setContent({
                      ...content,
                      importantDates: [...(content.importantDates || []), { event: '', date: '', status: 'Open' }],
                    })
                  }
                  className="text-xs font-bold text-blue-600 flex items-center gap-1"
                >
                  <Plus size={14} /> Add Date
                </button>
              </div>
              {(content.importantDates || []).map((d, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-center">
                  <input
                    type="text"
                    placeholder="Event"
                    value={d.event || ''}
                    onChange={(e) => {
                      const next = [...content.importantDates];
                      next[idx] = { ...next[idx], event: e.target.value };
                      setContent({ ...content, importantDates: next });
                    }}
                    className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Date"
                    value={d.date || ''}
                    onChange={(e) => {
                      const next = [...content.importantDates];
                      next[idx] = { ...next[idx], date: e.target.value };
                      setContent({ ...content, importantDates: next });
                    }}
                    className="px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Status"
                      value={d.status || ''}
                      onChange={(e) => {
                        const next = [...content.importantDates];
                        next[idx] = { ...next[idx], status: e.target.value };
                        setContent({ ...content, importantDates: next });
                      }}
                      className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setContent({
                          ...content,
                          importantDates: content.importantDates.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-red-500 p-2"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Downloadable Admission Forms */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
              <h3 className="text-base font-bold text-slate-900">Admission Forms & Prospectus PDFs</h3>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="text"
                  placeholder="Form Title (e.g. Admission Form 2026-27)"
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  className="flex-1 min-w-[220px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer">
                  <Upload size={14} />
                  {uploadingDoc ? 'Uploading...' : 'Upload PDF'}
                  <input
                    type="file"
                    accept="application/pdf,image/jpeg,image/png,image/webp"
                    className="hidden"
                    disabled={uploadingDoc}
                    onChange={(e) => handleUploadDocument(e.target.files?.[0])}
                  />
                </label>
              </div>
              {(content.documents || []).map((doc, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl text-sm">
                  <a
                    href={resolveMediaUrl(doc.fileUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-blue-700 font-semibold hover:underline"
                  >
                    <FileText size={15} />
                    {doc.title}
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      setContent({ ...content, documents: content.documents.filter((_, i) => i !== idx) })
                    }
                    className="text-red-500 p-1"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold"
              >
                <Save size={16} />
                {saving ? 'Saving...' : 'Save Admissions Content'}
              </button>
            </div>
          </form>
        )
      )}

      <ConfirmDialog
        isOpen={Boolean(confirmDelete)}
        title="Delete Admission Enquiry"
        message={`Remove application ${confirmDelete?.applicationNumber} (${confirmDelete?.studentName})?`}
        confirmLabel="Delete"
        onConfirm={handleDeleteEnquiry}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
};

export default AdmissionsManagement;
