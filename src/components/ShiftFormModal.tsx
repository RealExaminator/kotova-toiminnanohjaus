import { useState, useEffect, type FormEvent } from 'react';
import { AlertCircle, X } from 'lucide-react';

import type {
  AbsenceRecord,
  CleaningShift,
  Customer,
  Employee,
  Language,
  ShiftStatus,
} from '../types/operations';
import { localizeText, toCanonical, translations } from '../i18n/translations';
import { validateShiftAssignment } from '../utils/scheduling';

interface ShiftFormModalProps {
  open: boolean;
  mode: 'create' | 'edit';
  initialShift?: CleaningShift | null;
  defaultDate: string;
  customers: Customer[];
  employees: Employee[];
  allShifts: CleaningShift[];
  absences: AbsenceRecord[];
  todayDate: string;
  lang: Language;
  onSave: (shiftData: Omit<CleaningShift, 'id'>, existingId?: string) => void;
  onClose: () => void;
}

const COMMON_SKILLS = [
  'Office Cleaning',
  'Sanitary Facilities',
  'Floor Care',
  'Common Areas',
  'Medical Hygiene',
  'Window & Glass',
  'Weekly Deep Cleaning',
];

export function ShiftFormModal({
  open,
  mode,
  initialShift,
  defaultDate,
  customers,
  employees,
  allShifts,
  absences,
  todayDate,
  lang,
  onSave,
  onClose,
}: ShiftFormModalProps) {
  const t = translations[lang];

  const [customerId, setCustomerId] = useState(customers[0]?.id ?? '');
  const [date, setDate] = useState(defaultDate);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('11:30');
  const [taskName, setTaskName] = useState('Office Maintenance Cleaning');
  const [requiredSkill, setRequiredSkill] = useState('Office Cleaning');
  const [employeeId, setEmployeeId] = useState<string>('');
  const [status, setStatus] = useState<ShiftStatus>('planned');
  const [instructions, setInstructions] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (mode === 'edit' && initialShift) {
      setCustomerId(initialShift.customerId);
      setDate(initialShift.date);
      setStartTime(initialShift.startTime);
      setEndTime(initialShift.endTime);
      setTaskName(initialShift.taskName);
      setRequiredSkill(initialShift.requiredSkill);
      setEmployeeId(initialShift.employeeId ?? '');
      setStatus(initialShift.status);
      setInstructions(initialShift.instructions);
    } else {
      const firstCustomer = customers[0];
      setCustomerId(firstCustomer?.id ?? '');
      setDate(defaultDate);
      setStartTime('09:00');
      setEndTime('11:30');
      setTaskName(firstCustomer?.serviceType ?? 'Office Maintenance Cleaning');
      setRequiredSkill(firstCustomer?.requiredSkills[0] ?? 'Office Cleaning');
      setEmployeeId('');
      setStatus('unassigned');
      setInstructions('');
    }
  }, [open, mode, initialShift, defaultDate, customers]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleEmployeeSelect = (newEmpId: string) => {
    setEmployeeId(newEmpId);
    setError(null);
    if (!newEmpId) {
      setStatus('unassigned');
    } else if (status === 'unassigned') {
      setStatus('planned');
    }
  };

  const handleCustomerChange = (newCustomerId: string) => {
    setCustomerId(newCustomerId);
    if (mode === 'create') {
      const cust = customers.find((c) => c.id === newCustomerId);
      if (cust && cust.requiredSkills[0]) {
        setRequiredSkill(cust.requiredSkills[0]);
      }
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const resolvedEmployeeId = employeeId ? employeeId : null;
    const resolvedStatus: ShiftStatus = resolvedEmployeeId
      ? status === 'unassigned'
        ? 'planned'
        : status
      : 'unassigned';

    const validation = validateShiftAssignment(
      {
        date,
        startTime,
        endTime,
        customerId,
        taskName,
        employeeId: resolvedEmployeeId,
      },
      allShifts,
      employees,
      customers,
      absences,
      todayDate,
      lang,
      mode === 'edit' ? initialShift?.id : undefined
    );

    if (!validation.valid) {
      setError(validation.error ?? t.toasts.shiftOverlapError);
      return;
    }

    onSave(
      {
        date,
        startTime,
        endTime,
        customerId,
        taskName: toCanonical(taskName),
        requiredSkill,
        instructions: toCanonical(instructions),
        employeeId: resolvedEmployeeId,
        originalEmployeeId: resolvedEmployeeId ? null : initialShift?.originalEmployeeId ?? null,
        absenceId: resolvedEmployeeId ? null : initialShift?.absenceId ?? null,
        status: resolvedStatus,
      },
      mode === 'edit' ? initialShift?.id : undefined
    );
    onClose();
  };

  return (
    <div
      className="modal-root"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shift-modal-title"
      onMouseDown={onClose}
    >
      <div
        className="modal-card modal-wide"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="modal-head">
          <h3 id="shift-modal-title">
            {mode === 'edit' ? t.shifts.editShift : t.shifts.newShift}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-quiet btn-icon"
            aria-label={t.common.close}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body space-y-3.5">
          {error && (
            <div className="form-error" role="alert">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="field-label" htmlFor="shift-customer">
              {t.common.customer}
            </label>
            <select
              id="shift-customer"
              value={customerId}
              onChange={(e) => handleCustomerChange(e.target.value)}
              className="field"
              required
            >
              <option value="">{t.shifts.selectCustomer}</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} — {localizeText(c.locationName, lang)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="field-label" htmlFor="shift-task">
              {t.shifts.taskName}
            </label>
            <input
              id="shift-task"
              type="text"
              value={localizeText(taskName, lang)}
              onChange={(e) => setTaskName(e.target.value)}
              className="field"
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="field-label" htmlFor="shift-date">
                {t.common.date}
              </label>
              <input
                id="shift-date"
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setError(null);
                }}
                className="field tabular-nums"
                required
              />
            </div>

            <div>
              <label className="field-label" htmlFor="shift-start">
                {t.shifts.startTime}
              </label>
              <input
                id="shift-start"
                type="time"
                value={startTime}
                onChange={(e) => {
                  setStartTime(e.target.value);
                  setError(null);
                }}
                className="field tabular-nums"
                required
              />
            </div>

            <div>
              <label className="field-label" htmlFor="shift-end">
                {t.shifts.endTime}
              </label>
              <input
                id="shift-end"
                type="time"
                value={endTime}
                onChange={(e) => {
                  setEndTime(e.target.value);
                  setError(null);
                }}
                className="field tabular-nums"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="shift-employee">
                {t.shifts.selectEmployee}
              </label>
              <select
                id="shift-employee"
                value={employeeId}
                onChange={(e) => handleEmployeeSelect(e.target.value)}
                className="field"
              >
                <option value="">{t.shifts.leaveUnassigned}</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} ({emp.workHours.start}–{emp.workHours.end} ·{' '}
                    {t.availability[emp.availability]})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="field-label" htmlFor="shift-skill">
                {t.common.requiredSkill}
              </label>
              <select
                id="shift-skill"
                value={requiredSkill}
                onChange={(e) => setRequiredSkill(e.target.value)}
                className="field"
              >
                {COMMON_SKILLS.map((skill) => (
                  <option key={skill} value={skill}>
                    {t.skillLabels[skill] ?? skill}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="field-label" htmlFor="shift-status">
              {t.common.status}
            </label>
            <select
              id="shift-status"
              value={employeeId ? status : 'unassigned'}
              disabled={!employeeId}
              onChange={(e) => setStatus(e.target.value as ShiftStatus)}
              className="field"
            >
              <option value="planned">{t.shiftStatus.planned}</option>
              <option value="in_progress">{t.shiftStatus.in_progress}</option>
              <option value="completed">{t.shiftStatus.completed}</option>
              {!employeeId && (
                <option value="unassigned">{t.shiftStatus.unassigned}</option>
              )}
            </select>
          </div>

          <div>
            <label className="field-label" htmlFor="shift-instructions">
              {t.common.instructions}
            </label>
            <textarea
              id="shift-instructions"
              rows={3}
              value={localizeText(instructions, lang)}
              onChange={(e) => setInstructions(e.target.value)}
              className="field min-h-20 py-2"
            />
          </div>

          <div className="modal-foot">
            <button type="button" onClick={onClose} className="btn btn-secondary">
              {t.common.cancel}
            </button>
            <button type="submit" className="btn btn-primary">
              {t.common.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
