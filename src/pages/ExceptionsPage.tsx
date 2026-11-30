import { useState, useEffect, useRef, type FormEvent } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ShieldAlert,
  UserCheck,
  UserMinus,
  X,
} from 'lucide-react';
import type {
  AbsenceReason,
  AbsenceRecord,
  CleaningShift,
  Customer,
  Employee,
  Language,
} from '../types/operations';
import { localizeTaskName, localizeText, translations } from '../i18n/translations';
import {
  evaluateReplacementCandidates,
  formatDisplayDate,
  formatEntryDate,
  formatScheduleStamp,
  parseEntryDate,
  formatTimeRange,
  timeToMinutes,
  validateShiftAssignment,
} from '../utils/scheduling';
import {
  AvailabilityIndicator,
  ShiftStatusIndicator,
  availabilityDotClass,
} from '../components/StatusIndicator';

interface ExceptionsPageProps {
  employees: Employee[];
  customers: Customer[];
  shifts: CleaningShift[];
  absences: AbsenceRecord[];
  todayDate: string;
  lang: Language;
  focusedShiftId?: string | null;
  onMarkAbsent: (params: {
    employeeId: string;
    date: string;
    reason: AbsenceReason;
    description: string;
  }) => string[];
  onAssignReplacement: (
    shiftIds: string[],
    employeeId: string,
    allowOverrideConstraints?: boolean
  ) => boolean;
  onRestoreEmployee: (employeeId: string) => void;
}

export function ExceptionsPage({
  employees,
  customers,
  shifts,
  absences,
  todayDate,
  lang,
  focusedShiftId,
  onMarkAbsent,
  onAssignReplacement,
  onRestoreEmployee,
}: ExceptionsPageProps) {
  const t = translations[lang];

  const nonAbsentEmployees = employees.filter((e) => e.availability !== 'absent');
  const [selectedEmpId, setSelectedEmpId] = useState<string>(
    employees.find((e) => e.id === 'EMP-001')?.id ?? nonAbsentEmployees[0]?.id ?? ''
  );
  const [absenceDate, setAbsenceDate] = useState<string>(todayDate);
  const [absenceDateText, setAbsenceDateText] = useState(() => formatEntryDate(todayDate, lang));
  const [absenceDateError, setAbsenceDateError] = useState<string | null>(null);
  const [reason, setReason] = useState<AbsenceReason>('sick_leave');
  const [description, setDescription] = useState<string>('');

  useEffect(() => {
    setAbsenceDateText(formatEntryDate(absenceDate, lang));
  }, [absenceDate, lang]);

  const unassignedShifts = shifts
    .filter((s) => s.status === 'unassigned' || !s.employeeId)
    .sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return timeToMinutes(a.startTime) - timeToMinutes(b.startTime);
    });

  const [activeShiftId, setActiveShiftId] = useState<string>(
    focusedShiftId ?? unassignedShifts[0]?.id ?? ''
  );
  const [showManualReview, setShowManualReview] = useState(false);
  const [openManualId, setOpenManualId] = useState<string | null>(null);
  const [manualPointed, setManualPointed] = useState(false);
  const manualReviewRef = useRef<HTMLDivElement>(null);
  const pointTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [absenceFormForced, setAbsenceFormForced] = useState<boolean | null>(null);
  const [assignmentNotice, setAssignmentNotice] = useState<{
    employeeId: string;
    employeeName: string;
    customerName: string;
    shiftId: string;
    count: number;
  } | null>(null);
  const [shiftPicker, setShiftPicker] = useState<{
    employeeId: string;
    employeeName: string;
    allowOverride: boolean;
    sourceEmployeeId: string;
    selectedIds: string[];
  } | null>(null);

  useEffect(() => {
    if (focusedShiftId && unassignedShifts.some((s) => s.id === focusedShiftId)) {
      setActiveShiftId(focusedShiftId);
    } else if (
      !unassignedShifts.some((s) => s.id === activeShiftId) &&
      unassignedShifts.length > 0
    ) {
      setActiveShiftId(unassignedShifts[0].id);
    } else if (unassignedShifts.length === 0) {
      setActiveShiftId('');
    }
  }, [focusedShiftId, unassignedShifts, activeShiftId]);

  useEffect(() => {
    setAbsenceFormForced(null);
    setManualPointed(false);
  }, [activeShiftId]);

  useEffect(
    () => () => {
      if (pointTimer.current) clearTimeout(pointTimer.current);
    },
    []
  );

  useEffect(() => {
    if (
      selectedEmpId &&
      !nonAbsentEmployees.some((e) => e.id === selectedEmpId) &&
      nonAbsentEmployees.length > 0
    ) {
      setSelectedEmpId(nonAbsentEmployees[0].id);
    }
  }, [nonAbsentEmployees, selectedEmpId]);

  useEffect(() => {
    if (!assignmentNotice) return;
    const shift = shifts.find((item) => item.id === assignmentNotice.shiftId);
    if (!shift || shift.employeeId !== assignmentNotice.employeeId) {
      setAssignmentNotice(null);
    }
  }, [shifts, assignmentNotice]);

  const activeShift = unassignedShifts.find((s) => s.id === activeShiftId) ?? null;

  const candidates = activeShift
    ? evaluateReplacementCandidates(
        activeShift,
        employees,
        shifts,
        absences,
        todayDate,
        lang
      )
    : [];

  const suitableCandidates = candidates.filter((c) => c.isSuitable);
  const unsuitableCandidates = candidates.filter((c) => !c.isSuitable);
  const openManual =
    unsuitableCandidates.find((candidate) => candidate.employee.id === openManualId) ?? null;
  const recordedAbsenceForShift = activeShift
    ? (absences.find(
        (item) =>
          item.employeeId === activeShift.originalEmployeeId && item.date === activeShift.date
      ) ?? null)
    : null;
  const recordedEmployee = recordedAbsenceForShift
    ? (employees.find((employee) => employee.id === recordedAbsenceForShift.employeeId) ?? null)
    : null;
  const absenceFormOpen = absenceFormForced ?? !recordedAbsenceForShift;
  const currentStep =
    assignmentNotice != null
      ? 4
      : !activeShift
        ? unassignedShifts.length > 0
          ? 2
          : 1
        : recordedAbsenceForShift
          ? 3
          : 1;
  const stepHint =
    currentStep === 1
      ? t.exceptions.stepHint.absence
      : currentStep === 2
        ? t.exceptions.stepHint.shifts
        : currentStep === 3
          ? t.exceptions.stepHint.candidates
          : t.exceptions.stepHint.confirm;

  const handleRegisterAbsence = (e: FormEvent) => {
    e.preventDefault();
    const isoDate = parseEntryDate(absenceDateText, lang);
    if (!isoDate) {
      setAbsenceDateError(t.shifts.invalidDate);
      return;
    }
    if (!selectedEmpId) return;
    setAbsenceDate(isoDate);
    const affectedIds = onMarkAbsent({
      employeeId: selectedEmpId,
      date: isoDate,
      reason,
      description: description.trim(),
    });
    setDescription('');
    setShowManualReview(false);
    setAssignmentNotice(null);
    if (affectedIds.length > 0) {
      setActiveShiftId(affectedIds[0]);
    }
  };

  const pointAtManualReview = () => {
    if (pointTimer.current) clearTimeout(pointTimer.current);
    setManualPointed(false);
    requestAnimationFrame(() => {
      setManualPointed(true);
      manualReviewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    pointTimer.current = setTimeout(() => setManualPointed(false), 2200);
  };

  const openShiftsFor = (employeeId: string | null | undefined) =>
    employeeId
      ? unassignedShifts
          .filter((shift) => shift.originalEmployeeId === employeeId)
          .sort(
            (a, b) =>
              a.date.localeCompare(b.date) ||
              timeToMinutes(a.startTime) - timeToMinutes(b.startTime)
          )
      : [];

  const finishReplacement = (
    shiftIds: string[],
    employeeId: string,
    employeeName: string,
    allowOverride: boolean
  ) => {
    const ok = onAssignReplacement(shiftIds, employeeId, allowOverride);
    if (!ok) return;
    const names = shiftIds
      .map((id) => shifts.find((shift) => shift.id === id))
      .filter((shift): shift is CleaningShift => Boolean(shift))
      .map((shift) => customers.find((customer) => customer.id === shift.customerId)?.name ?? '')
      .filter(Boolean);
    setAssignmentNotice({
      employeeId,
      employeeName,
      customerName: names.join(', '),
      shiftId: shiftIds[0],
      count: shiftIds.length,
    });
    setShiftPicker(null);
    setShowManualReview(false);
    setOpenManualId(null);
  };

  const confirmReplacement = (
    employeeId: string,
    employeeName: string,
    allowOverride: boolean
  ) => {
    if (!activeShift) return;
    const related = openShiftsFor(activeShift.originalEmployeeId);
    if (related.length > 1 && activeShift.originalEmployeeId) {
      setShiftPicker({
        employeeId,
        employeeName,
        allowOverride,
        sourceEmployeeId: activeShift.originalEmployeeId,
        selectedIds: [activeShift.id],
      });
      return;
    }
    finishReplacement([activeShift.id], employeeId, employeeName, allowOverride);
  };

  const pickerShifts = shiftPicker ? openShiftsFor(shiftPicker.sourceEmployeeId) : [];

  const shiftChoiceReason = (shift: CleaningShift, selectedIds: string[]) => {
    if (!shiftPicker) return null;
    const others = selectedIds.filter((id) => id !== shift.id);
    const working = shifts.map((item) =>
      others.includes(item.id)
        ? { ...item, employeeId: shiftPicker.employeeId, status: 'planned' as const, absenceId: null }
        : item
    );
    if (shiftPicker.allowOverride) {
      const validation = validateShiftAssignment(
        {
          date: shift.date,
          startTime: shift.startTime,
          endTime: shift.endTime,
          customerId: shift.customerId,
          taskName: shift.taskName,
          employeeId: shiftPicker.employeeId,
        },
        working,
        employees,
        customers,
        absences,
        todayDate,
        lang,
        shift.id,
        { allowOverrideConstraints: true }
      );
      return validation.valid ? null : validation.error ?? t.toasts.shiftOverlapError;
    }
    const match = evaluateReplacementCandidates(
      shift,
      employees,
      working,
      absences,
      todayDate,
      lang
    ).find((candidate) => candidate.employee.id === shiftPicker.employeeId);
    if (!match || match.isSuitable) return null;
    return match.unsuitableReasons[0] ?? t.toasts.shiftOverlapError;
  };

  const steps = [
    { n: 1, label: t.exceptions.steps.absence },
    { n: 2, label: t.exceptions.steps.shifts },
    { n: 3, label: t.exceptions.steps.candidates },
    { n: 4, label: t.exceptions.steps.confirm },
  ];

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1 className="page-title">{t.exceptions.title}</h1>
          <p className="page-lead">{t.exceptions.subtitle}</p>
        </div>
      </header>

      <div className="step-block">
        <div className="step-rail" aria-label={t.exceptions.title}>
          {steps.map((step) => (
            <div
              key={step.n}
              className={
                step.n === currentStep ? 'is-current' : step.n < currentStep ? 'is-done' : undefined
              }
              aria-current={step.n === currentStep ? 'step' : undefined}
            >
              <span className="step-index">
                {step.n < currentStep ? <Check className="h-3 w-3" aria-hidden="true" /> : step.n}
              </span>
              <span className="min-w-0">
                <span className="step-kicker">
                  {step.n === currentStep ? t.exceptions.now : t.exceptions.stepWord}
                </span>
                <span className="step-label">{step.label}</span>
              </span>
            </div>
          ))}
        </div>
        <p className="step-now">
          <span className="step-now-label">
            {t.exceptions.currentStepLabel(currentStep, steps[currentStep - 1].label)}
          </span>
          <span>{stepHint}</span>
        </p>
      </div>

      <section className={currentStep === 1 ? 'panel is-step-current' : 'panel'}>
        <div className="panel-header">
          <h2>{t.exceptions.registerAbsenceTitle}</h2>
          {currentStep === 1 && <span className="step-pill">{t.exceptions.now}</span>}
          {recordedAbsenceForShift && absenceFormOpen && (
            <button
              type="button"
              onClick={() => setAbsenceFormForced(false)}
              className="btn btn-secondary btn-sm"
            >
              {t.common.close}
            </button>
          )}
        </div>
        {!absenceFormOpen && recordedAbsenceForShift ? (
          <div className="panel-body flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[13px] font-medium text-ink">
                {t.exceptions.absenceAlreadyTitle(recordedEmployee?.name ?? '—')}
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-muted">
                {t.exceptions.absenceAlreadyBody}
              </p>
              <p className="mt-1 text-[12px] text-ink-2">
                {formatDisplayDate(recordedAbsenceForShift.date, lang)}
                {' · '}
                {t.absenceReason[recordedAbsenceForShift.reason]}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAbsenceFormForced(true)}
              className="btn btn-secondary btn-sm"
            >
              {t.exceptions.registerAnotherAbsence}
            </button>
          </div>
        ) : (
        <form onSubmit={handleRegisterAbsence} className="panel-body">
          <p className="mb-3 text-[12px] text-muted">{t.exceptions.registerAbsenceDesc}</p>
          <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-2 xl:grid-cols-4">
            <div>
              <label className="field-label" htmlFor="exception-employee">
                {t.exceptions.selectEmployee}
              </label>
              <select
                id="exception-employee"
                value={selectedEmpId}
                onChange={(e) => setSelectedEmpId(e.target.value)}
                className="field"
                required
              >
                {nonAbsentEmployees.map((emp) => {
                  const count = shifts.filter(
                    (s) =>
                      s.employeeId === emp.id &&
                      s.date === absenceDate &&
                      s.status !== 'completed'
                  ).length;
                  return (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({count} {lang === 'fi' ? 'vuoroa' : 'shifts'})
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label className="field-label" htmlFor="exception-date">
                {t.exceptions.absenceDate}
              </label>
              <input
                id="exception-date"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={absenceDateText}
                placeholder={t.shifts.datePlaceholder}
                onChange={(e) => {
                  const value = e.target.value;
                  setAbsenceDateText(value);
                  setAbsenceDateError(null);
                  const iso = parseEntryDate(value, lang);
                  if (iso) setAbsenceDate(iso);
                }}
                className="field tabular-nums"
                required
                aria-invalid={absenceDateError ? true : undefined}
              />
              {absenceDateError && (
                <p className="mt-1 text-[12px] text-bad">{absenceDateError}</p>
              )}
            </div>

            <div>
              <label className="field-label" htmlFor="exception-reason">
                {t.exceptions.reason}
              </label>
              <select
                id="exception-reason"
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
              <label className="field-label" htmlFor="exception-note">
                {t.exceptions.description}
              </label>
              <input
                id="exception-note"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t.exceptions.descriptionPlaceholder}
                className="field"
              />
            </div>
          </div>
          <div className="mt-3 flex justify-end">
            <button type="submit" disabled={!selectedEmpId} className="btn btn-danger">
              <UserMinus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.exceptions.submitAbsence}</span>
            </button>
          </div>
        </form>
        )}
      </section>

      <section className={`panel overflow-hidden ${currentStep === 2 ? 'is-step-current' : ''}`}>
          <div className="panel-header">
            <h2>{t.exceptions.affectedShiftsTitle}</h2>
            <span className="flex items-center gap-2">
              {currentStep === 2 && <span className="step-pill">{t.exceptions.now}</span>}
              <span className="font-mono text-[12px] tabular-nums text-muted">
                {unassignedShifts.length}
              </span>
            </span>
          </div>
          <p className="border-b border-line px-3.5 py-2 text-[12px] text-muted">
            {t.exceptions.unassignedQueueSubtitle}
          </p>

          {unassignedShifts.length === 0 ? (
            <div className="empty-state">
              <span className="empty-mark text-good">
                <CheckCircle2 className="h-3.5 w-3.5" />
              </span>
              <p className="font-medium text-ink">{t.exceptions.noUnassignedQueue}</p>
            </div>
          ) : (
            <ul className="max-h-72 divide-y divide-[#eef0f2] overflow-y-auto">
              {unassignedShifts.map((shift) => {
                const customer = customers.find((c) => c.id === shift.customerId);
                const origEmp = employees.find((e) => e.id === shift.originalEmployeeId);
                const isSelected = activeShift?.id === shift.id;

                return (
                  <li key={shift.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveShiftId(shift.id);
                        setShowManualReview(false);
                        setOpenManualId(null);
                      }}
                      className={`shift-row ${isSelected ? 'is-current' : ''}`}
                      aria-current={isSelected ? 'true' : undefined}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-mono text-[11px] tabular-nums text-muted">
                            {formatScheduleStamp(shift.date, shift.startTime, shift.endTime, lang)}
                          </p>
                          <p className="mt-0.5 truncate text-[13px] font-medium text-ink">
                            {customer?.name ?? '—'}
                          </p>
                          <p className="truncate text-[12px] text-muted">
                            {localizeTaskName(shift.taskName, lang)}
                            {' · '}
                            {t.skillLabels[shift.requiredSkill] ?? shift.requiredSkill}
                          </p>
                          {origEmp && (
                            <p className="mt-1 text-[11px] text-bad">
                              {t.common.originalEmployee}: {origEmp.name}
                            </p>
                          )}
                        </div>
                        <span className="flex shrink-0 items-center gap-1">
                          <ShiftStatusIndicator status={shift.status} lang={lang} />
                          <ChevronRight className="row-chevron" aria-hidden="true" />
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

      <div className="grid items-start gap-4 lg:grid-cols-12">
        <section
          className={`panel lg:col-span-7 ${currentStep >= 3 ? 'is-step-current' : ''}`}
        >
          <div className="panel-header">
            <h2>{t.exceptions.replacementCandidatesTitle}</h2>
            {currentStep >= 3 && <span className="step-pill">{t.exceptions.now}</span>}
          </div>

          {assignmentNotice && (
            <div className="mx-3.5 mt-3.5 flex items-start gap-2.5 rounded-md border border-[#cfe3d6] bg-good-soft px-3 py-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-good" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium text-ink">
                  {t.exceptions.assignmentDoneTitle}
                </p>
                <p className="mt-0.5 text-[12px] leading-relaxed text-ink-2">
                  {assignmentNotice.count > 1
                    ? t.exceptions.assignmentDoneMany(
                        assignmentNotice.employeeName,
                        assignmentNotice.count
                      )
                    : t.exceptions.assignmentDoneBody(
                        assignmentNotice.employeeName,
                        assignmentNotice.customerName
                      )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAssignmentNotice(null)}
                className="btn btn-quiet btn-sm"
              >
                {t.common.close}
              </button>
            </div>
          )}

          {!activeShift ? (
            <div className="empty-state">
              <p>{t.exceptions.selectShiftPrompt}</p>
            </div>
          ) : (
            <div className="space-y-3 p-3.5">
              <p className="text-[12px] text-muted">
                {t.exceptions.evaluatingFor}{' '}
                <span className="font-medium text-ink">
                  {customers.find((c) => c.id === activeShift.customerId)?.name}
                </span>{' '}
                <span className="font-mono tabular-nums">
                  {formatTimeRange(activeShift.startTime, activeShift.endTime, lang)}
                </span>
                {' · '}
                {t.skillLabels[activeShift.requiredSkill] ?? activeShift.requiredSkill}
              </p>

              {suitableCandidates.length === 0 && (
                <div className="flex items-start gap-2.5 rounded-md border border-[#e7c8c8] bg-bad-soft px-3 py-2.5">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-bad" aria-hidden="true" />
                  <div>
                    <p className="text-[13px] font-medium text-ink">
                      {t.exceptions.noReplacementWarningTitle}
                    </p>
                    <p className="mt-1 text-[12px] leading-relaxed text-ink-2">
                      {t.exceptions.noReplacementWarningBody}
                    </p>
                    <button
                      type="button"
                      onClick={pointAtManualReview}
                      aria-controls="manual-staff-review"
                      className="btn btn-secondary btn-sm mt-2"
                    >
                      {t.exceptions.manualReviewToggle}
                    </button>
                  </div>
                </div>
              )}

              {suitableCandidates.map((cand, index) => (
                <CandidateCard
                  key={cand.employee.id}
                  candidate={cand}
                  customers={customers}
                  lang={lang}
                  preferred={index === 0 && cand.isPreferred}
                  canManualOverride={false}
                  onAssign={() =>
                    confirmReplacement(cand.employee.id, cand.employee.name, false)
                  }
                />
              ))}

              {(suitableCandidates.length === 0 || showManualReview) && (
                <div
                  id="manual-staff-review"
                  ref={manualReviewRef}
                  tabIndex={-1}
                  className={`manual-review space-y-2 border-t border-line pt-3 ${
                    manualPointed ? 'is-pointed' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-[12px] font-medium text-ink">
                      {t.exceptions.manualReviewTitle} ({unsuitableCandidates.length})
                    </h3>
                    <span className="text-[11px] text-muted">{t.exceptions.forceAssignNote}</span>
                  </div>
                  <p className="text-[12px] font-medium text-accent">{t.exceptions.manualReviewHint}</p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {unsuitableCandidates.map((cand) => {
                      const open = openManual?.employee.id === cand.employee.id;
                      return (
                        <button
                          key={cand.employee.id}
                          type="button"
                          aria-expanded={open}
                          onClick={() =>
                            setOpenManualId(open ? null : cand.employee.id)
                          }
                          className={`person-tile ${open ? 'is-open' : ''}`}
                        >
                          <span className="flex items-center gap-1.5">
                            <span
                              className={`status-dot ${availabilityDotClass(cand.employee.availability)}`}
                              aria-hidden="true"
                            />
                            <span className="truncate text-[13px] font-medium text-ink">
                              {cand.employee.name}
                            </span>
                          </span>
                          <span className="mt-1 flex items-center justify-between gap-2 pl-3">
                            <span className="text-[11px] tabular-nums text-muted">
                              {formatTimeRange(cand.employee.workHours.start, cand.employee.workHours.end, lang)}
                            </span>
                            <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-semibold text-accent">
                              {open ? t.common.close : t.exceptions.showPerson}
                              <ChevronDown
                                className={`h-3.5 w-3.5 ${open ? 'rotate-180' : ''}`}
                                aria-hidden="true"
                              />
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {openManual && (
                    <CandidateCard
                      candidate={openManual}
                      customers={customers}
                      lang={lang}
                      preferred={false}
                      canManualOverride={!openManual.isAbsent && openManual.conflicts.length === 0}
                      onAssign={() =>
                        confirmReplacement(openManual.employee.id, openManual.employee.name, true)
                      }
                    />
                  )}
                </div>
              )}

              {suitableCandidates.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowManualReview((prev) => !prev)}
                  className="text-link"
                >
                  {showManualReview
                    ? t.common.close
                    : `${t.exceptions.manualReviewToggle} (${unsuitableCandidates.length})`}
                </button>
              )}
            </div>
          )}
        </section>

        <section className="panel overflow-hidden lg:col-span-5">
          <div className="panel-header">
            <h2>{t.exceptions.activeAbsencesTitle}</h2>
            <span className="font-mono text-[12px] tabular-nums text-muted">{absences.length}</span>
          </div>
          {absences.length === 0 ? (
            <div className="empty-state">
              <p>{t.exceptions.noActiveAbsences}</p>
            </div>
          ) : (
            <ul className="divide-y divide-[#eef0f2]">
              {absences.map((abs) => {
                const emp = employees.find((e) => e.id === abs.employeeId);
                if (!emp) return null;
                return (
                  <li key={abs.id} className="px-3.5 py-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-medium text-ink">{emp.name}</p>
                        <p className="mt-0.5 text-[12px] text-ink-2">
                          <span className="tabular-nums">{formatDisplayDate(abs.date, lang)}</span>
                          {' · '}
                          {t.absenceReason[abs.reason]}
                        </p>
                        <p className="mt-1 truncate text-[12px] text-muted">
                          {abs.description ? localizeText(abs.description, lang) : '—'}
                        </p>
                      </div>
                      <AvailabilityIndicator availability={emp.availability} lang={lang} />
                    </div>
                    {emp.availability === 'absent' && (
                      <button
                        type="button"
                        onClick={() => onRestoreEmployee(emp.id)}
                        className="btn btn-secondary btn-sm mt-2"
                      >
                        <UserCheck className="h-3.5 w-3.5" />
                        {t.exceptions.restoreEmployee}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {shiftPicker && (
        <ShiftChoiceDialog
          employeeName={shiftPicker.employeeName}
          shifts={pickerShifts}
          selectedIds={shiftPicker.selectedIds}
          customers={customers}
          lang={lang}
          reasonFor={(shift) => shiftChoiceReason(shift, shiftPicker.selectedIds)}
          onToggle={(shiftId) =>
            setShiftPicker((current) => {
              if (!current) return current;
              const selected = current.selectedIds.includes(shiftId)
                ? current.selectedIds.filter((id) => id !== shiftId)
                : [...current.selectedIds, shiftId];
              return { ...current, selectedIds: selected };
            })
          }
          onCancel={() => setShiftPicker(null)}
          onConfirm={() =>
            finishReplacement(
              pickerShifts
                .filter((shift) => shiftPicker.selectedIds.includes(shift.id))
                .map((shift) => shift.id),
              shiftPicker.employeeId,
              shiftPicker.employeeName,
              shiftPicker.allowOverride
            )
          }
        />
      )}
    </div>
  );
}

function ShiftChoiceDialog({
  employeeName,
  shifts,
  selectedIds,
  customers,
  lang,
  reasonFor,
  onToggle,
  onCancel,
  onConfirm,
}: {
  employeeName: string;
  shifts: CleaningShift[];
  selectedIds: string[];
  customers: Customer[];
  lang: Language;
  reasonFor: (shift: CleaningShift) => string | null;
  onToggle: (shiftId: string) => void;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const t = translations[lang];
  const blocked = shifts.some(
    (shift) => selectedIds.includes(shift.id) && Boolean(reasonFor(shift))
  );

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [onCancel]);

  return (
    <div
      className="modal-root"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shift-choice-title"
      onMouseDown={onCancel}
    >
      <div className="modal-card" onMouseDown={(event) => event.stopPropagation()}>
        <div className="modal-body">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 id="shift-choice-title">{t.exceptions.chooseShiftsTitle}</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-ink-2">
                {t.exceptions.chooseShiftsBody(employeeName)}
              </p>
            </div>
            <button
              type="button"
              onClick={onCancel}
              className="btn btn-quiet btn-icon"
              aria-label={t.common.cancel}
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <ul className="mt-3 space-y-2">
            {shifts.map((shift) => {
              const selected = selectedIds.includes(shift.id);
              const reason = reasonFor(shift);
              const disabled = !selected && Boolean(reason);
              const customer = customers.find((item) => item.id === shift.customerId);
              return (
                <li key={shift.id}>
                  <label
                    className={`shift-choice ${selected ? 'is-current' : ''} ${
                      disabled ? 'is-disabled' : ''
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="mt-1"
                      checked={selected}
                      disabled={disabled}
                      onChange={() => onToggle(shift.id)}
                    />
                    <span className="min-w-0">
                      <span className="block font-mono text-[11px] tabular-nums text-muted">
                        {formatScheduleStamp(shift.date, shift.startTime, shift.endTime, lang)}
                      </span>
                      <span className="block text-[13px] font-medium text-ink">
                        {customer?.name ?? '—'}
                      </span>
                      <span className="block truncate text-[12px] text-muted">
                        {localizeTaskName(shift.taskName, lang)}
                      </span>
                      {reason && (
                        <span className="mt-1 block text-[12px] leading-relaxed text-bad">
                          {reason}
                        </span>
                      )}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>

          <div className="modal-foot">
            <button type="button" onClick={onCancel} className="btn btn-secondary">
              {t.common.cancel}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={selectedIds.length === 0 || blocked}
              className="btn btn-primary"
            >
              {t.exceptions.chooseShiftsConfirm}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface CandidateCardProps {
  candidate: ReturnType<typeof evaluateReplacementCandidates>[number];
  customers: Customer[];
  lang: Language;
  preferred: boolean;
  canManualOverride: boolean;
  onAssign: () => void;
}

function CandidateCard({
  candidate,
  customers,
  lang,
  preferred,
  canManualOverride,
  onAssign,
}: CandidateCardProps) {
  const t = translations[lang];
  const { employee, isSuitable, suitabilityReasons, unsuitableReasons, existingDayShifts, conflicts } =
    candidate;

  return (
    <article
      className={`rounded-md border bg-white p-3 ${
        isSuitable ? 'border-line' : 'border-line bg-surface-2'
      } ${preferred ? 'ring-1 ring-[#c5d4e8]' : ''}`}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <h4 className="text-[13px] font-medium text-ink">{employee.name}</h4>
            <AvailabilityIndicator availability={employee.availability} lang={lang} />
            {preferred && (
              <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-medium text-accent">
                {t.exceptions.preferredCandidate}
              </span>
            )}
            <span
              className={`text-[11px] font-medium ${isSuitable ? 'text-good' : 'text-bad'}`}
            >
              {isSuitable ? t.exceptions.suitableBadge : t.exceptions.unsuitableBadge}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-muted tabular-nums">
            {formatTimeRange(employee.workHours.start, employee.workHours.end, lang)}
            {' · '}
            {employee.skills.map((s) => t.skillLabels[s] ?? s).join(' · ')}
          </p>
        </div>

        {(isSuitable || canManualOverride) && (
          <button
            type="button"
            onClick={onAssign}
            className={isSuitable ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
          >
            <UserCheck className="h-3.5 w-3.5" />
            <span>{t.exceptions.confirmReplacement}</span>
          </button>
        )}
      </div>

      <ul className="mt-2.5 space-y-1">
        {suitabilityReasons.map((reason) => (
          <li key={reason} className="flex items-start gap-1.5 text-[12px] text-good">
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{reason}</span>
          </li>
        ))}
        {unsuitableReasons.map((reason) => (
          <li key={reason} className="flex items-start gap-1.5 text-[12px] text-bad">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{reason}</span>
          </li>
        ))}
      </ul>

      {conflicts.length > 0 && (
        <div className="mt-2.5 rounded-md bg-warn-soft px-2.5 py-2">
          <p className="text-[11px] font-medium text-warn">{t.exceptions.conflictsHeading}</p>
          <ul className="mt-1 space-y-0.5">
            {conflicts.map((shift) => {
              const name = customers.find((c) => c.id === shift.customerId)?.name ?? '';
              return (
                <li key={shift.id} className="font-mono text-[11px] text-warn tabular-nums">
                  {formatTimeRange(shift.startTime, shift.endTime, lang)}
                  {name ? ` · ${name}` : ''}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <p className="mt-2.5 border-t border-line pt-2 text-[12px] text-ink-2">
        <span className="text-muted">{t.exceptions.existingShiftsToday}: </span>
        {existingDayShifts.length === 0 ? (
          t.exceptions.noOtherShiftsToday
        ) : (
          <span className="tabular-nums">
            {existingDayShifts
              .map((s) => {
                const cName = customers.find((c) => c.id === s.customerId)?.name ?? '';
                return `${formatTimeRange(s.startTime, s.endTime, lang, 'prose')}${cName ? ` (${cName})` : ''}`;
              })
              .join(' · ')}
          </span>
        )}
      </p>
    </article>
  );
}
