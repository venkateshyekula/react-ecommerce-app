import type { ExpiringWalletCredit } from "../../utils/walletExpiryUtils";
import { formatCurrency } from "../../utils/currencyFormatter";
import "../../styles/accountBenefits.css";

interface WalletExpiryAlertCardProps {
  expiringCredits: ExpiringWalletCredit[];
}

const formatExpiryDate = (dateValue: string): string => {
  return new Date(dateValue).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const WalletExpiryAlertCard = ({
  expiringCredits,
}: WalletExpiryAlertCardProps) => {
  if (expiringCredits.length === 0) {
    return null;
  }

  const totalExpiringAmount = expiringCredits.reduce(
    (sum, item) => sum + item.transaction.amount,
    0
  );

  return (
    <div className="myn-expiry-card" role="alert">
      <div className="myn-expiry-icon" aria-hidden="true">
        <i className="bi bi-hourglass-split" />
      </div>

      <div className="myn-expiry-body">
        <h5 className="myn-expiry-title">Wallet credit expiring soon</h5>

        <p className="myn-expiry-subtitle">
          {formatCurrency(totalExpiringAmount)} wallet credit is expiring within
          the next {expiringCredits.length === 1 ? "few days" : "7 days"}.
        </p>

        <div className="myn-expiry-list">
          {expiringCredits.map(({ transaction, daysLeft, expiresAt }) => (
            <div className="myn-expiry-item" key={transaction.id}>
              <div>
                <p className="myn-expiry-amount">
                  {formatCurrency(transaction.amount)}
                </p>
                <p className="myn-expiry-desc">{transaction.description}</p>
              </div>

              <span className="myn-expiry-pill">
                {daysLeft === 0
                  ? "Expires today"
                  : `${daysLeft} day${daysLeft > 1 ? "s" : ""} left`}
                <small>{formatExpiryDate(expiresAt)}</small>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WalletExpiryAlertCard;