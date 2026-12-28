import type { FC } from "react";
import "../../styles/sellerPortal.css";

type SellerReturnDashboardSummaryProps = {
  totalReturns: number;
  totalItems: number;
  totalReturnValue: string;
  disputeEligibleCount: number;
  disputesRaisedCount: number;
  qcPendingCount: number;
  qcFailedCount: number;
  restockReadyCount: number;
};

type SummaryTileItem = {
  label: string;
  value: string;
  iconClassName: string;
  toneClass: string;
};

const SellerReturnDashboardSummary: FC<SellerReturnDashboardSummaryProps> = ({
  totalReturns,
  totalItems,
  totalReturnValue,
  disputeEligibleCount,
  disputesRaisedCount,
  qcPendingCount,
  qcFailedCount,
  restockReadyCount,
}) => {
  const summaryItems: SummaryTileItem[] = [
    {
      label: "Total Returns",
      value: String(totalReturns),
      iconClassName: "bi bi-arrow-return-left",
      toneClass: "is-pink",
    },
    {
      label: "Returned Items",
      value: String(totalItems),
      iconClassName: "bi bi-box-seam",
      toneClass: "",
    },
    {
      label: "Return Value",
      value: totalReturnValue,
      iconClassName: "bi bi-cash-stack",
      toneClass: "is-success",
    },
    {
      label: "Dispute Eligible",
      value: String(disputeEligibleCount),
      iconClassName: "bi bi-shield-exclamation",
      toneClass: "is-warning",
    },
    {
      label: "Disputes Raised",
      value: String(disputesRaisedCount),
      iconClassName: "bi bi-shield-check",
      toneClass: "is-danger",
    },
    {
      label: "QC Pending",
      value: String(qcPendingCount),
      iconClassName: "bi bi-hourglass-split",
      toneClass: "",
    },
    {
      label: "QC Failed",
      value: String(qcFailedCount),
      iconClassName: "bi bi-x-circle",
      toneClass: "is-danger",
    },
    {
      label: "Restock Ready",
      value: String(restockReadyCount),
      iconClassName: "bi bi-box-arrow-in-down",
      toneClass: "is-success",
    },
  ];

  return (
    <div className="myn-seller-kpi-grid" style={{ marginBottom: 0 }}>
      {summaryItems.map((item) => (
        <div className="myn-seller-kpi" key={item.label}>
          <div>
            <p className="myn-seller-kpi-label">{item.label}</p>
            <strong className="myn-seller-kpi-value">{item.value}</strong>
          </div>

          <span
            className={`myn-seller-kpi-icon ${item.toneClass}`}
            aria-hidden="true"
          >
            <i className={item.iconClassName} />
          </span>
        </div>
      ))}
    </div>
  );
};

export default SellerReturnDashboardSummary;