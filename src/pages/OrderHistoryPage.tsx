import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AccountLayout from "../components/layout/AccountLayout";
import EmptyState from "../components/common/EmptyState";
import Loader from "../components/common/Loader";
import { useAuth } from "../context/useAuth";
import { useCart } from "../context/useCart";
import { useToast } from "../context/useToast";
import { orderService } from "../services/orderService";
import { productService } from "../services/productService";
import type { Order, OrderStatus } from "../types/order";
import type { Product } from "../types/product";

type OrderFilter = "ALL" | "ACTIVE" | "DELIVERED" | "CANCELLED" | "RETURNED";
type TimeFilter = "ANYTIME" | "30_DAYS" | "6_MONTHS" | "LAST_YEAR";

const STATUS_FILTERS: Array<{ label: string; value: OrderFilter }> = [
  { label: "All", value: "ALL" },
  { label: "Active", value: "ACTIVE" },
  { label: "Delivered", value: "DELIVERED" },
  { label: "Cancelled", value: "CANCELLED" },
  { label: "Returns", value: "RETURNED" },
];

const TIME_FILTERS: Array<{ label: string; value: TimeFilter }> = [
  { label: "Anytime", value: "ANYTIME" },
  { label: "Last 30 days", value: "30_DAYS" },
  { label: "Last 6 months", value: "6_MONTHS" },
  { label: "Last year", value: "LAST_YEAR" },
];

const ORDERS_PER_PAGE = 5;

const getTimelineIcon = (status: OrderStatus, title = ""): string => {
  const key = `${status} ${title}`.toLowerCase();
  if (key.includes("cancel")) return "bi-x-circle";
  if (key.includes("return")) return "bi-arrow-counterclockwise";
  if (key.includes("deliver") && !key.includes("out for")) return "bi-check2-circle";
  if (key.includes("out for delivery")) return "bi-bicycle";
  if (key.includes("ship")) return "bi-truck";
  if (key.includes("pack")) return "bi-box-seam";
  return "bi-bag-check";
};

const formatOrderDate = (isoDate: string): string => {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }

  return date.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatRupees = (amount: number): string =>
  `₹${amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const getStatusVisual = (status: OrderStatus) => {
  if (status === "Delivered") {
    return {
      icon: "bi-box-seam",
      boxClass: "CustomStatusIcon-box is-delivered",
      titleClass: "ItemStatus-title is-delivered",
    };
  }
  if (status === "Cancelled") {
    return {
      icon: "bi-x-circle",
      boxClass: "CustomStatusIcon-box is-cancelled",
      titleClass: "ItemStatus-title is-cancelled",
    };
  }
  if (status === "Return Requested" || status === "Returned") {
    return {
      icon: "bi-arrow-counterclockwise",
      boxClass: "CustomStatusIcon-box is-return",
      titleClass: "ItemStatus-title is-return",
    };
  }
  if (status === "Shipped" || status === "Out for Delivery") {
    return {
      icon: "bi-truck",
      boxClass: "CustomStatusIcon-box",
      titleClass: "ItemStatus-title",
    };
  }
  return {
    icon: "bi-bag-check",
    boxClass: "CustomStatusIcon-box",
    titleClass: "ItemStatus-title",
  };
};

const canCancelOrder = (status: OrderStatus): boolean =>
  status === "Order Placed" || status === "Packed";

const canReturnOrder = (status: OrderStatus): boolean => status === "Delivered";

const OrderHistoryPage = () => {
  const { currentUser } = useAuth();
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [reorderingOrderId, setReorderingOrderId] = useState<string>("");
  const [updatingOrderId, setUpdatingOrderId] = useState<string>("");
  const [activeFilter, setActiveFilter] = useState<OrderFilter>("ALL");
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("ANYTIME");
  const [isFilterOpen, setIsFilterOpen] = useState<boolean>(false);
  const [searchText, setSearchText] = useState<string>("");
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const [actionDraft, setActionDraft] = useState<{
    orderId: string;
    mode: "CANCEL" | "RETURN";
    reason: string;
  } | null>(null);

  const loadOrders = useCallback(async (): Promise<void> => {
    if (!currentUser) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setErrorMessage("");

      const orderList =
        currentUser.role === "ADMIN"
          ? await orderService.getOrders()
          : await orderService.getOrdersByUserId(currentUser.id);

      const sortedOrders = [...orderList].sort(
        (firstOrder, secondOrder) =>
          new Date(secondOrder.orderDate).getTime() -
          new Date(firstOrder.orderDate).getTime(),
      );

      setOrders(sortedOrders);
    } catch {
      setErrorMessage(
        "Unable to load order history. Please make sure JSON Server is running.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const orderSummary = useMemo(() => {
    return {
      total: orders.length,
      active: orders.filter(
        (order) =>
          order.orderStatus !== "Delivered" &&
          order.orderStatus !== "Cancelled" &&
          order.orderStatus !== "Returned",
      ).length,
      delivered: orders.filter((order) => order.orderStatus === "Delivered")
        .length,
      returns: orders.filter(
        (order) =>
          order.orderStatus === "Return Requested" ||
          order.orderStatus === "Returned",
      ).length,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const normalizedSearch = searchText.trim().toLowerCase();
    const now = Date.now();

    return orders.filter((order) => {
      const matchesFilter =
        activeFilter === "ALL" ||
        (activeFilter === "ACTIVE" &&
          order.orderStatus !== "Delivered" &&
          order.orderStatus !== "Cancelled" &&
          order.orderStatus !== "Returned") ||
        (activeFilter === "DELIVERED" && order.orderStatus === "Delivered") ||
        (activeFilter === "CANCELLED" && order.orderStatus === "Cancelled") ||
        (activeFilter === "RETURNED" &&
          (order.orderStatus === "Return Requested" ||
            order.orderStatus === "Returned"));

      const orderTimestamp = new Date(order.orderDate).getTime();
      const daysAgo = Number.isNaN(orderTimestamp)
        ? 0
        : (now - orderTimestamp) / (1000 * 60 * 60 * 24);
      const matchesTime =
        timeFilter === "ANYTIME" ||
        (timeFilter === "30_DAYS" && daysAgo <= 30) ||
        (timeFilter === "6_MONTHS" && daysAgo <= 183) ||
        (timeFilter === "LAST_YEAR" && daysAgo <= 365);

      const searchableText = [
        order.orderId,
        order.orderStatus,
        order.paymentMethod,
        order.items.map((item) => item.name).join(" "),
        order.items.map((item) => item.brand).join(" "),
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !normalizedSearch || searchableText.includes(normalizedSearch);

      return matchesFilter && matchesTime && matchesSearch;
    });
  }, [orders, activeFilter, timeFilter, searchText]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeFilter, timeFilter, searchText]);

  const activeTimeLabel =
    TIME_FILTERS.find((item) => item.value === timeFilter)?.label ?? "Anytime";

  const totalPages = Math.max(
    1,
    Math.ceil(filteredOrders.length / ORDERS_PER_PAGE),
  );
  const safePage = Math.min(currentPage, totalPages);
  const pageStartIndex = (safePage - 1) * ORDERS_PER_PAGE;
  const paginatedOrders = filteredOrders.slice(
    pageStartIndex,
    pageStartIndex + ORDERS_PER_PAGE,
  );
  const rangeStart = filteredOrders.length === 0 ? 0 : pageStartIndex + 1;
  const rangeEnd = Math.min(
    pageStartIndex + ORDERS_PER_PAGE,
    filteredOrders.length,
  );

  const handleToggleOrderDetails = (orderId: string): void => {
    setExpandedOrderId((prev) => (prev === orderId ? null : orderId));
  };

  const handleReorder = useCallback(
    async (order: Order): Promise<void> => {
      try {
        setReorderingOrderId(order.id);

        const productFetches = order.items.map(async (item) => {
          const product = await productService.getProductById(item.productId);
          return { product, item };
        });

        const resolvedItems = await Promise.all(productFetches);

        for (const { product, item } of resolvedItems) {
          if (product && product.stock > 0) {
            for (let count = 0; count < item.quantity; count += 1) {
              const productPayload = (
                item.selectedSize
                  ? { ...product, selectedSize: item.selectedSize }
                  : product
              ) as Product;

              addToCart(productPayload);
            }
          }
        }

        navigate("/cart");
      } catch {
        setErrorMessage(
          "Failed to reorder some items. They may be out of stock.",
        );
      } finally {
        setReorderingOrderId("");
      }
    },
    [addToCart, navigate],
  );

  const handleSubmitOrderAction = async (order: Order): Promise<void> => {
    if (!actionDraft || actionDraft.orderId !== order.id) {
      return;
    }

    const reason =
      actionDraft.reason.trim() ||
      (actionDraft.mode === "CANCEL"
        ? "Cancelled by customer"
        : "Return requested by customer");

    try {
      setUpdatingOrderId(order.id);

      const updatedOrder =
        actionDraft.mode === "CANCEL"
          ? await orderService.cancelOrder(order.id, reason)
          : await orderService.requestReturn(order.id, reason);

      setOrders((previousOrders) =>
        previousOrders.map((existingOrder) =>
          existingOrder.id === updatedOrder.id ? updatedOrder : existingOrder,
        ),
      );
      setActionDraft(null);
      showToast(
        actionDraft.mode === "CANCEL" ? "Order cancelled" : "Return requested",
        actionDraft.mode === "CANCEL"
          ? `Order ${order.orderId} has been cancelled.`
          : `Return request submitted for order ${order.orderId}.`,
        "success",
      );
    } catch {
      showToast(
        "Action failed",
        actionDraft.mode === "CANCEL"
          ? "Failed to cancel the order. Please try again later."
          : "Failed to process your return request. Please try again.",
        "danger",
      );
    } finally {
      setUpdatingOrderId("");
    }
  };

  return (
    <AccountLayout>
      <div className="orders-page">
        <div className="ordersFilter-searchWrapper">
          <div className="search-mainBox">
            <div className="search-label">
              <h1 className="app-headerLabel">All orders</h1>
              <p className="app-subHeaderLabel">
                from {activeTimeLabel.toLowerCase()}
              </p>
            </div>

            <div className="search-controls">
              <div className="search-searchContainer">
                <button
                  className="search-transparentButton"
                  type="button"
                  aria-label="Search orders"
                >
                  <i className="bi bi-search" aria-hidden="true" />
                </button>
                <input
                  id="orders-search"
                  className="search-searchBox"
                  type="search"
                  autoComplete="off"
                  placeholder="Search in orders"
                  value={searchText}
                  onChange={(event) => setSearchText(event.target.value)}
                />
              </div>

              <button
                type="button"
                className={`search-filterButton${isFilterOpen ? " is-active" : ""}`}
                onClick={() => setIsFilterOpen((prev) => !prev)}
                aria-expanded={isFilterOpen}
              >
                <i className="bi bi-sliders" aria-hidden="true" />
                <span>Filters</span>
              </button>
            </div>
          </div>

          {isFilterOpen ? (
            <div className="orders-filterDrawer">
              <div className="orders-filterGroup">
                <div className="orders-filterGroupTitle">Status</div>
                <div className="orders-filterPills">
                  {STATUS_FILTERS.map((filter) => (
                    <button
                      key={filter.value}
                      type="button"
                      className={`orders-filterPill${
                        activeFilter === filter.value ? " is-active" : ""
                      }`}
                      onClick={() => setActiveFilter(filter.value)}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="orders-filterGroup">
                <div className="orders-filterGroupTitle">Time</div>
                <div className="orders-filterPills">
                  {TIME_FILTERS.map((filter) => (
                    <button
                      key={filter.value}
                      type="button"
                      className={`orders-filterPill${
                        timeFilter === filter.value ? " is-active" : ""
                      }`}
                      onClick={() => setTimeFilter(filter.value)}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : null}
        </div>

        <div className="orders-summaryGrid">
          <div className="orders-summaryTile">
            <span>Total Orders</span>
            <strong>{orderSummary.total}</strong>
          </div>
          <div className="orders-summaryTile">
            <span>Active</span>
            <strong>{orderSummary.active}</strong>
          </div>
          <div className="orders-summaryTile">
            <span>Delivered</span>
            <strong>{orderSummary.delivered}</strong>
          </div>
          <div className="orders-summaryTile">
            <span>Returns</span>
            <strong>{orderSummary.returns}</strong>
          </div>
        </div>

        {isLoading ? <Loader message="Loading your orders..." /> : null}

        {!isLoading && errorMessage ? (
          <div className="orders-errorBox" role="alert">
            <i className="bi bi-exclamation-octagon-fill" aria-hidden="true" />
            <p>{errorMessage}</p>
            <button
              type="button"
              className="acct-btn acct-btn-dark acct-btn-sm"
              onClick={() => void loadOrders()}
            >
              Retry Connection
            </button>
          </div>
        ) : null}

        {!isLoading && !errorMessage && filteredOrders.length === 0 ? (
          <div className="account-panel">
            <EmptyState
              title="No Orders Found"
              message={
                searchText
                  ? `We couldn't find any orders matching "${searchText}". Try modifying your keywords.`
                  : "You haven't placed any orders matching the selected filters yet."
              }
              iconClassName="bi bi-receipt"
              action={
                <Link to="/products" className="acct-btn acct-btn-primary">
                  Browse Products
                </Link>
              }
            />
          </div>
        ) : null}

        {!isLoading && !errorMessage && filteredOrders.length > 0 ? (
          <div className="page-listBackground">
            {paginatedOrders.map((order) => {
              const statusVisual = getStatusVisual(order.orderStatus);
              const isActionOpen = actionDraft?.orderId === order.id;
              const isExpanded = expandedOrderId === order.id;
              const isBusy =
                updatingOrderId === order.id || reorderingOrderId === order.id;

              const hasTrackingEvents =
                order.trackingEvents && order.trackingEvents.length > 0;

              return (
                <article key={order.id} className="ItemList-itemView">
                  <div className="ItemStatus-itemStatus">
                    <div className="ItemStatus-listingStatusIconRow">
                      <div className={statusVisual.boxClass} aria-hidden="true">
                        <i className={`bi ${statusVisual.icon}`} />
                      </div>
                      <div>
                        <p className={statusVisual.titleClass}>
                          {order.orderStatus}
                        </p>
                        <p className="ItemStatus-subtitle">
                          On {formatOrderDate(order.orderDate)}
                        </p>
                      </div>
                    </div>

                    <div className="ItemStatus-orderMeta">
                      <div className="ItemStatus-orderId">
                        Order #{order.orderId}
                      </div>
                      <div>{formatRupees(order.totalAmount)}</div>
                    </div>
                  </div>

                  <div className="ProductList-stack">
                    {order.items.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className="ProductList-itemInfo ProductList-itemInfoBtn"
                        onClick={() => handleToggleOrderDetails(order.id)}
                        aria-expanded={isExpanded}
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="ProductList-thumbnail"
                        />
                        <div className="ProductList-details">
                          <div className="ProductList-bold">{item.brand}</div>
                          <div className="ProductList-productName">
                            {item.name}
                          </div>
                          <div className="ProductList-size">
                            {item.selectedSize
                              ? `Size: ${item.selectedSize} · `
                              : ""}
                            Qty: {item.quantity} · {formatRupees(item.subtotal)}
                          </div>
                        </div>
                        <i
                          className={`bi ${
                            isExpanded ? "bi-chevron-up" : "bi-chevron-down"
                          } ProductList-arrowIcon`}
                          aria-hidden="true"
                        />
                      </button>
                    ))}
                  </div>

                  {isExpanded ? (
                    <div className="orders-detailsDrawer">
                      <div className="orders-detailsSection">
                        <h2 className="orders-detailsHeading">
                          <i className="bi bi-truck" aria-hidden="true" />
                          <span>Order Tracking</span>
                        </h2>

                        <ul className="orders-timeline">
                          {hasTrackingEvents
                            ? order.trackingEvents!.map((evt) => {
                                const stateClass =
                                  evt.status === "Cancelled" && evt.isCompleted
                                    ? " is-cancelled"
                                    : (evt.status === "Returned" ||
                                          evt.status === "Return Requested") &&
                                        evt.isCompleted
                                      ? " is-return"
                                      : evt.isCompleted
                                        ? " is-done"
                                        : "";
                                return (
                                <li
                                  key={evt.id}
                                  className={`orders-timelineItem${stateClass}`}
                                >
                                  <span
                                    className="orders-timelineDot"
                                    aria-hidden="true"
                                  >
                                    <i
                                      className={`bi ${getTimelineIcon(
                                        evt.status,
                                        evt.title,
                                      )}`}
                                    />
                                  </span>
                                  <div className="orders-timelineTitle">
                                    {evt.title || evt.status}
                                  </div>
                                  <div className="orders-timelineMeta">
                                    {evt.description}
                                    {evt.location ? ` · ${evt.location}` : ""}
                                    {evt.timestamp
                                      ? ` · ${formatOrderDate(evt.timestamp)}`
                                      : ""}
                                  </div>
                                </li>
                                );
                              })
                            : order.trackingSteps.map((step) => {
                                const stateClass =
                                  step.label === "Cancelled" && step.isCompleted
                                    ? " is-cancelled"
                                    : (step.label === "Returned" ||
                                          step.label === "Return Requested") &&
                                        step.isCompleted
                                      ? " is-return"
                                      : step.isCompleted
                                        ? " is-done"
                                        : "";
                                return (
                                <li
                                  key={step.label}
                                  className={`orders-timelineItem${stateClass}`}
                                >
                                  <span
                                    className="orders-timelineDot"
                                    aria-hidden="true"
                                  >
                                    <i
                                      className={`bi ${getTimelineIcon(step.label)}`}
                                    />
                                  </span>
                                  <div className="orders-timelineTitle">
                                    {step.label}
                                  </div>
                                  {step.subSteps && step.subSteps.length > 0 ? (
                                    <div className="orders-timelineMeta">
                                      {step.subSteps[0].title} ·{" "}
                                      {step.subSteps[0].location} ·{" "}
                                      {formatOrderDate(
                                        step.subSteps[0].timestamp,
                                      )}
                                    </div>
                                  ) : null}
                                </li>
                                );
                              })}
                        </ul>
                      </div>

                      <div className="orders-detailsSection">
                        <div className="orders-infoBlock">
                          <h2 className="orders-detailsHeading">
                            <i className="bi bi-geo-alt" aria-hidden="true" />
                            <span>Delivery Address</span>
                          </h2>
                          <p className="orders-addressText">
                            <strong>{order.deliveryAddress.fullName}</strong>
                            <br />
                            {order.deliveryAddress.addressLine},{" "}
                            {order.deliveryAddress.city},{" "}
                            {order.deliveryAddress.state} -{" "}
                            {order.deliveryAddress.pincode}
                            <br />
                            Mobile: {order.deliveryAddress.mobile}
                          </p>
                        </div>

                        <div className="orders-infoBlock">
                          <h2 className="orders-detailsHeading">
                            <i
                              className="bi bi-credit-card"
                              aria-hidden="true"
                            />
                            <span>Payment Summary</span>
                          </h2>
                          <table className="orders-paymentTable">
                            <tbody>
                              <tr>
                                <td>Payment Method</td>
                                <td>{order.paymentMethod}</td>
                              </tr>
                              {order.subtotalAmount !== undefined ? (
                                <tr>
                                  <td>Subtotal</td>
                                  <td>{formatRupees(order.subtotalAmount)}</td>
                                </tr>
                              ) : null}
                              {order.discountAmount !== undefined &&
                              order.discountAmount > 0 ? (
                                <tr className="is-discount">
                                  <td>Discount</td>
                                  <td>
                                    - {formatRupees(order.discountAmount)}
                                  </td>
                                </tr>
                              ) : null}
                              {order.couponCode ? (
                                <tr>
                                  <td>Coupon</td>
                                  <td>{order.couponCode}</td>
                                </tr>
                              ) : null}
                              {order.rewardRedemption?.rewardsApplied ? (
                                <tr className="is-discount">
                                  <td>Reward Discount</td>
                                  <td>
                                    -{" "}
                                    {formatRupees(
                                      order.rewardRedemption
                                        .rewardDiscountAmount,
                                    )}
                                  </td>
                                </tr>
                              ) : null}
                              {order.walletRedemption?.walletApplied ? (
                                <tr className="is-discount">
                                  <td>Wallet Used</td>
                                  <td>
                                    -{" "}
                                    {formatRupees(
                                      order.walletRedemption.walletAmountUsed,
                                    )}
                                  </td>
                                </tr>
                              ) : null}
                              <tr className="is-total">
                                <td>Total Amount</td>
                                <td>{formatRupees(order.totalAmount)}</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  ) : null}

                  {order.orderStatus === "Returned" ||
                  order.orderStatus === "Return Requested" ? (
                    <div className="ActionMessage-row">
                      <i className="bi bi-arrow-repeat" aria-hidden="true" />
                      <span>
                        {order.returnReason
                          ? `Return reason: ${order.returnReason}`
                          : "Return request is being processed."}
                      </span>
                    </div>
                  ) : null}

                  {order.orderStatus === "Cancelled" &&
                  order.cancellationReason ? (
                    <div className="ActionMessage-row">
                      <i className="bi bi-x-circle" aria-hidden="true" />
                      <span>Cancelled: {order.cancellationReason}</span>
                    </div>
                  ) : null}

                  <div className="orders-cardActions">
                    <span className="orders-paymentMeta">
                      Paid via {order.paymentMethod}
                    </span>

                    <div className="orders-cardButtons">
                      <button
                        type="button"
                        className="acct-btn acct-btn-outline acct-btn-sm"
                        onClick={() => handleToggleOrderDetails(order.id)}
                      >
                        <i
                          className={`bi ${
                            isExpanded ? "bi-chevron-up" : "bi-truck"
                          }`}
                          aria-hidden="true"
                        />
                        <span>{isExpanded ? "Hide Details" : "Track Order"}</span>
                      </button>

                      <Link
                        to={`/invoice/${order.orderId}`}
                        className="acct-btn acct-btn-outline acct-btn-sm"
                      >
                        <i className="bi bi-receipt" aria-hidden="true" />
                        <span>Invoice</span>
                      </Link>

                      <button
                        type="button"
                        className="acct-btn acct-btn-outline acct-btn-sm"
                        disabled={isBusy}
                        onClick={() => void handleReorder(order)}
                      >
                        <i
                          className="bi bi-arrow-clockwise"
                          aria-hidden="true"
                        />
                        <span>
                          {reorderingOrderId === order.id
                            ? "Adding..."
                            : "Reorder"}
                        </span>
                      </button>

                      {canCancelOrder(order.orderStatus) ? (
                        <button
                          type="button"
                          className="acct-btn acct-btn-outline-accent acct-btn-sm"
                          disabled={isBusy}
                          onClick={() =>
                            setActionDraft({
                              orderId: order.id,
                              mode: "CANCEL",
                              reason: "",
                            })
                          }
                        >
                          Cancel Order
                        </button>
                      ) : null}

                      {canReturnOrder(order.orderStatus) ? (
                        <button
                          type="button"
                          className="acct-btn acct-btn-outline acct-btn-sm"
                          disabled={isBusy}
                          onClick={() =>
                            setActionDraft({
                              orderId: order.id,
                              mode: "RETURN",
                              reason: "",
                            })
                          }
                        >
                          Request Return
                        </button>
                      ) : null}
                    </div>
                  </div>

                  {isActionOpen && actionDraft ? (
                    <div className="orders-inlineReasonBox">
                      <label
                        htmlFor={`order-reason-${order.id}`}
                        className="acct-label"
                      >
                        {actionDraft.mode === "CANCEL"
                          ? "Reason for cancellation"
                          : "Reason for return"}
                      </label>
                      <input
                        id={`order-reason-${order.id}`}
                        type="text"
                        className="acct-input acct-input-sm"
                        placeholder={
                          actionDraft.mode === "CANCEL"
                            ? "e.g. Ordered by mistake"
                            : "e.g. Size doesn't fit"
                        }
                        value={actionDraft.reason}
                        onChange={(event) =>
                          setActionDraft({
                            ...actionDraft,
                            reason: event.target.value,
                          })
                        }
                      />
                      <div className="acct-actions-row">
                        <button
                          type="button"
                          className="acct-btn acct-btn-outline acct-btn-sm"
                          onClick={() => setActionDraft(null)}
                        >
                          Close
                        </button>
                        <button
                          type="button"
                          className="acct-btn acct-btn-danger acct-btn-sm"
                          disabled={updatingOrderId === order.id}
                          onClick={() => void handleSubmitOrderAction(order)}
                        >
                          {updatingOrderId === order.id
                            ? "Submitting..."
                            : actionDraft.mode === "CANCEL"
                              ? "Confirm Cancel"
                              : "Submit Return"}
                        </button>
                      </div>
                    </div>
                  ) : null}
                </article>
              );
            })}

            {totalPages > 1 ? (
              <nav
                className="orders-pagination"
                aria-label="Orders pagination"
              >
                <span className="orders-paginationInfo">
                  Showing {rangeStart}–{rangeEnd} of {filteredOrders.length}{" "}
                  orders
                </span>

                <div className="orders-paginationControls">
                  <button
                    type="button"
                    className="orders-pageBtn"
                    disabled={safePage <= 1}
                    onClick={() => setCurrentPage(safePage - 1)}
                  >
                    <i className="bi bi-chevron-left" aria-hidden="true" />
                    <span>Prev</span>
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (pageNumber) => (
                      <button
                        key={pageNumber}
                        type="button"
                        className={`orders-pageBtn${
                          pageNumber === safePage ? " is-active" : ""
                        }`}
                        aria-current={
                          pageNumber === safePage ? "page" : undefined
                        }
                        onClick={() => setCurrentPage(pageNumber)}
                      >
                        {pageNumber}
                      </button>
                    ),
                  )}

                  <button
                    type="button"
                    className="orders-pageBtn"
                    disabled={safePage >= totalPages}
                    onClick={() => setCurrentPage(safePage + 1)}
                  >
                    <span>Next</span>
                    <i className="bi bi-chevron-right" aria-hidden="true" />
                  </button>
                </div>
              </nav>
            ) : null}
          </div>
        ) : null}
      </div>
    </AccountLayout>
  );
};

export default OrderHistoryPage;