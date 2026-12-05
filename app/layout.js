import './globals.css';
import './reviews.css';
import './community.css';
import Shell from '@/components/Shell';

export const metadata = {
  title: {
    default: 'Travel Gallery Tracker | Discover Thailand',
    template: '%s | Travel Gallery Tracker',
  },
  description: 'Explore Thailand in photos. Save places you want to visit and remember the journeys you have made.',
};

// Next.js wraps every page with this layout and the shared navigation.
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body><Shell>{children}</Shell></body>
    </html>
  );
}
