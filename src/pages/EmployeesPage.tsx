import { useState, useEffect, type FormEvent } from 'react';
import { ChevronRight, Edit2, Phone, Search, UserCheck, UserMinus, X } from 'lucide-react';
import type {
  AbsenceRecord,
  CleaningShift,
  Customer,
  Employee,
  EmployeeAvailability,
  Language,
} from '../types/operations';
import { localizeTaskName, localizeText, textIncludes, toCanonical, translations } from '../i18n/translations';
import { AvailabilityIndicator, ShiftStatusIndicator } from '../components/StatusIndicator';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { formatDisplayDate, formatScheduleStamp, formatTimeRange, timeToMinutes } from '../utils/scheduling';

interface EmployeesPageProps {
  employees: Employee[];
  shifts: CleaningShift[];
  customers: Customer[];
  absences: AbsenceRecord[];
  todayDate: string;
  lang: Language;
  focusedEmployeeId?: string | null;
  onUpdateEmployee: (employee: Employee) => void;
  onOpenMarkAbsent: (employee: Employee) => void;
  onRestoreEmployee: (employeeId: string) => void;
}

export function EmployeesPage({
  employees,
  shifts,
  customers,
  absences,
  todayDate,
  lang,
  focusedEmployeeId,
  onUpdateEmployee,
  onOpenMarkAbsent,
  onRestoreEmployee,
}: EmployeesPageProps) {
  const t = translations[lang];

  const [searchQuery, setSearchQuery] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState<
    'all' | EmployeeAvailability
  >('all');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>(
    focusedEmployeeId ?? employees[0]?.id ?? ''
  );
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [restoreTarget, setRestoreTarget] = useState<Employee | null>(null);

  useEffect(() => {
    if (focusedEmployeeId) {
      setSelectedEmployeeId(focusedEmployeeId);
    }
  }, [focusedEmployeeId]);

  const filteredEmployees = employees.filter((emp) => {
    const matchesStatus =
      availabilityFilter === 'all' || emp.availability === availabilityFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      textIncludes(emp.name, q) ||
      textIncludes(emp.role, q) ||
      emp.skills.some((s) => textIncludes(s, q));
    return matchesStatus && matchesSearch;
  });

  const selectedEmployee =
    employees.find((e) => e.id === selectedEmployeeId) ?? filteredEmployees[0] ?? null;

  const filterTabs: Array<{ id: 'all' | EmployeeAvailability; label: string }> = [
    { id: 'all', label: t.employees.allStatuses },
    { id: 'available', label: t.availability.available },
    { id: 'on_shift', label: t.availability.on_shift },
    { id: 'absent', label: t.availability.absent },
    { id: 'off_duty', label: t.availability.off_duty },
  ];

  const selectedEmployeeShifts = selectedEmployee
    ? shifts
        .filter((s) => s.employeeId === selectedEmployee.id)
        .sort((a, b) => {
          if (a.date !== b.date) return a.date.localeCompare(b.date);
          return timeToMinutes(a.startTime) - timeToMinutes(b.startTime);
        })
    : [];

  const selectedEmployeeAbsences = selectedEmployee
    ? absences.filter((a) => a.employeeId === selectedEmployee.id)
    : [];

  return (
    <div className="page">
      <header>
        <h1 className="page-title">{t.employees.title}</h1>
        <p className="page-lead">{t.employees.subtitle}</p>
      </header>

      <div className="panel flex flex-col gap-3 p-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative max-w-md flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-faint" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.employees.searchPlaceholder}
            className="field pl-8"
          />
        </div>
        <div className="segment" role="group">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={availabilityFilter === tab.id}
              onClick={() => setAvailabilityFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="panel overflow-hidden">
          {filteredEmployees.length === 0 ? (
            <div className="empty-state">
              <p className="font-medium text-ink">{t.common.noResults}</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setAvailabilityFilter('all');
                }}
                className="btn btn-secondary btn-sm mt-3"
              >
                {t.common.clearFilters}
              </button>
            </div>
          ) : (
            <>
              <ul className="divide-y divide-line md:hidden">
                {filteredEmployees.map((emp) => {
                  const isSelected = selectedEmployee?.id === emp.id;
                  return (
                    <li key={emp.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedEmployeeId(emp.id)}
                        className={`flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left ${
                          isSelected ? 'bg-accent-soft/70' : 'hover:bg-surface-2'
                        }`}
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-[13px] font-medium text-ink">
                            {emp.name}
                          </span>
                          <span className="block truncate text-[11px] text-muted">
                            {formatTimeRange(emp.workHours.start, emp.workHours.end, lang)}
                          </span>
                        </span>
                        <span className="flex shrink-0 items-center gap-1">
                          <AvailabilityIndicator availability={emp.availability} lang={lang} />
                          <ChevronRight className="row-chevron" aria-hidden="true" />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <div className="hidden overflow-x-auto md:block">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>{t.common.employee}</th>
                      <th>{t.common.workHours}</th>
                      <th className="hidden lg:table-cell">{t.common.skills}</th>
                      <th>{t.common.status}</th>
                      <th className="text-right">{t.employees.assignedShiftsCount}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEmployees.map((emp) => {
                      const todayCount = shifts.filter(
                        (s) => s.employeeId === emp.id && s.date === todayDate
                      ).length;
                      const isSelected = selectedEmployee?.id === emp.id;
                      return (
                        <tr
                          key={emp.id}
                          onClick={() => setSelectedEmployeeId(emp.id)}
                          className={`is-clickable ${isSelected ? 'is-selected' : ''}`}
                        >
                          <td>
                            <span className="cell-primary">{emp.name}</span>
                            <span className="cell-meta tabular-nums">
                              {emp.id} · {emp.phone}
                            </span>
                          </td>
                          <td className="font-mono text-[12px] tabular-nums whitespace-nowrap">
                            {formatTimeRange(emp.workHours.start, emp.workHours.end, lang)}
                          </td>
                          <td className="hidden max-w-[220px] truncate text-[12px] lg:table-cell">
                            {emp.skills.map((s) => t.skillLabels[s] ?? s).join(' · ')}
                          </td>
                          <td>
                            <AvailabilityIndicator availability={emp.availability} lang={lang} />
                          </td>
                          <td className="text-right font-medium tabular-nums text-ink">
                            {todayCount}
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

        <aside className="panel p-4 xl:sticky xl:top-16">
          {selectedEmployee ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
                <div className="min-w-0">
                  <p className="font-mono text-[11px] text-faint">{selectedEmployee.id}</p>
                  <h2 className="mt-0.5 text-[15px] font-semibold tracking-[-0.02em] text-ink">
                    {selectedEmployee.name}
                  </h2>
                  <p className="text-[12px] text-muted">{localizeText(selectedEmployee.role, lang)}</p>
                </div>
                <AvailabilityIndicator
                  availability={selectedEmployee.availability}
                  lang={lang}
                />
              </div>

              <dl className="space-y-2 text-[13px]">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted">{t.common.phone}</dt>
                  <dd className="flex items-center gap-1.5 font-mono text-[12px] tabular-nums text-ink">
                    <Phone className="h-3.5 w-3.5 text-faint" />
                    {selectedEmployee.phone}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted">{t.common.workHours}</dt>
                  <dd className="font-mono text-[12px] tabular-nums text-ink">
                    {formatTimeRange(selectedEmployee.workHours.start, selectedEmployee.workHours.end, lang)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[12px] text-muted">{t.common.skills}</dt>
                  <dd className="mt-1 text-[12px] leading-relaxed text-ink-2">
                    {selectedEmployee.skills.map((s) => t.skillLabels[s] ?? s).join(' · ')}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-wrap gap-2 border-t border-line pt-3">
                <button
                  type="button"
                  onClick={() => setEditingEmployee(selectedEmployee)}
                  className="btn btn-secondary btn-sm flex-1"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                  {t.employees.editEmployee}
                </button>
                {selectedEmployee.availability === 'absent' ? (
                  <button
                    type="button"
                    onClick={() => setRestoreTarget(selectedEmployee)}
                    className="btn btn-primary btn-sm flex-1"
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    {t.employees.restoreAvailable}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onOpenMarkAbsent(selectedEmployee)}
                    className="btn btn-danger btn-sm flex-1"
                  >
                    <UserMinus className="h-3.5 w-3.5" />
                    {t.employees.markAbsent}
                  </button>
                )}
              </div>

              {selectedEmployeeAbsences.length > 0 && (
                <div className="border-t border-line pt-3">
                  <h3 className="text-[12px] font-medium text-ink">{t.employees.absenceInfo}</h3>
                  <ul className="mt-2 space-y-1.5">
                    {selectedEmployeeAbsences.map((abs) => (
                      <li
                        key={abs.id}
                        className="rounded-md border border-[#e7c8c8] bg-bad-soft px-2.5 py-2 text-[12px]"
                      >
                        <div className="flex items-center justify-between gap-2 font-medium text-bad">
                          <span>{t.absenceReason[abs.reason]}</span>
                          <span className="tabular-nums">{formatDisplayDate(abs.date, lang)}</span>
                        </div>
                        {abs.description && (
                          <p className="mt-1 text-ink-2">{localizeText(abs.description, lang)}</p>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="border-t border-line pt-3">
                <h3 className="text-[12px] font-medium text-ink">
                  {t.employees.scheduledShifts} ({selectedEmployeeShifts.length})
                </h3>
                {selectedEmployeeShifts.length === 0 ? (
                  <p className="mt-2 text-[12px] text-muted">{t.employees.noAssignedShifts}</p>
                ) : (
                  <ul className="mt-2 max-h-64 space-y-1.5 overflow-y-auto">
                    {selectedEmployeeShifts.map((shift) => {
                      const cust = customers.find((c) => c.id === shift.customerId);
                      return (
                        <li key={shift.id} className="rounded-md bg-surface-2 px-2.5 py-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-[12px] font-medium text-ink">
                              {cust?.name}
                            </span>
                            <ShiftStatusIndicator status={shift.status} lang={lang} />
                          </div>
                          <p className="mt-1 text-[11px] text-muted tabular-nums">
                            {localizeTaskName(shift.taskName, lang)} ·{' '}
                            {formatScheduleStamp(shift.date, shift.startTime, shift.endTime, lang)}
                          </p>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          ) : (
            <p className="text-[13px] text-muted">{t.common.noResults}</p>
          )}
        </aside>
      </div>

      {editingEmployee && (
        <EditEmployeeModal
          employee={editingEmployee}
          lang={lang}
          onSave={(updated) => {
            onUpdateEmployee(updated);
            setEditingEmployee(null);
          }}
          onClose={() => setEditingEmployee(null)}
        />
      )}

      <ConfirmDialog
        open={Boolean(restoreTarget)}
        title={t.employees.restoreConfirmTitle}
        message={
          restoreTarget ? t.employees.restoreConfirmMessage(restoreTarget.name) : ''
        }
        confirmLabel={t.employees.restoreAvailable}
        cancelLabel={t.common.cancel}
        variant="primary"
        onConfirm={() => {
          if (restoreTarget) {
            onRestoreEmployee(restoreTarget.id);
            setRestoreTarget(null);
          }
        }}
        onCancel={() => setRestoreTarget(null)}
      />
    </div>
  );
}

interface EditEmployeeModalProps {
  employee: Employee;
  lang: Language;
  onSave: (employee: Employee) => void;
  onClose: () => void;
}

function EditEmployeeModal({ employee, lang, onSave, onClose }: EditEmployeeModalProps) {
  const t = translations[lang];
  const [name, setName] = useState(employee.name);
  const [role, setRole] = useState(employee.role);
  const [phone, setPhone] = useState(employee.phone);
  const [start, setStart] = useState(employee.workHours.start);
  const [end, setEnd] = useState(employee.workHours.end);
  const [skillsText, setSkillsText] = useState(employee.skills.join(', '));
  const [availability, setAvailability] = useState<EmployeeAvailability>(employee.availability);

  useEffect(() => {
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
  }, [onClose]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsedSkills = skillsText
      .split(',')
      .map((s) => toCanonical(s))
      .filter(Boolean);
    onSave({
      ...employee,
      name: name.trim(),
      role: toCanonical(role),
      phone: phone.trim(),
      workHours: { start, end },
      skills: parsedSkills,
      availability,
    });
  };

  return (
    <div className="modal-root" role="dialog" aria-modal="true" onMouseDown={onClose}>
      <div className="modal-card" onMouseDown={(event) => event.stopPropagation()}>
        <div className="modal-head">
          <h3>{t.employees.editEmployee}</h3>
          <button type="button" onClick={onClose} className="btn btn-quiet btn-icon" aria-label={t.common.close}>
            <X className="h-4 w-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="modal-body space-y-3.5">
          <div>
            <label className="field-label" htmlFor="emp-name">{t.employees.nameLabel}</label>
            <input id="emp-name" type="text" value={name} onChange={(e) => setName(e.target.value)} className="field" required />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="emp-role">{t.employees.roleLabel}</label>
              <input id="emp-role" type="text" value={localizeText(role, lang)} onChange={(e) => setRole(e.target.value)} className="field" required />
            </div>
            <div>
              <label className="field-label" htmlFor="emp-phone">{t.employees.phoneLabel}</label>
              <input id="emp-phone" type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className="field tabular-nums" required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="field-label" htmlFor="emp-start">{t.employees.workStartLabel}</label>
              <input id="emp-start" type="time" value={start} onChange={(e) => setStart(e.target.value)} className="field tabular-nums" required />
            </div>
            <div>
              <label className="field-label" htmlFor="emp-end">{t.employees.workEndLabel}</label>
              <input id="emp-end" type="time" value={end} onChange={(e) => setEnd(e.target.value)} className="field tabular-nums" required />
            </div>
          </div>
          <div>
            <label className="field-label" htmlFor="emp-availability">{t.employees.availabilityLabel}</label>
            <select
              id="emp-availability"
              value={availability}
              onChange={(e) => setAvailability(e.target.value as EmployeeAvailability)}
              className="field"
            >
              <option value="available">{t.availability.available}</option>
              <option value="on_shift">{t.availability.on_shift}</option>
              <option value="absent">{t.availability.absent}</option>
              <option value="off_duty">{t.availability.off_duty}</option>
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="emp-skills">{t.employees.skillsLabel}</label>
            <input id="emp-skills" type="text" value={skillsText.split(',').map((skill) => localizeText(skill.trim(), lang)).join(', ')} onChange={(e) => setSkillsText(e.target.value)} className="field" />
          </div>
          <div className="modal-foot">
            <button type="button" onClick={onClose} className="btn btn-secondary">{t.common.cancel}</button>
            <button type="submit" className="btn btn-primary">{t.common.save}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
