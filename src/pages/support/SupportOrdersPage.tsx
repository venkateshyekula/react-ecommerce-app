import { useEffect, useMemo, useState } from "react";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import { supportService } from "../../services/supportService";
import type { Order, OrderStatus } from "../../types/order";
import { formatCurrency } from "../../utils/currencyFormatter";
import { canReturnOrder } from "../../utils/orderUtils";

const supportEditableStatuses: OrderStatus[] = [
  "Order Placed",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Returned",
];

const getOrderPillClass = (status: string): string => {
  const normalized = status.toUpperCase();
  if (normalized.includes("DELIVERED") || normalized.includes("COMPLETED")) {
    return "myn-sup-pill myn-sup-pill--teal";
  }
  if (
    normalized.includes("CANCEL") ||
    normalized.includes("FAILED") ||
    normalized.includes("REJECT")
  ) {
    return "myn-sup-pill myn-sup-pill--pink";
  }
  if (
    normalized.includes("RETURN") ||
    normalized.includes("PENDING") ||
    normalized.includes("PROCESS")
  ) {
    return "myn-sup-pill myn-sup-pill--amber";
  }
  return "myn-sup-pill";
};

const statusFilterOptions = [
  { value: "", label: "All Statuses" },
  ...supportEditableStatuses.map((status) => ({
    value: status,
    label: status,
  })),
  { value: "Cancelled", label: "Cancelled" },
  { value: "Return Requested", label: "Return Requested" },
];

const editableStatusOptions = supportEditableStatuses.map((status) => ({
  value: status,
  label: status,
}));

const SupportOrdersPage = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [searchText, setSearchText] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "">("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [updatingOrderId, setUpdatingOrderId] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");

  const loadOrders = async (): Promise<void> => {
    try {
      setIsLoading(true);
      setErrorMessage("");

      const orderList = await supportService.getOrders();

      const sortedOrders = [...orderList].sort(
        (firstOrder, secondOrder) =>
          new Date(secondOrder.orderDate).getTime() -
          new Date(firstOrder.orderDate).getTime()
      );

      setOrders(sortedOrders);
    } catch {
      setErrorMessage(
        "Unable to load orders. Please make sure JSON Server is running."
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    const query = searchText.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesSearch =
        !query ||
        order.orderId.toLowerCase().includes(query) ||
        order.deliveryAddress.fullName.toLowerCase().includes(query) ||
        order.deliveryAddress.mobile.includes(query);

      const matchesStatus = !statusFilter || order.orderStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, searchText, statusFilter]);

  const handleStatusChange = async (
    order: Order,
    status: OrderStatus
  ): Promise<void> => {
    try {
      setUpdatingOrderId(order.orderId);

      const updatedOrder =
        status === "Returned"
          ? await supportService.approveReturn(order)
          : await supportService.updateOrderStatus(order, status);

      setOrders((previousOrders) =>
        previousOrders.map((existingOrder) =>
          existingOrder.id === updatedOrder.id ? updatedOrder : existingOrder
        )
      );
    } catch {
      setErrorMessage("Unable to update order status.");
    } finally {
      setUpdatingOrderId("");
    }
  };

  const handleApproveReturn = async (order: Order): Promise<void> => {
    const shouldApprove = window.confirm(
      "Approve return and mark this order as Returned?"
    );

    if (!shouldApprove) {
      return;
    }

    await handleStatusChange(order, "Returned");
  };

  if (isLoading) {
    return <Loader message="Loading support orders..." />;
  }

  return (
    <div>
      <div className="myn-sup-page-header">
        <div>
          <h1 className="myn-sup-page-title">Orders Help</h1>
          <p className="myn-sup-page-subtitle">
            Assist customers with order tracking, returns, and cancellations.
          </p>
        </div>

        <button
          type="button"
          className="myn-sup-btn"
          onClick={() => void loadOrders()}
        >
          <i className="bi bi-arrow-repeat" aria-hidden="true" />
          Refresh
        </button>
      </div>

      {errorMessage ? (
        <div
          className="myn-sup-notice myn-sup-notice--danger myn-sup-mb-3"
          role="alert"
        >
          <i className="bi bi-exclamation-circle" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      ) : null}

      <div className="myn-sup-toolbar">
        <div className="myn-sup-filter-grid">
          <div className="myn-sup-field">
            <label htmlFor="sup-orders-search" className="myn-sup-label">
              Search Orders
            </label>
            <input
              id="sup-orders-search"
              className="myn-sup-input"
              placeholder="Search by order ID, customer name, or mobile..."
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
            />
          </div>

          <div className="myn-sup-field">
            <label className="myn-sup-label">Status</label>
            <ResponsiveDropdown
              options={statusFilterOptions}
              value={statusFilter}
              onChange={(val) => setStatusFilter(val as OrderStatus | "")}
              placeholder="All Statuses"
            />
          </div>
        </div>
      </div>

      <div className="myn-sup-panel">
        <div className="myn-sup-panel-head">
          <h2 className="myn-sup-panel-title">Orders</h2>
          <span className="myn-sup-pill">{filteredOrders.length} total</span>
        </div>

        <div className="myn-sup-table-wrap">
          <table className="myn-sup-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Status</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Support Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.map((order) => {
                const isStatusLocked =
                  updatingOrderId === order.orderId ||
                  order.orderStatus === "Cancelled" ||
                  order.orderStatus === "Returned";

                return (
                  <tr key={order.id}>
                    <td>
                      <p className="myn-sup-meta-primary">{order.orderId}</p>
                      <p className="myn-sup-meta-secondary">
                        {new Intl.DateTimeFormat("en-IN", {
                          dateStyle: "medium",
                        }).format(new Date(order.orderDate))}
                      </p>
                    </td>

                    <td>
                      <p className="myn-sup-meta-primary">
                        {order.deliveryAddress.fullName}
                      </p>
                      <p className="myn-sup-meta-secondary">
                        {order.deliveryAddress.mobile}
                      </p>
                    </td>

                    <td>
                      <span className={getOrderPillClass(order.orderStatus)}>
                        {order.orderStatus}
                      </span>
                    </td>

                    <td className="myn-sup-table-strong">
                      {formatCurrency(order.totalAmount)}
                    </td>

                    <td>{order.paymentMethod}</td>

                    <td>
                      <div className="myn-sup-action-stack">
                        {!isStatusLocked ? (
                          <ResponsiveDropdown
                            options={editableStatusOptions}
                            value={order.orderStatus}
                            onChange={(val) =>
                              void handleStatusChange(order, val as OrderStatus)
                            }
                            placeholder={order.orderStatus}
                          />
                        ) : (
                          <span className="myn-sup-meta-secondary">
                            Status locked ({order.orderStatus})
                          </span>
                        )}

                        {order.orderStatus === "Return Requested" ||
                        canReturnOrder(order.orderStatus) ? (
                          <button
                            type="button"
                            className="myn-sup-btn myn-sup-btn--amber myn-sup-btn--sm"
                            disabled={updatingOrderId === order.orderId}
                            onClick={() => void handleApproveReturn(order)}
                          >
                            Approve Return
                          </button>
                        ) : null}

                        {updatingOrderId === order.orderId ? (
                          <span
                            className="myn-sup-spinner"
                            role="status"
                            aria-label="Updating order status"
                          />
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="myn-sup-table-empty">
                    No orders found.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SupportOrdersPage;