'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import Icon from './Icons';
import Photo from './Photo';
import DestinationCard from './DestinationCard';
import { Toast, ErrorBox, LoadingCards } from './ui';
import { apiRequest } from '@/lib/api-client';
import { filterDestinations } from '@/lib/gallery-filters';

const categoryIcons = {
  'All places': 'grid',
  Beaches: 'palm',
  Culture: 'temple',
  Nature: 'mountain',
  Cities: 'city',
};
const heroPhoto = 'https://images.unsplash.com/photo-1510382127519-574b08498dc0?auto=format&fit=crop&w=2000&q=85';

// Both Discover and My Trips use this component. savedOnly changes the visible list.
export default function Gallery({ savedOnly = false }) {
  const [destinations, setDestinations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All places');
  const [region, setRegion] = useState('All regions');
  const [sort, setSort] = useState('featured');
  const [status, setStatus] = useState('all');
  const [busyDestinationId, setBusyDestinationId] = useState(null);
  const [toast, setToast] = useState('');
  const clearToast = useCallback(() => setToast(''), []);

  const loadDestinations = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/api/destinations');
      setDestinations(data.destinations);
      setCategories(data.categories);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDestinations();
  }, [loadDestinations]);

  // Recalculate only when the data or a filter changes.
  const visibleDestinations = useMemo(() => filterDestinations(destinations, {
    savedOnly, search, category, region, status, sort,
  }), [destinations, savedOnly, search, category, region, status, sort]);

  const wantedCount = destinations.filter((destination) => destination.status === 'want_to_visit').length;
  const visitedCount = destinations.filter((destination) => destination.status === 'visited').length;
  const availableRegions = [...new Set(destinations.map((destination) => destination.region))].sort();
  const filtersActive = search || category !== 'All places' || region !== 'All regions' || status !== 'all';
  const statusTabs = [
    { value: 'all', label: 'All saved', count: wantedCount + visitedCount },
    { value: 'want_to_visit', label: 'Want to visit', count: wantedCount },
    { value: 'visited', label: 'Visited', count: visitedCount },
  ];

  function resetFilters() {
    setSearch('');
    setCategory('All places');
    setRegion('All regions');
    setStatus('all');
    setSort('featured');
  }

  async function toggleSavedDestination(destination) {
    setBusyDestinationId(destination.id);
    const isAlreadySaved = Boolean(destination.status);

    try {
      const result = await apiRequest(`/api/trips/${destination.id}`, {
        method: isAlreadySaved ? 'DELETE' : 'PUT',
        ...(!isAlreadySaved && { body: JSON.stringify({ status: 'want_to_visit', notes: '' }) }),
      });

      // Update the screen only after the backend confirms the database operation.
      setDestinations((currentDestinations) => currentDestinations.map((item) => (
        item.id === destination.id
          ? { ...item, status: isAlreadySaved ? null : 'want_to_visit', visited_on: null, notes: '' }
          : item
      )));
      setToast(result.message);
    } catch (error) {
      setToast(error.message);
    } finally {
      setBusyDestinationId(null);
    }
  }

  return (
    <div className="page-container">
      {savedOnly ? (
        <section className="trips-hero">
          <div>
            <span className="eyebrow">YOUR THAILAND STORY</span>
            <h1>Places to go.<br /><em>Memories to keep.</em></h1>
            <p>From your next adventure to the places you&apos;ve loved.</p>
            <span className="browser-note">Your list is remembered in this browser.</span>
          </div>
          <div className="trip-summary">
            <div><Icon name="bookmark" /><strong>{wantedCount}</strong><span>Want to visit</span></div>
            <div><Icon name="check" /><strong>{visitedCount}</strong><span>Already visited</span></div>
          </div>
        </section>
      ) : (
        <section className="hero">
          <Photo src={heroPhoto} alt="Long-tail boats and limestone cliffs at Railay Beach, Thailand"
            priority className="hero-photo" />
          <div className="hero-shade" />
          <div className="hero-content">
            <span className="hero-eyebrow"><span className="thai-flag" />THE THAILAND COLLECTION</span>
            <h1>A little closer<br />to <em>Thailand.</em></h1>
            <p>Find a place that moves you.<br />Save the dream. Remember the journey.</p>
            <a className="hero-button" href="#destinations"><Icon name="compass" size={18} />Explore destinations</a>
          </div>
          <div className="hero-caption">
            <Icon name="pin" size={18} /><span>Railay Beach<span>KRABI, THAILAND</span></span>
          </div>
        </section>
      )}

      <section className="explore-section" id="destinations" aria-label={savedOnly ? 'My trips' : 'Explore destinations'}>
        <div className="section-heading">
          <div>
            <span className="eyebrow">{savedOnly ? 'YOUR PERSONAL COLLECTION' : 'A PLACE FOR EVERY KIND OF WANDERER'}</span>
            <h2>{savedOnly ? 'Your travel list' : 'Where will your curiosity take you?'}</h2>
          </div>
          {!savedOnly && (
            <span className="collection-count"><Icon name="globe" size={19} />
              {loading ? 'Discover Thailand' : `${destinations.length} places, endless possibilities`}
            </span>
          )}
        </div>

        <div className="search-toolbar">
          <div className="search-field">
            <Icon name="search" />
            <input aria-label="Search destinations" placeholder="Search a destination, province, or inspiration..."
              value={search} onChange={(event) => setSearch(event.target.value)} />
            {search && <button onClick={() => setSearch('')} aria-label="Clear search"><Icon name="close" size={17} /></button>}
          </div>
          <div className="select-wrap">
            <Icon name="pin" size={17} />
            <select aria-label="Filter by region" value={region} onChange={(event) => setRegion(event.target.value)}>
              <option>All regions</option>
              {availableRegions.map((region) => <option value={region} key={region}>{region} Thailand</option>)}
            </select>
            <Icon name="chevron" size={15} />
          </div>
        </div>

        {savedOnly && (
          <div className="status-tabs" aria-label="Filter travel status">
            {statusTabs.map((tab) => (
              <button key={tab.value} className={status === tab.value ? 'selected' : ''}
                onClick={() => setStatus(tab.value)} aria-pressed={status === tab.value}>
                {tab.label}<span>{tab.count}</span>
              </button>
            ))}
          </div>
        )}
        <div className="filter-row">
          <div className="category-tabs" aria-label="Filter by category">
            {['All places', ...categories.map((category) => category.name)].map((categoryName) => (
              <button key={categoryName} className={category === categoryName ? 'selected' : ''}
                onClick={() => setCategory(categoryName)} aria-pressed={category === categoryName}>
                <Icon name={categoryIcons[categoryName] || 'compass'} size={17} />{categoryName}
              </button>
            ))}
          </div>
          <div className="sort-wrap">
            <label htmlFor="sort-destinations">Sort by</label>
            <select id="sort-destinations" value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="featured">Featured</option>
              <option value="az">Name: A-Z</option>
              <option value="za">Name: Z-A</option>
            </select>
            <Icon name="chevron" size={14} />
          </div>
        </div>

        {filtersActive && (
          <div className="results-line">
            <span>{visibleDestinations.length} {visibleDestinations.length === 1 ? 'destination' : 'destinations'} found</span>
            <button className="text-button" onClick={resetFilters}>Clear filters</button>
          </div>
        )}
        {error ? <ErrorBox message={error} retry={loadDestinations} /> : loading ? <LoadingCards /> : (
          visibleDestinations.length > 0 ? (
            <div className="card-grid">
              {visibleDestinations.map((destination) => (
                <DestinationCard key={destination.id} destination={destination}
                  onSave={toggleSavedDestination} busy={busyDestinationId !== null} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span><Icon name={savedOnly && !filtersActive ? 'bookmark' : 'search'} size={30} /></span>
              <h3>{savedOnly && !filtersActive ? 'Your next adventure starts here.' : 'No places found.'}</h3>
              <p>{savedOnly && !filtersActive
                ? 'Save a destination that catches your eye, then find it here.'
                : 'Try another search or clear your filters to explore more of Thailand.'}</p>
              {savedOnly && !filtersActive
                ? <Link href="/" className="button primary">Explore Thailand</Link>
                : <button className="button primary" onClick={resetFilters}>Clear filters</button>}
            </div>
          )
        )}
      </section>

      {!savedOnly && (
        <aside className="journey-banner">
          <div className="journey-icon"><Icon name="bookmark" size={30} /></div>
          <div><h2>Turn &quot;someday&quot; into somewhere.</h2><p>Keep the places you dream of and the memories you&apos;ve made, all together.</p></div>
          <Link href="/my-trips" className="button light">View my trips</Link>
        </aside>
      )}
      <Toast message={toast} onClear={clearToast} />
    </div>
  );
}
