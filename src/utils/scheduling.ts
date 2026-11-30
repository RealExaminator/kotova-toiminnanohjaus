import type {
  AbsenceRecord,
  CleaningShift,
  Customer,
  Employee,
  Language,
  ReplacementCandidate,
  ValidationResult,
} from '../types/operations';
import { translations } from '../i18n/translations';

export function timeToMinutes(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

export function timesOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string
): boolean {
  const a1 = timeToMinutes(startA);
  const a2 = timeToMinutes(endA);
  const b1 = timeToMinutes(startB);
  const b2 = timeToMinutes(endB);
  return a1 < b2 && b1 < a2;
}

export function isWithinWorkHours(
  shiftStart: string,
  shiftEnd: string,
  workStart: string,
  workEnd: string
): boolean {
  const s1 = timeToMinutes(shiftStart);
  const s2 = timeToMinutes(shiftEnd);
  const w1 = timeToMinutes(workStart);
  const w2 = timeToMinutes(workEnd);
  return s1 >= w1 && s2 <= w2;
}

export function isEmployeeAbsentOnDate(
  employee: Employee,
  date: string,
  absences: AbsenceRecord[],
  todayDate: string
): boolean {
  const hasAbsenceRecord = absences.some(
    (abs) => abs.employeeId === employee.id && abs.date === date
  );
  if (hasAbsenceRecord) return true;
  if (date === todayDate && employee.availability === 'absent') return true;
  return false;
}

export function validateShiftAssignment(
  params: {
    date: string;
    startTime: string;
    endTime: string;
    customerId: string;
    taskName: string;
    employeeId: string | null;
  },
  allShifts: CleaningShift[],
  employees: Employee[],
  customers: Customer[],
  absences: AbsenceRecord[],
  todayDate: string,
  lang: Language,
  excludeShiftId?: string,
  options?: { allowOverrideConstraints?: boolean }
): ValidationResult {
  const t = translations[lang];

  if (!params.customerId) {
    return { valid: false, error: t.validation.missingCustomer };
  }

  if (!params.taskName.trim()) {
    return { valid: false, error: t.validation.missingTaskName };
  }

  if (timeToMinutes(params.endTime) <= timeToMinutes(params.startTime)) {
    return { valid: false, error: t.validation.invalidTimeRange };
  }

  if (!params.employeeId) {
    return { valid: true };
  }

  const employee = employees.find((e) => e.id === params.employeeId);
  if (!employee) {
    return { valid: false, error: t.validation.employeeNotFound };
  }

  // Absent employees can never receive assignments
  if (isEmployeeAbsentOnDate(employee, params.date, absences, todayDate)) {
    return { valid: false, error: t.validation.employeeAbsent(employee.name) };
  }

  // Overlapping shifts are always prevented
  const overlapping = allShifts.find(
    (s) =>
      s.id !== excludeShiftId &&
      s.date === params.date &&
      s.employeeId === employee.id &&
      timesOverlap(params.startTime, params.endTime, s.startTime, s.endTime)
  );

  if (overlapping) {
    const conflictCustomer =
      customers.find((c) => c.id === overlapping.customerId)?.name ?? '';
    return {
      valid: false,
      error: t.validation.overlappingShift(
        employee.name,
        `${overlapping.startTime}–${overlapping.endTime}`,
        conflictCustomer
      ),
    };
  }

  if (!options?.allowOverrideConstraints) {
    if (params.date === todayDate && employee.availability === 'off_duty') {
      return { valid: false, error: t.validation.employeeOffDuty(employee.name) };
    }

    if (
      !isWithinWorkHours(
        params.startTime,
        params.endTime,
        employee.workHours.start,
        employee.workHours.end
      )
    ) {
      return {
        valid: false,
        error: t.validation.outsideWorkHours(
          employee.name,
          employee.workHours.start,
          employee.workHours.end
        ),
      };
    }
  }

  return { valid: true };
}

export function evaluateReplacementCandidates(
  shift: CleaningShift,
  employees: Employee[],
  allShifts: CleaningShift[],
  absences: AbsenceRecord[],
  todayDate: string,
  lang: Language
): ReplacementCandidate[] {
  const candidates: ReplacementCandidate[] = [];

  for (const emp of employees) {
    // Skip original absent employee if this shift belonged to them
    if (shift.originalEmployeeId && emp.id === shift.originalEmployeeId) {
      continue;
    }
    if (shift.employeeId && emp.id === shift.employeeId) {
      continue;
    }

    const isAbsent = isEmployeeAbsentOnDate(emp, shift.date, absences, todayDate);
    const isOffDuty = shift.date === todayDate && emp.availability === 'off_duty';
    const existingDayShifts = allShifts
      .filter((s) => s.id !== shift.id && s.date === shift.date && s.employeeId === emp.id)
      .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));

    const conflicts = existingDayShifts.filter((s) =>
      timesOverlap(shift.startTime, shift.endTime, s.startTime, s.endTime)
    );

    const outsideWorkHours = !isWithinWorkHours(
      shift.startTime,
      shift.endTime,
      emp.workHours.start,
      emp.workHours.end
    );

    const missingSkill =
      Boolean(shift.requiredSkill) && !emp.skills.includes(shift.requiredSkill);

    const suitabilityReasons: string[] = [];
    const unsuitableReasons: string[] = [];

    if (isAbsent) {
      unsuitableReasons.push(
        lang === 'fi'
          ? 'Merkitty poissaolevaksi kyseisenä päivänä'
          : 'Marked absent on this date'
      );
    }

    if (isOffDuty) {
      unsuitableReasons.push(
        lang === 'fi'
          ? 'Tila: Vapaalla tänään'
          : 'Status: Off duty today'
      );
    }

    if (conflicts.length > 0) {
      const conflictTimes = conflicts
        .map((c) => `${c.startTime}–${c.endTime}`)
        .join(', ');
      unsuitableReasons.push(
        lang === 'fi'
          ? `Päällekkäinen työvuoro (${conflictTimes})`
          : `Overlapping shift (${conflictTimes})`
      );
    }

    if (outsideWorkHours) {
      unsuitableReasons.push(
        lang === 'fi'
          ? `Normaalin työajan ulkopuolella (${emp.workHours.start}–${emp.workHours.end})`
          : `Outside working hours (${emp.workHours.start}–${emp.workHours.end})`
      );
    }

    if (missingSkill) {
      // Medical Hygiene is strictly mandatory; general skills are advisory unless critical
      if (shift.requiredSkill === 'Medical Hygiene') {
        unsuitableReasons.push(
          lang === 'fi'
            ? 'Puuttuu pakollinen pätevyys: Terveydenhuollon hygienia'
            : 'Missing mandatory qualification: Medical Hygiene'
        );
      } else {
        const skillName =
          translations[lang].skillLabels[shift.requiredSkill] ?? shift.requiredSkill;
        unsuitableReasons.push(
          lang === 'fi'
            ? `Puuttuu ensisijainen pätevyys (${skillName})`
            : `Missing primary skill (${skillName})`
        );
      }
    }

    const isSuitable = unsuitableReasons.length === 0;

    if (!isAbsent && !isOffDuty && conflicts.length === 0) {
      if (emp.availability === 'available') {
        suitabilityReasons.push(
          lang === 'fi' ? 'Käytettävissä nyt' : 'Currently available'
        );
      } else if (emp.availability === 'on_shift') {
        suitabilityReasons.push(
          lang === 'fi'
            ? 'Työvuorossa, mutta vapaa tähän aikaan'
            : 'On duty today, free during this slot'
        );
      }
    }

    if (!outsideWorkHours) {
      suitabilityReasons.push(
        lang === 'fi'
          ? `Sopii työaikaan (${emp.workHours.start}–${emp.workHours.end})`
          : `Fits working hours (${emp.workHours.start}–${emp.workHours.end})`
      );
    }

    if (!missingSkill && shift.requiredSkill) {
      suitabilityReasons.push(
        lang === 'fi'
          ? `Vaadittu pätevyys löytyy`
          : `Has required qualification`
      );
    }

    if (existingDayShifts.length === 0 && isSuitable) {
      suitabilityReasons.push(
        lang === 'fi' ? 'Ei muita vuoroja tänään' : 'No other shifts today'
      );
    }

    // Scoring for ranking
    let score = 0;
    if (isSuitable) score += 1000;
    if (emp.availability === 'available') score += 200;
    if (emp.availability === 'on_shift') score += 100;
    if (!missingSkill) score += 80;
    if (!outsideWorkHours) score += 60;
    if (conflicts.length === 0) score += 50;
    if (isAbsent) score -= 500;
    if (isOffDuty) score -= 300;
    score -= existingDayShifts.length * 15;

    const isPreferred = isSuitable && emp.availability === 'available';

    candidates.push({
      employee: emp,
      isSuitable,
      isPreferred,
      priorityScore: score,
      suitabilityReasons,
      unsuitableReasons,
      conflicts,
      existingDayShifts,
      outsideWorkHours,
      missingSkill,
      isAbsent,
      isOffDuty,
    });
  }

  return candidates.sort((a, b) => b.priorityScore - a.priorityScore);
}

export function formatDisplayDate(dateStr: string, lang: Language): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString(lang === 'fi' ? 'fi-FI' : 'en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function shiftDateByDays(dateStr: string, delta: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  dateObj.setDate(dateObj.getDate() + delta);
  const ny = dateObj.getFullYear();
  const nm = String(dateObj.getMonth() + 1).padStart(2, '0');
  const nd = String(dateObj.getDate()).padStart(2, '0');
  return `${ny}-${nm}-${nd}`;
}
