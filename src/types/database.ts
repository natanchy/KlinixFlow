// ─── KLINIXFLOW SYSTEM TYPES & INTERFACES ────────────────────────────────────

export type PolyclinicType = 'UMUM' | 'GIGI' | 'IGD';
export type PriorityType = 'REGULER' | 'IGD';
export type QueueStatus = 'WAITING' | 'IN_CONSULTATION' | 'PHARMACY' | 'COMPLETED' | 'CANCELLED';
export type UserRole = 'ADMIN' | 'DOCTOR' | 'RECEPTIONIST' | 'DISPLAY';

export interface Patient {
  id: string;
  medical_record_number: string; // e.g. "RM-2026-001"
  nik: string;
  full_name: string;
  birth_date: string;
  phone: string;
  address: string;
  gender?: 'L' | 'P';
  blood_type?: string;
  allergies?: string;
  created_at?: string;
}

export interface QueueItem {
  id: string;
  queue_number: string; // "A-001", "B-001", "IGD-001"
  patient_id: string;
  patient?: Patient;
  polyclinic: PolyclinicType;
  priority: PriorityType;
  status: QueueStatus;
  assigned_room?: string; // "Ruang 1", "Ruang 2", "Ruang 3"
  complaint: string;
  estimated_wait_time?: number;
  created_at: string;
  called_at?: string;
  completed_at?: string;
}

export interface MedicalRecord {
  id: string;
  queue_id?: string;
  patient_id: string;
  patient_name?: string;
  patient_mrn?: string;
  doctor_name: string;
  complaint: string;
  subjective?: string; // S: Keluhan subyektif
  objective?: string;  // O: Tanda vital & fisik
  assessment?: string; // A: Analisis klinis
  plan?: string;       // P: Rencana terapi
  diagnosis: string;
  prescription?: string;
  fee: number;
  medicine_fee?: number;
  total_fee?: number;
  payment_status?: 'UNPAID' | 'PAID';
  paid_at?: string;
  created_at: string;
}

export interface DoctorRoom {
  id: string; // "1", "2", "3"
  room_number: string; // "Ruang 1"
  polyclinic: PolyclinicType;
  doctor_name: string;
  specialty: string;
  current_queue?: QueueItem | null;
  status: 'AVAILABLE' | 'BUSY' | 'OFFLINE';
}

export interface ClinicStats {
  totalPatientsToday: number;
  waitingCount: number;
  consultationCount: number;
  pharmacyCount: number;
  completedCount: number;
  averageWaitTimeMinutes: number;
  polyclinicDistribution: {
    umum: number;
    gigi: number;
    igd: number;
  };
  totalRevenue: number;
}
