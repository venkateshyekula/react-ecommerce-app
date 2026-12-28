import type {
  AgentEscalationRiskLevel,
  AgentEscalationStatus,
  AgentEscalationSummary,
} from "../../types/agentEscalationReassignment";
import "../../styles/adminPortal.css";

type AgentEscalationChartsProps = {
  summary?: AgentEscalationSummary;
};

const getRiskPillClass = (risk: AgentEscalationRiskLevel): string => {
  switch (risk) {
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

const getRiskBarTone = (risk: AgentEscalationRiskLevel): string => {
  switch (risk) {
    case "CRITICAL":
      return "is-danger";
    case "HIGH":
      return "is-amber";
    case "MEDIUM":
      return "is-charcoal";
    case "LOW":
      return "is-teal";
    default:
      return "is-charcoal";
  }
};

const getStatusPillClass = (status: AgentEscalationStatus): string => {
  switch (status) {
    case "OPEN":
      return "is-warning";
    case "ESCALATED":
      return "is-danger";
    case "REASSIGNED":
      return "is-info";
    case "RESOLVED":
      return "is-success";
    case "CANCELLED":
      return "is-muted";
    default:
      return "is-info";
  }
};

const AgentEscalationCharts = ({ summary }: AgentEscalationChartsProps) => {
  if (!summary) {
    return null;
  }

  const totalRows = summary.totalRows || 1;

  const riskCards: Array<{ label: AgentEscalationRiskLevel; count: number }> = [
    { label: "CRITICAL", count: summary.criticalRiskCount },
    { label: "HIGH", count: summary.highRiskCount },
    { label: "MEDIUM", count: summary.mediumRiskCount },
    { label: "LOW", count: summary.lowRiskCount },
  ];

  const statusCards: Array<{ label: AgentEscalationStatus; count: number }> = [
    { label: "OPEN", count: summary.openEscalations },
    { label: "IN_PROGRESS", count: summary.inProgressEscalations },
    { label: "REASSIGNED", count: summary.reassignedEscalations },
    { label: "RESOLVED", count: summary.resolvedEscalations },
    { label: "CANCELLED", count: summary.cancelledEscalations },
  ];

  return (
    <div className="myn-admin-two-col">
      <div className="myn-admin-panel" style={{ marginBottom: 0 }}>
        <div className="myn-admin-panel-head" style={{ marginBottom: 6 }}>
          <h2 className="myn-admin-panel-title">Agent Escalation Risk</h2>
          <span className="myn-admin-chip">Total: {summary.totalRows}</span>
        </div>
        <p className="myn-admin-page-sub" style={{ marginBottom: 14 }}>
          Distribution of escalation items by priority level.
        </p>

        <div className="myn-admin-stacked-bar">
          {riskCards.map((risk) => {
            const percent = Math.round((risk.count / totalRows) * 100);
            if (percent === 0) return null;
            return (
              <span
                key={risk.label}
                className={`myn-admin-stacked-seg ${getRiskBarTone(risk.label)}`}
                style={{ width: `${percent}%` }}
                title={`${risk.label}: ${risk.count} (${percent}%)`}
              />
            );
          })}
        </div>

        <div className="myn-admin-risk-grid">
          {riskCards.map((risk) => {
            const percent = Math.round((risk.count / totalRows) * 100);
            return (
              <div className="myn-admin-risk-card" key={risk.label}>
                <div
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8,
                  }}
                >
                  <span
                    className={`myn-admin-pill ${getRiskPillClass(risk.label)}`}
                  >
                    {risk.label}
                  </span>
                  <span className="myn-admin-risk-sub">{percent}%</span>
                </div>
                <span className="myn-admin-risk-value">{risk.count}</span>
                <span className="myn-admin-risk-sub">Rows</span>
              </div>
            );
          })}
        </div>
      </div>

      <div
        className="myn-admin-panel"
        style={{
          marginBottom: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div>
          <div className="myn-admin-panel-head" style={{ marginBottom: 6 }}>
            <h2 className="myn-admin-panel-title">
              Escalation Status Overview
            </h2>
            <span className="myn-admin-chip">
              Avg Time: {summary.averageElapsedHours} hrs
            </span>
          </div>
          <p className="myn-admin-page-sub" style={{ marginBottom: 14 }}>
            Current status across reassignment and escalation workflows.
          </p>

          <div
            className="myn-admin-zone-grid"
            style={{
              gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
            }}
          >
            {statusCards.map((status) => {
              const percent = Math.round((status.count / totalRows) * 100);
              return (
                <div className="myn-admin-risk-card" key={status.label}>
                  <div
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 8,
                    }}
                  >
                    <span
                      className={`myn-admin-pill ${getStatusPillClass(
                        status.label,
                      )}`}
                    >
                      {status.label.replace(/_/g, " ")}
                    </span>
                    <span className="myn-admin-risk-sub">{percent}%</span>
                  </div>
                  <span className="myn-admin-risk-value">{status.count}</span>
                  <span className="myn-admin-risk-sub">Records</span>
                </div>
              );
            })}
          </div>
        </div>

        <div
          style={{
            marginTop: 16,
            paddingTop: 12,
            borderTop: "1px solid #eaeaec",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 12,
            color: "#7e818c",
          }}
        >
          <span>
            <i className="bi bi-clock-history me-1" aria-hidden="true" />
            Average elapsed time per task
          </span>
          <strong style={{ color: "#282c3f" }}>
            {summary.averageElapsedHours} Hours
          </strong>
        </div>
      </div>
    </div>
  );
};

export default AgentEscalationCharts;