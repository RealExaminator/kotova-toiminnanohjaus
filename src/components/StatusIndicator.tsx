import type {
  EmployeeAvailability,
  Language,
  ShiftStatus,
} from '../types/operations';
import { translations } from '../i18n/translations';

interface ShiftStatusBadgeProps {
  status: ShiftStatus;
  lang: Language;
}

const shiftTone: Record<ShiftStatus, { dot: string; text: string; bg: string }> = {
  planned: { dot: 'bg-[#6d7c90]', text: 'text-[#3c4450]', bg: 'bg-[#f2f4f6]' },
  in_progress: { dot: 'bg-[#1c4e8a]', text: 'text-[#1c4e8a]', bg: 'bg-[#eef3f8]' },
  completed: { dot: 'bg-[#1f7a4d]', text: 'text-[#16653e]', bg: 'bg-[#eef6f1]' },
  unassigned: { dot: 'bg-[#c56a12]', text: 'text-[#8a4b08]', bg: 'bg-[#fbf3e8]' },
};

export function ShiftStatusIndicator({ status, lang }: ShiftStatusBadgeProps) {
  const label = translations[lang].shiftStatus[status];
  const tone = shiftTone[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium whitespace-nowrap shrink-0 ${tone.bg} ${tone.text}`}
    >
      <span className={`status-dot ${tone.dot}`} aria-hidden="true" />
      {label}
    </span>
  );
}

interface AvailabilityIndicatorProps {
  availability: EmployeeAvailability;
  lang: Language;
}

const availabilityTone: Record<
  EmployeeAvailability,
  { dot: string; text: string; bg: string }
> = {
  available: { dot: 'bg-[#1f7a4d]', text: 'text-[#16653e]', bg: 'bg-[#eef6f1]' },
  on_shift: { dot: 'bg-[#1c4e8a]', text: 'text-[#1c4e8a]', bg: 'bg-[#eef3f8]' },
  absent: { dot: 'bg-[#b42318]', text: 'text-[#9f2d2d]', bg: 'bg-[#f8eeee]' },
  off_duty: { dot: 'bg-[#8b929c]', text: 'text-[#3c4450]', bg: 'bg-[#f2f4f6]' },
};

export function AvailabilityIndicator({
  availability,
  lang,
}: AvailabilityIndicatorProps) {
  const label = translations[lang].availability[availability];
  const tone = availabilityTone[availability];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium whitespace-nowrap shrink-0 ${tone.bg} ${tone.text}`}
    >
      <span className={`status-dot ${tone.dot}`} aria-hidden="true" />
      {label}
    </span>
  );
}

export function availabilityDotClass(availability: EmployeeAvailability): string {
  return availabilityTone[availability].dot;
}

export function shiftDotClass(status: ShiftStatus): string {
  return shiftTone[status].dot;
}
