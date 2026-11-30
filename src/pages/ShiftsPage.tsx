import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Plus,
  Trash2,
} from 'lucide-react';
import type {
  AbsenceRecord,
  CleaningShift,
  Customer,
  Employee,
  Language,
  NavSection,
  ShiftStatus,
} from '../types/operations';
import { localizeTaskName, localizeText, translations } from '../i18n/translations';
import {
  formatEntryDate,
  formatTimeRange,
  parseEntryDate,
  shiftDateByDays,
  timeToMinutes,
} from '../utils/scheduling';
import { shiftDotClass, ShiftStatusIndicator } from '../components/StatusIndicator';
import { ShiftFormModal } from '../components/ShiftFormModal';
import { ConfirmDialog } from '../components/ConfirmDialog';

interface ShiftsPageProps {
  shifts: CleaningShift[];
  employees: Employee[];
  customers: Customer[];
  absences: AbsenceRecord[];
  todayDate: string;
  lang: Language;
  onSaveShift: (data: Omit<CleaningShift, 'id'>, existingId?: string) => void;
  onDeleteShift: (shiftId: string) => void;
  onChangeShiftStatus: (shiftId: string, status: ShiftStatus) => void;
  onNavigate: (section: NavSection, focusId?: string) => void;
}

export function ShiftsPage({
  shifts,
  employees,
  customers,
  absences,
  todayDate,
  lang,
  onSaveShift,
  onDeleteShift,
  onChangeShiftStatus,
  onNavigate,
}: ShiftsPageProps) {
  const t = translations[lang];

  const [selectedDate, setSelectedDate] = useState<string>(todayDate);
  const [dateText, setDateText] = useState(() => formatEntryDate(todayDate, lang));

  useEffect(() => {
    setDateText(formatEntryDate(selectedDate, lang));
  }, [selectedDate, lang]);

  const commitDateText = () => {
    const iso = parseEntryDate(dateText, lang);
    if (iso) {
      setSelectedDate(iso);
      return;
    }
    setDateText(formatEntryDate(selectedDate, lang));
  };
  const [statusFilter, setStatusFilter] = useState<'all' | ShiftStatus>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [editingShift, setEditingShift] = useState<CleaningShift | null>(null);
  const [deletingShiftId, setDeletingShiftId] = useState<string | null>(null);

  const dayShifts = shifts
    .filter((s) => s.date === selectedDate)
    .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));

  const filteredShifts =
    statusFilter === 'all'
      ? dayShifts
      : dayShifts.filter((s) => s.status === statusFilter);

  const openCreateModal = () => {
    setModalMode('create');
    setEditingShift(null);
    setModalOpen(true);
  };

  const openEditModal = (shift: CleaningShift) => {
    setModalMode('edit');
    setEditingShift(shift);
    setModalOpen(true);
  };

  const filterTabs: Array<{ id: 'all' | ShiftStatus; label: string }> = [
    { id: 'all', label: t.common.all },
    { id: 'planned', label: t.shiftStatus.planned },
    { id: 'in_progress', label: t.shiftStatus.in_progress },
    { id: 'completed', label: t.shiftStatus.completed },
    { id: 'unassigned', label: t.shiftStatus.unassigned },
  ];

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1 className="page-title">{t.shifts.title}</h1>
          <p className="page-lead">{t.shifts.subtitle}</p>
        </div>
        <button type="button" onClick={openCreateModal} className="btn btn-primary">
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.shifts.newShift}</span>
        </button>
      </header>

      <div className="panel flex flex-col gap-3 p-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedDate((d) => shiftDateByDays(d, -1))}
            className="btn btn-secondary btn-icon"
            aria-label={t.common.previousDay}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="relative">
            <Calendar className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-faint" />
            <input
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={dateText}
              placeholder={t.shifts.datePlaceholder}
              aria-label={t.common.date}
              onChange={(e) => setDateText(e.target.value)}
              onBlur={commitDateText}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  commitDateText();
                }
              }}
              className="field w-[9.5rem] pl-8 tabular-nums"
            />
          </div>
          <button
            type="button"
            onClick={() => setSelectedDate((d) => shiftDateByDays(d, 1))}
            className="btn btn-secondary btn-icon"
            aria-label={t.common.nextDay}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setSelectedDate(todayDate)}
            className={selectedDate === todayDate ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
          >
            {t.common.today}
          </button>
        </div>

        <div className="segment" role="group" aria-label={t.shifts.filterByStatus}>
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={statusFilter === tab.id}
              onClick={() => setStatusFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="panel overflow-hidden">
        {filteredShifts.length === 0 ? (
          <div className="empty-state">
            <span className="empty-mark">
              <Calendar className="h-3.5 w-3.5" />
            </span>
            <p className="font-medium text-ink">{t.shifts.noShiftsForDate}</p>
            <div className="mt-3 flex items-center justify-center gap-2">
              {statusFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setStatusFilter('all')}
                  className="btn btn-secondary btn-sm"
                >
                  {t.common.clearFilters}
                </button>
              )}
              <button type="button" onClick={openCreateModal} className="btn btn-primary btn-sm">
                <Plus className="h-3.5 w-3.5" />
                <span>{t.shifts.createFirstShift}</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            <ul className="divide-y divide-line md:hidden">
              {filteredShifts.map((shift) => {
                const customer = customers.find((c) => c.id === shift.customerId);
                const employee = employees.find((e) => e.id === shift.employeeId);
                return (
                  <li key={shift.id} className="px-3.5 py-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-mono text-[11px] tabular-nums text-muted">
                          {formatTimeRange(shift.startTime, shift.endTime, lang)}
                        </p>
                        <p className="truncate text-[13px] font-medium text-ink">
                          {customer?.name ?? '—'}
                        </p>
                        <p className="truncate text-[12px] text-muted">
                          {localizeTaskName(shift.taskName, lang)}
                        </p>
                        <p className={`mt-1 text-[12px] ${employee ? 'text-ink-2' : 'text-warn'}`}>
                          {employee ? employee.name : t.common.unassigned}
                        </p>
                      </div>
                      <ShiftStatusIndicator status={shift.status} lang={lang} />
                    </div>
                    <div className="mt-2 flex items-center justify-end gap-1.5">
                      {!employee && (
                        <button
                          type="button"
                          onClick={() => onNavigate('exceptions', shift.id)}
                          className="btn btn-secondary btn-sm"
                        >
                          <AlertTriangle className="h-3.5 w-3.5 text-warn" />
                          {t.shifts.unassignedWarning}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openEditModal(shift)}
                        className="btn btn-secondary btn-icon btn-sm"
                        aria-label={t.common.edit}
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingShiftId(shift.id)}
                        className="btn btn-secondary btn-icon btn-sm hover:text-bad"
                        aria-label={t.common.delete}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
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
                    <th>{t.common.status}</th>
                    <th className="sticky-end text-right">{t.common.actions}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredShifts.map((shift) => {
                    const customer = customers.find((c) => c.id === shift.customerId);
                    const employee = employees.find((e) => e.id === shift.employeeId);
                    const origEmployee = employees.find(
                      (e) => e.id === shift.originalEmployeeId
                    );

                    return (
                      <tr
                        key={shift.id}
                        className={shift.status === 'unassigned' ? 'is-alert' : undefined}
                      >
                        <td className="font-mono text-[12px] tabular-nums whitespace-nowrap text-ink">
                          {formatTimeRange(shift.startTime, shift.endTime, lang)}
                        </td>
                        <td>
                          <span className="cell-primary">{customer?.name ?? '—'}</span>
                          <span className="cell-meta">
                            {localizeTaskName(shift.taskName, lang)}
                          </span>
                        </td>
                        <td className="hidden max-w-[180px] truncate text-[12px] lg:table-cell">
                          {customer ? localizeText(customer.locationName, lang) : '—'}
                        </td>
                        <td className="whitespace-nowrap">
                          {employee ? (
                            <span className="cell-primary">{employee.name}</span>
                          ) : (
                            <span>
                              <button
                                type="button"
                                onClick={() => onNavigate('exceptions', shift.id)}
                                className="inline-flex items-center gap-1 text-[12px] font-medium text-warn hover:underline"
                              >
                                <AlertTriangle className="h-3.5 w-3.5" />
                                {t.shifts.unassignedWarning}
                              </button>
                              {origEmployee && (
                                <span className="cell-meta">
                                  {t.common.originalEmployee}: {origEmployee.name}
                                </span>
                              )}
                            </span>
                          )}
                        </td>
                        <td className="whitespace-nowrap">
                          {shift.employeeId ? (
                            <span className="inline-flex items-center gap-2">
                            <span className={`status-dot ${shiftDotClass(shift.status)}`} aria-hidden="true" />
                            <select
                              value={shift.status}
                              onChange={(e) =>
                                onChangeShiftStatus(shift.id, e.target.value as ShiftStatus)
                              }
                              aria-label={t.shifts.changeStatus}
                              className="field field-sm"
                            >
                              <option value="planned">{t.shiftStatus.planned}</option>
                              <option value="in_progress">{t.shiftStatus.in_progress}</option>
                              <option value="completed">{t.shiftStatus.completed}</option>
                            </select>
                            </span>
                          ) : (
                            <ShiftStatusIndicator status={shift.status} lang={lang} />
                          )}
                        </td>
                        <td className="sticky-end text-right">
                          <div className="inline-flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => openEditModal(shift)}
                              className="btn btn-secondary btn-icon btn-sm"
                              aria-label={t.common.edit}
                              title={t.common.edit}
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingShiftId(shift.id)}
                              className="btn btn-secondary btn-icon btn-sm hover:text-bad"
                              aria-label={t.common.delete}
                              title={t.common.delete}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      <ShiftFormModal
        open={modalOpen}
        mode={modalMode}
        initialShift={editingShift}
        defaultDate={selectedDate}
        customers={customers}
        employees={employees}
        allShifts={shifts}
        absences={absences}
        todayDate={todayDate}
        lang={lang}
        onSave={onSaveShift}
        onClose={() => setModalOpen(false)}
      />

      <ConfirmDialog
        open={Boolean(deletingShiftId)}
        title={t.shifts.deleteShiftTitle}
        message={t.shifts.deleteShiftConfirm}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        variant="danger"
        onConfirm={() => {
          if (deletingShiftId) {
            onDeleteShift(deletingShiftId);
            setDeletingShiftId(null);
          }
        }}
        onCancel={() => setDeletingShiftId(null)}
      />
    </div>
  );
}
