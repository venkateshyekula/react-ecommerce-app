import { useMemo, useState } from "react";
import type { WalletTransaction } from "../../types/wallet";
import { formatCurrency } from "../../utils/currencyFormatter";
import { calculateWalletRedemption } from "../../utils/walletRedemption";
import "./checkoutPanelsFlat.css";

interface CheckoutWalletRedemptionProps {
  transactions: WalletTransaction[];
  orderAmount: number;
  appliedWalletAmount: number;
  onApplyWallet: (amount: number) => void;
  onRemoveWallet: () => void;
}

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

const CheckoutWalletRedemption = ({
  transactions,
  orderAmount,
  appliedWalletAmount,
  onApplyWallet,
  onRemoveWallet,
}: CheckoutWalletRedemptionProps) => {
  const [walletAmountInput, setWalletAmountInput] = useState<string>("");

  const walletBalance = useMemo(() => {
    return transactions.reduce((balance, transaction) => {
      return transaction.type === "CREDIT"
        ? balance + transaction.amount
        : balance - transaction.amount;
    }, 0);
  }, [transactions]);

  const maxUsableWalletAmount = Math.min(walletBalance, orderAmount);

  const redemptionPreview = calculateWalletRedemption(
    walletBalance,
    orderAmount,
    Number(walletAmountInput || 0),
  );

  const handleApplyWallet = (): void => {
    if (maxUsableWalletAmount <= 0) {
      return;
    }

    const requestedAmount = Number(walletAmountInput || 0);

    if (requestedAmount <= 0) {
      onApplyWallet(maxUsableWalletAmount);
      setWalletAmountInput(String(maxUsableWalletAmount));
      return;
    }

    onApplyWallet(redemptionPreview.walletAmountUsed);
  };

  const handleUseMaximumWallet = (): void => {
    if (maxUsableWalletAmount <= 0) {
      return;
    }

    setWalletAmountInput(String(maxUsableWalletAmount));
    onApplyWallet(maxUsableWalletAmount);
  };

  const handleRemoveWallet = (): void => {
    setWalletAmountInput("");
    onRemoveWallet();
  };

  if (walletBalance <= 0) {
    return (
      <div className="mchkp-benefit-card is-disabled">
        <div className="mchkp-redeem-identity">
          <div className="mchkp-icon-square" aria-hidden="true">
            ₹
          </div>
          <div>
            <h6 className="mchkp-redeem-title">Wallet Balance</h6>
            <p className="mchkp-redeem-available">
              No wallet balance available for this order.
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
            ₹
          </div>
          <div>
            <h6 className="mchkp-redeem-title">Use Wallet Balance</h6>
            <p className="mchkp-redeem-available">
              Available: <strong>{formatCurrency(walletBalance)}</strong>
            </p>
          </div>
        </div>

        <span className="mchkp-max-pill">
          Max usable: {formatCurrency(maxUsableWalletAmount)}
        </span>
      </div>

      {appliedWalletAmount > 0 ? (
        <div className="mchkp-redeem-applied">
          <div>
            <p className="mchkp-redeem-applied-title">
              {formatCurrency(appliedWalletAmount)} applied
            </p>
            <p className="mchkp-redeem-applied-sub">
              Remaining payable:{" "}
              {formatCurrency(Math.max(0, orderAmount - appliedWalletAmount))}
            </p>
          </div>

          <button
            type="button"
            className="mchkp-redeem-remove-btn"
            onClick={handleRemoveWallet}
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
              max={maxUsableWalletAmount}
              className="mchkp-redeem-input"
              placeholder={`Enter amount up to ${maxUsableWalletAmount}`}
              value={walletAmountInput}
              onChange={(event) => setWalletAmountInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  handleApplyWallet();
                }
              }}
            />

            <button
              type="button"
              className="mchkp-redeem-apply-btn"
              onClick={handleApplyWallet}
            >
              Apply
            </button>
          </div>

          <button
            type="button"
            className="mchkp-use-max-btn"
            onClick={handleUseMaximumWallet}
          >
            <BoltIcon />
            Use maximum wallet balance
          </button>
        </div>
      )}
    </div>
  );
};

export default CheckoutWalletRedemption;