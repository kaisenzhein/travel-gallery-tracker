'use client';

import { useState, useEffect, useCallback } from 'react';
import Icon from './Icons';
import { Toast, ErrorBox } from './ui';
import AdminLogin from './admin/AdminLogin';
import DestinationTable from './admin/DestinationTable';
import DestinationForm from './admin/DestinationForm';
import DeleteDestinationDialog from './admin/DeleteDestinationDialog';
import RequestQueue from './admin/RequestQueue';
import { apiRequest } from '@/lib/api-client';

// Coordinates admin actions. Form fields and table markup have their own files.
export default function Admin() {
  const [authenticated, setAuthenticated] = useState(null);
  const [destinations, setDestinations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  // null: closed; 'new': create; an object: edit that destination.
  const [editingDestination, setEditingDestination] = useState(null);
  const [deletingDestination, setDeletingDestination] = useState(null);
  const [requestRevision, setRequestRevision] = useState(0);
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
    apiRequest('/api/admin/session')
      .then((data) => setAuthenticated(data.authenticated))
      .catch((error) => {
        setError(error.message);
        setAuthenticated(false);
      });
  }, []);

  useEffect(() => {
    if (authenticated) loadDestinations();
  }, [authenticated, loadDestinations]);

  async function handleLogout() {
    setBusy(true);
    try {
      await apiRequest('/api/admin/session', { method: 'DELETE' });
      setAuthenticated(false);
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  // Create uses POST; edit uses PUT. The API checks admin permission again.
  async function handleSaveDestination(form) {
    const isNew = editingDestination === 'new' || !!editingDestination.request_id;
    const endpoint = isNew ? '/api/destinations' : `/api/destinations/${editingDestination.id}`;
    await apiRequest(endpoint, {
      method: isNew ? 'POST' : 'PUT',
      body: JSON.stringify(form),
    });
    setEditingDestination(null);
    setRequestRevision(current => current + 1);
    await loadDestinations();
    setToast(isNew ? 'Destination added.' : 'Destination updated.');
  }

  async function handleDeleteDestination() {
    await apiRequest(`/api/destinations/${deletingDestination.id}`, { method: 'DELETE' });
    setDeletingDestination(null);
    await loadDestinations();
    setToast('Destination deleted.');
  }

  if (authenticated === null) {
    return <div className="page-container inner-page"><p className="muted">Checking admin access...</p></div>;
  }
  if (!authenticated) {
    return <AdminLogin initialError={error} onLogin={() => setAuthenticated(true)} />;
  }

  const visibleDestinations = destinations.filter((destination) => {
    const searchableText = `${destination.name} ${destination.province}`.toLowerCase();
    return searchableText.includes(search.trim().toLowerCase());
  });
  const regionCount = new Set(destinations.map((destination) => destination.region)).size;

  return (
    <div className="page-container inner-page admin-page">
      <div className="section-heading">
        <div>
          <span className="eyebrow">THE COLLECTION, CURATED BY YOU</span>
          <h1>Manage destinations</h1>
          <p className="muted">Add beautiful places. Keep their details up to date.</p>
        </div>
        <button className="button subtle" onClick={handleLogout} disabled={busy}>
          <Icon name="logout" size={17} />Sign out
        </button>
      </div>
      <div className="admin-stats">
        <div><Icon name="pin" /><strong>{destinations.length}</strong><span>Destinations</span></div>
        <div><Icon name="grid" /><strong>{categories.length}</strong><span>Categories</span></div>
        <div><Icon name="globe" /><strong>{regionCount}</strong><span>Regions represented</span></div>
      </div>
      <div className="admin-toolbar">
        <div className="search-field">
          <Icon name="search" />
          <input aria-label="Search managed destinations" placeholder="Find a destination..."
            value={search} onChange={(event) => setSearch(event.target.value)} />
        </div>
        <button className="button primary" onClick={() => setEditingDestination('new')}
          disabled={loading || categories.length === 0}>
          <Icon name="plus" size={18} />Add destination
        </button>
      </div>
      {error && <ErrorBox message={error} retry={loadDestinations} />}
      {loading ? <p className="muted" role="status">Loading destinations...</p> : (
        <DestinationTable destinations={visibleDestinations} onEdit={setEditingDestination}
          onDelete={setDeletingDestination} />
      )}
      <RequestQueue revision={requestRevision} onApprove={request => setEditingDestination({
        request_id: request.id, name: request.name, province: request.province, region: request.region,
        description: request.reason, category_id: categories[0]?.id || 1, image_url: '', image_credit: '',
        image_source: '', highlights: [], featured: false,
      })} />
      {editingDestination !== null && (
        <DestinationForm destination={editingDestination === 'new' ? null : editingDestination}
          categories={categories} onSave={handleSaveDestination} onClose={() => setEditingDestination(null)} />
      )}
      {deletingDestination && (
        <DeleteDestinationDialog destination={deletingDestination} onDelete={handleDeleteDestination}
          onClose={() => setDeletingDestination(null)} />
      )}
      <Toast message={toast} onClear={clearToast} />
    </div>
  );
}
