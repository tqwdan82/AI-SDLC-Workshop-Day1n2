import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'QW Todo Frontend',
  description: 'PRP-driven Todo frontend built with Next.js 16'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
