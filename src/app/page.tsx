'use client';

import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  ClipboardList,
  Clock,
  LogIn,
  ShieldCheck,
  Stethoscope,
  Tv,
} from 'lucide-react';

const POLYCLINICS = [
  { code: 'A', name: 'Poli Umum', doctor: 'dr. Andi Saputra, Sp.PD', room: 'Ruang 1' },
  { code: 'B', name: 'Poli Gigi', doctor: 'drg. Siti Rahmawati', room: 'Ruang 2' },
  { code: 'IGD', name: 'IGD / Darurat', doctor: 'dr. Budi Santoso, Sp.EM', room: 'Ruang 3' },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#FFFDF6] text-[#1C2418] flex flex-col justify-between">
      {/* Header */}
      <header className="border-b border-[#A0C878]/35 bg-[#FFFDF6]/95 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-[#A0C878] flex items-center justify-center">
              <Activity size={16} className="text-[#141D10]" strokeWidth={2.25} />
            </div>
            <span className="font-semibold text-base text-[#1C2418] tracking-tight">
              KlinixFlow
            </span>
            <span className="hidden sm:inline-block text-xs text-[#6B7462] pl-2 border-l border-[#A0C878]/35">
              Manajemen Antrean &amp; Rekam Medis
            </span>
          </div>

          <Link
            href="/login"
            className="text-xs font-medium px-3.5 py-1.5 rounded-md bg-[#DDEB9D]/55 hover:bg-[#DDEB9D] text-[#1C2418] transition-colors border border-[#A0C878]/45 flex items-center gap-1.5"
          >
            <LogIn size={13} />
            Login Staf
          </Link>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-16 flex-1 w-full flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Editorial Hero & Primary Action */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#2B421C] bg-[#DDEB9D] px-2.5 py-1 rounded-md mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4F7732]" />
                Operasional Klinik Terpadu
              </div>

              <h1 className="text-4xl sm:text-5xl font-bold text-[#1C2418] tracking-tight leading-[1.1] mb-4">
                Alur antrean klinik yang cepat dan terukur.
              </h1>

              <p className="text-[#4A5544] text-base leading-relaxed max-w-xl mb-8">
                Kelola pendaftaran pasien, prioritas IGD, ruang pemeriksaan dokter, hingga layar monitor ruang tunggu dalam satu sistem terintegrasi.
              </p>
            </div>

            {/* Primary & Secondary Actions */}
            <div className="flex flex-col sm:flex-row gap-3 mb-8">
              <Link
                href="/reception"
                className="group inline-flex items-center justify-between gap-4 px-5 py-3.5 rounded-lg bg-[#A0C878] hover:bg-[#8FB965] text-[#141D10] font-semibold text-sm transition-colors"
              >
                <span className="flex items-center gap-2.5">
                  <ClipboardList size={17} />
                  Buka Loket Pendaftaran
                </span>
                <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
              </Link>

              <Link
                href="/display"
                className="group inline-flex items-center justify-between gap-3 px-5 py-3.5 rounded-lg bg-[#DDEB9D]/55 hover:bg-[#DDEB9D] border border-[#A0C878]/50 text-[#1C2418] font-medium text-sm transition-colors"
              >
                <span className="flex items-center gap-2.5">
                  <Tv size={17} className="text-[#2B421C]" />
                  Layar Antrean TV
                </span>
                <ArrowUpRight size={15} className="text-[#4A5544] group-hover:text-[#1C2418] transition-colors" />
              </Link>
            </div>

            {/* Quick metadata strip */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-6 border-t border-[#A0C878]/35 text-xs text-[#5A6553]">
              <span className="flex items-center gap-1.5">
                <Clock size={13} className="text-[#4F7732]" />
                Sinkronisasi Real-time
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck size={13} className="text-[#4F7732]" />
                Prioritas IGD Otomatis
              </span>
              <Link
                href="/login"
                className="text-[#2B421C] hover:text-[#141D10] font-semibold transition-colors ml-auto"
              >
                Masuk sebagai Dokter / Admin →
              </Link>
            </div>
          </div>

          {/* Right: Structured Polyclinic Directory */}
          <div className="lg:col-span-5 bg-[#DDEB9D]/25 border border-[#A0C878]/45 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 bg-[#DDEB9D]/65 border-b border-[#A0C878]/40 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Stethoscope size={15} className="text-[#2B421C]" />
                <span className="text-xs font-semibold uppercase tracking-wider text-[#1C2418]">
                  Direktori Poli Aktif
                </span>
              </div>
              <span className="text-[11px] font-mono font-semibold text-[#2B421C]">3 UNIT</span>
            </div>

            <div className="divide-y divide-[#A0C878]/30">
              {POLYCLINICS.map((poly) => (
                <div
                  key={poly.code}
                  className="px-5 py-4 flex items-center justify-between gap-4 hover:bg-[#DDEB9D]/45 transition-colors"
                >
                  <div className="flex items-center gap-3.5">
                    <span className="w-9 h-9 rounded-md bg-[#A0C878] border border-[#8FB965] flex items-center justify-center font-mono text-xs font-bold text-[#141D10]">
                      {poly.code}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#1C2418]">{poly.name}</p>
                      <p className="text-xs text-[#4A5544]">{poly.doctor}</p>
                    </div>
                  </div>
                  <span className="text-xs font-mono text-[#4A5544] shrink-0">
                    {poly.room}
                  </span>
                </div>
              ))}
            </div>

            <div className="px-5 py-3 bg-[#FFFDF6] border-t border-[#A0C878]/35 flex items-center justify-between text-xs">
              <span className="text-[#5A6553]">Butuh akses ruang dokter?</span>
              <Link href="/login" className="text-[#2B421C] hover:text-[#141D10] font-semibold">
                Pilih Akun Staf →
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#A0C878]/35 py-4">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex items-center justify-between text-xs text-[#6B7462]">
          <span>© 2026 KlinixFlow</span>
          <span>Poli Umum · Poli Gigi · IGD</span>
        </div>
      </footer>
    </div>
  );
}
