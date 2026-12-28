import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AccountLayout from "../components/layout/AccountLayout";
import EmptyState from "../components/common/EmptyState";
import Loader from "../components/common/Loader";
import { useAuth } from "../context/useAuth";
import { useCart } from "../context/useCart";
import { useCustomToast } from "../context/useCustomToast";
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

const canCancelOrder = (status: OrderStatus): boolean =>
  status === "Order Placed" || status === "Packed";

const canReturnOrder = (status: OrderStatus): boolean => status === "Delivered";

const OrderHistoryPage = () => {
  const { currentUser } = useAuth();
  const { addToCart } = useCart();
  const { showToast } = useCustomToast();
  const navigate = useNavigate();

  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [reorderingOrderId, setReorderingOrderId] = useState<string>("");
  const [updatingOrderId, setUpdatingOrderId] = useState<string>("");
  const [activeFilter, setActiveFilter] = useState<OrderFilter>("ALL");
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("ANYTIME");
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

  const [isTimeDropdownOpen, setIsTimeDropdownOpen] = useState<boolean>(false);
  const timeDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (event: MouseEvent): void => {
      if (
        timeDropdownRef.current &&
        !timeDropdownRef.current.contains(event.target as Node)
      ) {
        setIsTimeDropdownOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent): void => {
      if (event.key === "Escape") setIsTimeDropdownOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const getStatusPillClass = (status: OrderStatus): string => {
    if (status === "Delivered") return "oh-pill oh-pill--success";
    if (status === "Cancelled") return "oh-pill oh-pill--danger";
    if (status === "Returned" || status === "Return Requested") {
      return "oh-pill oh-pill--return";
    }
    if (status === "Shipped" || status === "Out for Delivery") {
      return "oh-pill oh-pill--info";
    }
    return "oh-pill oh-pill--warning";
  };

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
      <div className="oh-page">
        <header className="oh-header">
          <h1 className="oh-title">Order History</h1>
          <p className="oh-subtitle">
            View and track all your orders in one place.
          </p>
        </header>

        <section className="oh-stats" aria-label="Order summary">
          <div className="oh-stat">
            <span className="oh-stat__icon oh-stat__icon--total" aria-hidden="true">
              <i className="bi bi-box-seam" />
            </span>
            <div className="oh-stat__body">
              <span className="oh-stat__label">Total Orders</span>
              <strong className="oh-stat__value">{orderSummary.total}</strong>
            </div>
          </div>

          <div className="oh-stat">
            <span className="oh-stat__icon oh-stat__icon--active" aria-hidden="true">
              <i className="bi bi-arrow-repeat" />
            </span>
            <div className="oh-stat__body">
              <span className="oh-stat__label">Active</span>
              <strong className="oh-stat__value">{orderSummary.active}</strong>
            </div>
          </div>

          <div className="oh-stat">
            <span className="oh-stat__icon oh-stat__icon--delivered" aria-hidden="true">
              <i className="bi bi-check-lg" />
            </span>
            <div className="oh-stat__body">
              <span className="oh-stat__label">Delivered</span>
              <strong className="oh-stat__value">{orderSummary.delivered}</strong>
            </div>
          </div>

          <div className="oh-stat">
            <span className="oh-stat__icon oh-stat__icon--returns" aria-hidden="true">
              <i className="bi bi-arrow-return-left" />
            </span>
            <div className="oh-stat__body">
              <span className="oh-stat__label">Returns</span>
              <strong className="oh-stat__value">{orderSummary.returns}</strong>
            </div>
          </div>
        </section>

        <div className="oh-pills" role="tablist" aria-label="Filter orders by status">
          {STATUS_FILTERS.map((filter) => {
            const isActive = activeFilter === filter.value;
            return (
              <button
                key={filter.value}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`oh-filterPill${isActive ? " is-active" : ""}`}
                onClick={() => setActiveFilter(filter.value)}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        <div className="oh-toolbar">
          <div className="oh-searchBox">
            <i className="bi bi-search oh-searchIcon" aria-hidden="true" />
            <input
              id="orders-search"
              className="oh-searchInput"
              type="search"
              autoComplete="off"
              placeholder="Search orders"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
            />
          </div>

          <div className="oh-dropdown" ref={timeDropdownRef}>
            <button
              type="button"
              className={`oh-dropdown__trigger${isTimeDropdownOpen ? " is-open" : ""}`}
              onClick={() => setIsTimeDropdownOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={isTimeDropdownOpen}
            >
              <span className="oh-dropdown__left">
                <i className="bi bi-calendar3" aria-hidden="true" />
                <span>{activeTimeLabel}</span>
              </span>
              <i
                className={`bi bi-chevron-down oh-dropdown__chevron${
                  isTimeDropdownOpen ? " is-open" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            {isTimeDropdownOpen ? (
              <ul className="oh-dropdown__menu" role="listbox" aria-label="Filter orders by time">
                {TIME_FILTERS.map((filter) => {
                  const isSelected = timeFilter === filter.value;
                  return (
                    <li key={filter.value} role="none">
                      <button
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        className={`oh-dropdown__option${isSelected ? " is-selected" : ""}`}
                        onClick={() => {
                          setTimeFilter(filter.value);
                          setIsTimeDropdownOpen(false);
                        }}
                      >
                        <span>{filter.label}</span>
                        {isSelected ? (
                          <i className="bi bi-check2" aria-hidden="true" />
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>
        </div>

        {isLoading ? <Loader message="Loading your orders..." /> : null}

        {!isLoading && errorMessage ? (
          <div className="orders-errorBox" role="alert">
            <i className="bi bi-exclamation-octagon-fill" aria-hidden="true" />
            <p>{errorMessage}</p>
            <button
              type="button"
              className="oh-btn oh-btn--primary"
              onClick={() => void loadOrders()}
            >
              Retry Connection
            </button>
          </div>
        ) : null}

        {!isLoading && !errorMessage && filteredOrders.length === 0 ? (
          <div className="oh-emptyCard">
            <EmptyState
              title="No Orders Found"
              message={
                searchText
                  ? `We couldn't find any orders matching "${searchText}". Try modifying your keywords.`
                  : "You haven't placed any orders matching the selected filters yet."
              }
              iconClassName="bi bi-receipt"
              action={
                <Link to="/products" className="oh-btn oh-btn--primary">
                  Browse Products
                </Link>
              }
            />
          </div>
        ) : null}

        {!isLoading && !errorMessage && filteredOrders.length > 0 ? (
          <div className="oh-listBackdrop">
            {paginatedOrders.map((order) => {
              const isActionOpen = actionDraft?.orderId === order.id;
              const isExpanded = expandedOrderId === order.id;
              const isBusy =
                updatingOrderId === order.id || reorderingOrderId === order.id;
              const hasTrackingEvents =
                order.trackingEvents && order.trackingEvents.length > 0;
              const primaryItem = order.items[0];
              const extraCount = order.items.length > 1 ? order.items.length - 1 : 0;

              return (
                <article key={order.id} className="oh-card">
                  <div className="oh-card__header">
                    <div className="oh-card__thumb">
                      {primaryItem?.image ? (
                        <img src={primaryItem.image} alt={primaryItem.name} />
                      ) : (
                        <i className="bi bi-box-seam" aria-hidden="true" />
                      )}
                    </div>

                    <div className="oh-card__info">
                      <h2 className="oh-card__title">
                        {primaryItem ? primaryItem.name : "Order"}
                        {extraCount > 0 ? (
                          <span className="oh-card__extra"> +{extraCount} more</span>
                        ) : null}
                      </h2>
                      <p className="oh-card__meta">Order #{order.orderId}</p>
                      <p className="oh-card__meta">
                        Placed on {formatOrderDate(order.orderDate)}
                      </p>
                      <div className="oh-card__price">
                        {formatRupees(order.totalAmount)}
                      </div>
                    </div>

                    <div className="oh-card__right">
                      <span className={getStatusPillClass(order.orderStatus)}>
                        {order.orderStatus}
                      </span>
                      <button
                        type="button"
                        className="oh-card__chevronBtn"
                        onClick={() => handleToggleOrderDetails(order.id)}
                        aria-expanded={isExpanded}
                        aria-label={
                          isExpanded ? "Hide order details" : "Show order details"
                        }
                      >
                        <i
                          className={`bi ${
                            isExpanded ? "bi-chevron-up" : "bi-chevron-down"
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </div>

                  {isExpanded ? (
                    <div className="oh-drawer">
                      <div className="oh-drawer__timelineCard">
                        <h3 className="oh-drawer__heading">
                          <i className="bi bi-truck" aria-hidden="true" />
                          <span>Order Tracking</span>
                        </h3>

                        <ul className="oh-vtimeline">
                          {hasTrackingEvents
                            ? order.trackingEvents!.map((evt, idx) => {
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
                                    className={`oh-vtimeline__item${stateClass}${
                                      idx === order.trackingEvents!.length - 1
                                        ? " is-last"
                                        : ""
                                    }`}
                                  >
                                    <span
                                      className="oh-vtimeline__dot"
                                      aria-hidden="true"
                                    >
                                      <i
                                        className={`bi ${getTimelineIcon(
                                          evt.status,
                                          evt.title,
                                        )}`}
                                      />
                                    </span>
                                    <div className="oh-vtimeline__body">
                                      <div className="oh-vtimeline__title">
                                        {evt.title || evt.status}
                                      </div>
                                      <div className="oh-vtimeline__meta">
                                        {[
                                          evt.description,
                                          evt.location,
                                          evt.timestamp
                                            ? formatOrderDate(evt.timestamp)
                                            : "",
                                        ]
                                          .filter(Boolean)
                                          .join(" · ")}
                                      </div>
                                    </div>
                                  </li>
                                );
                              })
                            : order.trackingSteps.map((step, idx) => {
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
                                    className={`oh-vtimeline__item${stateClass}${
                                      idx === order.trackingSteps.length - 1
                                        ? " is-last"
                                        : ""
                                    }`}
                                  >
                                    <span
                                      className="oh-vtimeline__dot"
                                      aria-hidden="true"
                                    >
                                      <i
                                        className={`bi ${getTimelineIcon(step.label)}`}
                                      />
                                    </span>
                                    <div className="oh-vtimeline__body">
                                      <div className="oh-vtimeline__title">
                                        {step.label}
                                      </div>
                                      {step.subSteps && step.subSteps.length > 0 ? (
                                        <div className="oh-vtimeline__meta">
                                          {[
                                            step.subSteps[0].title,
                                            step.subSteps[0].location,
                                            formatOrderDate(
                                              step.subSteps[0].timestamp,
                                            ),
                                          ]
                                            .filter(Boolean)
                                            .join(" · ")}
                                        </div>
                                      ) : null}
                                    </div>
                                  </li>
                                );
                              })}
                        </ul>
                      </div>

                      <div className="oh-drawer__infoCol">
                        <div className="oh-infoBox">
                          <div className="oh-infoBox__item">
                            <span
                              className="oh-infoBox__icon oh-infoBox__icon--tracking"
                              aria-hidden="true"
                            >
                              <i className="bi bi-truck" />
                            </span>
                            <div className="oh-infoBox__text">
                              <div className="oh-infoBox__title">
                                Tracking Details
                              </div>
                              <p className="oh-infoBox__line">
                                Order ID: <strong>{order.orderId}</strong>
                              </p>
                              <p className="oh-infoBox__line">
                                Payment: <strong>{order.paymentMethod}</strong>
                              </p>
                            </div>
                          </div>

                          <div className="oh-infoBox__divider" aria-hidden="true" />

                          <div className="oh-infoBox__item">
                            <span
                              className="oh-infoBox__icon oh-infoBox__icon--address"
                              aria-hidden="true"
                            >
                              <i className="bi bi-geo-alt" />
                            </span>
                            <div className="oh-infoBox__text">
                              <div className="oh-infoBox__title">
                                Delivery Address
                              </div>
                              <p className="oh-infoBox__line">
                                <strong>{order.deliveryAddress.fullName}</strong>
                              </p>
                              <p className="oh-infoBox__line">
                                {order.deliveryAddress.addressLine},{" "}
                                {order.deliveryAddress.city},{" "}
                                {order.deliveryAddress.state} –{" "}
                                {order.deliveryAddress.pincode}
                              </p>
                              <p className="oh-infoBox__line">
                                Mobile: {order.deliveryAddress.mobile}
                              </p>
                            </div>
                          </div>
                        </div>

                        {order.items.length > 1 ? (
                          <div className="oh-itemsSummary">
                            <h3 className="oh-drawer__heading">
                              <i className="bi bi-bag" aria-hidden="true" />
                              <span>Items in this order ({order.items.length})</span>
                            </h3>
                            <div className="oh-itemsList">
                              {order.items.map((item) => (
                                <div key={item.id} className="oh-itemRow">
                                  <img
                                    src={item.image}
                                    alt={item.name}
                                    className="oh-itemRow__thumb"
                                  />
                                  <div className="oh-itemRow__body">
                                    <strong>{item.brand}</strong> {item.name}
                                    <div className="oh-itemRow__meta">
                                      {item.selectedSize
                                        ? `Size: ${item.selectedSize} · `
                                        : ""}
                                      Qty: {item.quantity} ·{" "}
                                      {formatRupees(item.subtotal)}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : null}

                        <div className="oh-paymentCard">
                          <h3 className="oh-drawer__heading">
                            <i className="bi bi-credit-card" aria-hidden="true" />
                            <span>Payment Summary</span>
                          </h3>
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
                    <div className="oh-noteRow">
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
                    <div className="oh-noteRow oh-noteRow--danger">
                      <i className="bi bi-x-circle" aria-hidden="true" />
                      <span>Cancelled: {order.cancellationReason}</span>
                    </div>
                  ) : null}

                  <div className="oh-card__actions">
                    <button
                      type="button"
                      className="oh-btn oh-btn--primary"
                      onClick={() => handleToggleOrderDetails(order.id)}
                    >
                      {isExpanded ? "Hide Details" : "View Details"}
                    </button>

                    <button
                      type="button"
                      className="oh-btn oh-btn--outline"
                      disabled={isBusy}
                      onClick={() => void handleReorder(order)}
                    >
                      {reorderingOrderId === order.id ? "Adding..." : "Buy Again"}
                    </button>

                    {canReturnOrder(order.orderStatus) ? (
                      <Link
                        to={`/returns/request/${order.orderId}`}
                        className="oh-btn oh-btn--outline"
                      >
                        Return Order
                      </Link>
                    ) : canCancelOrder(order.orderStatus) ? (
                      <button
                        type="button"
                        className="oh-btn oh-btn--outline"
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

                    <Link
                      to={`/invoice/${order.orderId}`}
                      className="oh-invoiceLink"
                    >
                      <i className="bi bi-receipt" aria-hidden="true" />
                      <span>Invoice</span>
                    </Link>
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
                          className="oh-btn oh-btn--ghost"
                          onClick={() => setActionDraft(null)}
                        >
                          Close
                        </button>
                        <button
                          type="button"
                          className="oh-btn oh-btn--primary"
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