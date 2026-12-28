import React from "react";
import {
  ReturnFraudPatternRecord,
  ReturnFraudPatternSummary,
} from "../../types/returnFraudPattern";

interface ReturnFraudDistributionChartsProps {
  summary?: ReturnFraudPatternSummary;
  records?: ReturnFraudPatternRecord[];
}

const getPercent = (value: number, total: number): number => {
  if (!total || value <= 0) {
    return 0;
  }
  return Math.round((value / total) * 100);
};

const ReturnFraudDistributionCharts: React.FC<
  ReturnFraudDistributionChartsProps
> = ({ summary, records = [] }) => {
  const topPattern = records[0];
  const totalFlagged = summary?.totalFlaggedPatterns ?? 0;

  const distribution = [
    {
      label: "Low",
      value: summary?.lowRiskPatterns ?? 0,
      fillClass: "is-teal",
    },
    {
      label: "Medium",
      value: summary?.mediumRiskPatterns ?? 0,
      fillClass: "is-charcoal",
    },
    {
      label: "High",
      value: summary?.highRiskPatterns ?? 0,
      fillClass: "is-amber",
    },
    {
      label: "Critical",
      value: summary?.criticalRiskPatterns ?? 0,
      fillClass: "is-danger",
    },
  ];

  return (
    <div className="myn-admin-charts-split" style={{ marginBottom: 16 }}>
      <div className="myn-admin-panel">
        <div className="myn-admin-panel-head">
          <h3 className="myn-admin-panel-title">Fraud Risk Distribution</h3>
        </div>

        <div style={{ padding: 16 }}>
          <div className="myn-admin-bar-list">
            {distribution.map((item) => {
              const percent = getPercent(item.value, totalFlagged);

              return (
                <div key={item.label}>
                  <div className="myn-admin-bar-head">
                    <span className="myn-admin-bar-label">{item.label}</span>
                    <span className="myn-admin-bar-meta">
                      {item.value} ({percent}%)
                    </span>
                  </div>

                  <div
                    className="myn-admin-bar-track"
                    role="progressbar"
                    aria-label={`${item.label} fraud risk`}
                    aria-valuenow={percent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className={`myn-admin-bar-fill ${item.fillClass}`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="myn-admin-panel">
        <div className="myn-admin-panel-head">
          <h3 className="myn-admin-panel-title">Top Fraud Pattern</h3>
        </div>

        <div style={{ padding: 16 }}>
          {topPattern ? (
            <>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 16,
                  marginBottom: 16,
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 16,
                      fontWeight: 700,
                      color: "#282c3f",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {topPattern.customerName}
                  </div>
                  <div
                    className="myn-admin-cell-sub"
                    style={{
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {topPattern.customerEmail || topPattern.customerId}
                  </div>
                </div>

                <div
                  style={{
                    width: 72,
                    height: 72,
                    minWidth: 72,
                    borderRadius: "50%",
                    background: "#ff3f6c",
                    color: "#ffffff",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <strong style={{ fontSize: 22, lineHeight: 1 }}>
                    {topPattern.fraudScore}
                  </strong>
                  <span style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.04em" }}>
                    SCORE
                  </span>
                </div>
              </div>

              <div
                style={{
                  borderTop: "1px solid #eaeaec",
                  paddingTop: 12,
                }}
              >
                <div
                  className="myn-admin-label"
                  style={{ marginBottom: 8 }}
                >
                  Top Risk Signals
                </div>
                <ul className="myn-admin-reason-list" style={{ marginBottom: 0 }}>
                  {topPattern.riskReasons.slice(0, 4).map((reason, idx) => (
                    <li key={`${reason}-${idx}`}>{reason}</li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <div
              className="myn-admin-empty-cell"
              style={{ padding: "36px 16px" }}
            >
              No fraud pattern data available.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReturnFraudDistributionCharts;