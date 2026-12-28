import type { RefundRequest } from "../../types/refund";
import { formatCurrency } from "../../utils/currencyFormatter";
import type { PaymentReconciliationRecord } from "../../utils/paymentReconciliationUtils";
import { formatReconciliationIssueType } from "../../utils/paymentReconciliationUtils";
import PaymentReconciliationStatusBadge from "./PaymentReconciliationStatusBadge";

interface PaymentReconciliationCardProps {
  record: PaymentReconciliationRecord;
  isCreatingRefund?: boolean;
  onCreateRefundRequest: (record: PaymentReconciliationRecord) => Promise<void>;
}

const formatRefundStatus = (refund: RefundRequest): string => {
  if (!refund?.status) return "Unknown";
  return refund.status
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

const formatDisplayValue = (value?: string | null): string => {
  return value && value.trim().length > 0 ? value : "-";
};

const PaymentReconciliationCard = ({
  record,
  isCreatingRefund = false,
  onCreateRefundRequest,
}: PaymentReconciliationCardProps) => {
  const { payment, checkoutSession, refundRequests } = record;

  const handleRefundClick = async (): Promise<void> => {
    const confirmMessage = `Are you sure you want to initialize a refund request of ${formatCurrency(
      payment.amount
    )} for Payment ID: ${payment.paymentId}?`;

    if (window.confirm(confirmMessage)) {
      await onCreateRefundRequest(record);
    }
  };

  return (
    <article className="myn-sup-card">
      <div>
        {/* Header */}
        <div className="myn-sup-card-head">
          <div>
            <span className="myn-sup-pill">{payment.paymentId}</span>
            <h3 className="myn-sup-card-title">{record.title}</h3>
            <p className="myn-sup-card-sub">
              {formatReconciliationIssueType(record.issueType)}
            </p>
          </div>

          <div className="myn-sup-card-badges">
            <PaymentReconciliationStatusBadge severity={record.severity} />
            <span className="myn-sup-pill">{payment.status}</span>
          </div>
        </div>

        {/* Description */}
        <p className="myn-sup-card-desc">{record.description}</p>

        {/* Data Matrix */}
        <div className="myn-sup-meta-matrix">
          <div className="myn-sup-meta-cell">
            <span>Amount</span>
            <strong>{formatCurrency(payment.amount)}</strong>
          </div>

          <div className="myn-sup-meta-cell">
            <span>Payment Method</span>
            <strong>{payment.paymentMethod}</strong>
          </div>

          <div className="myn-sup-meta-cell">
            <span>Gateway Status</span>
            <strong>{(payment.gatewayStatus ?? "-").toUpperCase()}</strong>
          </div>

          <div className="myn-sup-meta-cell">
            <span>Order ID</span>
            <strong>{payment.orderId ?? "Not linked"}</strong>
          </div>

          <div className="myn-sup-meta-cell myn-sup-meta-cell--wide">
            <span>Gateway Reference</span>
            <strong title={formatDisplayValue(payment.gatewayReferenceId)}>
              {formatDisplayValue(payment.gatewayReferenceId)}
            </strong>
          </div>

          <div className="myn-sup-meta-cell">
            <span>Refund Status</span>
            <strong>
              {formatDisplayValue(payment.refundStatus ?? "NOT_REQUIRED")}
            </strong>
          </div>

          <div className="myn-sup-meta-cell">
            <span>Issue Flag</span>
            <strong>{payment.issueFlag ?? "-"}</strong>
          </div>

          <div className="myn-sup-meta-cell myn-sup-meta-cell--wide">
            <span>Checkout Session</span>
            <strong>
              {formatDisplayValue(checkoutSession?.status ?? "Not found")}
            </strong>
          </div>
        </div>

        {/* Recommended Action */}
        <div className="myn-sup-notice myn-sup-mb-3">
          <i className="bi bi-lightbulb" aria-hidden="true" />
          <span>
            <strong>Recommended action:</strong> {record.recommendedAction}
          </span>
        </div>

        {/* Linked Refund Requests */}
        {refundRequests && refundRequests.length > 0 ? (
          <div>
            <h4 className="myn-sup-card-section-title">
              Linked Refund Requests
            </h4>
            <div className="myn-sup-stack">
              {refundRequests.map((refund) => (
                <div className="myn-sup-mini-row" key={refund.id}>
                  <div>
                    <strong>{refund.refundId}</strong>
                    <p>
                      {formatCurrency(refund.amount)} ·{" "}
                      {refund.refundMode.replace(/_/g, " ")}
                    </p>
                  </div>
                  <span className="myn-sup-pill">
                    {formatRefundStatus(refund)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {/* Primary Action */}
      {record.canCreateRefundRequest ? (
        <div className="myn-sup-card-foot">
          <button
            type="button"
            className="myn-sup-btn myn-sup-btn--danger-outline myn-sup-btn--sm"
            disabled={isCreatingRefund}
            onClick={() => void handleRefundClick()}
          >
            {isCreatingRefund ? (
              <>
                <span
                  className="myn-sup-spinner"
                  role="status"
                  aria-hidden="true"
                />
                Creating Refund...
              </>
            ) : (
              <>
                <i className="bi bi-arrow-counterclockwise" aria-hidden="true" />
                Create Refund Request
              </>
            )}
          </button>
        </div>
      ) : null}
    </article>
  );
};

export default PaymentReconciliationCard;