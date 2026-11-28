import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export interface ToastItem {
  id: string;
  message: string;
  type?: 'success' | 'error' | 'info';
}

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({
  toasts,
  onDismiss,
}) => {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 left-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const type = toast.type ?? 'success';
        const styles =
          type === 'error'
            ? 'border-att-absent/25 bg-surface text-ink'
            : type === 'info'
            ? 'border-brand-primary/25 bg-surface text-ink'
            : 'border-att-present/25 bg-surface text-ink';

        const icon =
          type === 'error' ? (
            <AlertCircle className="w-5 h-5 text-att-absent shrink-0" />
          ) : type === 'info' ? (
            <Info className="w-5 h-5 text-brand-primary shrink-0" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-att-present shrink-0" />
          );

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 shadow-lg transition-all ${styles}`}
          >
            <div className="flex items-center gap-3">
              {icon}
              <p className="text-sm font-semibold text-ink">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="rounded-lg p-1 text-muted hover:bg-canvas hover:text-ink transition-colors focus-visible:outline-2 focus-visible:outline-brand-primary"
              aria-label="إغلاق الإشعار"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
