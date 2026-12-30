import type { ReactNode } from "react";
import "./EmptyState.css";

interface EmptyStateProps {
  icon?: string;
  title: string;
  message?: string;
  iconClassName?: string;
  action?: ReactNode;
}

const EmptyState = ({
  title,
  message,
  iconClassName,
  action,
}: EmptyStateProps) => {
  return (
    <div className="empty-state">
      <div className="empty-state-icon" aria-hidden="true">
        {iconClassName ? (
          <i className={iconClassName} />
        ) : (
          <svg
            width="44"
            height="44"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
            <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
          </svg>
        )}
      </div>

      <h4 className="empty-state-title">{title}</h4>

      {message ? <p className="empty-state-message">{message}</p> : null}

      {action ? <div className="empty-state-action">{action}</div> : null}
    </div>
  );
};

export default EmptyState;