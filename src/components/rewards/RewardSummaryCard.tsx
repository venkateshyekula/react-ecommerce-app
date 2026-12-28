import type { RewardTransaction } from "../../types/rewards";
import { getRewardBalance } from "../../utils/rewardUtils";

interface RewardSummaryCardProps {
  transactions: RewardTransaction[];
}

const RewardSummaryCard = ({ transactions }: RewardSummaryCardProps) => {
  const availablePoints = getRewardBalance(transactions);

  const earnedPoints = transactions
    .filter((transaction) => transaction.type === "EARNED")
    .reduce((sum, transaction) => sum + transaction.points, 0);

  const redeemedPoints = transactions
    .filter((transaction) => transaction.type === "REDEEMED")
    .reduce((sum, transaction) => sum + transaction.points, 0);

  return (
    <div className="se-benefit-card">
      <div className="se-summary-top">
        <div>
          <p className="se-summary-eyebrow">Available Reward Points</p>
          <h2 className="se-summary-value">
            {availablePoints.toLocaleString("en-IN")}
          </h2>
        </div>

        <div className="se-icon-circle" aria-hidden="true">
          <i className="bi bi-stars" />
        </div>
      </div>

      <hr className="se-card-divider" />

      <div className="se-stat-grid se-stat-grid-3">
        <div className="se-stat-tile">
          <span className="se-stat-label">Earned</span>
          <p className="se-stat-value">
            {earnedPoints.toLocaleString("en-IN")}
          </p>
        </div>

        <div className="se-stat-tile">
          <span className="se-stat-label">Redeemed</span>
          <p className="se-stat-value">
            {redeemedPoints.toLocaleString("en-IN")}
          </p>
        </div>

        <div className="se-stat-tile">
          <span className="se-stat-label">Transactions</span>
          <p className="se-stat-value">{transactions.length}</p>
        </div>
      </div>
    </div>
  );
};

export default RewardSummaryCard;