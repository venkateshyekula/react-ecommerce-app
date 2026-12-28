import { productReturnQualityService } from "../../services/productReturnQualityService";
import type {
  ProductQualityRiskLevel,
  ProductReturnQualitySummary,
  ProductReturnReasonMetric,
} from "../../types/productReturnQuality";

type ProductReturnQualityChartsProps = {
  summary: ProductReturnQualitySummary;
  reasonMetrics: ProductReturnReasonMetric[];
};

const getRiskPillClass = (riskLevel: ProductQualityRiskLevel): string => {
  switch (riskLevel) {
    case "CRITICAL":
      return "myn-admin-pill is-danger";
    case "HIGH":
      return "myn-admin-pill is-warning";
    case "MEDIUM":
      return "myn-admin-pill is-info";
    case "LOW":
    default:
      return "myn-admin-pill is-success";
  }
};

const ProductReturnQualityCharts = ({
  summary,
  reasonMetrics,
}: ProductReturnQualityChartsProps) => {
  const riskCards: Array<{
    label: ProductQualityRiskLevel;
    count: number;
  }> = [
    { label: "LOW", count: summary.lowRiskProducts },
    { label: "MEDIUM", count: summary.mediumRiskProducts },
    { label: "HIGH", count: summary.highRiskProducts },
    { label: "CRITICAL", count: summary.criticalRiskProducts },
  ];

  const topReasons = reasonMetrics.slice(0, 6);
  const maxCount = Math.max(...topReasons.map((reason) => reason.count), 1);

  return (
    <div className="myn-admin-charts-split" style={{ marginBottom: 16 }}>
      <div className="myn-admin-panel">
        <div className="myn-admin-panel-head">
          <div>
            <h3 className="myn-admin-panel-title">Product Risk Distribution</h3>
            <p className="myn-admin-cell-sub" style={{ marginTop: 2 }}>
              Products grouped by calculated quality and return risk level.
            </p>
          </div>
        </div>

        <div style={{ padding: 16 }}>
          <div className="myn-admin-risk-grid">
            {riskCards.map((risk) => (
              <div className="myn-admin-risk-card" key={risk.label}>
                <span className={getRiskPillClass(risk.label)}>
                  {risk.label}
                </span>
                <div className="myn-admin-risk-value" style={{ marginTop: 10 }}>
                  {risk.count}
                </div>
                <div className="myn-admin-risk-sub">Products</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="myn-admin-panel">
        <div className="myn-admin-panel-head">
          <div>
            <h3 className="myn-admin-panel-title">Top Product Return Reasons</h3>
            <p className="myn-admin-cell-sub" style={{ marginTop: 2 }}>
              Most common return quality reasons and related refund exposure.
            </p>
          </div>
        </div>

        <div style={{ padding: 16 }}>
          {topReasons.length === 0 ? (
            <div className="myn-admin-empty-box">
              No product return reason metrics available.
            </div>
          ) : (
            <div className="myn-admin-bar-list">
              {topReasons.map((reason) => {
                const percentage = Math.round(
                  (reason.count / maxCount) * 100
                );
                const barWidth = Math.max(percentage, 8);

                return (
                  <div key={reason.reason}>
                    <div className="myn-admin-bar-head">
                      <span
                        className="myn-admin-bar-label"
                        title={reason.reason}
                        style={{
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {reason.reason}
                      </span>
                      <span className="myn-admin-bar-meta">
                        {reason.count}{" "}
                        {reason.count === 1 ? "return" : "returns"} ·{" "}
                        {productReturnQualityService.formatCurrency(
                          reason.refundAmount
                        )}
                      </span>
                    </div>

                    <div
                      className="myn-admin-bar-track"
                      role="progressbar"
                      aria-label={`Return reason: ${reason.reason}`}
                      aria-valuenow={reason.count}
                      aria-valuemin={0}
                      aria-valuemax={maxCount}
                    >
                      <div
                        className="myn-admin-bar-fill"
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductReturnQualityCharts;