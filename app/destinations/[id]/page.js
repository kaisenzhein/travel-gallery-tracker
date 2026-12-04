import DestinationDetail from '@/components/DestinationDetail';
export const metadata = { title: 'Destination' };

// Route: /destinations/1, /destinations/2, etc. [id] is a dynamic route segment.
export default async function DestinationPage({ params }) {
  const { id } = await params;
  return <DestinationDetail id={id} />;
}
