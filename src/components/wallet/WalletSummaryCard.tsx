import type { WalletTransaction } from "../../types/wallet";
import { formatCurrency } from "../../utils/currencyFormatter";
import "../../styles/accountBenefits.css";

interface WalletSummaryCardProps {
  transactions: WalletTransaction[];
}

const WalletSummaryCard = ({ transactions }: WalletSummaryCardProps) => {
  const walletBalance = transactions.reduce((balance, transaction) => {
    if (transaction.type === "CREDIT") {
      return balance + transaction.amount;
    }

    return balance - transaction.amount;
  }, 0);

  const totalCredits = transactions
    .filter((transaction) => transaction.type === "CREDIT")
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  const totalDebits = transactions
    .filter((transaction) => transaction.type === "DEBIT")
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  return (
    <div className="myn-summary-hero">
      <div className="myn-summary-hero-top">
        <div>
          <p className="myn-summary-hero-label">Available Wallet Balance</p>
          <h2 className="myn-summary-hero-amount">
            {formatCurrency(walletBalance)}
          </h2>
        </div>

        <div className="myn-summary-hero-icon" aria-hidden="true">
          <i className="bi bi-wallet2" />
        </div>
      </div>

      <div className="myn-summary-stats-grid">
        <div className="myn-summary-stat-box">
          <span className="myn-summary-stat-label">Total Credits</span>
          <strong className="myn-summary-stat-value is-credit">
            {formatCurrency(totalCredits)}
          </strong>
        </div>

        <div className="myn-summary-stat-box">
          <span className="myn-summary-stat-label">Total Debits</span>
          <strong className="myn-summary-stat-value is-debit">
            {formatCurrency(totalDebits)}
          </strong>
        </div>

        <div className="myn-summary-stat-box">
          <span className="myn-summary-stat-label">Transactions</span>
          <strong className="myn-summary-stat-value">
            {transactions.length}
          </strong>
        </div>
      </div>
    </div>
  );
};

export default WalletSummaryCard;