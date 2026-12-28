import React from "react";
import { ReturnAutomationRuleSummary } from "../../types/returnAutomationRules";

interface ReturnAutomationSummaryCardsProps {
  summary: ReturnAutomationRuleSummary;
}

const ReturnAutomationSummaryCards: React.FC<
  ReturnAutomationSummaryCardsProps
> = ({ summary }) => {
  const rateColor =
    summary.successRate >= 90
      ? "#03a685"
      : summary.successRate >= 75
      ? "#b77900"
      : "#e63562";

  return (
    <div className="myn-admin-kpi-5-grid" style={{ marginBottom: 16 }}>
      <div className="myn-admin-kpi-compact">
        <span
          className="myn-admin-kpi-compact-icon"
          style={{ background: "#f5f5f6", color: "#282c3f" }}
        >
          <i className="bi bi-sliders" aria-hidden="true" />
        </span>
        <div>
          <div className="myn-admin-cell-sub">Total Rules</div>
          <div
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: "#282c3f",
              lineHeight: 1.2,
            }}
          >
            {summary.totalRules.toLocaleString()}
          </div>
          <div className="myn-admin-cell-sub">Configured automation rules</div>
        </div>
      </div>

      <div
        className="myn-admin-kpi-compact"
        style={{ background: "#e6f7f4", borderColor: "#b8e9df" }}
      >
        <span
          className="myn-admin-kpi-compact-icon"
          style={{ background: "#ccf0e8", color: "#03a685" }}
        >
          <i className="bi bi-check-circle" aria-hidden="true" />
        </span>
        <div>
          <div className="myn-admin-cell-sub" style={{ color: "#03a685" }}>
            Active Rules
          </div>
          <div
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: "#03a685",
              lineHeight: 1.2,
            }}
          >
            {summary.activeRules.toLocaleString()}
          </div>
          <div className="myn-admin-cell-sub" style={{ color: "#03a685" }}>
            Currently executable
          </div>
        </div>
      </div>

      <div
        className="myn-admin-kpi-compact"
        style={{ background: "#fff0f3", borderColor: "#ffc6d3" }}
      >
        <span
          className="myn-admin-kpi-compact-icon"
          style={{ background: "#ffe0e7", color: "#ff3f6c" }}
        >
          <i className="bi bi-exclamation-octagon" aria-hidden="true" />
        </span>
        <div>
          <div className="myn-admin-cell-sub" style={{ color: "#e63562" }}>
            Critical Rules
          </div>
          <div
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: "#ff3f6c",
              lineHeight: 1.2,
            }}
          >
            {summary.criticalRules.toLocaleString()}
          </div>
          <div className="myn-admin-cell-sub" style={{ color: "#e63562" }}>
            High impact automation
          </div>
        </div>
      </div>

      <div className="myn-admin-kpi-compact">
        <span
          className="myn-admin-kpi-compact-icon"
          style={{ background: "#f0f4ff", color: "#282c3f" }}
        >
          <i className="bi bi-play-circle" aria-hidden="true" />
        </span>
        <div>
          <div className="myn-admin-cell-sub">Executions</div>
          <div
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: "#282c3f",
              lineHeight: 1.2,
            }}
          >
            {summary.totalExecutions.toLocaleString()}
          </div>
          <div className="myn-admin-cell-sub">
            {summary.successfulExecutions.toLocaleString()} successful
          </div>
        </div>
      </div>

      <div className="myn-admin-kpi-compact">
        <span
          className="myn-admin-kpi-compact-icon"
          style={{ background: "#f5f5f6", color: rateColor }}
        >
          <i className="bi bi-speedometer2" aria-hidden="true" />
        </span>
        <div>
          <div className="myn-admin-cell-sub">Success Rate</div>
          <div
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: "#282c3f",
              lineHeight: 1.2,
            }}
          >
            {summary.successRate}%
          </div>
          <div
            className="myn-admin-cell-sub"
            style={{ color: rateColor, fontWeight: 600 }}
          >
            {summary.failedExecutions.toLocaleString()} failed runs
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReturnAutomationSummaryCards;