import type { CouponRedemption } from "../../types/couponRedemption";
import type { CustomerSupportTicket } from "../../types/customerSupport";
import type { Order } from "../../types/order";
import type { PaymentTransaction } from "../../types/payment";
import type { RefundRequest, RefundStatus } from "../../types/refund";
import type { RewardTransaction } from "../../types/rewards";
import type {
  SupportEscalation,
  SupportEscalationTeam,
} from "../../types/supportEscalation";
import type { WalletTransaction } from "../../types/wallet";
import { formatCurrency } from "../../utils/currencyFormatter";

interface SupportEscalationEvidencePanelProps {
  escalation: SupportEscalation;
  ticket?: CustomerSupportTicket | null;
  relatedOrder?: Order | null;
  paymentTransactions?: PaymentTransaction[];
  walletTransactions?: WalletTransaction[];
  rewardTransactions?: RewardTransaction[];
  couponRedemptions?: CouponRedemption[];
  refundRequests?: RefundRequest[];
  isLoading?: boolean;
}

type EvidenceSeverity = "OK" | "WARNING" | "DANGER" | "INFO";

/**
 * Maps finding severity to a strict Myntra flat status pill class.
 */
const getEvidencePillClass = (value: EvidenceSeverity): string => {
  switch (value) {
    case "OK":
      return "myn-sup-pill myn-sup-pill--teal";
    case "DANGER":
      return "myn-sup-pill myn-sup-pill--pink";
    case "WARNING":
      return "myn-sup-pill myn-sup-pill--amber";
    case "INFO":
    default:
      return "myn-sup-pill";
  }
};

/**
 * Maps finding severity to the corresponding subtle flat background container.
 */
const getEvidenceFindingClass = (value: EvidenceSeverity): string => {
  switch (value) {
    case "OK":
      return "myn-sup-ev-finding myn-sup-ev-finding--ok";
    case "DANGER":
      return "myn-sup-ev-finding myn-sup-ev-finding--danger";
    case "WARNING":
      return "myn-sup-ev-finding myn-sup-ev-finding--warning";
    case "INFO":
    default:
      return "myn-sup-ev-finding";
  }
};

/**
 * Maps refund lifecycle status to a strict Myntra flat status pill class.
 */
const getRefundStatusPillClass = (status: RefundStatus): string => {
  switch (status) {
    case "PENDING_REVIEW":
    case "PENDING":
    case "PROCESSING":
      return "myn-sup-pill myn-sup-pill--amber";
    case "COMPLETED":
      return "myn-sup-pill myn-sup-pill--teal";
    case "FAILED":
    case "CANCELLED":
      return "myn-sup-pill myn-sup-pill--pink";
    case "INITIATED":
    default:
      return "myn-sup-pill";
  }
};

/**
 * Converts SNAKE_CASE enum values into readable Title Case text.
 */
const formatLabel = (value: string | null | undefined): string => {
  if (!value) return "-";
  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

/**
 * Renders a single key-value row inside an evidence summary card.
 */
const EvidenceRow = ({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
}) => {
  return (
    <div className="myn-sup-ev-row">
      <span>{label}</span>
      <strong>
        {value === undefined || value === null || value === "" ? "-" : value}
      </strong>
    </div>
  );
};

/**
 * Renders a severity-coded diagnostic finding callout at the bottom of the panel.
 */
const EvidenceFinding = ({
  severity,
  title,
  description,
}: {
  severity: EvidenceSeverity;
  title: string;
  description: string;
}) => {
  return (
    <div className={getEvidenceFindingClass(severity)}>
      <div className="myn-sup-ev-finding-head">
        <strong className="myn-sup-ev-finding-title">{title}</strong>
        <span className={getEvidencePillClass(severity)}>{severity}</span>
      </div>
      <p className="myn-sup-ev-finding-desc">{description}</p>
    </div>
  );
};

/**
 * Generates payment-specific automated findings when the escalation
 * belongs to the PAYMENT_FINANCE team.
 */
const getPaymentFinding = ({
  team,
  relatedOrder,
  paymentTransactions,
}: {
  team: SupportEscalationTeam;
  relatedOrder?: Order | null;
  paymentTransactions: PaymentTransaction[];
}) => {
  if (team !== "PAYMENT_FINANCE") return null;

  const successfulUnlinkedPayment = paymentTransactions.find(
    (payment) =>
      payment.status === "SUCCESS" &&
      (!payment.orderId ||
        payment.issueFlag === "ORDER_NOT_CREATED" ||
        payment.issueFlag === "DUPLICATE_DEBIT")
  );

  const refundRequiredPayment = paymentTransactions.find(
    (payment) =>
      payment.status === "REFUND_REQUIRED" ||
      payment.refundStatus === "PENDING_REVIEW"
  );

  if (successfulUnlinkedPayment && !relatedOrder) {
    return (
      <EvidenceFinding
        severity="DANGER"
        title="Captured payment without linked order"
        description="A successful payment exists, but no related order record is available. Refund or manual order review is required."
      />
    );
  }

  if (refundRequiredPayment) {
    return (
      <EvidenceFinding
        severity="WARNING"
        title="Refund review required"
        description="A payment transaction is marked as refund required or pending review. Refund Team should validate and process the refund request."
      />
    );
  }

  if (successfulUnlinkedPayment) {
    return (
      <EvidenceFinding
        severity="WARNING"
        title="Payment needs review"
        description="A payment issue flag is present. Verify gateway reference and order linkage before resolving."
      />
    );
  }

  if (paymentTransactions.length === 0) {
    return (
      <EvidenceFinding
        severity="WARNING"
        title="No payment transaction found"
        description="No payment records were found for this user/order. Ask support to collect payment reference or screenshot."
      />
    );
  }

  return null;
};

/**
 * Generates refund-specific automated findings when the escalation
 * belongs to the REFUND_TEAM.
 */
const getRefundFinding = ({
  team,
  refundRequests,
  paymentTransactions,
}: {
  team: SupportEscalationTeam;
  refundRequests: RefundRequest[];
  paymentTransactions: PaymentTransaction[];
}) => {
  if (team !== "REFUND_TEAM") return null;

  const refundRequiredPayment = paymentTransactions.some(
    (payment) =>
      payment.status === "REFUND_REQUIRED" ||
      payment.refundStatus === "PENDING_REVIEW" ||
      payment.issueFlag === "ORDER_NOT_CREATED" ||
      payment.issueFlag === "DUPLICATE_DEBIT"
  );

  const pendingRefund = refundRequests.find(
    (refund) =>
      refund.status === "PENDING_REVIEW" ||
      refund.status === "PENDING" ||
      refund.status === "INITIATED" ||
      refund.status === "PROCESSING"
  );

  const completedRefund = refundRequests.find(
    (refund) => refund.status === "COMPLETED"
  );

  if (refundRequiredPayment && refundRequests.length === 0) {
    return (
      <EvidenceFinding
        severity="DANGER"
        title="Refund request missing"
        description="Payment indicates refund review is required, but no refund request record was found. Create or verify refund request before resolving."
      />
    );
  }

  if (pendingRefund) {
    return (
      <EvidenceFinding
        severity="WARNING"
        title="Refund is still in progress"
        description="A refund request exists but is not completed yet. Continue refund workflow and add gateway refund reference before completion."
      />
    );
  }

  if (completedRefund) {
    return (
      <EvidenceFinding
        severity="OK"
        title="Refund completed"
        description="Refund request is completed. Verify gateway refund reference and resolution note before closing escalation."
      />
    );
  }

  if (refundRequests.length === 0) {
    return (
      <EvidenceFinding
        severity="INFO"
        title="No refund request loaded"
        description="No refund request is currently linked to this issue. If payment requires refund, create or verify the refund queue record."
      />
    );
  }

  return null;
};

/**
 * Displays cross-service investigation evidence (order, payment, refund,
 * wallet, rewards, coupons, and automated findings) for a single escalation.
 */
const SupportEscalationEvidencePanel = ({
  escalation,
  ticket,
  relatedOrder,
  paymentTransactions = [],
  walletTransactions = [],
  rewardTransactions = [],
  couponRedemptions = [],
  refundRequests = [],
  isLoading = false,
}: SupportEscalationEvidencePanelProps) => {
  // Show inline flat spinner while parent is fetching evidence records
  if (isLoading) {
    return (
      <div className="myn-sup-ev-panel">
        <div className="myn-sup-ev-loading">
          <span
            className="myn-sup-spinner"
            role="status"
            aria-label="Loading evidence"
          />
          <span>Loading investigation evidence...</span>
        </div>
      </div>
    );
  }

  const orderId = escalation.orderId ?? ticket?.orderId ?? "Not provided";

  const paymentFinding = getPaymentFinding({
    team: escalation.team,
    relatedOrder,
    paymentTransactions,
  });

  const refundFinding = getRefundFinding({
    team: escalation.team,
    refundRequests,
    paymentTransactions,
  });

  return (
    <div className="myn-sup-ev-panel">
      {/* Panel header */}
      <div className="myn-sup-ev-head">
        <div>
          <h3 className="myn-sup-ev-title">Investigation Evidence</h3>
          <p className="myn-sup-ev-subtitle">
            Data-backed checks for this escalation team.
          </p>
        </div>
        <span className="myn-sup-pill">Evidence</span>
      </div>

      {/* Order & Payment summary cards */}
      <div className="myn-sup-ev-grid-2">
        <div className="myn-sup-ev-card">
          <h4 className="myn-sup-ev-card-title">Order Check</h4>
          <EvidenceRow label="Order ID" value={orderId} />
          <EvidenceRow
            label="Order Record"
            value={relatedOrder ? "Found" : "Not Found"}
          />
          <EvidenceRow label="Order Status" value={relatedOrder?.orderStatus} />
          <EvidenceRow
            label="Fulfillment"
            value={relatedOrder?.fulfillmentStatus}
          />
          <EvidenceRow
            label="Order Amount"
            value={
              relatedOrder?.totalAmount !== undefined
                ? formatCurrency(relatedOrder.totalAmount)
                : "-"
            }
          />
        </div>

        <div className="myn-sup-ev-card">
          <h4 className="myn-sup-ev-card-title">Payment Check</h4>
          <EvidenceRow
            label="Payment Records"
            value={paymentTransactions.length}
          />
          <EvidenceRow
            label="Successful Payments"
            value={
              paymentTransactions.filter(
                (payment) => payment.status === "SUCCESS"
              ).length
            }
          />
          <EvidenceRow
            label="Pending Payments"
            value={
              paymentTransactions.filter(
                (payment) => payment.status === "PENDING"
              ).length
            }
          />
          <EvidenceRow
            label="Refund Required"
            value={
              paymentTransactions.filter(
                (payment) => payment.status === "REFUND_REQUIRED"
              ).length
            }
          />
          <EvidenceRow
            label="Refunded Payments"
            value={
              paymentTransactions.filter(
                (payment) => payment.status === "REFUNDED"
              ).length
            }
          />
        </div>
      </div>

      {/* Linked payment transaction list */}
      {paymentTransactions.length > 0 ? (
        <div className="myn-sup-ev-card myn-sup-ev-card--mb">
          <h4 className="myn-sup-ev-card-title">Payment Transactions</h4>
          <div className="myn-sup-ev-list">
            {paymentTransactions.map((payment, index) => (
              <div className="myn-sup-ev-tx" key={`${payment.id}-${index}`}>
                <div>
                  <span className="myn-sup-ev-tx-id">{payment.paymentId}</span>
                  <p className="myn-sup-ev-tx-meta">
                    {payment.gatewayReferenceId ?? "No gateway ref"} ·{" "}
                    {payment.gatewayStatus ?? "No gateway status"}
                  </p>
                  <p className="myn-sup-ev-tx-meta">
                    Linked Order: {payment.orderId ?? "Not linked"}
                  </p>
                  <p className="myn-sup-ev-tx-meta">
                    Refund Status: {payment.refundStatus ?? "NOT_REQUIRED"}
                  </p>
                  {payment.issueFlag ? (
                    <p className="myn-sup-ev-tx-issue">
                      Issue: {formatLabel(payment.issueFlag)}
                    </p>
                  ) : null}
                </div>
                <div className="myn-sup-ev-tx-right">
                  <span className="myn-sup-pill">{payment.status}</span>
                  <p className="myn-sup-ev-tx-amount">
                    {formatCurrency(payment.amount)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Linked refund lifecycle requests */}
      {refundRequests.length > 0 ? (
        <div className="myn-sup-ev-card myn-sup-ev-card--mb">
          <div className="myn-sup-ev-card-head">
            <div>
              <h4 className="myn-sup-ev-card-title">Refund Requests</h4>
              <p className="myn-sup-ev-subtitle">
                Refund lifecycle records linked to this payment/order issue.
              </p>
            </div>
            <span className="myn-sup-pill">{refundRequests.length}</span>
          </div>

          <div className="myn-sup-ev-list">
            {refundRequests.map((refund, index) => (
              <div
                className="myn-sup-ev-refund-card"
                key={`${refund.id}-${index}`}
              >
                <div className="myn-sup-ev-refund-head">
                  <div>
                    <span className="myn-sup-ev-tx-id">{refund.refundId}</span>
                    <p className="myn-sup-ev-tx-meta">
                      Payment: {refund.paymentId} · Order:{" "}
                      {refund.orderId ?? "Not linked"}
                    </p>
                  </div>
                  <div className="myn-sup-ev-badges">
                    <span className={getRefundStatusPillClass(refund.status)}>
                      {formatLabel(refund.status)}
                    </span>
                    <span className="myn-sup-pill">
                      {formatLabel(refund.refundMode)}
                    </span>
                  </div>
                </div>

                <div className="myn-sup-ev-refund-grid">
                  <EvidenceRow
                    label="Amount"
                    value={formatCurrency(refund.amount)}
                  />
                  <EvidenceRow label="Created By" value={refund.createdBy} />
                  <EvidenceRow
                    label="Assigned Team"
                    value={refund.assignedTeam}
                  />
                  <EvidenceRow
                    label="Gateway Reference"
                    value={refund.gatewayRefundReferenceId}
                  />
                </div>

                <div className="myn-sup-ev-note">
                  <strong>Reason:</strong> {refund.reason}
                </div>

                {refund.resolutionNote ? (
                  <div className="myn-sup-ev-note myn-sup-ev-note--success">
                    <strong>Resolution:</strong> {refund.resolutionNote}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Wallet, Rewards, and Coupon counts */}
      <div className="myn-sup-ev-grid-3">
        <div className="myn-sup-ev-card">
          <h4 className="myn-sup-ev-card-title">Wallet</h4>
          <EvidenceRow
            label="Transactions"
            value={walletTransactions.length}
          />
        </div>
        <div className="myn-sup-ev-card">
          <h4 className="myn-sup-ev-card-title">Rewards</h4>
          <EvidenceRow
            label="Transactions"
            value={rewardTransactions.length}
          />
        </div>
        <div className="myn-sup-ev-card">
          <h4 className="myn-sup-ev-card-title">Coupons</h4>
          <EvidenceRow
            label="Redemptions"
            value={couponRedemptions.length}
          />
        </div>
      </div>

      {/* Automated team & cross-service findings */}
      <div className="myn-sup-ev-list">
        {paymentFinding}
        {refundFinding}

        {!relatedOrder && orderId !== "Not provided" ? (
          <EvidenceFinding
            severity="DANGER"
            title="Order record missing"
            description="The escalation references an order ID, but no matching order record was loaded."
          />
        ) : null}

        {relatedOrder?.fulfillmentStatus === "PENDING" ? (
          <EvidenceFinding
            severity="WARNING"
            title="Fulfillment pending"
            description="The order exists but fulfillment is still pending. Seller or warehouse follow-up may be required."
          />
        ) : null}

        {couponRedemptions.length === 0 &&
        escalation.team === "COUPON_PROMOTIONS" ? (
          <EvidenceFinding
            severity="WARNING"
            title="Coupon redemption missing"
            description="No coupon redemption record was found. Verify coupon eligibility, code, and usage limits."
          />
        ) : null}

        {walletTransactions.length === 0 &&
        rewardTransactions.length === 0 &&
        escalation.team === "WALLET_REWARDS" ? (
          <EvidenceFinding
            severity="WARNING"
            title="No wallet/reward transactions found"
            description="No wallet or reward transactions were found for this issue. Ask support to collect screenshot/evidence if required."
          />
        ) : null}
      </div>
    </div>
  );
};

export default SupportEscalationEvidencePanel;