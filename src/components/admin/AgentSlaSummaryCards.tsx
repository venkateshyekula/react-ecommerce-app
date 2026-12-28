import type { AgentSlaSummary } from "../../types/agentSla";
import "../../styles/adminPortal.css";

type AgentSlaSummaryCardsProps = {
  summary: AgentSlaSummary;
};

const AgentSlaSummaryCards = ({ summary }: AgentSlaSummaryCardsProps) => {
  const cards = [
    {
      label: "Total Tasks",
      value: summary.totalTasks,
      iconClassName: "bi bi-list-task",
      tone: "is-charcoal",
    },
    {
      label: "Assigned",
      value: summary.assignedTasks,
      iconClassName: "bi bi-person-check",
      tone: "is-charcoal",
    },
    {
      label: "Unassigned",
      value: summary.unassignedTasks,
      iconClassName: "bi bi-person-dash",
      tone: "is-amber",
    },
    {
      label: "Pickups",
      value: summary.pickupTasks,
      iconClassName: "bi bi-arrow-return-left",
      tone: "is-charcoal",
    },
    {
      label: "Deliveries",
      value: summary.deliveryTasks,
      iconClassName: "bi bi-truck",
      tone: "is-pink",
    },
    {
      label: "Completed",
      value: summary.completedTasks,
      iconClassName: "bi bi-check-circle",
      tone: "is-teal",
    },
    {
      label: "At Risk",
      value: summary.atRiskTasks,
      iconClassName: "bi bi-hourglass-split",
      tone: "is-amber",
    },
    {
      label: "SLA Breached",
      value: summary.breachedTasks,
      iconClassName: "bi bi-exclamation-triangle",
      tone: "is-pink",
    },
    {
      label: "Active Agents",
      value: summary.activeAgents,
      iconClassName: "bi bi-people",
      tone: "is-teal",
    },
    {
      label: "Overloaded",
      value: summary.overloadedAgents,
      iconClassName: "bi bi-speedometer2",
      tone: "is-pink",
    },
  ];

  return (
    <div className="myn-admin-kpi-5-grid">
      {cards.map((card) => (
        <div className="myn-admin-kpi-compact" key={card.label}>
          <div>
            <p className="myn-admin-kpi-label">{card.label}</p>
            <p className="myn-admin-kpi-value">{card.value ?? 0}</p>
          </div>

          <span className={`myn-admin-kpi-compact-icon ${card.tone}`}>
            <i className={card.iconClassName} />
          </span>
        </div>
      ))}
    </div>
  );
};

export default AgentSlaSummaryCards;