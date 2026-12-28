import { useMemo } from "react";
import { sellerRiskComplianceService } from "../../services/sellerRiskComplianceService";
import type { SellerRiskComplianceSummary } from "../../types/sellerRiskCompliance";

type SellerRiskComplianceSummaryCardsProps = {
  summary: SellerRiskComplianceSummary;
};

type SummaryCard = {
  label: string;
  value: string | number;
  iconClassName: string;
  toneClassName: string;
};

const SellerRiskComplianceSummaryCards = ({
  summary
}: SellerRiskComplianceSummaryCardsProps) => {
  const cards: SummaryCard[] = useMemo(
    () => [
      {
        label: "Sellers",
        value: summary.totalSellers,
        iconClassName: "bi bi-shop-window",
        toneClassName: "is-charcoal"
      },
      {
        label: "Returns",
        value: summary.totalReturns,
        iconClassName: "bi bi-arrow-return-left",
        toneClassName: "is-charcoal"
      },
      {
        label: "Refund Liability",
        value: sellerRiskComplianceService.formatCurrency(
          summary.totalRefundLiability
        ),
        iconClassName: "bi bi-cash-stack",
        toneClassName: "is-pink"
      },
      {
        label: "Damage Value",
        value: sellerRiskComplianceService.formatCurrency(
          summary.totalDamagedInventoryValue
        ),
        iconClassName: "bi bi-box-seam",
        toneClassName: "is-amber"
      },
      {
        label: "Disputes",
        value: summary.totalDisputes,
        iconClassName: "bi bi-shield-exclamation",
        toneClassName: "is-amber"
      },
      {
        label: "Approved Disputes",
        value: summary.approvedDisputes,
        iconClassName: "bi bi-check-circle",
        toneClassName: "is-pink"
      },
      {
        label: "QC Failed",
        value: summary.qcFailedCount,
        iconClassName: "bi bi-clipboard-x",
        toneClassName: "is-pink"
      },
      {
        label: "QC Passed",
        value: summary.qcPassedCount,
        iconClassName: "bi bi-clipboard-check",
        toneClassName: "is-teal"
      },
      {
        label: "High Risk",
        value: summary.highRiskSellers + summary.criticalRiskSellers,
        iconClassName: "bi bi-graph-up-arrow",
        toneClassName: "is-pink"
      },
      {
        label: "Watchlist",
        value: summary.watchlistSellers,
        iconClassName: "bi bi-eye",
        toneClassName: "is-amber"
      },
      {
        label: "Restricted",
        value: summary.restrictedSellers,
        iconClassName: "bi bi-slash-circle",
        toneClassName: "is-pink"
      }
    ],
    [summary]
  );

  return (
    <section className="myn-admin-kpi-6-grid">
      {cards.map((card) => (
        <div className="myn-admin-kpi-compact" key={card.label}>
          <div style={{ minWidth: 0 }}>
            <span className="myn-admin-cell-sub">{card.label}</span>
            <strong
              className="myn-admin-cell-main"
              style={{
                display: "block",
                marginTop: 4,
                fontSize: 15,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap"
              }}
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

export default SellerRiskComplianceSummaryCards;