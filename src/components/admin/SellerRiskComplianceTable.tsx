import { useEffect, useMemo, useState } from "react";
import Pagination from "../common/Pagination";
import { sellerRiskComplianceService } from "../../services/sellerRiskComplianceService";
import type {
  SellerComplianceRiskLevel,
  SellerComplianceStatus,
  SellerRiskComplianceRow
} from "../../types/sellerRiskCompliance";

type SellerRiskComplianceTableProps = {
  rows: SellerRiskComplianceRow[];
};

const PAGE_SIZE_OPTIONS = [5, 10, 20, 50];

const getRiskPillClass = (riskLevel: SellerComplianceRiskLevel): string => {
  switch (riskLevel) {
    case "CRITICAL":
      return "is-danger";
    case "HIGH":
      return "is-warning";
    case "MEDIUM":
      return "is-info";
    case "LOW":
    default:
      return "is-success";
  }
};

const getCompliancePillClass = (status: SellerComplianceStatus): string => {
  switch (status) {
    case "RESTRICTED":
      return "is-danger";
    case "HIGH_RISK":
      return "is-warning";
    case "WATCHLIST":
      return "is-info";
    case "COMPLIANT":
    default:
      return "is-success";
  }
};

const getRiskBarFillClass = (riskScore: number): string => {
  if (riskScore >= 85) return "is-danger";
  if (riskScore >= 65) return "is-amber";
  if (riskScore >= 40) return "is-charcoal";
  return "is-teal";
};

const SellerRiskComplianceTable = ({
  rows
}: SellerRiskComplianceTableProps) => {
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  const totalPages = Math.max(Math.ceil(rows.length / pageSize), 1);

  useEffect(() => {
    setCurrentPage((prevPage) => Math.min(prevPage, totalPages));
  }, [rows.length, pageSize, totalPages]);

  const paginatedRows = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return rows.slice(startIndex, startIndex + pageSize);
  }, [rows, currentPage, pageSize]);

  const startItem = rows.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, rows.length);

  return (
    <section className="myn-admin-panel">
      <div className="myn-admin-panel-head">
        <div>
          <h2 className="myn-admin-panel-title">
            Seller Risk + Compliance Score
          </h2>
          <p className="myn-admin-cell-sub" style={{ marginTop: 2 }}>
            Sellers ranked by return volume, QC failures, approved disputes,
            refund liability, damaged inventory value, and repeated return issues.
          </p>
        </div>
        <span className="myn-admin-pill is-muted">{rows.length} sellers</span>
      </div>

      {rows.length === 0 ? (
        <div className="myn-admin-empty-box">
          No seller risk records match the selected filters.
        </div>
      ) : (
        <>
          <div className="myn-admin-table-wrap">
            <table className="myn-admin-table">
              <thead>
                <tr>
                  <th scope="col">Seller</th>
                  <th scope="col">Returns</th>
                  <th scope="col">Refund / Liability</th>
                  <th scope="col">QC</th>
                  <th scope="col">Disputes</th>
                  <th scope="col">Damage</th>
                  <th scope="col">Risk Signals</th>
                  <th scope="col">Scores</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>

              <tbody>
                {paginatedRows.map((row) => (
                  <tr key={row.sellerId}>
                    <td>
                      <div className="myn-admin-cell-main">{row.sellerName}</div>
                      <div className="myn-admin-cell-sub">{row.sellerId}</div>
                      {row.sellerEmail && (
                        <div className="myn-admin-cell-sub">{row.sellerEmail}</div>
                      )}
                      {row.sellerPhone && (
                        <div className="myn-admin-cell-sub">{row.sellerPhone}</div>
                      )}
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
                        Refund:{" "}
                        {sellerRiskComplianceService.formatCurrency(
                          row.totalRefundAmount
                        )}
                      </div>
                      <div className="myn-admin-cell-sub myn-admin-money-neg">
                        Liability:{" "}
                        {sellerRiskComplianceService.formatCurrency(
                          row.refundLiabilityAmount
                        )}
                      </div>
                      <div className="myn-admin-cell-sub">
                        Avg:{" "}
                        {sellerRiskComplianceService.formatCurrency(
                          row.averageRefundAmount
                        )}
                      </div>
                    </td>

                    <td>
                      <div className="myn-admin-cell-main">
                        Failed: {row.qcFailedCount}
                      </div>
                      <div className="myn-admin-cell-sub">
                        Passed: {row.qcPassedCount} · Pending:{" "}
                        {row.qcPendingCount}
                      </div>
                      <div className="myn-admin-cell-sub">
                        Failure rate: {row.qcFailureRate}%
                      </div>
                    </td>

                    <td>
                      <div className="myn-admin-cell-main">
                        Raised: {row.disputesRaised}
                      </div>
                      <div className="myn-admin-cell-sub">
                        Approved: {row.disputesApproved} · Rejected:{" "}
                        {row.disputesRejected}
                      </div>
                      <div className="myn-admin-cell-sub">
                        Approval rate: {row.disputeApprovalRate}%
                      </div>
                    </td>

                    <td>
                      <div className="myn-admin-cell-main">
                        Items: {row.damagedInventoryCount}
                      </div>
                      <div className="myn-admin-cell-sub">
                        {sellerRiskComplianceService.formatCurrency(
                          row.damagedInventoryValue
                        )}
                      </div>
                    </td>

                    <td style={{ minWidth: 240 }}>
                      <ul className="myn-admin-reason-list">
                        {row.riskSignals.slice(0, 3).map((signal, index) => (
                          <li key={`${signal}-${index}`}>{signal}</li>
                        ))}
                      </ul>

                      {row.riskSignals.length > 3 && (
                        <div className="myn-admin-cell-sub" style={{ marginTop: 4 }}>
                          +{row.riskSignals.length - 3} more signal(s)
                        </div>
                      )}

                      {row.topReturnReason && (
                        <div className="myn-admin-cell-sub" style={{ marginTop: 4 }}>
                          Top reason: {row.topReturnReason}
                        </div>
                      )}

                      <div className="myn-admin-cell-sub" style={{ marginTop: 4 }}>
                        Last return:{" "}
                        {sellerRiskComplianceService.formatDateTime(
                          row.lastReturnAt
                        )}
                      </div>
                    </td>

                    <td style={{ minWidth: 140 }}>
                      <div className="myn-admin-cell-main">
                        Risk: {row.riskScore}/100
                      </div>
                      <div
                        className="myn-admin-bar-track myn-admin-score-track"
                        role="progressbar"
                        aria-valuenow={row.riskScore}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`Risk score ${row.riskScore} out of 100`}
                      >
                        <div
                          className={`myn-admin-bar-fill ${getRiskBarFillClass(
                            row.riskScore
                          )}`}
                          style={{ width: `${row.riskScore}%` }}
                        />
                      </div>

                      <div className="myn-admin-cell-sub" style={{ marginTop: 8 }}>
                        Compliance: {row.complianceScore}/100
                      </div>
                    </td>

                    <td>
                      <div>
                        <span
                          className={`myn-admin-pill ${getRiskPillClass(
                            row.riskLevel
                          )}`}
                        >
                          {row.riskLevel}
                        </span>
                      </div>

                      <div style={{ marginTop: 6 }}>
                        <span
                          className={`myn-admin-pill ${getCompliancePillClass(
                            row.complianceStatus
                          )}`}
                        >
                          {row.complianceStatus.replace(/_/g, " ")}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="myn-admin-pagination-wrap">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={rows.length}
              pageSize={pageSize}
              itemsPerPage={pageSize}
              itemsPerPageOptions={PAGE_SIZE_OPTIONS}
              startItem={startItem}
              endItem={endItem}
              onPageChange={setCurrentPage}
              onItemsPerPageChange={setPageSize}
            />
          </div>
        </>
      )}
    </section>
  );
};

export default SellerRiskComplianceTable;