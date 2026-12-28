import React from "react";
import Pagination from "../common/Pagination";
import {
  ReturnFraudInvestigationStatus,
  ReturnFraudPatternRecord,
  ReturnFraudRiskLevel,
  returnFraudPatternTypeLabels,
} from "../../types/returnFraudPattern";

interface ReturnFraudIntelligenceTableProps {
  records: ReturnFraudPatternRecord[];
  loading: boolean;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onViewPattern: (record: ReturnFraudPatternRecord) => void;
}

const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);
};

const formatDateTime = (value?: string): string => {
  if (!value) return "N/A";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "N/A";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getRiskPillClass = (riskLevel: ReturnFraudRiskLevel): string => {
  switch (riskLevel) {
    case "CRITICAL":
      return "myn-admin-pill is-danger";
    case "HIGH":
      return "myn-admin-pill is-warning";
    case "MEDIUM":
      return "myn-admin-pill is-info";
    case "LOW":
    default:
      return "myn-admin-pill is-success";
  }
};

const getStatusPillClass = (
  status: ReturnFraudInvestigationStatus
): string => {
  switch (status) {
    case "ESCALATED":
      return "myn-admin-pill is-danger";
    case "ACTION_REQUIRED":
      return "myn-admin-pill is-warning";
    case "UNDER_REVIEW":
      return "myn-admin-pill is-info";
    case "CLEARED":
      return "myn-admin-pill is-success";
    case "AUTO_FLAGGED":
    default:
      return "myn-admin-pill is-muted";
  }
};

const ReturnFraudIntelligenceTable: React.FC<
  ReturnFraudIntelligenceTableProps
> = ({
  records,
  loading,
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  onViewPattern,
}) => {
  return (
    <div className="myn-admin-panel">
      <div className="myn-admin-panel-head">
        <div>
          <h3 className="myn-admin-panel-title">Fraud Pattern Records</h3>
          <p className="myn-admin-cell-sub" style={{ marginTop: 2 }}>
            Showing {totalItems} detected fraud pattern records
          </p>
        </div>
      </div>

      <div className="myn-admin-table-wrap">
        <table className="myn-admin-table">
          <thead>
            <tr>
              <th style={{ minWidth: 180 }}>Customer</th>
              <th>Returns</th>
              <th>Refund Exposure</th>
              <th style={{ minWidth: 180 }}>Pattern Types</th>
              <th>Risk</th>
              <th>Status</th>
              <th style={{ maxWidth: 150 }}>Linked Seller</th>
              <th style={{ maxWidth: 150 }}>Product</th>
              <th>Last Return</th>
              <th style={{ textAlign: "right" }}>Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={10} className="myn-admin-empty-cell">
                  <i
                    className="bi bi-arrow-clockwise myn-admin-spin"
                    style={{ marginRight: 8 }}
                  />
                  Loading return fraud pattern intelligence...
                </td>
              </tr>
            ) : records.length === 0 ? (
              <tr>
                <td colSpan={10} className="myn-admin-empty-cell">
                  No return fraud patterns found.
                </td>
              </tr>
            ) : (
              records.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div
                      className="myn-admin-cell-main"
                      style={{
                        maxWidth: 180,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {item.customerName}
                    </div>
                    <div
                      className="myn-admin-cell-sub"
                      style={{
                        maxWidth: 180,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {item.customerEmail || item.customerId}
                    </div>
                  </td>

                  <td>
                    <div className="myn-admin-cell-main">{item.totalReturns}</div>
                    <div className="myn-admin-cell-sub">
                      Orders: {item.totalOrders}
                    </div>
                  </td>

                  <td>
                    <span className="myn-admin-cell-main">
                      {formatCurrency(item.totalRefundAmount)}
                    </span>
                  </td>

                  <td>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 4,
                        alignItems: "flex-start",
                      }}
                    >
                      {item.patternTypes.slice(0, 2).map((type) => (
                        <span
                          key={type}
                          className="myn-admin-pill is-muted"
                          style={{
                            maxWidth: 180,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {returnFraudPatternTypeLabels[type] ||
                            type.replace(/_/g, " ")}
                        </span>
                      ))}

                      {item.patternTypes.length > 2 && (
                        <span className="myn-admin-cell-sub">
                          +{item.patternTypes.length - 2} more
                        </span>
                      )}
                    </div>
                  </td>

                  <td>
                    <span className={getRiskPillClass(item.riskLevel)}>
                      {item.riskLevel}
                    </span>
                    <div className="myn-admin-cell-sub" style={{ marginTop: 4 }}>
                      Score {item.fraudScore}
                    </div>
                  </td>

                  <td>
                    <span
                      className={getStatusPillClass(item.investigationStatus)}
                    >
                      {item.investigationStatus.replace(/_/g, " ")}
                    </span>
                  </td>

                  <td>
                    <div
                      style={{
                        maxWidth: 140,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                      title={item.sellerName}
                    >
                      {item.sellerName || "N/A"}
                    </div>
                  </td>

                  <td>
                    <div
                      style={{
                        maxWidth: 140,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                      title={item.productName}
                    >
                      {item.productName || "N/A"}
                    </div>
                  </td>

                  <td style={{ whiteSpace: "nowrap", fontSize: 12.5 }}>
                    {formatDateTime(item.lastReturnDate)}
                  </td>

                  <td style={{ textAlign: "right" }}>
                    <button
                      type="button"
                      className="myn-admin-action-btn is-charcoal"
                      onClick={() => onViewPattern(item)}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="myn-admin-panel-foot">
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={pageSize}
          onPageChange={onPageChange}
        />
      </div>
    </div>
  );
};

export default ReturnFraudIntelligenceTable;