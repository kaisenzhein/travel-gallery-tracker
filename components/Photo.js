'use client';

import { useState } from 'react';

// Remember which URL failed, so editing a broken URL can show the new photo.
export default function Photo({ src, alt, className = '', priority = false }) {
  const [failedSource, setFailedSource] = useState(null);
  const failed = failedSource === src;

  return (
    <img
      src={failed ? '/images/photo-unavailable.svg' : src}
      alt={failed && alt ? `${alt} - photo unavailable` : alt}
      className={className}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      onError={() => setFailedSource(src)}
    />
  );
}
