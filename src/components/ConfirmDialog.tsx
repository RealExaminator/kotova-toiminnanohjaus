import { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  variant?: 'danger' | 'primary';
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel,
  variant = 'danger',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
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
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="modal-root"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      onMouseDown={onCancel}
    >
      <div className="modal-card" onMouseDown={(event) => event.stopPropagation()}>
        <div className="modal-body">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${
                  variant === 'danger'
                    ? 'bg-bad-soft text-bad'
                    : 'bg-accent-soft text-accent'
                }`}
              >
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h3 id="confirm-dialog-title">{title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-ink-2">{message}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onCancel}
              className="btn btn-quiet btn-icon"
              aria-label={cancelLabel}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="modal-foot">
            <button type="button" onClick={onCancel} className="btn btn-secondary">
              {cancelLabel}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className={variant === 'danger' ? 'btn btn-danger' : 'btn btn-primary'}
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
