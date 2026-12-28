import React from "react";
import { ReturnFraudPatternSummary } from "../../types/returnFraudPattern";

interface ReturnFraudSummaryCardsProps {
  summary?: ReturnFraudPatternSummary;
}

const formatCurrency = (value: number = 0): string => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
};

const ReturnFraudSummaryCards: React.FC<ReturnFraudSummaryCardsProps> = ({
  summary,
}) => {
  const totalFlagged = summary?.totalFlaggedPatterns ?? 0;
  const highRisk =
    (summary?.highRiskPatterns ?? 0) + (summary?.criticalRiskPatterns ?? 0);
  const underReview = summary?.customersUnderReview ?? 0;
  const refundExposure = summary?.totalRefundExposure ?? 0;
  const avgScore = summary?.averageFraudScore
    ? summary.averageFraudScore.toFixed(1)
    : "0";

  return (
    <div className="myn-admin-kpi-5-grid" style={{ marginBottom: 16 }}>
      <div className="myn-admin-kpi-compact">
        <div
          className="myn-admin-kpi-compact-icon"
          style={{ background: "#f5f5f6", color: "#282c3f" }}
        >
          <i className="bi bi-shield-exclamation" />
        </div>
        <div>
          <div className="myn-admin-cell-sub">Flagged Patterns</div>
          <div
            style={{ fontSize: 22, fontWeight: 700, color: "#282c3f", lineHeight: 1.2 }}
          >
            {totalFlagged}
          </div>
          <div className="myn-admin-cell-sub">Detected by fraud intelligence</div>
        </div>
      </div>

      <div
        className="myn-admin-kpi-compact"
        style={{
          background: "#fff0f3",
          borderColor: "#ffc6d3",
        }}
      >
        <div
          className="myn-admin-kpi-compact-icon"
          style={{ background: "#ffe0e7", color: "#ff3f6c" }}
        >
          <i className="bi bi-exclamation-octagon" />
        </div>
        <div>
          <div className="myn-admin-cell-sub" style={{ color: "#e63562" }}>
            High/Critical Risk
          </div>
          <div
            style={{ fontSize: 22, fontWeight: 700, color: "#ff3f6c", lineHeight: 1.2 }}
          >
            {highRisk}
          </div>
          <div className="myn-admin-cell-sub" style={{ color: "#e63562" }}>
            Needs fraud review
          </div>
        </div>
      </div>

      <div
        className="myn-admin-kpi-compact"
        style={{
          background: "#fff9eb",
          borderColor: "#ffe29a",
        }}
      >
        <div
          className="myn-admin-kpi-compact-icon"
          style={{ background: "#fff0cc", color: "#b77900" }}
        >
          <i className="bi bi-person-lines-fill" />
        </div>
        <div>
          <div className="myn-admin-cell-sub" style={{ color: "#b77900" }}>
            Customers Under Review
          </div>
          <div
            style={{ fontSize: 22, fontWeight: 700, color: "#b77900", lineHeight: 1.2 }}
          >
            {underReview}
          </div>
          <div className="myn-admin-cell-sub" style={{ color: "#b77900" }}>
            Manual investigation queue
          </div>
        </div>
      </div>

      <div className="myn-admin-kpi-compact">
        <div
          className="myn-admin-kpi-compact-icon"
          style={{ background: "#e6f7f4", color: "#03a685" }}
        >
          <i className="bi bi-currency-rupee" />
        </div>
        <div>
          <div className="myn-admin-cell-sub">Refund Exposure</div>
          <div
            style={{ fontSize: 22, fontWeight: 700, color: "#282c3f", lineHeight: 1.2 }}
          >
            {formatCurrency(refundExposure)}
          </div>
          <div className="myn-admin-cell-sub">Linked to flagged returns</div>
        </div>
      </div>

      <div className="myn-admin-kpi-compact">
        <div
          className="myn-admin-kpi-compact-icon"
          style={{ background: "#f5f5f6", color: "#535766" }}
        >
          <i className="bi bi-speedometer2" />
        </div>
        <div>
          <div className="myn-admin-cell-sub">Average Fraud Score</div>
          <div
            style={{ fontSize: 22, fontWeight: 700, color: "#282c3f", lineHeight: 1.2 }}
          >
            {avgScore}{" "}
            <span style={{ fontSize: 13, fontWeight: 400, color: "#7e818c" }}>
              / 100
            </span>
          </div>
          <div className="myn-admin-cell-sub">Across all flagged patterns</div>
        </div>
      </div>
    </div>
  );
};

export default ReturnFraudSummaryCards;