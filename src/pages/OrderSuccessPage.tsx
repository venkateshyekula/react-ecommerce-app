import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Loader from "../components/common/Loader";
import OrderDeliveryPromiseCard from "../components/orders/OrderDeliveryPromiseCard";
import OrderFulfillmentTimeline from "../components/orders/OrderFulfillmentTimeline";
import OrderRefundStatusCard from "../components/orders/OrderRefundStatusCard";
import OrderRewardRedemptionCard from "../components/orders/OrderRewardRedemptionCard";
import OrderWalletPaymentCard from "../components/orders/OrderWalletPaymentCard";
import { useCustomToast } from "../context/useCustomToast";
import { orderService } from "../services/orderService";
import { refundService } from "../services/refundService";
import { rewardService } from "../services/rewardService";
import type { Order } from "../types/order";
import type { RefundRecord } from "../types/refund";
import { formatCurrency } from "../utils/currencyFormatter";
import { getFallbackFulfillmentStatus } from "../utils/fulfillmentUtils";
import {
  calculateEarnedRewardPoints,
  getRewardExpiryDate,
} from "../utils/rewardUtils";
import "../styles/accountBenefits.css";

const getLocalOrderStatusPillClass = (status: string): string => {
  if (status === "Order Placed") {
    return "is-info";
  }

  if (status === "Cancelled" || status === "Order Cancelled") {
    return "is-pink";
  }

  return "is-success";
};

const OrderSuccessPage = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const { showToast } = useCustomToast();

  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [isCancelling, setIsCancelling] = useState<boolean>(false);
  const [cancelError, setCancelError] = useState<string>("");
  const [refunds, setRefunds] = useState<RefundRecord[]>([]);

  useEffect(() => {
    const loadOrderAndRefunds = async (): Promise<void> => {
      if (!orderId) {
        setErrorMessage("Order ID is missing.");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setErrorMessage("");

        const orderDetails = await orderService.getOrderByOrderId(orderId);

        if (!orderDetails) {
          setErrorMessage("Order details not found.");
          setOrder(null);
          return;
        }

        setOrder(orderDetails);

        try {
          const rules = await rewardService.getRules();
          const activeRule = rewardService.getActiveRule(rules);

          const points = calculateEarnedRewardPoints(
            orderDetails.totalAmount,
            activeRule
          );

          if (points > 0 && activeRule) {
            const referenceId = `reward-order-${orderDetails.orderId}`;

            const existingRewardTransactions =
              await rewardService.getTransactionsByReferenceId(referenceId);

            if (existingRewardTransactions.length === 0) {
              await rewardService.createTransaction({
                transactionId: `RWD-${Date.now()}`,
                userId: orderDetails.userId,
                type: "EARNED",
                source: "ORDER",
                points,
                description: `Reward points earned for order ${orderDetails.orderId}`,
                createdAt: new Date().toISOString(),
                orderId: orderDetails.orderId,
                referenceId,
                expiresAt: getRewardExpiryDate(activeRule.expiryDays),
              });
            }
          }
        } catch (rewardError) {
          console.error("Reward points could not be processed:", rewardError);

          showToast(
            "Warning",
            "Order placed successfully, but reward points could not be processed right now.",
            "warning"
          );
        }

        try {
          const refundRecords = await refundService.getRefundsByOrderId(
            orderDetails.orderId
          );

          setRefunds(refundRecords);
        } catch (refundError) {
          console.error("Failed to load refund details:", refundError);
          setRefunds([]);
        }
      } catch {
        setErrorMessage(
          "Unable to load order details. Please make sure JSON Server is running."
        );
      } finally {
        setIsLoading(false);
      }
    };

    void loadOrderAndRefunds();
  }, [orderId, showToast]);

  const handleCancelOrder = async (): Promise<void> => {
    if (!order) return;

    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this order? This action cannot be undone."
    );

    if (!confirmCancel) return;

    try {
      setIsCancelling(true);
      setCancelError("");

      const updatedOrder = await orderService.cancelOrder(
        order.id,
        "Cancelled by customer from order confirmation screen."
      );

      setOrder(updatedOrder);

      const updatedRefunds = await refundService.getRefundsByOrderId(
        updatedOrder.orderId
      );

      setRefunds(updatedRefunds);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "An error occurred during cancellation.";

      setCancelError(message);

      showToast("Error", message, "danger");
    } finally {
      setIsCancelling(false);
    }
  };

  if (isLoading) {
    return (
      <main className="myn-page">
        <div className="myn-container">
          <Loader message="Loading order confirmation..." />
        </div>
      </main>
    );
  }

  if (errorMessage || !order) {
    return (
      <main className="myn-page">
        <div className="myn-container">
          {errorMessage ? (
            <div className="myn-alert-error" role="alert">
              {errorMessage}
            </div>
          ) : null}
          <Link to="/products" className="myn-btn-primary">
            Continue Shopping
          </Link>
        </div>
      </main>
    );
  }

  const formattedDate = new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(order.orderDate));

  const currentStatusStr = order.orderStatus as string;
  const isEligibleForCancellation = currentStatusStr === "Order Placed";
  const isCancelled =
    currentStatusStr === "Cancelled" || currentStatusStr === "Order Cancelled";

  return (
    <main className="myn-page">
      <div className="myn-container">
        {cancelError ? (
          <div className="myn-alert-error" role="alert">
            <i className="bi bi-exclamation-triangle-fill me-2" />
            {cancelError}
          </div>
        ) : null}

        <div className="myn-os-card">
          <div className="myn-os-hero">
            <div
              className={`myn-os-icon ${isCancelled ? "is-cancelled" : ""}`}
              aria-hidden="true"
            >
              <i className={`bi ${isCancelled ? "bi-x-lg" : "bi-check-lg"}`} />
            </div>

            <h1 className="myn-os-title">
              {isCancelled ? "Order Cancelled" : "Order Placed Successfully!"}
            </h1>

            <p className="myn-os-subtitle">
              {isCancelled
                ? "This package pipeline sequence was completely cancelled. Distribution steps are terminated."
                : "Thank you for shopping with ShopEase. Your order has been created and tracking has started."}
            </p>
          </div>

          <div className="myn-os-stack">
            <OrderDeliveryPromiseCard deliveryPromise={order.deliveryPromise} />
            <OrderRewardRedemptionCard
              rewardRedemption={order.rewardRedemption}
            />
            <OrderWalletPaymentCard walletRedemption={order.walletRedemption} />
            <OrderFulfillmentTimeline
              fulfillmentStatus={getFallbackFulfillmentStatus(
                order.orderStatus,
                order.fulfillmentStatus
              )}
              orderStatus={order.orderStatus}
              events={order.trackingEvents}
            />
            <OrderRefundStatusCard refunds={refunds} />
          </div>

          <div className="myn-os-summary-grid">
            <div>
              <p className="myn-os-summary-label">Order ID</p>
              <p className="myn-os-summary-value">{order.orderId}</p>
            </div>

            <div>
              <p className="myn-os-summary-label">Order Date</p>
              <p className="myn-os-summary-value">{formattedDate}</p>
            </div>

            <div>
              <p className="myn-os-summary-label">Total Amount</p>
              <p className="myn-os-summary-value">
                {formatCurrency(order.totalAmount)}
              </p>
            </div>

            <div>
              <p className="myn-os-summary-label">Payment Method</p>
              <p className="myn-os-summary-value">{order.paymentMethod}</p>
            </div>

            <div>
              <p className="myn-os-summary-label">Order Status</p>
              <span
                className={`myn-pill ${getLocalOrderStatusPillClass(
                  currentStatusStr
                )}`}
              >
                {order.orderStatus}
              </span>
            </div>

            <div>
              <p className="myn-os-summary-label">Items</p>
              <p className="myn-os-summary-value">
                {order.items.length} item{order.items.length > 1 ? "s" : ""}
              </p>
            </div>
          </div>

          <h2 className="myn-os-section-title">Ordered Items</h2>

          <div className="myn-os-items">
            {order.items.map((item) => (
              <div
                key={`${order.orderId}-${item.productId}`}
                className="myn-os-item"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="myn-os-item-img"
                />

                <div className="myn-os-item-info">
                  <p className="myn-os-item-brand">{item.brand}</p>
                  <p className="myn-os-item-name">{item.name}</p>

                  {item.selectedSize ? (
                    <span className="myn-pill is-muted">
                      Size: {item.selectedSize}
                    </span>
                  ) : null}

                  <p className="myn-os-item-meta">
                    {formatCurrency(item.price)} × {item.quantity}
                  </p>
                </div>

                <div className="myn-os-item-price">
                  {formatCurrency(item.subtotal)}
                </div>
              </div>
            ))}
          </div>

          <h2 className="myn-os-section-title">Delivery Address</h2>

          <p className="myn-os-address">
            <strong>{order.deliveryAddress.fullName}</strong> ·{" "}
            {order.deliveryAddress.mobile}
            <br />
            {order.deliveryAddress.addressLine}, {order.deliveryAddress.city},{" "}
            {order.deliveryAddress.state} - {order.deliveryAddress.pincode}
          </p>

          <div className="myn-os-actions">
            <Link to="/orders" className="myn-btn-primary">
              <i className="bi bi-receipt" aria-hidden="true" />
              View My Orders
            </Link>

            <Link to={`/invoice/${orderId}`} className="myn-btn-outline">
              <i className="bi bi-file-earmark-text" aria-hidden="true" />
              View Invoice
            </Link>

            <Link to="/products" className="myn-btn-outline">
              Continue Shopping
            </Link>

            {isEligibleForCancellation ? (
              <button
                type="button"
                className="myn-btn-danger-outline"
                disabled={isCancelling}
                onClick={() => void handleCancelOrder()}
              >
                <i className="bi bi-x-circle" aria-hidden="true" />
                {isCancelling ? "Cancelling..." : "Cancel Order"}
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </main>
  );
};

export default OrderSuccessPage;