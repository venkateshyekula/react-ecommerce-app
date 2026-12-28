export type CustomToastVariant = "success" | "warning" | "danger" | "info";

export interface CustomToastItem {
  id: string;
  title: string;
  message?: string;
  variant: CustomToastVariant;
  duration?: number;
}

const VARIANT_ICON: Record<CustomToastVariant, string> = {
  success: "bi-check-circle-fill",
  warning: "bi-exclamation-triangle-fill",
  danger: "bi-x-circle-fill",
  info: "bi-info-circle-fill",
};

interface CustomToastContainerProps {
  toasts: CustomToastItem[];
  onDismiss: (id: string) => void;
}

export const CustomToastContainer = ({
  toasts,
  onDismiss,
}: CustomToastContainerProps) => {
  if (toasts.length === 0) return null;

  return (
    <div
      className="se-toast-viewport"
      role="region"
      aria-label="Notifications"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`se-toast se-toast--${toast.variant}`}
          role={toast.variant === "danger" ? "alert" : "status"}
        >
          <span className="se-toast__icon" aria-hidden="true">
            <i className={`bi ${VARIANT_ICON[toast.variant]}`} />
          </span>

          <div className="se-toast__body">
            <strong className="se-toast__title">{toast.title}</strong>
            {toast.message && (
              <p className="se-toast__message">{toast.message}</p>
            )}
          </div>

          <button
            type="button"
            className="se-toast__close"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
          >
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>

          <span
            className="se-toast__progress"
            style={{ animationDuration: `${toast.duration ?? 3800}ms` }}
            aria-hidden="true"
          />
        </div>
      ))}
    </div>
  );
};