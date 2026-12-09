import { useCallback, useEffect, useState } from 'react';
import {
  Save,
  Trash2,
  Plus,
  Upload,
  FileText,
  GraduationCap,
  Eye,
  X,
} from 'lucide-react';
import { admissionsApi, cmsApi, resolveMediaUrl } from '../../services/api';
import uploadService from '../../services/uploadService';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import ToastBanner from '../../components/admin/ToastBanner';
import PageHeader from '../../components/admin/PageHeader';
import AdminCard from '../../components/admin/AdminCard';
import SearchBar from '../../components/admin/SearchBar';
import DataTable from '../../components/admin/DataTable';
import FormField from '../../components/admin/FormField';

const statusOptions = [
  'Under Review',
  'Interview Scheduled',
  'Pending Documents',
  'Approved',
  'Rejected',
];

const statusBadge = {
  'Under Review': 'bg-blue-50 text-blue-700',
  'Interview Scheduled': 'bg-purple-50 text-purple-700',
  'Pending Documents': 'bg-amber-50 text-amber-800',
  Approved: 'bg-emerald-50 text-emerald-700',
  Rejected: 'bg-red-50 text-red-700',
};

const AdmissionsManagement = () => {
  const [tab, setTab] = useState('enquiries');
  const [enquiries, setEnquiries] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [enquiryNoteDraft, setEnquiryNoteDraft] = useState('');
  const [enquiryStatusDraft, setEnquiryStatusDraft] = useState('Under Review');
  const [updatingEnquiry, setUpdatingEnquiry] = useState(false);

  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [docTitle, setDocTitle] = useState('');
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [notice, setNotice] = useState(null);

  const loadEnquiries = useCallback(async () => {
    try {
      const res = await admissionsApi.getEnquiries({
        search,
        status: statusFilter,
        page,
        limit: 15,
      });
      setEnquiries(res.data?.data || []);
      setPages(res.data?.pages || 1);
      setTotal(res.data?.total || 0);
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to load enquiries' });
    }
  }, [search, statusFilter, page]);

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

  const openEnquiryDetail = (item) => {
    setSelectedEnquiry(item);
    setEnquiryStatusDraft(item.status || 'Under Review');
    setEnquiryNoteDraft(item.notes || '');
  };

  const handleStatusChange = async (id, status, notes = '') => {
    try {
      setUpdatingEnquiry(true);
      const res = await admissionsApi.updateEnquiryStatus(id, status, notes);
      if (selectedEnquiry?._id === id) {
        setSelectedEnquiry(res.data?.data);
      }
      setNotice({ type: 'success', text: `Application updated to "${status}".` });
      loadEnquiries();
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Update failed' });
    } finally {
      setUpdatingEnquiry(false);
    }
  };

  const handleDeleteEnquiry = async () => {
    if (!confirmDelete) return;
    try {
      await admissionsApi.removeEnquiry(confirmDelete._id);
      if (selectedEnquiry?._id === confirmDelete._id) setSelectedEnquiry(null);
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

  const columns = [
    {
      key: 'applicationNumber',
      label: 'Application #',
      render: (item) => (
        <span className="font-mono text-xs font-bold text-blue-700">{item.applicationNumber}</span>
      ),
    },
    {
      key: 'studentName',
      label: 'Student & Class',
      render: (item) => (
        <div>
          <p className="font-bold text-slate-900">{item.studentName}</p>
          <p className="text-xs text-slate-500">
            {item.gradeApplying} • {item.academicYear}
          </p>
        </div>
      ),
    },
    {
      key: 'parentName',
      label: 'Parent Contact',
      render: (item) => (
        <div className="text-xs">
          <p className="font-semibold text-slate-800">{item.parentName}</p>
          <p className="text-slate-500">{item.phone}</p>
        </div>
      ),
    },
    {
      key: 'createdAt',
      label: 'Submitted',
      render: (item) => (
        <span className="text-xs text-slate-500">{new Date(item.createdAt).toLocaleDateString()}</span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (item) => (
        <div onClick={(e) => e.stopPropagation()}>
          <select
            value={item.status}
            onChange={(e) => handleStatusChange(item._id, e.target.value, item.notes || '')}
            className={`px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold ${
              statusBadge[item.status] || 'bg-slate-50 text-slate-700'
            }`}
          >
            {statusOptions.map((s) => (
              <option key={s} value={s} className="bg-white text-slate-800">
                {s}
              </option>
            ))}
          </select>
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (item) => (
        <div className="inline-flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => openEnquiryDetail(item)}
            className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
            title="View full application"
          >
            <Eye size={15} />
          </button>
          <button
            type="button"
            onClick={() => setConfirmDelete(item)}
            className="p-2 rounded-lg text-red-600 hover:bg-red-50"
            title="Delete application"
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admissions Management"
        subtitle="Review online admission applications, update statuses & notes, and manage admission criteria, dates, fees, and forms"
        badge={`${total} enquiries`}
        actions={
          <div className="flex gap-1.5 bg-white p-1 rounded-xl border border-slate-200 shadow-xs">
            <button
              type="button"
              onClick={() => setTab('enquiries')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
                tab === 'enquiries' ? 'bg-blue-700 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Enquiries ({total})
            </button>
            <button
              type="button"
              onClick={() => setTab('content')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
                tab === 'content' ? 'bg-blue-700 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Page Content &amp; Forms
            </button>
          </div>
        }
      />

      <ToastBanner notice={notice} onDismiss={() => setNotice(null)} />

      {loading ? (
        <AdminCard>
          <div className="py-10 text-center text-sm text-slate-500">Loading admissions...</div>
        </AdminCard>
      ) : tab === 'enquiries' ? (
        <div className="space-y-4">
          <SearchBar
            value={search}
            onChange={(val) => {
              setPage(1);
              setSearch(val);
            }}
            placeholder="Search by application #, student, parent, email, or phone..."
            filters={
              <select
                value={statusFilter}
                onChange={(e) => {
                  setPage(1);
                  setStatusFilter(e.target.value);
                }}
                className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium"
              >
                <option value="all">All Statuses</option>
                {statusOptions.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            }
          />

          <DataTable
            columns={columns}
            data={enquiries}
            loading={loading}
            onRowClick={openEnquiryDetail}
            emptyState={{
              icon: GraduationCap,
              title: 'No admission enquiries found',
              description: 'Online admission applications submitted on the public website appear here.',
            }}
            pagination={{
              page,
              pages,
              total,
              onPageChange: (next) => setPage(next),
            }}
          />
        </div>
      ) : (
        content && (
          <form onSubmit={handleSaveContent} className="space-y-6">
            <AdminCard title="Admissions Overview & Settings" subtitle="Academic year, hero copy, and fee visibility">
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                  <FormField
                    label="Academic Year"
                    value={content.academicYear || ''}
                    onChange={(e) => setContent({ ...content, academicYear: e.target.value })}
                  />
                  <FormField
                    label="Hero Badge"
                    value={content.heroBadge || ''}
                    onChange={(e) => setContent({ ...content, heroBadge: e.target.value })}
                  />
                  <FormField
                    as="checkbox"
                    label="Publish Fee Structure on Public Page"
                    className="pb-2.5"
                    checked={content.showFees !== false}
                    onChange={(e) => setContent({ ...content, showFees: e.target.checked })}
                  />
                </div>
                <FormField
                  as="textarea"
                  label="Hero Description"
                  rows={2}
                  value={content.heroDescription || ''}
                  onChange={(e) => setContent({ ...content, heroDescription: e.target.value })}
                />
                <FormField
                  label="Enquiry Contact Details Text"
                  value={content.enquiryContactText || ''}
                  onChange={(e) => setContent({ ...content, enquiryContactText: e.target.value })}
                />
              </div>
            </AdminCard>

            <AdminCard
              title="Admission Procedure Steps"
              subtitle="Step-by-step admissions workflow shown on the public page"
              headerRight={
                <button
                  type="button"
                  onClick={() =>
                    setContent({
                      ...content,
                      steps: [
                        ...(content.steps || []),
                        {
                          step: String((content.steps?.length || 0) + 1).padStart(2, '0'),
                          title: '',
                          description: '',
                          details: [],
                          colorKey: 'blue',
                        },
                      ],
                    })
                  }
                  className="text-xs font-bold text-blue-600 flex items-center gap-1"
                >
                  <Plus size={14} /> Add Step
                </button>
              }
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(content.steps || []).map((st, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5 relative">
                    <button
                      type="button"
                      onClick={() =>
                        setContent({ ...content, steps: content.steps.filter((_, i) => i !== idx) })
                      }
                      className="absolute top-2.5 right-2.5 text-red-500 p-1"
                    >
                      <Trash2 size={14} />
                    </button>
                    <div className="grid grid-cols-4 gap-2 pr-7">
                      <FormField
                        label="Step #"
                        value={st.step || ''}
                        onChange={(e) => {
                          const next = [...content.steps];
                          next[idx] = { ...next[idx], step: e.target.value };
                          setContent({ ...content, steps: next });
                        }}
                      />
                      <FormField
                        label="Title"
                        className="col-span-3"
                        value={st.title || ''}
                        onChange={(e) => {
                          const next = [...content.steps];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setContent({ ...content, steps: next });
                        }}
                      />
                    </div>
                    <FormField
                      as="textarea"
                      label="Description"
                      rows={2}
                      value={st.description || ''}
                      onChange={(e) => {
                        const next = [...content.steps];
                        next[idx] = { ...next[idx], description: e.target.value };
                        setContent({ ...content, steps: next });
                      }}
                    />
                  </div>
                ))}
              </div>
            </AdminCard>

            <AdminCard
              title="Eligibility & Age Criteria"
              subtitle="Class-wise age and seat availability"
              headerRight={
                <button
                  type="button"
                  onClick={() =>
                    setContent({
                      ...content,
                      ageCriteria: [
                        ...(content.ageCriteria || []),
                        { className: '', dobFrom: '', dobTo: '', age: '', status: 'Open' },
                      ],
                    })
                  }
                  className="text-xs font-bold text-blue-600 flex items-center gap-1"
                >
                  <Plus size={14} /> Add Class Row
                </button>
              }
            >
              <div className="space-y-2.5">
                {(content.ageCriteria || []).map((row, idx) => (
                  <div key={idx} className="grid grid-cols-2 sm:grid-cols-6 gap-2 items-center">
                    <input
                      type="text"
                      placeholder="Class"
                      value={row.className || ''}
                      onChange={(e) => {
                        const next = [...content.ageCriteria];
                        next[idx] = { ...next[idx], className: e.target.value };
                        setContent({ ...content, ageCriteria: next });
                      }}
                      className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold"
                    />
                    <input
                      type="text"
                      placeholder="Age (3+ Years)"
                      value={row.age || ''}
                      onChange={(e) => {
                        const next = [...content.ageCriteria];
                        next[idx] = { ...next[idx], age: e.target.value };
                        setContent({ ...content, ageCriteria: next });
                      }}
                      className="px-3 py-2 rounded-lg border border-slate-200 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="DOB From"
                      value={row.dobFrom || ''}
                      onChange={(e) => {
                        const next = [...content.ageCriteria];
                        next[idx] = { ...next[idx], dobFrom: e.target.value };
                        setContent({ ...content, ageCriteria: next });
                      }}
                      className="px-3 py-2 rounded-lg border border-slate-200 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="DOB To"
                      value={row.dobTo || ''}
                      onChange={(e) => {
                        const next = [...content.ageCriteria];
                        next[idx] = { ...next[idx], dobTo: e.target.value };
                        setContent({ ...content, ageCriteria: next });
                      }}
                      className="px-3 py-2 rounded-lg border border-slate-200 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Status"
                      value={row.status || ''}
                      onChange={(e) => {
                        const next = [...content.ageCriteria];
                        next[idx] = { ...next[idx], status: e.target.value };
                        setContent({ ...content, ageCriteria: next });
                      }}
                      className="px-3 py-2 rounded-lg border border-slate-200 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setContent({
                          ...content,
                          ageCriteria: content.ageCriteria.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-red-500 p-2 justify-self-start"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </AdminCard>

            <AdminCard
              title="Important Admission Dates"
              headerRight={
                <button
                  type="button"
                  onClick={() =>
                    setContent({
                      ...content,
                      importantDates: [
                        ...(content.importantDates || []),
                        { event: '', date: '', status: 'Open' },
                      ],
                    })
                  }
                  className="text-xs font-bold text-blue-600 flex items-center gap-1"
                >
                  <Plus size={14} /> Add Date
                </button>
              }
            >
              <div className="space-y-2.5">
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
            </AdminCard>

            <AdminCard title="Admission Forms & Prospectus PDFs">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="text"
                    placeholder="Form Title (e.g. Admission Form 2026-27)"
                    value={docTitle}
                    onChange={(e) => setDocTitle(e.target.value)}
                    className="flex-1 min-w-[220px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer hover:bg-blue-700">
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
                  <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl text-sm border border-slate-200">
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
                        setContent({
                          ...content,
                          documents: content.documents.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-red-500 p-1"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </AdminCard>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold shadow-sm"
              >
                <Save size={16} />
                {saving ? 'Saving...' : 'Save Admissions Content'}
              </button>
            </div>
          </form>
        )
      )}

      {/* Application Detail Modal */}
      {selectedEnquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="font-mono text-xs font-bold text-blue-700">
                  {selectedEnquiry.applicationNumber}
                </span>
                <h3 className="text-lg font-extrabold text-slate-900">{selectedEnquiry.studentName}</h3>
                <p className="text-xs text-slate-500">
                  Applying for {selectedEnquiry.gradeApplying} ({selectedEnquiry.academicYear})
                </p>
              </div>
              <button type="button" onClick={() => setSelectedEnquiry(null)} className="p-1 text-slate-400">
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 rounded-xl p-4 border border-slate-200/80">
              <div>
                <span className="text-slate-400 block">Parent / Guardian</span>
                <span className="font-bold text-slate-800">
                  {selectedEnquiry.parentName} ({selectedEnquiry.parentRelation})
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Phone</span>
                <span className="font-bold text-slate-800">{selectedEnquiry.phone}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Email</span>
                <span className="font-medium text-slate-700">{selectedEnquiry.email || 'N/A'}</span>
              </div>
              <div>
                <span className="text-slate-400 block">DOB / Gender</span>
                <span className="font-medium text-slate-700">
                  {selectedEnquiry.dob || 'N/A'} • {selectedEnquiry.gender}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Previous School</span>
                <span className="font-medium text-slate-700">{selectedEnquiry.previousSchool || 'N/A'}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Transport Required</span>
                <span className="font-medium text-slate-700">
                  {selectedEnquiry.transportRequired ? 'Yes' : 'No'}
                </span>
              </div>
              <div className="col-span-2">
                <span className="text-slate-400 block">Address</span>
                <span className="font-medium text-slate-700">
                  {[selectedEnquiry.address, selectedEnquiry.city, selectedEnquiry.state]
                    .filter(Boolean)
                    .join(', ') || 'N/A'}
                </span>
              </div>
            </div>

            <FormField label="Application Status">
              <select
                value={enquiryStatusDraft}
                onChange={(e) => setEnquiryStatusDraft(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-semibold"
              >
                {statusOptions.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </FormField>

            <FormField
              as="textarea"
              label="Internal Review Notes"
              rows={3}
              value={enquiryNoteDraft}
              onChange={(e) => setEnquiryNoteDraft(e.target.value)}
              placeholder="Add verification notes, interview date, or remarks..."
            />

            <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedEnquiry(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
              >
                Close
              </button>
              <button
                type="button"
                disabled={updatingEnquiry}
                onClick={() =>
                  handleStatusChange(selectedEnquiry._id, enquiryStatusDraft, enquiryNoteDraft)
                }
                className="px-5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold disabled:opacity-60"
              >
                {updatingEnquiry ? 'Updating...' : 'Save Review'}
              </button>
            </div>
          </div>
        </div>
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
