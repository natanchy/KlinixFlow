import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Patient, QueueItem, MedicalRecord, DoctorRoom, ClinicStats } from '@/types/database';
import { INITIAL_ROOMS, insertWithPriority, speakQueueCall } from './queueEngine';

// ─── SUPABASE CLIENT CONFIGURATION ───────────────────────────────────────────
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl && 
  supabaseAnonKey && 
  !supabaseUrl.includes('placeholder') &&
  supabaseUrl.startsWith('https://')
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// ─── LOCAL / FALLBACK REALTIME STATE ENGINE ──────────────────────────────────
// Ensures the entire system works instantly across tabs even if Supabase keys aren't set up yet!

const LS_PATIENTS = 'klinixflow_patients_v2';
const LS_QUEUES   = 'klinixflow_queues_v2';
const LS_RECORDS  = 'klinixflow_records_v2';
const LS_ROOMS    = 'klinixflow_rooms_v2';

const INITIAL_PATIENTS: Patient[] = [
  {
    id: 'p-1',
    medical_record_number: 'RM-2026-001',
    nik: '3201012304950001',
    full_name: 'Budi Santoso',
    birth_date: '1995-04-23',
    phone: '081234567890',
    address: 'Jl. Merdeka No. 45, Jakarta Pusat',
    gender: 'L',
    blood_type: 'O',
    allergies: 'Penisilin',
    created_at: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 'p-2',
    medical_record_number: 'RM-2026-002',
    nik: '3201021208920002',
    full_name: 'Siti Rahmawati',
    birth_date: '1992-08-12',
    phone: '081398765432',
    address: 'Jl. Cempaka Putih No. 12, Jakarta',
    gender: 'P',
    blood_type: 'A',
    allergies: 'Tidak ada',
    created_at: new Date(Date.now() - 7200000).toISOString(),
  },
  {
    id: 'p-3',
    medical_record_number: 'RM-2026-003',
    nik: '3201030501880003',
    full_name: 'Ahmad Hidayat',
    birth_date: '1988-01-05',
    phone: '085712349876',
    address: 'Jl. Sudirman Kav. 9, Jakarta Selatan',
    gender: 'L',
    blood_type: 'B',
    allergies: 'Aspirin',
    created_at: new Date(Date.now() - 10800000).toISOString(),
  },
  {
    id: 'p-4',
    medical_record_number: 'RM-2026-004',
    nik: '3201041911010004',
    full_name: 'Dewi Lestari',
    birth_date: '2001-11-19',
    phone: '082155667788',
    address: 'Jl. Fatmawati No. 88, Jakarta Selatan',
    gender: 'P',
    blood_type: 'AB',
    allergies: 'Tidak ada',
    created_at: new Date(Date.now() - 14400000).toISOString(),
  },
];

const INITIAL_QUEUES: QueueItem[] = [
  {
    id: 'q-1',
    queue_number: 'IGD-001',
    patient_id: 'p-3',
    patient: INITIAL_PATIENTS[2],
    polyclinic: 'IGD',
    priority: 'IGD',
    status: 'WAITING',
    assigned_room: 'Ruang 3',
    complaint: 'Nyeri dada mendadak & sesak napas akut',
    estimated_wait_time: 0,
    created_at: new Date(Date.now() - 900000).toISOString(),
  },
  {
    id: 'q-2',
    queue_number: 'A-001',
    patient_id: 'p-1',
    patient: INITIAL_PATIENTS[0],
    polyclinic: 'UMUM',
    priority: 'REGULER',
    status: 'WAITING',
    assigned_room: 'Ruang 1',
    complaint: 'Demam tinggi 3 hari, pusing, batuk kering',
    estimated_wait_time: 15,
    created_at: new Date(Date.now() - 1800000).toISOString(),
  },
  {
    id: 'q-3',
    queue_number: 'B-001',
    patient_id: 'p-2',
    patient: INITIAL_PATIENTS[1],
    polyclinic: 'GIGI',
    priority: 'REGULER',
    status: 'WAITING',
    assigned_room: 'Ruang 2',
    complaint: 'Sakit gigi geraham berdenyut, gusi bengkak',
    estimated_wait_time: 25,
    created_at: new Date(Date.now() - 1500000).toISOString(),
  },
];

function getStored<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
}

function setStored<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn('Storage write failed', err);
  }
}

// Cross-tab broadcast channel
const syncChannel = typeof window !== 'undefined' && 'BroadcastChannel' in window
  ? new BroadcastChannel('klinixflow_supabase_sync')
  : null;

type Listener = () => void;
const listeners = new Set<Listener>();

function notifyListeners() {
  listeners.forEach((l) => l());
}

if (syncChannel) {
  syncChannel.onmessage = () => {
    notifyListeners();
  };
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', () => {
    notifyListeners();
  });
}

// ─── REPOSITORY API ──────────────────────────────────────────────────────────

export const clinicApi = {
  // Subscribe to changes (Realtime Supabase or Local Broadcast)
  subscribe(callback: Listener): () => void {
    listeners.add(callback);

    let supabaseChannel: any = null;
    if (isSupabaseConfigured && supabase) {
      supabaseChannel = supabase
        .channel('klinixflow-realtime')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'queues' }, () => {
          callback();
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'medical_records' }, () => {
          callback();
        })
        .subscribe();
    }

    return () => {
      listeners.delete(callback);
      if (supabaseChannel && supabase) {
        supabase.removeChannel(supabaseChannel);
      }
    };
  },

  // Patients
  getPatients(): Patient[] {
    return getStored<Patient[]>(LS_PATIENTS, INITIAL_PATIENTS);
  },

  findPatient(search: string): Patient[] {
    const patients = this.getPatients();
    if (!search.trim()) return [];
    const q = search.toLowerCase();
    return patients.filter(
      (p) =>
        p.medical_record_number.toLowerCase().includes(q) ||
        p.full_name.toLowerCase().includes(q) ||
        p.nik.includes(q)
    );
  },

  savePatient(patient: Patient): Patient {
    const patients = this.getPatients();
    const existingIndex = patients.findIndex((p) => p.id === patient.id || p.medical_record_number === patient.medical_record_number);
    let updated: Patient[];
    if (existingIndex >= 0) {
      updated = patients.map((p, i) => (i === existingIndex ? patient : p));
    } else {
      updated = [patient, ...patients];
    }
    setStored(LS_PATIENTS, updated);
    if (syncChannel) syncChannel.postMessage({ type: 'PATIENTS_UPDATED' });
    notifyListeners();
    return patient;
  },

  // Queues
  getQueues(): QueueItem[] {
    return getStored<QueueItem[]>(LS_QUEUES, INITIAL_QUEUES);
  },

  addQueue(item: QueueItem): QueueItem {
    const queues = this.getQueues();
    // Maintain strict priority insertion
    const updated = insertWithPriority(queues, item);
    setStored(LS_QUEUES, updated);
    if (syncChannel) syncChannel.postMessage({ type: 'QUEUE_ADDED', item });
    notifyListeners();
    return item;
  },

  updateQueueStatus(id: string, status: QueueItem['status'], assignedRoom?: string): QueueItem | null {
    const queues = this.getQueues();
    let updatedItem: QueueItem | null = null;
    const updated = queues.map((q) => {
      if (q.id === id) {
        updatedItem = {
          ...q,
          status,
          assigned_room: assignedRoom || q.assigned_room,
          called_at: status === 'IN_CONSULTATION' ? new Date().toISOString() : q.called_at,
          completed_at: status === 'COMPLETED' ? new Date().toISOString() : q.completed_at,
        };
        return updatedItem;
      }
      return q;
    });
    setStored(LS_QUEUES, updated);
    if (syncChannel) syncChannel.postMessage({ type: 'QUEUE_UPDATED', id, status });
    notifyListeners();
    return updatedItem;
  },

  callNextQueue(roomId: string, doctorName: string, polyclinic: QueueItem['polyclinic']): QueueItem | null {
    const queues = this.getQueues();
    // Find next waiting patient for this polyclinic (or any IGD patient if doctor is emergency)
    const nextIndex = queues.findIndex(
      (q) => q.status === 'WAITING' && (q.polyclinic === polyclinic || (polyclinic === 'IGD' && q.priority === 'IGD'))
    );

    if (nextIndex === -1) return null;

    const targetQueue = queues[nextIndex];
    const room = this.getRooms().find((r) => r.id === roomId);
    const roomLabel = room ? room.room_number : `Ruang ${roomId}`;

    // Update queue status
    const updatedQueue: QueueItem = {
      ...targetQueue,
      status: 'IN_CONSULTATION',
      assigned_room: roomLabel,
      called_at: new Date().toISOString(),
    };

    const newQueues = [...queues];
    newQueues[nextIndex] = updatedQueue;
    setStored(LS_QUEUES, newQueues);

    // Update room
    this.updateRoomState(roomId, updatedQueue, 'BUSY');

    // Announce voice call
    if (targetQueue.patient) {
      speakQueueCall(updatedQueue.queue_number, targetQueue.patient.full_name, roomLabel, targetQueue.polyclinic);
    }

    if (syncChannel) syncChannel.postMessage({ type: 'QUEUE_CALLED', queue: updatedQueue, roomId });
    notifyListeners();
    return updatedQueue;
  },

  // Rooms
  getRooms(): DoctorRoom[] {
    return getStored<DoctorRoom[]>(LS_ROOMS, INITIAL_ROOMS);
  },

  updateRoomState(roomId: string, currentQueue: QueueItem | null, status: DoctorRoom['status']) {
    const rooms = this.getRooms();
    const updated = rooms.map((r) => (r.id === roomId ? { ...r, current_queue: currentQueue, status } : r));
    setStored(LS_ROOMS, updated);
    if (syncChannel) syncChannel.postMessage({ type: 'ROOMS_UPDATED' });
    notifyListeners();
  },

  // Medical Records
  getMedicalRecords(): MedicalRecord[] {
    return getStored<MedicalRecord[]>(LS_RECORDS, []);
  },

  createMedicalRecord(record: Omit<MedicalRecord, 'id' | 'created_at'>): MedicalRecord {
    const records = this.getMedicalRecords();
    const newRecord: MedicalRecord = {
      ...record,
      id: `mr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      created_at: new Date().toISOString(),
    };
    const updated = [newRecord, ...records];
    setStored(LS_RECORDS, updated);

    // Move associated queue to PHARMACY
    if (record.queue_id) {
      this.updateQueueStatus(record.queue_id, 'PHARMACY');
    }

    if (syncChannel) syncChannel.postMessage({ type: 'RECORD_CREATED', record: newRecord });
    notifyListeners();
    return newRecord;
  },

  finalizePayment(recordId: string, medicineFee: number = 0): MedicalRecord | null {
    const records = this.getMedicalRecords();
    let updatedRecord: MedicalRecord | null = null;
    const updated = records.map((r) => {
      if (r.id === recordId) {
        const total = (r.fee || 0) + medicineFee;
        updatedRecord = {
          ...r,
          medicine_fee: medicineFee,
          total_fee: total,
          payment_status: 'PAID',
          paid_at: new Date().toISOString(),
        };
        // Also mark queue as COMPLETED
        if (r.queue_id) {
          this.updateQueueStatus(r.queue_id, 'COMPLETED');
        }
        return updatedRecord;
      }
      return r;
    });

    setStored(LS_RECORDS, updated);
    if (syncChannel) syncChannel.postMessage({ type: 'PAYMENT_FINALIZED', recordId });
    notifyListeners();
    return updatedRecord;
  },

  // Analytics Stats
  getStats(): ClinicStats {
    const queues = this.getQueues();
    const records = this.getMedicalRecords();

    const waitingCount = queues.filter((q) => q.status === 'WAITING').length;
    const consultationCount = queues.filter((q) => q.status === 'IN_CONSULTATION').length;
    const pharmacyCount = queues.filter((q) => q.status === 'PHARMACY').length;
    const completedCount = queues.filter((q) => q.status === 'COMPLETED').length;

    const totalRevenue = records
      .filter((r) => r.payment_status === 'PAID')
      .reduce((sum, r) => sum + (r.total_fee || r.fee || 0), 0);

    return {
      totalPatientsToday: queues.length,
      waitingCount,
      consultationCount,
      pharmacyCount,
      completedCount,
      averageWaitTimeMinutes: queues.length ? 12 : 0,
      polyclinicDistribution: {
        umum: queues.filter((q) => q.polyclinic === 'UMUM').length,
        gigi: queues.filter((q) => q.polyclinic === 'GIGI').length,
        igd: queues.filter((q) => q.polyclinic === 'IGD').length,
      },
      totalRevenue,
    };
  },
};
