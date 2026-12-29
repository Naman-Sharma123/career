import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/components/authentations';
import JobsPrefetcher from '@/components/JobsPrefetcher';

export const metadata: Metadata = {
  title: 'Skye Careers • Discover What Moves Your Career Forward',
  description:
    'An intelligent opportunity discovery platform. Explore thousands of jobs, companies, and career possibilities.',
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    shortcut: '/favicon.svg',
    apple: '/favicon.svg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <JobsPrefetcher />
          <main>{children}</main>
        </AuthProvider>
      </body>
    </html>
  );
}
