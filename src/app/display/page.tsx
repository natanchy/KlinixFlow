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
    <div className="min-h-[100svh] bg-[#F7FAF9] text-[#023336] flex flex-col justify-between selection:bg-[#8AC39E] selection:text-[#023336] overflow-hidden">
      {/* ─── TOP BAR ──────────────────────────────────────────────────────────── */}
      <header className="bg-white/90 backdrop-blur-md border-b border-[#023336]/10 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#8AC39E] flex items-center justify-center">
            <Activity size={22} className="text-[#023336]" strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[#023336] flex items-center gap-2.5">
              KlinixFlow
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#8AC39E]/30 text-[#023336] border border-[#8AC39E]/50 font-semibold uppercase tracking-wider">
                Monitor Antrean
              </span>
            </h1>
            <p className="text-xs text-[#023336]/65">
              Pelayanan Rawat Jalan Terpadu: Poli Umum · Poli Gigi · Instalasi Gawat Darurat
            </p>
          </div>
        </div>

        {/* Live Date, Clock, & Controls */}
        <div className="flex items-center gap-5">
          <div className="text-right">
            <p className="text-xs font-semibold text-[#3C89AA] tracking-wide">{currentDate}</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-[#023336] tracking-wider">{currentTime}</p>
          </div>

          <div className="flex items-center gap-2 border-l border-[#023336]/10 pl-4">
            <button
              onClick={() => setAudioEnabled(!audioEnabled)}
              className="p-2.5 rounded-full bg-[#F7FAF9] hover:bg-[#8AC39E]/25 text-[#023336] border border-[#023336]/15 transition-colors"
              title={audioEnabled ? 'Matikan Suara Panggilan' : 'Aktifkan Suara Panggilan'}
            >
              {audioEnabled ? <Volume2 size={18} className="text-[#3C89AA]" /> : <VolumeX size={18} className="text-[#023336]/45" />}
            </button>
            <button
              onClick={toggleFullScreen}
              className="p-2.5 rounded-full bg-[#F7FAF9] hover:bg-[#8AC39E]/25 text-[#023336] border border-[#023336]/15 transition-colors"
              title="Layar Penuh (Full Screen)"
            >
              <Maximize2 size={18} />
            </button>
            <Link
              href="/reception"
              className="px-4 py-2 rounded-full bg-[#023336] hover:bg-[#3C89AA] text-white text-xs font-semibold transition-colors"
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
          <div
            className="flex-1 rounded-3xl p-8 flex flex-col justify-center items-center text-center shadow-[0_24px_54px_-18px_rgba(2,51,54,0.38)] relative overflow-hidden text-white"
            style={{
              background:
                'linear-gradient(145deg, #023336 0%, #1F6072 54%, #3C89AA 100%)',
            }}
          >
            <div
              className="absolute inset-0 pointer-events-none opacity-40"
              style={{
                background:
                  'radial-gradient(circle at 82% 20%, rgba(138, 195, 158, 0.45), transparent 48%)',
              }}
            />

            <div className="relative z-10 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-[#8AC39E] text-xs font-semibold uppercase tracking-widest mb-5">
              <span className="w-2 h-2 rounded-full bg-[#8AC39E]" />
              Panggilan Pasien Terkini
            </div>

            {currentlyCalledQueue ? (
              <div className="relative z-10 space-y-4 max-w-lg">
                <p className="text-8xl sm:text-9xl font-black font-mono tabular-nums tracking-tighter text-white">
                  {currentlyCalledQueue.queue_number}
                </p>

                <div className="space-y-1">
                  <h2 className="text-3xl font-bold text-[#8AC39E] tracking-tight">
                    {currentlyCalledQueue.patient?.full_name || 'Pasien Rawat Jalan'}
                  </h2>
                  <p className="text-sm font-medium text-white/75">
                    No. Rekam Medis:{' '}
                    <strong className="text-white font-mono">
                      {currentlyCalledQueue.patient?.medical_record_number || 'RM-BARU'}
                    </strong>
                  </p>
                </div>

                <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-[#8AC39E] text-[#023336] font-bold text-lg shadow-lg mt-4">
                  <Stethoscope size={22} />
                  MENUJU KE: {currentlyCalledQueue.assigned_room?.toUpperCase()}
                </div>
              </div>
            ) : (
              <div className="relative z-10 space-y-3 py-16">
                <Users size={56} className="mx-auto text-[#8AC39E]/45" />
                <p className="text-2xl font-bold text-white">Menunggu Panggilan Dokter...</p>
                <p className="text-sm text-white/70">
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
                      ? 'bg-red-50 border-red-200'
                      : 'bg-white border-[#023336]/10 shadow-sm'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-[#023336]">{room.room_number}</span>
                    <span
                      className={`w-2 h-2 rounded-full ${
                        activeQ ? 'bg-[#3C89AA] animate-pulse' : 'bg-[#8AC39E]'
                      }`}
                    />
                  </div>
                  <p className="text-[11px] font-semibold text-[#3C89AA] truncate mb-3">
                    {room.polyclinic ? getPolyclinicLabel(room.polyclinic) : ''}
                  </p>

                  {activeQ ? (
                    <div>
                      <p className="text-2xl font-bold font-mono tabular-nums text-[#023336]">{activeQ.queue_number}</p>
                      <p className="text-xs text-[#023336]/75 truncate mt-0.5">{activeQ.patient?.full_name}</p>
                      <span className="inline-block mt-2 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-red-600 text-white">
                        SEDANG DIPERIKSA
                      </span>
                    </div>
                  ) : (
                    <div className="py-2">
                      <p className="text-sm font-bold text-[#023336]">Tersedia</p>
                      <p className="text-[11px] text-[#023336]/60 mt-0.5">Siap menerima pasien</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Upcoming Queues Drawer (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col justify-between bg-white border border-[#023336]/10 rounded-3xl p-6 shadow-sm">
          <div>
            <div className="flex items-center justify-between mb-5 pb-3.5 border-b border-[#023336]/10">
              <div className="flex items-center gap-2">
                <Clock size={18} className="text-[#3C89AA]" />
                <h3 className="text-base font-bold text-[#023336]">Antrean Berikutnya (Segera Bersiap)</h3>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#8AC39E]/30 text-[#023336]">
                {waitingQueues.length} Menunggu
              </span>
            </div>

            {/* List */}
            {waitingQueues.length === 0 ? (
              <div className="py-24 text-center text-[#023336]/55">
                <Users size={48} className="mx-auto mb-2.5 text-[#3C89AA]/45" />
                <p className="text-sm font-semibold text-[#023336]">Semua antrean telah terlayani</p>
                <p className="text-xs text-[#023336]/60 mt-1">Tidak ada pasien yang sedang menunggu saat ini.</p>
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
                          ? 'bg-red-50 border-red-200'
                          : 'bg-[#F7FAF9] border-[#023336]/10'
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <span className="text-xs font-mono font-bold text-[#3C89AA] w-5">
                          #{index + 1}
                        </span>
                        <div
                          className={`min-w-[4.25rem] px-2.5 h-11 rounded-xl flex items-center justify-center font-mono font-bold text-xs whitespace-nowrap shrink-0 ${
                            isIGD
                              ? 'bg-red-600 text-white'
                              : 'bg-[#3C89AA]/15 text-[#023336]'
                          }`}
                        >
                          {item.queue_number}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[#023336] truncate max-w-[180px]">
                            {item.patient?.full_name}
                          </p>
                          <p className="text-[11px] text-[#023336]/65">
                            {item.assigned_room}
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        {isIGD ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full bg-red-600 text-white">
                            <Zap size={10} className="fill-[#8AC39E]" />
                            DARURAT
                          </span>
                        ) : (
                          <span className="text-[11px] text-[#3C89AA] font-mono font-medium">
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
          <div className="mt-6 p-4 rounded-2xl bg-[#F7FAF9] border border-[#023336]/10 text-xs text-[#023336]">
            <p className="font-bold text-[#023336] mb-1 flex items-center gap-1.5">
              <Activity size={14} className="text-[#3C89AA]" />
              Tips Pasien &amp; Keluarga:
            </p>
            <p className="text-[#023336]/70 leading-relaxed text-[11px]">
              Harap tetap berada di area ruang tunggu. Panggilan suara akan mengumumkan nama dan nomor tiket Anda secara otomatis.
            </p>
          </div>
        </div>
      </main>

      {/* ─── BOTTOM TICKER / RUNNING TEXT ANNOUNCEMENT ────────────────────────── */}
      <footer className="bg-[#023336] text-white px-6 py-3 flex items-center gap-4 text-xs">
        <span className="px-3 py-1 rounded-full bg-[#8AC39E] text-[#023336] font-bold uppercase tracking-wider shrink-0">
          INFORMASI KLINIK
        </span>
        <div className="overflow-hidden whitespace-nowrap w-full">
          <p className="inline-block animate-[marquee_25s_linear_infinite] text-white/90">
            Selamat datang di Klinik Pratama KlinixFlow · Jam Pelayanan Poliklinik: Senin - Sabtu 08.00 s/d 21.00 WIB · Layanan IGD &amp; Ambulans Siaga 24 Jam: Hubungi Hotline (021) 555-8900 · Selalu gunakan masker apabila Anda mengalami batuk atau flu · Terima kasih atas kesabaran Anda menunggu giliran pemeriksaan.
          </p>
        </div>
      </footer>
    </div>
  );
}
