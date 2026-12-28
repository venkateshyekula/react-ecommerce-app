import type { AgentAssignment } from "../../types/agentAssignment";
import "../agent/AgentLayout.css";

type DeliveryTaskCardProps = {
  assignment: AgentAssignment;
  isUpdating: boolean;
  onStartDelivery: (assignment: AgentAssignment) => Promise<void>;
  onMarkAttempted: (assignment: AgentAssignment) => void;
  onCompleteDelivery: (assignment: AgentAssignment) => void;
};

const formatLabel = (value: string): string => {
  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

const getStatusPillClass = (status: string): string => {
  if (status === "ASSIGNED") {
    return "myn-agent-pill is-info";
  }

  if (status === "OUT_FOR_DELIVERY") {
    return "myn-agent-pill is-warning";
  }

  if (status === "DELIVERED") {
    return "myn-agent-pill is-success";
  }

  if (["DELIVERY_ATTEMPTED", "FAILED"].includes(status)) {
    return "myn-agent-pill is-danger";
  }

  return "myn-agent-pill is-muted";
};

const formatDate = (dateStr?: string): string | null => {
  if (!dateStr) return null;
  const parsed = new Date(dateStr);
  return isNaN(parsed.getTime()) ? dateStr : parsed.toLocaleDateString("en-IN");
};

const DeliveryTaskCard = ({
  assignment,
  isUpdating,
  onStartDelivery,
  onMarkAttempted,
  onCompleteDelivery,
}: DeliveryTaskCardProps) => {
  const isDelivered = assignment.status === "DELIVERED";
  const isOutForDelivery = assignment.status === "OUT_FOR_DELIVERY";
  const formattedDate = formatDate(assignment.scheduledDate);

  return (
    <div
      className="myn-agent-task-card"
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div>
        <div className="myn-agent-task-head">
          <div style={{ minWidth: 0 }}>
            <span
              className="myn-agent-pill is-muted"
              style={{ fontFamily: "monospace" }}
            >
              {assignment.assignmentId ?? assignment.id}
            </span>

            <h3 className="myn-agent-task-title">{assignment.customerName}</h3>

            <p className="myn-agent-task-meta">
              Order: <strong>{assignment.orderId ?? assignment.taskId}</strong>
            </p>
          </div>

          <span className={getStatusPillClass(assignment.status)}>
            {formatLabel(assignment.status)}
          </span>
        </div>

        <div className="myn-agent-notice">
          <div>
            <strong>Address:</strong> {assignment.address}
          </div>

          {assignment.customerPhone ? (
            <div>
              <strong>Phone:</strong> {assignment.customerPhone}
            </div>
          ) : null}

          {formattedDate ? (
            <div>
              <strong>Date:</strong> {formattedDate}
            </div>
          ) : null}

          {assignment.scheduledSlot ? (
            <div>
              <strong>Slot:</strong> {assignment.scheduledSlot}
            </div>
          ) : null}

          <div>
            <strong>Attempt Count:</strong> {assignment.attemptCount ?? 0}
          </div>
        </div>

        {assignment.remarks ? (
          <div className="myn-agent-notice is-warning">
            <span>
              <strong>Last Remark:</strong> {assignment.remarks}
            </span>
          </div>
        ) : null}
      </div>

      <div
        className="myn-agent-actions-row"
        style={{
          justifyContent: "flex-end",
          marginBottom: 0,
          paddingTop: 12,
          borderTop: "1px solid #eaeaec",
        }}
      >
        <button
          type="button"
          className="myn-agent-btn myn-agent-btn-sm myn-agent-btn-outline"
          disabled={isUpdating || isDelivered || isOutForDelivery}
          onClick={() => void onStartDelivery(assignment)}
        >
          <i className="bi bi-truck" />
          Start Delivery
        </button>

        <button
          type="button"
          className="myn-agent-btn myn-agent-btn-sm myn-agent-btn-danger-outline"
          disabled={isUpdating || isDelivered || !isOutForDelivery}
          onClick={() => onMarkAttempted(assignment)}
        >
          <i className="bi bi-x-circle" />
          Mark Attempted
        </button>

        <button
          type="button"
          className="myn-agent-btn myn-agent-btn-sm myn-agent-btn-teal"
          disabled={isUpdating || isDelivered || !isOutForDelivery}
          onClick={() => onCompleteDelivery(assignment)}
        >
          <i className="bi bi-check-circle" />
          Complete Delivery
        </button>
      </div>
    </div>
  );
};

export default DeliveryTaskCard;