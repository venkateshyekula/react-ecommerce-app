import type { DeliveryPromiseSnapshot } from "../../types/delivery";
import { formatDeliveryPromiseDate } from "../../utils/deliveryEstimate";
import "./orderCardsFlat.css";

interface OrderDeliveryPromiseCardProps {
  deliveryPromise?: DeliveryPromiseSnapshot | null;
}

const TruckIcon = () => (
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
    <rect x="1" y="4" width="14" height="12" rx="1" />
    <path d="M15 8h4l3 4v4h-7V8z" />
    <circle cx="6" cy="18" r="2" />
    <circle cx="18" cy="18" r="2" />
  </svg>
);

const ClockIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="9" />
    <polyline points="12 7 12 12 15.5 14" />
  </svg>
);

const WalletIcon = () => (
  <svg
    width="12"
    height="12"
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

const GiftIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="3" y="8" width="18" height="4" rx="1" />
    <path d="M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8" />
    <line x1="12" y1="8" x2="12" y2="21" />
    <path d="M12 8H8.5a2.5 2.5 0 1 1 0-5C11 3 12 8 12 8z" />
    <path d="M12 8h3.5a2.5 2.5 0 1 0 0-5C13 3 12 8 12 8z" />
  </svg>
);

const OrderDeliveryPromiseCard = ({
  deliveryPromise,
}: OrderDeliveryPromiseCardProps) => {
  if (!deliveryPromise) {
    return null;
  }

  return (
    <div className="mord-card">
      <div className="mord-icon-box mord-icon-box--teal">
        <TruckIcon />
      </div>

      <div className="mord-card-body">
        <h6 className="mord-card-title">
          Delivery by{" "}
          {formatDeliveryPromiseDate(deliveryPromise.estimatedDeliveryDate)}
        </h6>

        <p className="mord-card-subtitle">
          {deliveryPromise.zoneName}
          {deliveryPromise.warehouseName
            ? ` • ${deliveryPromise.warehouseName}`
            : ""}
        </p>

        <div className="mord-tags">
          <span className="mord-tag">
            <ClockIcon />
            {deliveryPromise.finalDeliveryDays} days
          </span>

          <span className="mord-tag">
            <WalletIcon />
            {deliveryPromise.cashOnDelivery ? "COD Available" : "No COD"}
          </span>

          <span className="mord-tag">
            <GiftIcon />
            {deliveryPromise.freeDelivery ? "Free Delivery" : "Paid Delivery"}
          </span>
        </div>

        {deliveryPromise.fulfillmentMessage ? (
          <p className="mord-card-note">{deliveryPromise.fulfillmentMessage}</p>
        ) : null}
      </div>
    </div>
  );
};

export default OrderDeliveryPromiseCard;