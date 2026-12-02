'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Clock,
  Maximize2,
  Mic,
  Monitor,
  Stethoscope,
  Users,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { QueueItem, DoctorRoom } from '@/types/database';
import { clinicApi } from '@/lib/supabase';
import { getPolyclinicLabel } from '@/lib/queueEngine';

export default function DisplayTVPage() {
  const [queues, setQueues] = useState<QueueItem[]>([]);
  const [rooms, setRooms] = useState<DoctorRoom[]>([]);
  const [currentTime, setCurrentTime] = useState<string>('');
  const [currentDate, setCurrentDate] = useState<string>('');
  const [audioEnabled, setAudioEnabled] = useState(true);

  // Reload data
  const reloadData = () => {
    setQueues(clinicApi.getQueues());
    setRooms(clinicApi.getRooms());
  };

  useEffect(() => {
    reloadData();
    const unsubscribe = clinicApi.subscribe(() => {
      reloadData();
    });
    return () => unsubscribe();
  }, []);

  // Live Clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
      setCurrentDate(
        now.toLocaleDateString('id-ID', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Find currently called queue (most recent called_at or in_consultation)
  const currentlyCalledQueue = queues
    .filter((q) => q.status === 'IN_CONSULTATION')
    .sort((a, b) => new Date(b.called_at || 0).getTime() - new Date(a.called_at || 0).getTime())[0];

  // Waiting queues list (top 6 upcoming)
  const waitingQueues = queues.filter((q) => q.status === 'WAITING').slice(0, 6);

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFDF6] text-[#1C2418] flex flex-col justify-between selection:bg-[#A0C878] overflow-hidden">
      {/* ─── TOP BAR ──────────────────────────────────────────────────────────── */}
      <header className="bg-[#FFFDF6] border-b border-[#A0C878]/45 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-[#A0C878] flex items-center justify-center">
            <Activity size={22} className="text-[#1C2418]" strokeWidth={2.25} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[#1C2418] flex items-center gap-2.5">
              KLINIK KLINIXFLOW
              <span className="text-[11px] px-2 py-0.5 rounded-md bg-[#DDEB9D]/55 text-teal-400 border border-[#A0C878]/50 font-semibold uppercase tracking-wider">
                Monitor Antrean
              </span>
            </h1>
            <p className="text-xs text-[#5A6553]">
              Pelayanan Rawat Jalan Terpadu: Poli Umum · Poli Gigi · Instalasi Gawat Darurat
            </p>
          </div>
        </div>

        {/* Live Date, Clock, & Controls */}
        <div className="flex items-center gap-5">
          <div className="text-right">
            <p className="text-xs font-semibold text-teal-400 tracking-wide">{currentDate}</p>
            <p className="text-2xl font-black font-mono text-[#1C2418] tracking-wider">{currentTime}</p>
          </div>

          <div className="flex items-center gap-2 border-l border-[#A0C878]/45 pl-4">
            <button
              onClick={() => setAudioEnabled(!audioEnabled)}
              className="p-2.5 rounded-xl bg-[#DDEB9D]/55 hover:bg-[#DDEB9D]/60 text-[#374430] border border-[#A0C878]/50 transition-colors"
              title={audioEnabled ? 'Matikan Suara Panggilan' : 'Aktifkan Suara Panggilan'}
            >
              {audioEnabled ? <Volume2 size={18} className="text-teal-400" /> : <VolumeX size={18} className="text-red-400" />}
            </button>
            <button
              onClick={toggleFullScreen}
              className="p-2.5 rounded-xl bg-[#DDEB9D]/55 hover:bg-[#DDEB9D]/60 text-[#374430] border border-[#A0C878]/50 transition-colors"
              title="Layar Penuh (Full Screen)"
            >
              <Maximize2 size={18} />
            </button>
            <Link
              href="/reception"
              className="px-3.5 py-2 rounded-xl bg-[#DDEB9D]/55 hover:bg-[#DDEB9D]/60 text-[#5A6553] hover:text-[#1C2418] text-xs font-semibold border border-[#A0C878]/50"
            >
              Resepsionis
            </Link>
          </div>
        </div>
      </header>

      {/* ─── MAIN DISPLAY CONTENT ────────────────────────────────────────────── */}
      <main className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-[1920px] mx-auto w-full">
        {/* Left: Giant Call Board (7 Cols) */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-6">
          {/* Active Call Hero Card */}
          <div className="flex-1 bg-[#DDEB9D]/35 border-2 border-teal-500/40 rounded-3xl p-8 flex flex-col justify-center items-center text-center shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-[#A0C878]/10 blur-[100px] pointer-events-none rounded-full" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-500/10 blur-[100px] pointer-events-none rounded-full" />

            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#A0C878]/15 border border-teal-500/30 text-teal-400 text-xs font-bold uppercase tracking-widest mb-4">
              <span className="w-2.5 h-2.5 rounded-full bg-teal-400 animate-ping" />
              Panggilan Pasien Terkini
            </div>

            {currentlyCalledQueue ? (
              <div className="space-y-4 max-w-lg">
                <p className="text-8xl sm:text-9xl font-black font-mono tracking-tighter text-[#1C2418] drop-shadow-[0_0_35px_rgba(20,184,166,0.35)] animate-pulse">
                  {currentlyCalledQueue.queue_number}
                </p>

                <div className="space-y-1">
                  <h2 className="text-3xl font-extrabold text-teal-300 tracking-tight">
                    {currentlyCalledQueue.patient?.full_name || 'Pasien Rawat Jalan'}
                  </h2>
                  <p className="text-sm font-semibold text-[#5A6553]">
                    No. Rekam Medis: <strong className="text-[#253020]">{currentlyCalledQueue.patient?.medical_record_number || 'RM-BARU'}</strong>
                  </p>
                </div>

                <div className="inline-flex items-center gap-3 px-6 py-3 rounded-2xl bg-[#A0C878] text-slate-950 font-black text-xl shadow-xl shadow-teal-500/30 mt-4">
                  <Stethoscope size={24} />
                  MENUJU KE: {currentlyCalledQueue.assigned_room?.toUpperCase()}
                </div>
              </div>
            ) : (
              <div className="space-y-3 py-16 text-[#6B7462]">
                <Users size={64} className="mx-auto opacity-30" />
                <p className="text-2xl font-bold text-[#5A6553]">Menunggu Panggilan Dokter...</p>
                <p className="text-sm text-[#6B7462]">
                  Silakan perhatikan nomor antrean pada tiket fisik Anda.
                </p>
              </div>
            )}
          </div>

          {/* Active Clinic Rooms Status Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {rooms.map((room) => {
              const activeQ = queues.find(
                (q) => q.status === 'IN_CONSULTATION' && q.assigned_room?.includes(room.room_number)
              );
              const isIGD = room.polyclinic === 'IGD';

              return (
                <div
                  key={room.id}
                  className={`p-5 rounded-2xl border transition-all ${
                    isIGD
                      ? 'bg-[#DDEB9D]/40 border-red-500/40'
                      : 'bg-[#FFFDF6] border-[#A0C878]/45'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-[#1C2418]">{room.room_number}</span>
                    <span
                      className={`w-2 h-2 rounded-full ${
                        activeQ ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'
                      }`}
                    />
                  </div>
                  <p className="text-[11px] font-semibold text-teal-400 truncate mb-3">
                    {room.polyclinic ? getPolyclinicLabel(room.polyclinic) : ''}
                  </p>

                  {activeQ ? (
                    <div>
                      <p className="text-2xl font-black font-mono text-[#1C2418]">{activeQ.queue_number}</p>
                      <p className="text-xs text-[#374430] truncate mt-0.5">{activeQ.patient?.full_name}</p>
                      <span className="inline-block mt-2 text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        SEDANG DIPERIKSA
                      </span>
                    </div>
                  ) : (
                    <div className="py-2">
                      <p className="text-sm font-bold text-emerald-400">Tersedia</p>
                      <p className="text-[10px] text-[#6B7462] mt-0.5">Siap menerima pasien</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Upcoming Queues Drawer (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col justify-between bg-[#FFFDF6] border border-[#A0C878]/45 rounded-3xl p-6 shadow-xl">
          <div>
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-[#A0C878]/45">
              <div className="flex items-center gap-2">
                <Clock size={18} className="text-teal-400" />
                <h3 className="text-base font-bold text-[#1C2418]">Antrean Berikutnya (Segera Bersiap)</h3>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#DDEB9D]/55 text-teal-400 border border-[#A0C878]/50">
                {waitingQueues.length} Menunggu
              </span>
            </div>

            {/* List */}
            {waitingQueues.length === 0 ? (
              <div className="py-24 text-center text-[#6B7462]">
                <Users size={48} className="mx-auto mb-2 opacity-30" />
                <p className="text-sm font-semibold">Semua antrean telah terlayani</p>
                <p className="text-xs text-slate-600 mt-1">Tidak ada pasien yang sedang menunggu saat ini.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {waitingQueues.map((item, index) => {
                  const isIGD = item.priority === 'IGD';
                  return (
                    <div
                      key={item.id}
                      className={`p-3.5 rounded-2xl border flex items-center justify-between transition-all ${
                        isIGD
                          ? 'bg-[#DDEB9D]/55 border-red-500/50'
                          : 'bg-slate-850 border-[#A0C878]/45'
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <span className="text-xs font-mono font-bold text-[#6B7462] w-5">
                          #{index + 1}
                        </span>
                        <div
                          className={`w-12 h-12 rounded-xl flex items-center justify-center font-mono font-bold text-sm ${
                            isIGD
                              ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                              : 'bg-[#A0C878]/15 text-teal-300 border border-teal-500/30'
                          }`}
                        >
                          {item.queue_number}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[#1C2418] truncate max-w-[180px]">
                            {item.patient?.full_name}
                          </p>
                          <p className="text-[11px] text-[#5A6553]">
                            {item.assigned_room}
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        {isIGD ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-red-500/20 text-red-400 border border-red-500/30 animate-pulse">
                            <Zap size={10} className="fill-red-400" />
                            DARURAT
                          </span>
                        ) : (
                          <span className="text-[11px] text-[#5A6553] font-mono">
                            Est: ~{item.estimated_wait_time || 15}m
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Clinic Health Info Tip */}
          <div className="mt-6 p-4 rounded-2xl bg-[#DDEB9D]/45 border border-teal-500/20 text-xs text-[#374430]">
            <p className="font-bold text-teal-300 mb-1 flex items-center gap-1.5">
              <Activity size={14} />
              Tips Pasien & Keluarga:
            </p>
            <p className="text-[#5A6553] leading-relaxed text-[11px]">
              Harap tetap berada di area ruang tunggu. Panggilan suara akan mengumumkan nama dan nomor tiket Anda secara otomatis.
            </p>
          </div>
        </div>
      </main>

      {/* ─── BOTTOM TICKER / RUNNING TEXT ANNOUNCEMENT ────────────────────────── */}
      <footer className="bg-[#FFFDF6] border-t border-[#A0C878]/45 px-6 py-3 flex items-center gap-4 text-xs">
        <span className="px-3 py-1 rounded-lg bg-[#A0C878] text-slate-950 font-bold uppercase tracking-wider shrink-0">
          INFORMASI KLINIK
        </span>
        <div className="overflow-hidden whitespace-nowrap w-full">
          <p className="inline-block animate-[marquee_25s_linear_infinite] text-[#374430]">
            🏥 Selamat datang di Klinik Pratama KlinixFlow • Jam Pelayanan Poliklinik: Senin - Sabtu 08.00 s/d 21.00 WIB • Layanan IGD & Ambulans Siaga 24 Jam: Hubungi Hotline (021) 555-8900 • Selalu gunakan masker apabila Anda mengalami batuk atau flu • Terima kasih atas kesabaran Anda menunggu giliran pemeriksaan.
          </p>
        </div>
      </footer>
    </div>
  );
}
