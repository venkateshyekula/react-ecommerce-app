import type { ReturnLogisticsAutomationSummary } from "../../types/returnLogisticsAutomationRule";

type ReturnLogisticsAutomationChartsProps = {
  summary: ReturnLogisticsAutomationSummary;
};

const ReturnLogisticsAutomationCharts = ({
  summary
}: ReturnLogisticsAutomationChartsProps) => {
  const total = summary.totalRules || 1;

  const statusCards = [
    {
      label: "Active Rules",
      value: summary.activeRules,
      pillClass: "is-success",
      fillClass: "is-teal",
      percentage: Math.round((summary.activeRules / total) * 100)
    },
    {
      label: "Inactive Rules",
      value: summary.inactiveRules,
      pillClass: "is-muted",
      fillClass: "is-charcoal",
      percentage: Math.round((summary.inactiveRules / total) * 100)
    },
    {
      label: "Critical Rules",
      value: summary.criticalRules,
      pillClass: "is-danger",
      fillClass: "is-danger",
      percentage: Math.round((summary.criticalRules / total) * 100)
    },
    {
      label: "High Priority",
      value: summary.highPriorityRules,
      pillClass: "is-warning",
      fillClass: "is-amber",
      percentage: Math.round((summary.highPriorityRules / total) * 100)
    }
  ];

  const operationCards = [
    {
      label: "Pickup",
      value: summary.pickupRules,
      pillClass: "is-warning"
    },
    {
      label: "QC",
      value: summary.qcRules,
      pillClass: "is-info"
    },
    {
      label: "Refund",
      value: summary.refundRules,
      pillClass: "is-success"
    },
    {
      label: "Escalation",
      value: summary.escalationRules,
      pillClass: "is-danger"
    },
    {
      label: "Warehouse",
      value: summary.warehouseRules ?? 0,
      pillClass: "is-info"
    },
    {
      label: "Support",
      value: summary.supportRules ?? 0,
      pillClass: "is-muted"
    }
  ];

  return (
    <section className="myn-admin-charts-split myn-logistics-automation-charts">
      <div className="myn-admin-panel">
        <div className="myn-admin-panel-head">
          <div>
            <h2 className="myn-admin-panel-title">Rule Status & Priority</h2>
            <p className="myn-admin-cell-sub" style={{ marginTop: 2 }}>
              Health distribution across {summary.totalRules} configured rules.
            </p>
          </div>
        </div>

        <div className="myn-admin-risk-grid">
          {statusCards.map((card) => (
            <div className="myn-admin-risk-card" key={card.label}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 6
                }}
              >
                <span className={`myn-admin-pill ${card.pillClass}`}>
                  {card.label}
                </span>
                <span className="myn-admin-cell-sub">{card.percentage}%</span>
              </div>
              <strong className="myn-admin-risk-value">{card.value}</strong>
              <div
                className="myn-admin-bar-track myn-admin-score-track"
                role="progressbar"
                aria-valuenow={card.percentage}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${card.label} percentage`}
              >
                <div
                  className={`myn-admin-bar-fill ${card.fillClass}`}
                  style={{ width: `${card.percentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="myn-admin-panel-foot">
          <span>
            Total Active: <strong>{summary.activeRules}</strong>
          </span>
          <span>
            Total Inactive: <strong>{summary.inactiveRules}</strong>
          </span>
        </div>
      </div>

      <div className="myn-admin-panel">
        <div className="myn-admin-panel-head">
          <div>
            <h2 className="myn-admin-panel-title">Operation Coverage</h2>
            <p className="myn-admin-cell-sub" style={{ marginTop: 2 }}>
              Automation rules grouped by operational domain.
            </p>
          </div>
        </div>

        <div className="myn-admin-status-3-grid">
          {operationCards.map((card) => (
            <div className="myn-admin-risk-card" key={card.label}>
              <span className={`myn-admin-pill ${card.pillClass}`}>
                {card.label}
              </span>
              <strong className="myn-admin-risk-value">{card.value}</strong>
              <span className="myn-admin-risk-sub">Rules</span>
            </div>
          ))}
        </div>

        <div className="myn-admin-panel-foot">
          <span className="myn-admin-money-pos">
            <i className="bi bi-check-circle-fill" aria-hidden="true" /> Success:{" "}
            {summary.successCount.toLocaleString()}
          </span>
          <span className="myn-admin-money-neg">
            <i className="bi bi-x-circle-fill" aria-hidden="true" /> Failure:{" "}
            {summary.failureCount.toLocaleString()}
          </span>
          <span>
            Rate: <strong>{summary.successRate}%</strong>
          </span>
        </div>
      </div>
    </section>
  );
};

export default ReturnLogisticsAutomationCharts;