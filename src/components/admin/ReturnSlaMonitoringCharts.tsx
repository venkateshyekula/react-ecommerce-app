import type {
  ReturnSlaMonitoringSummary,
  ReturnSlaRiskLevel,
  ReturnSlaStatus
} from "../../types/returnSlaMonitoring";

type ReturnSlaMonitoringChartsProps = {
  summary: ReturnSlaMonitoringSummary;
};

const getRiskPillClass = (riskLevel: ReturnSlaRiskLevel): string => {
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

const getStatusPillClass = (status: ReturnSlaStatus): string => {
  switch (status) {
    case "BREACHED":
    case "ESCALATED":
      return "is-danger";
    case "WARNING":
      return "is-warning";
    case "COMPLETED":
      return "is-muted";
    case "WITHIN_SLA":
    default:
      return "is-success";
  }
};

const ReturnSlaMonitoringCharts = ({
  summary
}: ReturnSlaMonitoringChartsProps) => {
  const riskCards: Array<{
    label: ReturnSlaRiskLevel;
    count: number;
  }> = [
    { label: "LOW", count: summary.lowRiskCount },
    { label: "MEDIUM", count: summary.mediumRiskCount },
    { label: "HIGH", count: summary.highRiskCount },
    { label: "CRITICAL", count: summary.criticalRiskCount }
  ];

  const statusCards: Array<{
    label: ReturnSlaStatus;
    count: number;
  }> = [
    { label: "WITHIN_SLA", count: summary.withinSlaCount },
    { label: "WARNING", count: summary.warningCount },
    { label: "BREACHED", count: summary.breachedCount },
    { label: "ESCALATED", count: summary.escalatedCount },
    { label: "COMPLETED", count: summary.completedCount }
  ];

  return (
    <section className="myn-admin-charts-split myn-return-sla-charts">
      <div className="myn-admin-panel">
        <div className="myn-admin-panel-head">
          <div>
            <h2 className="myn-admin-panel-title">SLA Risk Distribution</h2>
            <p className="myn-admin-cell-sub" style={{ marginTop: 2 }}>
              Return SLA records grouped by risk level.
            </p>
          </div>
        </div>

        <div className="myn-admin-risk-grid">
          {riskCards.map((risk) => (
            <div className="myn-admin-risk-card" key={risk.label}>
              <span className={`myn-admin-pill ${getRiskPillClass(risk.label)}`}>
                {risk.label}
              </span>
              <strong className="myn-admin-risk-value">
                {risk.count.toLocaleString()}
              </strong>
              <span className="myn-admin-risk-sub">Records</span>
            </div>
          ))}
        </div>
      </div>

      <div className="myn-admin-panel">
        <div className="myn-admin-panel-head">
          <div>
            <h2 className="myn-admin-panel-title">SLA Status Overview</h2>
            <p className="myn-admin-cell-sub" style={{ marginTop: 2 }}>
              Current SLA state across return operations.
            </p>
          </div>
        </div>

        <div className="myn-admin-status-3-grid">
          {statusCards.map((status) => (
            <div className="myn-admin-risk-card" key={status.label}>
              <span className={`myn-admin-pill ${getStatusPillClass(status.label)}`}>
                {status.label.replace(/_/g, " ")}
              </span>
              <strong className="myn-admin-risk-value">
                {status.count.toLocaleString()}
              </strong>
              <span className="myn-admin-risk-sub">Records</span>
            </div>
          ))}
        </div>

        <div className="myn-admin-panel-foot">
          <span>
            <i className="bi bi-speedometer2" aria-hidden="true" /> Average
            elapsed hours across operational returns:{" "}
            <strong>{summary.averageElapsedHours} hrs</strong>
          </span>
        </div>
      </div>
    </section>
  );
};

export default ReturnSlaMonitoringCharts;