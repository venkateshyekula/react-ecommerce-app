import type { RewardRedemptionSnapshot } from "../../types/order";
import { formatCurrency } from "../../utils/currencyFormatter";
import "./orderCardsFlat.css";

interface OrderRewardRedemptionCardProps {
  rewardRedemption?: RewardRedemptionSnapshot | null;
}

const SparkleIcon = () => (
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
    <path d="M12 3l1.9 5.6L19.5 10.5l-5.6 1.9L12 18l-1.9-5.6L4.5 10.5l5.6-1.9L12 3z" />
    <path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z" />
  </svg>
);

const OrderRewardRedemptionCard = ({
  rewardRedemption,
}: OrderRewardRedemptionCardProps) => {
  if (!rewardRedemption?.rewardsApplied) {
    return null;
  }

  return (
    <div className="mord-card">
      <div className="mord-icon-box mord-icon-box--amber">
        <SparkleIcon />
      </div>

      <div className="mord-card-body">
        <h6 className="mord-card-title">Reward Points Applied</h6>

        <p className="mord-card-subtitle">
          Reward points were redeemed for this order.
        </p>

        <div className="mord-tags">
          <span className="mord-tag">
            {rewardRedemption.pointsUsed} points used
          </span>

          <span className="mord-tag">
            Discount: {formatCurrency(rewardRedemption.rewardDiscountAmount)}
          </span>

          <span className="mord-tag">
            Payable after rewards:{" "}
            {formatCurrency(rewardRedemption.payableAmountAfterRewards)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default OrderRewardRedemptionCard;