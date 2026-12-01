'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  ClipboardList,
  Lock,
  Monitor,
  Shield,
  Stethoscope,
  User,
  Zap,
} from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('receptionist');
  const [password, setPassword] = useState('demo123');
  const [isLoading, setIsLoading] = useState(false);

  const quickRoles = [
    {
      title: 'Pendaftaran & Kasir',
      role: 'RECEPTIONIST',
      subtitle: 'Meja Resepsionis & Farmasi',
      user: 'receptionist',
      pass: 'demo123',
      href: '/reception',
      icon: ClipboardList,
      color: 'bg-teal-500/10 text-teal-400 border-teal-500/30',
    },
    {
      title: 'Dokter Poli Umum (Ruang 1)',
      role: 'DOCTOR_1',
      subtitle: 'dr. Andi Saputra, Sp.PD',
      user: 'dr_andi',
      pass: 'demo123',
      href: '/doctor/1',
      icon: Stethoscope,
      color: 'bg-sky-500/10 text-sky-400 border-sky-500/30',
    },
    {
      title: 'Dokter Poli Gigi (Ruang 2)',
      role: 'DOCTOR_2',
      subtitle: 'drg. Siti Rahmawati',
      user: 'dr_siti',
      pass: 'demo123',
      href: '/doctor/2',
      icon: Stethoscope,
      color: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
    },
    {
      title: 'Dokter IGD (Ruang 3)',
      role: 'DOCTOR_3',
      subtitle: 'dr. Budi Santoso, Sp.EM',
      user: 'dr_budi',
      pass: 'demo123',
      href: '/doctor/3',
      icon: Zap,
      color: 'bg-red-500/10 text-red-400 border-red-500/30',
    },
    {
      title: 'Display Ruang Tunggu TV',
      role: 'DISPLAY',
      subtitle: 'Public Full-Screen TV',
      user: 'tv_display',
      pass: 'demo123',
      href: '/display',
      icon: Monitor,
      color: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    },
    {
      title: 'Admin / Direktur Klinik',
      role: 'ADMIN',
      subtitle: 'Eksekutif & Audit Medis',
      user: 'admin',
      pass: 'demo123',
      href: '/admin',
      icon: Shield,
      color: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
    },
  ];

  const handleQuickLogin = (role: typeof quickRoles[0]) => {
    setUsername(role.user);
    setPassword(role.pass);
    setIsLoading(true);
    setTimeout(() => {
      router.push(role.href);
    }, 300);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      // Find matching role or default to reception
      const matched = quickRoles.find((r) => r.user === username);
      if (matched) {
        router.push(matched.href);
      } else {
        router.push('/reception');
      }
    }, 400);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 selection:bg-teal-500 selection:text-white">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Side: Auth Card */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/10 blur-3xl pointer-events-none rounded-full" />

          {/* Logo */}
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-teal-500/20">
              <Activity size={22} className="text-white" strokeWidth={2.5} />
            </div>
            <div>
              <span className="font-extrabold text-xl text-white tracking-tight">Klinix</span>
              <span className="font-extrabold text-xl bg-gradient-to-r from-teal-400 to-emerald-400 bg-clip-text text-transparent">Flow</span>
            </div>
          </div>

          <h2 className="text-2xl font-bold text-white mb-1">Masuk ke Sistem</h2>
          <p className="text-xs text-slate-400 mb-6">
            Pilih peran demo di samping atau masukkan akun staf Anda.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Username Staf
              </label>
              <div className="relative">
                <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Username"
                  className="w-full pl-10 pr-4 py-3 bg-slate-800/90 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full pl-10 pr-4 py-3 bg-slate-800/90 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-white font-bold rounded-xl transition-all shadow-lg shadow-teal-500/20 text-sm flex items-center justify-center gap-2"
            >
              {isLoading ? 'Memverifikasi...' : 'Masuk Sekarang'}
              <ArrowRight size={16} />
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-800 text-center">
            <Link href="/" className="text-xs text-slate-400 hover:text-teal-400 transition-colors">
              ← Kembali ke Beranda Portal
            </Link>
          </div>
        </div>

        {/* Right Side: Quick Demo Role Switchers */}
        <div className="lg:col-span-7 space-y-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-teal-500/10 text-teal-400 border border-teal-500/20">
              One-Click Quick Role Switchers
            </span>
            <h3 className="text-xl font-bold text-white mt-2 mb-1">
              Pilih Peran untuk Pengujian Langsung
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Klik salah satu kartu di bawah untuk langsung berpindah akun dan membuka modul terkait secara instan:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {quickRoles.map((role) => {
              const Icon = role.icon;
              return (
                <button
                  key={role.role}
                  type="button"
                  onClick={() => handleQuickLogin(role)}
                  className="text-left p-4 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 hover:bg-slate-850 hover:shadow-lg transition-all group flex items-start gap-3.5"
                >
                  <div className={`p-2.5 rounded-xl border ${role.color} shrink-0 mt-0.5`}>
                    <Icon size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-white group-hover:text-teal-400 transition-colors truncate">
                      {role.title}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                      {role.subtitle}
                    </p>
                    <span className="inline-block mt-2 text-[10px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700/60">
                      user: {role.user}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
