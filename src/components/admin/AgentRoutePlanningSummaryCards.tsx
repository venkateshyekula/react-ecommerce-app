import type { AgentRoutePlanningSummary } from "../../types/agentRoutePlanning";
import "../../styles/adminPortal.css";

type AgentRoutePlanningSummaryCardsProps = {
  summary: AgentRoutePlanningSummary;
};

const AgentRoutePlanningSummaryCards = ({
  summary,
}: AgentRoutePlanningSummaryCardsProps) => {
  const cards = [
    {
      label: "Route Clusters",
      value: summary?.totalClusters ?? 0,
      iconClassName: "bi bi-diagram-3",
      tone: "is-charcoal",
    },
    {
      label: "Total Tasks",
      value: summary?.totalTasks ?? 0,
      iconClassName: "bi bi-list-task",
      tone: "is-charcoal",
    },
    {
      label: "Pickups",
      value: summary?.pickupTasks ?? 0,
      iconClassName: "bi bi-arrow-return-left",
      tone: "is-charcoal",
    },
    {
      label: "Deliveries",
      value: summary?.deliveryTasks ?? 0,
      iconClassName: "bi bi-truck",
      tone: "is-pink",
    },
    {
      label: "Unassigned",
      value: summary?.unassignedTasks ?? 0,
      iconClassName: "bi bi-person-dash",
      tone: "is-amber",
    },
    {
      label: "Assigned",
      value: summary?.assignedTasks ?? 0,
      iconClassName: "bi bi-person-check",
      tone: "is-teal",
    },
    {
      label: "High Priority",
      value: summary?.urgentTasks ?? 0,
      iconClassName: "bi bi-exclamation-triangle",
      tone: "is-pink",
    },
    {
      label: "No Suggestion",
      value: summary?.clustersWithNoAgentSuggestion ?? 0,
      iconClassName: "bi bi-question-circle",
      tone: "is-amber",
    },
  ];

  return (
    <div className="myn-admin-kpi-grid">
      {cards.map((card) => (
        <div className="myn-admin-kpi-compact" key={card.label}>
          <div>
            <p className="myn-admin-kpi-label">{card.label}</p>
            <p className="myn-admin-kpi-value">{card.value.toLocaleString()}</p>
          </div>

          <span className={`myn-admin-kpi-compact-icon ${card.tone}`}>
            <i className={card.iconClassName} aria-hidden="true" />
          </span>
        </div>
      ))}
    </div>
  );
};

export default AgentRoutePlanningSummaryCards;