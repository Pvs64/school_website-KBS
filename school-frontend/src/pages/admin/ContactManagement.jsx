import { useCallback, useEffect, useState } from 'react';
import { Mail, Trash2, Eye, Download, CheckCircle, X } from 'lucide-react';
import { contactApi } from '../../services/api';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import ToastBanner from '../../components/admin/ToastBanner';
import PageHeader from '../../components/admin/PageHeader';
import SearchBar from '../../components/admin/SearchBar';
import DataTable from '../../components/admin/DataTable';
import FormField from '../../components/admin/FormField';

const ContactManagement = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);

  const [selected, setSelected] = useState(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [notice, setNotice] = useState(null);

  const fetchMessages = useCallback(async () => {
    try {
      setLoading(true);
      const res = await contactApi.getAll({
        search,
        status: statusFilter,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        page,
        limit: 20,
      });
      setMessages(res.data?.data || []);
      setPages(res.data?.pages || 1);
      setTotal(res.data?.total || 0);
      setUnreadCount(res.data?.unreadCount || 0);
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to load messages' });
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, startDate, endDate, page]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const handleOpenMessage = async (msg) => {
    setSelected(msg);
    setNotesDraft(msg.adminNotes || '');
    if (!msg.isRead) {
      try {
        await contactApi.update(msg._id, {
          isRead: true,
          status: msg.status === 'New' ? 'In Progress' : msg.status,
        });
        fetchMessages();
      } catch {
        // non-blocking
      }
    }
  };

  const handleUpdate = async (id, patch) => {
    try {
      const res = await contactApi.update(id, patch);
      if (selected?._id === id) setSelected(res.data?.data);
      fetchMessages();
      setNotice({ type: 'success', text: 'Message updated.' });
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Update failed' });
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      await contactApi.remove(confirmDelete._id);
      if (selected?._id === confirmDelete._id) setSelected(null);
      setConfirmDelete(null);
      setNotice({ type: 'success', text: 'Message deleted.' });
      fetchMessages();
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Delete failed' });
    }
  };

  const exportUrl = contactApi.exportCsvUrl({
    ...(search ? { search } : {}),
    ...(statusFilter !== 'all' ? { status: statusFilter } : {}),
    ...(startDate ? { startDate } : {}),
    ...(endDate ? { endDate } : {}),
  });

  const columns = [
    {
      key: 'sender',
      label: 'Sender',
      render: (m) => (
        <div className="flex items-center gap-2.5">
          {!m.isRead && <span className="w-2 h-2 rounded-full bg-blue-600 flex-shrink-0" />}
          <div>
            <p className="font-bold text-slate-900">{m.name}</p>
            <p className="text-xs text-slate-500">{m.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'subject',
      label: 'Subject & Preview',
      render: (m) => (
        <div className="max-w-md">
          <p className="font-semibold text-slate-800 truncate">{m.subject}</p>
          <p className="text-xs text-slate-500 truncate">{m.message}</p>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (m) => (
        <span
          className={`px-2.5 py-1 rounded-full text-xs font-bold ${
            m.status === 'New'
              ? 'bg-amber-100 text-amber-800'
              : m.status === 'In Progress'
              ? 'bg-blue-100 text-blue-800'
              : 'bg-emerald-100 text-emerald-800'
          }`}
        >
          {m.status}
        </span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Date',
      render: (m) => (
        <span className="text-xs text-slate-500">{new Date(m.createdAt).toLocaleDateString()}</span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (m) => (
        <div className="inline-flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => handleOpenMessage(m)}
            className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
            title="View"
          >
            <Eye size={16} />
          </button>
          <button
            type="button"
            onClick={() => setConfirmDelete(m)}
            className="p-2 rounded-lg text-red-600 hover:bg-red-50"
            title="Delete"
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
        title="Contact Inquiries"
        subtitle="Protected admin inbox • Track status, add internal notes, and export to CSV"
        badge={`${unreadCount} unread`}
        actions={
          <a
            href={exportUrl}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-blue-800 text-white text-sm font-semibold shadow-sm"
          >
            <Download size={16} />
            Export CSV
          </a>
        }
      />

      <ToastBanner notice={notice} onDismiss={() => setNotice(null)} />

      <SearchBar
        value={search}
        onChange={(val) => {
          setPage(1);
          setSearch(val);
        }}
        placeholder="Search by sender, email, subject, or message..."
        filters={
          <>
            <select
              value={statusFilter}
              onChange={(e) => {
                setPage(1);
                setStatusFilter(e.target.value);
              }}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium"
            >
              <option value="all">All Statuses</option>
              <option value="New">New</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setPage(1);
                setStartDate(e.target.value);
              }}
              className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
              title="From date"
            />
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setPage(1);
                setEndDate(e.target.value);
              }}
              className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
              title="To date"
            />
          </>
        }
      />

      <DataTable
        columns={columns}
        data={messages}
        loading={loading}
        loadingText="Loading contact inbox..."
        onRowClick={handleOpenMessage}
        rowClassName={(m) => (!m.isRead ? 'bg-blue-50/35' : '')}
        emptyState={{
          icon: Mail,
          title: 'No contact messages found',
          description: 'Messages submitted from the public Contact page appear here.',
        }}
        pagination={{
          page,
          pages,
          total,
          onPageChange: (next) => setPage(next),
        }}
      />

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full p-6 space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">{selected.subject}</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  From {selected.name} ({selected.email}) {selected.phone ? `• ${selected.phone}` : ''}
                </p>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="p-1 text-slate-400">
                <X size={20} />
              </button>
            </div>

            <div className="bg-slate-50 rounded-xl p-4 text-sm text-slate-700 whitespace-pre-wrap leading-relaxed border border-slate-200/70">
              {selected.message}
            </div>

            <FormField
              as="textarea"
              label="Internal Admin Notes"
              rows={2}
              value={notesDraft}
              onChange={(e) => setNotesDraft(e.target.value)}
              placeholder="Record follow-up notes..."
            />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-slate-600">Status:</label>
                <select
                  value={selected.status}
                  onChange={(e) => handleUpdate(selected._id, { status: e.target.value })}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold"
                >
                  <option value="New">New</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleUpdate(selected._id, { isRead: !selected.isRead })}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700"
                >
                  <CheckCircle size={14} />
                  {selected.isRead ? 'Mark Unread' : 'Mark Read'}
                </button>
                <button
                  type="button"
                  onClick={() => handleUpdate(selected._id, { adminNotes: notesDraft })}
                  className="px-3.5 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-bold"
                >
                  Save Notes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(confirmDelete)}
        title="Delete Contact Message"
        message={`Delete inquiry from "${confirmDelete?.name}"?`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
};

export default ContactManagement;
