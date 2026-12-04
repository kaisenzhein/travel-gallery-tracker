import { InputError } from './validation.js';

// Shared server rules for new reviews and edits. Private trip notes are never read.
export function validateReview(body) {
  const displayName = typeof body.display_name === 'string' ? body.display_name.trim() : '';
  const comment = typeof body.comment === 'string' ? body.comment.trim() : '';
  const rating = body.rating === undefined || body.rating === '' ? null : body.rating;

  if (displayName.length < 2 || displayName.length > 60) {
    throw new InputError('Your display name must be 2-60 characters.');
  }
  if (comment.length < 5 || comment.length > 2000) {
    throw new InputError('Write a review or memory between 5 and 2,000 characters.');
  }
  if (rating !== null && (!Number.isInteger(rating) || rating < 1 || rating > 5)) {
    throw new InputError('Choose a rating from 1 to 5 stars, or leave it unrated.');
  }

  return { display_name: displayName, comment, rating };
}

export function reviewPermissions(review, visitorId, admin = false) {
  const isOwner = review.visitor_id === visitorId;
  return { is_owner: isOwner, can_delete: isOwner || admin };
}

// Explicit fields prevent visitor IDs or other internal data reaching the browser.
export function publicReview(review, visitorId, admin = false) {
  return {
    id: review.id,
    destination_id: review.destination_id,
    display_name: review.display_name,
    rating: review.rating === null ? null : Number(review.rating),
    comment: review.comment,
    posted_on: String(review.created_at).slice(0, 10),
    ...reviewPermissions(review, visitorId, admin),
  };
}
