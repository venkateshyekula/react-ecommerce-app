import { useEffect, useMemo, useState } from "react";
import type { SellerLiabilitySummary } from "../../types/returnLossDashboard";
import { returnLossDashboardService } from "../../services/returnLossDashboardService";
import Pagination from "../common/Pagination";

type AdminSellerLiabilityTableProps = {
  sellers: SellerLiabilitySummary[];
  pageSize?: number;
};

const getRiskPillClassName = (riskLevel: string): string => {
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

const AdminSellerLiabilityTable = ({
  sellers,
  pageSize = 10,
}: AdminSellerLiabilityTableProps) => {
  const [currentPage, setCurrentPage] = useState<number>(1);

  const totalPages = Math.ceil((sellers?.length ?? 0) / pageSize);

  useEffect(() => {
    setCurrentPage(1);
  }, [sellers]);

  const paginatedSellers = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return (sellers ?? []).slice(startIndex, startIndex + pageSize);
  }, [sellers, currentPage, pageSize]);

  return (
    <div className="myn-admin-panel">
      <div className="myn-admin-panel-head">
        <div>
          <h3 className="myn-admin-panel-title">Seller Liability Summary</h3>
          <p className="myn-admin-cell-sub" style={{ marginTop: 2 }}>
            Seller-wise return impact, disputes, recovery, damaged loss, and
            risk score.
          </p>
        </div>
      </div>

      {!sellers || sellers.length === 0 ? (
        <div className="myn-admin-empty-box" style={{ margin: 16 }}>
          No seller return liability data available.
        </div>
      ) : (
        <>
          <div className="myn-admin-table-wrap">
            <table className="myn-admin-table">
              <thead>
                <tr>
                  <th>Seller</th>
                  <th>Returns</th>
                  <th>Returned Value</th>
                  <th>Disputes</th>
                  <th>Restocked</th>
                  <th>Open Box</th>
                  <th>Damaged Loss</th>
                  <th>Risk</th>
                </tr>
              </thead>

              <tbody>
                {paginatedSellers.map((seller) => (
                  <tr key={seller.sellerId}>
                    <td>
                      <div className="myn-admin-cell-main">
                        {seller.sellerName ?? "Unknown Seller"}
                      </div>
                      <div className="myn-admin-cell-sub">{seller.sellerId}</div>
                    </td>

                    <td style={{ whiteSpace: "nowrap" }}>
                      <div className="myn-admin-cell-main">
                        {seller.totalReturns ?? 0}
                      </div>
                      <div className="myn-admin-cell-sub">
                        Items: {seller.totalReturnedItems ?? 0}
                      </div>
                    </td>

                    <td style={{ whiteSpace: "nowrap", fontWeight: 600 }}>
                      {returnLossDashboardService.formatCurrency(
                        seller.totalReturnedValue ?? 0
                      )}
                    </td>

                    <td style={{ whiteSpace: "nowrap" }}>
                      <div className="myn-admin-cell-main">
                        Total: {seller.totalDisputes ?? 0}
                      </div>
                      <div className="myn-admin-cell-sub">
                        Pending: {seller.pendingDisputes ?? 0} · Approved:{" "}
                        {seller.approvedDisputes ?? 0} · Rejected:{" "}
                        {seller.rejectedDisputes ?? 0}
                      </div>
                    </td>

                    <td
                      className="myn-admin-money-pos"
                      style={{ whiteSpace: "nowrap" }}
                    >
                      {returnLossDashboardService.formatCurrency(
                        seller.restockedValue ?? 0
                      )}
                    </td>

                    <td style={{ whiteSpace: "nowrap", fontWeight: 600 }}>
                      {returnLossDashboardService.formatCurrency(
                        seller.openBoxValue ?? 0
                      )}
                    </td>

                    <td
                      className="myn-admin-money-neg"
                      style={{ whiteSpace: "nowrap" }}
                    >
                      {returnLossDashboardService.formatCurrency(
                        seller.damagedLoss ?? 0
                      )}
                    </td>

                    <td style={{ whiteSpace: "nowrap" }}>
                      <span className={getRiskPillClassName(seller.riskLevel)}>
                        {seller.riskLevel ?? "LOW"}
                      </span>
                      <div className="myn-admin-cell-sub" style={{ marginTop: 4 }}>
                        Score: {seller.riskScore ?? 0}
                      </div>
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
              totalItems={sellers.length}
              pageSize={pageSize}
              onPageChange={(page) => setCurrentPage(page)}
            />
          </div>
        </>
      )}
    </div>
  );
};

export default AdminSellerLiabilityTable;