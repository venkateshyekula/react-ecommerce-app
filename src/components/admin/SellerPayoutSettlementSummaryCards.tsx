import { sellerPayoutSettlementService } from "../../services/sellerPayoutSettlementService";
import type { SellerPayoutSettlementSummary } from "../../types/sellerPayoutSettlement";

type SellerPayoutSettlementSummaryCardsProps = {
  summary: SellerPayoutSettlementSummary;
};

type KpiItem = {
  label: string;
  value: string | number;
  iconClassName: string;
  toneClassName: string;
};

const SellerPayoutSettlementSummaryCards = ({
  summary
}: SellerPayoutSettlementSummaryCardsProps) => {
  const cards: KpiItem[] = [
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
      label: "Refund Amount",
      value: sellerPayoutSettlementService.formatCurrency(
        summary.totalRefundAmount
      ),
      iconClassName: "bi bi-cash",
      toneClassName: "is-teal"
    },
    {
      label: "Seller Liability",
      value: sellerPayoutSettlementService.formatCurrency(
        summary.totalSellerLiabilityAmount
      ),
      iconClassName: "bi bi-exclamation-triangle",
      toneClassName: "is-pink"
    },
    {
      label: "Damage Value",
      value: sellerPayoutSettlementService.formatCurrency(
        summary.totalDamagedInventoryValue
      ),
      iconClassName: "bi bi-box-seam",
      toneClassName: "is-amber"
    },
    {
      label: "Payout Adjustment",
      value: sellerPayoutSettlementService.formatCurrency(
        summary.totalPayoutAdjustmentAmount
      ),
      iconClassName: "bi bi-wallet2",
      toneClassName: "is-pink"
    },
    {
      label: "Pending",
      value: summary.pendingSettlements,
      iconClassName: "bi bi-hourglass-split",
      toneClassName: "is-amber"
    },
    {
      label: "On Hold",
      value: summary.onHoldSettlements,
      iconClassName: "bi bi-pause-circle",
      toneClassName: "is-pink"
    },
    {
      label: "Settled",
      value: summary.settledSettlements,
      iconClassName: "bi bi-check-circle",
      toneClassName: "is-teal"
    },
    {
      label: "High Risk",
      value: summary.highRiskSellers + summary.criticalRiskSellers,
      iconClassName: "bi bi-shield-exclamation",
      toneClassName: "is-pink"
    }
  ];

  return (
    <section className="myn-admin-kpi-5-grid">
      {cards.map((card) => (
        <div className="myn-admin-kpi-compact" key={card.label}>
          <div>
            <span className="myn-admin-cell-sub">{card.label}</span>
            <strong className="myn-admin-cell-main" style={{ display: "block", marginTop: 4, fontSize: 16 }}>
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

export default SellerPayoutSettlementSummaryCards;