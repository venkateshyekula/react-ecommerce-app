import type {
  AgentPerformanceRiskLevel,
  AgentPerformanceRow,
} from "../../types/agentPerformance";
import "../../styles/adminPortal.css";

type AgentPerformanceChartsProps = {
  rows: AgentPerformanceRow[];
};

const getRiskPillClass = (riskLevel: AgentPerformanceRiskLevel): string => {
  switch (riskLevel) {
    case "CRITICAL":
      return "is-danger";
    case "POOR":
      return "is-warning";
    case "AVERAGE":
      return "is-info";
    case "GOOD":
      return "is-info";
    case "EXCELLENT":
      return "is-success";
    default:
      return "is-muted";
  }
};

const getBarTone = (score: number): string => {
  if (score < 40) {
    return "is-danger";
  }

  if (score < 60) {
    return "is-amber";
  }

  if (score < 75) {
    return "is-charcoal";
  }

  return "is-teal";
};

const AgentPerformanceCharts = ({ rows }: AgentPerformanceChartsProps) => {
  const topAgents = [...rows]
    .sort((first, second) => second.performanceScore - first.performanceScore)
    .slice(0, 5);

  const riskCounts = rows.reduce<Record<AgentPerformanceRiskLevel, number>>(
    (acc, row) => {
      if (acc[row.riskLevel] !== undefined) {
        acc[row.riskLevel] += 1;
      }
      return acc;
    },
    {
      EXCELLENT: 0,
      GOOD: 0,
      AVERAGE: 0,
      POOR: 0,
      CRITICAL: 0,
    },
  );

  return (
    <div className="myn-admin-charts-split">
      <div className="myn-admin-panel" style={{ marginBottom: 0 }}>
        <h2 className="myn-admin-panel-title" style={{ marginBottom: 4 }}>
          Top Agent Performance Scores
        </h2>
        <p className="myn-admin-page-sub" style={{ marginBottom: 16 }}>
          Top five agents ranked by performance score.
        </p>

        {topAgents.length === 0 ? (
          <div className="myn-admin-empty-box">
            No performance data available for chart.
          </div>
        ) : (
          <div className="myn-admin-bar-list">
            {topAgents.map((agent) => (
              <div key={agent.agentId || agent.agentName}>
                <div className="myn-admin-bar-head">
                  <span className="myn-admin-bar-label">{agent.agentName}</span>
                  <span className="myn-admin-bar-meta">
                    {agent.performanceScore}/100
                  </span>
                </div>

                <div
                  className="myn-admin-bar-track"
                  role="progressbar"
                  aria-valuenow={agent.performanceScore}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <span
                    className={`myn-admin-bar-fill ${getBarTone(
                      agent.performanceScore,
                    )}`}
                    style={{
                      width: `${Math.min(Math.max(agent.performanceScore, 0), 100)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="myn-admin-panel" style={{ marginBottom: 0 }}>
        <h2 className="myn-admin-panel-title" style={{ marginBottom: 4 }}>
          Risk Distribution
        </h2>
        <p className="myn-admin-page-sub" style={{ marginBottom: 16 }}>
          Count of agents by calculated risk level.
        </p>

        <div className="myn-admin-risk-grid">
          {(Object.keys(riskCounts) as AgentPerformanceRiskLevel[]).map(
            (riskLevel) => (
              <div className="myn-admin-risk-card" key={riskLevel}>
                <span className={`myn-admin-pill ${getRiskPillClass(riskLevel)}`}>
                  {riskLevel}
                </span>
                <span className="myn-admin-risk-value">
                  {riskCounts[riskLevel]}
                </span>
                <span className="myn-admin-risk-sub">Agents</span>
              </div>
            ),
          )}
        </div>
      </div>
    </div>
  );
};

export default AgentPerformanceCharts;