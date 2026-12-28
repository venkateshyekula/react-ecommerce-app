import { useEffect, useMemo, useState } from "react";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import AdminTablePagination from "../../components/admin/AdminTablePagination";
import { useAdminTablePagination } from "../../hooks/useAdminTablePagination";
import { orderService } from "../../services/orderService";
import type { FulfillmentStatus, Order } from "../../types/order";
import { formatCurrency } from "../../utils/currencyFormatter";
import { formatDeliveryPromiseDate } from "../../utils/deliveryEstimate";
import "../../styles/adminPortal.css";

const fulfillmentStatuses: FulfillmentStatus[] = [
  "PENDING",
  "ALLOCATED",
  "PACKED",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "FAILED",
];

const statusLabels: Record<FulfillmentStatus, string> = {
  PENDING: "Pending",
  ALLOCATED: "Allocated",
  PACKED: "Packed",
  SHIPPED: "Shipped",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
  FAILED: "Failed",
};

const statusFilterOptions = [
  { value: "", label: "All Statuses" },
  ...fulfillmentStatuses.map((status) => ({
    value: status,
    label: statusLabels[status],
  })),
];

const rowStatusOptions = fulfillmentStatuses.map((status) => ({
  value: status,
  label: statusLabels[status],
}));

const getStatusPillClass = (status?: FulfillmentStatus): string => {
  switch (status) {
    case "DELIVERED":
      return "is-success";
    case "FAILED":
      return "is-danger";
    case "SHIPPED":
    case "OUT_FOR_DELIVERY":
      return "is-pink";
    case "ALLOCATED":
    case "PACKED":
      return "is-warning";
    case "PENDING":
    default:
      return "is-info";
  }
};

const AdminOrderFulfillmentPage = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [searchText, setSearchText] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<FulfillmentStatus | "">("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [updatingOrderId, setUpdatingOrderId] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");

  const loadOrders = async (): Promise<void> => {
    try {
      setIsLoading(true);
      setErrorMessage("");

      const orderList = await orderService.getOrders();

      setOrders(
        orderList.sort(
          (firstOrder, secondOrder) =>
            new Date(secondOrder.orderDate).getTime() -
            new Date(firstOrder.orderDate).getTime()
        )
      );
    } catch {
      setErrorMessage(
        "Unable to load order fulfillment dashboard. Please make sure JSON Server is running."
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
      const fulfillmentStatus = order.fulfillmentStatus ?? "PENDING";
      const matchesStatus = !statusFilter || fulfillmentStatus === statusFilter;

      const searchableText = [
        order.orderId,
        order.userId,
        order.deliveryAddress?.fullName,
        order.deliveryAddress?.mobile,
        order.deliveryAddress?.pincode,
        order.deliveryPromise?.zoneName,
        order.deliveryPromise?.warehouseName,
        order.deliveryPromise?.sellerName,
        order.orderStatus,
        fulfillmentStatus,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return matchesStatus && (!query || searchableText.includes(query));
    });
  }, [orders, searchText, statusFilter]);

  const {
    currentPage,
    itemsPerPage,
    paginatedItems: paginatedOrders,
    setCurrentPage,
    setItemsPerPage,
  } = useAdminTablePagination({
    items: filteredOrders,
    defaultItemsPerPage: 10,
    resetDependencies: [searchText, statusFilter],
  });

  const pendingOrders = useMemo(
    () =>
      orders.filter(
        (order) => (order.fulfillmentStatus ?? "PENDING") === "PENDING"
      ).length,
    [orders]
  );

  const shippedOrders = useMemo(
    () =>
      orders.filter((order) =>
        ["SHIPPED", "OUT_FOR_DELIVERY"].includes(order.fulfillmentStatus ?? "")
      ).length,
    [orders]
  );

  const deliveredOrders = useMemo(
    () =>
      orders.filter((order) => order.fulfillmentStatus === "DELIVERED").length,
    [orders]
  );

  const updateFulfillmentStatus = async (
    order: Order,
    fulfillmentStatus: FulfillmentStatus
  ): Promise<void> => {
    try {
      setUpdatingOrderId(order.id);
      setErrorMessage("");
      setSuccessMessage("");

      const updatedOrder = await orderService.updateOrder(order.id, {
        fulfillmentStatus,
      });

      setOrders((previousOrders) =>
        previousOrders.map((existingOrder) =>
          existingOrder.id === updatedOrder.id ? updatedOrder : existingOrder
        )
      );

      setSuccessMessage(
        `Fulfillment status updated for order ${order.orderId}.`
      );
    } catch {
      setErrorMessage("Unable to update fulfillment status.");
    } finally {
      setUpdatingOrderId("");
    }
  };

  if (isLoading) {
    return <Loader message="Loading order fulfillment dashboard..." />;
  }

  return (
    <div className="myn-seller-wrap">
      <header className="myn-seller-header">
        <div>
          <h1 className="myn-seller-title">Order Fulfillment</h1>
          <p className="myn-seller-subtitle">
            Track delivery promises, warehouse allocation, and fulfillment
            progress.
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

      {successMessage ? (
        <div className="myn-admin-alert-success" role="status">
          {successMessage}
        </div>
      ) : null}

      <section className="myn-admin-kpi-grid">
        <div className="myn-admin-kpi-tile">
          <span className="myn-admin-kpi-tile-label">Total Orders</span>
          <strong className="myn-admin-kpi-tile-val">{orders.length}</strong>
        </div>

        <div className="myn-admin-kpi-tile">
          <span className="myn-admin-kpi-tile-label">Pending</span>
          <strong
            className="myn-admin-kpi-tile-val"
            style={{ color: "#b77900" }}
          >
            {pendingOrders}
          </strong>
        </div>

        <div className="myn-admin-kpi-tile">
          <span className="myn-admin-kpi-tile-label">In Transit</span>
          <strong
            className="myn-admin-kpi-tile-val"
            style={{ color: "#ff3f6c" }}
          >
            {shippedOrders}
          </strong>
        </div>

        <div className="myn-admin-kpi-tile">
          <span className="myn-admin-kpi-tile-label">Delivered</span>
          <strong
            className="myn-admin-kpi-tile-val"
            style={{ color: "#03a685" }}
          >
            {deliveredOrders}
          </strong>
        </div>
      </section>

      <section className="myn-seller-panel">
        <div className="myn-admin-panel-head">
          <h2 className="myn-admin-panel-title">Fulfillment Queue</h2>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <input
              className="myn-admin-input myn-admin-search"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              placeholder="Search order, pincode, zone..."
            />

            <div style={{ minWidth: 180 }}>
              <ResponsiveDropdown
                value={statusFilter}
                options={statusFilterOptions}
                onChange={(nextValue) =>
                  setStatusFilter(nextValue as FulfillmentStatus | "")
                }
                ariaLabel="Filter fulfillment status"
              />
            </div>
          </div>
        </div>

        <div className="myn-seller-table-wrap">
          <table className="myn-seller-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Delivery Promise</th>
                <th>Warehouse</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Update</th>
              </tr>
            </thead>

            <tbody>
              {paginatedOrders.map((order) => {
                const fulfillmentStatus = order.fulfillmentStatus ?? "PENDING";

                return (
                  <tr key={order.id}>
                    <td>
                      <p className="myn-seller-cell-title">{order.orderId}</p>
                      <p className="myn-seller-cell-meta">
                        {new Date(order.orderDate).toLocaleString("en-IN")}
                      </p>
                    </td>

                    <td>
                      <p className="myn-seller-cell-title">
                        {order.deliveryAddress.fullName}
                      </p>
                      <p className="myn-seller-cell-meta">
                        {order.deliveryAddress.mobile} &middot;{" "}
                        {order.deliveryAddress.pincode}
                      </p>
                    </td>

                    <td>
                      {order.deliveryPromise ? (
                        <>
                          <p className="myn-seller-cell-title">
                            {formatDeliveryPromiseDate(
                              order.deliveryPromise.estimatedDeliveryDate
                            )}
                          </p>
                          <p className="myn-seller-cell-meta">
                            {order.deliveryPromise.zoneName} &middot;{" "}
                            {order.deliveryPromise.finalDeliveryDays} days
                          </p>
                        </>
                      ) : (
                        <span className="myn-seller-cell-meta">
                          No promise snapshot
                        </span>
                      )}
                    </td>

                    <td>
                      {order.deliveryPromise?.warehouseName ? (
                        <>
                          <p className="myn-seller-cell-title">
                            {order.deliveryPromise.warehouseName}
                          </p>
                          <p className="myn-seller-cell-meta">
                            {order.deliveryPromise.sellerName ??
                              "ShopEase Seller"}
                          </p>
                        </>
                      ) : (
                        <span className="myn-seller-cell-meta">
                          Not assigned
                        </span>
                      )}
                    </td>

                    <td>
                      <p className="myn-seller-cell-title">
                        {formatCurrency(order.totalAmount)}
                      </p>
                      <p className="myn-seller-cell-meta">
                        {order.paymentMethod}
                      </p>
                    </td>

                    <td>
                      <span
                        className={`myn-seller-pill ${getStatusPillClass(
                          fulfillmentStatus
                        )}`}
                      >
                        {statusLabels[fulfillmentStatus]}
                      </span>
                    </td>

                    <td>
                      <div style={{ minWidth: 165 }}>
                        <ResponsiveDropdown
                          value={fulfillmentStatus}
                          disabled={updatingOrderId === order.id}
                          options={rowStatusOptions}
                          onChange={(nextValue) =>
                            void updateFulfillmentStatus(
                              order,
                              nextValue as FulfillmentStatus
                            )
                          }
                          ariaLabel={`Update fulfillment status for ${order.orderId}`}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <p className="myn-seller-empty">
                      No fulfillment orders found.
                    </p>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        <AdminTablePagination
          totalItems={filteredOrders.length}
          currentPage={currentPage}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={setItemsPerPage}
          itemLabel="orders"
        />
      </section>
    </div>
  );
};

export default AdminOrderFulfillmentPage;