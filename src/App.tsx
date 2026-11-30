import { useState, useEffect, useCallback } from 'react';
import type {
  AbsenceReason,
  AbsenceRecord,
  CleaningShift,
  Customer,
  Employee,
  Language,
  NavSection,
  OperationsState,
  ShiftStatus,
  ToastMessage,
} from './types/operations';
import { getOffsetDateString } from './data/seedData';
import {
  loadOperationsState,
  resetOperationsState,
  saveOperationsState,
} from './utils/storage';
import {
  evaluateReplacementCandidates,
  validateShiftAssignment,
} from './utils/scheduling';
import { translations } from './i18n/translations';
import { Layout } from './components/Layout';
import { ToastContainer } from './components/ToastContainer';
import { ConfirmDialog } from './components/ConfirmDialog';
import { MarkAbsentModal } from './components/MarkAbsentModal';
import { OverviewPage } from './pages/OverviewPage';
import { ShiftsPage } from './pages/ShiftsPage';
import { EmployeesPage } from './pages/EmployeesPage';
import { CustomersPage } from './pages/CustomersPage';
import { TasksPage } from './pages/TasksPage';
import { ExceptionsPage } from './pages/ExceptionsPage';

export default function App() {
  const todayDate = getOffsetDateString(0);

  const [state, setState] = useState<OperationsState>(() => loadOperationsState());
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [focusedShiftId, setFocusedShiftId] = useState<string | null>(null);
  const [focusedEmployeeId, setFocusedEmployeeId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [markAbsentTarget, setMarkAbsentTarget] = useState<{
    open: boolean;
    employee: Employee | null;
  }>({ open: false, employee: null });

  const lang = state.language ?? 'en';
  const t = translations[lang];

  useEffect(() => {
    saveOperationsState(state);
  }, [state]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title =
      lang === 'fi'
        ? 'Kotova Toiminnanohjaus — Siivousvuorojen hallinta'
        : 'Kotova Operations — Cleaning Shift Management';
  }, [lang]);

  const addToast = useCallback(
    (type: ToastMessage['type'], message: string) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, type, message }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4500);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleNavigate = (section: NavSection, focusId?: string) => {
    setActiveSection(section);
    if (section === 'exceptions') {
      setFocusedShiftId(focusId ?? null);
    } else if (section === 'employees') {
      setFocusedEmployeeId(focusId ?? null);
    }
  };

  const handleLanguageChange = (nextLang: Language) => {
    setState((prev) => ({ ...prev, language: nextLang }));
  };

  const handleMarkAbsent = (params: {
    employeeId: string;
    date: string;
    reason: AbsenceReason;
    description: string;
  }): string[] => {
    const emp = state.employees.find((e) => e.id === params.employeeId);
    if (!emp) return [];

    const newAbsenceId = `ABS-${Date.now().toString().slice(-5)}`;
    const newAbsence: AbsenceRecord = {
      id: newAbsenceId,
      employeeId: params.employeeId,
      date: params.date,
      reason: params.reason,
      description: params.description,
      createdAt: new Date().toISOString(),
    };

    const affectedShiftIds: string[] = [];

    const nextShifts = state.shifts.map((shift) => {
      if (
        shift.employeeId === params.employeeId &&
        shift.date === params.date &&
        shift.status !== 'completed'
      ) {
        affectedShiftIds.push(shift.id);
        return {
          ...shift,
          employeeId: null,
          originalEmployeeId: params.employeeId,
          absenceId: newAbsenceId,
          status: 'unassigned' as ShiftStatus,
        };
      }
      return shift;
    });

    const nextEmployees = state.employees.map((e) => {
      if (e.id === params.employeeId && params.date === todayDate) {
        return { ...e, availability: 'absent' as const };
      }
      return e;
    });

    const nextAbsences = [newAbsence, ...state.absences];

    setState((prev) => ({
      ...prev,
      employees: nextEmployees,
      shifts: nextShifts,
      absences: nextAbsences,
    }));

    addToast(
      'info',
      t.toasts.employeeMarkedAbsent(emp.name, affectedShiftIds.length)
    );

    // Check if any newly affected shift has zero suitable replacements
    const anyWithoutReplacement = affectedShiftIds.some((id) => {
      const s = nextShifts.find((item) => item.id === id);
      if (!s) return false;
      const candidates = evaluateReplacementCandidates(
        s,
        nextEmployees,
        nextShifts,
        nextAbsences,
        todayDate,
        lang
      );
      return !candidates.some((c) => c.isSuitable);
    });

    if (anyWithoutReplacement) {
      addToast('warning', t.toasts.noSuitableReplacement);
    }

    return affectedShiftIds;
  };

  const handleRestoreEmployee = (employeeId: string) => {
    const emp = state.employees.find((e) => e.id === employeeId);
    if (!emp) return;

    const hasInProgressToday = state.shifts.some(
      (s) =>
        s.employeeId === employeeId &&
        s.date === todayDate &&
        s.status === 'in_progress'
    );

    setState((prev) => ({
      ...prev,
      employees: prev.employees.map((e) =>
        e.id === employeeId
          ? {
              ...e,
              availability: hasInProgressToday ? 'on_shift' : 'available',
            }
          : e
      ),
      absences: prev.absences.filter(
        (a) => !(a.employeeId === employeeId && a.date === todayDate)
      ),
    }));

    addToast('success', t.toasts.employeeRestored(emp.name));
  };

  const handleAssignReplacement = (
    shiftIds: string[],
    employeeId: string,
    allowOverrideConstraints = false
  ): boolean => {
    const employee = state.employees.find((e) => e.id === employeeId);
    if (!employee || shiftIds.length === 0) return false;

    let working = state.shifts;
    for (const shiftId of shiftIds) {
      const shift = working.find((s) => s.id === shiftId);
      if (!shift) return false;
      const validation = validateShiftAssignment(
        {
          date: shift.date,
          startTime: shift.startTime,
          endTime: shift.endTime,
          customerId: shift.customerId,
          taskName: shift.taskName,
          employeeId,
        },
        working,
        state.employees,
        state.customers,
        state.absences,
        todayDate,
        lang,
        shift.id,
        { allowOverrideConstraints }
      );
      if (!validation.valid) {
        addToast('error', validation.error ?? t.toasts.shiftOverlapError);
        return false;
      }
      working = working.map((s) =>
        s.id === shiftId
          ? { ...s, employeeId, status: 'planned' as ShiftStatus, absenceId: null }
          : s
      );
    }

    const coversToday = state.shifts.some(
      (shift) => shiftIds.includes(shift.id) && shift.date === todayDate
    );

    setState((prev) => ({
      ...prev,
      shifts: prev.shifts.map((s) =>
        shiftIds.includes(s.id)
          ? {
              ...s,
              employeeId,
              status: 'planned',
              absenceId: null,
            }
          : s
      ),
      employees: prev.employees.map((e) =>
        e.id === employeeId && coversToday && e.availability === 'available'
          ? { ...e, availability: 'on_shift' }
          : e
      ),
    }));

    addToast('success', t.toasts.shiftReassigned(employee.name, shiftIds.length));
    return true;
  };

  const handleSaveShift = (
    shiftData: Omit<CleaningShift, 'id'>,
    existingId?: string
  ) => {
    if (existingId) {
      setState((prev) => ({
        ...prev,
        shifts: prev.shifts.map((s) =>
          s.id === existingId ? { ...shiftData, id: existingId } : s
        ),
      }));
    } else {
      const newShift: CleaningShift = {
        ...shiftData,
        id: `SHF-${Date.now().toString().slice(-5)}`,
      };
      setState((prev) => ({
        ...prev,
        shifts: [...prev.shifts, newShift],
      }));
    }
    addToast('success', t.toasts.shiftSaved);
  };

  const handleDeleteShift = (shiftId: string) => {
    setState((prev) => ({
      ...prev,
      shifts: prev.shifts.filter((s) => s.id !== shiftId),
    }));
    addToast('info', t.toasts.shiftDeleted);
  };

  const handleChangeShiftStatus = (shiftId: string, status: ShiftStatus) => {
    setState((prev) => ({
      ...prev,
      shifts: prev.shifts.map((s) => (s.id === shiftId ? { ...s, status } : s)),
    }));
    addToast(
      'success',
      status === 'completed' ? t.toasts.taskCompleted : t.toasts.shiftSaved
    );
  };

  const handleMarkTaskCompleted = (shiftId: string) => {
    setState((prev) => ({
      ...prev,
      shifts: prev.shifts.map((s) =>
        s.id === shiftId ? { ...s, status: 'completed' } : s
      ),
    }));
    addToast('success', t.toasts.taskCompleted);
  };

  const handleUpdateEmployee = (updated: Employee) => {
    setState((prev) => ({
      ...prev,
      employees: prev.employees.map((e) => (e.id === updated.id ? updated : e)),
    }));
    addToast('success', t.toasts.employeeSaved);
  };

  const handleUpdateCustomer = (updated: Customer) => {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) => (c.id === updated.id ? updated : c)),
    }));
    addToast('success', t.toasts.customerSaved);
  };

  const handleConfirmResetDemo = () => {
    const fresh = resetOperationsState();
    setState({ ...fresh, language: lang });
    setResetDialogOpen(false);
    setFocusedShiftId(null);
    setFocusedEmployeeId(null);
    addToast('success', t.toasts.demoDataRestored);
  };

  const unassignedTodayOrOpen = state.shifts.filter(
    (s) => s.status === 'unassigned' || !s.employeeId
  );
  const absentEmployeesToday = state.employees.filter(
    (emp) =>
      emp.availability === 'absent' ||
      state.absences.some((a) => a.employeeId === emp.id && a.date === todayDate)
  );

  return (
    <>
      <Layout
        activeSection={activeSection}
        onNavigate={handleNavigate}
        lang={lang}
        onLanguageChange={handleLanguageChange}
        onRequestResetDemo={() => setResetDialogOpen(true)}
        todayDate={todayDate}
        unassignedShifts={unassignedTodayOrOpen}
        absentEmployees={absentEmployeesToday}
        customers={state.customers}
      >
        {activeSection === 'overview' && (
          <OverviewPage
            employees={state.employees}
            customers={state.customers}
            shifts={state.shifts}
            absences={state.absences}
            todayDate={todayDate}
            lang={lang}
            onNavigate={handleNavigate}
            onOpenMarkAbsent={(emp) =>
              setMarkAbsentTarget({ open: true, employee: emp ?? null })
            }
          />
        )}

        {activeSection === 'shifts' && (
          <ShiftsPage
            shifts={state.shifts}
            employees={state.employees}
            customers={state.customers}
            absences={state.absences}
            todayDate={todayDate}
            lang={lang}
            onSaveShift={handleSaveShift}
            onDeleteShift={handleDeleteShift}
            onChangeShiftStatus={handleChangeShiftStatus}
            onNavigate={handleNavigate}
          />
        )}

        {activeSection === 'employees' && (
          <EmployeesPage
            employees={state.employees}
            shifts={state.shifts}
            customers={state.customers}
            absences={state.absences}
            todayDate={todayDate}
            lang={lang}
            focusedEmployeeId={focusedEmployeeId}
            onUpdateEmployee={handleUpdateEmployee}
            onOpenMarkAbsent={(emp) =>
              setMarkAbsentTarget({ open: true, employee: emp })
            }
            onRestoreEmployee={handleRestoreEmployee}
          />
        )}

        {activeSection === 'customers' && (
          <CustomersPage
            customers={state.customers}
            shifts={state.shifts}
            employees={state.employees}
            lang={lang}
            onUpdateCustomer={handleUpdateCustomer}
          />
        )}

        {activeSection === 'tasks' && (
          <TasksPage
            shifts={state.shifts}
            employees={state.employees}
            customers={state.customers}
            absences={state.absences}
            todayDate={todayDate}
            lang={lang}
            onSaveShift={handleSaveShift}
            onChangeShiftStatus={handleChangeShiftStatus}
            onMarkTaskCompleted={handleMarkTaskCompleted}
          />
        )}

        {activeSection === 'exceptions' && (
          <ExceptionsPage
            employees={state.employees}
            customers={state.customers}
            shifts={state.shifts}
            absences={state.absences}
            todayDate={todayDate}
            lang={lang}
            focusedShiftId={focusedShiftId}
            onMarkAbsent={(params) => handleMarkAbsent(params)}
            onAssignReplacement={handleAssignReplacement}
            onRestoreEmployee={handleRestoreEmployee}
          />
        )}
      </Layout>

      <MarkAbsentModal
        open={markAbsentTarget.open}
        employee={markAbsentTarget.employee}
        employees={state.employees}
        todayDate={todayDate}
        lang={lang}
        onConfirm={(params) => {
          const affected = handleMarkAbsent(params);
          if (affected.length > 0) {
            setActiveSection('exceptions');
            setFocusedShiftId(affected[0]);
          }
        }}
        onClose={() => setMarkAbsentTarget({ open: false, employee: null })}
      />

      <ConfirmDialog
        open={resetDialogOpen}
        title={t.common.resetDemoTitle}
        message={t.common.resetDemoConfirm}
        confirmLabel={t.common.resetDemoAction}
        cancelLabel={t.common.cancel}
        variant="danger"
        onConfirm={handleConfirmResetDemo}
        onCancel={() => setResetDialogOpen(false)}
      />

      <ToastContainer toasts={toasts} lang={lang} onDismiss={dismissToast} />
    </>
  );
}
