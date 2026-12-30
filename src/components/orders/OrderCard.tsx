import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import type { Order } from "../../types/order";
import type { ReturnPolicyRule } from "../../types/returnPolicy";
import type { ReturnRequest } from "../../types/returnRequest";

import { returnPolicyService } from "../../services/returnPolicyService";
import { returnRequestService } from "../../services/returnRequestService";

import {
  getFallbackFulfillmentStatus,
  getFulfillmentStatusClass,
  getFulfillmentStatusLabel,
} from "../../utils/fulfillmentUtils";
import { formatCurrency } from "../../utils/currencyFormatter";
import { canCancelOrder, canReturnOrder } from "../../utils/orderUtils";

import OrderDeliveryPromiseCard from "./OrderDeliveryPromiseCard";
import OrderFulfillmentTimeline from "./OrderFulfillmentTimeline";
import OrderReturnEligibilityCard from "./OrderReturnEligibilityCard";
import OrderRewardRedemptionCard from "./OrderRewardRedemptionCard";
import OrderWalletPaymentCard from "./OrderWalletPaymentCard";
import ReturnRequestModal from "./ReturnRequestModal";

import "./ordersFlat.css";

interface OrderCardProps {
  order: Order;
  onReorder: (order: Order) => void;
  onCancelOrder: (order: Order, reason: string) => Promise<void>;
  onReturnOrder: (order: Order, reason: string) => Promise<void>;
  isReordering?: boolean;
  isUpdating?: boolean;
}

const getOrderStatusToneClass = (status: string): string => {
  const normalized = status.trim().toLowerCase();

  if (normalized.includes("deliver") || normalized.includes("complet")) {
    return "is-success";
  }

  if (normalized.includes("cancel") || normalized.includes("fail")) {
    return "is-danger";
  }

  if (normalized.includes("return") || normalized.includes("pending")) {
    return "is-warning";
  }

  if (
    normalized.includes("ship") ||
    normalized.includes("out for") ||
    normalized.includes("process") ||
    normalized.includes("confirm")
  ) {
    return "is-info";
  }

  return "is-neutral";
};

const CalendarIcon = () => (
  <svg
    className="myn-ord-icon"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="2" y="3" width="12" height="11" rx="1" />
    <path d="M5 1.5v3M11 1.5v3M2 6.5h12" />
  </svg>
);

const ReorderIcon = () => (
  <svg
    className="myn-ord-icon"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M13 6A5.2 5.2 0 0 0 3.7 4.4L2.5 5.6" />
    <path d="M2.5 2.5v3.1h3.1" />
    <path d="M3 10a5.2 5.2 0 0 0 9.3 1.6l1.2-1.2" />
    <path d="M13.5 13.5v-3.1h-3.1" />
  </svg>
);

const ReceiptIcon = () => (
  <svg
    className="myn-ord-icon"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 2h10v12l-2-1.3L9 14l-1-1.3L7 14l-2-1.3L3 14V2z" />
    <path d="M5.5 5.5h5M5.5 8h5M5.5 10.5h3" />
  </svg>
);

const CancelCircleIcon = () => (
  <svg
    className="myn-ord-icon"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="8" cy="8" r="6" />
    <path d="M6 6l4 4M10 6l-4 4" />
  </svg>
);

const ReturnArrowIcon = () => (
  <svg
    className="myn-ord-icon"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 6h7a3.5 3.5 0 1 1 0 7H6" />
    <path d="M5.5 3.5L3 6l2.5 2.5" />
  </svg>
);

const OrderCard = ({
  order,
  onReorder,
  onCancelOrder,
  onReturnOrder,
  isReordering = false,
  isUpdating = false,
}: OrderCardProps) => {
  const [cancelReason, setCancelReason] = useState<string>("");
  const [returnReason, setReturnReason] = useState<string>("");
  const [showCancelBox, setShowCancelBox] = useState<boolean>(false);
  const [showReturnBox, setShowReturnBox] = useState<boolean>(false);

  const [returnRules, setReturnRules] = useState<ReturnPolicyRule[]>([]);
  const [returnRequests, setReturnRequests] = useState<ReturnRequest[]>([]);
  const [isReturnModalOpen, setIsReturnModalOpen] = useState<boolean>(false);
  const [isSubmittingReturn, setIsSubmittingReturn] = useState<boolean>(false);

  const formattedDate = new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(order.orderDate));

  useEffect(() => {
    const loadReturnData = async (): Promise<void> => {
      try {
        const [rules, requests] = await Promise.all([
          returnPolicyService.getRules(),
          returnRequestService.getRequestsByOrderId(order.orderId),
        ]);

        setReturnRules(rules);
        setReturnRequests(requests);
      } catch {
        setReturnRules([]);
        setReturnRequests([]);
      }
    };

    void loadReturnData();
  }, [order.orderId]);

  const handleCancelSubmit = async (): Promise<void> => {
    const reason = cancelReason.trim() || "Customer requested cancellation";

    await onCancelOrder(order, reason);

    setShowCancelBox(false);
    setCancelReason("");
  };

  const handleReturnSubmit = async (): Promise<void> => {
    const reason = returnReason.trim() || "Customer requested return";

    await onReturnOrder(order, reason);

    setShowReturnBox(false);
    setReturnReason("");
  };

  const handleSubmitReturnRequest = async (
    reason: string,
    comments: string
  ): Promise<void> => {
    try {
      setIsSubmittingReturn(true);

      const createdRequest = await returnRequestService.createRequest({
        requestId: `RET-${Date.now()}`,
        orderId: order.orderId,
        orderDbId: order.id,
        userId: order.userId,
        requestedAt: new Date().toISOString(),
        reason,
        comments,
        status: "REQUESTED",
        items: order.items,
      });

      setReturnRequests((previousRequests) => [
        createdRequest,
        ...previousRequests,
      ]);

      setIsReturnModalOpen(false);
    } finally {
      setIsSubmittingReturn(false);
    }
  };

  return (
    <article className="myn-ord-card">
      <div className="myn-ord-header">
        <div>
          <h5 className="myn-ord-title">Order #{order.orderId}</h5>
          <p className="myn-ord-date">
            <CalendarIcon />
            {formattedDate}
          </p>
        </div>

        <div className="myn-ord-header-right">
          <div className="myn-ord-badges">
            <span
              className={`myn-ord-badge ${getOrderStatusToneClass(
                order.orderStatus
              )}`}
            >
              {order.orderStatus}
            </span>

            <span
              className={`fulfillment-status-pill ${getFulfillmentStatusClass(
                order.fulfillmentStatus
              )}`}
            >
              {getFulfillmentStatusLabel(
                order.fulfillmentStatus,
                order.orderStatus
              )}
            </span>
          </div>

          <p className="myn-ord-total">{formatCurrency(order.totalAmount)}</p>
        </div>
      </div>

      <div className="myn-ord-grid">
        <div className="myn-ord-stack">
          <div>
            <h6 className="myn-ord-section-title">Items</h6>

            <div className="myn-ord-items">
              {order.items.map((item) => (
                <div
                  key={`${order.orderId}-${item.productId}-${
                    item.selectedSize ?? "no-size"
                  }`}
                  className="myn-ord-item"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="myn-ord-item-img"
                  />

                  <div className="myn-ord-item-body">
                    <h6 className="myn-ord-item-name">{item.name}</h6>
                    <p className="myn-ord-item-brand">{item.brand}</p>

                    {item.selectedSize ? (
                      <span className="myn-ord-size-badge">
                        Size: {item.selectedSize}
                      </span>
                    ) : null}

                    <p className="myn-ord-item-price">
                      {formatCurrency(item.price)} × {item.quantity}
                    </p>
                  </div>

                  <div className="myn-ord-item-subtotal">
                    {formatCurrency(item.subtotal)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <OrderDeliveryPromiseCard deliveryPromise={order.deliveryPromise} />

          <OrderRewardRedemptionCard
            rewardRedemption={order.rewardRedemption}
          />

          <OrderWalletPaymentCard walletRedemption={order.walletRedemption} />

          <OrderReturnEligibilityCard
            order={order}
            rules={returnRules}
            hasExistingReturnRequest={returnRequests.length > 0}
            onRequestReturn={() => setIsReturnModalOpen(true)}
          />

          {isReturnModalOpen ? (
            <ReturnRequestModal
              order={order}
              isSubmitting={isSubmittingReturn}
              onClose={() => setIsReturnModalOpen(false)}
              onSubmit={handleSubmitReturnRequest}
            />
          ) : null}

          <div className="myn-ord-address">
            <h6 className="myn-ord-section-title">Delivery Address</h6>

            <p>
              {order.deliveryAddress.fullName}, {order.deliveryAddress.mobile}
              <br />
              {order.deliveryAddress.addressLine}, {order.deliveryAddress.city},{" "}
              {order.deliveryAddress.state} - {order.deliveryAddress.pincode}
            </p>
          </div>

          {order.cancellationReason ? (
            <div className="myn-ord-notice myn-ord-notice-danger" role="alert">
              <strong>Cancellation Reason:</strong> {order.cancellationReason}
            </div>
          ) : null}

          {order.returnReason ? (
            <div className="myn-ord-notice myn-ord-notice-warning" role="alert">
              <strong>Return Reason:</strong> {order.returnReason}
            </div>
          ) : null}
        </div>

        <div>
          <OrderFulfillmentTimeline
            fulfillmentStatus={getFallbackFulfillmentStatus(
              order.orderStatus,
              order.fulfillmentStatus
            )}
            orderStatus={order.orderStatus}
            events={order.trackingEvents}
          />

          <div className="myn-ord-summary">
            <div className="myn-ord-summary-row">
              <span>Payment Method</span>
              <strong>{order.paymentMethod}</strong>
            </div>

            {order.subtotalAmount !== undefined ? (
              <div className="myn-ord-summary-row">
                <span>Subtotal</span>
                <strong>{formatCurrency(order.subtotalAmount)}</strong>
              </div>
            ) : null}

            {order.discountAmount !== undefined && order.discountAmount > 0 ? (
              <div className="myn-ord-summary-row is-discount">
                <span>Discount</span>
                <strong>- {formatCurrency(order.discountAmount)}</strong>
              </div>
            ) : null}

            {order.couponCode ? (
              <div className="myn-ord-summary-row">
                <span>Coupon</span>
                <strong>{order.couponCode}</strong>
              </div>
            ) : null}

            {order.rewardRedemption?.rewardsApplied ? (
              <div className="myn-ord-summary-row is-discount">
                <span>Reward Discount</span>
                <strong>
                  - {formatCurrency(order.rewardRedemption.rewardDiscountAmount)}
                </strong>
              </div>
            ) : null}

            {order.walletRedemption?.walletApplied ? (
              <div className="myn-ord-summary-row is-discount">
                <span>Wallet Used</span>
                <strong>
                  - {formatCurrency(order.walletRedemption.walletAmountUsed)}
                </strong>
              </div>
            ) : null}

            <div className="myn-ord-summary-row is-total">
              <span>Total Amount</span>
              <strong>{formatCurrency(order.totalAmount)}</strong>
            </div>
          </div>

          <div className="myn-ord-actions">
            <button
              type="button"
              className="myn-ord-btn myn-ord-btn-outline"
              disabled={isReordering || order.orderStatus === "Cancelled"}
              onClick={() => onReorder(order)}
            >
              <ReorderIcon />
              {isReordering ? "Reordering..." : "Reorder"}
            </button>

            <Link
              to={`/invoice/${order.orderId}`}
              className="myn-ord-btn myn-ord-btn-outline"
            >
              <ReceiptIcon />
              Invoice
            </Link>

            {canCancelOrder(order.orderStatus) ? (
              <button
                type="button"
                className="myn-ord-btn myn-ord-btn-danger-outline"
                disabled={isUpdating}
                onClick={() => setShowCancelBox((previous) => !previous)}
              >
                <CancelCircleIcon />
                Cancel Order
              </button>
            ) : null}

            {canReturnOrder(order.orderStatus) ? (
              <button
                type="button"
                className="myn-ord-btn myn-ord-btn-warning"
                disabled={isUpdating}
                onClick={() => setShowReturnBox((previous) => !previous)}
              >
                <ReturnArrowIcon />
                Return Order
              </button>
            ) : null}
          </div>

          {showCancelBox ? (
            <div className="myn-ord-action-box">
              <label
                htmlFor={`cancel-reason-${order.orderId}`}
                className="myn-ord-label"
              >
                Cancellation Reason
              </label>

              <textarea
                id={`cancel-reason-${order.orderId}`}
                className="myn-ord-textarea"
                rows={3}
                value={cancelReason}
                placeholder="Enter cancellation reason"
                onChange={(event) => setCancelReason(event.target.value)}
              />

              <button
                type="button"
                className="myn-ord-btn myn-ord-btn-primary"
                disabled={isUpdating}
                onClick={handleCancelSubmit}
              >
                {isUpdating ? "Cancelling..." : "Confirm Cancellation"}
              </button>
            </div>
          ) : null}

          {showReturnBox ? (
            <div className="myn-ord-action-box">
              <label
                htmlFor={`return-reason-${order.orderId}`}
                className="myn-ord-label"
              >
                Return Reason
              </label>

              <textarea
                id={`return-reason-${order.orderId}`}
                className="myn-ord-textarea"
                rows={3}
                value={returnReason}
                placeholder="Enter return reason"
                onChange={(event) => setReturnReason(event.target.value)}
              />

              <button
                type="button"
                className="myn-ord-btn myn-ord-btn-warning"
                disabled={isUpdating}
                onClick={handleReturnSubmit}
              >
                {isUpdating ? "Submitting..." : "Confirm Return Request"}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
};

export default OrderCard;