import { useState, useRef } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import { resolveMediaUrl } from '../../services/api';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;

const ImageUploader = ({
  label = 'Upload Image',
  currentUrl = '',
  multiple = false,
  onSelectFile,
  onSelectFiles,
  onRemove,
  uploadProgress = 0,
  accept = 'image/jpeg,image/png,image/webp',
}) => {
  const [previews, setPreviews] = useState([]);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  const validateFiles = (files) => {
    const valid = [];
    for (const file of files) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setError('Only JPEG, PNG, and WebP images are allowed.');
        continue;
      }
      if (file.size > MAX_BYTES) {
        setError(`"${file.name}" exceeds the 5MB maximum size limit.`);
        continue;
      }
      valid.push(file);
    }
    return valid;
  };

  const handleChange = (e) => {
    setError('');
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const valid = validateFiles(files);
    if (!valid.length) return;

    const nextPreviews = valid.map((file) => ({
      name: file.name,
      url: URL.createObjectURL(file),
    }));

    if (multiple) {
      setPreviews(nextPreviews);
      onSelectFiles?.(valid);
    } else {
      setPreviews([nextPreviews[0]]);
      onSelectFile?.(valid[0]);
    }
  };

  const clearSelection = () => {
    previews.forEach((p) => URL.revokeObjectURL(p.url));
    setPreviews([]);
    if (inputRef.current) inputRef.current.value = '';
    onRemove?.();
  };

  const displayUrl = previews[0]?.url || (currentUrl ? resolveMediaUrl(currentUrl) : '');

  return (
    <div>
      {label && <label className="block text-xs font-semibold text-slate-700 mb-1.5">{label}</label>}

      {!multiple && displayUrl && (
        <div className="relative inline-block mb-3 group">
          <img
            src={displayUrl}
            alt="Preview"
            loading="lazy"
            decoding="async"
            className="w-28 h-28 object-cover rounded-xl border border-slate-200 shadow-sm"
          />
          <button
            type="button"
            onClick={clearSelection}
            className="absolute -top-2 -right-2 bg-red-600 text-white p-1 rounded-full shadow hover:bg-red-700"
            title="Remove image"
          >
            <X size={13} />
          </button>
        </div>
      )}

      {multiple && previews.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 mb-3">
          {previews.map((item, idx) => (
            <div key={idx} className="relative rounded-lg overflow-hidden border border-slate-200 aspect-square">
              <img
                src={item.url}
                alt={item.name}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
      )}

      <div
        onClick={() => inputRef.current?.click()}
        className="border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-xl p-4 text-center cursor-pointer bg-slate-50/70 hover:bg-blue-50/40 transition"
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleChange}
          className="hidden"
        />
        <div className="flex flex-col items-center gap-1.5 text-slate-600">
          {multiple ? <ImageIcon size={22} className="text-blue-600" /> : <Upload size={20} className="text-blue-600" />}
          <p className="text-xs font-semibold">
            {multiple ? 'Click to select multiple images (JPEG, PNG, WebP)' : 'Click to select image (JPEG, PNG, WebP)'}
          </p>
          <p className="text-[11px] text-slate-400">Max 5MB per file</p>
        </div>
      </div>

      {uploadProgress > 0 && uploadProgress < 100 && (
        <div className="mt-2">
          <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
            <div
              className="bg-blue-600 h-2 transition-all duration-200"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
          <p className="text-[11px] text-blue-600 font-semibold mt-1">Uploading: {uploadProgress}%</p>
        </div>
      )}

      {error && <p className="text-xs text-red-600 mt-1.5 font-medium">{error}</p>}
    </div>
  );
};

export default ImageUploader;
