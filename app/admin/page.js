import Admin from '@/components/Admin';
export const metadata = { title: 'Manage destinations' };

// Route: /admin. Backend permissions are enforced separately in the API.
export default function AdminPage() {
  return <Admin />;
}
