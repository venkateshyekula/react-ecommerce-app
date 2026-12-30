import type { Order } from "../../types/order";
import type { ReturnPolicyRule } from "../../types/returnPolicy";
import { getReturnEligibility } from "../../utils/returnEligibility";
import "./orderCardsFlat.css";

interface OrderReturnEligibilityCardProps {
  order: Order;
  rules: ReturnPolicyRule[];
  hasExistingReturnRequest?: boolean;
  onRequestReturn?: () => void;
}

const ReturnArrowIcon = () => (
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
    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
    <polyline points="3 3 3 8 8 8" />
  </svg>
);

const InfoIcon = () => (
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
    <circle cx="12" cy="12" r="9" />
    <line x1="12" y1="11" x2="12" y2="16" />
    <circle cx="12" cy="8" r="0.8" fill="currentColor" stroke="none" />
  </svg>
);

const RepeatIcon = () => (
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
    <polyline points="17 2 21 6 17 10" />
    <path d="M3 11V9a4 4 0 0 1 4-4h14" />
    <polyline points="7 22 3 18 7 14" />
    <path d="M21 13v2a4 4 0 0 1-4 4H3" />
  </svg>
);

const OrderReturnEligibilityCard = ({
  order,
  rules,
  hasExistingReturnRequest = false,
  onRequestReturn,
}: OrderReturnEligibilityCardProps) => {
  const eligibility = getReturnEligibility(order, rules);

  return (
    <div
      className={`mord-card ${
        eligibility.eligible ? "mord-card--eligible" : "mord-card--neutral"
      }`}
    >
      <div
        className={`mord-icon-box ${
          eligibility.eligible ? "mord-icon-box--teal" : "mord-icon-box--blue"
        }`}
      >
        {eligibility.eligible ? <ReturnArrowIcon /> : <InfoIcon />}
      </div>

      <div className="mord-card-body">
        <h6 className="mord-card-title">
          {hasExistingReturnRequest
            ? "Return Request Submitted"
            : eligibility.eligible
              ? "Return Eligible"
              : "Return Information"}
        </h6>

        <p className="mord-card-subtitle">
          {hasExistingReturnRequest
            ? "A return request already exists for this order."
            : eligibility.message}
        </p>

        <div className="mord-tags">
          <span className="mord-tag">
            {eligibility.returnWindowDays} day return window
          </span>

          <span className="mord-tag">
            {eligibility.replacementAllowed
              ? "Replacement Allowed"
              : "No Replacement"}
          </span>
        </div>

        {eligibility.eligible && !hasExistingReturnRequest && onRequestReturn ? (
          <button
            type="button"
            className="mord-btn-outline"
            onClick={onRequestReturn}
          >
            <RepeatIcon />
            Request Return
          </button>
        ) : null}
      </div>
    </div>
  );
};

export default OrderReturnEligibilityCard;