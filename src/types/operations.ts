export type Language = 'en' | 'fi';

export type NavSection =
  | 'overview'
  | 'shifts'
  | 'employees'
  | 'customers'
  | 'tasks'
  | 'exceptions';

export type EmployeeAvailability =
  | 'available'
  | 'on_shift'
  | 'absent'
  | 'off_duty';

export type ShiftStatus =
  | 'planned'
  | 'in_progress'
  | 'completed'
  | 'unassigned';

export type AbsenceReason =
  | 'sick_leave'
  | 'family_leave'
  | 'unexpected_absence'
  | 'other';

export interface Employee {
  id: string;
  name: string;
  phone: string;
  role: string;
  skills: string[];
  workHours: {
    start: string; // HH:mm
    end: string;   // HH:mm
  };
  availability: EmployeeAvailability;
}

export interface AbsenceRecord {
  id: string;
  employeeId: string;
  date: string; // YYYY-MM-DD
  reason: AbsenceReason;
  description: string;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  locationName: string;
  address: string;
  postalCity: string;
  contactPerson: string;
  contactPhone: string;
  contactEmail: string;
  frequency: string;
  serviceType: string;
  requiredSkills: string[];
  notes: string;
}

export interface CleaningShift {
  id: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  customerId: string;
  taskName: string;
  requiredSkill: string;
  instructions: string;
  employeeId: string | null;
  originalEmployeeId?: string | null;
  absenceId?: string | null;
  status: ShiftStatus;
}

export interface ReplacementCandidate {
  employee: Employee;
  isSuitable: boolean;
  isPreferred: boolean;
  priorityScore: number;
  suitabilityReasons: string[];
  unsuitableReasons: string[];
  conflicts: CleaningShift[];
  existingDayShifts: CleaningShift[];
  outsideWorkHours: boolean;
  missingSkill: boolean;
  isAbsent: boolean;
  isOffDuty: boolean;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info';
  message: string;
}

export interface OperationsState {
  employees: Employee[];
  customers: Customer[];
  shifts: CleaningShift[];
  absences: AbsenceRecord[];
  language: Language;
}
