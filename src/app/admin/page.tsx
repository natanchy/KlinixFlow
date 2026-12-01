'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock,
  CreditCard,
  DollarSign,
  FileText,
  Filter,
  HeartPulse,
  LogOut,
  PieChart,
  Printer,
  Shield,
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
      !searchRecord ||
      r.patient_name?.toLowerCase().includes(searchRecord.toLowerCase()) ||
      r.diagnosis.toLowerCase().includes(searchRecord.toLowerCase()) ||
      r.doctor_name.toLowerCase().includes(searchRecord.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-800 h-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-500 to-teal-400 flex items-center justify-center shadow-lg shadow-purple-500/20">
                <Shield size={18} className="text-white" strokeWidth={2.5} />
              </div>
              <div>
                <span className="font-extrabold text-lg text-white">Klinix</span>
                <span className="font-extrabold text-lg bg-gradient-to-r from-purple-400 to-teal-400 bg-clip-text text-transparent">Flow</span>
              </div>
            </Link>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-300 border border-purple-500/20 ml-2">
              Executive Dashboard & Audit Medis
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/reception"
              className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
            >
              Meja Resepsionis
            </Link>
            <Link
              href="/display"
              target="_blank"
              className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center gap-1.5"
            >
              <Tv size={14} className="text-amber-400" />
              <span className="hidden sm:inline">Monitor TV</span>
            </Link>
            <Link
              href="/login"
              className="p-2 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/10 border border-slate-800 transition-colors"
              title="Keluar"
            >
              <LogOut size={16} />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex-1 w-full space-y-8">
        {/* KPI Cards Row */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold">Total Pasien Hari Ini</span>
              <Users size={16} className="text-teal-400" />
            </div>
            <p className="text-3xl font-black text-white">{stats.totalPatientsToday}</p>
            <p className="text-[11px] text-teal-400 mt-1 flex items-center gap-1">
              <TrendingUp size={12} /> Terdaftar di sistem
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold">Sedang Menunggu</span>
              <Clock size={16} className="text-sky-400" />
            </div>
            <p className="text-3xl font-black text-sky-400">{stats.waitingCount}</p>
            <p className="text-[11px] text-slate-400 mt-1">
              Rerata tunggu: ~{stats.averageWaitTimeMinutes} mnt
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold">Di Ruang Dokter</span>
              <Stethoscope size={16} className="text-indigo-400" />
            </div>
            <p className="text-3xl font-black text-indigo-400">{stats.consultationCount}</p>
            <p className="text-[11px] text-slate-400 mt-1">Konsultasi aktif</p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold">Kasir & Farmasi</span>
              <CreditCard size={16} className="text-amber-400" />
            </div>
            <p className="text-3xl font-black text-amber-400">{stats.pharmacyCount}</p>
            <p className="text-[11px] text-slate-400 mt-1">Menunggu obat/bayar</p>
          </div>

          <div className="col-span-2 lg:col-span-1 p-5 rounded-2xl bg-slate-900 border border-slate-800">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold">Total Pendapatan</span>
              <DollarSign size={16} className="text-emerald-400" />
            </div>
            <p className="text-2xl font-black font-mono text-emerald-400">
              Rp {stats.totalRevenue.toLocaleString('id-ID')}
            </p>
            <p className="text-[11px] text-emerald-400/80 mt-1">Pelayanan lunas</p>
          </div>
        </div>

        {/* Polyclinic Distribution Cards */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
          <h2 className="text-base font-bold text-white mb-4 flex items-center gap-2">
            <PieChart size={18} className="text-purple-400" />
            Distribusi Kunjungan Berdasarkan Poliklinik
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-teal-950/20 border border-teal-500/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-teal-500/20 text-teal-400">
                  <Stethoscope size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white">Poli Umum</h3>
                  <p className="text-xs text-slate-400">Ruang 1 (dr. Andi)</p>
                </div>
              </div>
              <p className="text-2xl font-black font-mono text-teal-300">
                {stats.polyclinicDistribution.umum}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-indigo-950/20 border border-indigo-500/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-indigo-500/20 text-indigo-400">
                  <Stethoscope size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white">Poli Gigi</h3>
                  <p className="text-xs text-slate-400">Ruang 2 (drg. Siti)</p>
                </div>
              </div>
              <p className="text-2xl font-black font-mono text-indigo-300">
                {stats.polyclinicDistribution.gigi}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-red-950/20 border border-red-500/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-red-500/20 text-red-400">
                  <Zap size={20} className="fill-red-400" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white">IGD Darurat</h3>
                  <p className="text-xs text-slate-400">Ruang 3 (dr. Budi)</p>
                </div>
              </div>
              <p className="text-2xl font-black font-mono text-red-400">
                {stats.polyclinicDistribution.igd}
              </p>
            </div>
          </div>
        </div>

        {/* Medical Records & Billing Audit Table */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <FileText size={18} className="text-teal-400" />
                Audit Rekam Medis & Penagihan (Billing)
              </h2>
              <p className="text-xs text-slate-400">
                Total tercatat: {records.length} rekam medis konsultasi
              </p>
            </div>

            <div className="relative">
              <input
                type="text"
                value={searchRecord}
                onChange={(e) => setSearchRecord(e.target.value)}
                placeholder="Cari pasien / diagnosa / dokter..."
                className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 w-64"
              />
            </div>
          </div>

          {filteredRecords.length === 0 ? (
            <div className="py-16 text-center text-slate-500">
              <FileText size={40} className="mx-auto mb-2 opacity-30" />
              <p className="text-sm font-semibold">Belum ada rekam medis yang dicari</p>
              <p className="text-xs text-slate-600 mt-1">
                Rekam medis akan otomatis masuk saat dokter menyelesaikan sesi konsultasi.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider font-semibold">
                    <th className="pb-3 pr-4">Pasien</th>
                    <th className="pb-3 pr-4">Dokter</th>
                    <th className="pb-3 pr-4">Diagnosis</th>
                    <th className="pb-3 pr-4">Resep Obat</th>
                    <th className="pb-3 pr-4 text-right">Biaya Total</th>
                    <th className="pb-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {filteredRecords.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-850 transition-colors">
                      <td className="py-3.5 pr-4">
                        <p className="font-bold text-white">{r.patient_name || 'Pasien'}</p>
                        <p className="text-[11px] text-slate-500 font-mono">{r.patient_mrn || 'RM-XXXX'}</p>
                      </td>
                      <td className="py-3.5 pr-4 text-slate-300 font-medium">{r.doctor_name}</td>
                      <td className="py-3.5 pr-4">
                        <span className="font-semibold text-teal-300 bg-teal-500/10 px-2.5 py-1 rounded-lg border border-teal-500/20">
                          {r.diagnosis}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4 font-mono text-[11px] text-slate-400 max-w-xs truncate">
                        {r.prescription || '-'}
                      </td>
                      <td className="py-3.5 pr-4 text-right font-mono font-bold text-white">
                        Rp {(r.total_fee || r.fee).toLocaleString('id-ID')}
                      </td>
                      <td className="py-3.5 text-center">
                        {r.payment_status === 'PAID' ? (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                            LUNAS
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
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
        </div>
      </main>
    </div>
  );
}
