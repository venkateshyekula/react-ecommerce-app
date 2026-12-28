import type { AgentPerformanceSummary } from "../../types/agentPerformance";
import "../../styles/adminPortal.css";

type AgentPerformanceSummaryCardsProps = {
  summary: AgentPerformanceSummary;
};

const AgentPerformanceSummaryCards = ({
  summary,
}: AgentPerformanceSummaryCardsProps) => {
  const cards = [
    {
      label: "Total Agents",
      value: summary.totalAgents,
      iconClassName: "bi bi-people",
      tone: "is-charcoal",
    },
    {
      label: "Active Agents",
      value: summary.activeAgents,
      iconClassName: "bi bi-person-check",
      tone: "is-teal",
    },
    {
      label: "Total Tasks",
      value: summary.totalTasks,
      iconClassName: "bi bi-list-task",
      tone: "is-charcoal",
    },
    {
      label: "Completed",
      value: summary.completedTasks,
      iconClassName: "bi bi-check-circle",
      tone: "is-teal",
    },
    {
      label: "Attempted",
      value: summary.attemptedTasks,
      iconClassName: "bi bi-exclamation-circle",
      tone: "is-amber",
    },
    {
      label: "Failed",
      value: summary.failedTasks,
      iconClassName: "bi bi-x-circle",
      tone: "is-pink",
    },
    {
      label: "Verified Proofs",
      value: summary.verifiedProofs,
      iconClassName: "bi bi-shield-check",
      tone: "is-teal",
    },
    {
      label: "Rejected Proofs",
      value: summary.rejectedProofs,
      iconClassName: "bi bi-shield-x",
      tone: "is-pink",
    },
    {
      label: "Avg Completion",
      value: `${summary.averageCompletionRate}%`,
      iconClassName: "bi bi-graph-up-arrow",
      tone: "is-pink",
    },
    {
      label: "Avg Score",
      value: summary.averagePerformanceScore,
      iconClassName: "bi bi-speedometer2",
      tone: "is-charcoal",
    },
  ];

  return (
    <div className="myn-admin-kpi-5-grid">
      {cards.map((card) => (
        <div className="myn-admin-kpi-compact" key={card.label}>
          <div>
            <p className="myn-admin-kpi-label">{card.label}</p>
            <p className="myn-admin-kpi-value">{card.value}</p>
          </div>

          <span className={`myn-admin-kpi-compact-icon ${card.tone}`}>
            <i className={card.iconClassName} aria-hidden="true" />
          </span>
        </div>
      ))}
    </div>
  );
};

export default AgentPerformanceSummaryCards;