'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Activity,
  ClipboardList,
  Monitor,
  Shield,
  Stethoscope,
  Zap,
} from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('receptionist');
  const [password, setPassword] = useState('demo123');
  const [isLoading, setIsLoading] = useState(false);

  const quickRoles = [
    {
      title: 'Resepsionis & Kasir',
      user: 'receptionist',
      pass: 'demo123',
      href: '/reception',
      icon: ClipboardList,
    },
    {
      title: 'Poli Umum (R.1)',
      user: 'dr_andi',
      pass: 'demo123',
      href: '/doctor/1',
      icon: Stethoscope,
    },
    {
      title: 'Poli Gigi (R.2)',
      user: 'dr_siti',
      pass: 'demo123',
      href: '/doctor/2',
      icon: Stethoscope,
    },
    {
      title: 'Dokter IGD (R.3)',
      user: 'dr_budi',
      pass: 'demo123',
      href: '/doctor/3',
      icon: Zap,
    },
    {
      title: 'Display TV',
      user: 'tv_display',
      pass: 'demo123',
      href: '/display',
      icon: Monitor,
    },
    {
      title: 'Admin Klinik',
      user: 'admin',
      pass: 'demo123',
      href: '/admin',
      icon: Shield,
    },
  ];

  const handleQuickLogin = (role: (typeof quickRoles)[0]) => {
    setUsername(role.user);
    setPassword(role.pass);
    setIsLoading(true);
    setTimeout(() => {
      router.push(role.href);
    }, 250);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      const matched = quickRoles.find((r) => r.user === username);
      if (matched) {
        router.push(matched.href);
      } else {
        router.push('/reception');
      }
    }, 300);
  };

  return (
    <div
      className="min-h-[100svh] flex flex-col justify-between relative overflow-hidden"
      style={{
        background:
          'linear-gradient(135deg, #023336 0%, #1F6072 52%, #3C89AA 100%)',
      }}
    >
      {/* Subtle Celadon ambient light */}
      <div
        className="absolute inset-0 pointer-events-none opacity-35"
        style={{
          background:
            'radial-gradient(circle at 82% 85%, rgba(138, 195, 158, 0.45), transparent 48%)',
        }}
      />

      <div className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-6 sm:px-12 lg:px-16 pt-10 lg:pt-14 flex flex-col lg:flex-row items-center lg:items-stretch justify-between gap-10 lg:gap-16">
        {/* Left Side: Brand & Greeting (Vertically Centered) */}
        <div className="w-full lg:w-1/2 flex flex-col justify-center pb-4 lg:pb-16 text-white">
          <Link href="/" className="inline-flex items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-xl bg-[#8AC39E] flex items-center justify-center">
              <Activity size={22} className="text-[#023336]" strokeWidth={2.5} />
            </div>
            <span className="font-bold text-2xl tracking-tight text-white">
              KlinixFlow
            </span>
          </Link>

          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white mb-3">
            Halo, Selamat Datang!
          </h1>
          <p className="text-base font-medium text-[#8AC39E] mb-4">
            Portal Operasional Antrean &amp; Rekam Medis Klinik
          </p>
          <p className="text-sm text-white/75 leading-relaxed max-w-md">
            Masuk untuk mengelola pendaftaran pasien, prioritas triase IGD, ruang pemeriksaan dokter, dan layar monitor ruang tunggu secara real-time.
          </p>
        </div>

        {/* Right Side: Elevated White Card Anchored to Bottom */}
        <div className="w-full max-w-md lg:w-[460px] lg:self-end lg:min-h-[84svh] bg-white text-[#023336] rounded-t-3xl rounded-b-3xl lg:rounded-b-none px-7 sm:px-10 py-10 sm:py-12 flex flex-col justify-center shadow-[0_24px_60px_-15px_rgba(2,51,54,0.45)]">
          <div className="text-center mb-7">
            <h2 className="text-2xl font-bold text-[#023336] tracking-tight">
              Selamat Datang
            </h2>
            <p className="text-xs text-[#3C89AA] mt-1.5">
              Masuk dengan akun staf atau pilih akses cepat di bawah.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-username" className="sr-only">
                Username Staf
              </label>
              <input
                id="login-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username Staf"
                className="w-full px-5 py-3 bg-white border border-[#023336]/15 rounded-full text-sm text-[#023336] placeholder-[#023336]/40 focus:outline-none focus:border-[#3C89AA] focus:ring-2 focus:ring-[#8AC39E]/40 transition-colors"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="sr-only">
                Kata Sandi
              </label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Kata Sandi"
                className="w-full px-5 py-3 bg-white border border-[#023336]/15 rounded-full text-sm text-[#023336] placeholder-[#023336]/40 focus:outline-none focus:border-[#3C89AA] focus:ring-2 focus:ring-[#8AC39E]/40 transition-colors"
              />
            </div>

            <div className="flex justify-end px-1">
              <span className="text-[11px] font-medium text-[#3C89AA]">
                Demo password: <span className="font-mono">demo123</span>
              </span>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-6 rounded-full bg-[#3C89AA] hover:bg-[#023336] active:scale-[0.98] disabled:opacity-60 text-white font-semibold text-sm transition-[background-color,transform] shadow-md shadow-[#3C89AA]/25"
            >
              {isLoading ? 'Memverifikasi...' : 'Masuk'}
            </button>
          </form>

          {/* Divider */}
          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#023336]/10" />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#023336]/40">
              Atau Akses Cepat
            </span>
            <div className="h-px flex-1 bg-[#023336]/10" />
          </div>

          {/* Quick Role Pills */}
          <div className="grid grid-cols-2 gap-2.5">
            {quickRoles.map((role) => {
              const Icon = role.icon;
              return (
                <button
                  key={role.user}
                  type="button"
                  onClick={() => handleQuickLogin(role)}
                  className="px-3 py-2 rounded-full bg-[#8AC39E]/20 hover:bg-[#8AC39E]/40 border border-[#8AC39E]/40 text-[#023336] text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Icon size={13} className="text-[#023336] shrink-0" />
                  <span className="truncate">{role.title}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-7 text-center text-xs text-[#023336]/60">
            Ingin kembali ke halaman utama?{' '}
            <Link href="/" className="font-semibold text-[#3C89AA] hover:text-[#023336] transition-colors">
              Beranda
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
