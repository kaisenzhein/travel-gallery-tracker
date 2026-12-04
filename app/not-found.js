import Link from 'next/link';
export default function NotFound() {
  return (
    <div className="page-container inner-page">
      <div className="empty-state">
        <h1>This place is off the map.</h1>
        <p>The page could not be found. There is still plenty of Thailand to discover.</p>
        <Link href="/" className="button primary">Explore Thailand</Link>
      </div>
    </div>
  );
}
