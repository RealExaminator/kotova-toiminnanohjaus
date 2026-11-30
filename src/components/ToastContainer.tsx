import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import type { Language, ToastMessage } from '../types/operations';
import { translations } from '../i18n/translations';

interface ToastContainerProps {
  toasts: ToastMessage[];
  lang: Language;
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, lang, onDismiss }: ToastContainerProps) {
  const t = translations[lang];
  if (toasts.length === 0) return null;

  const iconMap = {
    success: <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1f7a4d]" />,
    warning: <AlertTriangle className="h-4 w-4 shrink-0 text-[#8a4b08]" />,
    error: <XCircle className="h-4 w-4 shrink-0 text-[#9f2d2d]" />,
    info: <Info className="h-4 w-4 shrink-0 text-accent" />,
  };

  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className="toast" role="status">
          <div className="flex items-start gap-2.5">
            <div className="mt-0.5">{iconMap[toast.type]}</div>
            <p className="text-[13px] leading-snug text-ink">{toast.message}</p>
          </div>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            className="btn btn-quiet btn-icon btn-sm"
            aria-label={t.common.closeNotification}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
