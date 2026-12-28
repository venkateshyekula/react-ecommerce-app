import type { AgentAssignment } from "../../types/agentAssignment";
import "../agent/AgentLayout.css";

type PickupTaskCardProps = {
  assignment: AgentAssignment;
  isUpdating: boolean;
  onStartPickup: (assignment: AgentAssignment) => Promise<void>;
  onMarkAttempted: (assignment: AgentAssignment) => Promise<void>;
  onCompletePickup: (assignment: AgentAssignment) => void;
};

const formatLabel = (value: string): string => {
  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

const getStatusPillClass = (status: string): string => {
  switch (status) {
    case "ASSIGNED":
      return "myn-agent-pill is-info";
    case "OUT_FOR_PICKUP":
      return "myn-agent-pill is-warning";
    case "PICKUP_COMPLETED":
      return "myn-agent-pill is-success";
    case "PICKUP_ATTEMPTED":
    case "FAILED":
      return "myn-agent-pill is-danger";
    default:
      return "myn-agent-pill is-muted";
  }
};

const formatScheduledDate = (dateStr?: string | null): string => {
  if (!dateStr) return "N/A";
  const date = new Date(dateStr);
  return Number.isNaN(date.getTime())
    ? dateStr
    : date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};

const PickupTaskCard = ({
  assignment,
  isUpdating,
  onStartPickup,
  onMarkAttempted,
  onCompletePickup,
}: PickupTaskCardProps) => {
  const isCompleted = assignment.status === "PICKUP_COMPLETED";
  const isOutForPickup = assignment.status === "OUT_FOR_PICKUP";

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
              {assignment.assignmentId}
            </span>

            <h3 className="myn-agent-task-title">{assignment.customerName}</h3>

            <p className="myn-agent-task-meta">
              Return: <strong>{assignment.taskId}</strong>
              {assignment.orderId ? (
                <>
                  {" "}
                  · Order: <strong>{assignment.orderId}</strong>
                </>
              ) : null}
            </p>
          </div>

          <span className={getStatusPillClass(assignment.status)}>
            {formatLabel(assignment.status)}
          </span>
        </div>

        <div className="myn-agent-notice">
          <div>
            <i className="bi bi-geo-alt" style={{ marginRight: 6 }} />
            <strong>Address:</strong> {assignment.address}
          </div>

          {assignment.customerPhone ? (
            <div>
              <i className="bi bi-telephone" style={{ marginRight: 6 }} />
              <strong>Phone:</strong> {assignment.customerPhone}
            </div>
          ) : null}

          {assignment.scheduledDate ? (
            <div>
              <i className="bi bi-calendar-event" style={{ marginRight: 6 }} />
              <strong>Date:</strong>{" "}
              {formatScheduledDate(assignment.scheduledDate)}
            </div>
          ) : null}

          {assignment.scheduledSlot ? (
            <div>
              <i className="bi bi-clock" style={{ marginRight: 6 }} />
              <strong>Slot:</strong> {assignment.scheduledSlot}
            </div>
          ) : null}

          <div>
            <i className="bi bi-arrow-repeat" style={{ marginRight: 6 }} />
            <strong>Attempts:</strong> {assignment.attemptCount ?? 0}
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
          disabled={isUpdating || isCompleted || isOutForPickup}
          onClick={() => void onStartPickup(assignment)}
        >
          <i className="bi bi-truck" />
          {isOutForPickup ? "In Progress" : "Start Pickup"}
        </button>

        <button
          type="button"
          className="myn-agent-btn myn-agent-btn-sm myn-agent-btn-danger-outline"
          disabled={isUpdating || isCompleted}
          onClick={() => void onMarkAttempted(assignment)}
        >
          <i className="bi bi-x-circle" />
          Mark Attempted
        </button>

        <button
          type="button"
          className="myn-agent-btn myn-agent-btn-sm myn-agent-btn-teal"
          disabled={isUpdating || isCompleted}
          onClick={() => onCompletePickup(assignment)}
        >
          <i className="bi bi-check-circle" />
          Complete Pickup
        </button>
      </div>
    </div>
  );
};

export default PickupTaskCard;