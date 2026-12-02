import { useState, useEffect, useRef } from 'react';
import { Image as ImageIcon, Trash2, UploadCloud, X } from 'lucide-react';

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export default function App() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const [activeImage, setActiveImage] = useState(null);
  const fileInputRef = useRef(null);

  const parseJson = async (res) => {
    const text = await res.text();
    try {
      return text ? JSON.parse(text) : {};
    } catch {
      throw new Error('Server unreachable. Make sure the backend is running.');
    }
  };

  const fetchImages = async () => {
    try {
      const res = await fetch('/api/uploads');
      const data = await parseJson(res);
      if (!res.ok) throw new Error(data.error || 'Failed to load images');
      setImages(data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchImages();
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileSelect = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, GIF, WEBP).');
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setError('');
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const clearSelection = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl('');
    setCaption('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;

    setUploading(true);
    setError('');
    const formData = new FormData();
    formData.append('image', selectedFile);
    if (caption.trim()) formData.append('caption', caption.trim());

    try {
      const res = await fetch('/api/uploads', {
        method: 'POST',
        body: formData
      });
      const data = await parseJson(res);
      if (!res.ok) throw new Error(data.error || 'Upload failed');

      setImages((prev) => [data.data, ...prev]);
      clearSelection();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`/api/uploads/${id}`, { method: 'DELETE' });
      const data = await parseJson(res);
      if (!res.ok) throw new Error(data.error || 'Delete failed');
      setImages((prev) => prev.filter((img) => img._id !== id));
      if (activeImage?._id === id) setActiveImage(null);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="shell">
     {error && <div className="error-banner">{error}</div>}

      <form className="upload-panel" onSubmit={handleUpload}>
        <div
          className={`dropzone ${dragging ? 'dragging' : ''}`}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleFileSelect(e.dataTransfer.files[0]);
          }}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => handleFileSelect(e.target.files[0])}
          />
          <div className="dropzone-icon">
            <UploadCloud size={20} />
          </div>
          <p style={{ fontWeight: 600, fontSize: '0.95rem' }}>
            Drop an image here, or click to browse
          </p>
          <p style={{ color: 'var(--ink-muted)', fontSize: '0.82rem', marginTop: '0.25rem' }}>
            PNG, JPG, GIF or WEBP up to 5MB
          </p>
        </div>

        <div className="preview-box">
          {previewUrl ? (
            <>
              <div className="preview-img-wrap">
                <img src={previewUrl} alt="Selected preview" />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                  <strong>{selectedFile.name}</strong> ({formatBytes(selectedFile.size)})
                </div>
                <input
                  type="text"
                  className="input"
                  placeholder="Add an optional caption..."
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                />
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={uploading}>
                    {uploading ? 'Uploading...' : 'Upload Image'}
                  </button>
                  <button type="button" className="btn btn-ghost" onClick={clearSelection}>
                    Clear
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--ink-muted)',
                fontSize: '0.88rem'
              }}
            >
              <ImageIcon size={28} style={{ marginBottom: '0.5rem', opacity: 0.45 }} />
              <span>Select an image to preview before uploading</span>
            </div>
          )}
        </div>
      </form>

      {loading ? (
        <div className="empty-state">Loading gallery...</div>
      ) : images.length === 0 ? (
        <div className="empty-state">No images uploaded yet. Upload your first image above.</div>
      ) : (
        <div className="gallery-grid">
          {images.map((img) => (
            <div key={img._id} className="card">
              <div className="card-thumb" onClick={() => setActiveImage(img)}>
                <img src={img.url} alt={img.caption || img.originalName} />
              </div>
              <div className="card-body">
                <div style={{ minWidth: 0 }}>
                  <div className="card-caption">{img.caption || img.originalName}</div>
                  <div className="card-meta">{formatBytes(img.size)}</div>
                </div>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => handleDelete(img._id)}
                  aria-label="Delete image"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeImage && (
        <div className="modal-backdrop" onClick={() => setActiveImage(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <img
              className="modal-img"
              src={activeImage.url}
              alt={activeImage.caption || activeImage.originalName}
            />
            <div className="modal-footer">
              <div>
                <div style={{ fontWeight: 600 }}>{activeImage.caption || activeImage.originalName}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                  {activeImage.mimetype} · {formatBytes(activeImage.size)}
                </div>
              </div>
              <button type="button" className="btn btn-ghost" onClick={() => setActiveImage(null)}>
                <X size={16} /> Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
