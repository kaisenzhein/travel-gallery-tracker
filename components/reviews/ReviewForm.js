'use client';

import { useState } from 'react';
import MemoryPhotos from './MemoryPhotos';

export default function ReviewForm({ review, destinationName, onSubmit, onCancel }) {
  const [displayName, setDisplayName] = useState(review?.display_name || '');
  const [rating, setRating] = useState(review?.rating ?? '');
  const [comment, setComment] = useState(review?.comment || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [photos, setPhotos] = useState(review?.photos || []);
  const [preparing, setPreparing] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (preparing || saving) return;
    setSaving(true);
    setError('');
    try {
      await onSubmit({
        display_name: displayName,
        rating: rating === '' ? null : Number(rating),
        comment,
        photos: photos.map(photo => photo.id ? { id: photo.id } : { data: photo.data }),
      }, review?.id);
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="review-form" onSubmit={handleSubmit} aria-labelledby="review-form-heading">
      <span className="eyebrow">A MEMORY WORTH SHARING</span>
      <h3 id="review-form-heading">{review ? 'Edit your experience' : 'Tell your story'}</h3>
      <p className="review-public-notice">Your name, writing, rating and photos will be visible to everyone viewing {destinationName}.</p>
      <label className="form-field">
        Display name or nickname
        <input required minLength={2} maxLength={60} value={displayName} disabled={saving}
          onChange={(event) => setDisplayName(event.target.value)} placeholder="How should your name appear?" />
      </label>
      <label className="form-field">
        Your rating <span>(optional)</span>
        <select value={rating} onChange={(event) => setRating(event.target.value)} disabled={saving}>
          <option value="">No rating — just sharing a memory</option>
          <option value="5">5 stars — Loved it</option>
          <option value="4">4 stars — Really enjoyed it</option>
          <option value="3">3 stars — It was okay</option>
          <option value="2">2 stars — Could be better</option>
          <option value="1">1 star — Disappointing</option>
        </select>
      </label>
      <label className="form-field">
        Your review or memory
        <textarea required minLength={5} maxLength={2000} rows={6} value={comment} disabled={saving}
          onChange={(event) => setComment(event.target.value)}
          placeholder="A moment you remember, something you enjoyed, or a tip for another traveller..." />
        <small>{comment.length} / 2,000 characters</small>
      </label>
      <MemoryPhotos photos={photos} onChange={setPhotos} disabled={saving} onPreparing={setPreparing} />
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="review-form-actions">
        <button className="button primary" disabled={saving || preparing}>
          {saving ? 'Publishing...' : review ? 'Update public post' : 'Publish experience'}
        </button>
        {review && <button type="button" className="button subtle" onClick={onCancel} disabled={saving || preparing}>Cancel edit</button>}
      </div>
      <span className="browser-note">One post per destination in this browser. You can edit or delete it here later.</span>
    </form>
  );
}
