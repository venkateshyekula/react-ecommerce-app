import type { ExpiringRewardTransaction } from "../../utils/rewardExpiryUtils";
import "../../styles/accountBenefits.css";

interface RewardExpiryAlertCardProps {
  expiringRewards: ExpiringRewardTransaction[];
}

const formatExpiryDate = (dateValue: string): string => {
  return new Date(dateValue).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const RewardExpiryAlertCard = ({
  expiringRewards,
}: RewardExpiryAlertCardProps) => {
  if (expiringRewards.length === 0) {
    return null;
  }

  const totalExpiringPoints = expiringRewards.reduce(
    (sum, item) => sum + item.transaction.points,
    0
  );

  return (
    <div className="myn-expiry-card" role="alert">
      <div className="myn-expiry-icon" aria-hidden="true">
        <i className="bi bi-hourglass-split" />
      </div>

      <div className="myn-expiry-body">
        <h5 className="myn-expiry-title">Reward points expiring soon</h5>

        <p className="myn-expiry-subtitle">
          {totalExpiringPoints} reward points are expiring soon. Redeem them
          before expiry to avoid losing points.
        </p>

        <div className="myn-expiry-list">
          {expiringRewards.map(({ transaction, daysLeft, expiresAt }) => (
            <div className="myn-expiry-item" key={transaction.id}>
              <div>
                <p className="myn-expiry-amount">
                  {transaction.points} points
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

export default RewardExpiryAlertCard;