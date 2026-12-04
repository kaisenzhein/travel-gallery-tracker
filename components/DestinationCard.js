'use client';

import Link from 'next/link';
import Icon from './Icons';
import Photo from './Photo';

// A reusable card. Gallery.js supplies its data and save action as props.
export default function DestinationCard({ destination, onSave, busy }) {
  const detailUrl = `/destinations/${destination.id}`;
  const isSaved = Boolean(destination.status);
  const isVisited = destination.status === 'visited';

  return (
    <article className="destination-card">
      <div className="card-photo-wrap">
        <Link href={detailUrl} tabIndex={-1} aria-hidden="true">
          <Photo src={destination.image_url} alt={destination.name} className="card-photo" />
        </Link>
        <span className={`photo-label ${isVisited ? 'visited-label' : ''}`}>
          {isVisited ? <><Icon name="check" size={13} />Visited</>
            : isSaved ? 'Want to visit' : destination.category}
        </span>
        <button className={`save-button ${isSaved ? 'saved' : ''}`}
          onClick={() => onSave(destination)} disabled={busy} aria-pressed={isSaved}
          aria-label={isSaved ? `Remove ${destination.name} from my trips` : `Save ${destination.name} to my trips`}
          title={isSaved ? 'Remove from my trips' : 'Want to visit'}>
          <Icon name={isVisited ? 'check' : 'bookmark'} size={19} />
        </button>
      </div>
      <div className="card-info">
        <div className="card-location">
          <Icon name="pin" size={14} />{destination.province}<span>{destination.region} Thailand</span>
        </div>
        <h3><Link href={detailUrl}>{destination.name}</Link></h3>
        <p>{destination.description}</p>
        <Link className="detail-link" href={detailUrl}>Explore destination <Icon name="plus" size={15} /></Link>
      </div>
    </article>
  );
}
