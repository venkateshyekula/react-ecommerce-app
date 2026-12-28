import type { ReturnRequest } from "../../types/returnRequest";
import type { ReturnQcInspection } from "../../types/returnQc";
import { formatCurrency } from "../../utils/currencyFormatter";
import { formatReturnQcLabel } from "../../utils/returnQcUtils";
import "../support/SupportLayout.css";

type ReturnRequestItem = ReturnRequest["items"][number];

interface ReturnQcItemCardProps {
  item: ReturnRequestItem;
  inspection?: ReturnQcInspection | null;
  isSelected?: boolean;
  onSelect: () => void;
}

// Flat Myntra pill mapping for item QC status.
const getQcStatusPillClass = (status: string): string => {
  switch (status.toUpperCase()) {
    case "PASSED":
      return "is-success";
    case "FAILED":
      return "is-danger";
    case "DRAFT":
    case "IN_PROGRESS":
      return "is-warning";
    default:
      return "is-neutral";
  }
};

// Flat Myntra pill mapping for item condition grade.
const getConditionGradePillClass = (grade: string): string => {
  switch (grade.toUpperCase()) {
    case "SELLABLE":
    case "LIKE_NEW":
      return "is-success";
    case "DAMAGED":
    case "USED":
    case "WRONG_ITEM":
      return "is-danger";
    case "MINOR_DAMAGE":
    case "OPEN_BOX":
      return "is-warning";
    default:
      return "is-neutral";
  }
};

const ReturnQcItemCard = ({
  item,
  inspection = null,
  isSelected = false,
  onSelect,
}: ReturnQcItemCardProps) => {
  return (
    <div
      className={`myn-sup-qc-item ${isSelected ? "is-selected" : ""}`}
      role="button"
      tabIndex={0}
      aria-selected={isSelected}
      aria-label={`Select item ${item.name}`}
      onClick={onSelect}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect();
        }
      }}
    >
      <div className="myn-sup-qc-item-row">
        {item.image ? (
          <img
            src={item.image}
            alt={item.name}
            className="myn-sup-qc-item-img"
          />
        ) : (
          <div className="myn-sup-qc-item-placeholder">
            <i className="bi bi-box" />
          </div>
        )}

        <div className="myn-sup-qc-item-body">
          <h6 className="myn-sup-qc-item-name">{item.name}</h6>

          <p className="myn-sup-qc-item-meta">
            Qty {item.quantity}
            {item.selectedSize ? ` · Size ${item.selectedSize}` : ""}
            {item.category ? ` · ${item.category}` : ""}
          </p>

          <p className="myn-sup-qc-item-price">
            {formatCurrency(item.price * item.quantity)}
          </p>

          <div className="myn-sup-qc-item-pills">
            {inspection ? (
              <>
                <span
                  className={`myn-sup-pill ${getQcStatusPillClass(
                    inspection.qcStatus,
                  )}`}
                >
                  {formatReturnQcLabel(inspection.qcStatus)}
                </span>

                <span
                  className={`myn-sup-pill ${getConditionGradePillClass(
                    inspection.conditionGrade,
                  )}`}
                >
                  {formatReturnQcLabel(inspection.conditionGrade)}
                </span>
              </>
            ) : (
              <span className="myn-sup-pill is-neutral">QC Not Started</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReturnQcItemCard;