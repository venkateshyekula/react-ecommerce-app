import { useEffect, useState } from "react";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import { orderService } from "../../services/orderService";
import type { Order, OrderStatus } from "../../types/order";
import { formatCurrency } from "../../utils/currencyFormatter";
import "../../styles/adminPortal.css";

const editableStatuses: OrderStatus[] = [
  "Order Placed",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

const getOrderStatusPillClass = (status: string): string => {
  switch (status) {
    case "Delivered":
      return "is-success";
    case "Cancelled":
      return "is-danger";
    case "Return Requested":
    case "Returned":
      return "is-warning";
    case "Shipped":
    case "Out for Delivery":
      return "is-info";
    default:
      return "is-pink";
  }
};

const AdminOrdersPage = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [updatingOrderId, setUpdatingOrderId] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");

  const loadOrders = async (): Promise<void> => {
    try {
      setIsLoading(true);
      setErrorMessage("");

      const orderList = await orderService.getOrders();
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

  const handleStatusChange = async (
    order: Order,
    status: OrderStatus
  ): Promise<void> => {
    if (status === order.orderStatus) {
      return;
    }

    try {
      setUpdatingOrderId(order.orderId);

      const updatedOrder = await orderService.updateOrderStatus(
        order.id,
        status
      );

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

  if (isLoading) {
    return <Loader message="Loading order management..." />;
  }

  return (
    <div className="myn-seller-wrap">
      <header className="myn-seller-header">
        <div>
          <h1 className="myn-seller-title">Order Management</h1>
          <p className="myn-seller-subtitle">
            View orders and update order fulfillment status across all sellers.
          </p>
        </div>

        <button
          type="button"
          className="myn-seller-btn-outline"
          onClick={() => void loadOrders()}
        >
          <i className="bi bi-arrow-repeat" aria-hidden="true" />
          Refresh
        </button>
      </header>

      {errorMessage ? (
        <div className="myn-seller-alert" role="alert">
          {errorMessage}
        </div>
      ) : null}

      <section className="myn-seller-panel">
        <div className="myn-seller-table-wrap">
          <table className="myn-seller-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Status</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Update Status</th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => {
                const isLocked =
                  updatingOrderId === order.orderId ||
                  order.orderStatus === "Cancelled" ||
                  order.orderStatus === "Return Requested" ||
                  order.orderStatus === "Returned";

                const uniqueStatuses = Array.from(
                  new Set<OrderStatus>([order.orderStatus, ...editableStatuses])
                );

                return (
                  <tr key={order.id}>
                    <td>
                      <p className="myn-seller-cell-title">{order.orderId}</p>
                      <p className="myn-seller-cell-meta">
                        {new Intl.DateTimeFormat("en-IN", {
                          dateStyle: "medium",
                        }).format(new Date(order.orderDate))}
                      </p>
                    </td>

                    <td>
                      <p className="myn-seller-cell-title">
                        {order.deliveryAddress.fullName}
                      </p>
                      <p className="myn-seller-cell-meta">
                        {order.deliveryAddress.mobile}
                      </p>
                    </td>

                    <td>
                      <span
                        className={`myn-seller-pill ${getOrderStatusPillClass(
                          order.orderStatus
                        )}`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>

                    <td>
                      <strong>{formatCurrency(order.totalAmount)}</strong>
                    </td>

                    <td>{order.paymentMethod}</td>

                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 165 }}>
                        <ResponsiveDropdown
                          value={order.orderStatus}
                          disabled={isLocked}
                          options={uniqueStatuses.map((status) => ({
                            value: status,
                            label: status,
                          }))}
                          onChange={(nextStatus) =>
                            void handleStatusChange(
                              order,
                              nextStatus as OrderStatus
                            )
                          }
                          ariaLabel={`Update status for ${order.orderId}`}
                        />

                        {updatingOrderId === order.orderId ? (
                          <span className="spinner-border spinner-border-sm text-danger" />
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {orders.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <p className="myn-seller-empty">No orders found.</p>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default AdminOrdersPage;