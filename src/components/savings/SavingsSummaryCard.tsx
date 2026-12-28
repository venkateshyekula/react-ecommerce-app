import { formatCurrency } from "../../utils/currencyFormatter";
import type { CustomerSavingsSummary } from "../../utils/savingsUtils";

interface SavingsSummaryCardProps {
  summary: CustomerSavingsSummary;
}

const SavingsSummaryCard = ({ summary }: SavingsSummaryCardProps) => {
  return (
    <div className="se-benefit-card">
      <div className="se-summary-top">
        <div>
          <p className="se-summary-eyebrow">Total Customer Benefits</p>
          <h2 className="se-summary-value">
            {formatCurrency(summary.totalSavings)}
          </h2>
          <p className="se-summary-desc">
            Total value received through coupons, wallet credits, rewards and
            completed refunds.
          </p>
        </div>

        <div className="se-icon-circle" aria-hidden="true">
          ₹
        </div>
      </div>

      <hr className="se-card-divider" />

      <div className="se-stat-grid se-stat-grid-4">
        <div className="se-stat-tile">
          <span className="se-stat-label">Coupons</span>
          <p className="se-stat-value">
            {formatCurrency(summary.couponSavings)}
          </p>
        </div>

        <div className="se-stat-tile">
          <span className="se-stat-label">Wallet Credits</span>
          <p className="se-stat-value">
            {formatCurrency(summary.walletCreditsReceived)}
          </p>
        </div>

        <div className="se-stat-tile">
          <span className="se-stat-label">Rewards</span>
          <p className="se-stat-value">
            {formatCurrency(summary.rewardSavings)}
          </p>
        </div>

        <div className="se-stat-tile">
          <span className="se-stat-label">Refunds</span>
          <p className="se-stat-value">
            {formatCurrency(summary.refundAmount)}
          </p>
        </div>
      </div>
    </div>
  );
};

export default SavingsSummaryCard;