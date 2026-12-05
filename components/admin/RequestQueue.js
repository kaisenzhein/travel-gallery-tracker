'use client';
import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api-client';
import { ErrorBox } from '../ui';

export default function RequestQueue({ onApprove, revision }) {
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null);
  const [notes, setNotes] = useState({});
  const [filter, setFilter] = useState('pending');
  const load = useCallback(async () => {
    setError('');
    try { const result = await apiRequest('/api/requests'); setRequests(result.requests); }
    catch (error) { setError(error.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load, revision]);
  async function decline(item) {
    if (!window.confirm(`Decline the request for ${item.name}?`)) return;
    setBusy(item.id); setError('');
    try {
      await apiRequest(`/api/requests/${item.id}`, { method: 'PATCH', body: JSON.stringify({ status: 'declined', admin_note: notes[item.id] || '' }) });
      await load();
    } catch (error) { setError(error.message); }
    finally { setBusy(null); }
  }
  return <section className="request-queue" aria-labelledby="request-queue-heading">
    <div className="section-heading"><div><span className="eyebrow">SUGGESTED BY TRAVELLERS</span><h2 id="request-queue-heading">Destination requests</h2></div>
      <label className="form-field">Request status<select value={filter} onChange={e => setFilter(e.target.value)}>
        <option value="pending">Pending</option><option value="approved">Approved</option><option value="declined">Declined</option>
      </select></label></div>
    {error && <ErrorBox message={error} retry={load} />}
    {loading ? <p role="status">Loading requests...</p> : <div className="request-list">
      {!requests.some(item => item.status === filter) && <p className="muted">No {filter} requests.</p>}
      {requests.filter(item => item.status === filter).map(item => <article className="request-card" key={item.id}>
        <h3>{item.name}</h3><p className="muted">{item.province} · {item.region} · Suggested by {item.display_name} on {item.submitted_on}</p>
        <p className="request-reason">{item.reason}</p>
        {item.status === 'pending' ? <>
          <label className="form-field">Reply if declining <span>(optional)</span><textarea rows={2} maxLength={500} value={notes[item.id] || ''} onChange={e => setNotes(current => ({ ...current, [item.id]: e.target.value }))} /></label>
          <div className="review-form-actions"><button className="button primary" onClick={() => onApprove(item)} disabled={busy !== null}>Add to gallery</button>
            <button className="button subtle" onClick={() => decline(item)} disabled={busy !== null}>{busy === item.id ? 'Saving...' : 'Decline request'}</button></div>
          <small className="muted">Add a category, photo and details before approving.</small>
        </> : <p className="muted">{item.admin_note || 'Reviewed'}</p>}
      </article>)}
    </div>}
  </section>;
}

