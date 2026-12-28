import type { ReactNode } from "react";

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
  iconClassName = "bi bi-inbox",
  action,
}: EmptyStateProps) => {
  return (
    <div className="se-empty-state">
      <div className="se-empty-state__iconWrap">
        <i className={iconClassName} />
      </div>

      <h4 className="se-empty-state__title">{title}</h4>

      {message ? <p className="se-empty-state__message">{message}</p> : null}

      {action ? <div className="se-empty-state__action">{action}</div> : null}
    </div>
  );
};

export default EmptyState;
