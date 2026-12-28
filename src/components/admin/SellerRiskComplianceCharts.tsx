import { useMemo } from "react";
import { sellerRiskComplianceService } from "../../services/sellerRiskComplianceService";
import type {
  SellerComplianceRiskLevel,
  SellerReturnReasonMetric,
  SellerRiskComplianceSummary
} from "../../types/sellerRiskCompliance";

type SellerRiskComplianceChartsProps = {
  summary: SellerRiskComplianceSummary;
  reasonMetrics: SellerReturnReasonMetric[];
};

const getRiskPillClass = (riskLevel: SellerComplianceRiskLevel): string => {
  switch (riskLevel) {
    case "CRITICAL":
      return "is-danger";
    case "HIGH":
      return "is-warning";
    case "MEDIUM":
      return "is-info";
    case "LOW":
    default:
      return "is-success";
  }
};

const SellerRiskComplianceCharts = ({
  summary,
  reasonMetrics
}: SellerRiskComplianceChartsProps) => {
  const riskCards = useMemo(
    (): Array<{ label: SellerComplianceRiskLevel; count: number }> => [
      { label: "LOW", count: summary.lowRiskSellers },
      { label: "MEDIUM", count: summary.mediumRiskSellers },
      { label: "HIGH", count: summary.highRiskSellers },
      { label: "CRITICAL", count: summary.criticalRiskSellers }
    ],
    [summary]
  );

  const topReasons = useMemo(() => reasonMetrics.slice(0, 6), [reasonMetrics]);

  const maxCount = useMemo(
    () => Math.max(...topReasons.map((reason) => reason.count), 1),
    [topReasons]
  );

  return (
    <section className="myn-admin-charts-split">
      <div className="myn-admin-panel">
        <div className="myn-admin-panel-head">
          <div>
            <h2 className="myn-admin-panel-title">Seller Risk Distribution</h2>
            <p className="myn-admin-cell-sub" style={{ marginTop: 2 }}>
              Sellers grouped by risk level based on returns, QC failures,
              disputes, and refund liability.
            </p>
          </div>
        </div>

        <div className="myn-admin-risk-grid">
          {riskCards.map((risk) => (
            <div className="myn-admin-risk-card" key={risk.label}>
              <span className={`myn-admin-pill ${getRiskPillClass(risk.label)}`}>
                {risk.label}
              </span>
              <strong className="myn-admin-risk-value">{risk.count}</strong>
              <span className="myn-admin-risk-sub">Sellers</span>
            </div>
          ))}
        </div>
      </div>

      <div className="myn-admin-panel">
        <div className="myn-admin-panel-head">
          <div>
            <h2 className="myn-admin-panel-title">
              Return Reasons Impacting Sellers
            </h2>
            <p className="myn-admin-cell-sub" style={{ marginTop: 2 }}>
              Most common return reasons contributing to seller compliance risk.
            </p>
          </div>
        </div>

        {topReasons.length === 0 ? (
          <div className="myn-admin-empty-box">
            No seller return reason metrics available.
          </div>
        ) : (
          <div className="myn-admin-bar-list">
            {topReasons.map((reason) => {
              const percentage = Math.round((reason.count / maxCount) * 100);
              const width = Math.max(percentage, 8);

              return (
                <div key={reason.reason}>
                  <div className="myn-admin-bar-head">
                    <span className="myn-admin-bar-label">{reason.reason}</span>
                    <span className="myn-admin-bar-meta">
                      {reason.count} ·{" "}
                      {sellerRiskComplianceService.formatCurrency(
                        reason.refundAmount
                      )}
                    </span>
                  </div>

                  <div
                    className="myn-admin-bar-track"
                    role="progressbar"
                    aria-valuenow={percentage}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`Impact percentage for ${reason.reason}`}
                  >
                    <div
                      className="myn-admin-bar-fill is-charcoal"
                      style={{ width: `${width}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default SellerRiskComplianceCharts;