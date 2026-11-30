import { useState } from 'react';
import { CheckCircle2, Edit2, Plus, Search } from 'lucide-react';
import type {
  AbsenceRecord,
  CleaningShift,
  Customer,
  Employee,
  Language,
  ShiftStatus,
} from '../types/operations';
import { localizeTaskName, localizeText, textIncludes, translations } from '../i18n/translations';
import { ShiftStatusIndicator } from '../components/StatusIndicator';
import { ShiftFormModal } from '../components/ShiftFormModal';
import { formatDisplayDate, formatScheduleStamp, formatTimeRange, timeToMinutes } from '../utils/scheduling';

interface TasksPageProps {
  shifts: CleaningShift[];
  employees: Employee[];
  customers: Customer[];
  absences: AbsenceRecord[];
  todayDate: string;
  lang: Language;
  onSaveShift: (data: Omit<CleaningShift, 'id'>, existingId?: string) => void;
  onChangeShiftStatus: (shiftId: string, status: ShiftStatus) => void;
  onMarkTaskCompleted: (shiftId: string) => void;
}

export function TasksPage({
  shifts,
  employees,
  customers,
  absences,
  todayDate,
  lang,
  onSaveShift,
  onChangeShiftStatus,
  onMarkTaskCompleted,
}: TasksPageProps) {
  const t = translations[lang];
  const [searchQuery, setSearchQuery] = useState('');
  const [dateScope, setDateScope] = useState<'today' | 'all'>('today');
  const [statusFilter, setStatusFilter] = useState<'all' | ShiftStatus>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [editingShift, setEditingShift] = useState<CleaningShift | null>(null);

  const filteredTasks = shifts
    .filter((shift) => {
      if (dateScope === 'today' && shift.date !== todayDate) return false;
      if (statusFilter !== 'all' && shift.status !== statusFilter) return false;
      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      const cust = customers.find((c) => c.id === shift.customerId);
      const emp = employees.find((e) => e.id === shift.employeeId);
      return (
        textIncludes(shift.taskName, q) ||
        textIncludes(shift.instructions, q) ||
        (cust ? textIncludes(cust.name, q) || textIncludes(cust.locationName, q) : false) ||
        (emp ? textIncludes(emp.name, q) : false)
      );
    })
    .sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return timeToMinutes(a.startTime) - timeToMinutes(b.startTime);
    });

  const statusTabs: Array<{ id: 'all' | ShiftStatus; label: string }> = [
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
          <h1 className="page-title">{t.tasks.title}</h1>
          <p className="page-lead">{t.tasks.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setModalMode('create');
            setEditingShift(null);
            setModalOpen(true);
          }}
          className="btn btn-primary"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.tasks.newTask}</span>
        </button>
      </header>

      <div className="panel flex flex-col gap-3 p-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative max-w-sm flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-faint" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.tasks.searchPlaceholder}
              className="field pl-8"
            />
          </div>
          <div className="segment" role="group">
            <button
              type="button"
              aria-pressed={dateScope === 'today'}
              onClick={() => setDateScope('today')}
            >
              {t.tasks.todayOnly}
            </button>
            <button
              type="button"
              aria-pressed={dateScope === 'all'}
              onClick={() => setDateScope('all')}
            >
              {t.tasks.allDates}
            </button>
          </div>
        </div>
        <div className="segment" role="group" aria-label={t.shifts.filterByStatus}>
          {statusTabs.map((tab) => (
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

      {filteredTasks.length === 0 ? (
        <div className="panel">
          <div className="empty-state">
            <p className="font-medium text-ink">{t.tasks.noTasksFound}</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
                setDateScope('all');
              }}
              className="btn btn-secondary btn-sm mt-3"
            >
              {t.common.clearFilters}
            </button>
          </div>
        </div>
      ) : (
        <div className="panel overflow-hidden">
          <ul className="divide-y divide-line lg:hidden">
            {filteredTasks.map((task) => {
              const customer = customers.find((c) => c.id === task.customerId);
              const employee = employees.find((e) => e.id === task.employeeId);
              return (
                <li key={task.id} className="px-3.5 py-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] tabular-nums text-muted">
                        {formatScheduleStamp(task.date, task.startTime, task.endTime, lang)}
                      </p>
                      <p className="truncate text-[13px] font-medium text-ink">
                        {localizeTaskName(task.taskName, lang)}
                      </p>
                      <p className="truncate text-[12px] text-muted">
                        {customer?.name ?? '—'} · {employee ? employee.name : t.common.unassigned}
                      </p>
                    </div>
                    <ShiftStatusIndicator status={task.status} lang={lang} />
                  </div>
                  {task.instructions && (
                    <p className="mt-2 text-[12px] leading-relaxed text-ink-2">{localizeText(task.instructions, lang)}</p>
                  )}
                  <TaskActions
                    task={task}
                    lang={lang}
                    onChangeShiftStatus={onChangeShiftStatus}
                    onMarkTaskCompleted={onMarkTaskCompleted}
                    onEdit={() => {
                      setModalMode('edit');
                      setEditingShift(task);
                      setModalOpen(true);
                    }}
                  />
                </li>
              );
            })}
          </ul>

          <div className="hidden overflow-x-auto lg:block">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t.common.time}</th>
                  <th>{t.tasks.taskTitle}</th>
                  <th>{t.common.customer}</th>
                  <th>{t.common.employee}</th>
                  <th>{t.common.status}</th>
                  <th className="text-right">{t.common.actions}</th>
                </tr>
              </thead>
              <tbody>
                {filteredTasks.map((task) => {
                  const customer = customers.find((c) => c.id === task.customerId);
                  const employee = employees.find((e) => e.id === task.employeeId);
                  return (
                    <tr key={task.id} className={task.status === 'unassigned' ? 'is-alert' : undefined}>
                      <td className="whitespace-nowrap">
                        <span className="font-mono text-[12px] tabular-nums text-ink">
                          {formatTimeRange(task.startTime, task.endTime, lang)}
                        </span>
                        <span className="cell-meta">{formatDisplayDate(task.date, lang, 'schedule')}</span>
                      </td>
                      <td>
                        <span className="cell-primary">{localizeTaskName(task.taskName, lang)}</span>
                        <span className="cell-meta">
                          {t.skillLabels[task.requiredSkill] ?? task.requiredSkill}
                        </span>
                      </td>
                      <td>
                        <span className="cell-primary font-normal">{customer?.name ?? '—'}</span>
                        <span className="cell-meta">{customer ? localizeText(customer.locationName, lang) : ''}</span>
                      </td>
                      <td className={employee ? '' : 'font-medium text-warn'}>
                        {employee ? employee.name : t.common.unassigned}
                      </td>
                      <td>
                        <ShiftStatusIndicator status={task.status} lang={lang} />
                      </td>
                      <td className="text-right">
                        <TaskActions
                          task={task}
                          lang={lang}
                          compact
                          onChangeShiftStatus={onChangeShiftStatus}
                          onMarkTaskCompleted={onMarkTaskCompleted}
                          onEdit={() => {
                            setModalMode('edit');
                            setEditingShift(task);
                            setModalOpen(true);
                          }}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ShiftFormModal
        open={modalOpen}
        mode={modalMode}
        initialShift={editingShift}
        defaultDate={todayDate}
        customers={customers}
        employees={employees}
        allShifts={shifts}
        absences={absences}
        todayDate={todayDate}
        lang={lang}
        onSave={onSaveShift}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}

function TaskActions({
  task,
  lang,
  compact = false,
  onChangeShiftStatus,
  onMarkTaskCompleted,
  onEdit,
}: {
  task: CleaningShift;
  lang: Language;
  compact?: boolean;
  onChangeShiftStatus: (shiftId: string, status: ShiftStatus) => void;
  onMarkTaskCompleted: (shiftId: string) => void;
  onEdit: () => void;
}) {
  const t = translations[lang];
  return (
    <div className={`flex flex-wrap items-center gap-1.5 ${compact ? 'justify-end' : 'mt-2.5'}`}>
      {task.employeeId && (
        <select
          value={task.status}
          onChange={(e) => onChangeShiftStatus(task.id, e.target.value as ShiftStatus)}
          className="field field-sm"
          aria-label={t.shifts.changeStatus}
        >
          <option value="planned">{t.shiftStatus.planned}</option>
          <option value="in_progress">{t.shiftStatus.in_progress}</option>
          <option value="completed">{t.shiftStatus.completed}</option>
        </select>
      )}
      <button type="button" onClick={onEdit} className="btn btn-secondary btn-sm">
        <Edit2 className="h-3.5 w-3.5" />
        {t.common.edit}
      </button>
      {task.status !== 'completed' && task.employeeId && (
        <button
          type="button"
          onClick={() => onMarkTaskCompleted(task.id)}
          className="btn btn-primary btn-sm"
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          {compact ? t.tasks.completeTask : t.common.markCompleted}
        </button>
      )}
    </div>
  );
}
