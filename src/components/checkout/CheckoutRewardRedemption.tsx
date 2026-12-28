import { useMemo, useState } from "react";
import type { RewardRule, RewardTransaction } from "../../types/rewards";
import { formatCurrency } from "../../utils/currencyFormatter";
import { getRewardBalance } from "../../utils/rewardUtils";
import { calculateRewardRedemption } from "../../utils/rewardRedemption";

interface CheckoutRewardRedemptionProps {
  transactions: RewardTransaction[];
  activeRule?: RewardRule;
  orderAmount: number;
  appliedPoints: number;
  onApplyRewards: (points: number) => void;
  onRemoveRewards: () => void;
}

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
      orderAmount / activeRule.redeemPointValue
    );

    return Math.min(
      availablePoints,
      activeRule.maxRedeemPointsPerOrder,
      maxPointsByAmount
    );
  }, [activeRule, availablePoints, orderAmount]);

  const redemptionPreview = calculateRewardRedemption(
    availablePoints,
    orderAmount,
    Number(pointsInput || 0),
    activeRule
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
        Math.max(activeRule.minRedeemPoints, 0)
      );

      if (defaultPoints <= 0) {
        setErrorMessage("No reward points can be redeemed for this order.");
        return;
      }

      const defaultResult = calculateRewardRedemption(
        availablePoints,
        orderAmount,
        defaultPoints,
        activeRule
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
      activeRule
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
      <div className="se-benefit-card is-disabled">
        <div className="se-redeem-identity">
          <div className="se-icon-circle" aria-hidden="true">
            <i className="bi bi-stars" />
          </div>
          <div>
            <h6 className="se-redeem-title">Reward Points</h6>
            <p className="se-redeem-available">
              No reward points available for this order.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="se-benefit-card">
        <div className="se-redeem-top">
          <div className="se-redeem-identity">
            <div className="se-icon-circle" aria-hidden="true">
              <i className="bi bi-stars" />
            </div>
            <div>
              <h6 className="se-redeem-title">Use Reward Points</h6>
              <p className="se-redeem-available">
                Available: <strong>{availablePoints} points</strong>
              </p>
            </div>
          </div>

          <span className="se-max-pill">
            Max usable: {maxRedeemablePoints} pts
          </span>
        </div>

        {appliedPoints > 0 ? (
          <div className="se-redeem-applied">
            <div>
              <p className="se-redeem-applied-title">
                {appliedPoints} points applied
              </p>
              <p className="se-redeem-applied-sub">
                Discount:{" "}
                {formatCurrency(appliedPoints * activeRule.redeemPointValue)}
              </p>
            </div>

            <button
              type="button"
              className="se-redeem-remove-btn"
              onClick={handleRemoveRewards}
            >
              Remove
            </button>
          </div>
        ) : (
          <div>
            <div className="se-redeem-input-group">
              <input
                type="number"
                min={0}
                max={maxRedeemablePoints}
                className="se-redeem-input"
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
                className="se-redeem-apply-btn"
                onClick={handleApplyRewards}
              >
                Apply
              </button>
            </div>

            <button
              type="button"
              className="se-use-max-btn"
              onClick={handleUseMaximumRewards}
            >
              <i className="bi bi-lightning-fill" aria-hidden="true" />
              Use maximum reward points
            </button>

            {errorMessage ? (
              <p className="se-redeem-error">{errorMessage}</p>
            ) : null}
          </div>
        )}
      </div>

      <p className="se-redeem-footnote">
        Applied state shows points used, discount and Remove.
      </p>
    </div>
  );
};

export default CheckoutRewardRedemption;