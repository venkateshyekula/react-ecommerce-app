import type { ReturnLogisticsAutomationSummary } from "../../types/returnLogisticsAutomationRule";

type ReturnLogisticsAutomationSummaryCardsProps = {
  summary: ReturnLogisticsAutomationSummary;
};

const ReturnLogisticsAutomationSummaryCards = ({
  summary
}: ReturnLogisticsAutomationSummaryCardsProps) => {
  const cards = [
    {
      label: "Total Rules",
      value: summary.totalRules,
      iconClassName: "bi bi-sliders",
      toneClassName: "is-charcoal"
    },
    {
      label: "Active",
      value: summary.activeRules,
      iconClassName: "bi bi-check-circle",
      toneClassName: "is-teal"
    },
    {
      label: "Inactive",
      value: summary.inactiveRules,
      iconClassName: "bi bi-pause-circle",
      toneClassName: "is-charcoal"
    },
    {
      label: "Critical",
      value: summary.criticalRules,
      iconClassName: "bi bi-exclamation-triangle",
      toneClassName: "is-pink"
    },
    {
      label: "Executions",
      value: summary.totalExecutions.toLocaleString(),
      iconClassName: "bi bi-lightning-charge",
      toneClassName: "is-charcoal"
    },
    {
      label: "Success Rate",
      value: `${summary.successRate}%`,
      iconClassName: "bi bi-graph-up",
      toneClassName: "is-teal"
    },
    {
      label: "Pickup Rules",
      value: summary.pickupRules,
      iconClassName: "bi bi-truck",
      toneClassName: "is-amber"
    },
    {
      label: "QC Rules",
      value: summary.qcRules,
      iconClassName: "bi bi-clipboard-check",
      toneClassName: "is-charcoal"
    },
    {
      label: "Refund Rules",
      value: summary.refundRules,
      iconClassName: "bi bi-cash-stack",
      toneClassName: "is-teal"
    },
    {
      label: "Escalation Rules",
      value: summary.escalationRules,
      iconClassName: "bi bi-arrow-up-circle",
      toneClassName: "is-pink"
    }
  ];

  return (
    <section className="myn-admin-kpi-5-grid">
      {cards.map((card) => (
        <div className="myn-admin-kpi-compact" key={card.label}>
          <div>
            <span className="myn-admin-cell-sub">{card.label}</span>
            <strong
              className="myn-admin-cell-main"
              style={{ display: "block", marginTop: 4, fontSize: 16 }}
            >
              {card.value}
            </strong>
          </div>

          <span
            className={`myn-admin-kpi-compact-icon myn-admin-kpi-icon ${card.toneClassName}`}
            aria-hidden="true"
          >
            <i className={card.iconClassName} />
          </span>
        </div>
      ))}
    </section>
  );
};

export default ReturnLogisticsAutomationSummaryCards;