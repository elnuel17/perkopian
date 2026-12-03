import type { Metadata } from 'next';
import { Suspense } from 'react';
import './globals.css';
import Navbar from '@/components/Navbar';
import ScrollMotion from '@/components/ScrollMotion';

export const metadata: Metadata = {
  title: 'Perkopian — Seduhan Hangat & Pesan Instan',
  description: 'Pesan kopi favoritmu langsung dari web dengan pembayaran QRIS.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-[#FAF8F5] text-stone-800 antialiased selection:bg-amber-200 selection:text-stone-900">
        <ScrollMotion />
        <Suspense fallback={null}>
          <Navbar />
        </Suspense>
        <main>{children}</main>
      </body>
    </html>
  );
}