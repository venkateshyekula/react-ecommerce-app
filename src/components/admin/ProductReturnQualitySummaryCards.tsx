import { productReturnQualityService } from "../../services/productReturnQualityService";
import type { ProductReturnQualitySummary } from "../../types/productReturnQuality";

type ProductReturnQualitySummaryCardsProps = {
  summary: ProductReturnQualitySummary;
};

const ProductReturnQualitySummaryCards = ({
  summary,
}: ProductReturnQualitySummaryCardsProps) => {
  const cards = [
    {
      label: "Products",
      value: summary.totalProducts,
      iconClassName: "bi bi-box-seam",
      bg: "#f5f5f6",
      color: "#282c3f",
    },
    {
      label: "Monitored",
      value: summary.monitoredProducts,
      iconClassName: "bi bi-eye",
      bg: "#f0f4ff",
      color: "#282c3f",
    },
    {
      label: "Returns",
      value: summary.totalReturns,
      iconClassName: "bi bi-arrow-return-left",
      bg: "#f0f4ff",
      color: "#282c3f",
    },
    {
      label: "Refund Impact",
      value: productReturnQualityService.formatCurrency(
        summary.totalRefundAmount
      ),
      iconClassName: "bi bi-cash-stack",
      bg: "#e6f7f4",
      color: "#03a685",
    },
    {
      label: "QC Passed",
      value: summary.qcPassedCount,
      iconClassName: "bi bi-shield-check",
      bg: "#e6f7f4",
      color: "#03a685",
    },
    {
      label: "QC Failed",
      value: summary.qcFailedCount,
      iconClassName: "bi bi-shield-x",
      bg: "#fff0f3",
      color: "#ff3f6c",
    },
    {
      label: "Damaged Stock",
      value: summary.damagedInventoryCount,
      iconClassName: "bi bi-box2-heart",
      bg: "#fff9eb",
      color: "#b77900",
    },
    {
      label: "Damage Value",
      value: productReturnQualityService.formatCurrency(
        summary.damagedInventoryValue
      ),
      iconClassName: "bi bi-exclamation-diamond",
      bg: "#fff0f3",
      color: "#ff3f6c",
    },
    {
      label: "High Risk",
      value: summary.highRiskProducts + summary.criticalRiskProducts,
      iconClassName: "bi bi-exclamation-triangle",
      bg: "#fff0f3",
      color: "#ff3f6c",
    },
    {
      label: "Repeated Reasons",
      value: summary.productsWithRepeatedReasons,
      iconClassName: "bi bi-repeat",
      bg: "#fff9eb",
      color: "#b77900",
    },
    {
      label: "High Refund Value",
      value: summary.productsWithHighRefundValue,
      iconClassName: "bi bi-wallet2",
      bg: "#fff0f3",
      color: "#ff3f6c",
    },
    {
      label: "Critical",
      value: summary.criticalRiskProducts,
      iconClassName: "bi bi-exclamation-octagon",
      bg: "#fff0f3",
      color: "#ff3f6c",
    },
  ];

  return (
    <div className="myn-admin-kpi-6-grid" style={{ marginBottom: 16 }}>
      {cards.map((card) => (
        <div className="myn-admin-kpi-compact" key={card.label}>
          <span
            className="myn-admin-kpi-compact-icon"
            style={{ background: card.bg, color: card.color }}
          >
            <i className={card.iconClassName} aria-hidden="true" />
          </span>

          <div style={{ minWidth: 0 }}>
            <div
              className="myn-admin-cell-sub"
              style={{
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {card.label}
            </div>
            <div
              style={{
                fontSize: 18,
                fontWeight: 700,
                color: "#282c3f",
                lineHeight: 1.25,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {card.value}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProductReturnQualitySummaryCards;