import type { DeliveryPromiseSnapshot } from "../../types/delivery";
import { formatDeliveryPromiseDate } from "../../utils/deliveryEstimate";
import "./checkoutPanelsFlat.css";

interface CheckoutDeliveryPromiseProps {
  deliveryPromise: DeliveryPromiseSnapshot | null;
}

const AlertIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <circle cx="12" cy="17" r="0.8" fill="currentColor" stroke="none" />
  </svg>
);

const TruckIcon = () => (
  <svg
    width="16"
    height="16"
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

const CheckoutDeliveryPromise = ({
  deliveryPromise,
}: CheckoutDeliveryPromiseProps) => {
  if (!deliveryPromise) {
    return (
      <div className="mchkp-promise-card is-warning">
        <div className="mchkp-promise-icon">
          <AlertIcon />
        </div>

        <div className="mchkp-promise-content">
          <h6 className="mchkp-promise-title">Delivery estimate unavailable</h6>
          <p className="mchkp-promise-subtitle">
            Please enter a valid delivery pincode before placing the order.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mchkp-promise-card">
      <div className="mchkp-promise-icon">
        <TruckIcon />
      </div>

      <div className="mchkp-promise-content">
        <h6 className="mchkp-promise-title">
          Delivery by{" "}
          {formatDeliveryPromiseDate(deliveryPromise.estimatedDeliveryDate)}
        </h6>

        <p className="mchkp-promise-subtitle">
          {deliveryPromise.zoneName}
          {deliveryPromise.warehouseName
            ? ` • ${deliveryPromise.warehouseName}`
            : ""}
        </p>

        <div className="mchkp-promise-tags">
          <span className="mchkp-promise-tag">
            <ClockIcon />
            {deliveryPromise.finalDeliveryDays} days
          </span>

          <span className="mchkp-promise-tag">
            <WalletIcon />
            {deliveryPromise.cashOnDelivery ? "COD Available" : "No COD"}
          </span>

          <span className="mchkp-promise-tag">
            <GiftIcon />
            {deliveryPromise.freeDelivery ? "Free Delivery" : "Paid Delivery"}
          </span>
        </div>
      </div>
    </div>
  );
};

export default CheckoutDeliveryPromise;