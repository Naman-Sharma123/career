import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Navneet Careers • Explore Jobs & Internships',
  description: 'At Navneet every voice matters. Explore high-impact careers, internships, and opportunities.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <main>{children}</main>
      </body>
    </html>
  );
}
