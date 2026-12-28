import { useMemo, useState } from "react";
import type { RefundRequest, RefundStatus } from "../../types/refund";
import { formatCurrency } from "../../utils/currencyFormatter";
import {
  buildGatewayRefundReference,
  canCompleteRefund,
  canFailRefund,
  canMarkRefundProcessing,
  canStartRefund,
  formatRefundStatusLabel,
  isRefundReadOnly,
} from "../../utils/refundWorkflowUtils";
import RefundRequestStatusBadge from "./RefundRequestStatusBadge";

interface RefundRequestCardProps {
  refund: RefundRequest;
  isUpdating?: boolean;
  onUpdateStatus: ({
    refund,
    status,
    gatewayRefundReferenceId,
    resolutionNote,
  }: {
    refund: RefundRequest;
    status: RefundStatus;
    gatewayRefundReferenceId?: string;
    resolutionNote?: string;
  }) => Promise<void>;
}

const RefundRequestCard = ({
  refund,
  isUpdating = false,
  onUpdateStatus,
}: RefundRequestCardProps) => {
  const [gatewayRefundReferenceId, setGatewayRefundReferenceId] =
    useState<string>(
      refund.gatewayRefundReferenceId ??
        buildGatewayRefundReference(refund.refundId)
    );

  const [resolutionNote, setResolutionNote] = useState<string>(
    refund.resolutionNote ?? ""
  );

  const readOnly = isRefundReadOnly(refund);

  const recommendedAction = useMemo(() => {
    if (canStartRefund(refund)) {
      return "Review payment/order evidence and start refund if refund is valid.";
    }

    if (canMarkRefundProcessing(refund)) {
      return "Gateway refund has been initiated. Move to processing after refund request is accepted.";
    }

    if (canCompleteRefund(refund)) {
      return "Enter gateway refund reference and complete the refund after settlement confirmation.";
    }

    if (refund.status === "COMPLETED") {
      return "Refund is completed. No further action is required.";
    }

    if (refund.status === "FAILED") {
      return "Refund failed. Review resolution note and retry through a future workflow if needed.";
    }

    return "No action required.";
  }, [refund]);

  const formatRefundModeLabel = (value: string): string => {
    return value
      .replace(/_/g, " ")
      .toLowerCase()
      .replace(/\b\w/g, (character) => character.toUpperCase());
  };

  return (
    <article className="myn-sup-card">
      <div>
        {/* Header */}
        <div className="myn-sup-card-head">
          <div>
            <span className="myn-sup-pill">{refund.refundId}</span>
            <h3 className="myn-sup-card-title">
              {formatCurrency(refund.amount)} refund request
            </h3>
            <p className="myn-sup-card-sub">
              Payment: <strong>{refund.paymentId}</strong>
              {refund.orderId ? (
                <>
                  {" "}
                  · Order: <strong>{refund.orderId}</strong>
                </>
              ) : (
                " · Order: Not linked"
              )}
            </p>
          </div>

          <div className="myn-sup-card-badges">
            <RefundRequestStatusBadge status={refund.status} />
            <span className="myn-sup-pill">
              {formatRefundModeLabel(refund.refundMode)}
            </span>
          </div>
        </div>

        {/* Metadata Matrix */}
        <div className="myn-sup-meta-matrix">
          <div className="myn-sup-meta-cell">
            <span>Customer</span>
            <strong>{refund.userName ?? refund.userId}</strong>
          </div>

          <div className="myn-sup-meta-cell">
            <span>Assigned Team</span>
            <strong>{refund.assignedTeam}</strong>
          </div>

          <div className="myn-sup-meta-cell">
            <span>Created By</span>
            <strong>{refund.createdBy}</strong>
          </div>

          <div className="myn-sup-meta-cell">
            <span>Created</span>
            <strong>{new Date(refund.createdAt).toLocaleString("en-IN")}</strong>
          </div>
        </div>

        {/* Reason & Guidance */}
        <div className="myn-sup-notice myn-sup-mb-3">
          <span>
            <strong>Reason:</strong> {refund.reason}
          </span>
        </div>

        <div className="myn-sup-notice myn-sup-notice--info myn-sup-mb-3">
          <i className="bi bi-info-circle" aria-hidden="true" />
          <span>
            <strong>Recommended action:</strong> {recommendedAction}
          </span>
        </div>

        {/* Gateway Ref & Note Inputs */}
        <div className="myn-sup-form-grid-2">
          <div className="myn-sup-field">
            <label
              htmlFor={`gateway-ref-${refund.id}`}
              className="myn-sup-label"
            >
              Gateway Refund Reference
            </label>
            <input
              id={`gateway-ref-${refund.id}`}
              className="myn-sup-input"
              value={gatewayRefundReferenceId}
              disabled={readOnly || isUpdating}
              placeholder="Enter gateway refund reference"
              onChange={(event) =>
                setGatewayRefundReferenceId(event.target.value)
              }
            />
          </div>

          <div className="myn-sup-field">
            <label
              htmlFor={`resolution-note-${refund.id}`}
              className="myn-sup-label"
            >
              Resolution Note{" "}
              {canFailRefund(refund) ? (
                <span className="myn-sup-required">*</span>
              ) : null}
            </label>
            <textarea
              id={`resolution-note-${refund.id}`}
              className="myn-sup-textarea"
              rows={3}
              value={resolutionNote}
              disabled={readOnly || isUpdating}
              placeholder="Add refund processing note, settlement details, or failed reason."
              onChange={(event) => setResolutionNote(event.target.value)}
            />
          </div>
        </div>

        {refund.gatewayRefundReferenceId ? (
          <div className="myn-sup-notice myn-sup-notice--success myn-sup-mb-3">
            <i className="bi bi-check-circle" aria-hidden="true" />
            <span>
              <strong>Gateway Reference:</strong>{" "}
              {refund.gatewayRefundReferenceId}
            </span>
          </div>
        ) : null}

        {refund.resolutionNote ? (
          <div className="myn-sup-notice myn-sup-mb-3">
            <span>
              <strong>Resolution:</strong> {refund.resolutionNote}
            </span>
          </div>
        ) : null}
      </div>

      {/* Action Footer */}
      <div className="myn-sup-card-foot">
        {canStartRefund(refund) ? (
          <button
            type="button"
            className="myn-sup-btn myn-sup-btn--primary myn-sup-btn--sm"
            disabled={isUpdating}
            onClick={() =>
              void onUpdateStatus({
                refund,
                status: "INITIATED",
                gatewayRefundReferenceId,
                resolutionNote:
                  resolutionNote.trim() || "Refund initiated after review.",
              })
            }
          >
            Start Refund
          </button>
        ) : null}

        {canMarkRefundProcessing(refund) ? (
          <button
            type="button"
            className="myn-sup-btn myn-sup-btn--sm"
            disabled={isUpdating}
            onClick={() =>
              void onUpdateStatus({
                refund,
                status: "PROCESSING",
                gatewayRefundReferenceId,
                resolutionNote:
                  resolutionNote.trim() ||
                  "Refund moved to processing with gateway.",
              })
            }
          >
            Mark Processing
          </button>
        ) : null}

        {canCompleteRefund(refund) ? (
          <button
            type="button"
            className="myn-sup-btn myn-sup-btn--teal myn-sup-btn--sm"
            disabled={isUpdating || gatewayRefundReferenceId.trim().length === 0}
            onClick={() =>
              void onUpdateStatus({
                refund,
                status: "COMPLETED",
                gatewayRefundReferenceId,
                resolutionNote:
                  resolutionNote.trim() ||
                  "Refund completed and confirmed with gateway.",
              })
            }
          >
            Complete Refund
          </button>
        ) : null}

        {canFailRefund(refund) ? (
          <button
            type="button"
            className="myn-sup-btn myn-sup-btn--danger-outline myn-sup-btn--sm"
            disabled={isUpdating}
            onClick={() =>
              void onUpdateStatus({
                refund,
                status: "FAILED",
                gatewayRefundReferenceId,
                resolutionNote: resolutionNote.trim(),
              })
            }
          >
            Mark Failed
          </button>
        ) : null}

        {readOnly ? (
          <span className="myn-sup-pill">
            {formatRefundStatusLabel(refund.status)}
          </span>
        ) : null}
      </div>
    </article>
  );
};

export default RefundRequestCard;