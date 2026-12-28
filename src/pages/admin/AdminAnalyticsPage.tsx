import { useEffect, useMemo, useState } from "react";
import Loader from "../../components/common/Loader";
import {
  analyticsService,
  type AdminAnalytics,
} from "../../services/analyticsService";
import { formatCurrency } from "../../utils/currencyFormatter";
import "../../styles/adminPortal.css";

const getBarWidth = (value: number, maxValue: number): string => {
  if (maxValue <= 0) {
    return "0%";
  }

  return `${Math.max(4, Math.round((value / maxValue) * 100))}%`;
};

const AdminAnalyticsPage = () => {
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>("");

  useEffect(() => {
    const loadAnalytics = async (): Promise<void> => {
      try {
        setIsLoading(true);
        setErrorMessage("");

        const result = await analyticsService.getAdminAnalytics();
        setAnalytics(result);
      } catch {
        setErrorMessage(
          "Unable to load analytics dashboard. Please make sure JSON Server is running."
        );
      } finally {
        setIsLoading(false);
      }
    };

    void loadAnalytics();
  }, []);

  const maxMonthlyRevenue = useMemo(() => {
    if (!analytics) return 0;
    return Math.max(
      ...analytics.monthlySales.map((metric) => metric.revenue),
      0
    );
  }, [analytics]);

  const maxCategoryRevenue = useMemo(() => {
    if (!analytics) return 0;
    return Math.max(
      ...analytics.categoryRevenue.map((metric) => metric.revenue),
      0
    );
  }, [analytics]);

  if (isLoading) {
    return <Loader message="Loading analytics dashboard..." />;
  }

  if (errorMessage || !analytics) {
    return (
      <div className="myn-seller-alert" role="alert">
        {errorMessage || "Unable to load analytics dashboard."}
      </div>
    );
  }

  return (
    <div className="myn-seller-wrap">
      <header className="myn-seller-header">
        <div>
          <h1 className="myn-seller-title">Analytics Dashboard</h1>
          <p className="myn-seller-subtitle">
            Sales performance, inventory insights, top products, and customer
            metrics.
          </p>
        </div>
      </header>

      <section className="myn-admin-kpi-grid">
        <div className="myn-admin-kpi-tile">
          <span className="myn-admin-kpi-tile-label">Total Revenue</span>
          <strong
            className="myn-admin-kpi-tile-val"
            style={{ color: "#03a685" }}
          >
            {formatCurrency(analytics.totalRevenue)}
          </strong>
        </div>

        <div className="myn-admin-kpi-tile">
          <span className="myn-admin-kpi-tile-label">Total Orders</span>
          <strong className="myn-admin-kpi-tile-val">
            {analytics.totalOrders}
          </strong>
        </div>

        <div className="myn-admin-kpi-tile">
          <span className="myn-admin-kpi-tile-label">Average Order Value</span>
          <strong className="myn-admin-kpi-tile-val">
            {formatCurrency(analytics.averageOrderValue)}
          </strong>
        </div>

        <div className="myn-admin-kpi-tile">
          <span className="myn-admin-kpi-tile-label">Active Customers</span>
          <strong className="myn-admin-kpi-tile-val">
            {analytics.activeCustomers} / {analytics.totalCustomers}
          </strong>
        </div>
      </section>

      <div className="myn-analytics-two">
        <section className="myn-seller-panel">
          <div className="myn-admin-panel-head">
            <div>
              <h2 className="myn-admin-panel-title">Monthly Sales</h2>
              <p className="myn-seller-cell-meta" style={{ marginTop: 2 }}>
                Revenue and order count by month.
              </p>
            </div>
          </div>

          {analytics.monthlySales.length === 0 ? (
            <p className="myn-seller-empty">No sales data available.</p>
          ) : (
            <div className="myn-bar-list">
              {analytics.monthlySales.map((metric) => (
                <div className="myn-bar-row" key={metric.month}>
                  <span className="myn-bar-label">{metric.month}</span>

                  <div className="myn-bar-track">
                    <div
                      className="myn-bar-fill"
                      style={{
                        width: getBarWidth(metric.revenue, maxMonthlyRevenue),
                      }}
                    />
                  </div>

                  <div className="myn-bar-value">
                    <strong>{formatCurrency(metric.revenue)}</strong>
                    <span>{metric.orders} orders</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="myn-seller-panel">
          <div className="myn-admin-panel-head">
            <h2 className="myn-admin-panel-title">Inventory Insights</h2>
          </div>

          <div className="myn-insight-grid">
            <div className="myn-insight-box">
              <p>Total Products</p>
              <strong>{analytics.inventory.totalProducts}</strong>
            </div>

            <div className="myn-insight-box">
              <p>Stock Units</p>
              <strong>{analytics.inventory.totalStockUnits}</strong>
            </div>

            <div className="myn-insight-box">
              <p>Low Stock</p>
              <strong style={{ color: "#b77900" }}>
                {analytics.inventory.lowStockProducts.length}
              </strong>
            </div>

            <div className="myn-insight-box">
              <p>Out of Stock</p>
              <strong style={{ color: "#ff3f6c" }}>
                {analytics.inventory.outOfStockProducts.length}
              </strong>
            </div>
          </div>

          <h3
            className="myn-admin-panel-title"
            style={{ fontSize: 12, marginBottom: 8 }}
          >
            Low Stock Products
          </h3>

          {analytics.inventory.lowStockProducts.length === 0 ? (
            <p className="myn-seller-empty" style={{ color: "#03a685" }}>
              No low stock products found.
            </p>
          ) : (
            <div>
              {analytics.inventory.lowStockProducts
                .slice(0, 5)
                .map((product) => (
                  <div className="myn-stock-row" key={product.id}>
                    <div style={{ minWidth: 0 }}>
                      <p className="myn-seller-cell-title">{product.name}</p>
                      <p className="myn-seller-cell-meta">{product.brand}</p>
                    </div>

                    <span className="myn-seller-pill is-warning">
                      Stock: {product.stock}
                    </span>
                  </div>
                ))}
            </div>
          )}
        </section>
      </div>

      <div className="myn-analytics-even">
        <section className="myn-seller-panel">
          <div className="myn-admin-panel-head">
            <h2 className="myn-admin-panel-title">Category Revenue</h2>
          </div>

          {analytics.categoryRevenue.length === 0 ? (
            <p className="myn-seller-empty">No category revenue found.</p>
          ) : (
            <div>
              {analytics.categoryRevenue.map((metric) => (
                <div className="myn-cat-item" key={metric.category}>
                  <div className="myn-cat-head">
                    <div>
                      <p className="myn-seller-cell-title">{metric.category}</p>
                      <p className="myn-seller-cell-meta">
                        {metric.quantity} units sold
                      </p>
                    </div>
                    <strong>{formatCurrency(metric.revenue)}</strong>
                  </div>

                  <div className="myn-bar-track">
                    <div
                      className="myn-bar-fill is-teal"
                      style={{
                        width: getBarWidth(metric.revenue, maxCategoryRevenue),
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="myn-seller-panel">
          <div className="myn-admin-panel-head">
            <h2 className="myn-admin-panel-title">Customer Metrics</h2>
          </div>

          <div className="myn-insight-grid">
            <div className="myn-insight-box">
              <p>Registered Customers</p>
              <strong>{analytics.totalCustomers}</strong>
            </div>
            <div className="myn-insight-box">
              <p>Active Customers</p>
              <strong style={{ color: "#03a685" }}>
                {analytics.activeCustomers}
              </strong>
            </div>
          </div>

          <h3
            className="myn-admin-panel-title"
            style={{ fontSize: 12, marginBottom: 8 }}
          >
            Top Customers
          </h3>

          {analytics.topCustomers.length === 0 ? (
            <p className="myn-seller-empty">No customer purchase data found.</p>
          ) : (
            <div className="myn-seller-table-wrap">
              <table className="myn-seller-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Orders</th>
                    <th style={{ textAlign: "right" }}>Spent</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.topCustomers.map((customer) => (
                    <tr key={customer.userId}>
                      <td>
                        <p className="myn-seller-cell-title">{customer.name}</p>
                        <p className="myn-seller-cell-meta">{customer.email}</p>
                      </td>
                      <td>{customer.totalOrders}</td>
                      <td style={{ textAlign: "right" }}>
                        <strong>{formatCurrency(customer.totalSpent)}</strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <section className="myn-seller-panel">
        <div className="myn-admin-panel-head">
          <h2 className="myn-admin-panel-title">Top Selling Products</h2>
        </div>

        {analytics.topSellingProducts.length === 0 ? (
          <p className="myn-seller-empty">No top selling products found.</p>
        ) : (
          <div className="myn-seller-table-wrap">
            <table className="myn-seller-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Sold</th>
                  <th style={{ textAlign: "right" }}>Revenue</th>
                </tr>
              </thead>

              <tbody>
                {analytics.topSellingProducts.map((product) => (
                  <tr key={product.productId}>
                    <td>
                      <div className="myn-admin-product-cell">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="myn-admin-thumb"
                        />
                        <div>
                          <p className="myn-seller-cell-title">
                            {product.name}
                          </p>
                          <p className="myn-seller-cell-meta">
                            {product.brand}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td>{product.category}</td>

                    <td>
                      <span className="myn-seller-pill is-pink">
                        {product.quantitySold}
                      </span>
                    </td>

                    <td style={{ textAlign: "right" }}>
                      <strong>{formatCurrency(product.revenue)}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default AdminAnalyticsPage;