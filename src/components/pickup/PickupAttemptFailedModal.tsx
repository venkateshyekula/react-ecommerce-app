import { useState, type FormEvent } from "react";
import ResponsiveDropdown from "../common/ResponsiveDropdown";
import type { AgentAssignment } from "../../types/agentAssignment";
import "../agent/AgentLayout.css";

type PickupAttemptFailedModalProps = {
  assignment: AgentAssignment;
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (reason: string) => Promise<void>;
};

const predefinedReasons = [
  "Customer unavailable",
  "Door locked",
  "Customer requested reschedule",
  "Package not ready",
  "Wrong address",
  "Customer refused pickup",
  "Customer phone not reachable",
  "Pickup address inaccessible",
  "Other",
];

const reasonOptions = predefinedReasons.map((reason) => ({
  value: reason,
  label: reason,
}));

const MIN_REASON_LENGTH = 5;

const PickupAttemptFailedModal = ({
  assignment,
  isSaving,
  onClose,
  onSubmit,
}: PickupAttemptFailedModalProps) => {
  const [selectedReason, setSelectedReason] = useState<string>(
    "Customer unavailable"
  );
  const [customReason, setCustomReason] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");

  const finalReason =
    selectedReason === "Other" ? customReason.trim() : selectedReason;

  const isValid = finalReason.length >= MIN_REASON_LENGTH;

  const handleReasonChange = (newReason: string) => {
    setSelectedReason(newReason);
    setErrorMessage("");
    if (newReason !== "Other") {
      setCustomReason("");
    }
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ): Promise<void> => {
    event.preventDefault();
    setErrorMessage("");

    if (!isValid) {
      setErrorMessage(
        `Reason must be at least ${MIN_REASON_LENGTH} characters long.`
      );
      return;
    }

    try {
      await onSubmit(finalReason);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to submit pickup attempt reason.";

      setErrorMessage(message);
    }
  };

  return (
    <div
      className="myn-agent-modal-backdrop"
      role="dialog"
      aria-modal="true"
      onClick={isSaving ? undefined : onClose}
    >
      <div className="myn-agent-modal" onClick={(e) => e.stopPropagation()}>
        <form onSubmit={(e) => void handleSubmit(e)}>
          <div className="myn-agent-modal-head">
            <div>
              <h3 className="myn-agent-modal-title">Mark Pickup Attempted</h3>
              <p className="myn-agent-task-meta" style={{ marginTop: 2 }}>
                {assignment.taskId} · {assignment.customerName}
              </p>
            </div>

            <button
              type="button"
              className="myn-agent-modal-close"
              onClick={onClose}
              disabled={isSaving}
              aria-label="Close"
            >
              <i className="bi bi-x-lg" />
            </button>
          </div>

          <div className="myn-agent-modal-body">
            {errorMessage ? (
              <div className="myn-agent-notice is-danger" role="alert">
                {errorMessage}
              </div>
            ) : null}

            <div className="myn-agent-notice is-warning">
              Please provide a reason why this pickup attempt could not be
              completed. This will update the task log and return pickup status.
            </div>

            <div style={{ marginBottom: 14 }}>
              <label className="myn-agent-label">Failed Attempt Reason</label>
              <ResponsiveDropdown
                value={selectedReason}
                options={reasonOptions}
                onChange={handleReasonChange}
              />
            </div>

            {selectedReason === "Other" ? (
              <div style={{ marginBottom: 14 }}>
                <label className="myn-agent-label">Custom Reason</label>
                <textarea
                  className="myn-agent-textarea"
                  rows={4}
                  value={customReason}
                  disabled={isSaving}
                  onChange={(event) => {
                    setCustomReason(event.target.value);
                    setErrorMessage("");
                  }}
                  placeholder="Enter failed pickup attempt reason..."
                />
                <div
                  style={{ fontSize: 11.5, color: "#7e818c", marginTop: 4 }}
                >
                  Minimum {MIN_REASON_LENGTH} characters required (
                  {customReason.trim().length}/{MIN_REASON_LENGTH}).
                </div>
              </div>
            ) : null}

            <div className="myn-agent-notice" style={{ marginBottom: 0 }}>
              <div>
                <strong>Return:</strong> {assignment.taskId}
              </div>
              {assignment.orderId ? (
                <div>
                  <strong>Order:</strong> {assignment.orderId}
                </div>
              ) : null}
              {assignment.scheduledSlot ? (
                <div>
                  <strong>Slot:</strong> {assignment.scheduledSlot}
                </div>
              ) : null}
              <div>
                <strong>Current Attempts:</strong> {assignment.attemptCount}
              </div>
            </div>
          </div>

          <div className="myn-agent-modal-foot">
            <button
              type="button"
              className="myn-agent-btn myn-agent-btn-outline"
              onClick={onClose}
              disabled={isSaving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="myn-agent-btn myn-agent-btn-primary"
              disabled={isSaving || !isValid}
            >
              <i className="bi bi-x-circle" />
              {isSaving ? "Saving..." : "Save Attempt"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PickupAttemptFailedModal;