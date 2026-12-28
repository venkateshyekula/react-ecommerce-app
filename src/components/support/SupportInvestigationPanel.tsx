import type { CustomerSupportTicket } from "../../types/customerSupport";
import type { CouponRedemption } from "../../types/coupon";
import type { Order } from "../../types/order";
import type { PaymentTransaction } from "../../types/payment";
import type { RewardTransaction } from "../../types/rewards";
import type { WalletTransaction } from "../../types/wallet";
import { formatCurrency } from "../../utils/currencyFormatter";
import { buildSupportInvestigation } from "../../utils/supportInvestigationUtils";
import "./SupportLayout.css";

interface SupportInvestigationPanelProps {
  ticket: CustomerSupportTicket;
  relatedOrder?: Order | null;
  paymentTransactions: PaymentTransaction[];
  walletTransactions: WalletTransaction[];
  rewardTransactions: RewardTransaction[];
  couponRedemptions: CouponRedemption[];
  isLoading?: boolean;
}

// Maps investigation finding severity to a flat Myntra pill modifier class.
const getSeverityPillClass = (severity: string): string => {
  switch (severity) {
    case "SUCCESS":
      return "is-success";
    case "DANGER":
      return "is-danger";
    case "WARNING":
      return "is-warning";
    case "INFO":
    default:
      return "is-info";
  }
};

// Maps payment transaction status to a flat Myntra pill modifier class.
const getPaymentStatusPillClass = (status: string): string => {
  switch (status) {
    case "SUCCESS":
      return "is-success";
    case "FAILED":
      return "is-danger";
    case "PENDING":
      return "is-warning";
    case "REFUNDED":
      return "is-info";
    default:
      return "is-neutral";
  }
};

const SupportInvestigationPanel = ({
  ticket,
  relatedOrder,
  paymentTransactions,
  walletTransactions,
  rewardTransactions,
  couponRedemptions,
  isLoading = false
}: SupportInvestigationPanelProps) => {
  // Computes diagnostic findings and recommended next action across order/payment/benefit records.
  const investigation = buildSupportInvestigation({
    ticket,
    relatedOrder,
    paymentTransactions,
    walletTransactions,
    rewardTransactions,
    couponRedemptions
  });

  if (isLoading) {
    return (
      <div className="myn-sup-inv-panel">
        <div className="myn-sup-loading-inline">
          <span className="myn-sup-spinner" />
          <span>Loading investigation details...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="myn-sup-inv-panel">
      {/* Workspace header with detected issue label and ticket ID */}
      <div className="myn-sup-inv-head">
        <div>
          <h6 className="myn-sup-inv-title">Investigation Workspace</h6>
          <p className="myn-sup-inv-subtitle">{investigation.issueLabel}</p>
        </div>

        <span className="myn-sup-pill is-neutral">{ticket.ticketId}</span>
      </div>

      {/* Customer & order reference summary cards */}
      <div className="myn-sup-inv-mini-grid">
        <div className="myn-sup-inv-mini-card">
          <span>Customer</span>
          <strong>{ticket.userName}</strong>
          <small>{ticket.userEmail}</small>
        </div>

        <div className="myn-sup-inv-mini-card">
          <span>Order Reference</span>
          <strong>{ticket.orderId ?? "Not provided"}</strong>
          <small>{ticket.category}</small>
        </div>
      </div>

      {/* Order snapshot (rendered only when a matching order is linked) */}
      {relatedOrder ? (
        <div className="myn-sup-inv-section">
          <h6 className="myn-sup-inv-section-title">Order Snapshot</h6>

          <div className="myn-sup-inv-kv-grid">
            <div>
              Order ID: <strong>{relatedOrder.orderId}</strong>
            </div>
            <div>
              Order Status: <strong>{relatedOrder.orderStatus}</strong>
            </div>
            <div>
              Fulfillment:{" "}
              <strong>{relatedOrder.fulfillmentStatus ?? "Not assigned"}</strong>
            </div>
            <div>
              Payment: <strong>{relatedOrder.paymentMethod}</strong>
            </div>
            <div>
              Amount: <strong>{formatCurrency(relatedOrder.totalAmount)}</strong>
            </div>
            <div>
              Tracking Events:{" "}
              <strong>{relatedOrder.trackingEvents?.length ?? 0}</strong>
            </div>
          </div>
        </div>
      ) : null}

      {/* Payment transactions list */}
      {paymentTransactions.length > 0 ? (
        <div className="myn-sup-inv-section is-white">
          <h6 className="myn-sup-inv-section-title">Payment Transactions</h6>

          <div className="myn-sup-inv-pay-list">
            {paymentTransactions.map((transaction) => (
              <div className="myn-sup-inv-pay-row" key={transaction.id}>
                <div>
                  <strong className="myn-sup-inv-pay-id">
                    {transaction.paymentId}
                  </strong>
                  <p className="myn-sup-inv-pay-meta">
                    {transaction.gatewayReferenceId ?? "No gateway reference"} ·{" "}
                    {transaction.paymentMethod}
                  </p>
                  {transaction.issueFlag ? (
                    <p className="myn-sup-inv-pay-issue">
                      Issue: {transaction.issueFlag}
                    </p>
                  ) : null}
                </div>

                <div className="myn-sup-inv-pay-right">
                  <span
                    className={`myn-sup-pill ${getPaymentStatusPillClass(
                      transaction.status
                    )}`}
                  >
                    {transaction.status}
                  </span>
                  <p className="myn-sup-inv-pay-amount">
                    {formatCurrency(transaction.amount)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Automated diagnostic findings */}
      <div className="myn-sup-inv-findings">
        {investigation.findings.map((finding) => (
          <div className="myn-sup-inv-finding" key={finding.id}>
            <div className="myn-sup-inv-finding-head">
              <strong>{finding.title}</strong>
              <span
                className={`myn-sup-pill ${getSeverityPillClass(
                  finding.severity
                )}`}
              >
                {finding.severity}
              </span>
            </div>
            <p>{finding.description}</p>
          </div>
        ))}
      </div>

      {/* Recommended support action banner */}
      <div className="myn-sup-alert is-primary" role="alert">
        <strong>Recommended Action:</strong> {investigation.recommendedAction}
      </div>

      {/* Linked benefit/ledger activity counts */}
      <div className="myn-sup-inv-extra-row">
        <span>Wallet: {walletTransactions.length}</span>
        <span>Rewards: {rewardTransactions.length}</span>
        <span>Coupons: {couponRedemptions.length}</span>
      </div>
    </div>
  );
};

export default SupportInvestigationPanel;