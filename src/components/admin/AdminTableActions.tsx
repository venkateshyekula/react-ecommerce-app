interface AdminTableActionsProps {
  itemName: string;
  isActive?: boolean;
  isLoading?: boolean;
  showToggle?: boolean;
  showView?: boolean;
  showEdit?: boolean;
  showDelete?: boolean;
  onView?: boolean;
  onEdit?: () => void;
  onToggleStatus?: () => void;
  onDelete?: () => void;
}

const AdminTableActions = ({
  itemName,
  isActive = true,
  isLoading = false,
  showToggle = true,
  showEdit = true,
  showDelete = true,
  onEdit,
  onToggleStatus,
  onDelete,
}: AdminTableActionsProps) => {
  return (
    <div className="myn-admin-actions">
      {showEdit ? (
        <button
          type="button"
          className="myn-admin-icon-btn is-edit"
          onClick={onEdit}
          aria-label={`Edit ${itemName}`}
          title="Edit"
        >
          <i className="bi bi-pencil-square" aria-hidden="true" />
        </button>
      ) : null}

      {showToggle ? (
        <button
          type="button"
          className={`myn-admin-icon-btn ${isActive ? "is-disable" : "is-enable"}`}
          disabled={isLoading}
          onClick={onToggleStatus}
          aria-label={isActive ? `Disable ${itemName}` : `Enable ${itemName}`}
          title={isActive ? "Disable" : "Enable"}
        >
          <i
            className={isActive ? "bi bi-slash-circle" : "bi bi-check-circle"}
            aria-hidden="true"
          />
        </button>
      ) : null}

      {showDelete ? (
        <button
          type="button"
          className="myn-admin-icon-btn is-delete"
          disabled={isLoading}
          onClick={onDelete}
          aria-label={`Delete ${itemName}`}
          title="Delete"
        >
          <i className="bi bi-trash3" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
};

export default AdminTableActions;