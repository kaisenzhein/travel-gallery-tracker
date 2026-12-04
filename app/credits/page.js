import { destinations } from '@/data/destinations';
import Photo from '@/components/Photo';

export const metadata = { title: 'Photo credits' };

// Credits for the sample collection. Each live detail page also shows its credit.
export default function Credits() {
  return (
    <div className="page-container inner-page credits-page">
      <span className="eyebrow">THE PEOPLE BEHIND THE PICTURES</span>
      <h1>A window into Thailand.</h1>
      <p className="muted">Original photographs from Unsplash. Thank you to the photographers who make this collection possible.</p>
      <div className="credits-grid">
        {destinations.map((destination) => (
          <article className="credit-item" key={destination.id}>
            <Photo src={destination.image_url} alt={destination.name} />
            <div>
              <h2>{destination.name}</h2>
              <p>{destination.image_credit}</p>
              <a href={destination.image_source} target="_blank" rel="noreferrer">View original photograph</a>
            </div>
          </article>
        ))}
      </div>
      <p className="muted">
        Photos are used under the{' '}
        <a className="text-button" href="https://unsplash.com/license" target="_blank" rel="noreferrer">Unsplash License</a>.
        New destination photos should have permission for use and a photographer credit.
      </p>
    </div>
  );
}
