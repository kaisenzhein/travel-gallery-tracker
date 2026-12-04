'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { apiRequest } from '@/lib/api-client';
import { ErrorBox } from '../ui';
import ReviewCard from './ReviewCard';
import ReviewForm from './ReviewForm';

// This public list has its own endpoint; it never fetches private travel notes.
export default function ReviewSection({ destinationId, destinationName }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const formContainer = useRef(null);

  const loadReviews = useCallback(async () => {
    setError('');
    try {
      const data = await apiRequest(`/api/destinations/${destinationId}/reviews`);
      setReviews(data.reviews);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [destinationId]);

  useEffect(() => { loadReviews(); }, [loadReviews]);

  async function publishReview(form, reviewId) {
    setMessage('');
    const result = await apiRequest(
      reviewId ? `/api/reviews/${reviewId}` : `/api/destinations/${destinationId}/reviews`,
      { method: reviewId ? 'PUT' : 'POST', body: JSON.stringify(form) },
    );
    setEditingId(null);
    setMessage(result.message);
    await loadReviews();
  }

  function startEditing(review) {
    setEditingId(review.id);
    setMessage('');
    formContainer.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    // Wait for the edit form to mount before moving keyboard focus into it.
    requestAnimationFrame(() => formContainer.current?.querySelector('input')?.focus({ preventScroll: true }));
  }

  async function deleteReview(review) {
    if (!window.confirm(`Delete the public post by ${review.display_name}? This cannot be undone.`)) return;
    setDeletingId(review.id);
    setMessage('');
    try {
      const result = await apiRequest(`/api/reviews/${review.id}`, { method: 'DELETE' });
      setEditingId(null);
      setMessage(result.message);
      await loadReviews();
    } catch (error) {
      setError(error.message);
    } finally {
      setDeletingId(null);
    }
  }

  const ownReview = reviews.find((review) => review.is_owner);
  const editingReview = reviews.find((review) => review.id === editingId);
  const ratedReviews = reviews.filter((review) => review.rating !== null);
  const average = ratedReviews.length
    ? (ratedReviews.reduce((sum, review) => sum + review.rating, 0) / ratedReviews.length).toFixed(1)
    : null;

  return (
    <section className="reviews-section" aria-labelledby="reviews-heading">
      <div className="section-heading">
        <div>
          <span className="eyebrow">THROUGH OTHER TRAVELLERS' EYES</span>
          <h2 id="reviews-heading">Reviews &amp; memories</h2>
          <p className="muted">Little moments, honest experiences, and stories from this place.</p>
        </div>
        {!loading && !error && <div className="review-summary">
          {average && <strong><span aria-hidden="true">★</span> {average}<small> / 5</small></strong>}
          <span>{reviews.length} {reviews.length === 1 ? 'public post' : 'public posts'}</span>
          {average && <small>From {ratedReviews.length} {ratedReviews.length === 1 ? 'rating' : 'ratings'}</small>}
        </div>}
      </div>

      {message && <p className="review-feedback" role="status">{message}</p>}
      {error && <ErrorBox message={error} retry={loadReviews} />}
      {loading ? <p className="muted" role="status">Loading shared experiences...</p> : !error && (
        <div className="reviews-layout">
          <div className="review-list">
            {reviews.length === 0 ? (
              <div className="review-empty">
                <span aria-hidden="true">✦</span>
                <h3>Every place has a story.</h3>
                <p>Be the first to share a memory or experience from {destinationName}.</p>
              </div>
            ) : reviews.map((review) => (
              <ReviewCard key={review.id} review={review} onEdit={startEditing}
                onDelete={deleteReview} busy={deletingId !== null} />
            ))}
          </div>
          <div ref={formContainer} className="review-form-container">
            {ownReview && !editingReview ? (
              <div className="review-posted-panel">
                <h3>Your story is part of this place.</h3>
                <p>You have already shared an experience. Update it whenever you have something new to add.</p>
                <button className="button primary" onClick={() => startEditing(ownReview)}>Edit your post</button>
              </div>
            ) : (
              <ReviewForm key={editingReview?.id || 'new'} review={editingReview}
                destinationName={destinationName} onSubmit={publishReview} onCancel={() => setEditingId(null)} />
            )}
          </div>
        </div>
      )}
    </section>
  );
}
