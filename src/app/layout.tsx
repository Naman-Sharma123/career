import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Skye Careers • Explore Jobs & Internships',
  description: 'At Skye Careers every voice matters. Explore high-impact careers, internships, and opportunities.',
};

import { AuthProvider } from '@/components/authentations';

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
