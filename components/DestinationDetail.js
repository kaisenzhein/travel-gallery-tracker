'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Icon from './Icons';
import Photo from './Photo';
import { Toast, ErrorBox } from './ui';
import { apiRequest } from '@/lib/api-client';
import ReviewSection from './reviews/ReviewSection';

// Loads one place and manages the current visitor's status, date, and notes.
export default function DestinationDetail({ id }) {
  const [destination, setDestination] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState('');
  const [status, setStatus] = useState('want_to_visit');
  const [notes, setNotes] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const clearToast = useCallback(() => setToast(''), []);

  const loadDestination = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest(`/api/destinations/${id}`);
      setDestination(data.destination);
      setStatus(data.destination.status || 'want_to_visit');
      setNotes(data.destination.notes || '');
      setVisitDate(data.destination.visited_on || '');
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDestination();
  }, [loadDestination]);

  async function saveTrip(event) {
    event.preventDefault();
    setBusy(true);
    try {
      const savedTrip = await apiRequest(`/api/trips/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status, notes, visited_on: visitDate || null }),
      });
      setDestination((current) => ({
        ...current,
        status: savedTrip.status,
        notes: savedTrip.notes,
        visited_on: savedTrip.visited_on,
      }));
      setNotes(savedTrip.notes);
      setVisitDate(savedTrip.visited_on || '');
      setToast('Your travel list has been updated.');
    } catch (error) {
      setToast(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function removeTrip() {
    setBusy(true);
    try {
      await apiRequest(`/api/trips/${id}`, { method: 'DELETE' });
      setDestination((current) => ({ ...current, status: null, notes: '', visited_on: null }));
      setStatus('want_to_visit');
      setNotes('');
      setVisitDate('');
      setToast('Removed from your travel list.');
    } catch (error) {
      setToast(error.message);
    } finally {
      setBusy(false);
    }
  }

  if (error) {
    return (
      <div className="page-container inner-page">
        <Link href="/">Discover Thailand</Link>
        <ErrorBox message={error} retry={loadDestination} />
      </div>
    );
  }
  if (loading) {
    return (
      <div className="page-container inner-page">
        <div className="detail-skeleton" /><p className="muted" role="status">Loading destination...</p>
      </div>
    );
  }

  const todayThailand = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(new Date());
  const mapQuery = encodeURIComponent(`${destination.name} ${destination.province} Thailand`);

  return (
    <div className="page-container inner-page">
      <div className="breadcrumbs"><Link href="/">Discover</Link><span>/</span><span>{destination.name}</span></div>
      <div className="detail-heading">
        <div>
          <span className="eyebrow">{destination.region.toUpperCase()} THAILAND</span>
          <h1>{destination.name}</h1>
          <p><Icon name="pin" size={18} />{destination.province}, Thailand <span className="tag">{destination.category}</span></p>
        </div>
        {destination.status && (
          <span className="saved-status"><Icon name={destination.status === 'visited' ? 'check' : 'bookmark'} />
            {destination.status === 'visited' ? "You've been here" : 'On your travel list'}
          </span>
        )}
      </div>
      <figure className="detail-figure">
        <Photo src={destination.image_url} alt={destination.name} priority />
        <figcaption>Photo by {destination.image_source
          ? <a href={destination.image_source} target="_blank" rel="noreferrer">{destination.image_credit}</a>
          : destination.image_credit}</figcaption>
      </figure>

      <div className="detail-columns">
        <section className="destination-story">
          <span className="eyebrow">SOMETHING TO LOOK FORWARD TO</span>
          <h2>A little about {destination.name}.</h2>
          <p>{destination.description}</p>
          {destination.highlights.length > 0 && (
            <>
              <h3>Worth slowing down for</h3>
              <ul className="highlights">
                {destination.highlights.map((highlight, index) => (
                  <li key={`${index}-${highlight}`}><span><Icon name="check" size={16} /></span>{highlight}</li>
                ))}
              </ul>
            </>
          )}
          <div className="destination-facts">
            <div><Icon name="globe" /><span>Country<strong>Thailand</strong></span></div>
            <div><Icon name="pin" /><span>Province<strong>{destination.province}</strong></span></div>
            <div><Icon name="compass" /><span>Region<strong>{destination.region}</strong></span></div>
          </div>
          <a className="text-button map-link" href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
            target="_blank" rel="noreferrer"><Icon name="pin" size={17} />View on Google Maps</a>
        </section>

        <aside className="tracking-panel">
          <span className="tracking-icon"><Icon name="bookmark" size={24} /></span>
          <h2>Your journey, your story.</h2>
          <p>Save this place for later or remember a visit.</p>
          <form onSubmit={saveTrip}>
            <fieldset className="status-choice" disabled={busy}>
              <legend>Travel status</legend>
              <button type="button" className={status === 'want_to_visit' ? 'selected' : ''}
                aria-pressed={status === 'want_to_visit'} onClick={() => setStatus('want_to_visit')}>
                <Icon name="bookmark" size={17} />Want to visit
              </button>
              <button type="button" className={status === 'visited' ? 'selected' : ''}
                aria-pressed={status === 'visited'} onClick={() => setStatus('visited')}>
                <Icon name="check" size={17} />Visited
              </button>
            </fieldset>
            {status === 'visited' && (
              <label className="form-field">
                Visit date <span>(optional)</span>
                <input type="date" value={visitDate} max={todayThailand} disabled={busy}
                  onChange={(event) => setVisitDate(event.target.value)} />
              </label>
            )}
            <label className="form-field">
              Your private note <span>(optional)</span>
              <textarea value={notes} maxLength={1000} rows={3} disabled={busy}
                onChange={(event) => setNotes(event.target.value)} placeholder="A little plan, a favourite memory..." />
            </label>
            <button className="button primary full" disabled={busy}>
              {busy ? 'Saving...' : destination.status ? 'Save changes' : 'Save to my trips'}
            </button>
            {destination.status && (
              <button type="button" className="text-button remove-trip" onClick={removeTrip} disabled={busy}>
                Remove from my trips
              </button>
            )}
          </form>
          <span className="browser-note">Private to this browser. Use Reviews &amp; memories below to share publicly.</span>
        </aside>
      </div>
      <ReviewSection key={id} destinationId={id} destinationName={destination.name} />
      <Toast message={toast} onClear={clearToast} />
    </div>
  );
}
