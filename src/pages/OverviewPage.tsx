import { useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronRight, UserMinus } from 'lucide-react';
import type {
  AbsenceRecord,
  CleaningShift,
  Customer,
  Employee,
  EmployeeAvailability,
  Language,
  NavSection,
} from '../types/operations';
import { localizeTaskName, localizeText, translations } from '../i18n/translations';
import {
  availabilityDotClass,
  ShiftStatusIndicator,
} from '../components/StatusIndicator';
import { formatDisplayDate, timeToMinutes } from '../utils/scheduling';

interface OverviewPageProps {
  employees: Employee[];
  customers: Customer[];
  shifts: CleaningShift[];
  absences: AbsenceRecord[];
  todayDate: string;
  lang: Language;
  onNavigate: (section: NavSection, focusId?: string) => void;
  onOpenMarkAbsent: (employee?: Employee) => void;
}

type RosterFilter = 'all' | 'working' | 'available' | 'absent' | 'unassigned';

const availabilityRank: Record<EmployeeAvailability, number> = {
  absent: 0,
  on_shift: 1,
  available: 2,
  off_duty: 3,
};

export function OverviewPage({
  employees,
  customers,
  shifts,
  absences,
  todayDate,
  lang,
  onNavigate,
  onOpenMarkAbsent,
}: OverviewPageProps) {
  const t = translations[lang];
  const [rosterFilter, setRosterFilter] = useState<RosterFilter>('all');

  const todayShifts = shifts
    .filter((s) => s.date === todayDate)
    .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));

  const inProgressCount = todayShifts.filter((s) => s.status === 'in_progress').length;
  const completedCount = todayShifts.filter((s) => s.status === 'completed').length;
  const unassignedToday = todayShifts.filter((s) => s.status === 'unassigned');
  const coverage =
    todayShifts.length === 0 ? 0 : Math.round((completedCount / todayShifts.length) * 100);

  const absentEmployeesToday = employees.filter(
    (emp) =>
      emp.availability === 'absent' ||
      absences.some((abs) => abs.employeeId === emp.id && abs.date === todayDate)
  );

  const workingTodayIds = new Set(
    todayShifts.map((s) => s.employeeId).filter((id): id is string => Boolean(id))
  );
  const availableCount = employees.filter((e) => e.availability === 'available').length;
  const openExceptionsCount = unassignedToday.length + absentEmployeesToday.length;

  const unassignedEmployeeIds = new Set(
    unassignedToday
      .map((shift) => shift.originalEmployeeId)
      .filter((id): id is string => Boolean(id))
  );

  const roster = [...employees].sort(
    (a, b) => availabilityRank[a.availability] - availabilityRank[b.availability]
  );

  const filteredRoster = roster.filter((emp) => {
    if (rosterFilter === 'working') return workingTodayIds.has(emp.id);
    if (rosterFilter === 'available') return emp.availability === 'available';
    if (rosterFilter === 'absent') return absentEmployeesToday.some((person) => person.id === emp.id);
    if (rosterFilter === 'unassigned') return unassignedEmployeeIds.has(emp.id);
    return true;
  });

  const availabilityFilters: Array<{ id: RosterFilter; label: string; value: number }> = [
    { id: 'working', label: t.dashboard.workingToday, value: workingTodayIds.size },
    { id: 'available', label: t.availability.available, value: availableCount },
    { id: 'absent', label: t.availability.absent, value: absentEmployeesToday.length },
    { id: 'unassigned', label: t.shiftStatus.unassigned, value: unassignedToday.length },
  ];

  const summary = [
    {
      label: t.dashboard.dailyShifts,
      value: todayShifts.length,
      hint:
        unassignedToday.length > 0
          ? `${unassignedToday.length} ${t.shiftStatus.unassigned.toLowerCase()}`
          : undefined,
      tone: 'default' as const,
      onClick: () => onNavigate('shifts'),
    },
    {
      label: t.dashboard.inProgressJobs,
      value: inProgressCount,
      hint: undefined,
      tone: 'default' as const,
      onClick: () => onNavigate('tasks'),
    },
    {
      label: t.dashboard.completedJobs,
      value: completedCount,
      hint: todayShifts.length > 0 ? `${coverage}%` : undefined,
      tone: 'default' as const,
      onClick: () => onNavigate('tasks'),
    },
    {
      label: t.dashboard.openExceptions,
      value: openExceptionsCount,
      hint:
        absentEmployeesToday.length > 0
          ? `${absentEmployeesToday.length} ${t.availability.absent.toLowerCase()}`
          : undefined,
      tone: openExceptionsCount > 0 ? ('alert' as const) : ('default' as const),
      onClick: () => onNavigate('exceptions'),
    },
  ];

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">{formatDisplayDate(todayDate, lang)}</p>
          <h1 className="page-title mt-1">{t.dashboard.title}</h1>
          <p className="page-lead">{t.dashboard.subtitle}</p>
        </div>
        <div className="page-actions">
          <button type="button" onClick={() => onOpenMarkAbsent()} className="btn btn-secondary">
            <UserMinus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.dashboard.quickMarkAbsence}</span>
          </button>
          <button type="button" onClick={() => onNavigate('exceptions')} className="btn btn-primary">
            <span>{t.dashboard.resolveInExceptions}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </header>

      <section className="panel">
        <div className="grid grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-line">
          {summary.map((item, index) => (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className={`stat-link px-4 py-3 text-left ${
                index < 2 ? 'border-b border-line lg:border-b-0' : ''
              } ${index % 2 === 0 ? 'border-r border-line lg:border-r-0' : ''}`}
            >
              <span className="flex items-start justify-between gap-2">
                <p className="text-[11px] font-medium uppercase tracking-[0.04em] text-muted">
                  {item.label}
                </p>
                <ChevronRight className="stat-link-icon" aria-hidden="true" />
              </span>
              <p
                className={`mt-1 text-[1.65rem] font-semibold leading-none tracking-[-0.03em] tabular-nums ${
                  item.tone === 'alert' ? 'text-warn' : 'text-ink'
                }`}
              >
                {item.value}
              </p>
              <p className="mt-1.5 h-4 text-[12px] text-muted">{item.hint ?? ''}</p>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3 border-t border-line px-4 py-2">
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-[#e8eaee]">
            <div
              className="h-full rounded-full bg-accent transition-[width] duration-300"
              style={{ width: `${coverage}%` }}
            />
          </div>
          <span className="shrink-0 text-[11px] text-muted tabular-nums">
            {t.dashboard.coverageLabel} {completedCount}/{todayShifts.length}
          </span>
        </div>
      </section>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section className="panel overflow-hidden">
          <div className="panel-header">
            <h2>{t.dashboard.todayAssignmentsTitle}</h2>
            <button type="button" onClick={() => onNavigate('shifts')} className="text-link">
              {t.common.viewAll}
            </button>
          </div>

          {todayShifts.length === 0 ? (
            <div className="empty-state">
              <p>{t.dashboard.noShiftsToday}</p>
            </div>
          ) : (
            <>
              <ul className="divide-y divide-line-strong md:hidden">
                {todayShifts.map((shift) => {
                  const customer = customers.find((c) => c.id === shift.customerId);
                  const employee = employees.find((e) => e.id === shift.employeeId);
                  return (
                    <li key={shift.id}>
                      <button
                        type="button"
                        onClick={() =>
                          shift.status === 'unassigned'
                            ? onNavigate('exceptions', shift.id)
                            : onNavigate('shifts')
                        }
                        className={`flex w-full items-start justify-between gap-3 px-3.5 py-2.5 text-left ${
                          shift.status === 'unassigned' ? 'bg-[#fffaf5]' : 'hover:bg-surface-2'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-medium text-ink">
                            {customer?.name ?? '—'}
                          </p>
                          <p className="truncate text-[12px] text-muted">
                            {localizeTaskName(shift.taskName, lang)}
                            {' · '}
                            {employee ? employee.name : t.common.unassigned}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-start gap-1.5">
                          <span className="flex flex-col items-end gap-1">
                            <span className="font-mono text-[11px] text-ink-2 tabular-nums">
                              {shift.startTime}–{shift.endTime}
                            </span>
                            <ShiftStatusIndicator status={shift.status} lang={lang} />
                          </span>
                          <ChevronRight className="row-chevron mt-0.5" aria-hidden="true" />
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>

              <div className="hidden overflow-x-auto md:block">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>{t.common.time}</th>
                      <th>{t.common.customer}</th>
                      <th className="hidden lg:table-cell">{t.common.location}</th>
                      <th>{t.common.employee}</th>
                      <th className="text-right">{t.common.status}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {todayShifts.map((shift) => {
                      const customer = customers.find((c) => c.id === shift.customerId);
                      const employee = employees.find((e) => e.id === shift.employeeId);
                      return (
                        <tr
                          key={shift.id}
                          onClick={() =>
                            shift.status === 'unassigned'
                              ? onNavigate('exceptions', shift.id)
                              : onNavigate('shifts')
                          }
                          className={`is-clickable ${
                            shift.status === 'unassigned' ? 'is-alert' : ''
                          }`}
                        >
                          <td className="font-mono text-[12px] tabular-nums whitespace-nowrap text-ink">
                            {shift.startTime}–{shift.endTime}
                          </td>
                          <td>
                            <span className="cell-primary">{customer?.name ?? '—'}</span>
                            <span className="cell-meta">
                              {localizeTaskName(shift.taskName, lang)}
                            </span>
                          </td>
                          <td className="hidden text-[12px] lg:table-cell">
                            {customer ? localizeText(customer.locationName, lang) : '—'}
                          </td>
                          <td className={employee ? 'text-ink' : 'font-medium text-warn'}>
                            {employee ? employee.name : t.common.unassigned}
                          </td>
                          <td className="text-right">
                            <span className="inline-flex items-center justify-end gap-1.5">
                              <ShiftStatusIndicator status={shift.status} lang={lang} />
                              <ChevronRight className="row-chevron" aria-hidden="true" />
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>

        <div className="space-y-4">
          <section className="panel overflow-hidden">
            <div className="panel-header">
              <h2>{t.dashboard.availabilityTitle}</h2>
              <button
                type="button"
                aria-pressed={rosterFilter === 'all'}
                onClick={() => setRosterFilter('all')}
                className={`filter-chip ${rosterFilter === 'all' ? 'is-on' : ''}`}
              >
                {t.common.viewAll}
              </button>
            </div>
            <div className="grid grid-cols-2 border-b border-line" role="group" aria-label={t.dashboard.availabilityTitle}>
              {availabilityFilters.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={rosterFilter === item.id}
                  onClick={() =>
                    setRosterFilter((current) => (current === item.id ? 'all' : item.id))
                  }
                  className={`filter-stat ${rosterFilter === item.id ? 'is-on' : ''} ${
                    index % 2 === 0 ? 'border-r border-line' : ''
                  } ${index < 2 ? 'border-b border-line' : ''}`}
                >
                  <span className="text-[11px] leading-snug text-muted">{item.label}</span>
                  <span className="text-[13px] font-semibold tabular-nums text-ink">{item.value}</span>
                </button>
              ))}
            </div>
            {filteredRoster.length === 0 ? (
              <div className="empty-state">
                <p>{t.common.noResults}</p>
              </div>
            ) : (
            <ul className="max-h-[280px] overflow-y-auto">
              {filteredRoster.map((emp) => (
                <li key={emp.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate('employees', emp.id)}
                    className="roster-row"
                  >
                    <span
                      className={`status-dot ${availabilityDotClass(emp.availability)}`}
                      aria-hidden="true"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium text-ink">
                        {emp.name}
                      </span>
                      <span className="block truncate text-[11px] text-muted">
                        {localizeText(emp.role, lang)}
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-[11px] text-muted tabular-nums">
                      {emp.workHours.start}–{emp.workHours.end}
                    </span>
                    <ChevronRight className="row-chevron" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
            )}
          </section>

          <section className="panel overflow-hidden">
            <div className="panel-header">
              <h2>{t.dashboard.exceptionsPanelTitle}</h2>
              <button
                type="button"
                onClick={() => onNavigate('exceptions')}
                className="text-link"
              >
                {t.dashboard.resolveInExceptions}
              </button>
            </div>

            {openExceptionsCount === 0 ? (
              <div className="empty-state">
                <span className="empty-mark text-good">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                </span>
                <p className="font-medium text-ink">{t.dashboard.allClearTitle}</p>
                <p className="mt-1 max-w-[16rem] text-[12px]">{t.dashboard.allClearSubtitle}</p>
              </div>
            ) : (
              <ul className="divide-y divide-line-strong">
                {unassignedToday.map((shift) => {
                  const cust = customers.find((c) => c.id === shift.customerId);
                  const origEmp = employees.find((e) => e.id === shift.originalEmployeeId);
                  return (
                    <li key={shift.id}>
                      <button
                        type="button"
                        onClick={() => onNavigate('exceptions', shift.id)}
                        className="flex w-full items-start justify-between gap-3 border-l-2 border-l-[#c56a12] px-3.5 py-2.5 text-left hover:bg-[#fffaf5]"
                      >
                        <span className="min-w-0">
                          <span className="block text-[11px] font-medium text-warn">
                            {t.dashboard.unassignedShiftLabel}
                          </span>
                          <span className="block truncate text-[13px] font-medium text-ink">
                            {cust?.name}
                          </span>
                          <span className="block truncate text-[11px] text-muted">
                            {cust ? localizeText(cust.locationName, lang) : ''}
                            {origEmp ? ` · ${origEmp.name}` : ''}
                          </span>
                        </span>
                        <span className="flex shrink-0 items-center gap-1">
                          <span className="font-mono text-[11px] text-warn tabular-nums">
                            {shift.startTime}–{shift.endTime}
                          </span>
                          <ChevronRight className="row-chevron" aria-hidden="true" />
                        </span>
                      </button>
                    </li>
                  );
                })}

                {absentEmployeesToday.map((emp) => {
                  const abs = absences.find(
                    (a) => a.employeeId === emp.id && a.date === todayDate
                  );
                  return (
                    <li key={emp.id}>
                      <button
                        type="button"
                        onClick={() => onNavigate('employees', emp.id)}
                        className="flex w-full items-start justify-between gap-3 border-l-2 border-l-[#b42318] px-3.5 py-2.5 text-left hover:bg-bad-soft/40"
                      >
                        <span className="min-w-0">
                          <span className="block text-[11px] font-medium text-bad">
                            {t.dashboard.absenceAlertLabel}
                          </span>
                          <span className="block truncate text-[13px] font-medium text-ink">
                            {emp.name}
                          </span>
                          {abs?.description && (
                            <span className="block truncate text-[11px] text-muted">
                              {localizeText(abs.description, lang)}
                            </span>
                          )}
                        </span>
                        <span className="flex shrink-0 items-center gap-1 text-[11px] text-bad">
                          <span>{abs ? t.absenceReason[abs.reason] : t.availability.absent}</span>
                          <ChevronRight className="row-chevron" aria-hidden="true" />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
