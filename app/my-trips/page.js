import Gallery from '@/components/Gallery';
export const metadata = { title: 'My trips' };

// Route: /my-trips. Reuses the gallery with only this visitor's saved places.
export default function MyTrips() {
  return <Gallery savedOnly />;
}
