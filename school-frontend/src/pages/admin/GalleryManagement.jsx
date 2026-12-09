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
  ArrowLeft,
  ArrowRight,
  Upload,
  ExternalLink,
  Star,
  Calendar,
  MapPin,
} from 'lucide-react';
import { galleryApi, resolveMediaUrl } from '../../services/api';
import ImageUploader from '../../components/admin/ImageUploader';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import ToastBanner from '../../components/admin/ToastBanner';
import PageHeader from '../../components/admin/PageHeader';
import AdminCard from '../../components/admin/AdminCard';
import SearchBar from '../../components/admin/SearchBar';
import FormField from '../../components/admin/FormField';
import EmptyState from '../../components/admin/EmptyState';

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
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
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
  const [savedCaptionId, setSavedCaptionId] = useState('');

  const [confirmDeleteAlbum, setConfirmDeleteAlbum] = useState(null);
  const [confirmDeletePhoto, setConfirmDeletePhoto] = useState(null);

  const fetchAlbums = useCallback(async () => {
    try {
      setLoading(true);
      const res = await galleryApi.getAll({ includeAll: 'true' });
      const list = res.data?.data || [];
      setAlbums(list);
      setSelectedAlbum((prev) => (prev ? list.find((a) => a._id === prev._id) || null : null));
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to load gallery albums' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAlbums();
  }, [fetchAlbums]);

  const categories = ['all', ...new Set(albums.map((a) => a.category).filter(Boolean))];
  const filteredAlbums = albums.filter((alb) => {
    if (categoryFilter !== 'all' && alb.category !== categoryFilter) return false;
    if (statusFilter === 'published' && !alb.isPublished) return false;
    if (statusFilter === 'draft' && alb.isPublished) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        alb.title?.toLowerCase().includes(q) ||
        alb.description?.toLowerCase().includes(q) ||
        alb.location?.toLowerCase().includes(q)
      );
    }
    return true;
  });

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
        setNotice({ type: 'success', text: `Created album "${albumForm.title}". Add photos in the workspace below.` });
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
        text: `Album "${alb.title}" ${!alb.isPublished ? 'published' : 'moved to draft'}.`,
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
        if (evt.total) setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
      });
      setSelectedAlbum(res.data?.data);
      setMultiFiles([]);
      setUploadProgress(0);
      setNotice({ type: 'success', text: `Uploaded ${multiFiles.length} photo(s) to "${selectedAlbum.title}".` });
      fetchAlbums();
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Photo upload failed' });
    } finally {
      setUploadingPhotos(false);
    }
  };

  const handleSetAsCover = async (photo) => {
    if (!selectedAlbum) return;
    try {
      const res = await galleryApi.update(selectedAlbum._id, {
        coverImage: { url: photo.url, publicId: photo.publicId || '' },
      });
      setSelectedAlbum(res.data?.data);
      setNotice({ type: 'success', text: 'Album cover photo updated.' });
      fetchAlbums();
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to update cover photo' });
    }
  };

  const handleCaptionBlur = async (photoId, caption) => {
    if (!selectedAlbum) return;
    try {
      const res = await galleryApi.updatePhoto(selectedAlbum._id, photoId, { caption });
      setSelectedAlbum(res.data?.data);
      setSavedCaptionId(photoId);
      setTimeout(() => setSavedCaptionId(''), 1800);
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
      if (selectedAlbum?._id === confirmDeleteAlbum._id) setSelectedAlbum(null);
      setConfirmDeleteAlbum(null);
      setNotice({ type: 'success', text: 'Album deleted.' });
      fetchAlbums();
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.error || 'Failed to delete album' });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Gallery Albums & Photos"
        subtitle="Create event albums, upload multiple photos, set covers, edit captions, reorder, and publish"
        badge={`${albums.length} albums`}
        actions={
          <button
            type="button"
            onClick={openCreateAlbum}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold shadow-sm"
          >
            <Plus size={16} />
            New Event Album
          </button>
        }
      />

      <ToastBanner notice={notice} onDismiss={() => setNotice(null)} />

      {/* Selected Album Photo Workspace */}
      {selectedAlbum ? (
        <AdminCard
          title={`Album Workspace: ${selectedAlbum.title}`}
          subtitle={`${selectedAlbum.photos?.length || 0} photos • ${selectedAlbum.isPublished ? 'Published' : 'Draft'}`}
          icon={ImageIcon}
          headerRight={
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => togglePublish(selectedAlbum)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold ${
                  selectedAlbum.isPublished
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                }`}
              >
                {selectedAlbum.isPublished ? <Eye size={14} /> : <EyeOff size={14} />}
                {selectedAlbum.isPublished ? 'Published' : 'Publish Album'}
              </button>
              <Link
                to={`/gallery/${selectedAlbum.slug}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
              >
                <ExternalLink size={14} /> Preview
              </Link>
              <button
                type="button"
                onClick={() => setSelectedAlbum(null)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <ArrowLeft size={14} /> Back to Albums
              </button>
            </div>
          }
        >
          <div className="space-y-6">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
              <ImageUploader
                label="Upload Multiple Photos to This Album"
                multiple
                uploadProgress={uploadProgress}
                onSelectFiles={(files) => setMultiFiles(files)}
              />
              {multiFiles.length > 0 && (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-slate-600">
                    {multiFiles.length} file(s) ready to upload
                  </span>
                  <button
                    type="button"
                    onClick={handleUploadPhotos}
                    disabled={uploadingPhotos}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold disabled:opacity-60"
                  >
                    <Upload size={14} />
                    {uploadingPhotos ? 'Uploading...' : `Upload ${multiFiles.length} Photo(s)`}
                  </button>
                </div>
              )}
            </div>

            {(selectedAlbum.photos || []).length === 0 ? (
              <EmptyState
                icon={ImageIcon}
                title="No photos in this album yet"
                description="Select one or more photos above to upload them into this album."
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {selectedAlbum.photos.map((photo, index) => {
                  const isCover = selectedAlbum.coverImage?.url === photo.url;
                  return (
                    <div
                      key={photo._id}
                      className={`rounded-2xl border overflow-hidden bg-slate-50 flex flex-col ${
                        isCover ? 'border-blue-500 ring-2 ring-blue-500/20' : 'border-slate-200'
                      }`}
                    >
                      <div className="relative h-44 bg-slate-200">
                        <img
                          src={resolveMediaUrl(photo.url)}
                          alt={photo.caption || 'Album photo'}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/60 text-white text-[10px] font-bold">
                          #{index + 1}
                        </span>
                        {isCover && (
                          <span className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-blue-600 text-white text-[10px] font-bold flex items-center gap-1">
                            <Star size={10} /> Cover
                          </span>
                        )}
                      </div>

                      <div className="p-3 space-y-2.5 bg-white flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[10px] font-semibold uppercase text-slate-400">Caption</span>
                            {savedCaptionId === photo._id && (
                              <span className="text-[10px] font-bold text-emerald-600">Saved</span>
                            )}
                          </div>
                          <input
                            type="text"
                            defaultValue={photo.caption || ''}
                            placeholder="Write photo caption..."
                            onBlur={(e) => {
                              if (e.target.value !== (photo.caption || '')) {
                                handleCaptionBlur(photo._id, e.target.value);
                              }
                            }}
                            className="w-full px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                          />
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={index === 0}
                              onClick={() => handleMovePhoto(index, -1)}
                              className="p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 disabled:opacity-40"
                              title="Move earlier"
                            >
                              <ArrowLeft size={13} />
                            </button>
                            <button
                              type="button"
                              disabled={index === selectedAlbum.photos.length - 1}
                              onClick={() => handleMovePhoto(index, 1)}
                              className="p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 disabled:opacity-40"
                              title="Move later"
                            >
                              <ArrowRight size={13} />
                            </button>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {!isCover && (
                              <button
                                type="button"
                                onClick={() => handleSetAsCover(photo)}
                                className="px-2 py-1 rounded-lg bg-amber-50 text-amber-800 text-[11px] font-semibold hover:bg-amber-100"
                                title="Use as album cover"
                              >
                                Set Cover
                              </button>
                            )}
                            <label className="px-2 py-1 rounded-lg bg-blue-50 text-blue-700 text-[11px] font-semibold cursor-pointer hover:bg-blue-100">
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
                              className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                              title="Delete photo"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </AdminCard>
      ) : (
        <>
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search albums by title, description, or location..."
            filters={
              <>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>{c === 'all' ? 'All Categories' : c}</option>
                  ))}
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium"
                >
                  <option value="all">All Statuses</option>
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </>
            }
          />

          {loading ? (
            <AdminCard>
              <div className="py-10 text-center text-sm text-slate-500">Loading gallery albums...</div>
            </AdminCard>
          ) : filteredAlbums.length === 0 ? (
            <AdminCard>
              <EmptyState
                icon={ImageIcon}
                title="No gallery albums found"
                description="Create an event album to start uploading and organizing school photographs."
                action={
                  <button
                    type="button"
                    onClick={openCreateAlbum}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold"
                  >
                    <Plus size={14} /> New Event Album
                  </button>
                }
              />
            </AdminCard>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredAlbums.map((alb) => (
                <div
                  key={alb._id}
                  className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col"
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
                        alb.isPublished ? 'bg-emerald-600 text-white' : 'bg-slate-800/85 text-white'
                      }`}
                    >
                      {alb.isPublished ? 'Published' : 'Draft'}
                    </span>
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-semibold bg-white/95 text-slate-800 shadow-xs">
                      {alb.photos?.length || 0} photos
                    </span>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-blue-600">
                        <span>{alb.category}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1 text-slate-500">
                          <Calendar size={11} />
                          {new Date(alb.eventDate).toLocaleDateString()}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 mt-1 line-clamp-1">{alb.title}</h3>
                      {alb.location && (
                        <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                          <MapPin size={11} /> {alb.location}
                        </p>
                      )}
                      <p className="text-xs text-slate-500 mt-1.5 line-clamp-2">{alb.description}</p>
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
        </>
      )}

      {/* Create / Edit Album Modal */}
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

              <FormField
                label="Album Title"
                required
                value={albumForm.title}
                onChange={(e) => setAlbumForm({ ...albumForm, title: e.target.value })}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  label="Event Date"
                  required
                  type="date"
                  value={albumForm.eventDate}
                  onChange={(e) => setAlbumForm({ ...albumForm, eventDate: e.target.value })}
                />
                <FormField label="Category">
                  <select
                    value={albumForm.category}
                    onChange={(e) => setAlbumForm({ ...albumForm, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm"
                  >
                    {['Campus', 'Sports', 'Science', 'Cultural', 'Celebrations', 'Academic'].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </FormField>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  label="Location"
                  value={albumForm.location}
                  onChange={(e) => setAlbumForm({ ...albumForm, location: e.target.value })}
                />
                <FormField
                  label="Tags (comma separated)"
                  value={albumForm.tags}
                  onChange={(e) => setAlbumForm({ ...albumForm, tags: e.target.value })}
                />
              </div>

              <FormField
                as="textarea"
                label="Description"
                rows={3}
                value={albumForm.description}
                onChange={(e) => setAlbumForm({ ...albumForm, description: e.target.value })}
              />

              <FormField
                as="checkbox"
                label="Publish immediately on public Gallery page"
                checked={albumForm.isPublished}
                onChange={(e) => setAlbumForm({ ...albumForm, isPublished: e.target.checked })}
              />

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
