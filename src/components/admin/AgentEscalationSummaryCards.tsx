import type { AgentEscalationSummary } from "../../types/agentEscalationReassignment";
import "../../styles/adminPortal.css";

type AgentEscalationSummaryCardsProps = {
  summary?: AgentEscalationSummary;
};

const AgentEscalationSummaryCards = ({
  summary,
}: AgentEscalationSummaryCardsProps) => {
  if (!summary) {
    return null;
  }

  const cards = [
    {
      label: "Escalation Rows",
      value: summary.totalRows,
      iconClassName: "bi bi-diagram-3",
      tone: "is-charcoal",
    },
    {
      label: "Open",
      value: summary.openEscalations,
      iconClassName: "bi bi-exclamation-circle",
      tone: "is-amber",
    },
    {
      label: "In Progress",
      value: summary.inProgressEscalations,
      iconClassName: "bi bi-hourglass-split",
      tone: "is-charcoal",
    },
    {
      label: "Reassigned",
      value: summary.reassignedEscalations,
      iconClassName: "bi bi-arrow-left-right",
      tone: "is-pink",
    },
    {
      label: "Resolved",
      value: summary.resolvedEscalations,
      iconClassName: "bi bi-check-circle",
      tone: "is-teal",
    },
    {
      label: "Critical Risk",
      value: summary.criticalRiskCount,
      iconClassName: "bi bi-exclamation-octagon",
      tone: "is-pink",
    },
    {
      label: "High Risk",
      value: summary.highRiskCount,
      iconClassName: "bi bi-shield-exclamation",
      tone: "is-amber",
    },
    {
      label: "Unavailable Agents",
      value: summary.unavailableAgents,
      iconClassName: "bi bi-person-x",
      tone: "is-pink",
    },
    {
      label: "Overloaded Agents",
      value: summary.overloadedAgents,
      iconClassName: "bi bi-person-lines-fill",
      tone: "is-amber",
    },
    {
      label: "SLA Breaches",
      value: summary.slaBreachedRows,
      iconClassName: "bi bi-clock-history",
      tone: "is-pink",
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

export default AgentEscalationSummaryCards;