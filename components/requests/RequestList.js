import Link from 'next/link';

export default function RequestList({ requests }) {
  return <div className="request-list">
    {requests.length === 0 && <p className="muted">No suggestions yet. Tell us about a place you would love to see here.</p>}
    {requests.map(item => <article className="request-card" key={item.id}>
      <div className="section-heading"><h3>{item.name}</h3><span className={`request-status ${item.status}`}>{item.status}</span></div>
      <p className="muted">{item.province} · {item.region} Thailand · {item.submitted_on}</p>
      <p className="request-reason">{item.reason}</p>
      {item.admin_note && <p className="request-reply"><strong>Admin reply:</strong> {item.admin_note}</p>}
      {item.status === 'approved' && item.destination_id && <Link className="text-button" href={`/destinations/${item.destination_id}`}>View in the gallery →</Link>}
      {item.status === 'approved' && !item.destination_id && <p className="muted">This destination is no longer in the gallery.</p>}
    </article>)}
  </div>;
}

