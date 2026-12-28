import type { ReturnPickupAttempt } from "../../types/returnPickup";
import { formatPickupLabel } from "../../utils/returnPickupUtils";
import "../support/SupportLayout.css";

interface PickupAttemptHistoryProps {
  attempts: ReturnPickupAttempt[];
}

// Flat Myntra pill mapping for pickup attempt status values.
const getAttemptStatusPillClass = (status: string): string => {
  switch (status.toUpperCase()) {
    case "PICKED_UP":
    case "COMPLETED":
      return "is-success";
    case "FAILED":
    case "FAILED_ATTEMPT":
      return "is-danger";
    case "OUT_FOR_PICKUP":
    case "RESCHEDULED":
      return "is-warning";
    case "ASSIGNED":
    case "SCHEDULED":
      return "is-info";
    default:
      return "is-neutral";
  }
};

const PickupAttemptHistory = ({ attempts }: PickupAttemptHistoryProps) => {
  if (attempts.length === 0) {
    return (
      <div className="myn-sup-pickup-hist">
        <h6 className="myn-sup-pickup-hist-title">Pickup Attempt History</h6>
        <p className="myn-sup-pickup-hist-sub">
          No pickup attempts have been recorded yet.
        </p>
      </div>
    );
  }

  return (
    <div className="myn-sup-pickup-hist">
      <div className="myn-sup-pickup-hist-head">
        <div>
          <h6 className="myn-sup-pickup-hist-title">Pickup Attempt History</h6>
          <p className="myn-sup-pickup-hist-sub">
            Partner assignment, pickup progress, and failed attempts.
          </p>
        </div>

        <span className="myn-sup-pill is-neutral">
          {attempts.length} attempts
        </span>
      </div>

      <div className="myn-sup-pickup-hist-list">
        {attempts.map((attempt) => (
          <div className="myn-sup-pickup-hist-row" key={attempt.id}>
            <div>
              <strong>
                Attempt #{attempt.attemptNumber} · {attempt.partnerName}
              </strong>

              <p className="myn-sup-pickup-hist-meta">
                {attempt.scheduledPickupDate
                  ? new Date(attempt.scheduledPickupDate).toLocaleDateString(
                      "en-IN",
                    )
                  : "Date pending"}{" "}
                · {attempt.pickupSlot}
              </p>

              {attempt.failureReason ? (
                <p className="myn-sup-pickup-hist-fail">
                  Failure: {attempt.failureReason}
                </p>
              ) : null}

              {attempt.pickupProofCode ? (
                <p className="myn-sup-pickup-hist-proof">
                  Proof: {attempt.pickupProofCode}
                </p>
              ) : null}
            </div>

            <div className="myn-sup-pickup-hist-right">
              <span
                className={`myn-sup-pill ${getAttemptStatusPillClass(
                  attempt.status,
                )}`}
              >
                {formatPickupLabel(attempt.status)}
              </span>

              <p className="myn-sup-pickup-hist-meta">
                {new Date(attempt.updatedAt).toLocaleString("en-IN")}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PickupAttemptHistory;