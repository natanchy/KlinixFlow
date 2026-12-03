'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Activity,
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
    <div className="min-h-[100svh] bg-[#F7FAF9] text-[#023336] flex flex-col">
      {notification && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-lg shadow-lg border bg-white border-[#3C89AA]/40 text-[#023336] text-sm font-medium">
          <CheckCircle2 size={16} className="text-[#3C89AA] shrink-0" />
          {notification}
        </div>
      )}

      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#023336]/10 h-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#8AC39E] flex items-center justify-center">
                <Activity size={20} className="text-[#023336]" strokeWidth={2.5} />
              </div>
              <span className="font-bold text-lg text-[#023336] tracking-tight">
                KlinixFlow
              </span>
            </Link>

            <div className="hidden sm:flex items-center gap-2 ml-2 px-3 py-1 rounded-full bg-[#8AC39E]/25 text-xs border border-[#8AC39E]/45">
              <span className="w-2 h-2 rounded-full bg-[#3C89AA]" />
              <span className="font-bold text-[#023336]">{room?.room_number}</span>
              <span className="text-[#023336]/70">· {room?.doctor_name}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/reception"
              className="text-xs font-medium px-3.5 py-1.5 rounded-full bg-[#F7FAF9] hover:bg-[#8AC39E]/25 text-[#023336] border border-[#023336]/15 transition-colors"
            >
              Meja Resepsionis
            </Link>
            <Link
              href="/display"
              target="_blank"
              className="text-xs font-medium px-3.5 py-1.5 rounded-full bg-[#F7FAF9] hover:bg-[#8AC39E]/25 text-[#023336] border border-[#023336]/15 flex items-center gap-1.5 transition-colors"
            >
              <Tv size={14} className="text-[#3C89AA]" />
              <span className="hidden sm:inline">Monitor TV</span>
            </Link>
            <Link
              href="/login"
              className="p-2 rounded-full text-[#023336]/65 hover:text-[#023336] hover:bg-[#8AC39E]/25 border border-[#023336]/15 transition-colors"
              title="Keluar"
              aria-label="Keluar dari ruang dokter"
            >
              <LogOut size={15} />
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex-1 w-full grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-[#023336]/10 rounded-3xl p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#3C89AA] px-2.5 py-0.5 rounded-full bg-[#8AC39E]/15 border border-[#8AC39E]/45">
                {room?.polyclinic ? getPolyclinicLabel(room.polyclinic) : 'Poliklinik'}
              </span>
              <span className="text-xs font-semibold text-[#023336]/65">
                Menunggu: <strong className="text-[#023336]">{waitingForThisClinic.length}</strong>
              </span>
            </div>

            <h2 className="text-xl font-black text-[#023336]">{room?.room_number}</h2>
            <p className="text-xs text-[#023336]/65 mt-0.5">{room?.doctor_name}</p>
            <p className="text-[11px] text-[#3C89AA] font-mono mt-0.5">{room?.specialty}</p>

            <div className="mt-6 space-y-2.5">
              <button
                type="button"
                onClick={handleCallNext}
                disabled={waitingForThisClinic.length === 0}
                className="w-full py-4 bg-[#023336] hover:bg-[#3C89AA] disabled:bg-[#023336]/10 disabled:text-[#023336]/45 text-white font-bold rounded-2xl transition-colors flex items-center justify-center gap-2 text-sm"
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
                  className="w-full py-2.5 bg-[#F7FAF9] hover:bg-[#8AC39E]/25 text-[#3C89AA] font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 border border-[#023336]/15 transition-colors"
                >
                  <Volume2 size={15} />
                  Panggil Ulang Suara Panggilan (TTS)
                </button>
              )}
            </div>
          </div>

          <div className="bg-white border border-[#023336]/10 rounded-3xl p-6 shadow-xl">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#023336]/65 mb-4 flex items-center gap-2">
              <User size={15} className="text-[#3C89AA]" />
              Pasien Sedang Diperiksa
            </h3>

            {currentQueue ? (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-[#F7FAF9] border border-[#023336]/15">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl font-black font-mono text-[#023336]">
                      {currentQueue.queue_number}
                    </span>
                    {currentQueue.priority === 'IGD' && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-600 text-white tracking-wide">
                        IGD DARURAT
                      </span>
                    )}
                  </div>
                  <p className="text-base font-extrabold text-[#023336]">{currentQueue.patient?.full_name}</p>
                  <p className="text-xs text-[#023336]/65 font-mono mt-0.5">
                    No. RM: {currentQueue.patient?.medical_record_number}
                  </p>
                  <p className="text-xs text-[#023336]/65 mt-0.5">
                    NIK: {currentQueue.patient?.nik} · Tgl Lahir: {currentQueue.patient?.birth_date}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F7FAF9] border border-[#023336]/15 text-xs">
                  <p className="font-bold text-[#023336]/80 mb-1">Keluhan Awal di Resepsionis:</p>
                  <p className="text-[#023336]/65 leading-relaxed">{currentQueue.complaint}</p>
                </div>

                {currentQueue.patient?.allergies && currentQueue.patient.allergies !== 'Tidak ada' && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                    <AlertTriangle size={15} className="shrink-0 text-red-600" />
                    <span>Alergi: <strong>{currentQueue.patient.allergies}</strong></span>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-12 text-center text-[#023336]/55">
                <HeartPulse size={36} className="mx-auto mb-2 opacity-30" />
                <p className="text-sm font-semibold">Ruangan Sedang Kosong</p>
                <p className="text-xs text-[#023336]/55 mt-1">
                  Klik tombol di atas untuk memanggil pasien terdepan.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-8">
          <div className="bg-white border border-[#023336]/10 rounded-3xl p-6 sm:p-8 shadow-xl">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#023336]/10">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-xl bg-[#8AC39E]/15 text-[#3C89AA] border border-[#8AC39E]/45">
                  <FileText size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#023336]">Rekam Medis Elektronik (SOAP)</h2>
                  <p className="text-xs text-[#023336]/65">Catatan Pemeriksaan, Diagnosis & Resep Obat</p>
                </div>
              </div>
              {currentQueue && (
                <span className="text-xs font-mono font-bold bg-[#8AC39E]/25 text-[#3C89AA] border border-[#3C89AA]/35 px-3 py-1 rounded-xl">
                  {currentQueue.queue_number}
                </span>
              )}
            </div>

            <form onSubmit={handleFinishConsultation} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-[#3C89AA] uppercase tracking-wider mb-2">
                  S — Subjective (Anamnesis & Keluhan Pasien)
                </label>
                <textarea
                  rows={2}
                  disabled={!currentQueue}
                  value={soapData.subjective}
                  onChange={(e) => setSoapData({ ...soapData, subjective: e.target.value })}
                  placeholder="Keluhan pasien, riwayat penyakit sekarang, onset, intensitas..."
                  className="w-full px-4 py-3 bg-[#F7FAF9] border border-[#023336]/15 rounded-xl text-sm text-[#023336] placeholder-[#023336]/40 focus:outline-none focus:border-[#3C89AA] resize-none disabled:opacity-50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3C89AA] uppercase tracking-wider mb-2">
                  O — Objective (Pemeriksaan Fisik & Tanda Vital)
                </label>
                <textarea
                  rows={2}
                  disabled={!currentQueue}
                  value={soapData.objective}
                  onChange={(e) => setSoapData({ ...soapData, objective: e.target.value })}
                  placeholder="Tanda vital: Tekanan darah, Suhu tubuh, Nadi, Pernapasan, Pemeriksaan fisik..."
                  className="w-full px-4 py-3 bg-[#F7FAF9] border border-[#023336]/15 rounded-xl text-sm text-[#023336] placeholder-[#023336]/40 focus:outline-none focus:border-[#3C89AA] resize-none disabled:opacity-50"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#3C89AA] uppercase tracking-wider mb-2">
                    A — Assessment / Diagnosis Utama *
                  </label>
                  <input
                    type="text"
                    required
                    disabled={!currentQueue}
                    value={soapData.diagnosis}
                    onChange={(e) => setSoapData({ ...soapData, diagnosis: e.target.value })}
                    placeholder="Contoh: ISPA akut (J06.9) / Pulpitis irreversible"
                    className="w-full px-4 py-3 bg-[#F7FAF9] border border-[#023336]/15 rounded-xl text-sm text-[#023336] placeholder-[#023336]/40 focus:outline-none focus:border-[#3C89AA] disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#023336]/65 uppercase tracking-wider mb-2">
                    Biaya Jasa Konsultasi (Rp)
                  </label>
                  <input
                    type="number"
                    disabled={!currentQueue}
                    value={soapData.consultationFee}
                    onChange={(e) => setSoapData({ ...soapData, consultationFee: Number(e.target.value) || 0 })}
                    className="w-full px-4 py-3 bg-[#F7FAF9] border border-[#023336]/15 rounded-xl text-sm text-[#023336] font-mono focus:outline-none focus:border-[#3C89AA] disabled:opacity-50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3C89AA] uppercase tracking-wider mb-2 flex items-center justify-between">
                  <span>P — Plan & Peresepan Obat (Kirim ke Farmasi)</span>
                  <span className="text-[10px] text-[#023336]/55 font-normal">Nama obat, dosis, aturan pakai</span>
                </label>
                <textarea
                  rows={3}
                  disabled={!currentQueue}
                  value={soapData.prescription}
                  onChange={(e) => setSoapData({ ...soapData, prescription: e.target.value })}
                  placeholder="Tuliskan daftar obat yang harus ditebus di instalasi farmasi..."
                  className="w-full px-4 py-3 bg-[#F7FAF9] border border-[#023336]/15 rounded-xl text-sm font-mono text-[#023336] placeholder-[#023336]/40 focus:outline-none focus:border-[#3C89AA] resize-none disabled:opacity-50"
                />
              </div>

              <div className="pt-4 border-t border-[#023336]/10 flex items-center justify-between">
                <span className="text-xs text-[#023336]/65">
                  Status antrean akan otomatis berpindah ke <strong className="text-[#3C89AA]">FARMASI</strong>
                </span>

                <button
                  type="submit"
                  disabled={!currentQueue || isSubmitting}
                  className="px-6 py-3.5 bg-[#023336] hover:bg-[#3C89AA] disabled:bg-[#023336]/10 disabled:text-[#023336]/45 text-white font-bold rounded-xl text-sm transition-colors flex items-center gap-2"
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
