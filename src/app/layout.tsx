import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Instrument_Serif, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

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
    <html lang="id" className={`${plusJakarta.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans bg-[#F7FAF9] text-[#023336] antialiased min-h-[100svh] selection:bg-[#023336] selection:text-[#F7FAF9]">
        {children}
      </body>
    </html>
  );
}
