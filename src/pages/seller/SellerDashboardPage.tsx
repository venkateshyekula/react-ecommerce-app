import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Loader from "../../components/common/Loader";
import { useAuth } from "../../context/useAuth";
import {
  sellerService,
  type SellerDashboardStats,
} from "../../services/sellerService";
import type { Order } from "../../types/order";
import { formatCurrency } from "../../utils/currencyFormatter";
import "../../styles/sellerPortal.css";

type ChartMetric = "revenue" | "orders" | "avg";
type OrderFilterTab = "all" | "shipped" | "pending" | "returned";

interface MonthlyBucket {
  label: string;
  revenue: number;
  orders: number;
  avg: number;
}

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

const getInitials = (name: string): string => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return "CU";
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};

const formatShortDate = (isoDate: string): string => {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(isoDate));
};

const SellerDashboardPage = () => {
  const { currentUser } = useAuth();

  const [stats, setStats] = useState<SellerDashboardStats | null>(null);
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [sellerProductIds, setSellerProductIds] = useState<Set<string>>(
    new Set()
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [activeMetric, setActiveMetric] = useState<ChartMetric>("revenue");
  const [orderTab, setOrderTab] = useState<OrderFilterTab>("all");

  const loadDashboard = useCallback(async (): Promise<void> => {
    if (!currentUser) {
      return;
    }

    try {
      setIsLoading(true);
      setErrorMessage("");

      const [dashboardStats, orders, products] = await Promise.all([
        sellerService.getSellerDashboardStats(currentUser.id),
        sellerService.getSellerOrders(currentUser.id),
        sellerService.getSellerProducts(currentUser.id),
      ]);

      const sorted = [...orders].sort(
        (a, b) =>
          new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()
      );

      setStats(dashboardStats);
      setAllOrders(sorted);
      setSellerProductIds(new Set(products.map((product) => product.id)));
    } catch {
      setErrorMessage(
        "Unable to load seller dashboard. Please make sure JSON Server is running."
      );
    } finally {
      setIsLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const getSellerAmount = useCallback(
    (order: Order): number => {
      return order.items.reduce((sum, item) => {
        if (!sellerProductIds.has(item.productId)) {
          return sum;
        }
        return sum + item.subtotal;
      }, 0);
    },
    [sellerProductIds]
  );

  const avgOrderValue = useMemo(() => {
    if (!stats || stats.totalOrders === 0) {
      return 0;
    }
    return stats.totalRevenue / stats.totalOrders;
  }, [stats]);

  const monthlyData = useMemo<MonthlyBucket[]>(() => {
    const map = new Map<string, { label: string; revenue: number; orders: number }>();

    allOrders.forEach((order) => {
      const date = new Date(order.orderDate);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      const label = new Intl.DateTimeFormat("en-IN", { month: "short" }).format(date);
      const prev = map.get(key) ?? { label, revenue: 0, orders: 0 };
      prev.revenue += getSellerAmount(order);
      prev.orders += 1;
      map.set(key, prev);
    });

    const sortedKeys = Array.from(map.keys()).sort();
    const lastSix = sortedKeys.slice(-6).map((key) => {
      const entry = map.get(key)!;
      return {
        label: entry.label,
        revenue: entry.revenue,
        orders: entry.orders,
        avg: entry.orders > 0 ? entry.revenue / entry.orders : 0,
      };
    });

    return lastSix.length > 0
      ? lastSix
      : [{ label: "No data", revenue: 0, orders: 0, avg: 0 }];
  }, [allOrders, getSellerAmount]);

  const statusBreakdown = useMemo(() => {
    let delivered = 0;
    let active = 0;
    let pending = 0;
    let issues = 0;

    allOrders.forEach((order) => {
      if (order.orderStatus === "Delivered") {
        delivered += 1;
      } else if (
        order.orderStatus === "Shipped" ||
        order.orderStatus === "Out for Delivery" ||
        order.orderStatus === "Packed"
      ) {
        active += 1;
      } else if (
        order.orderStatus === "Return Requested" ||
        order.orderStatus === "Returned" ||
        order.orderStatus === "Cancelled"
      ) {
        issues += 1;
      } else {
        pending += 1;
      }
    });

    const total = allOrders.length || 1;

    return [
      { label: "Delivered", count: delivered, pct: Math.round((delivered / total) * 100), color: "#03a685" },
      { label: "In Transit", count: active, pct: Math.round((active / total) * 100), color: "#282c3f" },
      { label: "Placed / Pending", count: pending, pct: Math.round((pending / total) * 100), color: "#ff9f00" },
      { label: "Returns / Cancelled", count: issues, pct: Math.round((issues / total) * 100), color: "#ff3f6c" },
    ];
  }, [allOrders]);

  const filteredOrders = useMemo(() => {
    const base = allOrders.filter((order) => {
      if (orderTab === "shipped") {
        return (
          order.orderStatus === "Shipped" ||
          order.orderStatus === "Out for Delivery" ||
          order.orderStatus === "Delivered"
        );
      }
      if (orderTab === "pending") {
        return (
          order.orderStatus === "Order Placed" || order.orderStatus === "Packed"
        );
      }
      if (orderTab === "returned") {
        return (
          order.orderStatus === "Return Requested" ||
          order.orderStatus === "Returned" ||
          order.orderStatus === "Cancelled"
        );
      }
      return true;
    });

    return base.slice(0, 6);
  }, [allOrders, orderTab]);

  // Pure SVG Area Chart geometry
  const chartGeometry = useMemo(() => {
    const width = 520;
    const height = 180;
    const padX = 28;
    const padTop = 16;
    const padBottom = 30;
    const plotW = width - padX * 2;
    const plotH = height - padTop - padBottom;

    const values = monthlyData.map((d) => d[activeMetric]);
    const maxVal = Math.max(...values, 1);

    const points = monthlyData.map((d, index) => {
      const x =
        monthlyData.length === 1
          ? width / 2
          : padX + (index / (monthlyData.length - 1)) * plotW;
      const y = padTop + plotH - (d[activeMetric] / maxVal) * plotH;
      return { x, y, label: d.label, value: d[activeMetric] };
    });

    const linePath = points
      .map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(" ");

    const areaPath =
      points.length > 0
        ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
        : "";

    return { width, height, padTop, plotH, points, linePath, areaPath };
  }, [monthlyData, activeMetric]);

  if (isLoading) {
    return <Loader message="Loading seller dashboard..." />;
  }

  if (errorMessage || !stats) {
    return (
      <div className="myn-seller-alert" role="alert">
        {errorMessage || "Unable to load seller dashboard."}
      </div>
    );
  }

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  let runningOffset = 0;
  const waitingCount = statusBreakdown[2].count;

  return (
    <div className="myn-dash-grid">
      {/* Main Analytics Column */}
      <div className="myn-dash-main">
        {/* General Report Card */}
        <section className="myn-dash-card">
          <div className="myn-dash-card-head">
            <div style={{ display: "flex", alignItems: "baseline", flexWrap: "wrap" }}>
              <h2 className="myn-dash-card-title">General Report</h2>
              <p className="myn-dash-card-meta">Live store overview</p>
            </div>

            <button
              type="button"
              className="myn-seller-btn-outline"
              onClick={() => void loadDashboard()}
            >
              <i className="bi bi-arrow-repeat" aria-hidden="true" />
              Refresh
            </button>
          </div>

          <div className="myn-kpi-strip">
            <div className="myn-kpi-item">
              <p className="myn-kpi-label">
                <span className="myn-kpi-dot is-teal">
                  <i className="bi bi-currency-rupee" aria-hidden="true" />
                </span>
                Seller Revenue
              </p>
              <h3 className="myn-kpi-value">
                {formatCurrency(stats.totalRevenue)}
              </h3>
              <p className="myn-kpi-note">
                Avg <strong className="is-up">{formatCurrency(avgOrderValue)}</strong> / order
              </p>
            </div>

            <div className="myn-kpi-item">
              <p className="myn-kpi-label">
                <span className="myn-kpi-dot is-charcoal">
                  <i className="bi bi-receipt" aria-hidden="true" />
                </span>
                Total Orders
              </p>
              <h3 className="myn-kpi-value">{stats.totalOrders}</h3>
              <p className="myn-kpi-note">
                {waitingCount} awaiting dispatch
              </p>
            </div>

            <div className="myn-kpi-item">
              <p className="myn-kpi-label">
                <span className="myn-kpi-dot is-pink">
                  <i className="bi bi-box-seam" aria-hidden="true" />
                </span>
                My Products
              </p>
              <h3 className="myn-kpi-value">{stats.totalProducts}</h3>
              <p className="myn-kpi-note">
                {stats.outOfStockCount} out of stock
              </p>
            </div>

            <div className="myn-kpi-item">
              <p className="myn-kpi-label">
                <span className="myn-kpi-dot is-amber">
                  <i className="bi bi-exclamation-triangle" aria-hidden="true" />
                </span>
                Low Stock
              </p>
              <h3 className="myn-kpi-value">{stats.lowStockCount}</h3>
              <p className="myn-kpi-note">
                {stats.lowStockCount > 0 ? (
                  <strong className="is-warn">Needs restock</strong>
                ) : (
                  <strong className="is-up">All healthy</strong>
                )}
              </p>
            </div>
          </div>
        </section>

        {/* Sales Report + Orders by Status Row */}
        <div className="myn-dash-split">
          <section className="myn-dash-card">
            <div className="myn-dash-card-head">
              <h2 className="myn-dash-card-title">Sales Report</h2>
              <span className="myn-dash-card-meta">Last {monthlyData.length} months</span>
            </div>

            <div className="myn-metric-tabs">
              <button
                type="button"
                className={`myn-metric-tab ${activeMetric === "revenue" ? "is-active" : ""}`}
                onClick={() => setActiveMetric("revenue")}
              >
                <span className="myn-metric-tab-label">Revenue</span>
                <span className="myn-metric-tab-val">
                  {formatCurrency(stats.totalRevenue)}
                </span>
              </button>

              <button
                type="button"
                className={`myn-metric-tab ${activeMetric === "orders" ? "is-active" : ""}`}
                onClick={() => setActiveMetric("orders")}
              >
                <span className="myn-metric-tab-label">Orders</span>
                <span className="myn-metric-tab-val">{stats.totalOrders}</span>
              </button>

              <button
                type="button"
                className={`myn-metric-tab ${activeMetric === "avg" ? "is-active" : ""}`}
                onClick={() => setActiveMetric("avg")}
              >
                <span className="myn-metric-tab-label">Avg. Order</span>
                <span className="myn-metric-tab-val">
                  {formatCurrency(avgOrderValue)}
                </span>
              </button>
            </div>

            <svg
              className="myn-chart-svg"
              viewBox={`0 0 ${chartGeometry.width} ${chartGeometry.height}`}
              role="img"
              aria-label="Seller sales trend chart"
            >
              <defs>
                <linearGradient id="mynSalesFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ff3f6c" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="#ff3f6c" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = chartGeometry.padTop + chartGeometry.plotH * ratio;
                return (
                  <line
                    key={ratio}
                    x1={20}
                    x2={chartGeometry.width - 20}
                    y1={y}
                    y2={y}
                    stroke="#eaeaec"
                    strokeDasharray="3 4"
                  />
                );
              })}

              {chartGeometry.areaPath ? (
                <path d={chartGeometry.areaPath} fill="url(#mynSalesFill)" />
              ) : null}

              {chartGeometry.linePath ? (
                <path
                  d={chartGeometry.linePath}
                  fill="none"
                  stroke="#ff3f6c"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : null}

              {chartGeometry.points.map((pt) => (
                <g key={pt.label}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="4.5"
                    fill="#ffffff"
                    stroke="#282c3f"
                    strokeWidth="2"
                  >
                    <title>
                      {pt.label}:{" "}
                      {activeMetric === "orders"
                        ? pt.value
                        : formatCurrency(pt.value)}
                    </title>
                  </circle>
                  <text
                    x={pt.x}
                    y={chartGeometry.height - 8}
                    textAnchor="middle"
                    fontSize="11"
                    fill="#7e818c"
                  >
                    {pt.label}
                  </text>
                </g>
              ))}
            </svg>
          </section>

          <section className="myn-dash-card">
            <div className="myn-dash-card-head">
              <h2 className="myn-dash-card-title">Orders by Status</h2>
              <span className="myn-dash-card-meta">All time</span>
            </div>

            <div className="myn-donut-wrap">
              <svg
                className="myn-donut-svg"
                viewBox="0 0 150 150"
                role="img"
                aria-label="Orders breakdown donut chart"
              >
                <circle
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="none"
                  stroke="#f0f1f4"
                  strokeWidth="16"
                />
                {allOrders.length > 0
                  ? statusBreakdown.map((seg) => {
                      const segLength =
                        (seg.count / allOrders.length) * circumference;
                      const dashArray = `${segLength} ${circumference - segLength}`;
                      const dashOffset = -runningOffset;
                      runningOffset += segLength;

                      return seg.count > 0 ? (
                        <circle
                          key={seg.label}
                          cx="75"
                          cy="75"
                          r={radius}
                          fill="none"
                          stroke={seg.color}
                          strokeWidth="16"
                          strokeDasharray={dashArray}
                          strokeDashoffset={dashOffset}
                          transform="rotate(-90 75 75)"
                        >
                          <title>
                            {seg.label}: {seg.count} ({seg.pct}%)
                          </title>
                        </circle>
                      ) : null;
                    })
                  : null}
                <text
                  x="75"
                  y="70"
                  textAnchor="middle"
                  fontSize="11"
                  fill="#7e818c"
                >
                  Total orders
                </text>
                <text
                  x="75"
                  y="90"
                  textAnchor="middle"
                  fontSize="22"
                  fontWeight="700"
                  fill="#282c3f"
                >
                  {stats.totalOrders}
                </text>
              </svg>

              <div className="myn-donut-legend">
                {statusBreakdown.map((seg) => (
                  <div key={seg.label} className="myn-donut-legend-row">
                    <span className="myn-donut-legend-left">
                      <span
                        className="myn-legend-swatch"
                        style={{ background: seg.color }}
                      />
                      {seg.label}
                    </span>
                    <span>
                      <strong style={{ color: "#282c3f" }}>{seg.count}</strong>{" "}
                      ({seg.pct}%)
                    </span>
                  </div>
                ))}
              </div>

              {waitingCount > 0 ? (
                <div className="myn-dash-callout">
                  <span>{waitingCount} orders waiting to be packed</span>
                  <Link to="/seller/orders">Review</Link>
                </div>
              ) : null}
            </div>
          </section>
        </div>

        {/* Recent Orders Table Card */}
        <section className="myn-dash-card">
          <div className="myn-dash-card-head" style={{ flexWrap: "wrap" }}>
            <h2 className="myn-dash-card-title">Recent Orders</h2>

            <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <div className="myn-seg-tabs" role="tablist" aria-label="Filter recent orders">
                {(["all", "shipped", "pending", "returned"] as OrderFilterTab[]).map(
                  (tab) => (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={orderTab === tab}
                      className={`myn-seg-tab ${orderTab === tab ? "is-active" : ""}`}
                      onClick={() => setOrderTab(tab)}
                    >
                      {tab === "all"
                        ? "All"
                        : tab === "shipped"
                          ? "Shipped"
                          : tab === "pending"
                            ? "Pending"
                            : "Returned"}
                    </button>
                  )
                )}
              </div>

              <Link to="/seller/orders" className="myn-dash-link">
                View all
              </Link>
            </div>
          </div>

          <div className="myn-seller-table-wrap">
            <table className="myn-seller-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th style={{ textAlign: "right" }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <p className="myn-seller-cell-title">
                        {order.deliveryAddress.fullName}
                      </p>
                      <p className="myn-seller-cell-meta">{order.orderId}</p>
                    </td>
                    <td className="myn-seller-cell-meta">
                      {formatShortDate(order.orderDate)}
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
                    <td style={{ textAlign: "right" }}>
                      <strong>{formatCurrency(getSellerAmount(order))}</strong>
                    </td>
                  </tr>
                ))}

                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={4}>
                      <p className="myn-seller-empty">
                        No orders match this filter.
                      </p>
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Right Rail Column */}
      <aside className="myn-dash-rail" aria-label="Seller activity summary">
        <section className="myn-dash-card">
          <div className="myn-dash-card-head">
            <h2 className="myn-dash-card-title">Transactions</h2>
            <Link to="/seller/orders" className="myn-dash-link">
              View all
            </Link>
          </div>

          <div className="myn-txn-list">
            {stats.recentOrders.slice(0, 5).map((order) => {
              const amount = getSellerAmount(order);
              const isNeg =
                order.orderStatus === "Cancelled" ||
                order.orderStatus === "Returned";
              const isPending =
                order.orderStatus === "Order Placed" ||
                order.orderStatus === "Return Requested";

              return (
                <div key={order.id} className="myn-txn-row">
                  <span className="myn-avatar is-soft">
                    {getInitials(order.deliveryAddress.fullName)}
                  </span>
                  <div className="myn-txn-info">
                    <p className="myn-txn-name">
                      {order.deliveryAddress.fullName}
                    </p>
                    <p className="myn-txn-date">
                      {formatShortDate(order.orderDate)}
                    </p>
                  </div>
                  <span
                    className={`myn-txn-amount ${
                      isNeg ? "is-neg" : isPending ? "is-pending" : "is-pos"
                    }`}
                  >
                    {isNeg ? "-" : "+"}
                    {formatCurrency(amount)}
                  </span>
                </div>
              );
            })}

            {stats.recentOrders.length === 0 ? (
              <p className="myn-seller-empty">No transactions yet.</p>
            ) : null}
          </div>
        </section>

        <section className="myn-dash-card">
          <div className="myn-dash-card-head">
            <h2 className="myn-dash-card-title">Recent Activities</h2>
          </div>

          <div className="myn-activity-list">
            {stats.recentOrders.slice(0, 4).map((order) => {
              const dotClass =
                order.orderStatus === "Delivered"
                  ? "is-teal"
                  : order.orderStatus === "Order Placed"
                    ? "is-amber"
                    : "";

              return (
                <div key={`act-${order.id}`} className="myn-activity-row">
                  <span className={`myn-activity-dot ${dotClass}`} />
                  <div>
                    <p className="myn-activity-text">
                      <strong>{order.deliveryAddress.fullName}</strong> —{" "}
                      {order.orderId} is <strong>{order.orderStatus}</strong>
                    </p>
                    <p className="myn-activity-time">
                      {formatShortDate(order.orderDate)}
                    </p>
                  </div>
                </div>
              );
            })}

            {stats.recentOrders.length === 0 ? (
              <p className="myn-seller-empty">No recent activity.</p>
            ) : null}
          </div>
        </section>

        <section className="myn-dash-card">
          <div className="myn-dash-card-head">
            <h2 className="myn-dash-card-title">Low Stock Watchlist</h2>
            <Link to="/seller/products" className="myn-dash-link">
              Manage
            </Link>
          </div>

          <div className="myn-txn-list">
            {stats.lowStockProducts.slice(0, 5).map((product) => (
              <div key={product.id} className="myn-txn-row">
                <span className="myn-kpi-dot is-amber">
                  <i className="bi bi-box-seam" aria-hidden="true" />
                </span>
                <div className="myn-txn-info">
                  <p className="myn-txn-name">{product.name}</p>
                  <p className="myn-txn-date">{product.category}</p>
                </div>
                <span className="myn-txn-amount is-neg">
                  {product.stock} left
                </span>
              </div>
            ))}

            {stats.lowStockProducts.length === 0 ? (
              <p className="myn-seller-empty" style={{ color: "#03a685" }}>
                All products are well stocked.
              </p>
            ) : null}
          </div>
        </section>
      </aside>
    </div>
  );
};

export default SellerDashboardPage;