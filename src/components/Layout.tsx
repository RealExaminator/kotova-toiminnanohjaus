import { useState, useRef, useEffect, type ReactNode } from 'react';
import {
  AlertTriangle,
  Bell,
  Building2,
  CalendarDays,
  CheckSquare,
  LayoutDashboard,
  Menu,
  RotateCcw,
  Users,
  X,
} from 'lucide-react';
import type {
  CleaningShift,
  Customer,
  Employee,
  Language,
  NavSection,
} from '../types/operations';
import { translations } from '../i18n/translations';
import { formatDisplayDate, formatTimeRange } from '../utils/scheduling';

interface LayoutProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection, focusShiftId?: string) => void;
  lang: Language;
  onLanguageChange: (lang: Language) => void;
  onRequestResetDemo: () => void;
  todayDate: string;
  unassignedShifts: CleaningShift[];
  absentEmployees: Employee[];
  customers: Customer[];
  children: ReactNode;
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'K';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function Layout({
  activeSection,
  onNavigate,
  lang,
  onLanguageChange,
  onRequestResetDemo,
  todayDate,
  unassignedShifts,
  absentEmployees,
  customers,
  children,
}: LayoutProps) {
  const t = translations[lang];
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const openExceptionsCount = unassignedShifts.length;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen]);

  const groups: Array<{
    id: string;
    label: string;
    items: Array<{
      id: NavSection;
      label: string;
      icon: typeof LayoutDashboard;
      count?: number;
    }>;
  }> = [
    {
      id: 'operations',
      label: t.navGroup.operations,
      items: [
        { id: 'overview', label: t.nav.overview, icon: LayoutDashboard },
        { id: 'shifts', label: t.nav.shifts, icon: CalendarDays },
        { id: 'tasks', label: t.nav.tasks, icon: CheckSquare },
      ],
    },
    {
      id: 'directory',
      label: t.navGroup.directory,
      items: [
        { id: 'employees', label: t.nav.employees, icon: Users },
        { id: 'customers', label: t.nav.customers, icon: Building2 },
      ],
    },
    {
      id: 'attention',
      label: t.navGroup.attention,
      items: [
        {
          id: 'exceptions',
          label: t.nav.exceptions,
          icon: AlertTriangle,
          count: openExceptionsCount,
        },
      ],
    },
  ];

  const handleNavClick = (section: NavSection) => {
    onNavigate(section);
    setMobileMenuOpen(false);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-line">
      <div className="flex h-14 items-center justify-between px-3.5">
        <button
          type="button"
          onClick={() => handleNavClick('overview')}
          className="flex items-center gap-2.5 rounded-md text-left focus-visible:outline-2 focus-visible:outline-accent"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] bg-navy text-[13px] font-medium text-white">
            K
          </span>
          <span className="min-w-0">
            <span className="block text-[14px] font-semibold leading-none tracking-[-0.02em] text-ink">
              Kotova
            </span>
            <span className="mt-1 block text-[11px] leading-none text-muted">
              Toiminnanohjaus
            </span>
          </span>
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="btn btn-quiet btn-icon lg:hidden"
          aria-label={t.common.close}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 pb-3" aria-label={t.common.mainNav}>
        {groups.map((group) => (
          <div key={group.id} className="mt-3 first:mt-1">
            <p className="px-2 pb-1 text-[10px] font-medium uppercase tracking-[0.08em] text-faint">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-[13px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-accent ${
                      isActive
                        ? 'bg-[#eef1f4] font-medium text-ink'
                        : 'text-ink-2 hover:bg-[#f4f5f7] hover:text-ink'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <Icon
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isActive ? 'text-ink' : 'text-faint'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {typeof item.count === 'number' && item.count > 0 && (
                      <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-warn-soft px-1 text-[10px] font-semibold tabular-nums text-warn">
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-line p-2.5">
        <div className="flex items-center gap-2.5 rounded-md px-1.5 py-1.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e7ebf0] text-[11px] font-medium text-ink">
            {initials(t.supervisorName)}
          </div>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-[13px] font-medium text-ink">{t.supervisorName}</p>
            <p className="truncate text-[11px] text-muted">{t.supervisorRole}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onRequestResetDemo}
          className="btn btn-quiet mt-1 w-full justify-start px-2 text-xs text-muted"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.common.resetDemoData}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-canvas text-ink">
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-[228px]">
        {sidebarContent}
      </aside>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <button
            type="button"
            className="fixed inset-0 bg-[#0e1624]/40"
            aria-label={t.common.close}
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-50 h-full w-[248px] max-w-[86vw] shadow-[8px_0_24px_rgba(14,22,36,0.12)]">
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col lg:pl-[228px]">
        <header className="sticky top-0 z-20 flex h-12 items-center justify-between gap-3 border-b border-line bg-white/95 px-3 backdrop-blur-sm sm:px-5">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="btn btn-secondary btn-icon lg:hidden"
              aria-label={t.common.openMenu}
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-medium text-ink">{t.nav[activeSection]}</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <span className="hidden text-[12px] text-muted tabular-nums md:inline">
              {formatDisplayDate(todayDate, lang)}
            </span>

            <div
              className="lang-switch"
              role="group"
              aria-label={lang === 'fi' ? 'Valitse kieli' : 'Select language'}
            >
              <button
                type="button"
                onClick={() => onLanguageChange('en')}
                aria-pressed={lang === 'en'}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onLanguageChange('fi')}
                aria-pressed={lang === 'fi'}
              >
                FI
              </button>
            </div>

            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotificationsOpen((prev) => !prev)}
                className="btn btn-secondary btn-icon relative"
                aria-label={t.common.notifications}
                aria-expanded={notificationsOpen}
              >
                <Bell className="h-4 w-4" />
                {openExceptionsCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-warn px-1 text-[10px] font-semibold text-white tabular-nums">
                    {openExceptionsCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 z-40 mt-2 w-[min(20rem,calc(100vw-1.5rem))] rounded-lg border border-line bg-white p-2 shadow-[0_12px_32px_rgba(14,22,36,0.12)]">
                  <div className="flex items-center justify-between px-1.5 pb-2">
                    <span className="text-[12px] font-medium text-ink">{t.common.notifications}</span>
                    <span className="text-[11px] text-muted tabular-nums">
                      {openExceptionsCount > 0
                        ? t.common.openExceptionsCount(openExceptionsCount)
                        : t.common.noOpenExceptions}
                    </span>
                  </div>

                  <div className="max-h-72 space-y-1 overflow-y-auto">
                    {unassignedShifts.length === 0 && absentEmployees.length === 0 ? (
                      <p className="px-2 py-6 text-center text-[12px] text-muted">
                        {t.common.noOpenExceptions}
                      </p>
                    ) : (
                      <>
                        {unassignedShifts.map((shift) => {
                          const customerName =
                            customers.find((c) => c.id === shift.customerId)?.name ?? '';
                          return (
                            <button
                              key={shift.id}
                              type="button"
                              onClick={() => {
                                setNotificationsOpen(false);
                                onNavigate('exceptions', shift.id);
                              }}
                              className="w-full rounded-md border border-transparent border-l-2 border-l-[#c56a12] bg-warn-soft/60 px-2.5 py-2 text-left hover:bg-warn-soft"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="truncate text-[12px] font-medium text-ink">
                                  {customerName}
                                </span>
                                <span className="shrink-0 font-mono text-[11px] text-warn tabular-nums">
                                  {formatTimeRange(shift.startTime, shift.endTime, lang)}
                                </span>
                              </div>
                              <p className="mt-0.5 text-[11px] text-warn">
                                {t.dashboard.unassignedShiftLabel}
                              </p>
                            </button>
                          );
                        })}

                        {absentEmployees.map((emp) => (
                          <button
                            key={emp.id}
                            type="button"
                            onClick={() => {
                              setNotificationsOpen(false);
                              onNavigate('exceptions');
                            }}
                            className="w-full rounded-md border border-transparent border-l-2 border-l-[#b42318] bg-bad-soft/70 px-2.5 py-2 text-left hover:bg-bad-soft"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[12px] font-medium text-ink">{emp.name}</span>
                              <span className="text-[11px] text-bad">{t.availability.absent}</span>
                            </div>
                            <p className="mt-0.5 text-[11px] text-ink-2">
                              {t.dashboard.absenceAlertLabel}
                            </p>
                          </button>
                        ))}
                      </>
                    )}
                  </div>

                  {openExceptionsCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setNotificationsOpen(false);
                        onNavigate('exceptions');
                      }}
                      className="btn btn-primary mt-2 w-full"
                    >
                      {t.dashboard.resolveInExceptions}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="w-full flex-1 px-3 py-4 sm:px-5 lg:px-6">{children}</main>
      </div>
    </div>
  );
}
