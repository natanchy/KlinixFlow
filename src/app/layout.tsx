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
    <html lang="id">
      <body className="bg-[#FFFDF6] text-[#1C2418] antialiased min-h-screen selection:bg-[#A0C878] selection:text-[#141D10]">
        {children}
      </body>
    </html>
  );
}
