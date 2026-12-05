'use client';
import { useRef, useState } from 'react';
import { preparePhoto } from '@/lib/prepare-photo';
import { MAX_PHOTOS } from '@/lib/photo-limits';

export default function MemoryPhotos({ photos, onChange, disabled, onPreparing }) {
  const [error, setError] = useState('');
  const [preparing, setPreparing] = useState(false);
  const input = useRef(null);
  async function choose(event) {
    const files = [...event.target.files];
    event.target.value = '';
    setError('');
    if (files.length + photos.length > MAX_PHOTOS) {
      setError('You can attach up to 3 photos. Remove one before adding another.');
      return;
    }
    setPreparing(true);
    onPreparing(true);
    try {
      const added = [];
      for (const file of files) added.push(await preparePhoto(file));
      onChange([...photos, ...added]);
    } catch (error) { setError(error.message); }
    finally { setPreparing(false); onPreparing(false); }
  }
  return <fieldset className="memory-photo-picker" disabled={disabled || preparing}>
    <legend>Memory photos <span>(optional, up to 3)</span></legend>
    <p className="muted">Share your own travel photos. They will be public alongside your story. JPEG, PNG or WebP, up to 10 MB each; we resize them for you.</p>
    <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={choose} aria-label="Choose memory photos" disabled={disabled || preparing || photos.length >= MAX_PHOTOS} />
    {preparing && <p role="status">Preparing your photos...</p>}
    <div className="memory-photos">
      {photos.map((photo, index) => <figure key={photo.id || photo.data}>
        <img src={photo.url || photo.data} alt={`Memory photo preview ${index + 1}`} />
        <button type="button" className="text-button" onClick={() => onChange(photos.filter((_, i) => i !== index))} aria-label={`Remove photo ${index + 1}`}>Remove photo</button>
      </figure>)}
    </div>
    {error && <p className="form-error" role="alert">{error}</p>}
  </fieldset>;
}

