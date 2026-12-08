import { useCallback, useEffect, useState } from 'react';
import {
  Mail,
  Search,
  Trash2,
  Eye,
  Download,
  CheckCircle,
  X,
} from 'lucide-react';
import { contactApi } from '../../services/api';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import ToastBanner from '../../components/admin/ToastBanner';

const ContactManagement = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const [selected, setSelected] = useState(null);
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
      });
      setMessages(res.data?.data || []);
      setUnreadCount(res.data?.unreadCount || 0);
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to load messages' });
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, startDate, endDate]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const handleOpenMessage = async (msg) => {
    setSelected(msg);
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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">Contact Inquiries</h2>
          <p className="text-sm text-slate-500">
            Protected inbox ({unreadCount} unread) • Track status, respond, and export CSV
          </p>
        </div>
        <a
          href={exportUrl}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-blue-800 text-white text-sm font-semibold"
        >
          <Download size={16} />
          Export CSV
        </a>
      </div>

      <ToastBanner notice={notice} onDismiss={() => setNotice(null)} />

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="relative md:col-span-2">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by sender, email, subject, or message..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
        >
          <option value="all">All Statuses</option>
          <option value="New">New</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
        </select>
        <div className="flex gap-2">
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-1/2 px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
            title="From date"
          />
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-1/2 px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
            title="To date"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading messages...</div>
        ) : messages.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            <Mail size={32} className="mx-auto text-slate-300 mb-2" />
            No contact messages match your filters.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {messages.map((m) => (
              <div
                key={m._id}
                onClick={() => handleOpenMessage(m)}
                className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer hover:bg-slate-50 transition ${
                  !m.isRead ? 'bg-blue-50/40' : ''
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {!m.isRead && <span className="w-2 h-2 rounded-full bg-blue-600" />}
                    <span className="font-bold text-slate-900 text-sm">{m.name}</span>
                    <span className="text-xs text-slate-500">&lt;{m.email}&gt;</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        m.status === 'New'
                          ? 'bg-amber-100 text-amber-800'
                          : m.status === 'In Progress'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {m.status}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-800 truncate">{m.subject}</p>
                  <p className="text-xs text-slate-500 truncate">{m.message}</p>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                  <span className="text-xs text-slate-400 mr-2">
                    {new Date(m.createdAt).toLocaleDateString()}
                  </span>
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
              </div>
            ))}
          </div>
        )}
      </div>

      {/* View Message Modal */}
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

            <div className="bg-slate-50 rounded-xl p-4 text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
              {selected.message}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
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

              <button
                type="button"
                onClick={() => handleUpdate(selected._id, { isRead: !selected.isRead })}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700"
              >
                <CheckCircle size={14} />
                Mark as {selected.isRead ? 'Unread' : 'Read'}
              </button>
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
