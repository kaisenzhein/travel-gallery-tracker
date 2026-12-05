import Icon from '../Icons';

// JSX renders the comment as plain text; submitted HTML is never executed.
export default function ReviewCard({ review, onEdit, onDelete, busy }) {
  const date = new Date(`${review.posted_on}T12:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  });

  return (
    <article className="review-card">
      <div className="review-card-heading">
        <span className="review-avatar" aria-hidden="true">{review.display_name.slice(0, 1).toUpperCase()}</span>
        <div className="review-author">
          <strong>{review.display_name}</strong>
          <time dateTime={review.posted_on}>{date}</time>
        </div>
        {review.is_owner && <span className="tag">Your post</span>}
      </div>
      {review.rating !== null && (
        <div className="review-stars" aria-label={`${review.rating} out of 5 stars`}>
          <span aria-hidden="true">{'★'.repeat(review.rating)}<span>{'☆'.repeat(5 - review.rating)}</span></span>
        </div>
      )}
      <p className="review-comment">{review.comment}</p>
      {!!review.photos?.length && <div className="memory-photos">
        {review.photos.map((photo, index) => <a href={photo.url} target="_blank" rel="noopener noreferrer" key={photo.id}
          aria-label={`Open memory photo ${index + 1} by ${review.display_name}`}>
          <img src={photo.url} alt={`Travel memory ${index + 1} shared by ${review.display_name}`} loading="lazy" />
        </a>)}
      </div>}
      {(review.is_owner || review.can_delete) && (
        <div className="review-actions">
          {review.is_owner && (
            <button className="text-button" onClick={() => onEdit(review)} disabled={busy}>
              <Icon name="edit" size={16} />Edit your post
            </button>
          )}
          {review.can_delete && (
            <button className="text-button review-remove" onClick={() => onDelete(review)} disabled={busy}>
              <Icon name="trash" size={16} />{review.is_owner ? 'Delete your post' : 'Remove as admin'}
            </button>
          )}
        </div>
      )}
    </article>
  );
}
