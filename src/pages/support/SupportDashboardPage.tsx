import { useEffect, useMemo, useState } from "react";
import Loader from "../../components/common/Loader";
import { supportService } from "../../services/supportService";
import type { Order } from "../../types/order";
import type { SupportTicket } from "../../types/support";
import { formatCurrency } from "../../utils/currencyFormatter";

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

const getTicketPillClass = (status: string): string => {
  const normalized = status.toUpperCase();
  if (normalized === "RESOLVED" || normalized === "CLOSED") {
    return "myn-sup-pill myn-sup-pill--teal";
  }
  if (normalized === "IN_PROGRESS" || normalized === "PENDING") {
    return "myn-sup-pill myn-sup-pill--amber";
  }
  if (normalized === "OPEN" || normalized === "ESCALATED") {
    return "myn-sup-pill myn-sup-pill--pink";
  }
  return "myn-sup-pill";
};

const SupportDashboardPage = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>("");

  useEffect(() => {
    const loadDashboard = async (): Promise<void> => {
      try {
        setIsLoading(true);
        setErrorMessage("");

        const [orderList, ticketList] = await Promise.all([
          supportService.getOrders(),
          supportService.getTickets(),
        ]);

        setOrders(orderList);
        setTickets(ticketList);
      } catch {
        setErrorMessage(
          "Unable to load support dashboard. Please make sure JSON Server is running."
        );
      } finally {
        setIsLoading(false);
      }
    };

    void loadDashboard();
  }, []);

  const stats = useMemo(() => {
    const returnRequests = orders.filter(
      (order) => order.orderStatus === "Return Requested"
    );

    const cancelledOrders = orders.filter(
      (order) => order.orderStatus === "Cancelled"
    );

    const openTickets = tickets.filter((ticket) => ticket.status === "OPEN");

    const inProgressTickets = tickets.filter(
      (ticket) => ticket.status === "IN_PROGRESS"
    );

    return {
      totalOrders: orders.length,
      returnRequests: returnRequests.length,
      cancelledOrders: cancelledOrders.length,
      openTickets: openTickets.length,
      inProgressTickets: inProgressTickets.length,
      recentOrders: [...orders]
        .sort(
          (firstOrder, secondOrder) =>
            new Date(secondOrder.orderDate).getTime() -
            new Date(firstOrder.orderDate).getTime()
        )
        .slice(0, 5),
      recentTickets: [...tickets]
        .sort(
          (firstTicket, secondTicket) =>
            new Date(secondTicket.createdAt).getTime() -
            new Date(firstTicket.createdAt).getTime()
        )
        .slice(0, 5),
    };
  }, [orders, tickets]);

  if (isLoading) {
    return <Loader message="Loading support dashboard..." />;
  }

  if (errorMessage) {
    return (
      <div className="myn-sup-notice myn-sup-notice--danger" role="alert">
        <i className="bi bi-exclamation-circle" aria-hidden="true" />
        <span>{errorMessage}</span>
      </div>
    );
  }

  return (
    <div>
      <div className="myn-sup-page-header">
        <div>
          <h1 className="myn-sup-page-title">Support Dashboard</h1>
          <p className="myn-sup-page-subtitle">
            Monitor returns, cancellations, customer tickets, and order assistance.
          </p>
        </div>
      </div>

      <div className="myn-sup-kpi-grid">
        <div className="myn-sup-kpi-card">
          <div className="myn-sup-kpi-body">
            <span className="myn-sup-kpi-label">Total Orders</span>
            <span className="myn-sup-kpi-value">{stats.totalOrders}</span>
          </div>
          <span className="myn-sup-kpi-icon" aria-hidden="true">
            <i className="bi bi-receipt" />
          </span>
        </div>

        <div className="myn-sup-kpi-card">
          <div className="myn-sup-kpi-body">
            <span className="myn-sup-kpi-label">Return Requests</span>
            <span className="myn-sup-kpi-value">{stats.returnRequests}</span>
          </div>
          <span
            className="myn-sup-kpi-icon myn-sup-kpi-icon--amber"
            aria-hidden="true"
          >
            <i className="bi bi-arrow-counterclockwise" />
          </span>
        </div>

        <div className="myn-sup-kpi-card">
          <div className="myn-sup-kpi-body">
            <span className="myn-sup-kpi-label">Cancelled Orders</span>
            <span className="myn-sup-kpi-value">{stats.cancelledOrders}</span>
          </div>
          <span
            className="myn-sup-kpi-icon myn-sup-kpi-icon--pink"
            aria-hidden="true"
          >
            <i className="bi bi-x-circle" />
          </span>
        </div>

        <div className="myn-sup-kpi-card">
          <div className="myn-sup-kpi-body">
            <span className="myn-sup-kpi-label">Open / In Progress</span>
            <span className="myn-sup-kpi-value">
              {stats.openTickets} / {stats.inProgressTickets}
            </span>
          </div>
          <span
            className="myn-sup-kpi-icon myn-sup-kpi-icon--teal"
            aria-hidden="true"
          >
            <i className="bi bi-chat-dots" />
          </span>
        </div>
      </div>

      <div className="myn-sup-split">
        <div className="myn-sup-panel">
          <div className="myn-sup-panel-head">
            <h2 className="myn-sup-panel-title">Recent Orders</h2>
            <span className="myn-sup-pill">
              {stats.recentOrders.length} shown
            </span>
          </div>

          <div className="myn-sup-table-wrap">
            <table className="myn-sup-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Status</th>
                  <th>Total</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {stats.recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="myn-sup-table-strong">{order.orderId}</td>
                    <td>
                      <span className={getOrderPillClass(order.orderStatus)}>
                        {order.orderStatus}
                      </span>
                    </td>
                    <td className="myn-sup-table-strong">
                      {formatCurrency(order.totalAmount)}
                    </td>
                    <td>
                      {new Intl.DateTimeFormat("en-IN", {
                        dateStyle: "medium",
                      }).format(new Date(order.orderDate))}
                    </td>
                  </tr>
                ))}

                {stats.recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="myn-sup-table-empty">
                      No orders found.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>

        <div className="myn-sup-panel">
          <div className="myn-sup-panel-head">
            <h2 className="myn-sup-panel-title">Recent Tickets</h2>
            <span className="myn-sup-pill">
              {stats.recentTickets.length} shown
            </span>
          </div>

          {stats.recentTickets.length === 0 ? (
            <p className="myn-sup-feed-sub">No tickets found.</p>
          ) : (
            <div className="myn-sup-feed">
              {stats.recentTickets.map((ticket) => (
                <div key={ticket.id} className="myn-sup-feed-item">
                  <div className="myn-sup-feed-top">
                    <h3 className="myn-sup-feed-title">
                      {ticket.ticketNumber}
                    </h3>
                    <span className={getTicketPillClass(ticket.status)}>
                      {ticket.status.replace(/_/g, " ")}
                    </span>
                  </div>
                  <p className="myn-sup-feed-sub">{ticket.subject}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SupportDashboardPage;