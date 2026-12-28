import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import EmptyState from "../components/common/EmptyState";
import Loader from "../components/common/Loader";
import SavingsInsightCard from "../components/savings/SavingsInsightCard";
import SavingsSummaryCard from "../components/savings/SavingsSummaryCard";
import { useAuth } from "../context/useAuth";
import { orderService } from "../services/orderService";
import { refundService } from "../services/refundService";
import { rewardService } from "../services/rewardService";
import { walletService } from "../services/walletService";
import type { Order } from "../types/order";
import type { RefundRecord } from "../types/refund";
import type { RewardTransaction } from "../types/rewards";
import type { WalletTransaction } from "../types/wallet";
import { formatCurrency } from "../utils/currencyFormatter";
import { calculateCustomerSavingsSummary } from "../utils/savingsUtils";
import "../styles/accountBenefits.css";

interface SavingsActivity {
  id: string;
  title: string;
  description: string;
  amount?: number;
  points?: number;
  createdAt: string;
  type: "coupon" | "wallet" | "reward" | "refund";
}

const getActivityIcon = (type: SavingsActivity["type"]): string => {
  switch (type) {
    case "coupon":
      return "bi bi-ticket-perforated";
    case "wallet":
      return "bi bi-wallet2";
    case "reward":
      return "bi bi-stars";
    case "refund":
      return "bi bi-cash-coin";
    default:
      return "bi bi-piggy-bank";
  }
};

const getActivityPillClass = (type: SavingsActivity["type"]): string => {
  switch (type) {
    case "coupon":
      return "is-pink";
    case "wallet":
      return "is-success";
    case "reward":
      return "is-warning";
    case "refund":
      return "is-info";
    default:
      return "is-muted";
  }
};

const SavingsDashboardPage = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState<Order[]>([]);
  const [walletTransactions, setWalletTransactions] = useState<
    WalletTransaction[]
  >([]);
  const [rewardTransactions, setRewardTransactions] = useState<
    RewardTransaction[]
  >([]);
  const [refunds, setRefunds] = useState<RefundRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>("");

  useEffect(() => {
    const loadSavingsData = async (): Promise<void> => {
      if (!currentUser) {
        navigate("/login", { replace: true });
        return;
      }

      try {
        setIsLoading(true);
        setErrorMessage("");

        const [orderList, walletList, rewardList, refundList] =
          await Promise.all([
            orderService.getOrdersByUserId(currentUser.id),
            walletService.getTransactionsByUserId(currentUser.id),
            rewardService.getTransactionsByUserId(currentUser.id),
            refundService.getRefundsByUserId(currentUser.id),
          ]);

        setOrders(orderList);
        setWalletTransactions(walletList);
        setRewardTransactions(rewardList);
        setRefunds(refundList);
      } catch {
        setErrorMessage(
          "Unable to load savings dashboard. Please make sure JSON Server is running."
        );
      } finally {
        setIsLoading(false);
      }
    };

    void loadSavingsData();
  }, [currentUser, navigate]);

  const summary = useMemo(() => {
    return calculateCustomerSavingsSummary({
      orders,
      walletTransactions,
      rewardTransactions,
      refunds,
    });
  }, [orders, walletTransactions, rewardTransactions, refunds]);

  const activities = useMemo<SavingsActivity[]>(() => {
    const couponActivities: SavingsActivity[] = orders
      .filter((order) => (order.discountAmount ?? 0) > 0)
      .map((order) => ({
        id: `coupon-${order.orderId}`,
        title: "Coupon saving",
        description: `${order.couponCode ?? "Coupon"} applied on order ${
          order.orderId
        }`,
        amount: order.discountAmount,
        createdAt: order.orderDate,
        type: "coupon",
      }));

    const walletActivities: SavingsActivity[] = walletTransactions
      .filter((transaction) => transaction.type === "CREDIT")
      .map((transaction) => ({
        id: `wallet-${transaction.id}`,
        title: "Wallet credit received",
        description: transaction.description,
        amount: transaction.amount,
        createdAt: transaction.createdAt,
        type: "wallet",
      }));

    const rewardActivities: SavingsActivity[] = rewardTransactions
      .filter((transaction) => transaction.type === "EARNED")
      .map((transaction) => ({
        id: `reward-${transaction.id}`,
        title: "Reward points earned",
        description: transaction.description,
        points: transaction.points,
        createdAt: transaction.createdAt,
        type: "reward",
      }));

    const refundActivities: SavingsActivity[] = refunds
      .filter((refund) => refund.status === "COMPLETED")
      .map((refund) => ({
        id: `refund-${refund.id}`,
        title: "Refund completed",
        description: `Refund ${refund.refundId} completed`,
        amount: refund.amount,
        createdAt: refund.completedAt ?? refund.initiatedAt,
        type: "refund",
      }));

    return [
      ...couponActivities,
      ...walletActivities,
      ...rewardActivities,
      ...refundActivities,
    ]
      .sort(
        (first, second) =>
          new Date(second.createdAt).getTime() -
          new Date(first.createdAt).getTime()
      )
      .slice(0, 20);
  }, [orders, walletTransactions, rewardTransactions, refunds]);

  if (isLoading) {
    return (
      <main className="myn-page">
        <div className="myn-container">
          <Loader message="Loading savings dashboard..." />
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
            <h1 className="myn-page-title">Savings Summary</h1>
            <p className="myn-page-subtitle">
              Track your total benefits from coupons, wallet, rewards and
              refunds.
            </p>
          </div>

          <div className="myn-header-actions">
            <Link to="/wallet" className="myn-btn-outline">
              <i className="bi bi-wallet2" aria-hidden="true" />
              Wallet
            </Link>
            <Link to="/rewards" className="myn-btn-outline">
              <i className="bi bi-stars" aria-hidden="true" />
              Rewards
            </Link>
          </div>
        </header>

        {errorMessage ? (
          <div className="myn-alert-error" role="alert">
            {errorMessage}
          </div>
        ) : null}

        <SavingsSummaryCard summary={summary} />

        <div className="myn-insight-grid">
          <SavingsInsightCard
            title="Coupon Savings"
            value={summary.couponSavings}
            iconClassName="bi bi-ticket-perforated"
            variant="primary"
            description="Total discounts received through coupons."
          />
          <SavingsInsightCard
            title="Wallet Credits"
            value={summary.walletCreditsReceived}
            iconClassName="bi bi-wallet2"
            variant="success"
            description="Total wallet credits received."
          />
          <SavingsInsightCard
            title="Reward Savings"
            value={summary.rewardSavings}
            iconClassName="bi bi-stars"
            variant="warning"
            description={`${summary.rewardPointsRedeemed} reward points redeemed.`}
          />
          <SavingsInsightCard
            title="Completed Refunds"
            value={summary.refundAmount}
            iconClassName="bi bi-cash-coin"
            variant="info"
            description="Total completed refund benefits."
          />
        </div>

        <section className="myn-panel">
          <div className="myn-panel-header">
            <h2 className="myn-panel-title">Recent Benefit Activity</h2>
            <p className="myn-panel-subtitle">
              Latest savings and benefits from your ShopEase account.
            </p>
          </div>

          {activities.length === 0 ? (
            <EmptyState
              title="No savings activity yet"
              message="Your coupon savings, wallet credits, reward points and refunds will appear here."
              iconClassName="bi bi-piggy-bank"
            />
          ) : (
            <div className="myn-ledger-list">
              {activities.map((activity) => (
                <div className="myn-ledger-row" key={activity.id}>
                  <div className="myn-ledger-left">
                    <span className={`myn-ledger-icon is-${activity.type}`}>
                      <i className={getActivityIcon(activity.type)} />
                    </span>

                    <div>
                      <p className="myn-ledger-title">{activity.title}</p>
                      <p className="myn-ledger-meta">{activity.description}</p>
                      <p className="myn-ledger-meta">
                        {new Date(activity.createdAt).toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>

                  <div className="myn-ledger-right">
                    <span
                      className={`myn-pill ${getActivityPillClass(
                        activity.type
                      )}`}
                    >
                      {activity.type}
                    </span>

                    <p className="myn-ledger-amount is-positive">
                      {activity.amount !== undefined
                        ? formatCurrency(activity.amount)
                        : `${activity.points ?? 0} pts`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
};

export default SavingsDashboardPage;