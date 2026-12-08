import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Edit3,
  Trash2,
  X,
  Image as ImageIcon,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Upload,
  ExternalLink,
} from 'lucide-react';
import { galleryApi, resolveMediaUrl } from '../../services/api';
import ImageUploader from '../../components/admin/ImageUploader';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import ToastBanner from '../../components/admin/ToastBanner';

const emptyAlbumForm = {
  title: '',
  description: '',
  category: 'Campus',
  eventDate: new Date().toISOString().slice(0, 10),
  location: '',
  tags: '',
  isPublished: false,
};

const GalleryManagement = () => {
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);

  const [albumModalOpen, setAlbumModalOpen] = useState(false);
  const [editingAlbum, setEditingAlbum] = useState(null);
  const [albumForm, setAlbumForm] = useState(emptyAlbumForm);
  const [coverFile, setCoverFile] = useState(null);
  const [savingAlbum, setSavingAlbum] = useState(false);

  const [selectedAlbum, setSelectedAlbum] = useState(null);
  const [multiFiles, setMultiFiles] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);

  const [confirmDeleteAlbum, setConfirmDeleteAlbum] = useState(null);
  const [confirmDeletePhoto, setConfirmDeletePhoto] = useState(null);

  const fetchAlbums = useCallback(async () => {
    try {
      setLoading(true);
      const res = await galleryApi.getAll({ includeAll: 'true' });
      const list = res.data?.data || [];
      setAlbums(list);
      setSelectedAlbum((prev) => (prev ? list.find((a) => a._id === prev._id) || prev : null));
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to load gallery albums' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAlbums();
  }, [fetchAlbums]);

  const openCreateAlbum = () => {
    setEditingAlbum(null);
    setAlbumForm(emptyAlbumForm);
    setCoverFile(null);
    setAlbumModalOpen(true);
  };

  const openEditAlbum = (alb) => {
    setEditingAlbum(alb);
    setAlbumForm({
      title: alb.title || '',
      description: alb.description || '',
      category: alb.category || 'Campus',
      eventDate: alb.eventDate ? new Date(alb.eventDate).toISOString().slice(0, 10) : '',
      location: alb.location || '',
      tags: Array.isArray(alb.tags) ? alb.tags.join(', ') : '',
      isPublished: Boolean(alb.isPublished),
    });
    setCoverFile(null);
    setAlbumModalOpen(true);
  };

  const handleSaveAlbum = async (e) => {
    e.preventDefault();
    setSavingAlbum(true);
    try {
      const fd = new FormData();
      Object.entries(albumForm).forEach(([k, v]) => fd.append(k, v));
      if (coverFile) fd.append('coverImage', coverFile);

      if (editingAlbum) {
        await galleryApi.update(editingAlbum._id, fd);
        setNotice({ type: 'success', text: `Updated album "${albumForm.title}".` });
      } else {
        const res = await galleryApi.create(fd);
        setNotice({ type: 'success', text: `Created album "${albumForm.title}". Now upload photos below.` });
        setSelectedAlbum(res.data?.data || null);
      }
      setAlbumModalOpen(false);
      fetchAlbums();
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to save album' });
    } finally {
      setSavingAlbum(false);
    }
  };

  const togglePublish = async (alb) => {
    try {
      await galleryApi.update(alb._id, { isPublished: !alb.isPublished });
      setNotice({
        type: 'success',
        text: `Album "${alb.title}" ${!alb.isPublished ? 'published' : 'unpublished'}.`,
      });
      fetchAlbums();
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to update publish state' });
    }
  };

  const handleUploadPhotos = async () => {
    if (!selectedAlbum || multiFiles.length === 0) return;
    setUploadingPhotos(true);
    setUploadProgress(0);
    try {
      const fd = new FormData();
      multiFiles.forEach((file) => fd.append('photos', file));
      const res = await galleryApi.addPhotos(selectedAlbum._id, fd, (evt) => {
        if (evt.total) {
          setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
        }
      });
      setSelectedAlbum(res.data?.data);
      setMultiFiles([]);
      setUploadProgress(0);
      setNotice({ type: 'success', text: `Uploaded ${multiFiles.length} photo(s).` });
      fetchAlbums();
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Photo upload failed' });
    } finally {
      setUploadingPhotos(false);
    }
  };

  const handleCaptionBlur = async (photoId, caption) => {
    if (!selectedAlbum) return;
    try {
      const res = await galleryApi.updatePhoto(selectedAlbum._id, photoId, { caption });
      setSelectedAlbum(res.data?.data);
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to save caption' });
    }
  };

  const handleReplacePhoto = async (photoId, file) => {
    if (!selectedAlbum || !file) return;
    try {
      const fd = new FormData();
      fd.append('photo', file);
      const res = await galleryApi.updatePhoto(selectedAlbum._id, photoId, fd);
      setSelectedAlbum(res.data?.data);
      setNotice({ type: 'success', text: 'Photo replaced successfully.' });
      fetchAlbums();
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to replace photo' });
    }
  };

  const handleMovePhoto = async (index, direction) => {
    if (!selectedAlbum) return;
    const photos = [...(selectedAlbum.photos || [])];
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= photos.length) return;
    const [moved] = photos.splice(index, 1);
    photos.splice(targetIdx, 0, moved);

    try {
      const res = await galleryApi.update(selectedAlbum._id, {
        photosOrder: photos.map((p) => p._id),
      });
      setSelectedAlbum(res.data?.data);
      fetchAlbums();
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to reorder photos' });
    }
  };

  const handleDeletePhoto = async () => {
    if (!selectedAlbum || !confirmDeletePhoto) return;
    try {
      const res = await galleryApi.removePhoto(selectedAlbum._id, confirmDeletePhoto._id);
      setSelectedAlbum(res.data?.data);
      setConfirmDeletePhoto(null);
      setNotice({ type: 'success', text: 'Photo removed from album.' });
      fetchAlbums();
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to remove photo' });
    }
  };

  const handleDeleteAlbum = async () => {
    if (!confirmDeleteAlbum) return;
    try {
      await galleryApi.remove(confirmDeleteAlbum._id);
      if (selectedAlbum?._id === confirmDeleteAlbum._id) {
        setSelectedAlbum(null);
      }
      setConfirmDeleteAlbum(null);
      setNotice({ type: 'success', text: 'Album deleted.' });
      fetchAlbums();
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to delete album' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">Gallery Albums & Photos</h2>
          <p className="text-sm text-slate-500">Create event albums, upload multiple photos, edit captions, and publish (sorted newest first)</p>
        </div>
        <button
          type="button"
          onClick={openCreateAlbum}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold"
        >
          <Plus size={16} />
          New Event Album
        </button>
      </div>

      <ToastBanner notice={notice} onDismiss={() => setNotice(null)} />

      {/* Albums Grid */}
      {loading ? (
        <div className="bg-white rounded-2xl p-10 text-center text-sm text-slate-500 border border-slate-200">
          Loading albums...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {albums.map((alb) => (
            <div
              key={alb._id}
              className={`bg-white rounded-2xl border overflow-hidden shadow-sm flex flex-col ${
                selectedAlbum?._id === alb._id ? 'ring-2 ring-blue-600 border-blue-600' : 'border-slate-200'
              }`}
            >
              <div className="h-44 bg-slate-100 relative overflow-hidden">
                {alb.coverImage?.url ? (
                  <img
                    src={resolveMediaUrl(alb.coverImage.url)}
                    alt={alb.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400">
                    <ImageIcon size={36} />
                  </div>
                )}
                <span
                  className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-bold ${
                    alb.isPublished ? 'bg-emerald-600 text-white' : 'bg-slate-800/80 text-white'
                  }`}
                >
                  {alb.isPublished ? 'Published' : 'Draft'}
                </span>
                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-semibold bg-white/90 text-slate-800">
                  {alb.photos?.length || 0} photos
                </span>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                    {alb.category} • {new Date(alb.eventDate).toLocaleDateString()}
                  </p>
                  <h3 className="text-base font-bold text-slate-900 mt-1 line-clamp-1">{alb.title}</h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{alb.description}</p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 mt-4 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setSelectedAlbum(alb)}
                    className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 text-xs font-bold hover:bg-blue-100"
                  >
                    Manage Photos
                  </button>
                  <div className="flex items-center gap-1">
                    <Link
                      to={`/gallery/${alb.slug}`}
                      target="_blank"
                      className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                      title="Preview album"
                    >
                      <ExternalLink size={15} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => togglePublish(alb)}
                      className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100"
                      title={alb.isPublished ? 'Unpublish' : 'Publish'}
                    >
                      {alb.isPublished ? <Eye size={15} /> : <EyeOff size={15} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditAlbum(alb)}
                      className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50"
                      title="Edit details"
                    >
                      <Edit3 size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteAlbum(alb)}
                      className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                      title="Delete album"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Selected Album Photo Manager */}
      {selectedAlbum && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">
                Photos in "{selectedAlbum.title}"
              </h3>
              <p className="text-xs text-slate-500">
                Upload multiple photos, reorder, replace, or update captions
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedAlbum(null)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
            >
              <X size={20} />
            </button>
          </div>

          <div className="space-y-3">
            <ImageUploader
              label="Upload Multiple Photos"
              multiple
              uploadProgress={uploadProgress}
              onSelectFiles={(files) => setMultiFiles(files)}
            />
            {multiFiles.length > 0 && (
              <button
                type="button"
                onClick={handleUploadPhotos}
                disabled={uploadingPhotos}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold disabled:opacity-60"
              >
                <Upload size={16} />
                {uploadingPhotos ? 'Uploading...' : `Upload ${multiFiles.length} Selected Photo(s)`}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(selectedAlbum.photos || []).map((photo, index) => (
              <div
                key={photo._id}
                className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50 flex flex-col"
              >
                <img
                  src={resolveMediaUrl(photo.url)}
                  alt={photo.caption || 'Album photo'}
                  className="w-full h-44 object-cover"
                />
                <div className="p-3 space-y-2.5">
                  <input
                    type="text"
                    defaultValue={photo.caption || ''}
                    placeholder="Add caption..."
                    onBlur={(e) => {
                      if (e.target.value !== (photo.caption || '')) {
                        handleCaptionBlur(photo._id, e.target.value);
                      }
                    }}
                    className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => handleMovePhoto(index, -1)}
                        className="p-1.5 rounded bg-white border border-slate-200 text-slate-600 disabled:opacity-40"
                        title="Move up"
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        disabled={index === (selectedAlbum.photos?.length || 1) - 1}
                        onClick={() => handleMovePhoto(index, 1)}
                        className="p-1.5 rounded bg-white border border-slate-200 text-slate-600 disabled:opacity-40"
                        title="Move down"
                      >
                        <ArrowDown size={13} />
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="px-2.5 py-1 rounded bg-blue-50 text-blue-700 text-xs font-semibold cursor-pointer hover:bg-blue-100">
                        Replace
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleReplacePhoto(photo._id, f);
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => setConfirmDeletePhoto(photo)}
                        className="p-1.5 rounded bg-red-50 text-red-600 hover:bg-red-100"
                        title="Delete photo"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create/Edit Album Modal */}
      {albumModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <h3 className="text-lg font-bold text-slate-900">
                {editingAlbum ? 'Edit Album Details' : 'Create New Event Album'}
              </h3>
              <button type="button" onClick={() => setAlbumModalOpen(false)} className="p-1 text-slate-400">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveAlbum} className="space-y-4">
              <ImageUploader
                label="Cover Image"
                currentUrl={editingAlbum?.coverImage?.url}
                onSelectFile={(f) => setCoverFile(f)}
              />

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Album Title *</label>
                <input
                  type="text"
                  required
                  value={albumForm.title}
                  onChange={(e) => setAlbumForm({ ...albumForm, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Event Date *</label>
                  <input
                    type="date"
                    required
                    value={albumForm.eventDate}
                    onChange={(e) => setAlbumForm({ ...albumForm, eventDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={albumForm.category}
                    onChange={(e) => setAlbumForm({ ...albumForm, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  >
                    {['Campus', 'Sports', 'Science', 'Cultural', 'Celebrations', 'Academic'].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Location</label>
                  <input
                    type="text"
                    value={albumForm.location}
                    onChange={(e) => setAlbumForm({ ...albumForm, location: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Tags (comma separated)</label>
                  <input
                    type="text"
                    value={albumForm.tags}
                    onChange={(e) => setAlbumForm({ ...albumForm, tags: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={albumForm.description}
                  onChange={(e) => setAlbumForm({ ...albumForm, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={albumForm.isPublished}
                  onChange={(e) => setAlbumForm({ ...albumForm, isPublished: e.target.checked })}
                  className="rounded"
                />
                Publish immediately on public Gallery page
              </label>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setAlbumModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingAlbum}
                  className="px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold disabled:opacity-60"
                >
                  {savingAlbum ? 'Saving...' : editingAlbum ? 'Update Album' : 'Create Album'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(confirmDeleteAlbum)}
        title="Delete Gallery Album"
        message={`Delete "${confirmDeleteAlbum?.title}" and all ${confirmDeleteAlbum?.photos?.length || 0} photo(s)?`}
        confirmLabel="Delete Album"
        onConfirm={handleDeleteAlbum}
        onCancel={() => setConfirmDeleteAlbum(null)}
      />

      <ConfirmDialog
        isOpen={Boolean(confirmDeletePhoto)}
        title="Delete Photo"
        message="Remove this photo from the gallery album?"
        confirmLabel="Remove Photo"
        onConfirm={handleDeletePhoto}
        onCancel={() => setConfirmDeletePhoto(null)}
      />
    </div>
  );
};

export default GalleryManagement;
