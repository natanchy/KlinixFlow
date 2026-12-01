'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  HeartPulse,
  LogOut,
  Mic,
  RefreshCw,
  Stethoscope,
  Tv,
  User,
  Volume2,
} from 'lucide-react';
import { QueueItem, DoctorRoom } from '@/types/database';
import { clinicApi } from '@/lib/supabase';
import { speakQueueCall, getPolyclinicLabel } from '@/lib/queueEngine';

export default function DoctorRoomClient() {
  const params = useParams();
  const roomId = (params.roomId as string) || '1';

  const [room, setRoom] = useState<DoctorRoom | null>(null);
  const [queues, setQueues] = useState<QueueItem[]>([]);
  const [currentQueue, setCurrentQueue] = useState<QueueItem | null>(null);

  const [soapData, setSoapData] = useState({
    subjective: '',
    objective: 'TD: 120/80 mmHg, Suhu: 36.8°C, Nadi: 80x/mnt, RR: 18x/mnt',
    assessment: '',
    plan: '',
    diagnosis: '',
    prescription: 'Paracetamol 500mg 3x1 tablet sesudah makan\nAmoxicillin 500mg 3x1 tablet (habiskan)',
    consultationFee: 75000,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  const reloadData = () => {
    const allRooms = clinicApi.getRooms();
    const current = allRooms.find((r) => r.id === roomId) || allRooms[0];
    setRoom(current);

    const allQueues = clinicApi.getQueues();
    setQueues(allQueues);

    const activeInRoom = allQueues.find(
      (q) => q.status === 'IN_CONSULTATION' && q.assigned_room?.includes(`Ruang ${roomId}`)
    );
    setCurrentQueue(activeInRoom || null);

    if (activeInRoom && !soapData.subjective) {
      setSoapData((prev) => ({
        ...prev,
        subjective: `Pasien mengeluhkan: ${activeInRoom.complaint}`,
      }));
    }
  };

  useEffect(() => {
    reloadData();
    const unsubscribe = clinicApi.subscribe(() => {
      reloadData();
    });
    return () => unsubscribe();
  }, [roomId]);

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  const handleCallNext = () => {
    if (!room) return;
    const called = clinicApi.callNextQueue(roomId, room.doctor_name, room.polyclinic);
    if (called) {
      setCurrentQueue(called);
      setSoapData((prev) => ({
        ...prev,
        subjective: `Keluhan utama: ${called.complaint}`,
        diagnosis: '',
      }));
      showToast(`Memanggil ${called.patient?.full_name || called.queue_number}!`);
    } else {
      showToast('Tidak ada pasien menunggu untuk poliklinik ini.');
    }
  };

  const handleRepeatCall = () => {
    if (currentQueue && room) {
      speakQueueCall(
        currentQueue.queue_number,
        currentQueue.patient?.full_name || 'Pasien',
        room.room_number,
        currentQueue.polyclinic
      );
      showToast(`Panggilan suara diulang untuk ${currentQueue.queue_number}`);
    }
  };

  const handleFinishConsultation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentQueue) return;
    if (!soapData.diagnosis.trim()) {
      alert('Mohon isi diagnosa medis pasien!');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      clinicApi.createMedicalRecord({
        queue_id: currentQueue.id,
        patient_id: currentQueue.patient_id,
        patient_name: currentQueue.patient?.full_name,
        patient_mrn: currentQueue.patient?.medical_record_number,
        doctor_name: room?.doctor_name || 'Dokter',
        complaint: currentQueue.complaint,
        subjective: soapData.subjective,
        objective: soapData.objective,
        assessment: soapData.assessment || soapData.diagnosis,
        plan: soapData.plan,
        diagnosis: soapData.diagnosis,
        prescription: soapData.prescription,
        fee: soapData.consultationFee,
        medicine_fee: 0,
        total_fee: soapData.consultationFee,
        payment_status: 'UNPAID',
      });

      clinicApi.updateRoomState(roomId, null, 'AVAILABLE');
      setCurrentQueue(null);

      setSoapData({
        subjective: '',
        objective: 'TD: 120/80 mmHg, Suhu: 36.8°C, Nadi: 80x/mnt, RR: 18x/mnt',
        assessment: '',
        plan: '',
        diagnosis: '',
        prescription: 'Paracetamol 500mg 3x1 tablet sesudah makan',
        consultationFee: 75000,
      });

      setIsSubmitting(false);
      showToast('Pemeriksaan selesai! Rekam medis dikirim ke Farmasi & Kasir.');
    }, 400);
  };

  const waitingForThisClinic = queues.filter(
    (q) => q.status === 'WAITING' && (q.polyclinic === room?.polyclinic || (room?.polyclinic === 'IGD' && q.priority === 'IGD'))
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {notification && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl border backdrop-blur-md bg-teal-900/90 border-teal-500/50 text-teal-200 text-sm font-medium animate-bounce">
          <CheckCircle2 size={18} className="text-teal-400" />
          {notification}
        </div>
      )}

      <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-800 h-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-500 to-teal-400 flex items-center justify-center shadow-lg shadow-sky-500/20">
                <Stethoscope size={18} className="text-white" strokeWidth={2.5} />
              </div>
              <div>
                <span className="font-extrabold text-lg text-white">Klinix</span>
                <span className="font-extrabold text-lg bg-gradient-to-r from-teal-400 to-sky-400 bg-clip-text text-transparent">Flow</span>
              </div>
            </Link>

            <div className="hidden sm:flex items-center gap-2 ml-3 px-3 py-1 rounded-full bg-slate-800 text-xs border border-slate-700">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-bold text-white">{room?.room_number}</span>
              <span className="text-slate-400">• {room?.doctor_name}</span>
            </div>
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

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex-1 w-full grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-400 px-2.5 py-0.5 rounded-full bg-teal-500/10 border border-teal-500/20">
                {room?.polyclinic ? getPolyclinicLabel(room.polyclinic) : 'Poliklinik'}
              </span>
              <span className="text-xs font-semibold text-slate-400">
                Menunggu: <strong className="text-white">{waitingForThisClinic.length}</strong>
              </span>
            </div>

            <h2 className="text-xl font-black text-white">{room?.room_number}</h2>
            <p className="text-xs text-slate-400 mt-0.5">{room?.doctor_name}</p>
            <p className="text-[11px] text-teal-400 font-mono mt-0.5">{room?.specialty}</p>

            <div className="mt-6 space-y-2.5">
              <button
                type="button"
                onClick={handleCallNext}
                disabled={waitingForThisClinic.length === 0}
                className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 text-white font-bold rounded-2xl shadow-xl shadow-teal-500/20 transition-all flex items-center justify-center gap-2 text-sm"
              >
                <Mic size={18} />
                Panggil Pasien Berikutnya
                {waitingForThisClinic.length > 0 && (
                  <span className="ml-1 bg-white/20 px-2 py-0.5 rounded-lg text-xs font-mono">
                    {waitingForThisClinic[0].queue_number}
                  </span>
                )}
              </button>

              {currentQueue && (
                <button
                  type="button"
                  onClick={handleRepeatCall}
                  className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-teal-300 font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 border border-slate-700 transition-colors"
                >
                  <Volume2 size={15} />
                  Panggil Ulang Suara Panggilan (TTS)
                </button>
              )}
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
              <User size={15} className="text-teal-400" />
              Pasien Sedang Diperiksa
            </h3>

            {currentQueue ? (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-teal-950/30 border border-teal-500/30">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl font-black font-mono text-teal-300">
                      {currentQueue.queue_number}
                    </span>
                    {currentQueue.priority === 'IGD' && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-500/20 text-red-400 border border-red-500/30 animate-pulse">
                        IGD DARURAT
                      </span>
                    )}
                  </div>
                  <p className="text-base font-extrabold text-white">{currentQueue.patient?.full_name}</p>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">
                    No. RM: {currentQueue.patient?.medical_record_number}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    NIK: {currentQueue.patient?.nik} · Tgl Lahir: {currentQueue.patient?.birth_date}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60 text-xs">
                  <p className="font-bold text-slate-300 mb-1">Keluhan Awal di Resepsionis:</p>
                  <p className="text-slate-400 leading-relaxed">{currentQueue.complaint}</p>
                </div>

                {currentQueue.patient?.allergies && currentQueue.patient.allergies !== 'Tidak ada' && (
                  <div className="p-3 rounded-xl bg-red-950/30 border border-red-500/30 text-xs text-red-300 flex items-center gap-2">
                    <AlertTriangle size={15} className="shrink-0 text-red-400" />
                    <span>Alergi: <strong>{currentQueue.patient.allergies}</strong></span>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-12 text-center text-slate-500">
                <HeartPulse size={36} className="mx-auto mb-2 opacity-30" />
                <p className="text-sm font-semibold">Ruangan Sedang Kosong</p>
                <p className="text-xs text-slate-600 mt-1">
                  Klik tombol di atas untuk memanggil pasien terdepan.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-8">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-xl bg-teal-500/10 text-teal-400 border border-teal-500/20">
                  <FileText size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">Rekam Medis Elektronik (SOAP)</h2>
                  <p className="text-xs text-slate-400">Catatan Pemeriksaan, Diagnosis & Resep Obat</p>
                </div>
              </div>
              {currentQueue && (
                <span className="text-xs font-mono font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30 px-3 py-1 rounded-xl">
                  {currentQueue.queue_number}
                </span>
              )}
            </div>

            <form onSubmit={handleFinishConsultation} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-teal-400 uppercase tracking-wider mb-2">
                  S — Subjective (Anamnesis & Keluhan Pasien)
                </label>
                <textarea
                  rows={2}
                  disabled={!currentQueue}
                  value={soapData.subjective}
                  onChange={(e) => setSoapData({ ...soapData, subjective: e.target.value })}
                  placeholder="Keluhan pasien, riwayat penyakit sekarang, onset, intensitas..."
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-500 resize-none disabled:opacity-50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-teal-400 uppercase tracking-wider mb-2">
                  O — Objective (Pemeriksaan Fisik & Tanda Vital)
                </label>
                <textarea
                  rows={2}
                  disabled={!currentQueue}
                  value={soapData.objective}
                  onChange={(e) => setSoapData({ ...soapData, objective: e.target.value })}
                  placeholder="Tanda vital: Tekanan darah, Suhu tubuh, Nadi, Pernapasan, Pemeriksaan fisik..."
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-500 resize-none disabled:opacity-50"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-teal-400 uppercase tracking-wider mb-2">
                    A — Assessment / Diagnosis Utama *
                  </label>
                  <input
                    type="text"
                    required
                    disabled={!currentQueue}
                    value={soapData.diagnosis}
                    onChange={(e) => setSoapData({ ...soapData, diagnosis: e.target.value })}
                    placeholder="Contoh: ISPA akut (J06.9) / Pulpitis irreversible"
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-500 disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                    Biaya Jasa Konsultasi (Rp)
                  </label>
                  <input
                    type="number"
                    disabled={!currentQueue}
                    value={soapData.consultationFee}
                    onChange={(e) => setSoapData({ ...soapData, consultationFee: Number(e.target.value) || 0 })}
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-sm text-slate-100 font-mono focus:outline-none focus:border-teal-500 disabled:opacity-50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-teal-400 uppercase tracking-wider mb-2 flex items-center justify-between">
                  <span>P — Plan & Peresepan Obat (Kirim ke Farmasi)</span>
                  <span className="text-[10px] text-slate-500 font-normal">Nama obat, dosis, aturan pakai</span>
                </label>
                <textarea
                  rows={3}
                  disabled={!currentQueue}
                  value={soapData.prescription}
                  onChange={(e) => setSoapData({ ...soapData, prescription: e.target.value })}
                  placeholder="Tuliskan daftar obat yang harus ditebus di instalasi farmasi..."
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-sm font-mono text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-500 resize-none disabled:opacity-50"
                />
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                <span className="text-xs text-slate-400">
                  Status antrean akan otomatis berpindah ke <strong className="text-amber-400">FARMASI</strong>
                </span>

                <button
                  type="submit"
                  disabled={!currentQueue || isSubmitting}
                  className="px-6 py-3.5 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 text-white font-bold rounded-xl text-sm shadow-xl shadow-teal-500/20 transition-all flex items-center gap-2"
                >
                  {isSubmitting ? (
                    <RefreshCw size={16} className="animate-spin" />
                  ) : (
                    <CheckCircle2 size={16} />
                  )}
                  Selesai Konsultasi & Kirim ke Farmasi
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
