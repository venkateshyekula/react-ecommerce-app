import { useState } from "react";
import type {
  ReturnPickupProof,
  ReturnPickupProofVerificationStatus,
} from "../../types/returnPackageTracking";
import {
  formatPickupProofVerificationStatus,
  isPickupProofActionable,
} from "../../utils/returnPackageTrackingUtils";

interface ReturnPickupProofVerificationPanelProps {
  proofs: ReturnPickupProof[];
  canVerifyProof?: boolean;
  isUpdating?: boolean;
  onVerifyProof: (proof: ReturnPickupProof) => Promise<void>;
  onRejectProof: (
    proof: ReturnPickupProof,
    rejectionReason: string,
  ) => Promise<void>;
}

// Map pickup proof verification status to flat Myntra pill modifier
const getProofPillClass = (
  status: ReturnPickupProofVerificationStatus,
): string => {
  switch (status) {
    case "VERIFIED":
      return "is-success";
    case "REJECTED":
      return "is-danger";
    case "PENDING_VERIFICATION":
    default:
      return "is-warning";
  }
};

const ReturnPickupProofVerificationPanel = ({
  proofs,
  canVerifyProof = false,
  isUpdating = false,
  onVerifyProof,
  onRejectProof,
}: ReturnPickupProofVerificationPanelProps) => {
  const [rejectionReasonByProofId, setRejectionReasonByProofId] = useState<
    Record<string, string>
  >({});

  // Track which specific proof card is currently processing an action
  const [actioningProofId, setActioningProofId] = useState<string>("");

  if (proofs.length === 0) {
    return (
      <div className="myn-sup-ev-empty">No pickup proof uploaded yet.</div>
    );
  }

  const handleVerify = async (proof: ReturnPickupProof) => {
    setActioningProofId(proof.id);
    try {
      await onVerifyProof(proof);
    } finally {
      setActioningProofId("");
    }
  };

  const handleReject = async (proof: ReturnPickupProof, reason: string) => {
    setActioningProofId(proof.id);
    try {
      await onRejectProof(proof, reason);
      // Clean up local rejection note upon successful submit
      setRejectionReasonByProofId((prev) => {
        const copy = { ...prev };
        delete copy[proof.id];
        return copy;
      });
    } finally {
      setActioningProofId("");
    }
  };

  return (
    <div className="myn-sup-proof-list">
      {proofs.map((proof) => {
        const rejectionReason = rejectionReasonByProofId[proof.id] ?? "";
        const canTakeAction = canVerifyProof && isPickupProofActionable(proof);
        const isCurrentCardProcessing =
          isUpdating && actioningProofId === proof.id;

        return (
          <div className="myn-sup-proof-card" key={proof.id}>
            {/* Proof header: ID pill, condition, uploader timestamp, verification badge */}
            <div className="myn-sup-proof-head">
              <div>
                <span className="myn-sup-pill is-neutral">{proof.proofId}</span>

                <h6 className="myn-sup-proof-title">
                  Pickup Proof · {proof.packageCondition}
                </h6>

                <p className="myn-sup-proof-sub">
                  Uploaded by {proof.uploadedByName ?? "Pickup Agent"} on{" "}
                  {new Date(proof.uploadedAt).toLocaleString("en-IN", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </p>
              </div>

              <span
                className={`myn-sup-pill ${getProofPillClass(
                  proof.verificationStatus,
                )}`}
              >
                {formatPickupProofVerificationStatus(proof.verificationStatus)}
              </span>
            </div>

            {/* Uploaded pickup proof image preview */}
            {proof.packagePhotoDataUrl ? (
              <div className="myn-sup-proof-img-wrap">
                <img
                  src={proof.packagePhotoDataUrl}
                  alt={`Condition verification proof for ${proof.proofId}`}
                  className="myn-sup-proof-img"
                />
              </div>
            ) : null}

            {/* Verification metadata grid */}
            <div className="myn-sup-proof-info-grid">
              <div className="myn-sup-proof-info-box">
                <span className="myn-sup-proof-info-label">OTP Verified</span>
                <span className="myn-sup-proof-info-value">
                  {proof.otpVerified ? "Yes" : "No"}
                </span>
              </div>

              <div className="myn-sup-proof-info-box">
                <span className="myn-sup-proof-info-label">
                  Signature Captured
                </span>
                <span className="myn-sup-proof-info-value">
                  {proof.customerSignatureCaptured ? "Yes" : "No"}
                </span>
              </div>

              <div className="myn-sup-proof-info-box">
                <span className="myn-sup-proof-info-label">Pickup Agent</span>
                <span className="myn-sup-proof-info-value">
                  {proof.pickupAgentName ?? "-"}
                </span>
              </div>

              <div className="myn-sup-proof-info-box">
                <span className="myn-sup-proof-info-label">
                  Pickup Location
                </span>
                <span className="myn-sup-proof-info-value">
                  {proof.pickupLocation ?? "-"}
                </span>
              </div>
            </div>

            {/* Customer / Agent remarks */}
            {proof.customerRemarks || proof.agentRemarks ? (
              <div className="myn-sup-proof-remarks">
                {proof.customerRemarks ? (
                  <p>
                    <strong>Customer Remarks:</strong> {proof.customerRemarks}
                  </p>
                ) : null}

                {proof.agentRemarks ? (
                  <p>
                    <strong>Agent Remarks:</strong> {proof.agentRemarks}
                  </p>
                ) : null}
              </div>
            ) : null}

            {/* Rejection / Verification status notices */}
            {proof.rejectionReason ? (
              <div className="myn-sup-proof-notice is-danger">
                <strong>Rejected:</strong> {proof.rejectionReason}
              </div>
            ) : null}

            {proof.verificationStatus === "VERIFIED" ? (
              <div className="myn-sup-proof-notice is-success">
                Verified by <strong>{proof.verifiedByName}</strong> on{" "}
                {proof.verifiedAt
                  ? new Date(proof.verifiedAt).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })
                  : "-"}
              </div>
            ) : null}

            {/* Actionable verify / reject controls */}
            {canTakeAction ? (
              <div className="myn-sup-proof-actions-block">
                <div className="myn-sup-field">
                  <label
                    htmlFor={`rejectionReason-${proof.id}`}
                    className="myn-sup-field-label"
                  >
                    Rejection Reason
                  </label>

                  <textarea
                    id={`rejectionReason-${proof.id}`}
                    className="myn-sup-textarea"
                    rows={2}
                    placeholder="Enter reason details only if rejecting this proof submission..."
                    value={rejectionReason}
                    disabled={isUpdating}
                    onChange={(event) =>
                      setRejectionReasonByProofId((previousValues) => ({
                        ...previousValues,
                        [proof.id]: event.target.value,
                      }))
                    }
                  />
                </div>

                <div className="myn-sup-proof-btn-row">
                  <button
                    type="button"
                    className="myn-sup-btn is-sm is-success"
                    disabled={isUpdating}
                    onClick={() => void handleVerify(proof)}
                  >
                    {isCurrentCardProcessing ? (
                      <span
                        className="myn-sup-spinner"
                        role="status"
                        aria-hidden="true"
                      />
                    ) : (
                      <i className="bi bi-check2-circle" />
                    )}
                    Verify Proof
                  </button>

                  <button
                    type="button"
                    className="myn-sup-btn is-sm is-danger-outline"
                    disabled={isUpdating || rejectionReason.trim().length === 0}
                    onClick={() =>
                      void handleReject(proof, rejectionReason.trim())
                    }
                  >
                    {isCurrentCardProcessing ? (
                      <span
                        className="myn-sup-spinner"
                        role="status"
                        aria-hidden="true"
                      />
                    ) : (
                      <i className="bi bi-x-circle" />
                    )}
                    Reject Proof
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

export default ReturnPickupProofVerificationPanel;