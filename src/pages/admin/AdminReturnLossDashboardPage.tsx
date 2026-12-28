import { useCallback, useEffect, useMemo, useState } from "react";
import AdminReturnLossBreakdownCards from "../../components/admin/AdminReturnLossBreakdownCards";
import AdminReturnLossSummaryCards from "../../components/admin/AdminReturnLossSummaryCards";
import AdminSellerLiabilityTable from "../../components/admin/AdminSellerLiabilityTable";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import { useToast } from "../../context/useToast";
import { returnLossDashboardService } from "../../services/returnLossDashboardService";
import type {
  ReturnLossDashboardData,
  ReturnLossSeverity,
} from "../../types/returnLossDashboard";

type RiskFilter = "ALL" | ReturnLossSeverity;

const riskFilterOptions = [
  { value: "ALL", label: "All Levels" },
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "CRITICAL", label: "Critical" },
];

const AdminReturnLossDashboardPage = () => {
  const { showToast } = useToast();

  const [dashboardData, setDashboardData] =
    useState<ReturnLossDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [riskFilter, setRiskFilter] = useState<RiskFilter>("ALL");
  const [searchText, setSearchText] = useState<string>("");

  const loadDashboard = useCallback(
    async (isManualRefresh = false): Promise<void> => {
      try {
        if (isManualRefresh) {
          setIsRefreshing(true);
        } else {
          setIsLoading(true);
        }

        const data = await returnLossDashboardService.getDashboardData();
        setDashboardData(data);
      } catch {
        showToast(
          "Return loss dashboard failed",
          "Unable to load return loss and seller liability dashboard.",
          "danger"
        );
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const filteredSellers = useMemo(() => {
    const sellers = dashboardData?.sellerSummaries ?? [];
    const normalizedSearch = searchText.trim().toLowerCase();

    return sellers.filter((seller) => {
      const sellerId = seller?.sellerId?.toLowerCase() ?? "";
      const sellerName = seller?.sellerName?.toLowerCase() ?? "";

      const matchesSearch =
        !normalizedSearch ||
        sellerId.includes(normalizedSearch) ||
        sellerName.includes(normalizedSearch);

      const matchesRisk =
        riskFilter === "ALL" || seller.riskLevel === riskFilter;

      return matchesSearch && matchesRisk;
    });
  }, [dashboardData, searchText, riskFilter]);

  if (isLoading) {
    return (
      <main className="myn-admin-page">
        <div className="myn-admin-panel" style={{ padding: "48px 16px" }}>
          <Loader message="Loading return loss dashboard..." />
        </div>
      </main>
    );
  }

  if (!dashboardData) {
    return (
      <main className="myn-admin-page">
        <div className="myn-admin-empty-panel">
          <EmptyState
            title="Dashboard unavailable"
            message="Return loss dashboard data could not be loaded."
            iconClassName="bi bi-graph-down-arrow"
          />
        </div>
      </main>
    );
  }

  const isFilterActive = Boolean(searchText) || riskFilter !== "ALL";

  return (
    <main className="myn-admin-page">
      <div className="myn-admin-page-head">
        <div>
          <h1 className="myn-admin-page-title">
            Return Loss + Seller Liability Dashboard
          </h1>
          <p className="myn-admin-page-sub">
            Track return financial impact, restock recovery, damaged losses,
            seller disputes, and seller-wise risk.
          </p>
        </div>

        <button
          type="button"
          className="myn-admin-btn myn-admin-btn-outline"
          disabled={isRefreshing}
          onClick={() => void loadDashboard(true)}
        >
          <i
            className={`bi bi-arrow-clockwise${isRefreshing ? " myn-admin-spin" : ""}`}
          />
          {isRefreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      <AdminReturnLossSummaryCards summary={dashboardData.summary} />

      <AdminReturnLossBreakdownCards breakdown={dashboardData.breakdown} />

      <div className="myn-admin-panel" style={{ marginBottom: 16 }}>
        <div style={{ padding: 16 }}>
          <div className="myn-admin-form-grid">
            <div className="myn-admin-col-6">
              <label htmlFor="sellerSearch" className="myn-admin-label">
                Search Seller
              </label>
              <div style={{ display: "flex", gap: 8 }}>
                <div className="myn-admin-search" style={{ flex: 1 }}>
                  <i className="bi bi-search" />
                  <input
                    id="sellerSearch"
                    type="text"
                    className="myn-admin-input"
                    value={searchText}
                    placeholder="Search seller ID or seller name..."
                    onChange={(e) => setSearchText(e.target.value)}
                  />
                </div>
                {searchText && (
                  <button
                    type="button"
                    className="myn-admin-btn myn-admin-btn-outline"
                    onClick={() => setSearchText("")}
                    aria-label="Clear search text"
                  >
                    <i className="bi bi-x-lg" />
                  </button>
                )}
              </div>
            </div>

            <div className="myn-admin-col-3">
              <label className="myn-admin-label">Risk Filter</label>
              <ResponsiveDropdown
                value={riskFilter}
                options={riskFilterOptions}
                onChange={(value) => setRiskFilter(value as RiskFilter)}
              />
            </div>

            <div
              className="myn-admin-col-3"
              style={{ display: "flex", alignItems: "flex-end", justifyContent: "flex-end" }}
            >
              <button
                type="button"
                className="myn-admin-btn myn-admin-btn-outline"
                disabled={!isFilterActive}
                onClick={() => {
                  setSearchText("");
                  setRiskFilter("ALL");
                }}
              >
                <i className="bi bi-x-circle" />
                Clear Filters
              </button>
            </div>
          </div>
        </div>
      </div>

      <AdminSellerLiabilityTable sellers={filteredSellers} />
    </main>
  );
};

export default AdminReturnLossDashboardPage;