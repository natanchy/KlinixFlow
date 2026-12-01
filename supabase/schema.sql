-- ==============================================================================
-- KLINIXFLOW - CLINIC QUEUE & MEDICAL RECORD MANAGEMENT SYSTEM
-- PostgreSQL Schema & Supabase Realtime Setup
-- ==============================================================================

-- Enable UUID extension if not enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PATIENTS TABLE
CREATE TABLE IF NOT EXISTS patients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    medical_record_number VARCHAR(20) UNIQUE NOT NULL, -- e.g. "RM-2026-001"
    nik VARCHAR(16) NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    birth_date DATE NOT NULL,
    phone VARCHAR(20) NOT NULL,
    address TEXT,
    gender VARCHAR(10) DEFAULT 'L' CHECK (gender IN ('L', 'P')),
    blood_type VARCHAR(5) DEFAULT '-',
    allergies TEXT DEFAULT 'Tidak ada',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for instant patient lookup by MRN, NIK, or Name
CREATE INDEX IF NOT EXISTS idx_patients_mrn ON patients(medical_record_number);
CREATE INDEX IF NOT EXISTS idx_patients_nik ON patients(nik);
CREATE INDEX IF NOT EXISTS idx_patients_name ON patients(full_name);

-- 2. QUEUES TABLE
CREATE TABLE IF NOT EXISTS queues (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    queue_number VARCHAR(15) NOT NULL, -- e.g. "A-001", "B-002", "IGD-001"
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    polyclinic VARCHAR(20) NOT NULL CHECK (polyclinic IN ('UMUM', 'GIGI', 'IGD')),
    priority VARCHAR(10) NOT NULL DEFAULT 'REGULER' CHECK (priority IN ('REGULER', 'IGD')),
    status VARCHAR(20) NOT NULL DEFAULT 'WAITING' CHECK (status IN ('WAITING', 'IN_CONSULTATION', 'PHARMACY', 'COMPLETED', 'CANCELLED')),
    assigned_room VARCHAR(50), -- e.g. "Ruang 1", "Ruang 2", "Ruang 3"
    complaint TEXT NOT NULL,
    estimated_wait_time INT DEFAULT 15, -- minutes
    created_at TIMESTAMPTZ DEFAULT NOW(),
    called_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ
);

-- Index for active queue filtering and ordering
CREATE INDEX IF NOT EXISTS idx_queues_status ON queues(status);
CREATE INDEX IF NOT EXISTS idx_queues_polyclinic ON queues(polyclinic);
CREATE INDEX IF NOT EXISTS idx_queues_priority ON queues(priority);
CREATE INDEX IF NOT EXISTS idx_queues_created_at ON queues(created_at);

-- 3. MEDICAL RECORDS TABLE
CREATE TABLE IF NOT EXISTS medical_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    queue_id UUID REFERENCES queues(id) ON DELETE SET NULL,
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    doctor_name VARCHAR(100) NOT NULL,
    complaint TEXT NOT NULL,
    subjective TEXT, -- S: Keluhan pasien
    objective TEXT,  -- O: Pemeriksaan fisik & tanda vital (TD, Suhu, Nadi)
    assessment TEXT, -- A: Diagnosis klinis
    plan TEXT,       -- P: Rencana terapi & anjuran
    diagnosis VARCHAR(255) NOT NULL,
    prescription TEXT, -- Rincian obat & dosis
    fee NUMERIC(12, 2) DEFAULT 50000.00,
    medicine_fee NUMERIC(12, 2) DEFAULT 0.00,
    total_fee NUMERIC(12, 2) DEFAULT 50000.00,
    payment_status VARCHAR(20) DEFAULT 'UNPAID' CHECK (payment_status IN ('UNPAID', 'PAID')),
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_medrecords_patient_id ON medical_records(patient_id);
CREATE INDEX IF NOT EXISTS idx_medrecords_queue_id ON medical_records(queue_id);

-- Enable Supabase Realtime Publication
ALTER PUBLICATION supabase_realtime ADD TABLE queues;
ALTER PUBLICATION supabase_realtime ADD TABLE medical_records;
ALTER PUBLICATION supabase_realtime ADD TABLE patients;

-- Enable Row Level Security (RLS)
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE queues ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_records ENABLE ROW LEVEL SECURITY;

-- Allow public read & write for this clinic operations demo
CREATE POLICY "Public read patients" ON patients FOR SELECT USING (true);
CREATE POLICY "Public insert patients" ON patients FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update patients" ON patients FOR UPDATE USING (true);

CREATE POLICY "Public read queues" ON queues FOR SELECT USING (true);
CREATE POLICY "Public insert queues" ON queues FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update queues" ON queues FOR UPDATE USING (true);
CREATE POLICY "Public delete queues" ON queues FOR DELETE USING (true);

CREATE POLICY "Public read medical_records" ON medical_records FOR SELECT USING (true);
CREATE POLICY "Public insert medical_records" ON medical_records FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update medical_records" ON medical_records FOR UPDATE USING (true);

-- ==============================================================================
-- SAMPLE SEED DATA
-- ==============================================================================

INSERT INTO patients (id, medical_record_number, nik, full_name, birth_date, phone, address, gender, blood_type, allergies)
VALUES
    ('a1111111-1111-1111-1111-111111111111', 'RM-2026-001', '3201012304950001', 'Budi Santoso', '1995-04-23', '081234567890', 'Jl. Merdeka No. 45, Jakarta Pusat', 'L', 'O', 'Penisilin'),
    ('a2222222-2222-2222-2222-222222222222', 'RM-2026-002', '3201021208920002', 'Siti Rahmawati', '1992-08-12', '081398765432', 'Jl. Cempaka Putih No. 12, Jakarta', 'P', 'A', 'Tidak ada'),
    ('a3333333-3333-3333-3333-333333333333', 'RM-2026-003', '3201030501880003', 'Ahmad Hidayat', '1988-01-05', '085712349876', 'Jl. Sudirman Kav. 9, Jakarta Selatan', 'L', 'B', 'Aspirin'),
    ('a4444444-4444-4444-4444-444444444444', 'RM-2026-004', '3201041911010004', 'Dewi Lestari', '2001-11-19', '082155667788', 'Jl. Fatmawati No. 88, Jakarta Selatan', 'P', 'AB', 'Tidak ada')
ON CONFLICT (medical_record_number) DO NOTHING;

INSERT INTO queues (id, queue_number, patient_id, polyclinic, priority, status, assigned_room, complaint, estimated_wait_time, created_at)
VALUES
    ('b1111111-1111-1111-1111-111111111111', 'IGD-001', 'a3333333-3333-3333-3333-333333333333', 'IGD', 'IGD', 'WAITING', 'Ruang 3 (IGD)', 'Sesak napas akut & nyeri dada mendadak', 0, NOW() - INTERVAL '15 minutes'),
    ('b2222222-2222-2222-2222-222222222222', 'A-001', 'a1111111-1111-1111-1111-111111111111', 'UMUM', 'REGULER', 'WAITING', 'Ruang 1 (Poli Umum)', 'Demam tinggi 3 hari dan sakit kepala', 15, NOW() - INTERVAL '30 minutes'),
    ('b3333333-3333-3333-3333-333333333333', 'B-001', 'a2222222-2222-2222-2222-222222222222', 'GIGI', 'REGULER', 'WAITING', 'Ruang 2 (Poli Gigi)', 'Sakit gigi geraham berdenyut sejak kemarin', 20, NOW() - INTERVAL '25 minutes')
ON CONFLICT DO NOTHING;
