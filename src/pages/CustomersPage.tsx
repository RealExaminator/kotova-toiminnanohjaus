import { useState, useEffect, type FormEvent } from 'react';
import { ChevronRight, Edit2, Mail, MapPin, Phone, Search, User, X } from 'lucide-react';
import type { CleaningShift, Customer, Employee, Language } from '../types/operations';
import {
  localizeFrequency,
  localizeServiceType,
  localizeTaskName,
  localizeText,
  textIncludes,
  toCanonical,
  translations,
} from '../i18n/translations';
import { ShiftStatusIndicator } from '../components/StatusIndicator';
import { formatScheduleStamp, formatTimeRange, timeToMinutes } from '../utils/scheduling';

interface CustomersPageProps {
  customers: Customer[];
  shifts: CleaningShift[];
  employees: Employee[];
  lang: Language;
  onUpdateCustomer: (customer: Customer) => void;
}

export function CustomersPage({
  customers,
  shifts,
  employees,
  lang,
  onUpdateCustomer,
}: CustomersPageProps) {
  const t = translations[lang];
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(customers[0]?.id ?? '');
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

  const filteredCustomers = customers.filter((c) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      textIncludes(c.name, q) ||
      textIncludes(c.locationName, q) ||
      textIncludes(c.address, q) ||
      textIncludes(c.contactPerson, q) ||
      textIncludes(c.serviceType, q) ||
      textIncludes(c.notes, q)
    );
  });

  const selectedCustomer =
    customers.find((c) => c.id === selectedCustomerId) ?? filteredCustomers[0] ?? null;

  const customerShifts = selectedCustomer
    ? shifts
        .filter((s) => s.customerId === selectedCustomer.id)
        .sort((a, b) => {
          if (a.date !== b.date) return a.date.localeCompare(b.date);
          return timeToMinutes(a.startTime) - timeToMinutes(b.startTime);
        })
    : [];

  return (
    <div className="page">
      <header>
        <h1 className="page-title">{t.customers.title}</h1>
        <p className="page-lead">{t.customers.subtitle}</p>
      </header>

      <div className="panel p-3">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-faint" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.customers.searchPlaceholder}
            className="field pl-8"
          />
        </div>
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="panel overflow-hidden">
          {filteredCustomers.length === 0 ? (
            <div className="empty-state">
              <p className="font-medium text-ink">{t.common.noResults}</p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="btn btn-secondary btn-sm mt-3"
              >
                {t.common.clearFilters}
              </button>
            </div>
          ) : (
            <>
              <ul className="divide-y divide-line md:hidden">
                {filteredCustomers.map((customer) => {
                  const isSelected = selectedCustomer?.id === customer.id;
                  return (
                    <li key={customer.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedCustomerId(customer.id)}
                        className={`flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left ${
                          isSelected ? 'bg-accent-soft/70' : 'hover:bg-surface-2'
                        }`}
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-[13px] font-medium text-ink">
                            {customer.name}
                          </span>
                          <span className="block truncate text-[12px] text-muted">
                            {localizeText(customer.locationName, lang)} · {localizeFrequency(customer.frequency, lang)}
                          </span>
                        </span>
                        <ChevronRight className="row-chevron" aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
              </ul>
              <div className="hidden overflow-x-auto md:block">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>{t.common.customer}</th>
                      <th>{t.common.location}</th>
                      <th className="hidden lg:table-cell">{t.customers.frequency}</th>
                      <th className="text-right">{t.customers.scheduledAssignments}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCustomers.map((customer) => {
                      const isSelected = selectedCustomer?.id === customer.id;
                      const shiftCount = shifts.filter((s) => s.customerId === customer.id).length;
                      return (
                        <tr
                          key={customer.id}
                          onClick={() => setSelectedCustomerId(customer.id)}
                          className={`is-clickable ${isSelected ? 'is-selected' : ''}`}
                        >
                          <td>
                            <span className="cell-primary">{customer.name}</span>
                            <span className="cell-meta">{customer.contactPerson}</span>
                          </td>
                          <td>
                            <span className="cell-primary font-normal">{localizeText(customer.locationName, lang)}</span>
                            <span className="cell-meta">
                              {customer.address}, {customer.postalCity}
                            </span>
                          </td>
                          <td className="hidden text-[12px] lg:table-cell">
                            {localizeFrequency(customer.frequency, lang)}
                          </td>
                          <td className="text-right font-medium tabular-nums text-ink">
                            {shiftCount}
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
          {selectedCustomer ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
                <div className="min-w-0">
                  <p className="font-mono text-[11px] text-faint">{selectedCustomer.id}</p>
                  <h2 className="mt-0.5 text-[15px] font-semibold tracking-[-0.02em] text-ink">
                    {selectedCustomer.name}
                  </h2>
                  <p className="text-[12px] text-muted">{localizeText(selectedCustomer.locationName, lang)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingCustomer(selectedCustomer)}
                  className="btn btn-secondary btn-icon btn-sm"
                  aria-label={t.customers.editCustomer}
                  title={t.customers.editCustomer}
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <dl className="space-y-3 text-[12px]">
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-faint" />
                  <div>
                    <dt className="text-muted">{t.customers.address}</dt>
                    <dd className="text-ink">
                      {selectedCustomer.address}, {selectedCustomer.postalCity}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <User className="mt-0.5 h-3.5 w-3.5 shrink-0 text-faint" />
                  <div>
                    <dt className="text-muted">{t.customers.contactPerson}</dt>
                    <dd className="text-ink">{selectedCustomer.contactPerson}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-faint" />
                  <div>
                    <dt className="text-muted">{t.common.phone}</dt>
                    <dd className="font-mono tabular-nums text-ink">{selectedCustomer.contactPhone}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-faint" />
                  <div>
                    <dt className="text-muted">{t.common.email}</dt>
                    <dd className="break-all text-ink">{selectedCustomer.contactEmail}</dd>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 border-t border-line pt-3">
                  <div>
                    <dt className="text-muted">{t.customers.frequency}</dt>
                    <dd className="mt-0.5 text-ink">
                      {localizeFrequency(selectedCustomer.frequency, lang)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted">{t.customers.serviceType}</dt>
                    <dd className="mt-0.5 text-ink">
                      {localizeServiceType(selectedCustomer.serviceType, lang)}
                    </dd>
                  </div>
                </div>
                {selectedCustomer.notes && (
                  <div className="border-t border-line pt-3">
                    <dt className="text-muted">{t.common.notes}</dt>
                    <dd className="mt-1 leading-relaxed text-ink-2">{localizeText(selectedCustomer.notes, lang)}</dd>
                  </div>
                )}
              </dl>

              <div className="border-t border-line pt-3">
                <h3 className="text-[12px] font-medium text-ink">
                  {t.customers.scheduledAssignments} ({customerShifts.length})
                </h3>
                {customerShifts.length === 0 ? (
                  <p className="mt-2 text-[12px] text-muted">{t.customers.noAssignments}</p>
                ) : (
                  <ul className="mt-2 max-h-64 space-y-1.5 overflow-y-auto">
                    {customerShifts.map((shift) => {
                      const emp = employees.find((e) => e.id === shift.employeeId);
                      return (
                        <li key={shift.id} className="rounded-md bg-surface-2 px-2.5 py-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-[12px] font-medium text-ink">
                              {localizeTaskName(shift.taskName, lang)}
                            </span>
                            <ShiftStatusIndicator status={shift.status} lang={lang} />
                          </div>
                          <p className="mt-1 text-[11px] text-muted tabular-nums">
                            {emp ? emp.name : t.common.unassigned} ·{' '}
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

      {editingCustomer && (
        <EditCustomerModal
          customer={editingCustomer}
          lang={lang}
          onSave={(updated) => {
            onUpdateCustomer(updated);
            setEditingCustomer(null);
          }}
          onClose={() => setEditingCustomer(null)}
        />
      )}
    </div>
  );
}

interface EditCustomerModalProps {
  customer: Customer;
  lang: Language;
  onSave: (customer: Customer) => void;
  onClose: () => void;
}

function EditCustomerModal({ customer, lang, onSave, onClose }: EditCustomerModalProps) {
  const t = translations[lang];
  const [name, setName] = useState(customer.name);
  const [locationName, setLocationName] = useState(customer.locationName);
  const [address, setAddress] = useState(customer.address);
  const [contactPerson, setContactPerson] = useState(customer.contactPerson);
  const [contactPhone, setContactPhone] = useState(customer.contactPhone);
  const [frequency, setFrequency] = useState(customer.frequency);
  const [notes, setNotes] = useState(customer.notes);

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
    onSave({
      ...customer,
      name: name.trim(),
      locationName: toCanonical(locationName),
      address: address.trim(),
      contactPerson: contactPerson.trim(),
      contactPhone: contactPhone.trim(),
      frequency: toCanonical(frequency),
      notes: toCanonical(notes),
    });
  };

  return (
    <div className="modal-root" role="dialog" aria-modal="true" onMouseDown={onClose}>
      <div className="modal-card" onMouseDown={(event) => event.stopPropagation()}>
        <div className="modal-head">
          <h3>{t.customers.editCustomer}</h3>
          <button type="button" onClick={onClose} className="btn btn-quiet btn-icon" aria-label={t.common.close}>
            <X className="h-4 w-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="modal-body space-y-3.5">
          <div>
            <label className="field-label" htmlFor="cust-name">{t.common.customer}</label>
            <input id="cust-name" type="text" value={name} onChange={(e) => setName(e.target.value)} className="field" required />
          </div>
          <div>
            <label className="field-label" htmlFor="cust-location">{t.common.location}</label>
            <input id="cust-location" type="text" value={localizeText(locationName, lang)} onChange={(e) => setLocationName(e.target.value)} className="field" required />
          </div>
          <div>
            <label className="field-label" htmlFor="cust-address">{t.customers.address}</label>
            <input id="cust-address" type="text" value={address} onChange={(e) => setAddress(e.target.value)} className="field" required />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="cust-contact">{t.customers.contactPerson}</label>
              <input id="cust-contact" type="text" value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} className="field" required />
            </div>
            <div>
              <label className="field-label" htmlFor="cust-phone">{t.common.phone}</label>
              <input id="cust-phone" type="text" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} className="field tabular-nums" required />
            </div>
          </div>
          <div>
            <label className="field-label" htmlFor="cust-frequency">{t.customers.frequency}</label>
            <input id="cust-frequency" type="text" value={localizeText(frequency, lang)} onChange={(e) => setFrequency(e.target.value)} className="field" required />
          </div>
          <div>
            <label className="field-label" htmlFor="cust-notes">{t.common.notes}</label>
            <textarea id="cust-notes" rows={3} value={localizeText(notes, lang)} onChange={(e) => setNotes(e.target.value)} className="field min-h-20 py-2" />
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
