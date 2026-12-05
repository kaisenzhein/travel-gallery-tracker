'use client';
import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api-client';
import { regions } from '@/lib/validation';
import { ErrorBox } from '../ui';
import RequestList from './RequestList';

const empty = { display_name: '', name: '', province: '', region: 'Central', reason: '' };
export default function DestinationRequests() {
  const [form, setForm] = useState(empty);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [admin, setAdmin] = useState(false);
  const load = useCallback(async () => {
    setLoadError('');
    try { const result = await apiRequest('/api/requests'); setRequests(result.requests); setAdmin(result.admin); }
    catch (error) { setLoadError(error.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const update = (name, value) => setForm(current => ({ ...current, [name]: value }));
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      const result = await apiRequest('/api/requests', { method: 'POST', body: JSON.stringify(form) });
      setForm(current => ({ ...empty, display_name: current.display_name }));
      setMessage(result.message);
      await load();
    } catch (error) { setError(error.message); }
    finally { setBusy(false); }
  }
  return <div className="page-container inner-page requests-page">
    <span className="eyebrow">THERE IS ALWAYS SOMEWHERE NEW</span>
    <h1>Suggest a place.</h1>
    <p className="muted">Know a beautiful corner of Thailand? Ask us to add it to the collection.</p>
    <div className="requests-layout">
      <form className="review-form" onSubmit={submit}>
        <h2>Your next discovery</h2>
        <p className="muted">The admin will review your suggestion before adding it. Your request is visible only to you and the admin.</p>
        <fieldset disabled={busy || loading || !!loadError} className="request-fields">
          <label className="form-field">Your name or nickname<input required minLength={2} maxLength={60} value={form.display_name} onChange={e => update('display_name', e.target.value)} /></label>
          <label className="form-field">Destination name<input required minLength={2} maxLength={100} value={form.name} placeholder="e.g. Erawan Waterfall" onChange={e => update('name', e.target.value)} /></label>
          <label className="form-field">Province<input required minLength={2} maxLength={100} value={form.province} placeholder="e.g. Kanchanaburi" onChange={e => update('province', e.target.value)} /></label>
          <label className="form-field">Region<select value={form.region} onChange={e => update('region', e.target.value)}>{regions.map(region => <option key={region}>{region}</option>)}</select></label>
          <label className="form-field">Why should we include this place?<textarea required minLength={20} maxLength={2000} rows={5} value={form.reason} onChange={e => update('reason', e.target.value)} placeholder="Tell us what makes it special and where to find it." /></label>
          <button className="button primary">{busy ? 'Sending...' : 'Send destination request'}</button>
        </fieldset>
        {error && <p className="form-error" role="alert">{error}</p>}
        {message && <p className="review-feedback" role="status">{message}</p>}
      </form>
      <section aria-labelledby="request-history">
        <h2 id="request-history">{admin ? 'Recent requests (admin view)' : 'Your requests'}</h2>
        <p className="muted">Return in this browser to check the status and any reply. Up to 5 suggestions per day.</p>
        {loadError && <ErrorBox message={loadError} retry={load} />}
        {loading ? <p role="status">Loading requests...</p> : <RequestList requests={requests} />}
      </section>
    </div>
  </div>;
}

