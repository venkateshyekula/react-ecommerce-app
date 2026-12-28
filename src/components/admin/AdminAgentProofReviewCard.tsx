import { useEffect, useState } from "react";
import { agentProofVerificationService } from "../../services/agentProofVerificationService";
import type {
  AgentProofReviewRow,
  AgentProofVerificationStatus,
} from "../../types/agentProofVerification";
import "../../styles/adminPortal.css";

type AdminAgentProofReviewCardProps = {
  row: AgentProofReviewRow;
  isSaving: boolean;
  onReview: ({
    row,
    status,
    remarks,
  }: {
    row: AgentProofReviewRow;
    status: AgentProofVerificationStatus;
    remarks: string;
  }) => Promise<void>;
};

const formatLabel = (value?: string): string => {
  if (!value) {
    return "Not Available";
  }

  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

const getVerificationPillClass = (
  status: AgentProofVerificationStatus,
): string => {
  if (status === "VERIFIED") {
    return "is-success";
  }

  if (status === "REJECTED") {
    return "is-danger";
  }

  return "is-warning";
};

const isValidUrlOrDataUri = (url?: string): boolean => {
  if (!url) return false;

  const trimmedUrl = url.trim();

  if (
    trimmedUrl.startsWith("http://") ||
    trimmedUrl.startsWith("https://") ||
    trimmedUrl.startsWith("/")
  ) {
    return true;
  }

  if (trimmedUrl.startsWith("data:image/")) {
    const parts = trimmedUrl.split(",");
    return parts.length === 2 && parts[1].trim().length > 0;
  }

  return false;
};

const isImageProof = (row: AgentProofReviewRow): boolean => {
  const proofUrl = row.proofUrl?.toLowerCase().trim() ?? "";

  return (
    row.proofType === "PHOTO" ||
    proofUrl.startsWith("data:image/") ||
    proofUrl.endsWith(".png") ||
    proofUrl.endsWith(".jpg") ||
    proofUrl.endsWith(".jpeg") ||
    proofUrl.endsWith(".webp")
  );
};

const AdminAgentProofReviewCard = ({
  row,
  isSaving,
  onReview,
}: AdminAgentProofReviewCardProps) => {
  const [reviewRemarks, setReviewRemarks] = useState<string>(
    row.reviewRemarks ?? "",
  );
  const [hasImageError, setHasImageError] = useState<boolean>(false);

  useEffect(() => {
    setReviewRemarks(row.reviewRemarks ?? "");
    setHasImageError(false);
  }, [row.reviewRemarks, row.proofUrl]);

  const isRemarksInvalid = reviewRemarks.trim().length < 5;
  const isProofValid = isValidUrlOrDataUri(row.proofUrl);

  return (
    <article className="myn-admin-task-card">
      <div className="myn-admin-task-head">
        <div>
          <div className="myn-admin-chip-row">
            <span className="myn-admin-chip">{row.proofId}</span>
            <span className="myn-admin-chip">
              {formatLabel(row.sourceType)}
            </span>
            <span className="myn-admin-chip">{formatLabel(row.taskType)}</span>
          </div>

          <h3 className="myn-admin-task-title">
            {row.customerName ?? "Customer"}
          </h3>

          <p className="myn-admin-task-meta">
            Task: <strong>{row.taskId}</strong>
            {row.orderId ? (
              <>
                {" "}
                · Order: <strong>{row.orderId}</strong>
              </>
            ) : null}
          </p>
        </div>

        <span
          className={`myn-admin-pill ${getVerificationPillClass(
            row.verificationStatus,
          )}`}
        >
          {formatLabel(row.verificationStatus)}
        </span>
      </div>

      <div className="myn-admin-info-box">
        <div>
          <strong>Agent:</strong> {row.agentName} ({row.agentId})
        </div>

        {row.assignmentStatus ? (
          <div>
            <strong>Assignment Status:</strong>{" "}
            {formatLabel(row.assignmentStatus)}
          </div>
        ) : null}

        <div>
          <strong>Proof Type:</strong> {formatLabel(row.proofType)}
        </div>

        <div>
          <strong>Captured:</strong>{" "}
          {agentProofVerificationService.formatDateTime(row.capturedAt)}
        </div>

        {row.address ? (
          <div>
            <strong>Address:</strong> {row.address}
          </div>
        ) : null}
      </div>

      {row.proofUrl && isProofValid && !hasImageError ? (
        <div className="myn-admin-proof-box">
          <div className="myn-admin-proof-head">
            <span className="myn-admin-sub-title" style={{ margin: 0 }}>
              Proof Preview
            </span>

            <a
              href={row.proofUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="myn-admin-action-btn is-charcoal"
              style={{ textDecoration: "none" }}
            >
              View
              <i
                className="bi bi-box-arrow-up-right"
                style={{ marginLeft: 5 }}
                aria-hidden="true"
              />
            </a>
          </div>

          {isImageProof(row) ? (
            <div className="myn-admin-proof-img-wrap">
              <img
                src={row.proofUrl}
                alt={`Proof for task ${row.taskId}`}
                className="myn-admin-proof-img"
                onError={() => setHasImageError(true)}
              />
            </div>
          ) : (
            <div className="myn-admin-cell-sub">
              This proof is not an image preview. Use View to open it.
            </div>
          )}
        </div>
      ) : (
        <div className="myn-admin-capacity-box is-full">
          {row.proofUrl && (hasImageError || !isProofValid)
            ? "Invalid or corrupted proof URL/image structure."
            : "No proof image or proof URL attached."}
        </div>
      )}

      {row.otpCode || typeof row.otpVerified === "boolean" ? (
        <div className="myn-admin-assigned-box">
          <strong>OTP Verified:</strong> {row.otpVerified ? "Yes" : "No"}
          {row.otpCode ? (
            <div>
              <strong>OTP Code:</strong> {row.otpCode}
            </div>
          ) : null}
        </div>
      ) : null}

      {row.agentRemarks ? (
        <div className="myn-admin-info-box">
          <strong>Agent Remarks:</strong> {row.agentRemarks}
        </div>
      ) : null}

      {row.customerRemarks ? (
        <div className="myn-admin-info-box">
          <strong>Customer Remarks:</strong> {row.customerRemarks}
        </div>
      ) : null}

      {row.reviewedAt ? (
        <div className="myn-admin-capacity-box is-ok">
          <div>
            <strong>Reviewed By:</strong> {row.reviewedByName ?? "Admin"}
          </div>
          <div>
            <strong>Reviewed At:</strong>{" "}
            {agentProofVerificationService.formatDateTime(row.reviewedAt)}
          </div>
          {row.reviewRemarks ? (
            <div>
              <strong>Review Remarks:</strong> {row.reviewRemarks}
            </div>
          ) : null}
        </div>
      ) : null}

      <div style={{ marginTop: "auto" }}>
        <label
          className="myn-admin-label"
          htmlFor={`proof-remarks-${row.sourceType}-${row.id}`}
        >
          Review Remarks
        </label>
        <textarea
          id={`proof-remarks-${row.sourceType}-${row.id}`}
          className="myn-admin-textarea"
          rows={3}
          value={reviewRemarks}
          disabled={isSaving}
          onChange={(event) => setReviewRemarks(event.target.value)}
          placeholder="Add verification remarks (min 5 characters)..."
        />

        {isRemarksInvalid && reviewRemarks.length > 0 ? (
          <div className="myn-admin-field-error">
            Remarks must be at least 5 characters long.
          </div>
        ) : null}

        <div className="myn-admin-form-actions" style={{ marginTop: 12 }}>
          <button
            type="button"
            className="myn-admin-btn myn-admin-btn-danger-outline"
            disabled={isSaving || isRemarksInvalid}
            onClick={() =>
              void onReview({
                row,
                status: "REJECTED",
                remarks: reviewRemarks.trim(),
              })
            }
          >
            <i className="bi bi-x-circle" aria-hidden="true" />
            Reject Proof
          </button>

          <button
            type="button"
            className="myn-admin-btn myn-admin-btn-teal"
            disabled={isSaving || isRemarksInvalid}
            onClick={() =>
              void onReview({
                row,
                status: "VERIFIED",
                remarks: reviewRemarks.trim(),
              })
            }
          >
            <i className="bi bi-check-circle" aria-hidden="true" />
            Verify Proof
          </button>
        </div>
      </div>
    </article>
  );
};

export default AdminAgentProofReviewCard;