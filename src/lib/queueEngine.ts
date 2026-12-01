import { Patient, QueueItem, PolyclinicType, PriorityType, DoctorRoom } from '@/types/database';

// ─── INITIAL DOCTOR ROOMS CONFIGURATION ──────────────────────────────────────
export const INITIAL_ROOMS: DoctorRoom[] = [
  {
    id: '1',
    room_number: 'Ruang 1',
    polyclinic: 'UMUM',
    doctor_name: 'dr. Andi Saputra, Sp.PD',
    specialty: 'Dokter Umum / Penyakit Dalam',
    current_queue: null,
    status: 'AVAILABLE',
  },
  {
    id: '2',
    room_number: 'Ruang 2',
    polyclinic: 'GIGI',
    doctor_name: 'drg. Siti Rahmawati',
    specialty: 'Dokter Gigi & Mulut',
    current_queue: null,
    status: 'AVAILABLE',
  },
  {
    id: '3',
    room_number: 'Ruang 3',
    polyclinic: 'IGD',
    doctor_name: 'dr. Budi Santoso, Sp.EM',
    specialty: 'Dokter Spesialis Emergensi (IGD)',
    current_queue: null,
    status: 'AVAILABLE',
  },
];

// ─── QUEUE NUMBER GENERATOR ──────────────────────────────────────────────────
export function generateQueueNumber(polyclinic: PolyclinicType, priority: PriorityType, existingQueues: QueueItem[]): string {
  if (priority === 'IGD' || polyclinic === 'IGD') {
    const igdCount = existingQueues.filter((q) => q.queue_number.startsWith('IGD-')).length + 1;
    return `IGD-${String(igdCount).padStart(3, '0')}`;
  }

  const prefix = polyclinic === 'UMUM' ? 'A' : 'B';
  const count = existingQueues.filter((q) => q.queue_number.startsWith(`${prefix}-`)).length + 1;
  return `${prefix}-${String(count).padStart(3, '0')}`;
}

// ─── PRIORITY INSERTION QUEUE ENGINE ─────────────────────────────────────────
/**
 * Strict Priority Insertion:
 * - "IGD / Darurat" patients are inserted ahead of all "Reguler" patients.
 * - If multiple IGD patients exist, they maintain FIFO among themselves.
 * - "Reguler" patients are placed after the last IGD patient and maintain FIFO order.
 */
export function insertWithPriority(queue: QueueItem[], newItem: QueueItem): QueueItem[] {
  if (newItem.priority === 'IGD') {
    // Find index of first non-IGD patient
    const firstRegularIndex = queue.findIndex((item) => item.priority !== 'IGD');
    if (firstRegularIndex === -1) {
      // All existing patients are IGD or queue is empty
      return [...queue, newItem];
    }
    // Insert before the first regular patient (at the tail of emergency cohort)
    const newQueue = [...queue];
    newQueue.splice(firstRegularIndex, 0, newItem);
    return newQueue;
  }

  // Regular patients are appended at the end (FIFO)
  return [...queue, newItem];
}

// ─── INDONESIAN WEB SPEECH API CALL ENGINE ───────────────────────────────────
export function speakQueueCall(queueNumber: string, patientName: string, roomLabel: string, polyclinic: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

  window.speechSynthesis.cancel();

  // Play pleasant chime frequency before speech
  playChime();

  // Formulate natural Indonesian voice sentence
  // e.g. "Nomor antrean, A, nol nol satu. Atas nama Budi Santoso. Silakan menuju Ruang 1, Poli Umum."
  const spokenQueueNumber = formatSpokenQueueNumber(queueNumber);
  const text = `Nomor antrean, ${spokenQueueNumber}. Atas nama ${patientName}. Silakan menuju ${roomLabel}, ${getPolyclinicLabel(polyclinic)}.`;

  setTimeout(() => {
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'id-ID';
    utter.rate = 0.88;
    utter.pitch = 1.05;

    // Pick Indonesian voice if available
    const voices = window.speechSynthesis.getVoices();
    const indonesianVoice = voices.find(
      (v) => v.lang.includes('id') || v.lang.includes('ID') || v.name.toLowerCase().includes('indonesia')
    );
    if (indonesianVoice) {
      utter.voice = indonesianVoice;
    }

    window.speechSynthesis.speak(utter);
  }, 600);
}

function formatSpokenQueueNumber(qNum: string): string {
  if (qNum.startsWith('IGD-')) {
    const numPart = qNum.replace('IGD-', '');
    return `I, G, D, ${spellDigits(numPart)}`;
  }
  const parts = qNum.split('-');
  if (parts.length === 2) {
    return `${parts[0]}, ${spellDigits(parts[1])}`;
  }
  return qNum;
}

function spellDigits(digits: string): string {
  const words: Record<string, string> = {
    '0': 'nol',
    '1': 'satu',
    '2': 'dua',
    '3': 'tiga',
    '4': 'empat',
    '5': 'lima',
    '6': 'enam',
    '7': 'tujuh',
    '8': 'delapan',
    '9': 'sembilan',
  };
  return digits
    .split('')
    .map((d) => words[d] || d)
    .join(' ');
}

export function getPolyclinicLabel(poly: string): string {
  switch (poly) {
    case 'UMUM':
      return 'Poli Umum';
    case 'GIGI':
      return 'Poli Gigi';
    case 'IGD':
      return 'Instalasi Gawat Darurat';
    default:
      return poly;
  }
}

// ─── AUDIO CHIME GENERATOR (Web Audio API) ──────────────────────────────────
export function playChime() {
  if (typeof window === 'undefined') return;
  try {
    const AudioContext = window.AudioContext || (window as unknown as { webkitAudioContext: typeof window.AudioContext }).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();

    const playTone = (freq: number, start: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + start);

      gain.gain.setValueAtTime(0.01, ctx.currentTime + start);
      gain.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime + start);
      osc.stop(ctx.currentTime + start + duration);
    };

    // Standard hospital airport chime: C5 (523Hz) -> E5 (659Hz) -> G5 (784Hz) -> C6 (1046Hz)
    playTone(523.25, 0.0, 0.35);
    playTone(659.25, 0.15, 0.35);
    playTone(783.99, 0.3, 0.45);
  } catch {
    // Ignore audio context errors if browser blocks autoplay
  }
}
