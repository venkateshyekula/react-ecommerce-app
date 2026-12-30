import { useMemo, useState } from "react";
import type { RewardRule, RewardTransaction } from "../../types/rewards";
import { formatCurrency } from "../../utils/currencyFormatter";
import { getRewardBalance } from "../../utils/rewardUtils";
import { calculateRewardRedemption } from "../../utils/rewardRedemption";
import "./checkoutPanelsFlat.css";

interface CheckoutRewardRedemptionProps {
  transactions: RewardTransaction[];
  activeRule?: RewardRule;
  orderAmount: number;
  appliedPoints: number;
  onApplyRewards: (points: number) => void;
  onRemoveRewards: () => void;
}

const SparkleIcon = () => (
  <svg
    width="15"
    height="15"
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

const BoltIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
  </svg>
);

const CheckoutRewardRedemption = ({
  transactions,
  activeRule,
  orderAmount,
  appliedPoints,
  onApplyRewards,
  onRemoveRewards,
}: CheckoutRewardRedemptionProps) => {
  const [pointsInput, setPointsInput] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");

  const availablePoints = useMemo(() => {
    return getRewardBalance(transactions);
  }, [transactions]);

  const maxRedeemablePoints = useMemo(() => {
    if (!activeRule) {
      return 0;
    }

    const maxPointsByAmount = Math.floor(
      orderAmount / activeRule.redeemPointValue,
    );

    return Math.min(
      availablePoints,
      activeRule.maxRedeemPointsPerOrder,
      maxPointsByAmount,
    );
  }, [activeRule, availablePoints, orderAmount]);

  const redemptionPreview = calculateRewardRedemption(
    availablePoints,
    orderAmount,
    Number(pointsInput || 0),
    activeRule,
  );

  const handleApplyRewards = (): void => {
    setErrorMessage("");

    if (!activeRule) {
      setErrorMessage("Reward redemption is currently unavailable.");
      return;
    }

    if (availablePoints <= 0) {
      setErrorMessage("No reward points available.");
      return;
    }

    const requestedPoints = Number(pointsInput || 0);

    if (requestedPoints <= 0) {
      const defaultPoints = Math.min(
        maxRedeemablePoints,
        Math.max(activeRule.minRedeemPoints, 0),
      );

      if (defaultPoints <= 0) {
        setErrorMessage("No reward points can be redeemed for this order.");
        return;
      }

      const defaultResult = calculateRewardRedemption(
        availablePoints,
        orderAmount,
        defaultPoints,
        activeRule,
      );

      if (defaultResult.errorMessage) {
        setErrorMessage(defaultResult.errorMessage);
        return;
      }

      setPointsInput(String(defaultResult.pointsUsed));
      onApplyRewards(defaultResult.pointsUsed);
      return;
    }

    if (redemptionPreview.errorMessage) {
      setErrorMessage(redemptionPreview.errorMessage);
      return;
    }

    onApplyRewards(redemptionPreview.pointsUsed);
    setPointsInput(String(redemptionPreview.pointsUsed));
  };

  const handleUseMaximumRewards = (): void => {
    setErrorMessage("");

    if (!activeRule || maxRedeemablePoints <= 0) {
      setErrorMessage("No reward points can be redeemed for this order.");
      return;
    }

    const result = calculateRewardRedemption(
      availablePoints,
      orderAmount,
      maxRedeemablePoints,
      activeRule,
    );

    if (result.errorMessage) {
      setErrorMessage(result.errorMessage);
      return;
    }

    setPointsInput(String(result.pointsUsed));
    onApplyRewards(result.pointsUsed);
  };

  const handleRemoveRewards = (): void => {
    setPointsInput("");
    setErrorMessage("");
    onRemoveRewards();
  };

  if (!activeRule || availablePoints <= 0) {
    return (
      <div className="mchkp-benefit-card is-disabled">
        <div className="mchkp-redeem-identity">
          <div className="mchkp-icon-square" aria-hidden="true">
            <SparkleIcon />
          </div>
          <div>
            <h6 className="mchkp-redeem-title">Reward Points</h6>
            <p className="mchkp-redeem-available">
              No reward points available for this order.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mchkp-benefit-card">
      <div className="mchkp-redeem-top">
        <div className="mchkp-redeem-identity">
          <div className="mchkp-icon-square" aria-hidden="true">
            <SparkleIcon />
          </div>
          <div>
            <h6 className="mchkp-redeem-title">Use Reward Points</h6>
            <p className="mchkp-redeem-available">
              Available: <strong>{availablePoints} points</strong>
            </p>
          </div>
        </div>

        <span className="mchkp-max-pill">
          Max usable: {maxRedeemablePoints} pts
        </span>
      </div>

      {appliedPoints > 0 ? (
        <div className="mchkp-redeem-applied">
          <div>
            <p className="mchkp-redeem-applied-title">
              {appliedPoints} points applied
            </p>
            <p className="mchkp-redeem-applied-sub">
              Discount:{" "}
              {formatCurrency(appliedPoints * activeRule.redeemPointValue)}
            </p>
          </div>

          <button
            type="button"
            className="mchkp-redeem-remove-btn"
            onClick={handleRemoveRewards}
          >
            Remove
          </button>
        </div>
      ) : (
        <div>
          <div className="mchkp-redeem-input-group">
            <input
              type="number"
              min={0}
              max={maxRedeemablePoints}
              className="mchkp-redeem-input"
              placeholder={`Enter points, min ${activeRule.minRedeemPoints}`}
              value={pointsInput}
              onChange={(event) => {
                setPointsInput(event.target.value);
                setErrorMessage("");
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  handleApplyRewards();
                }
              }}
            />

            <button
              type="button"
              className="mchkp-redeem-apply-btn"
              onClick={handleApplyRewards}
            >
              Apply
            </button>
          </div>

          <button
            type="button"
            className="mchkp-use-max-btn"
            onClick={handleUseMaximumRewards}
          >
            <BoltIcon />
            Use maximum reward points
          </button>

          {errorMessage ? (
            <p className="mchkp-redeem-error">{errorMessage}</p>
          ) : null}
        </div>
      )}
    </div>
  );
};

export default CheckoutRewardRedemption;