import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'KlinixFlow – Clinic Queue & Medical Record Management System',
  description: 'Production-ready Multi-Role Clinic Management & Priority Queue Engine (Poli Umum, Poli Gigi, IGD)',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className="dark">
      <body className="bg-slate-950 text-slate-100 antialiased min-h-screen selection:bg-teal-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
