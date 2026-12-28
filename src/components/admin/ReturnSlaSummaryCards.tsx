import type { ReturnSlaMonitoringSummary } from "../../types/returnSlaMonitoring";

type ReturnSlaSummaryCardsProps = {
  summary: ReturnSlaMonitoringSummary;
};

type SummaryCard = {
  id: string;
  label: string;
  value: number;
  iconClassName: string;
  toneClassName: string;
};

const ReturnSlaSummaryCards = ({ summary }: ReturnSlaSummaryCardsProps) => {
  const cards: SummaryCard[] = [
    {
      id: "sla-records",
      label: "SLA Records",
      value: summary.totalSlaRows,
      iconClassName: "bi bi-clock-history",
      toneClassName: "is-charcoal"
    },
    {
      id: "within-sla",
      label: "Within SLA",
      value: summary.withinSlaCount,
      iconClassName: "bi bi-check-circle",
      toneClassName: "is-teal"
    },
    {
      id: "warnings",
      label: "Warnings",
      value: summary.warningCount,
      iconClassName: "bi bi-exclamation-circle",
      toneClassName: "is-amber"
    },
    {
      id: "breached",
      label: "Breached",
      value: summary.breachedCount,
      iconClassName: "bi bi-x-octagon",
      toneClassName: "is-pink"
    },
    {
      id: "escalated",
      label: "Escalated",
      value: summary.escalatedCount,
      iconClassName: "bi bi-arrow-up-circle",
      toneClassName: "is-pink"
    },
    {
      id: "completed",
      label: "Completed",
      value: summary.completedCount,
      iconClassName: "bi bi-check2-circle",
      toneClassName: "is-teal"
    },
    {
      id: "pickup-breaches",
      label: "Pickup Breaches",
      value: summary.pickupBreaches,
      iconClassName: "bi bi-truck",
      toneClassName: "is-amber"
    },
    {
      id: "qc-breaches",
      label: "QC Breaches",
      value: summary.qcBreaches,
      iconClassName: "bi bi-clipboard-check",
      toneClassName: "is-amber"
    },
    {
      id: "refund-breaches",
      label: "Refund Breaches",
      value: summary.refundBreaches,
      iconClassName: "bi bi-cash-stack",
      toneClassName: "is-pink"
    },
    {
      id: "open-escalations",
      label: "Open Escalations",
      value: summary.openEscalations,
      iconClassName: "bi bi-headset",
      toneClassName: "is-pink"
    }
  ];

  return (
    <section className="myn-admin-kpi-5-grid">
      {cards.map((card) => (
        <div className="myn-admin-kpi-compact" key={card.id}>
          <div style={{ minWidth: 0 }}>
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

export default ReturnSlaSummaryCards;