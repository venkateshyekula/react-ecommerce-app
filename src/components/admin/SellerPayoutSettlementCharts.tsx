import type {
  SellerPayoutRiskLevel,
  SellerPayoutSettlementSummary
} from "../../types/sellerPayoutSettlement";

type SellerPayoutSettlementChartsProps = {
  summary: SellerPayoutSettlementSummary;
};

const getRiskPillClass = (riskLevel: SellerPayoutRiskLevel): string => {
  if (riskLevel === "CRITICAL") {
    return "is-danger";
  }

  if (riskLevel === "HIGH") {
    return "is-warning";
  }

  if (riskLevel === "MEDIUM") {
    return "is-info";
  }

  return "is-success";
};

const SellerPayoutSettlementCharts = ({
  summary
}: SellerPayoutSettlementChartsProps) => {
  const riskCards: Array<{
    label: SellerPayoutRiskLevel;
    count: number;
  }> = [
    {
      label: "LOW",
      count: summary.lowRiskSellers
    },
    {
      label: "MEDIUM",
      count: summary.mediumRiskSellers
    },
    {
      label: "HIGH",
      count: summary.highRiskSellers
    },
    {
      label: "CRITICAL",
      count: summary.criticalRiskSellers
    }
  ];

  const settlementCards = [
    {
      label: "Pending",
      count: summary.pendingSettlements,
      pillClass: "is-warning"
    },
    {
      label: "Under Review",
      count: summary.underReviewSettlements,
      pillClass: "is-info"
    },
    {
      label: "Approved",
      count: summary.approvedSettlements,
      pillClass: "is-info"
    },
    {
      label: "Settled",
      count: summary.settledSettlements,
      pillClass: "is-success"
    },
    {
      label: "On Hold",
      count: summary.onHoldSettlements,
      pillClass: "is-danger"
    },
    {
      label: "Rejected",
      count: summary.rejectedSettlements,
      pillClass: "is-muted"
    }
  ];

  return (
    <section className="myn-admin-charts-split">
      <div className="myn-admin-panel">
        <div className="myn-admin-panel-head">
          <div>
            <h2 className="myn-admin-panel-title">Seller Payout Risk Distribution</h2>
            <p className="myn-admin-cell-sub" style={{ marginTop: 2 }}>
              Sellers grouped by payout liability risk.
            </p>
          </div>
        </div>

        <div className="myn-admin-risk-grid">
          {riskCards.map((risk) => (
            <div className="myn-admin-risk-card" key={risk.label}>
              <span className={`myn-admin-pill ${getRiskPillClass(risk.label)}`}>
                {risk.label}
              </span>
              <strong className="myn-admin-risk-value">{risk.count}</strong>
              <span className="myn-admin-risk-sub">Sellers</span>
            </div>
          ))}
        </div>
      </div>

      <div className="myn-admin-panel">
        <div className="myn-admin-panel-head">
          <div>
            <h2 className="myn-admin-panel-title">Settlement Status Overview</h2>
            <p className="myn-admin-cell-sub" style={{ marginTop: 2 }}>
              Current payout settlement status across seller accounts.
            </p>
          </div>
        </div>

        <div className="myn-admin-status-3-grid">
          {settlementCards.map((status) => (
            <div className="myn-admin-risk-card" key={status.label}>
              <span className={`myn-admin-pill ${status.pillClass}`}>
                {status.label}
              </span>
              <strong className="myn-admin-risk-value">{status.count}</strong>
              <span className="myn-admin-risk-sub">Settlements</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SellerPayoutSettlementCharts;