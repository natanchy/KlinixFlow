'use client';

import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  ClipboardList,
  Monitor,
  Shield,
  Stethoscope,
  Tv,
  Users,
  Zap,
} from 'lucide-react';

export default function HomePage() {
  const roles = [
    {
      title: 'Pendaftaran & Kasir',
      role: 'Receptionist / Front-Desk',
      desc: 'Pendaftaran pasien, triase IGD/Reguler, cetak tiket thermal 80mm, pencarian No. RM, dan pembayaran farmasi.',
      href: '/reception',
      icon: ClipboardList,
      color: 'from-teal-500/20 to-emerald-500/10 border-teal-500/30 text-teal-400',
      badge: 'Front-Desk',
    },
    {
      title: 'Ruang Dokter 1',
      role: 'dr. Andi Saputra (Poli Umum)',
      desc: 'Panggil antrean berikutnya, input rekam medis SOAP, peresepan obat, dan pengalihan ke kasir/farmasi.',
      href: '/doctor/1',
      icon: Stethoscope,
      color: 'from-sky-500/20 to-blue-500/10 border-sky-500/30 text-sky-400',
      badge: 'Poli Umum',
    },
    {
      title: 'Ruang Dokter 2',
      role: 'drg. Siti Rahmawati (Poli Gigi)',
      desc: 'Konsultasi gigi & mulut, diagnosa odontogram, tindakan medis, dan penerbitan resep obat.',
      href: '/doctor/2',
      icon: Stethoscope,
      color: 'from-indigo-500/20 to-violet-500/10 border-indigo-500/30 text-indigo-400',
      badge: 'Poli Gigi',
    },
    {
      title: 'Ruang Dokter 3 (IGD)',
      role: 'dr. Budi Santoso (IGD)',
      desc: 'Penanganan pasien darurat prioritas tinggi (Head of Queue), stabilisasi medis, dan tindakan cepat.',
      href: '/doctor/3',
      icon: Zap,
      color: 'from-red-500/20 to-rose-500/10 border-red-500/30 text-red-400',
      badge: 'Prioritas Darurat',
    },
    {
      title: 'Display Ruang Tunggu TV',
      role: 'Public TV Monitor (Full-Screen)',
      desc: 'Tampilan antrean layar lebar high-contrast untuk TV ruang tunggu, audio voice panggilan Indonesia, running text.',
      href: '/display',
      icon: Tv,
      color: 'from-amber-500/20 to-orange-500/10 border-amber-500/30 text-amber-400',
      badge: 'TV Monitor',
    },
    {
      title: 'Dashboard Eksekutif & Audit',
      role: 'Admin / Direktur Klinik',
      desc: 'Analitik harian pasien, rata-rata waktu tunggu, distribusi poli, pendapatan klinik, dan audit rekam medis.',
      href: '/admin',
      icon: Shield,
      color: 'from-purple-500/20 to-pink-500/10 border-purple-500/30 text-purple-400',
      badge: 'Executive',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between">
      {/* Header */}
      <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-teal-500/20">
              <Activity size={22} className="text-white" strokeWidth={2.5} />
            </div>
            <div>
              <span className="font-extrabold text-xl text-white tracking-tight">Klinix</span>
              <span className="font-extrabold text-xl bg-gradient-to-r from-teal-400 to-emerald-400 bg-clip-text text-transparent">Flow</span>
            </div>
            <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 ml-2">
              Next.js 14 + Supabase Realtime
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-xs font-semibold px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors border border-slate-700"
            >
              Sign In Screen
            </Link>
            <Link
              href="/display"
              className="text-xs font-semibold px-4 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-white shadow-md shadow-teal-500/20 transition-all flex items-center gap-1.5"
            >
              <Monitor size={14} />
              Buka TV Display
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12 flex-1 w-full">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs text-slate-400 mb-5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Sistem Manajemen Klinik & Antrean Terpadu Multi-Role
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight mb-4">
            Alur Pelayanan Pasien Cepat,{' '}
            <span className="bg-gradient-to-r from-teal-400 via-emerald-400 to-cyan-400 bg-clip-text text-transparent">
              Cerdas & Real-time
            </span>
          </h1>
          <p className="text-slate-400 text-base sm:text-lg leading-relaxed">
            Menghubungkan meja resepsionis, ruang konsultasi dokter spesialis, kasir/farmasi, dan layar monitor TV ruang tunggu secara sinkron tanpa reload.
          </p>
        </div>

        {/* Roles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {roles.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group relative p-6 rounded-2xl bg-slate-900/80 border border-slate-800/90 hover:border-slate-700 hover:bg-slate-900 transition-all duration-200 flex flex-col justify-between hover:shadow-2xl hover:shadow-teal-500/5 hover:-translate-y-1"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-xl bg-gradient-to-br ${item.color} border`}>
                      <Icon size={24} />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-800 text-slate-400 border border-slate-700/60">
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white group-hover:text-teal-400 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs font-semibold text-emerald-400/90 mt-0.5 mb-2.5">
                    {item.role}
                  </p>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-800/70 flex items-center justify-between text-xs font-semibold text-slate-400 group-hover:text-teal-300">
                  <span>Masuk ke Panel</span>
                  <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-6 bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© 2026 KlinixFlow Hospital System · Next.js 14 App Router</p>
          <p className="font-mono">PostgreSQL + Supabase Realtime + Triage Priority Engine</p>
        </div>
      </footer>
    </div>
  );
}
