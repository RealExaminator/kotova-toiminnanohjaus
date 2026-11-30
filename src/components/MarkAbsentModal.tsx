import { useState, useEffect, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { AbsenceReason, Employee, Language } from '../types/operations';
import { translations } from '../i18n/translations';
import { formatEntryDate, parseEntryDate } from '../utils/scheduling';

interface MarkAbsentModalProps {
  open: boolean;
  employee: Employee | null;
  employees: Employee[];
  todayDate: string;
  lang: Language;
  onConfirm: (params: {
    employeeId: string;
    date: string;
    reason: AbsenceReason;
    description: string;
  }) => void;
  onClose: () => void;
}

export function MarkAbsentModal({
  open,
  employee,
  employees,
  todayDate,
  lang,
  onConfirm,
  onClose,
}: MarkAbsentModalProps) {
  const t = translations[lang];
  const nonAbsent = employees.filter((e) => e.availability !== 'absent');
  const [selectedId, setSelectedId] = useState(
    employee?.id ?? nonAbsent[0]?.id ?? ''
  );
  const [dateText, setDateText] = useState(() => formatEntryDate(todayDate, lang));
  const [dateError, setDateError] = useState<string | null>(null);
  const [reason, setReason] = useState<AbsenceReason>('sick_leave');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (open) {
      setSelectedId(employee?.id ?? nonAbsent[0]?.id ?? '');
      setDateText(formatEntryDate(todayDate, lang));
      setDateError(null);
      setReason('sick_leave');
      setDescription('');
    }
  }, [open, employee, todayDate]);

  useEffect(() => {
    setDateText((current) => {
      const parsed = parseEntryDate(current, 'fi') ?? parseEntryDate(current, 'en');
      return parsed ? formatEntryDate(parsed, lang) : current;
    });
  }, [lang]);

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

  const targetEmployee =
    employee ?? employees.find((e) => e.id === selectedId) ?? null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!targetEmployee) return;
    const isoDate = parseEntryDate(dateText, lang);
    if (!isoDate) {
      setDateError(t.shifts.invalidDate);
      return;
    }
    onConfirm({
      employeeId: targetEmployee.id,
      date: isoDate,
      reason,
      description: description.trim(),
    });
    onClose();
  };

  return (
    <div
      className="modal-root"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mark-absent-title"
      onMouseDown={onClose}
    >
      <div className="modal-card" onMouseDown={(event) => event.stopPropagation()}>
        <div className="modal-head">
          <div>
            <h3 id="mark-absent-title">{t.employees.markAbsent}</h3>
            {employee && <p className="mt-0.5 text-[12px] text-muted">{employee.name}</p>}
          </div>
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
          {!employee && (
            <div>
              <label className="field-label" htmlFor="absent-employee">
                {t.exceptions.selectEmployee}
              </label>
              <select
                id="absent-employee"
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="field"
                required
              >
                {nonAbsent.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="field-label" htmlFor="absent-date">
              {t.exceptions.absenceDate}
            </label>
            <input
              id="absent-date"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={dateText}
              placeholder={t.shifts.datePlaceholder}
              onChange={(e) => {
                setDateText(e.target.value);
                setDateError(null);
              }}
              className="field tabular-nums"
              required
              aria-invalid={dateError ? true : undefined}
            />
            {dateError && <p className="mt-1 text-[12px] text-bad">{dateError}</p>}
          </div>

          <div>
            <label className="field-label" htmlFor="absent-reason">
              {t.exceptions.reason}
            </label>
            <select
              id="absent-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value as AbsenceReason)}
              className="field"
            >
              <option value="sick_leave">{t.absenceReason.sick_leave}</option>
              <option value="family_leave">{t.absenceReason.family_leave}</option>
              <option value="unexpected_absence">{t.absenceReason.unexpected_absence}</option>
              <option value="other">{t.absenceReason.other}</option>
            </select>
          </div>

          <div>
            <label className="field-label" htmlFor="absent-description">
              {t.exceptions.description}
            </label>
            <textarea
              id="absent-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.exceptions.descriptionPlaceholder}
              className="field min-h-20 py-2"
            />
          </div>

          <div className="modal-foot">
            <button type="button" onClick={onClose} className="btn btn-secondary">
              {t.common.cancel}
            </button>
            <button type="submit" disabled={!targetEmployee} className="btn btn-danger">
              {t.employees.markAbsent}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
