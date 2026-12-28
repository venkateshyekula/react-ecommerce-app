import type { AgentGeoTrackingSummary } from "../../types/agentGeoTracking";
import "../../styles/adminPortal.css";

type AgentGeoTrackingSummaryCardsProps = {
  summary: AgentGeoTrackingSummary;
};

const AgentGeoTrackingSummaryCards = ({
  summary,
}: AgentGeoTrackingSummaryCardsProps) => {
  const avgAge = Number.isFinite(summary.averageLocationAgeMinutes)
    ? summary.averageLocationAgeMinutes
    : 0;

  const cards = [
    {
      label: "Tasks",
      value: summary.totalRows ?? 0,
      iconClassName: "bi bi-list-task",
      tone: "is-charcoal",
    },
    {
      label: "Live",
      value: summary.liveTrackingRows ?? 0,
      iconClassName: "bi bi-broadcast",
      tone: "is-teal",
    },
    {
      label: "Stale",
      value: summary.staleTrackingRows ?? 0,
      iconClassName: "bi bi-clock-history",
      tone: "is-amber",
    },
    {
      label: "No Location",
      value: summary.noLocationRows ?? 0,
      iconClassName: "bi bi-geo-alt",
      tone: "is-pink",
    },
    {
      label: "Active Agents",
      value: summary.activeAgents ?? 0,
      iconClassName: "bi bi-person-check",
      tone: "is-teal",
    },
    {
      label: "Breached",
      value: summary.breachedTasks ?? 0,
      iconClassName: "bi bi-exclamation-octagon",
      tone: "is-pink",
    },
    {
      label: "High Risk",
      value: (summary.highRiskRows ?? 0) + (summary.criticalRiskRows ?? 0),
      iconClassName: "bi bi-shield-exclamation",
      tone: "is-amber",
    },
    {
      label: "Avg Age",
      value: `${avgAge}m`,
      iconClassName: "bi bi-stopwatch",
      tone: "is-charcoal",
    },
  ];

  return (
    <div className="myn-admin-kpi-grid">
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

export default AgentGeoTrackingSummaryCards;