import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import EmptyState from "../components/common/EmptyState";
import Loader from "../components/common/Loader";
import WalletExpiryAlertCard from "../components/wallet/WalletExpiryAlertCard";
import WalletSummaryCard from "../components/wallet/WalletSummaryCard";
import { useAuth } from "../context/useAuth";
import { notificationService } from "../services/notificationService";
import { walletService } from "../services/walletService";
import type { WalletTransaction } from "../types/wallet";
import { formatCurrency } from "../utils/currencyFormatter";
import { getExpiringWalletCredits } from "../utils/walletExpiryUtils";
import "../styles/accountBenefits.css";

const getSourceLabel = (source: WalletTransaction["source"]): string => {
  switch (source) {
    case "REFUND":
      return "Refund";
    case "ORDER_PAYMENT":
      return "Order Payment";
    case "ADMIN_ADJUSTMENT":
      return "Admin Adjustment";
    case "PROMOTION":
      return "Promotion";
    case "STORE_CREDIT":
      return "Store Credit";
    default:
      return source;
  }
};

const WalletPage = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>("");

  useEffect(() => {
    const loadWallet = async (): Promise<void> => {
      if (!currentUser) {
        navigate("/login", { replace: true });
        return;
      }

      try {
        setIsLoading(true);
        setErrorMessage("");

        const data = await walletService.getTransactionsByUserId(
          currentUser.id
        );

        setTransactions(
          data.sort(
            (first, second) =>
              new Date(second.createdAt).getTime() -
              new Date(first.createdAt).getTime()
          )
        );
      } catch {
        setErrorMessage(
          "Unable to load wallet transactions. Please make sure JSON Server is running."
        );
      } finally {
        setIsLoading(false);
      }
    };

    void loadWallet();
  }, [currentUser, navigate]);

  const expiringCredits = useMemo(() => {
    return getExpiringWalletCredits(transactions, 7);
  }, [transactions]);

  useEffect(() => {
    const createWalletExpiryNotifications = async (): Promise<void> => {
      if (!currentUser || expiringCredits.length === 0) {
        return;
      }

      try {
        await Promise.all(
          expiringCredits.map(async ({ transaction, daysLeft }) => {
            const referenceId = `wallet-expiry-${transaction.id}`;

            const existingNotifications =
              await notificationService.getNotificationsByUserIdAndReferenceId(
                currentUser.id,
                referenceId
              );

            if (existingNotifications.length > 0) {
              return;
            }

            await notificationService.createNotification({
              userId: currentUser.id,
              title: "Wallet credit expiring soon",
              message:
                daysLeft === 0
                  ? `${formatCurrency(
                      transaction.amount
                    )} wallet credit expires today.`
                  : `${formatCurrency(
                      transaction.amount
                    )} wallet credit expires in ${daysLeft} day${
                      daysLeft > 1 ? "s" : ""
                    }.`,
              type: "WARNING",
              referenceId,
            });
          })
        );
      } catch {
        // Do not block wallet page if notification creation fails.
      }
    };

    void createWalletExpiryNotifications();
  }, [currentUser, expiringCredits]);

  const latestTransactions = useMemo(() => {
    return transactions.slice(0, 50);
  }, [transactions]);

  if (isLoading) {
    return (
      <main className="myn-page">
        <div className="myn-container">
          <Loader message="Loading wallet..." />
        </div>
      </main>
    );
  }

  if (!currentUser) {
    return null;
  }

  return (
    <main className="myn-page">
      <div className="myn-container">
        <header className="myn-page-header">
          <div>
            <h1 className="myn-page-title">My Wallet</h1>
            <p className="myn-page-subtitle">
              Track refunds, store credits and wallet transactions.
            </p>
          </div>

          <div className="myn-header-actions">
            <Link to="/orders" className="myn-btn-outline">
              <i className="bi bi-receipt" aria-hidden="true" />
              View Orders
            </Link>
          </div>
        </header>

        {errorMessage ? (
          <div className="myn-alert-error" role="alert">
            {errorMessage}
          </div>
        ) : null}

        <WalletSummaryCard transactions={transactions} />

        <div className="myn-mt-20">
          <WalletExpiryAlertCard expiringCredits={expiringCredits} />
        </div>

        <section className="myn-panel">
          <div className="myn-panel-header">
            <h2 className="myn-panel-title">Wallet Ledger</h2>
            <p className="myn-panel-subtitle">
              All wallet credits and debits linked to your account.
            </p>
          </div>

          {latestTransactions.length === 0 ? (
            <EmptyState
              title="No wallet transactions"
              message="Wallet credits and store credits will appear here."
              iconClassName="bi bi-wallet2"
            />
          ) : (
            <div className="myn-ledger-list">
              {latestTransactions.map((transaction) => {
                const isCredit = transaction.type === "CREDIT";

                return (
                  <div className="myn-ledger-row" key={transaction.id}>
                    <div className="myn-ledger-left">
                      <span
                        className={`myn-ledger-icon ${
                          isCredit ? "is-credit" : "is-debit"
                        }`}
                      >
                        <i
                          className={
                            isCredit
                              ? "bi bi-arrow-down-left"
                              : "bi bi-arrow-up-right"
                          }
                        />
                      </span>

                      <div>
                        <p className="myn-ledger-title">
                          {transaction.description}
                        </p>
                        <p className="myn-ledger-meta">
                          {getSourceLabel(transaction.source)} •{" "}
                          {new Date(transaction.createdAt).toLocaleString(
                            "en-IN"
                          )}
                        </p>
                        {transaction.orderId ? (
                          <p className="myn-ledger-meta">
                            Order: {transaction.orderId}
                          </p>
                        ) : null}
                        {transaction.refundId ? (
                          <p className="myn-ledger-meta">
                            Refund: {transaction.refundId}
                          </p>
                        ) : null}
                        {transaction.expiresAt ? (
                          <p className="myn-ledger-meta">
                            Expires:{" "}
                            {new Date(transaction.expiresAt).toLocaleDateString(
                              "en-IN",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              }
                            )}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div className="myn-ledger-right">
                      <span
                        className={`myn-pill ${
                          isCredit ? "is-success" : "is-pink"
                        }`}
                      >
                        {transaction.type}
                      </span>

                      <p
                        className={`myn-ledger-amount ${
                          isCredit ? "is-positive" : "is-negative"
                        }`}
                      >
                        {isCredit ? "+" : "-"}{" "}
                        {formatCurrency(transaction.amount)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
};

export default WalletPage;