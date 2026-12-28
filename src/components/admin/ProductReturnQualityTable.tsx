import { useEffect, useMemo, useState } from "react";
import Pagination from "../common/Pagination";
import { productReturnQualityService } from "../../services/productReturnQualityService";
import type {
  ProductQualityRiskLevel,
  ProductReturnQualityRow,
} from "../../types/productReturnQuality";

type ProductReturnQualityTableProps = {
  rows: ProductReturnQualityRow[];
};

const pageSizeOptions = [5, 10, 20, 50];

const getRiskPillClass = (riskLevel: ProductQualityRiskLevel): string => {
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

const getScoreFillClass = (score: number): string => {
  if (score >= 85) return "is-danger";
  if (score >= 65) return "is-amber";
  if (score >= 40) return "is-charcoal";
  return "is-teal";
};

const ProductReturnQualityTable = ({ rows }: ProductReturnQualityTableProps) => {
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  const totalPages = Math.max(Math.ceil(rows.length / pageSize), 1);

  useEffect(() => {
    setCurrentPage(1);
  }, [rows.length, pageSize]);

  const paginatedRows = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return rows.slice(startIndex, startIndex + pageSize);
  }, [rows, currentPage, pageSize]);

  const startItem = rows.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, rows.length);

  return (
    <div className="myn-admin-panel">
      <div className="myn-admin-panel-head">
        <div>
          <h3 className="myn-admin-panel-title">
            Product Return Quality Intelligence
          </h3>
          <p className="myn-admin-cell-sub" style={{ marginTop: 2 }}>
            Products ranked by return volume, refund exposure, QC failures,
            damaged inventory, repeated reasons, and product quality signal
            score.
          </p>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="myn-admin-empty-box" style={{ margin: 16 }}>
          No product quality records match the selected filters.
        </div>
      ) : (
        <>
          <div className="myn-admin-table-wrap">
            <table className="myn-admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Seller</th>
                  <th>Returns</th>
                  <th>Refund Exposure</th>
                  <th>QC / Damage</th>
                  <th>Reasons</th>
                  <th>Quality Signals</th>
                  <th>Score</th>
                  <th>Risk</th>
                </tr>
              </thead>

              <tbody>
                {paginatedRows.map((row) => (
                  <tr key={row.productId}>
                    <td>
                      <div className="myn-admin-cell-main">
                        {row.productName}
                      </div>
                      <div className="myn-admin-cell-sub">{row.productId}</div>
                      <div className="myn-admin-cell-sub">
                        {row.brand ?? "Brand N/A"} ·{" "}
                        {row.category ?? "Category N/A"}
                      </div>
                    </td>

                    <td>
                      <div className="myn-admin-cell-main">
                        {row.sellerName ?? "Seller N/A"}
                      </div>
                      <div className="myn-admin-cell-sub">
                        {row.sellerId ?? "N/A"}
                      </div>
                    </td>

                    <td>
                      <div className="myn-admin-cell-main">
                        Total: {row.totalReturns}
                      </div>
                      <div className="myn-admin-cell-sub">
                        Active: {row.activeReturns} · Completed:{" "}
                        {row.completedReturns}
                      </div>
                      <div className="myn-admin-cell-sub">
                        Rejected: {row.rejectedReturns} · Cancelled:{" "}
                        {row.cancelledReturns}
                      </div>
                    </td>

                    <td>
                      <div className="myn-admin-cell-main">
                        {productReturnQualityService.formatCurrency(
                          row.totalRefundAmount
                        )}
                      </div>
                      <div className="myn-admin-cell-sub">
                        Avg:{" "}
                        {productReturnQualityService.formatCurrency(
                          row.averageRefundAmount
                        )}
                      </div>
                      <div className="myn-admin-cell-sub">
                        High-value: {row.highValueReturnCount}
                      </div>
                    </td>

                    <td>
                      <div className="myn-admin-cell-main">
                        QC Passed: {row.qcPassedCount}
                      </div>
                      <div className="myn-admin-cell-sub">
                        QC Failed: {row.qcFailedCount}
                      </div>
                      <div className="myn-admin-cell-sub">
                        QC Pending: {row.qcPendingCount}
                      </div>
                      <div className="myn-admin-cell-sub">
                        Damaged: {row.damagedInventoryCount} ·{" "}
                        {productReturnQualityService.formatCurrency(
                          row.damagedInventoryValue
                        )}
                      </div>
                    </td>

                    <td style={{ minWidth: 180 }}>
                      {row.repeatedReasons.length > 0 ? (
                        <ul className="myn-admin-reason-list">
                          {row.repeatedReasons
                            .slice(0, 3)
                            .map((reason, index) => (
                              <li key={`${row.productId}-reason-${index}`}>
                                {reason}
                              </li>
                            ))}
                        </ul>
                      ) : (
                        <span className="myn-admin-cell-sub">None</span>
                      )}

                      {row.topReturnReason ? (
                        <div className="myn-admin-cell-sub" style={{ marginTop: 4 }}>
                          Top: {row.topReturnReason}
                        </div>
                      ) : null}
                    </td>

                    <td style={{ minWidth: 260 }}>
                      <ul className="myn-admin-reason-list">
                        {row.qualitySignals.slice(0, 3).map((signal, index) => (
                          <li key={`${row.productId}-signal-${index}`}>
                            {signal}
                          </li>
                        ))}
                      </ul>

                      {row.qualitySignals.length > 3 ? (
                        <div className="myn-admin-cell-sub" style={{ marginTop: 4 }}>
                          +{row.qualitySignals.length - 3} more signal(s)
                        </div>
                      ) : null}

                      <div className="myn-admin-cell-sub" style={{ marginTop: 4 }}>
                        Last return:{" "}
                        {productReturnQualityService.formatDateTime(
                          row.lastReturnAt
                        )}
                      </div>
                    </td>

                    <td style={{ minWidth: 120 }}>
                      <div className="myn-admin-cell-main">
                        {row.riskScore}/100
                      </div>
                      <div
                        className="myn-admin-score-track"
                        role="progressbar"
                        aria-label={`Risk score ${row.riskScore}`}
                        aria-valuenow={row.riskScore}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        style={{ marginTop: 6 }}
                      >
                        <div
                          className={`myn-admin-bar-fill ${getScoreFillClass(
                            row.riskScore
                          )}`}
                          style={{ width: `${row.riskScore}%` }}
                        />
                      </div>
                    </td>

                    <td>
                      <span className={getRiskPillClass(row.riskLevel)}>
                        {row.riskLevel}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="myn-admin-panel-foot">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={rows.length}
              pageSize={pageSize}
              itemsPerPage={pageSize}
              itemsPerPageOptions={pageSizeOptions}
              startItem={startItem}
              endItem={endItem}
              onPageChange={setCurrentPage}
              onItemsPerPageChange={(nextPageSize: number) => {
                setPageSize(nextPageSize);
                setCurrentPage(1);
              }}
            />
          </div>
        </>
      )}
    </div>
  );
};

export default ProductReturnQualityTable;