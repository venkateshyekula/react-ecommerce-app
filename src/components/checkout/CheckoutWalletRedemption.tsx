import { useMemo, useState } from "react";
import type { WalletTransaction } from "../../types/wallet";
import { formatCurrency } from "../../utils/currencyFormatter";
import { calculateWalletRedemption } from "../../utils/walletRedemption";

interface CheckoutWalletRedemptionProps {
  transactions: WalletTransaction[];
  orderAmount: number;
  appliedWalletAmount: number;
  onApplyWallet: (amount: number) => void;
  onRemoveWallet: () => void;
}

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
    Number(walletAmountInput || 0)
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
      <div className="se-benefit-card is-disabled">
        <div className="se-redeem-identity">
          <div className="se-icon-circle" aria-hidden="true">
            ₹
          </div>
          <div>
            <h6 className="se-redeem-title">Wallet Balance</h6>
            <p className="se-redeem-available">
              No wallet balance available for this order.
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
              ₹
            </div>
            <div>
              <h6 className="se-redeem-title">Use Wallet Balance</h6>
              <p className="se-redeem-available">
                Available: <strong>{formatCurrency(walletBalance)}</strong>
              </p>
            </div>
          </div>

          <span className="se-max-pill">
            Max usable: {formatCurrency(maxUsableWalletAmount)}
          </span>
        </div>

        {appliedWalletAmount > 0 ? (
          <div className="se-redeem-applied">
            <div>
              <p className="se-redeem-applied-title">
                {formatCurrency(appliedWalletAmount)} applied
              </p>
              <p className="se-redeem-applied-sub">
                Remaining payable:{" "}
                {formatCurrency(Math.max(0, orderAmount - appliedWalletAmount))}
              </p>
            </div>

            <button
              type="button"
              className="se-redeem-remove-btn"
              onClick={handleRemoveWallet}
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
                max={maxUsableWalletAmount}
                className="se-redeem-input"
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
                className="se-redeem-apply-btn"
                onClick={handleApplyWallet}
              >
                Apply
              </button>
            </div>

            <button
              type="button"
              className="se-use-max-btn"
              onClick={handleUseMaximumWallet}
            >
              <i className="bi bi-lightning-fill" aria-hidden="true" />
              Use maximum wallet balance
            </button>
          </div>
        )}
      </div>

      <p className="se-redeem-footnote">
        Applied state displays a green confirmation panel and Remove button.
      </p>
    </div>
  );
};

export default CheckoutWalletRedemption;