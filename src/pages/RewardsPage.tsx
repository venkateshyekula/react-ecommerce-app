import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import EmptyState from "../components/common/EmptyState";
import Loader from "../components/common/Loader";
import RewardExpiryAlertCard from "../components/rewards/RewardExpiryAlertCard";
import RewardSummaryCard from "../components/rewards/RewardSummaryCard";
import { useAuth } from "../context/useAuth";
import { notificationService } from "../services/notificationService";
import { rewardService } from "../services/rewardService";
import type { RewardTransaction } from "../types/rewards";
import {
  getExpiredRewardTransactions,
  getExpiringRewardTransactions,
  getRewardExpiryNotificationReferenceId,
  getRewardExpiryReferenceId,
} from "../utils/rewardExpiryUtils";
import "../styles/accountBenefits.css";

const getRewardPillClass = (type: RewardTransaction["type"]): string => {
  switch (type) {
    case "EARNED":
    case "ADJUSTED":
      return "is-success";
    case "REDEEMED":
      return "is-pink";
    case "EXPIRED":
    default:
      return "is-muted";
  }
};

const getSourceLabel = (source: RewardTransaction["source"]): string => {
  switch (source) {
    case "ORDER":
      return "Order";
    case "WALLET":
      return "Wallet";
    case "PROMOTION":
      return "Promotion";
    case "ADMIN_ADJUSTMENT":
      return "Admin Adjustment";
    case "EXPIRY":
      return "Expiry";
    default:
      return source;
  }
};

const RewardsPage = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [transactions, setTransactions] = useState<RewardTransaction[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>("");

  useEffect(() => {
    const loadRewards = async (): Promise<void> => {
      if (!currentUser) {
        navigate("/login", { replace: true });
        return;
      }

      try {
        setIsLoading(true);
        setErrorMessage("");

        const data = await rewardService.getTransactionsByUserId(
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
          "Unable to load rewards. Please make sure JSON Server is running."
        );
      } finally {
        setIsLoading(false);
      }
    };

    void loadRewards();
  }, [currentUser, navigate]);

  const latestTransactions = useMemo(() => {
    return transactions.slice(0, 50);
  }, [transactions]);

  const expiringRewards = useMemo(() => {
    return getExpiringRewardTransactions(transactions, 7);
  }, [transactions]);

  const expiredRewards = useMemo(() => {
    return getExpiredRewardTransactions(transactions);
  }, [transactions]);

  useEffect(() => {
    const createExpiredRewardTransactions = async (): Promise<void> => {
      if (!currentUser || expiredRewards.length === 0) {
        return;
      }

      try {
        await Promise.all(
          expiredRewards.map(async (transaction) => {
            const referenceId = getRewardExpiryReferenceId(transaction);

            const existingExpiryTransactions =
              await rewardService.getTransactionsByUserIdAndReferenceId(
                currentUser.id,
                referenceId
              );

            if (existingExpiryTransactions.length > 0) {
              return;
            }

            const createdTransaction = await rewardService.createTransaction({
              transactionId: `RWD-EXP-${Date.now()}`,
              userId: currentUser.id,
              type: "EXPIRED",
              source: "EXPIRY",
              points: transaction.points,
              description: `Expired reward points from ${transaction.transactionId}`,
              createdAt: new Date().toISOString(),
              referenceId,
              orderId: transaction.orderId,
            });

            setTransactions((previousTransactions) => [
              createdTransaction,
              ...previousTransactions,
            ]);
          })
        );
      } catch {
        // Do not block rewards page if expiry automation fails.
      }
    };

    void createExpiredRewardTransactions();
  }, [currentUser, expiredRewards]);

  useEffect(() => {
    const createRewardExpiryNotifications = async (): Promise<void> => {
      if (!currentUser || expiringRewards.length === 0) {
        return;
      }

      try {
        await Promise.all(
          expiringRewards.map(async ({ transaction, daysLeft }) => {
            const referenceId =
              getRewardExpiryNotificationReferenceId(transaction);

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
              title: "Reward points expiring soon",
              message:
                daysLeft === 0
                  ? `${transaction.points} reward points expire today.`
                  : `${transaction.points} reward points expire in ${daysLeft} day${
                      daysLeft > 1 ? "s" : ""
                    }.`,
              type: "WARNING",
              referenceId,
            });
          })
        );
      } catch {
        // Do not block rewards page if notification creation fails.
      }
    };

    void createRewardExpiryNotifications();
  }, [currentUser, expiringRewards]);

  if (isLoading) {
    return (
      <main className="myn-page">
        <div className="myn-container">
          <Loader message="Loading rewards..." />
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
            <h1 className="myn-page-title">Reward Summary</h1>
            <p className="myn-page-subtitle">
              Track reward points earned from orders and promotions.
            </p>
          </div>

          <div className="myn-header-actions">
            <Link to="/wallet" className="myn-btn-outline">
              <i className="bi bi-wallet2" aria-hidden="true" />
              View Wallet
            </Link>
          </div>
        </header>

        {errorMessage ? (
          <div className="myn-alert-error" role="alert">
            {errorMessage}
          </div>
        ) : null}

        <RewardSummaryCard transactions={transactions} />

        <div className="myn-mt-20">
          <RewardExpiryAlertCard expiringRewards={expiringRewards} />
        </div>

        <section className="myn-panel">
          <div className="myn-panel-header">
            <h2 className="myn-panel-title">Reward Ledger</h2>
            <p className="myn-panel-subtitle">
              All earned, redeemed and expired reward point transactions.
            </p>
          </div>

          {latestTransactions.length === 0 ? (
            <EmptyState
              title="No reward transactions"
              message="Reward points earned from orders will appear here."
              iconClassName="bi bi-stars"
            />
          ) : (
            <div className="myn-ledger-list">
              {latestTransactions.map((transaction) => {
                const isPositive =
                  transaction.type === "EARNED" ||
                  transaction.type === "ADJUSTED";

                return (
                  <div className="myn-ledger-row" key={transaction.id}>
                    <div className="myn-ledger-left">
                      <span
                        className={`myn-ledger-icon ${
                          isPositive ? "is-earned" : "is-redeemed"
                        }`}
                      >
                        <i className="bi bi-stars" />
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
                        className={`myn-pill ${getRewardPillClass(
                          transaction.type
                        )}`}
                      >
                        {transaction.type}
                      </span>

                      <p
                        className={`myn-ledger-amount ${
                          isPositive ? "is-positive" : "is-negative"
                        }`}
                      >
                        {isPositive ? "+" : "-"} {transaction.points} pts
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

export default RewardsPage;