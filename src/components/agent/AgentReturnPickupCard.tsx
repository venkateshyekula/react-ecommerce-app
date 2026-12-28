import type { ReturnRequest } from "../../types/returnRequest";
import type {
  ReturnPickupAttempt,
  ReturnPickupPartner,
} from "../../types/returnPickup";
import { formatCurrency } from "../../utils/currencyFormatter";
import {
  canMarkFailedAttempt,
  canMarkOutForPickup,
  canMarkPickedUp,
  formatPickupLabel,
} from "../../utils/returnPickupUtils";
import "./AgentLayout.css";

interface AgentReturnPickupCardProps {
  request: ReturnRequest;
  attempt: ReturnPickupAttempt;
  partner?: ReturnPickupPartner | null;
  isUpdating?: boolean;
  isSelected?: boolean;
  failureReason: string;
  onFailureReasonChange: (attemptId: string, value: string) => void;
  onMarkOutForPickup: (
    request: ReturnRequest,
    attempt: ReturnPickupAttempt
  ) => Promise<void>;
  onMarkPickedUp: (
    request: ReturnRequest,
    attempt: ReturnPickupAttempt,
    partner?: ReturnPickupPartner | null
  ) => Promise<void>;
  onMarkFailedAttempt: (
    request: ReturnRequest,
    attempt: ReturnPickupAttempt,
    failureReason: string
  ) => Promise<void>;
  onSelectForProof: (request: ReturnRequest) => void;
}

const getStatusPillClass = (status: string): string => {
  switch (status) {
    case "PICKED_UP":
      return "myn-agent-pill is-success";
    case "OUT_FOR_PICKUP":
    case "RESCHEDULED":
      return "myn-agent-pill is-warning";
    case "FAILED_ATTEMPT":
    case "CANCELLED":
      return "myn-agent-pill is-danger";
    case "SCHEDULED":
      return "myn-agent-pill is-info";
    default:
      return "myn-agent-pill is-muted";
  }
};

const AgentReturnPickupCard = ({
  request,
  attempt,
  partner = null,
  isUpdating = false,
  isSelected = false,
  failureReason,
  onFailureReasonChange,
  onMarkOutForPickup,
  onMarkPickedUp,
  onMarkFailedAttempt,
  onSelectForProof,
}: AgentReturnPickupCardProps) => {
  const totalAmount =
    request.refundAmount ??
    request.items.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );

  return (
    <div
      role="button"
      tabIndex={0}
      className={`myn-agent-task-card${isSelected ? " is-selected" : ""}`}
      style={{ cursor: "pointer" }}
      onClick={() => onSelectForProof(request)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          onSelectForProof(request);
        }
      }}
    >
      <div className="myn-agent-task-head">
        <div style={{ minWidth: 0 }}>
          <span className="myn-agent-pill is-muted">{attempt.attemptId}</span>

          <h3 className="myn-agent-task-title">
            Return Pickup · {request.returnRequestId ?? request.requestId}
          </h3>

          <p className="myn-agent-task-meta">
            Order: <strong>{request.orderId}</strong>
          </p>

          <p className="myn-agent-task-meta">
            Customer: <strong>{request.userName ?? request.userId}</strong>
          </p>
        </div>

        <span className={getStatusPillClass(attempt.status)}>
          {formatPickupLabel(attempt.status)}
        </span>
      </div>

      <div className="myn-agent-meta-grid">
        <div>
          <span>Pickup Date</span>
          <strong>
            {new Date(attempt.scheduledPickupDate).toLocaleDateString("en-IN")}
          </strong>
        </div>

        <div>
          <span>Pickup Slot</span>
          <strong>{attempt.pickupSlot}</strong>
        </div>

        <div>
          <span>Refund Amount</span>
          <strong>{formatCurrency(totalAmount)}</strong>
        </div>

        <div>
          <span>Attempt</span>
          <strong>#{attempt.attemptNumber}</strong>
        </div>
      </div>

      <div className="myn-agent-notice">
        <div>
          <strong>Pickup Address:</strong> {request.pickupAddress ?? "-"}
        </div>
        <div>
          <strong>Reason:</strong> {request.returnReason ?? request.reason}
        </div>
      </div>

      <div className="myn-agent-item-list">
        {request.items.map((item, index) => (
          <div
            className="myn-agent-item-row"
            key={`${item.productId}-${item.selectedSize ?? "no-size"}-${index}`}
          >
            {item.image ? (
              <img
                src={item.image}
                alt={item.name}
                className="myn-agent-item-img"
              />
            ) : (
              <div className="myn-agent-item-placeholder">
                <i className="bi bi-box" />
              </div>
            )}

            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontSize: 13.5,
                  fontWeight: 600,
                  color: "#282c3f",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {item.name}
              </div>
              <div style={{ fontSize: 12, color: "#7e818c" }}>
                Qty {item.quantity}
                {item.selectedSize ? ` · Size ${item.selectedSize}` : ""}
              </div>
            </div>
          </div>
        ))}
      </div>

      {attempt.failureReason ? (
        <div className="myn-agent-notice is-warning">
          <span>
            <strong>Failure Reason:</strong> {attempt.failureReason}
          </span>
        </div>
      ) : null}

      {attempt.pickupProofCode ? (
        <div className="myn-agent-notice is-success">
          <span>
            <strong>Pickup Proof Code:</strong> {attempt.pickupProofCode}
          </span>
        </div>
      ) : null}

      <div className="myn-agent-actions-row">
        {canMarkOutForPickup(attempt) ? (
          <button
            type="button"
            className="myn-agent-btn myn-agent-btn-sm myn-agent-btn-charcoal"
            disabled={isUpdating}
            onClick={(event) => {
              event.stopPropagation();
              void onMarkOutForPickup(request, attempt);
            }}
          >
            Mark Out For Pickup
          </button>
        ) : null}

        {canMarkPickedUp(attempt) ? (
          <button
            type="button"
            className="myn-agent-btn myn-agent-btn-sm myn-agent-btn-teal"
            disabled={isUpdating}
            onClick={(event) => {
              event.stopPropagation();
              void onMarkPickedUp(request, attempt, partner);
            }}
          >
            Mark Picked Up
          </button>
        ) : null}

        <button
          type="button"
          className={`myn-agent-btn myn-agent-btn-sm ${
            isSelected ? "myn-agent-btn-primary" : "myn-agent-btn-outline"
          }`}
          disabled={isUpdating}
          onClick={(event) => {
            event.stopPropagation();
            onSelectForProof(request);
          }}
        >
          {isSelected ? "Proof Active" : "Upload / View Proof"}
        </button>
      </div>

      {canMarkFailedAttempt(attempt) ? (
        <div
          className="myn-agent-fail-row"
          onClick={(event) => event.stopPropagation()}
        >
          <input
            className="myn-agent-input"
            placeholder="Reason for failed pickup attempt"
            value={failureReason}
            disabled={isUpdating}
            onChange={(event) =>
              onFailureReasonChange(attempt.id, event.target.value)
            }
          />

          <button
            type="button"
            className="myn-agent-btn myn-agent-btn-danger-outline"
            disabled={isUpdating || failureReason.trim().length === 0}
            onClick={(event) => {
              event.stopPropagation();
              void onMarkFailedAttempt(
                request,
                attempt,
                failureReason.trim()
              );
            }}
          >
            Mark Failed
          </button>
        </div>
      ) : null}
    </div>
  );
};

export default AgentReturnPickupCard;