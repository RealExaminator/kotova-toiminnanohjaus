import { useState, useEffect, type FormEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Info,
  ShieldAlert,
  UserCheck,
  UserMinus,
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
  timeToMinutes,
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
    shiftId: string,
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
  const [reason, setReason] = useState<AbsenceReason>('sick_leave');
  const [description, setDescription] = useState<string>('');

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
  const [assignmentNotice, setAssignmentNotice] = useState<{
    employeeId: string;
    employeeName: string;
    customerName: string;
    shiftId: string;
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
  const reached = assignmentNotice ? 4 : activeShift ? 3 : 1;

  const handleRegisterAbsence = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedEmpId) return;
    const affectedIds = onMarkAbsent({
      employeeId: selectedEmpId,
      date: absenceDate,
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

  const confirmReplacement = (
    employeeId: string,
    employeeName: string,
    allowOverride: boolean
  ) => {
    if (!activeShift) return;
    const customerName =
      customers.find((c) => c.id === activeShift.customerId)?.name ?? '';
    const ok = onAssignReplacement(activeShift.id, employeeId, allowOverride);
    if (ok) {
      setAssignmentNotice({
        employeeId,
        employeeName,
        customerName,
        shiftId: activeShift.id,
      });
      setShowManualReview(false);
    }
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

      <div className="step-rail" aria-label={t.exceptions.title}>
        {steps.map((step) => (
          <div
            key={step.n}
            className={
              step.n === reached ? 'is-current' : step.n < reached ? 'is-done' : undefined
            }
          >
            <span className="step-index">{step.n}</span>
            <span className="step-label">{step.label}</span>
          </div>
        ))}
      </div>

      <div className="flex items-start gap-2.5 rounded-md border border-line bg-white px-3 py-2.5 text-[12px] text-ink-2">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
        <p>
          <span className="font-medium text-ink">{t.exceptions.demoTipTitle}. </span>
          {t.exceptions.demoTipBody}
        </p>
      </div>

      <section className="panel">
        <div className="panel-header">
          <h2>{t.exceptions.registerAbsenceTitle}</h2>
        </div>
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
                type="date"
                value={absenceDate}
                onChange={(e) => setAbsenceDate(e.target.value)}
                className="field tabular-nums"
                required
              />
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
      </section>

      <section className="panel overflow-hidden">
        <div className="panel-header">
          <h2>{t.exceptions.activeAbsencesTitle}</h2>
          <span className="font-mono text-[12px] tabular-nums text-muted">{absences.length}</span>
        </div>
        {absences.length === 0 ? (
          <div className="empty-state">
            <p>{t.exceptions.noActiveAbsences}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t.common.employee}</th>
                  <th>{t.common.date}</th>
                  <th>{t.exceptions.reason}</th>
                  <th className="hidden md:table-cell">{t.common.notes}</th>
                  <th>{t.common.status}</th>
                  <th className="text-right">{t.common.actions}</th>
                </tr>
              </thead>
              <tbody>
                {absences.map((abs) => {
                  const emp = employees.find((e) => e.id === abs.employeeId);
                  if (!emp) return null;
                  return (
                    <tr key={abs.id}>
                      <td className="cell-primary">{emp.name}</td>
                      <td className="whitespace-nowrap tabular-nums">
                        {formatDisplayDate(abs.date, lang)}
                      </td>
                      <td>{t.absenceReason[abs.reason]}</td>
                      <td className="hidden max-w-[240px] truncate md:table-cell">
                        {abs.description ? localizeText(abs.description, lang) : '—'}
                      </td>
                      <td>
                        <AvailabilityIndicator availability={emp.availability} lang={lang} />
                      </td>
                      <td className="text-right">
                        {emp.availability === 'absent' && (
                          <button
                            type="button"
                            onClick={() => onRestoreEmployee(emp.id)}
                            className="btn btn-secondary btn-sm"
                          >
                            <UserCheck className="h-3.5 w-3.5" />
                            {t.exceptions.restoreEmployee}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="grid items-start gap-4 xl:grid-cols-12">
        <section className="panel overflow-hidden xl:col-span-5">
          <div className="panel-header">
            <h2>{t.exceptions.affectedShiftsTitle}</h2>
            <span className="font-mono text-[12px] tabular-nums text-muted">
              {unassignedShifts.length}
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
            <ul className="max-h-[640px] divide-y divide-[#eef0f2] overflow-y-auto">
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
                      className={`w-full px-3.5 py-3 text-left transition-colors ${
                        isSelected
                          ? 'bg-accent-soft/70'
                          : 'hover:bg-surface-2'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-mono text-[11px] tabular-nums text-muted">
                            {formatDisplayDate(shift.date, lang)} · {shift.startTime}–
                            {shift.endTime}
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

        <section className="panel xl:col-span-7">
          <div className="panel-header">
            <h2>{t.exceptions.replacementCandidatesTitle}</h2>
          </div>

          {assignmentNotice && (
            <div className="mx-3.5 mt-3.5 flex items-start gap-2.5 rounded-md border border-[#cfe3d6] bg-good-soft px-3 py-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-good" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium text-ink">
                  {t.exceptions.assignmentDoneTitle}
                </p>
                <p className="mt-0.5 text-[12px] leading-relaxed text-ink-2">
                  {t.exceptions.assignmentDoneBody(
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
                  {activeShift.startTime}–{activeShift.endTime}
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
                      onClick={() => setShowManualReview((prev) => !prev)}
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
                <div className="space-y-2 border-t border-line pt-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-[12px] font-medium text-ink">
                      {t.exceptions.manualReviewTitle} ({unsuitableCandidates.length})
                    </h3>
                    <span className="text-[11px] text-muted">{t.exceptions.forceAssignNote}</span>
                  </div>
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
                          className={`rounded-md border px-2.5 py-2 text-left ${
                            open
                              ? 'border-accent bg-accent-soft/70'
                              : 'border-line bg-white hover:border-line-strong hover:bg-surface-2'
                          }`}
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
                          <span className="mt-0.5 block pl-3 text-[11px] tabular-nums text-muted">
                            {cand.employee.workHours.start}–{cand.employee.workHours.end}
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
            {employee.workHours.start}–{employee.workHours.end}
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
                  {shift.startTime}–{shift.endTime}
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
                return `${s.startTime}–${s.endTime}${cName ? ` (${cName})` : ''}`;
              })
              .join(' · ')}
          </span>
        )}
      </p>
    </article>
  );
}
