import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/components/authentations';

export const metadata: Metadata = {
  title: 'Skye Careers • Discover What Moves Your Career Forward',
  description:
    'An intelligent opportunity discovery platform. Explore thousands of jobs, companies, and career possibilities.',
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
          <main>{children}</main>
        </AuthProvider>
      </body>
    </html>
  );
}
