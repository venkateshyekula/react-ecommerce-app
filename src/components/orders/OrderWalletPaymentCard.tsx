import type { WalletRedemptionSnapshot } from "../../types/order";
import { formatCurrency } from "../../utils/currencyFormatter";
import "./orderCardsFlat.css";

interface OrderWalletPaymentCardProps {
  walletRedemption?: WalletRedemptionSnapshot | null;
}

const WalletIcon = () => (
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
    <rect x="2" y="5" width="20" height="14" rx="2" />
    <path d="M16 12h4" />
    <path d="M2 9h20" />
  </svg>
);

const OrderWalletPaymentCard = ({
  walletRedemption,
}: OrderWalletPaymentCardProps) => {
  if (!walletRedemption?.walletApplied) {
    return null;
  }

  return (
    <div className="mord-card">
      <div className="mord-icon-box mord-icon-box--teal">
        <WalletIcon />
      </div>

      <div className="mord-card-body">
        <h6 className="mord-card-title">Wallet Payment Applied</h6>

        <p className="mord-card-subtitle">
          Wallet amount used for this order.
        </p>

        <div className="mord-tags">
          <span className="mord-tag">
            Wallet Used: {formatCurrency(walletRedemption.walletAmountUsed)}
          </span>

          <span className="mord-tag">
            Payable Amount:{" "}
            {walletRedemption.payableAmount === 0
              ? "Paid by Wallet"
              : formatCurrency(walletRedemption.payableAmount)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default OrderWalletPaymentCard;