export interface Medication {
  id: string;
  name: string;
  dosage: string;
  barcode?: string;
  schedule: MedicationSchedule[];
  createdAt: string;
  notes?: string;
}

export interface MedicationSchedule {
  time: string; // HH:mm format
  days: number[]; // 0-6 (Sunday-Saturday)
}

export interface DoseLog {
  id: string;
  medicationId: string;
  medicationName: string;
  scheduledTime: string; // ISO string
  takenTime?: string; // ISO string
  status: 'taken' | 'missed' | 'pending';
  verificationMethod?: 'voice' | 'barcode' | 'manual';
  barcode?: string;
}

export interface AdherenceStats {
  totalDoses: number;
  takenDoses: number;
  missedDoses: number;
  adherencePercentage: number;
}
