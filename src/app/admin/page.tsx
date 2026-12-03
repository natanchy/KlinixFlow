'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Activity,
  Clock,
  CreditCard,
  DollarSign,
  FileText,
  LogOut,
  PieChart,
  Search,
  Stethoscope,
  TrendingUp,
  Tv,
  Users,
  Zap,
} from 'lucide-react';
import { ClinicStats, MedicalRecord, QueueItem } from '@/types/database';
import { clinicApi } from '@/lib/supabase';

export default function AdminPage() {
  const [stats, setStats] = useState<ClinicStats>({
    totalPatientsToday: 0,
    waitingCount: 0,
    consultationCount: 0,
    pharmacyCount: 0,
    completedCount: 0,
    averageWaitTimeMinutes: 12,
    polyclinicDistribution: { umum: 0, gigi: 0, igd: 0 },
    totalRevenue: 0,
  });

  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [queues, setQueues] = useState<QueueItem[]>([]);
  const [searchRecord, setSearchRecord] = useState('');

  const reloadData = () => {
    setStats(clinicApi.getStats());
    setRecords(clinicApi.getMedicalRecords());
    setQueues(clinicApi.getQueues());
  };

  useEffect(() => {
    reloadData();
    const unsubscribe = clinicApi.subscribe(() => {
      reloadData();
    });
    return () => unsubscribe();
  }, []);

  const filteredRecords = records.filter(
    (r) =>
      r.patient_name?.toLowerCase().includes(searchRecord.toLowerCase()) ||
      r.diagnosis?.toLowerCase().includes(searchRecord.toLowerCase()) ||
      r.doctor_name?.toLowerCase().includes(searchRecord.toLowerCase())
  );

  const totalVisits =
    stats.polyclinicDistribution.umum +
    stats.polyclinicDistribution.gigi +
    stats.polyclinicDistribution.igd;

  const polyclinics = [
    {
      code: 'A',
      name: 'Poli Umum',
      room: 'Ruang 1 · dr. Andi',
      count: stats.polyclinicDistribution.umum,
      icon: Stethoscope,
      isEmergency: false,
    },
    {
      code: 'B',
      name: 'Poli Gigi',
      room: 'Ruang 2 · drg. Siti',
      count: stats.polyclinicDistribution.gigi,
      icon: Stethoscope,
      isEmergency: false,
    },
    {
      code: 'IGD',
      name: 'IGD Darurat',
      room: 'Ruang 3 · dr. Budi',
      count: stats.polyclinicDistribution.igd,
      icon: Zap,
      isEmergency: true,
    },
  ];

  return (
    <div className="min-h-[100svh] bg-[#F7FAF9] text-[#023336] flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-[#F7FAF9]/90 backdrop-blur-md border-b border-[#023336]/10 h-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#8AC39E] flex items-center justify-center">
                <Activity size={20} className="text-[#023336]" strokeWidth={2.5} />
              </div>
              <span className="font-bold text-lg text-[#023336] tracking-tight">
                KlinixFlow
              </span>
            </Link>
            <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-[#8AC39E]/25 text-[#023336] border border-[#8AC39E]/45">
              Executive Dashboard &amp; Audit Medis
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/reception"
              className="text-xs font-medium px-3.5 py-1.5 rounded-full bg-white hover:bg-[#8AC39E]/25 text-[#023336] border border-[#023336]/15 transition-colors"
            >
              Meja Resepsionis
            </Link>
            <Link
              href="/display"
              target="_blank"
              className="text-xs font-medium px-3.5 py-1.5 rounded-full bg-white hover:bg-[#8AC39E]/25 text-[#023336] border border-[#023336]/15 flex items-center gap-1.5 transition-colors"
            >
              <Tv size={13} className="text-[#3C89AA]" />
              <span className="hidden sm:inline">Monitor TV</span>
            </Link>
            <Link
              href="/login"
              className="p-2 rounded-full text-[#023336]/70 hover:text-[#023336] hover:bg-[#8AC39E]/25 border border-[#023336]/15 bg-white transition-colors"
              title="Keluar"
              aria-label="Keluar dari halaman admin"
            >
              <LogOut size={15} />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex-1 w-full space-y-6">
        {/* Page Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-2 border-b border-[#023336]/10">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-widest text-[#3C89AA] mb-1">
              Ringkasan Operasional
            </p>
            <h1 className="text-2xl font-bold text-[#023336] tracking-tight">
              Dashboard Eksekutif &amp; Audit Medis
            </h1>
          </div>
          <p className="text-xs text-[#023336]/70">
            Antrean aktif saat ini:{' '}
            <span className="font-mono font-semibold text-[#023336]">{queues.length}</span>
          </p>
        </div>

        {/* KPI Cards Row */}
        <section aria-label="Ringkasan Metrik Klinik" className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-[#023336]/10 shadow-sm">
            <div className="flex items-center justify-between text-[#023336]/70 mb-3">
              <span className="text-xs font-medium">Total Pasien Hari Ini</span>
              <Users size={16} className="text-[#3C89AA]" />
            </div>
            <p className="text-3xl font-bold font-mono tabular-nums text-[#023336]">
              {stats.totalPatientsToday}
            </p>
            <p className="text-[11px] text-[#3C89AA] mt-1.5 flex items-center gap-1 font-medium">
              <TrendingUp size={12} /> Terdaftar di sistem
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-[#023336]/10 shadow-sm">
            <div className="flex items-center justify-between text-[#023336]/70 mb-3">
              <span className="text-xs font-medium">Sedang Menunggu</span>
              <Clock size={16} className="text-[#3C89AA]" />
            </div>
            <p className="text-3xl font-bold font-mono tabular-nums text-[#023336]">
              {stats.waitingCount}
            </p>
            <p className="text-[11px] text-[#023336]/60 mt-1.5">
              Rerata tunggu: ~{stats.averageWaitTimeMinutes} mnt
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-[#023336]/10 shadow-sm">
            <div className="flex items-center justify-between text-[#023336]/70 mb-3">
              <span className="text-xs font-medium">Di Ruang Dokter</span>
              <Stethoscope size={16} className="text-[#3C89AA]" />
            </div>
            <p className="text-3xl font-bold font-mono tabular-nums text-[#023336]">
              {stats.consultationCount}
            </p>
            <p className="text-[11px] text-[#023336]/60 mt-1.5">Konsultasi aktif</p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-[#023336]/10 shadow-sm">
            <div className="flex items-center justify-between text-[#023336]/70 mb-3">
              <span className="text-xs font-medium">Kasir &amp; Farmasi</span>
              <CreditCard size={16} className="text-[#3C89AA]" />
            </div>
            <p className="text-3xl font-bold font-mono tabular-nums text-[#023336]">
              {stats.pharmacyCount}
            </p>
            <p className="text-[11px] text-[#023336]/60 mt-1.5">Menunggu obat/bayar</p>
          </div>

          <div className="col-span-2 lg:col-span-1 p-5 rounded-2xl bg-[#023336] text-white shadow-sm">
            <div className="flex items-center justify-between text-[#8AC39E] mb-3">
              <span className="text-xs font-medium">Total Pendapatan</span>
              <DollarSign size={16} />
            </div>
            <p className="text-2xl font-bold font-mono tabular-nums text-white">
              Rp {stats.totalRevenue.toLocaleString('id-ID')}
            </p>
            <p className="text-[11px] text-[#8AC39E] mt-1.5">Pelayanan lunas</p>
          </div>
        </section>

        {/* Polyclinic Distribution Cards */}
        <section className="bg-white border border-[#023336]/10 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-sm font-bold text-[#023336] flex items-center gap-2">
              <PieChart size={16} className="text-[#3C89AA]" />
              Distribusi Kunjungan Berdasarkan Poliklinik
            </h2>
            <span className="text-xs font-mono text-[#3C89AA]">
              Total: {totalVisits} kunjungan
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {polyclinics.map((poly) => {
              const Icon = poly.icon;
              return (
                <div
                  key={poly.name}
                  className={`p-4 rounded-xl border flex items-center justify-between ${
                    poly.isEmergency
                      ? 'bg-red-50 border-red-200'
                      : 'bg-[#F7FAF9] border-[#023336]/10'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2.5 rounded-lg ${
                        poly.isEmergency
                          ? 'bg-red-600 text-white'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      <Icon size={18} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm text-[#023336]">{poly.name}</h3>
                      <p className="text-xs text-[#023336]/60">{poly.room}</p>
                    </div>
                  </div>
                  <p className="text-2xl font-bold font-mono tabular-nums text-[#023336]">
                    {poly.count}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Medical Records & Billing Audit Table */}
        <section className="bg-white border border-[#023336]/10 rounded-2xl p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-sm font-bold text-[#023336] flex items-center gap-2">
                <FileText size={16} className="text-[#3C89AA]" />
                Audit Rekam Medis &amp; Penagihan (Billing)
              </h2>
              <p className="text-xs text-[#023336]/60 mt-0.5">
                Total tercatat: {records.length} rekam medis konsultasi
              </p>
            </div>

            <div className="relative">
              <Search
                size={14}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#023336]/45"
                aria-hidden="true"
              />
              <input
                type="text"
                aria-label="Cari pasien, diagnosa, atau dokter"
                value={searchRecord}
                onChange={(e) => setSearchRecord(e.target.value)}
                placeholder="Cari pasien / diagnosa / dokter..."
                className="pl-9 pr-4 py-2 bg-[#F7FAF9] border border-[#023336]/15 rounded-full text-xs text-[#023336] placeholder-[#023336]/45 focus:outline-none focus:border-[#3C89AA] focus:ring-2 focus:ring-[#8AC39E]/35 w-full sm:w-64"
              />
            </div>
          </div>

          {filteredRecords.length === 0 ? (
            <div className="py-14 text-center text-[#023336]/60">
              <FileText size={36} className="mx-auto mb-2.5 text-[#3C89AA]/50" />
              <p className="text-sm font-semibold text-[#023336]">
                Belum ada rekam medis yang dicari
              </p>
              <p className="text-xs text-[#023336]/60 mt-1">
                Rekam medis akan otomatis masuk saat dokter menyelesaikan sesi konsultasi.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#023336]/10 text-[#023336]/60 uppercase tracking-wider font-semibold text-[11px]">
                    <th className="pb-3 pr-4">Pasien</th>
                    <th className="pb-3 pr-4">Dokter</th>
                    <th className="pb-3 pr-4">Diagnosis</th>
                    <th className="pb-3 pr-4">Resep Obat</th>
                    <th className="pb-3 pr-4 text-right">Biaya Total</th>
                    <th className="pb-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#023336]/10">
                  {filteredRecords.map((r) => (
                    <tr key={r.id} className="hover:bg-[#F7FAF9] transition-colors">
                      <td className="py-3.5 pr-4">
                        <p className="font-semibold text-[#023336]">{r.patient_name || 'Pasien'}</p>
                        <p className="text-[11px] text-[#023336]/55 font-mono">
                          {r.patient_mrn || 'RM-XXXX'}
                        </p>
                      </td>
                      <td className="py-3.5 pr-4 text-[#023336]/80 font-medium">{r.doctor_name}</td>
                      <td className="py-3.5 pr-4">
                        <span className="font-medium text-[#023336] bg-[#8AC39E]/25 px-2.5 py-1 rounded-md border border-[#8AC39E]/45">
                          {r.diagnosis}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4 font-mono text-[11px] text-[#023336]/65 max-w-xs truncate">
                        {r.prescription || '-'}
                      </td>
                      <td className="py-3.5 pr-4 text-right font-mono tabular-nums font-semibold text-[#023336]">
                        Rp {(r.total_fee || r.fee).toLocaleString('id-ID')}
                      </td>
                      <td className="py-3.5 text-center">
                        {r.payment_status === 'PAID' ? (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            LUNAS
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                            FARMASI / KASIR
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
