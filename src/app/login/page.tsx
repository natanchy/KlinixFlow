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
      color: 'bg-[#A0C878]/10 text-teal-400 border-teal-500/30',
    },
    {
      title: 'Dokter Poli Umum (Ruang 1)',
      role: 'DOCTOR_1',
      subtitle: 'dr. Andi Saputra, Sp.PD',
      user: 'dr_andi',
      pass: 'demo123',
      href: '/doctor/1',
      icon: Stethoscope,
      color: 'bg-[#DDEB9D] text-[#2B421C] border-[#A0C878]/50',
    },
    {
      title: 'Dokter Poli Gigi (Ruang 2)',
      role: 'DOCTOR_2',
      subtitle: 'drg. Siti Rahmawati',
      user: 'dr_siti',
      pass: 'demo123',
      href: '/doctor/2',
      icon: Stethoscope,
      color: 'bg-[#DDEB9D] text-[#2B421C] border-[#A0C878]/50',
    },
    {
      title: 'Dokter IGD (Ruang 3)',
      role: 'DOCTOR_3',
      subtitle: 'dr. Budi Santoso, Sp.EM',
      user: 'dr_budi',
      pass: 'demo123',
      href: '/doctor/3',
      icon: Zap,
      color: 'bg-[#DDEB9D] text-[#2B421C] border-[#A0C878]/50',
    },
    {
      title: 'Display Ruang Tunggu TV',
      role: 'DISPLAY',
      subtitle: 'Public Full-Screen TV',
      user: 'tv_display',
      pass: 'demo123',
      href: '/display',
      icon: Monitor,
      color: 'bg-[#DDEB9D] text-[#2B421C] border-[#A0C878]/50',
    },
    {
      title: 'Admin / Direktur Klinik',
      role: 'ADMIN',
      subtitle: 'Eksekutif & Audit Medis',
      user: 'admin',
      pass: 'demo123',
      href: '/admin',
      icon: Shield,
      color: 'bg-[#DDEB9D] text-[#2B421C] border-[#A0C878]/50',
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
    <div className="min-h-screen bg-[#FFFDF6] flex flex-col justify-center items-center p-4 selection:bg-[#A0C878] selection:text-[#1C2418]">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side: Auth Card */}
        <div className="lg:col-span-5 bg-[#FFFDF6] border border-[#A0C878]/45 rounded-xl p-7">
          {/* Logo */}
          <div className="flex items-center gap-2.5 mb-6">
            <div className="w-8 h-8 rounded-md bg-[#A0C878] flex items-center justify-center">
              <Activity size={18} className="text-[#1C2418]" strokeWidth={2.25} />
            </div>
            <span className="font-semibold text-lg text-[#1C2418] tracking-tight">
              KlinixFlow
            </span>
          </div>

          <h2 className="text-2xl font-bold text-[#1C2418] mb-1">Masuk ke Sistem</h2>
          <p className="text-xs text-[#5A6553] mb-6">
            Masukkan akun staf atau pilih akses cepat di samping.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-username" className="block text-xs font-semibold text-[#5A6553] uppercase tracking-wider mb-2">
                Username Staf
              </label>
              <div className="relative">
                <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7462]" aria-hidden="true" />
                <input
                  id="login-username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Username"
                  className="w-full pl-10 pr-4 py-3 bg-[#DDEB9D]/55 border border-[#A0C878]/50 rounded-xl text-[#1C2418] placeholder-slate-500 text-sm focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-semibold text-[#5A6553] uppercase tracking-wider mb-2">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7462]" aria-hidden="true" />
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full pl-10 pr-4 py-3 bg-[#DDEB9D]/55 border border-[#A0C878]/50 rounded-xl text-[#1C2418] placeholder-slate-500 text-sm focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-[#1C2418] font-bold rounded-xl transition-all shadow-lg shadow-teal-500/20 text-sm flex items-center justify-center gap-2"
            >
              {isLoading ? 'Memverifikasi...' : 'Masuk Sekarang'}
              <ArrowRight size={16} />
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-[#A0C878]/45 text-center">
            <Link href="/" className="text-xs text-[#5A6553] hover:text-teal-400 transition-colors">
              ← Kembali ke Beranda Portal
            </Link>
          </div>
        </div>

        {/* Right Side: Quick Access */}
        <div className="lg:col-span-7 space-y-4">
          <div>
            <h3 className="text-xl font-bold text-[#1C2418] mb-1">
              Akses Cepat
            </h3>
            <p className="text-xs text-[#5A6553] mb-4">
              Pilih bagian untuk langsung masuk:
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
                  className="text-left p-4 rounded-2xl bg-[#FFFDF6] border border-[#A0C878]/45 hover:border-[#A0C878]/50 hover:bg-slate-850 hover:shadow-lg transition-all group flex items-start gap-3.5"
                >
                  <div className={`p-2.5 rounded-xl border ${role.color} shrink-0 mt-0.5`}>
                    <Icon size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[#1C2418] group-hover:text-teal-400 transition-colors truncate">
                      {role.title}
                    </p>
                    <p className="text-[11px] text-[#5A6553] mt-0.5 truncate">
                      {role.subtitle}
                    </p>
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
