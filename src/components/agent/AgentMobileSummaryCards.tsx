import type { AgentMobileSummary } from "../../types/agentMobileExperience";

type AgentMobileSummaryCardsProps = {
  summary: AgentMobileSummary;
};

const AgentMobileSummaryCards = ({ summary }: AgentMobileSummaryCardsProps) => {
  const cards = [
    {
      label: "Tasks",
      value: summary.totalTasks,
      iconClassName: "bi bi-list-task",
      iconTone: "is-pink",
    },
    {
      label: "Assigned",
      value: summary.assignedTasks,
      iconClassName: "bi bi-person-check",
      iconTone: "is-info",
    },
    {
      label: "In Progress",
      value: summary.inProgressTasks,
      iconClassName: "bi bi-arrow-repeat",
      iconTone: "is-warning",
    },
    {
      label: "Reached",
      value: summary.reachedLocationTasks,
      iconClassName: "bi bi-geo-alt",
      iconTone: "is-pink",
    },
    {
      label: "Completed",
      value: summary.completedTasks,
      iconClassName: "bi bi-check-circle",
      iconTone: "is-success",
    },
    {
      label: "Failed",
      value: summary.failedTasks,
      iconClassName: "bi bi-x-circle",
      iconTone: "is-danger",
    },
    {
      label: "Proof Pending",
      value: summary.proofPendingTasks,
      iconClassName: "bi bi-camera",
      iconTone: "is-warning",
    },
    {
      label: "High Priority",
      value: summary.highPriorityTasks + summary.criticalPriorityTasks,
      subValue:
        summary.criticalPriorityTasks > 0
          ? `${summary.criticalPriorityTasks} Critical`
          : undefined,
      iconClassName: "bi bi-exclamation-triangle",
      iconTone: "is-danger",
    },
  ];

  return (
    <div className="myn-agent-kpi-4-grid">
      {cards.map((card) => (
        <div className="myn-agent-kpi" key={card.label}>
          <div className="myn-agent-kpi-head">
            <div>
              <span className="myn-agent-kpi-label">{card.label}</span>
              <strong className="myn-agent-kpi-value">{card.value}</strong>
              {card.subValue && (
                <span className="myn-agent-kpi-sub">{card.subValue}</span>
              )}
            </div>

            <span className={`myn-agent-kpi-icon ${card.iconTone}`}>
              <i className={card.iconClassName} aria-hidden="true" />
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default AgentMobileSummaryCards;