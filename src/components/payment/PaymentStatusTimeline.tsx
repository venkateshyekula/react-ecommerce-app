import type { PaymentTransaction } from "../../types/payment";
import { formatCurrency } from "../../utils/currencyFormatter";

import "./paymentGateway.css";

interface PaymentStatusTimelineProps {
  payment: PaymentTransaction;
}

const getToneClass = (value?: string | null): string => {
  if (!value || value === "-" || value === "NOT_REQUIRED") {
    return "myn-pg-pill";
  }

  const normalized = value.toUpperCase();

  if (
    normalized.includes("CAPTURED") ||
    normalized.includes("SUCCESS") ||
    normalized.includes("PAID") ||
    normalized.includes("PROCESSED")
  ) {
    return "myn-pg-pill myn-pg-pill-success";
  }

  if (
    normalized.includes("FAIL") ||
    normalized.includes("TIMEOUT") ||
    normalized.includes("ERROR") ||
    normalized.includes("MISMATCH")
  ) {
    return "myn-pg-pill myn-pg-pill-danger";
  }

  if (normalized.includes("PENDING") || normalized.includes("REQUESTED")) {
    return "myn-pg-pill myn-pg-pill-warning";
  }

  return "myn-pg-pill myn-pg-pill-info";
};

const PaymentStatusTimeline = ({ payment }: PaymentStatusTimelineProps) => {
  return (
    <section className="myn-pg-card" aria-label="Payment status timeline">
      <div className="myn-pg-header">
        <div>
          <h6 className="myn-pg-title">Payment Status Timeline</h6>
          <p className="myn-pg-subtitle">
            Snapshot of the transaction, gateway, and refund lifecycle.
          </p>
        </div>

        <span className={getToneClass(payment.status)}>{payment.status}</span>
      </div>

      <div className="myn-pg-meta">
        <div className="myn-pg-meta-item">
          <span className="myn-pg-meta-label">Payment ID</span>
          <span className="myn-pg-meta-value">{payment.paymentId}</span>
        </div>

        <div className="myn-pg-meta-item">
          <span className="myn-pg-meta-label">Amount</span>
          <span className="myn-pg-meta-value">
            {formatCurrency(payment.amount)}
          </span>
        </div>

        <div className="myn-pg-meta-item">
          <span className="myn-pg-meta-label">Linked Order</span>
          <span className="myn-pg-meta-value">
            {payment.orderId ?? "Not linked"}
          </span>
        </div>

        <div className="myn-pg-meta-item">
          <span className="myn-pg-meta-label">Gateway Status</span>
          <span className={getToneClass(payment.gatewayStatus)}>
            {payment.gatewayStatus ?? "-"}
          </span>
        </div>

        <div className="myn-pg-meta-item">
          <span className="myn-pg-meta-label">Gateway Reference</span>
          <span className="myn-pg-meta-value">
            {payment.gatewayReferenceId ?? "-"}
          </span>
        </div>

        <div className="myn-pg-meta-item">
          <span className="myn-pg-meta-label">Refund Status</span>
          <span className={getToneClass(payment.refundStatus)}>
            {payment.refundStatus ?? "NOT_REQUIRED"}
          </span>
        </div>

        <div className="myn-pg-meta-item">
          <span className="myn-pg-meta-label">Issue Flag</span>
          <span className={getToneClass(payment.issueFlag)}>
            {payment.issueFlag ?? "-"}
          </span>
        </div>
      </div>
    </section>
  );
};

export default PaymentStatusTimeline;