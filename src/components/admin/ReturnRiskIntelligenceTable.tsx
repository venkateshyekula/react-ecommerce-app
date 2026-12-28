import { returnAnalyticsService } from "../../services/returnAnalyticsRiskService";
import type {
  CustomerReturnRiskRow,
  ProductReturnRiskRow,
  ReturnAnalyticsRiskLevel,
  SellerReturnRiskRow
} from "../../types/returnAnalyticsRisk";

type ReturnAnalyticsRiskTablesProps = {
  customerRows: CustomerReturnRiskRow[];
  productRows: ProductReturnRiskRow[];
  sellerRows: SellerReturnRiskRow[];
};

const getRiskPillClass = (riskLevel: ReturnAnalyticsRiskLevel): string => {
  switch (riskLevel) {
    case "CRITICAL":
      return "is-danger";
    case "HIGH":
      return "is-warning";
    case "MEDIUM":
      return "is-info";
    case "LOW":
      return "is-success";
    default:
      return "is-muted";
  }
};

const RiskPill = ({ riskLevel }: { riskLevel: ReturnAnalyticsRiskLevel }) => (
  <span className={`myn-admin-pill ${getRiskPillClass(riskLevel)}`}>
    {riskLevel}
  </span>
);

const ReturnAnalyticsRiskTables = ({
  customerRows,
  productRows,
  sellerRows
}: ReturnAnalyticsRiskTablesProps) => {
  const topCustomerRows = customerRows.slice(0, 10);
  const topProductRows = productRows.slice(0, 10);
  const topSellerRows = sellerRows.slice(0, 10);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <section className="myn-admin-panel">
        <div className="myn-admin-panel-head">
          <div>
            <h2 className="myn-admin-panel-title">Customer Return Risk</h2>
            <p className="myn-admin-cell-sub" style={{ marginTop: 2 }}>
              Customers ranked by return frequency, refund value, failed QC, and
              repeated reasons.
            </p>
          </div>
          <span className="myn-admin-pill is-muted">
            {topCustomerRows.length} shown
          </span>
        </div>

        {topCustomerRows.length > 0 ? (
          <div className="myn-admin-table-wrap">
            <table className="myn-admin-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Returns</th>
                  <th>Refund Value</th>
                  <th>Failed QC</th>
                  <th>Repeated Reasons</th>
                  <th>Score</th>
                  <th>Risk</th>
                </tr>
              </thead>

              <tbody>
                {topCustomerRows.map((row) => (
                  <tr key={row.userId}>
                    <td>
                      <div className="myn-admin-cell-main">
                        {row.customerName}
                      </div>
                      <div className="myn-admin-cell-sub">
                        {row.customerEmail ?? row.userId}
                      </div>
                    </td>
                    <td>
                      <div className="myn-admin-cell-main">
                        Total: {row.totalReturns}
                      </div>
                      <div className="myn-admin-cell-sub">
                        Active: {row.activeReturns} · Completed:{" "}
                        {row.completedReturns}
                      </div>
                    </td>
                    <td className="myn-admin-cell-main">
                      {returnAnalyticsService.formatCurrency(
                        row.totalRefundValue
                      )}
                    </td>
                    <td>{row.failedQcCount}</td>
                    <td className="myn-admin-cell-sub">
                      {row.repeatedReasons.length > 0
                        ? row.repeatedReasons.join(", ")
                        : "None"}
                    </td>
                    <td>
                      <span className="myn-admin-cell-main">
                        {row.riskScore}
                      </span>
                      <span className="myn-admin-cell-sub">/100</span>
                    </td>
                    <td>
                      <RiskPill riskLevel={row.riskLevel} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="myn-admin-empty-box">
            No customer risk data available.
          </div>
        )}
      </section>

      <section className="myn-admin-panel">
        <div className="myn-admin-panel-head">
          <div>
            <h2 className="myn-admin-panel-title">
              Product Return Quality Risk
            </h2>
            <p className="myn-admin-cell-sub" style={{ marginTop: 2 }}>
              Products ranked by return volume, refund impact, QC failures, and
              damaged inventory.
            </p>
          </div>
          <span className="myn-admin-pill is-muted">
            {topProductRows.length} shown
          </span>
        </div>

        {topProductRows.length > 0 ? (
          <div className="myn-admin-table-wrap">
            <table className="myn-admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Seller</th>
                  <th>Returns</th>
                  <th>Refund Value</th>
                  <th>QC Breakdown</th>
                  <th>Top Reason</th>
                  <th>Score</th>
                  <th>Risk</th>
                </tr>
              </thead>

              <tbody>
                {topProductRows.map((row) => (
                  <tr key={row.productId}>
                    <td>
                      <div className="myn-admin-cell-main">
                        {row.productName}
                      </div>
                      <div className="myn-admin-cell-sub">
                        {row.brand ?? "Brand N/A"} ·{" "}
                        {row.category ?? "Category N/A"}
                      </div>
                    </td>
                    <td>{row.sellerName ?? row.sellerId ?? "N/A"}</td>
                    <td>{row.totalReturns}</td>
                    <td className="myn-admin-cell-main">
                      {returnAnalyticsService.formatCurrency(
                        row.totalRefundValue
                      )}
                    </td>
                    <td className="myn-admin-cell-sub">
                      <span className="myn-admin-money-neg">
                        Failed: {row.qcFailedCount}
                      </span>{" "}
                      ·{" "}
                      <span className="myn-admin-money-pos">
                        Passed: {row.qcPassedCount}
                      </span>
                    </td>
                    <td className="myn-admin-cell-sub">
                      {row.mostCommonReason ?? "N/A"}
                    </td>
                    <td>
                      <span className="myn-admin-cell-main">
                        {row.riskScore}
                      </span>
                      <span className="myn-admin-cell-sub">/100</span>
                    </td>
                    <td>
                      <RiskPill riskLevel={row.riskLevel} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="myn-admin-empty-box">
            No product risk data available.
          </div>
        )}
      </section>

      <section className="myn-admin-panel">
        <div className="myn-admin-panel-head">
          <div>
            <h2 className="myn-admin-panel-title">
              Seller Risk + Compliance Score
            </h2>
            <p className="myn-admin-cell-sub" style={{ marginTop: 2 }}>
              Sellers ranked by return volume, QC failures, approved disputes,
              and damaged inventory value.
            </p>
          </div>
          <span className="myn-admin-pill is-muted">
            {topSellerRows.length} shown
          </span>
        </div>

        {topSellerRows.length > 0 ? (
          <div className="myn-admin-table-wrap">
            <table className="myn-admin-table">
              <thead>
                <tr>
                  <th>Seller</th>
                  <th>Returns</th>
                  <th>Refund Value</th>
                  <th>QC Breakdown</th>
                  <th>Disputes</th>
                  <th>Damage Value</th>
                  <th>Score</th>
                  <th>Risk</th>
                </tr>
              </thead>

              <tbody>
                {topSellerRows.map((row) => (
                  <tr key={row.sellerId}>
                    <td>
                      <div className="myn-admin-cell-main">
                        {row.sellerName}
                      </div>
                      <div className="myn-admin-cell-sub">{row.sellerId}</div>
                    </td>
                    <td>{row.totalReturns}</td>
                    <td className="myn-admin-cell-main">
                      {returnAnalyticsService.formatCurrency(
                        row.totalRefundValue
                      )}
                    </td>
                    <td className="myn-admin-cell-sub">
                      <span className="myn-admin-money-neg">
                        Failed: {row.qcFailedCount}
                      </span>{" "}
                      ·{" "}
                      <span className="myn-admin-money-pos">
                        Passed: {row.qcPassedCount}
                      </span>
                    </td>
                    <td className="myn-admin-cell-sub">
                      Raised: {row.disputesRaised} · Approved:{" "}
                      {row.disputesApproved}
                    </td>
                    <td className="myn-admin-money-neg">
                      {returnAnalyticsService.formatCurrency(
                        row.damagedInventoryValue
                      )}
                    </td>
                    <td>
                      <span className="myn-admin-cell-main">
                        {row.riskScore}
                      </span>
                      <span className="myn-admin-cell-sub">/100</span>
                    </td>
                    <td>
                      <RiskPill riskLevel={row.riskLevel} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="myn-admin-empty-box">
            No seller risk data available.
          </div>
        )}
      </section>
    </div>
  );
};

export default ReturnAnalyticsRiskTables;