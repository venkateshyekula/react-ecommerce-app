import { useCallback, useEffect, useMemo, useState } from "react";
import ReturnAnalyticsCharts from "../../components/admin/ReturnRiskDistributionCharts";
import ReturnAnalyticsRiskTables from "../../components/admin/ReturnRiskIntelligenceTable";
import ReturnAnalyticsSummaryCards from "../../components/admin/ReturnAnalyticsSummaryCards";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import { useToast } from "../../context/useToast";
import { returnAnalyticsService } from "../../services/returnAnalyticsRiskService";
import type {
  CustomerReturnRiskRow,
  ProductReturnRiskRow,
  ReturnAnalyticsDashboardData,
  ReturnAnalyticsRiskLevel,
  SellerReturnRiskRow
} from "../../types/returnAnalyticsRisk";

type RiskFilter = "ALL" | ReturnAnalyticsRiskLevel;

const RISK_FILTER_OPTIONS = [
  { value: "ALL", label: "All" },
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "CRITICAL", label: "Critical" }
];

const AdminReturnAnalyticsPage = () => {
  const { showToast } = useToast();

  const [dashboardData, setDashboardData] =
    useState<ReturnAnalyticsDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchText, setSearchText] = useState<string>("");
  const [riskFilter, setRiskFilter] = useState<RiskFilter>("ALL");

  const loadDashboard = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);

      const data = await returnAnalyticsService.getDashboardData();

      setDashboardData(data);
    } catch {
      showToast(
        "Return analytics failed",
        "Unable to load return analytics and fraud risk dashboard.",
        "danger"
      );
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const filteredCustomerRows = useMemo(() => {
    const rows: CustomerReturnRiskRow[] = dashboardData?.customerRiskRows ?? [];
    const normalizedSearch = searchText.trim().toLowerCase();

    return rows.filter((row: CustomerReturnRiskRow) => {
      const matchesRisk = riskFilter === "ALL" || row.riskLevel === riskFilter;

      if (!matchesRisk) return false;
      if (!normalizedSearch) return true;

      const fields = [
        row.userId,
        row.customerName,
        row.customerEmail,
        row.riskLevel
      ];

      return fields.some((field) =>
        field ? field.toLowerCase().includes(normalizedSearch) : false
      );
    });
  }, [dashboardData, searchText, riskFilter]);

  const filteredProductRows = useMemo(() => {
    const rows: ProductReturnRiskRow[] = dashboardData?.productRiskRows ?? [];
    const normalizedSearch = searchText.trim().toLowerCase();

    return rows.filter((row: ProductReturnRiskRow) => {
      const matchesRisk = riskFilter === "ALL" || row.riskLevel === riskFilter;

      if (!matchesRisk) return false;
      if (!normalizedSearch) return true;

      const fields = [
        row.productId,
        row.productName,
        row.brand,
        row.category,
        row.sellerId,
        row.sellerName,
        row.riskLevel
      ];

      return fields.some((field) =>
        field ? field.toLowerCase().includes(normalizedSearch) : false
      );
    });
  }, [dashboardData, searchText, riskFilter]);

  const filteredSellerRows = useMemo(() => {
    const rows: SellerReturnRiskRow[] = dashboardData?.sellerRiskRows ?? [];
    const normalizedSearch = searchText.trim().toLowerCase();

    return rows.filter((row: SellerReturnRiskRow) => {
      const matchesRisk = riskFilter === "ALL" || row.riskLevel === riskFilter;

      if (!matchesRisk) return false;
      if (!normalizedSearch) return true;

      const fields = [row.sellerId, row.sellerName, row.riskLevel];

      return fields.some((field) =>
        field ? field.toLowerCase().includes(normalizedSearch) : false
      );
    });
  }, [dashboardData, searchText, riskFilter]);

  const handleClearFilters = (): void => {
    setSearchText("");
    setRiskFilter("ALL");
  };

  if (isLoading) {
    return (
      <main className="myn-admin-page">
        <div className="myn-admin-panel myn-admin-empty-panel">
          <Loader message="Loading return analytics dashboard..." />
        </div>
      </main>
    );
  }

  if (!dashboardData) {
    return (
      <main className="myn-admin-page">
        <div className="myn-admin-panel myn-admin-empty-panel">
          <EmptyState
            title="Return analytics unavailable"
            message="Return analytics dashboard could not be loaded."
            iconClassName="bi bi-graph-up-arrow"
          />
          <div style={{ marginTop: 16 }}>
            <button
              type="button"
              className="myn-admin-btn myn-admin-btn-primary"
              onClick={() => void loadDashboard()}
            >
              <i className="bi bi-arrow-clockwise" aria-hidden="true" />
              Retry Loading
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="myn-admin-page">
      <header className="myn-admin-page-head">
        <div>
          <h1 className="myn-admin-page-title">
            Return Analytics + Fraud Risk Intelligence
          </h1>
          <p className="myn-admin-page-sub">
            Monitor return trends, refund exposure, QC failures, seller risk,
            product quality risk, and customer return abuse signals.
          </p>
        </div>

        <button
          type="button"
          className="myn-admin-btn myn-admin-btn-outline"
          disabled={isLoading}
          onClick={() => void loadDashboard()}
        >
          <i className="bi bi-arrow-clockwise" aria-hidden="true" />
          Refresh
        </button>
      </header>

      <ReturnAnalyticsSummaryCards summary={dashboardData.summary} />

      <ReturnAnalyticsCharts reasonTrends={dashboardData.reasonTrends} />

      <section className="myn-admin-panel">
        <div className="myn-admin-filter-grid">
          <div className="myn-admin-col-6">
            <label htmlFor="analytics-search-input" className="myn-admin-label">
              Search
            </label>
            <input
              id="analytics-search-input"
              type="search"
              className="myn-admin-input"
              value={searchText}
              placeholder="Search customer, product, seller, brand, category..."
              onChange={(event) => setSearchText(event.target.value)}
            />
          </div>

          <div className="myn-admin-col-4">
            <label className="myn-admin-label">Risk Level</label>
            <ResponsiveDropdown
              value={riskFilter}
              options={RISK_FILTER_OPTIONS}
              placeholder="All"
              ariaLabel="Filter by risk level"
              onChange={(value) => setRiskFilter(value as RiskFilter)}
            />
          </div>

          <div
            className="myn-admin-col-2"
            style={{ display: "flex", alignItems: "flex-end" }}
          >
            <button
              type="button"
              className="myn-admin-btn myn-admin-btn-secondary"
              style={{ width: "100%", justifyContent: "center" }}
              disabled={!searchText && riskFilter === "ALL"}
              onClick={handleClearFilters}
            >
              <i className="bi bi-x-circle" aria-hidden="true" />
              Clear
            </button>
          </div>
        </div>
      </section>

      <ReturnAnalyticsRiskTables
        customerRows={filteredCustomerRows}
        productRows={filteredProductRows}
        sellerRows={filteredSellerRows}
      />
    </main>
  );
};

export default AdminReturnAnalyticsPage;