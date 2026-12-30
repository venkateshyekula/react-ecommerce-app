import type { RefundRecord } from "../../types/refund";
import { formatCurrency } from "../../utils/currencyFormatter";
import "./orderCardsFlat.css";

interface OrderRefundStatusCardProps {
  refunds: RefundRecord[];
}

const CashIcon = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="2" y="6" width="20" height="12" rx="2" />
    <circle cx="12" cy="12" r="2.5" />
    <line x1="6" y1="12" x2="6.01" y2="12" />
    <line x1="18" y1="12" x2="18.01" y2="12" />
  </svg>
);

const TicketIcon = () => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v1.5a2 2 0 0 0 0 3V15a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1.5a2 2 0 0 0 0-3V9z" />
    <line x1="12" y1="7" x2="12" y2="17" strokeDasharray="2 2" />
  </svg>
);

const WalletIcon = () => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="2" y="5" width="20" height="14" rx="2" />
    <path d="M16 12h4" />
    <path d="M2 9h20" />
  </svg>
);

const getRefundBadgeModifier = (status: RefundRecord["status"]): string => {
  switch (status) {
    case "COMPLETED":
      return "mord-pill--success";
    case "FAILED":
      return "mord-pill--danger";
    case "INITIATED":
    case "PROCESSING":
      return "mord-pill--primary";
    case "PENDING":
    default:
      return "mord-pill--secondary";
  }
};

const getRefundStatusLabel = (status: RefundRecord["status"]): string => {
  switch (status) {
    case "INITIATED":
      return "Refund Initiated";
    case "PROCESSING":
      return "Processing";
    case "COMPLETED":
      return "Refund Completed";
    case "FAILED":
      return "Refund Failed";
    case "PENDING":
    default:
      return "Refund Pending";
  }
};

const getRefundMethodLabel = (method: RefundRecord["method"]): string => {
  switch (method) {
    case "WALLET":
      return "Wallet Credit";
    case "COUPON":
      return "Coupon Compensation";
    case "ORIGINAL_PAYMENT":
    default:
      return "Original Payment Method";
  }
};

const OrderRefundStatusCard = ({ refunds }: OrderRefundStatusCardProps) => {
  if (refunds.length === 0) {
    return null;
  }

  return (
    <div className="mord-card">
      <div className="mord-icon-box mord-icon-box--blue">
        <CashIcon />
      </div>

      <div className="mord-card-body">
        <h6 className="mord-card-title">Refund Status</h6>

        <div className="mord-refund-list">
          {refunds.map((refund) => (
            <div className="mord-refund-item" key={refund.id}>
              <div className="mord-refund-head">
                <div>
                  <strong className="mord-refund-id">{refund.refundId}</strong>

                  <p className="mord-refund-meta">
                    {getRefundMethodLabel(refund.method)} •{" "}
                    {formatCurrency(refund.amount)}
                  </p>

                  <p className="mord-refund-date">
                    Initiated on{" "}
                    {new Date(refund.initiatedAt).toLocaleString("en-IN")}
                  </p>
                </div>

                <span
                  className={`mord-pill ${getRefundBadgeModifier(refund.status)}`}
                >
                  {getRefundStatusLabel(refund.status)}
                </span>
              </div>

              {refund.compensationCouponCode ? (
                <div className="mord-refund-callout">
                  <TicketIcon />
                  <span>
                    Coupon issued:{" "}
                    <strong>{refund.compensationCouponCode}</strong>
                  </span>
                </div>
              ) : null}

              {refund.walletCreditAmount ? (
                <div className="mord-refund-callout">
                  <WalletIcon />
                  <span>
                    Wallet credit:{" "}
                    <strong>{formatCurrency(refund.walletCreditAmount)}</strong>
                  </span>
                </div>
              ) : null}

              {refund.adminRemarks ? (
                <p className="mord-card-note">{refund.adminRemarks}</p>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default OrderRefundStatusCard;