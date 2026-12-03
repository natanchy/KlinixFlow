'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  CreditCard,
  FileText,
  Filter,
  LogOut,
  Plus,
  Printer,
  QrCode,
  Receipt,
  RefreshCw,
  Search,
  Stethoscope,
  Tv,
  User,
  UserCheck,
  UserPlus,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { Patient, QueueItem, PolyclinicType, PriorityType, MedicalRecord } from '@/types/database';
import { clinicApi } from '@/lib/supabase';
import { generateQueueNumber, getPolyclinicLabel } from '@/lib/queueEngine';

export default function ReceptionPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [queues, setQueues] = useState<QueueItem[]>([]);
  const [records, setRecords] = useState<MedicalRecord[]>([]);

  // Search & Patient Lookup state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    fullName: '',
    nik: '',
    birthDate: '',
    phone: '',
    address: '',
    gender: 'L' as 'L' | 'P',
    polyclinic: 'UMUM' as PolyclinicType,
    priority: 'REGULER' as PriorityType,
    complaint: '',
  });

  // Modals
  const [ticketModalData, setTicketModalData] = useState<QueueItem | null>(null);
  const [billingModalData, setBillingModalData] = useState<{ queue: QueueItem; record: MedicalRecord } | null>(null);
  const [medicineFeeInput, setMedicineFeeInput] = useState<number>(35000);

  // Filters
  const [polyFilter, setPolyFilter] = useState<'ALL' | PolyclinicType>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'WAITING' | 'IN_CONSULTATION' | 'PHARMACY' | 'COMPLETED'>('ALL');

  // Load & Subscribe
  const reloadData = () => {
    setPatients(clinicApi.getPatients());
    setQueues(clinicApi.getQueues());
    setRecords(clinicApi.getMedicalRecords());
  };

  useEffect(() => {
    reloadData();
    const unsubscribe = clinicApi.subscribe(() => {
      reloadData();
    });
    return () => unsubscribe();
  }, []);

  // Live Patient Search / Lookup
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const res = clinicApi.findPatient(searchQuery);
    setSearchResults(res);
  }, [searchQuery]);

  const handleSelectPatient = (p: Patient) => {
    setSelectedPatient(p);
    setFormData((prev) => ({
      ...prev,
      fullName: p.full_name,
      nik: p.nik,
      birthDate: p.birth_date,
      phone: p.phone,
      address: p.address,
      gender: p.gender || 'L',
    }));
    setSearchQuery('');
    setSearchResults([]);
  };

  const handleClearSelectedPatient = () => {
    setSelectedPatient(null);
    setFormData((prev) => ({
      ...prev,
      fullName: '',
      nik: '',
      birthDate: '',
      phone: '',
      address: '',
      gender: 'L',
    }));
  };

  const handleRegisterPatient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName.trim() || !formData.complaint.trim()) {
      alert('Mohon isi nama pasien dan keluhan utama!');
      return;
    }

    let patientObj = selectedPatient;

    // If new patient, create patient record
    if (!patientObj) {
      const newMRN = `RM-${new Date().getFullYear()}-${String(patients.length + 1).padStart(3, '0')}`;
      patientObj = {
        id: `p_${Date.now()}`,
        medical_record_number: newMRN,
        nik: formData.nik || `${Date.now()}`.slice(0, 16),
        full_name: formData.fullName.trim(),
        birth_date: formData.birthDate || '1995-01-01',
        phone: formData.phone || '0812000000',
        address: formData.address || 'Jakarta',
        gender: formData.gender,
        created_at: new Date().toISOString(),
      };
      clinicApi.savePatient(patientObj);
    }

    // Determine target room based on polyclinic
    let assignedRoom = 'Ruang 1 (Poli Umum)';
    if (formData.polyclinic === 'GIGI') assignedRoom = 'Ruang 2 (Poli Gigi)';
    if (formData.polyclinic === 'IGD' || formData.priority === 'IGD') assignedRoom = 'Ruang 3 (IGD)';

    // Generate Queue Number (A-001, B-001, IGD-001)
    const queueNumber = generateQueueNumber(formData.polyclinic, formData.priority, queues);

    const newQueue: QueueItem = {
      id: `q_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      queue_number: queueNumber,
      patient_id: patientObj.id,
      patient: patientObj,
      polyclinic: formData.polyclinic,
      priority: formData.priority,
      status: 'WAITING',
      assigned_room: assignedRoom,
      complaint: formData.complaint.trim(),
      estimated_wait_time: formData.priority === 'IGD' ? 0 : 15,
      created_at: new Date().toISOString(),
    };

    clinicApi.addQueue(newQueue);

    // Show Printable Thermal Ticket
    setTicketModalData(newQueue);

    // Reset Form
    handleClearSelectedPatient();
    setFormData((prev) => ({
      ...prev,
      complaint: '',
      priority: 'REGULER',
      polyclinic: 'UMUM',
    }));
  };

  const handleOpenBilling = (queue: QueueItem) => {
    const record = records.find((r) => r.queue_id === queue.id);
    if (record) {
      setBillingModalData({ queue, record });
      setMedicineFeeInput(record.medicine_fee || 45000);
    } else {
      alert('Belum ada rekam medis dokter yang tercatat.');
    }
  };

  const handleFinalizeBilling = () => {
    if (!billingModalData) return;
    clinicApi.finalizePayment(billingModalData.record.id, medicineFeeInput);
    alert('Pembayaran berhasil diproses! Status antrean selesai.');
    setBillingModalData(null);
  };

  // Filtered Queues
  const filteredQueues = useMemo(() => {
    return queues.filter((q) => {
      const matchPoly = polyFilter === 'ALL' || q.polyclinic === polyFilter;
      const matchStatus = statusFilter === 'ALL' || q.status === statusFilter;
      return matchPoly && matchStatus;
    });
  }, [queues, polyFilter, statusFilter]);

  return (
    <div className="min-h-[100svh] bg-[#F7FAF9] text-[#023336] flex flex-col">
      {/* Navbar */}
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
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[#8AC39E]/25 text-[#023336] border border-[#8AC39E]/45 ml-1">
              <ClipboardList size={12} className="text-[#3C89AA]" />
              Meja Resepsionis &amp; Pendaftaran
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/display"
              target="_blank"
              className="text-xs font-medium px-3.5 py-1.5 rounded-full bg-[#F7FAF9] hover:bg-[#8AC39E]/25 text-[#023336] border border-[#023336]/15 flex items-center gap-1.5 transition-colors"
            >
              <Tv size={14} className="text-[#3C89AA]" />
              <span className="hidden sm:inline">Buka Display TV</span>
            </Link>
            <Link
              href="/admin"
              className="text-xs font-medium px-3.5 py-1.5 rounded-full bg-[#F7FAF9] hover:bg-[#8AC39E]/25 text-[#023336] border border-[#023336]/15 flex items-center gap-1.5 transition-colors"
            >
              <Activity size={14} className="text-[#3C89AA]" />
              <span className="hidden sm:inline">Analytics</span>
            </Link>
            <Link
              href="/login"
              className="text-xs font-semibold p-2 rounded-full text-[#023336]/65 hover:text-[#023336] hover:bg-[#8AC39E]/25 border border-[#023336]/15 transition-colors"
              title="Keluar"
              aria-label="Keluar dari halaman resepsionis"
            >
              <LogOut size={15} />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex-1 w-full grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Registration Form (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#023336]/10 rounded-2xl p-6 shadow-sm relative">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-[#8AC39E]/15 text-[#3C89AA] border border-teal-500/20">
                  <UserPlus size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#023336]">Pendaftaran Pasien</h2>
                  <p className="text-xs text-[#023336]/65">Triase IGD & Cetak Tiket Antrean</p>
                </div>
              </div>
            </div>

            {/* Patient Lookup Search Bar */}
            <div className="mb-5 relative">
              <label className="block text-xs font-semibold text-[#023336]/65 uppercase tracking-wider mb-2">
                Pencarian Pasien Lama (No. RM / NIK / Nama)
              </label>
              <div className="relative">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#023336]/55" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Ketik nama atau No. RM (mis: RM-2026-001)..."
                  className="w-full pl-10 pr-4 py-2.5 bg-[#F7FAF9] border border-[#023336]/15 rounded-xl text-sm text-[#023336] placeholder-slate-500 focus:outline-none focus:border-[#3C89AA]"
                />
              </div>

              {/* Search Dropdown Results */}
              {searchResults.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-1.5 z-20 bg-[#F7FAF9] border border-[#023336]/15 rounded-2xl shadow-lg max-h-56 overflow-y-auto divide-y divide-[#023336]/10">
                  {searchResults.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleSelectPatient(p)}
                      className="w-full p-3 text-left hover:bg-[#8AC39E]/25 transition-colors flex items-center justify-between"
                    >
                      <div>
                        <p className="text-xs font-bold text-[#023336]">{p.full_name}</p>
                        <p className="text-[11px] text-[#023336]/65">
                          NIK: {p.nik} · Tgl Lahir: {p.birth_date}
                        </p>
                      </div>
                      <span className="text-[10px] font-mono font-bold bg-[#8AC39E]/25 text-[#3C89AA] border border-[#3C89AA]/35 px-2 py-0.5 rounded">
                        {p.medical_record_number}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {/* Active Selected Patient Pill */}
              {selectedPatient && (
                <div className="mt-3 flex items-center justify-between p-3 rounded-xl bg-teal-950/40 border border-teal-500/40 text-xs">
                  <div className="flex items-center gap-2">
                    <UserCheck size={16} className="text-[#3C89AA]" />
                    <div>
                      <span className="font-bold text-teal-200">{selectedPatient.full_name}</span>
                      <span className="text-[#3C89AA]/80 ml-2 font-mono">({selectedPatient.medical_record_number})</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleClearSelectedPatient}
                    className="text-[#023336]/65 hover:text-[#023336] p-1 rounded"
                    title="Hapus seleksi / Pasien baru"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}
            </div>

            {/* Registration Form */}
            <form onSubmit={handleRegisterPatient} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#023336]/65 uppercase tracking-wider mb-1.5">
                  Nama Lengkap Pasien *
                </label>
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="Contoh: Budi Santoso"
                  className="w-full px-3.5 py-2.5 bg-[#F7FAF9] border border-[#023336]/15 rounded-xl text-sm text-[#023336] placeholder-slate-500 focus:outline-none focus:border-[#3C89AA]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#023336]/65 uppercase tracking-wider mb-1.5">
                    NIK KTP
                  </label>
                  <input
                    type="text"
                    value={formData.nik}
                    onChange={(e) => setFormData({ ...formData, nik: e.target.value })}
                    placeholder="16 digit NIK"
                    className="w-full px-3.5 py-2.5 bg-[#F7FAF9] border border-[#023336]/15 rounded-xl text-sm text-[#023336] placeholder-slate-500 focus:outline-none focus:border-[#3C89AA]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#023336]/65 uppercase tracking-wider mb-1.5">
                    No. Handphone
                  </label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="08123xxxxxxx"
                    className="w-full px-3.5 py-2.5 bg-[#F7FAF9] border border-[#023336]/15 rounded-xl text-sm text-[#023336] placeholder-slate-500 focus:outline-none focus:border-[#3C89AA]"
                  />
                </div>
              </div>

              {/* Triage Priority Selector */}
              <div>
                <label className="block text-xs font-semibold text-[#023336]/65 uppercase tracking-wider mb-2">
                  Tingkat Prioritas (Triase)
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, priority: 'REGULER' })}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      formData.priority === 'REGULER'
                        ? 'bg-[#8AC39E]/25 border-[#3C89AA] text-[#023336] font-bold'
                        : 'bg-[#F7FAF9] border-[#023336]/15 text-[#023336]/65'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="w-2 h-2 rounded-full bg-[#3C89AA]" />
                      Pasien Reguler
                    </div>
                    <p className="text-[10px] text-[#023336]/55 mt-1">Antrean urut standar (FIFO)</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, priority: 'IGD', polyclinic: 'IGD' })}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      formData.priority === 'IGD'
                        ? 'bg-red-50 border-red-500 text-red-700 font-bold'
                        : 'bg-[#F7FAF9] border-[#023336]/15 text-[#023336]/65'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs">
                      <Zap size={14} className={formData.priority === 'IGD' ? 'text-red-600 fill-red-600' : 'text-red-500'} />
                      IGD / Darurat
                    </div>
                    <p className="text-[10px] text-[#023336]/70 mt-1">Langsung di depan antrean (Head)</p>
                  </button>
                </div>
              </div>

              {/* Polyclinic Destination */}
              <div>
                <label className="block text-xs font-semibold text-[#023336]/65 uppercase tracking-wider mb-2">
                  Tujuan Poliklinik
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'UMUM', label: 'Poli Umum', icon: Stethoscope },
                    { id: 'GIGI', label: 'Poli Gigi', icon: Stethoscope },
                    { id: 'IGD', label: 'IGD Darurat', icon: Zap },
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      disabled={formData.priority === 'IGD' && p.id !== 'IGD'}
                      onClick={() => setFormData({ ...formData, polyclinic: p.id as PolyclinicType })}
                      className={`p-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition-all ${
                        formData.polyclinic === p.id
                          ? p.id === 'IGD'
                            ? 'bg-red-50 border-red-500 text-red-700'
                            : 'bg-[#8AC39E]/25 border-[#3C89AA] text-[#023336]'
                          : 'bg-[#F7FAF9] border-[#023336]/15 text-[#023336]/65 hover:border-[#3C89AA]/50'
                      }`}
                    >
                      <p.icon size={16} />
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Complaint */}
              <div>
                <label className="block text-xs font-semibold text-[#023336]/65 uppercase tracking-wider mb-1.5">
                  Keluhan Pasien *
                </label>
                <textarea
                  required
                  rows={2}
                  value={formData.complaint}
                  onChange={(e) => setFormData({ ...formData, complaint: e.target.value })}
                  placeholder="Keluhan utama yang dirasakan pasien..."
                  className="w-full px-3.5 py-2.5 bg-[#F7FAF9] border border-[#023336]/15 rounded-xl text-sm text-[#023336] placeholder-slate-500 focus:outline-none focus:border-[#3C89AA] resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-[#023336] font-bold rounded-xl transition-all shadow-lg shadow-teal-500/20 text-sm flex items-center justify-center gap-2"
              >
                <Plus size={16} />
                Daftarkan & Cetak Tiket Thermal
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Queue Monitoring & Cashier Table (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-[#023336]/10 rounded-2xl p-6 shadow-sm">
            {/* Header with Filters */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-lg font-bold text-[#023336] flex items-center gap-2">
                  <Users size={18} className="text-[#3C89AA]" />
                  Antrean Pasien Hari Ini
                </h2>
                <p className="text-xs text-[#023336]/65">
                  Total: {queues.length} terdaftar ({queues.filter((q) => q.status === 'WAITING').length} menunggu)
                </p>
              </div>

              {/* Filters */}
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={polyFilter}
                  onChange={(e) => setPolyFilter(e.target.value as any)}
                  className="px-3 py-1.5 bg-[#F7FAF9] border border-[#023336]/15 rounded-xl text-xs text-[#253020] focus:outline-none focus:border-[#3C89AA]"
                >
                  <option value="ALL">Semua Poli</option>
                  <option value="UMUM">Poli Umum</option>
                  <option value="GIGI">Poli Gigi</option>
                  <option value="IGD">IGD Darurat</option>
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="px-3 py-1.5 bg-[#F7FAF9] border border-[#023336]/15 rounded-xl text-xs text-[#253020] focus:outline-none focus:border-[#3C89AA]"
                >
                  <option value="ALL">Semua Status</option>
                  <option value="WAITING">Menunggu</option>
                  <option value="IN_CONSULTATION">Konsultasi</option>
                  <option value="PHARMACY">Kasir / Farmasi</option>
                  <option value="COMPLETED">Selesai</option>
                </select>
              </div>
            </div>

            {/* Queue Cards List */}
            {filteredQueues.length === 0 ? (
              <div className="py-16 text-center text-[#023336]/55 flex flex-col items-center">
                <Users size={40} className="mb-2 opacity-30" />
                <p className="text-sm font-semibold">Belum ada antrean untuk filter ini</p>
                <p className="text-xs text-slate-600 mt-1">Daftarkan pasien melalui formulir di samping</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[580px] overflow-y-auto scrollbar-thin pr-1">
                {filteredQueues.map((item, idx) => {
                  const isIGD = item.priority === 'IGD';
                  const isPharmacy = item.status === 'PHARMACY';
                  const isConsultation = item.status === 'IN_CONSULTATION';
                  const isCompleted = item.status === 'COMPLETED';

                  return (
                    <div
                      key={item.id}
                      className={`p-4 rounded-2xl border transition-all flex items-start justify-between gap-4 ${
                        isIGD
                          ? 'bg-red-950/20 border-red-500/50 shadow-md shadow-red-500/5'
                          : isPharmacy
                          ? 'bg-amber-950/20 border-amber-500/50 shadow-md shadow-amber-500/5'
                          : 'bg-[#F7FAF9] border-[#023336]/10 hover:border-[#023336]/15'
                      }`}
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        {/* Queue Number Tag */}
                        <div
                          className={`w-14 h-14 rounded-2xl flex flex-col items-center justify-center shrink-0 font-mono font-bold ${
                            isIGD
                              ? 'bg-red-500/20 text-[#023336] border border-red-500/40'
                              : 'bg-[#8AC39E]/20 text-[#3C89AA] border border-[#3C89AA]/35'
                          }`}
                        >
                          <span className="text-xs uppercase leading-none">{item.queue_number.split('-')[0]}</span>
                          <span className="text-base font-extrabold leading-tight">
                            {item.queue_number.split('-')[1] || item.queue_number}
                          </span>
                        </div>

                        {/* Patient & Clinic Details */}
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-sm font-bold text-[#023336] truncate">
                              {item.patient?.full_name || 'Pasien Umum'}
                            </p>
                            {isIGD && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-red-500/20 text-[#023336] border border-red-500/30 px-2 py-0.5 rounded-full animate-pulse">
                                <Zap size={10} className="fill-red-400" />
                                IGD DARURAT
                              </span>
                            )}
                            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#F7FAF9] text-[#023336]/80 border border-[#023336]/15">
                              {item.patient?.medical_record_number || 'RM-BARU'}
                            </span>
                          </div>

                          <p className="text-xs text-[#023336]/65 mt-1 truncate max-w-sm">
                            {item.complaint}
                          </p>

                          <div className="flex items-center gap-3 mt-2 text-[11px] text-[#023336]/55">
                            <span>Tujuan: <strong className="text-[#023336]/80">{item.assigned_room}</strong></span>
                            <span>•</span>
                            <span>{new Date(item.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                        </div>
                      </div>

                      {/* Right Action & Status Badge */}
                      <div className="flex flex-col items-end gap-2 shrink-0">
                        {isCompleted && (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-[#023336] border border-emerald-500/30">
                            SELESAI
                          </span>
                        )}
                        {isConsultation && (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-sky-500/20 text-[#3C89AA] border border-sky-500/30 animate-pulse">
                            KONSULTASI
                          </span>
                        )}
                        {isPharmacy && (
                          <button
                            type="button"
                            onClick={() => handleOpenBilling(item)}
                            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-[#023336] shadow-lg shadow-amber-500/20 flex items-center gap-1.5 transition-all"
                          >
                            <CreditCard size={14} />
                            Bayar & Serahkan Obat
                          </button>
                        )}
                        {item.status === 'WAITING' && (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#F7FAF9] text-[#023336]/65 border border-[#023336]/15">
                            MENUNGGU
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => setTicketModalData(item)}
                          className="text-[11px] font-semibold text-[#023336]/65 hover:text-[#3C89AA] flex items-center gap-1 mt-1 transition-colors"
                        >
                          <Printer size={12} />
                          Cetak Tiket
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* ─── MODAL 1: THERMAL QUEUE TICKET (80mm RECEIPT PREVIEW) ─────────────── */}
      {ticketModalData && (
        <div className="fixed inset-0 z-50 bg-white backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-[#023336]/10 rounded-3xl p-6 max-w-sm w-full shadow-lg relative">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#3C89AA] flex items-center gap-1.5">
                <Receipt size={16} />
                Preview Tiket Antrean (80mm)
              </span>
              <button
                onClick={() => setTicketModalData(null)}
                className="text-[#023336]/65 hover:text-[#023336] p-1 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            {/* Printable Ticket Area */}
            <div
              id="printable-ticket"
              className="bg-white text-slate-900 rounded-2xl p-6 font-mono text-center border shadow-inner"
            >
              <h3 className="font-extrabold text-lg tracking-tight uppercase">KLINIK KLINIXFLOW</h3>
              <p className="text-[10px] text-slate-600">Jl. Kesehatan No. 10 Jakarta Pusat · Telp (021) 555-8900</p>
              <div className="border-b border-dashed border-slate-400 my-3" />

              <p className="text-xs font-semibold text-slate-700 uppercase">
                {getPolyclinicLabel(ticketModalData.polyclinic)}
              </p>
              <p className="text-4xl font-black tracking-tight my-2 text-slate-950">
                {ticketModalData.queue_number}
              </p>
              {ticketModalData.priority === 'IGD' && (
                <span className="inline-block px-2.5 py-0.5 rounded bg-red-100 text-red-800 text-[10px] font-extrabold uppercase mb-2">
                  TRIAGE: GAWAT DARURAT (IGD)
                </span>
              )}

              <div className="text-[11px] text-slate-700 space-y-1 text-left my-3 pt-2 border-t border-dashed border-slate-300">
                <div className="flex justify-between">
                  <span>Pasien:</span>
                  <span className="font-bold truncate max-w-[140px]">{ticketModalData.patient?.full_name}</span>
                </div>
                <div className="flex justify-between">
                  <span>No. RM:</span>
                  <span className="font-bold">{ticketModalData.patient?.medical_record_number}</span>
                </div>
                <div className="flex justify-between">
                  <span>Ruang:</span>
                  <span className="font-bold">{ticketModalData.assigned_room}</span>
                </div>
                <div className="flex justify-between">
                  <span>Waktu:</span>
                  <span>{new Date(ticketModalData.created_at).toLocaleTimeString('id-ID')}</span>
                </div>
              </div>

              <div className="border-b border-dashed border-slate-400 my-3" />
              <div className="flex items-center justify-center my-2 text-slate-700">
                <QrCode size={48} className="opacity-80" />
              </div>
              <p className="text-[10px] text-[#023336]/55">Silakan menunggu nomor Anda dipanggil pada monitor display.</p>
            </div>

            {/* Print Buttons */}
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 py-3 bg-[#023336] hover:bg-[#3C89AA] text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <Printer size={16} />
                Cetak Tiket
              </button>
              <button
                type="button"
                onClick={() => setTicketModalData(null)}
                className="px-4 py-3 bg-[#F7FAF9] hover:bg-[#8AC39E]/25 text-[#023336]/80 font-semibold rounded-xl text-sm"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── MODAL 2: CASHIER & PHARMACY BILLING HANDOFF ────────────────────── */}
      {billingModalData && (
        <div className="fixed inset-0 z-50 bg-white backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-[#023336]/10 rounded-3xl p-6 max-w-lg w-full shadow-lg relative">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#023336]/10">
              <div className="flex items-center gap-2 text-[#3C89AA]">
                <Receipt size={20} />
                <h3 className="font-bold text-base text-[#023336]">Kasir & Penyerahan Resep Obat</h3>
              </div>
              <button onClick={() => setBillingModalData(null)} className="text-[#023336]/65 hover:text-[#023336]">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {/* Patient info */}
              <div className="p-3.5 rounded-2xl bg-[#F7FAF9] border border-[#023336]/15 flex justify-between items-center">
                <div>
                  <p className="font-bold text-sm text-[#023336]">{billingModalData.queue.patient?.full_name}</p>
                  <p className="text-[#023336]/65 text-[11px]">
                    No. RM: {billingModalData.queue.patient?.medical_record_number} · Antrean: {billingModalData.queue.queue_number}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/20 text-[#3C89AA] border border-amber-500/30">
                  SIAP SERAH OBAT
                </span>
              </div>

              {/* Doctor Medical Notes Preview */}
              <div className="p-3.5 rounded-2xl bg-[#F7FAF9] border border-[#023336]/15 space-y-2">
                <p className="font-bold text-[#023336]/80">Catatan Dokter ({billingModalData.record.doctor_name}):</p>
                <p className="text-[#023336]/65">
                  <strong className="text-[#253020]">Diagnosis:</strong> {billingModalData.record.diagnosis}
                </p>
                <div className="bg-white p-2.5 rounded-xl border border-[#023336]/10">
                  <p className="text-[11px] font-semibold text-[#3C89AA] mb-1">Rincian Resep Obat:</p>
                  <p className="text-[#023336]/80 font-mono text-[11px] whitespace-pre-line">
                    {billingModalData.record.prescription || 'Resep standar klinik'}
                  </p>
                </div>
              </div>

              {/* Price Calculation */}
              <div className="space-y-2 pt-2 border-t border-[#023336]/10">
                <div className="flex justify-between text-[#023336]/65">
                  <span>Biaya Konsultasi Dokter:</span>
                  <span className="font-mono text-[#253020]">
                    Rp {Number(billingModalData.record.fee || 50000).toLocaleString('id-ID')}
                  </span>
                </div>
                <div className="flex justify-between items-center text-[#023336]/65">
                  <span>Biaya Obat Farmasi:</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[#023336]/55">Rp</span>
                    <input
                      type="number"
                      value={medicineFeeInput}
                      onChange={(e) => setMedicineFeeInput(Number(e.target.value) || 0)}
                      className="w-28 px-2 py-1 bg-[#F7FAF9] border border-[#023336]/15 rounded-lg text-right font-mono text-[#023336] text-xs focus:outline-none focus:border-[#3C89AA]"
                    />
                  </div>
                </div>
                <div className="flex justify-between text-base font-bold text-[#023336] pt-2 border-t border-[#023336]/15">
                  <span>Total Tagihan:</span>
                  <span className="text-[#3C89AA] font-mono">
                    Rp {(Number(billingModalData.record.fee || 50000) + Number(medicineFeeInput)).toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-3 flex gap-3">
                <button
                  type="button"
                  onClick={handleFinalizeBilling}
                  className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-[#023336] font-bold rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
                >
                  <CheckCircle2 size={16} />
                  Selesaikan Pembayaran & Cetak Struk
                </button>
                <button
                  type="button"
                  onClick={() => setBillingModalData(null)}
                  className="px-4 py-3 bg-[#F7FAF9] hover:bg-[#8AC39E]/25 text-[#023336]/80 font-semibold rounded-xl text-sm"
                >
                  Batal
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
