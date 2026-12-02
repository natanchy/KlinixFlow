'use client';

import Link from 'next/link';
import { Activity, ArrowRight, ClipboardList, LogIn, Tv } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between">
      {/* Header */}
      <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-teal-500/20">
              <Activity size={20} className="text-white" strokeWidth={2.5} />
            </div>
            <span className="font-extrabold text-xl text-white tracking-tight">
              Klinix<span className="text-teal-400">Flow</span>
            </span>
          </div>

          <Link
            href="/login"
            className="text-xs font-semibold px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 transition-colors border border-slate-700 flex items-center gap-1.5"
          >
            <LogIn size={14} />
            Login Staf
          </Link>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-16 flex-1 w-full flex flex-col justify-center">
        <div className="text-center mb-10">
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight mb-3">
            Antrean Klinik <span className="text-teal-400">KlinixFlow</span>
          </h1>
          <p className="text-slate-400 text-sm sm:text-base">
            Pilih layanan yang ingin Anda buka:
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <Link
            href="/reception"
            className="group p-8 rounded-3xl bg-slate-900 border border-slate-800 hover:border-teal-500/50 transition-all flex flex-col justify-between hover:-translate-y-1"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-teal-500/15 text-teal-400 border border-teal-500/30 flex items-center justify-center mb-5">
                <ClipboardList size={24} />
              </div>
              <h2 className="text-xl font-bold text-white group-hover:text-teal-400 transition-colors mb-2">
                Pendaftaran & Antrean
              </h2>
              <p className="text-sm text-slate-400 leading-relaxed">
                Ambil nomor antrean baru atau lihat status antrean pasien.
              </p>
            </div>
            <div className="mt-8 flex items-center gap-2 text-sm font-semibold text-teal-400">
              <span>Buka Pendaftaran</span>
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          <Link
            href="/display"
            className="group p-8 rounded-3xl bg-slate-900 border border-slate-800 hover:border-amber-500/50 transition-all flex flex-col justify-between hover:-translate-y-1"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-400 border border-amber-500/30 flex items-center justify-center mb-5">
                <Tv size={24} />
              </div>
              <h2 className="text-xl font-bold text-white group-hover:text-amber-400 transition-colors mb-2">
                Layar Antrean
              </h2>
              <p className="text-sm text-slate-400 leading-relaxed">
                Pantau nomor antrean yang sedang dipanggil di ruang tunggu.
              </p>
            </div>
            <div className="mt-8 flex items-center gap-2 text-sm font-semibold text-amber-400">
              <span>Lihat Layar Antrean</span>
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/login"
            className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
          >
            Masuk sebagai Dokter atau Admin →
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-5">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center text-xs text-slate-600">
          © 2026 KlinixFlow
        </div>
      </footer>
    </div>
  );
}
