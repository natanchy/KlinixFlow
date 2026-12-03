'use client';

import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Play,
} from 'lucide-react';

const POLYCLINICS = [
  { code: 'A', name: 'Poli Umum', doctor: 'dr. Andi Saputra, Sp.PD', room: 'Ruang 1' },
  { code: 'B', name: 'Poli Gigi', doctor: 'drg. Siti Rahmawati', room: 'Ruang 2' },
  { code: 'IGD', name: 'IGD / Darurat', doctor: 'dr. Budi Santoso, Sp.EM', room: 'Ruang 3' },
];

export default function HomePage() {
  return (
    <div className="min-h-[100svh] bg-[#F7FAF9] text-[#023336] flex flex-col justify-between overflow-x-hidden">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 w-full bg-[#F7FAF9]/90 backdrop-blur-md border-b border-[#023336]/8">
        <div className="w-full px-6 sm:px-10 lg:px-16 h-20 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-[#8AC39E] flex items-center justify-center shadow-sm shadow-[#023336]/10">
              <Activity size={20} className="text-[#023336]" strokeWidth={2.5} />
            </div>
            <span className="font-bold text-xl text-[#023336] tracking-tight">
              KlinixFlow
            </span>
          </Link>

          {/* Center Pill Navigation */}
          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-1 p-1 rounded-full bg-white/90 border border-[#023336]/10 shadow-[0_4px_20px_-8px_rgba(2,51,54,0.14)]"
          >
            <Link
              href="/reception"
              className="px-4 py-1.5 rounded-full text-xs font-medium text-[#023336]/75 hover:text-[#023336] hover:bg-[#8AC39E]/25 transition-colors"
            >
              Loket
            </Link>
            <Link
              href="/doctor/1"
              className="px-4 py-1.5 rounded-full text-xs font-medium text-[#023336]/75 hover:text-[#023336] hover:bg-[#8AC39E]/25 transition-colors"
            >
              Ruang Dokter
            </Link>
            <Link
              href="/display"
              className="px-4 py-1.5 rounded-full text-xs font-medium text-[#023336]/75 hover:text-[#023336] hover:bg-[#8AC39E]/25 transition-colors inline-flex items-center gap-1.5"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#3C89AA]" />
              Display TV
            </Link>
            <Link
              href="/admin"
              className="px-4 py-1.5 rounded-full text-xs font-medium text-[#023336]/75 hover:text-[#023336] hover:bg-[#8AC39E]/25 transition-colors"
            >
              Admin
            </Link>
          </nav>

          <Link
            href="/login"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#023336] hover:bg-[#3C89AA] active:scale-[0.98] text-white text-xs font-semibold transition-[background-color,transform] shadow-sm shadow-[#023336]/15 shrink-0"
          >
            <span>Login Staf</span>
            <ArrowUpRight size={14} />
          </Link>
        </div>
      </header>

      {/* Hero Split */}
      <main className="flex-1 w-full grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left: Editorial Serif Hero */}
        <div className="lg:col-span-6 px-6 sm:px-10 lg:pl-16 lg:pr-12 py-10 lg:py-16 flex flex-col justify-center">
          <div className="max-w-xl">
            {/* Pill Badge */}
            <Link
              href="/display"
              className="inline-flex items-center gap-2.5 p-1 pr-3.5 rounded-full bg-[#8AC39E]/25 hover:bg-[#8AC39E]/40 transition-colors mb-8"
            >
              <span className="px-2.5 py-0.5 rounded-full bg-[#023336] text-[#8AC39E] text-[10px] font-semibold tracking-wider uppercase">
                Baru
              </span>
              <span className="text-xs font-medium text-[#023336] flex items-center gap-1.5">
                Sistem Antrean Real-time
                <ArrowRight size={12} />
              </span>
            </Link>

            {/* Editorial Serif Headline with Italic Contrast */}
            <h1 className="font-serif text-5xl sm:text-6xl lg:text-[4.5rem] text-[#023336] leading-[0.98] tracking-[-0.02em] mb-6">
              Kelola{' '}
              <span className="block italic font-normal text-[#3C89AA]">
                antrean klinik
              </span>{' '}
              lebih tenang.
            </h1>

            {/* Subtitle */}
            <p className="text-sm sm:text-[15px] text-[#023336]/70 leading-relaxed max-w-md mb-10">
              KlinixFlow adalah ruang kerja terpadu untuk pendaftaran pasien, prioritas IGD otomatis, konsultasi dokter, dan monitor ruang tunggu.
            </p>

            {/* Primary & Secondary Actions */}
            <div className="flex flex-wrap items-center gap-5">
              <Link
                href="/reception"
                className="inline-flex items-center gap-2.5 px-5 py-3 rounded-lg bg-[#023336] hover:bg-[#3C89AA] active:scale-[0.98] text-white text-xs font-medium transition-[background-color,transform]"
              >
                <span>Buka Loket Pendaftaran</span>
                <ArrowUpRight size={14} />
              </Link>

              <Link
                href="/display"
                className="group inline-flex items-center gap-2.5 text-xs font-medium text-[#023336] hover:text-[#3C89AA] transition-colors"
              >
                <span>Layar Antrean TV</span>
                <span className="w-7 h-7 rounded-full border border-[#3C89AA]/40 group-hover:border-[#3C89AA] flex items-center justify-center transition-colors">
                  <Play size={10} className="fill-[#023336] ml-0.5" />
                </span>
              </Link>
            </div>
          </div>
        </div>

        {/* Right: Signature Curved Architectural Frame */}
        <div className="lg:col-span-6 px-6 sm:px-10 lg:pl-4 lg:pr-16 py-6 lg:py-16 flex items-center">
          <div
            className="w-full rounded-3xl p-8 sm:p-10 lg:p-12 flex flex-col justify-center relative overflow-hidden"
            style={{
              background:
                'linear-gradient(145deg, #023336 0%, #246375 52%, #3C89AA 100%)',
            }}
          >
            {/* Subtle Celadon glow */}
            <div
              className="absolute inset-0 pointer-events-none opacity-45"
              style={{
                background:
                  'radial-gradient(circle at 85% 18%, rgba(138, 195, 158, 0.5), transparent 48%)',
              }}
            />

            {/* Minimalist Architectural Directory Card inside Frame */}
            <div className="relative z-10">
              <div className="bg-white/95 backdrop-blur-sm border border-white/70 rounded-2xl p-5 sm:p-6 shadow-[0_24px_48px_-16px_rgba(2,51,54,0.45)]">
                <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-[#023336]/10">
                  <span className="text-xs font-semibold uppercase tracking-[0.15em] text-[#023336]">
                    Poliklinik Aktif
                  </span>
                  <Link
                    href="/login"
                    className="text-xs font-medium text-[#3C89AA] hover:text-[#023336] flex items-center gap-1 transition-colors"
                  >
                    Akses Staf
                    <ArrowUpRight size={12} />
                  </Link>
                </div>

                <div className="divide-y divide-[#023336]/10">
                  {POLYCLINICS.map((poly) => (
                    <div
                      key={poly.code}
                      className="py-3 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5">
                        <span
                          className={`w-8 h-8 rounded-lg font-mono text-[11px] font-semibold flex items-center justify-center ${
                            poly.code === 'IGD'
                              ? 'bg-[#8AC39E] text-[#023336]'
                              : 'bg-[#023336] text-white'
                          }`}
                        >
                          {poly.code}
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-[#023336]">
                            {poly.name}
                          </p>
                          <p className="text-xs text-[#023336]/60">{poly.doctor}</p>
                        </div>
                      </div>
                      <span className="text-xs font-mono text-[#3C89AA] font-medium shrink-0">
                        {poly.room}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
