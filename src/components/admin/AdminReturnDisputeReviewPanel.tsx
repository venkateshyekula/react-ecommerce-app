import { useState } from "react";
import type { SellerReturnDispute } from "../../types/sellerReturnDispute";
import { formatReturnLabel } from "../../utils/sellerReturnWorkflowUtils";
import AdminSellerEvidencePreview from "./AdminSellerEvidencePreview";
import AdminReturnDisputeTimeline from "./AdminReturnDisputeTimeline";
import "../../styles/adminPortal.css";

type AdminReturnDisputeReviewPanelProps = {
  dispute: SellerReturnDispute;
  isSaving: boolean;
  onApprove: (remarks: string) => Promise<void>;
  onReject: (remarks: string) => Promise<void>;
  onNeedEvidence: (remarks: string) => Promise<void>;
};

const MIN_REMARKS_LENGTH = 5;

const getDisputePillClass = (status?: string | null): string => {
  const normalizedStatus = status?.trim().toUpperCase() ?? "";

  if (["APPROVED", "RESOLVED", "ACCEPTED"].includes(normalizedStatus)) {
    return "is-success";
  }

  if (["REJECTED", "DECLINED", "CANCELLED"].includes(normalizedStatus)) {
    return "is-danger";
  }

  if (normalizedStatus === "NEEDS_MORE_EVIDENCE") {
    return "is-pink";
  }

  return "is-warning";
};

const AdminReturnDisputeReviewPanel = ({
  dispute,
  isSaving,
  onApprove,
  onReject,
  onNeedEvidence,
}: AdminReturnDisputeReviewPanelProps) => {
  const [remarks, setRemarks] = useState<string>("");

  const isRemarksInvalid = remarks.trim().length < MIN_REMARKS_LENGTH;

  const hasSellerReReviewEvidence =
    Boolean(dispute.sellerAdditionalRemarks) ||
    Boolean(dispute.sellerEvidence && dispute.sellerEvidence.length > 0);

  return (
    <article
      className="myn-seller-panel"
      style={{ display: "flex", flexDirection: "column", gap: 14 }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <div>
          <span className="myn-seller-pill is-info">{dispute.disputeId}</span>
          <h3 className="myn-restock-title" style={{ marginTop: 6 }}>
            {dispute.productName}
          </h3>
          <p className="myn-restock-meta">
            Seller: {dispute.sellerName} &middot; Order {dispute.orderId}
          </p>
        </div>

        <span
          className={`myn-seller-pill ${getDisputePillClass(dispute.status)}`}
        >
          {formatReturnLabel(dispute.status)}
        </span>
      </div>

      <div className="myn-admin-note">
        <div>
          <strong>Return ID:</strong> {dispute.returnRequestId}
        </div>
        <div>
          <strong>Product ID:</strong> {dispute.productId}
        </div>
        <div>
          <strong>Reason:</strong> {formatReturnLabel(dispute.disputeReason)}
        </div>
        <div>
          <strong>Description:</strong> {dispute.disputeDescription}
        </div>
        {dispute.qcRemarks ? (
          <div>
            <strong>Warehouse QC Remarks:</strong> {dispute.qcRemarks}
          </div>
        ) : null}
      </div>

      {dispute.adminRemarks ? (
        <div className="myn-admin-note is-suggested">
          <strong>Previous Admin Remarks:</strong> {dispute.adminRemarks}
        </div>
      ) : null}

      <div className="myn-dispute-split">
        <AdminSellerEvidencePreview dispute={dispute} />
        <AdminReturnDisputeTimeline dispute={dispute} />
      </div>

      {hasSellerReReviewEvidence ? (
        <div className="myn-admin-note is-success">
          <i
            className="bi bi-info-circle"
            style={{ marginRight: 6 }}
            aria-hidden="true"
          />
          Seller has submitted additional evidence. Review the seller response
          and evidence before making a final decision.
        </div>
      ) : null}

      <div className="myn-admin-field">
        <label className="myn-admin-label">Admin Review Remarks</label>
        <textarea
          className="myn-admin-textarea"
          rows={3}
          value={remarks}
          disabled={isSaving}
          onChange={(event) => setRemarks(event.target.value)}
          placeholder="Add decision remarks for seller and internal return review..."
        />
        <span
          className="myn-seller-cell-meta"
          style={{ color: isRemarksInvalid ? "#b77900" : "#7e818c" }}
        >
          {isRemarksInvalid
            ? `Remarks must be at least ${MIN_REMARKS_LENGTH} characters long to take action.`
            : "Remarks will be visible to the seller."}
        </span>
      </div>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "flex-end",
          gap: 10,
        }}
      >
        <button
          type="button"
          className="myn-btn-warning-outline"
          disabled={isSaving || isRemarksInvalid}
          onClick={() => void onNeedEvidence(remarks.trim())}
        >
          <i className="bi bi-question-circle" aria-hidden="true" />
          Need More Evidence
        </button>

        <button
          type="button"
          className="myn-btn-danger-outline"
          disabled={isSaving || isRemarksInvalid}
          onClick={() => void onReject(remarks.trim())}
        >
          <i className="bi bi-x-circle" aria-hidden="true" />
          Reject Dispute
        </button>

        <button
          type="button"
          className="myn-btn-success"
          disabled={isSaving || isRemarksInvalid}
          onClick={() => void onApprove(remarks.trim())}
        >
          <i className="bi bi-check-circle" aria-hidden="true" />
          Approve Seller Dispute
        </button>
      </div>
    </article>
  );
};

export default AdminReturnDisputeReviewPanel;