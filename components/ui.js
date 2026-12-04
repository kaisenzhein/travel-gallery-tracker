'use client';

import { useEffect } from 'react';
import Icon from './Icons';

// Shared visual feedback. HTTP requests live separately in lib/api-client.js.
export function Toast({ message, onClear }) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(onClear, 4000);
    return () => clearTimeout(timer);
  }, [message, onClear]);

  if (!message) return null;

  return (
    <div role="status" className="toast">
      <Icon name="info" />
      {message}
      <button aria-label="Dismiss notification" onClick={onClear}>
        <Icon name="close" size={17} />
      </button>
    </div>
  );
}

export function ErrorBox({ message, retry }) {
  return (
    <div className="error-box" role="alert">
      <Icon name="info" />
      <div>
        <strong>Something needs attention</strong>
        <p>{message}</p>
        {retry && <button className="text-button" onClick={retry}>Try again</button>}
      </div>
    </div>
  );
}

export function LoadingCards() {
  return (
    <div className="card-grid" aria-label="Loading destinations">
      {[1, 2, 3, 4, 5, 6].map((number) => (
        <div className="skeleton-card" key={number}>
          <div />
          <span />
          <span />
        </div>
      ))}
    </div>
  );
}
