import { useCallback, useEffect, useMemo, useState } from "react";
import ProductReturnQualityCharts from "../../components/admin/ProductReturnQualityCharts";
import ProductReturnQualitySummaryCards from "../../components/admin/ProductReturnQualitySummaryCards";
import ProductReturnQualityTable from "../../components/admin/ProductReturnQualityTable";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import { useToast } from "../../context/useToast";
import { productReturnQualityService } from "../../services/productReturnQualityService";
import type {
  ProductQualityRiskLevel,
  ProductReturnQualityDashboardData,
  ProductReturnQualityRow,
} from "../../types/productReturnQuality";

type RiskFilter = "ALL" | ProductQualityRiskLevel;

const riskFilterOptions = [
  { value: "ALL", label: "All" },
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "CRITICAL", label: "Critical" },
];

const AdminProductReturnQualityPage = () => {
  const { showToast } = useToast();

  const [dashboardData, setDashboardData] =
    useState<ProductReturnQualityDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchText, setSearchText] = useState<string>("");
  const [riskFilter, setRiskFilter] = useState<RiskFilter>("ALL");

  const loadDashboard = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);
      const data = await productReturnQualityService.getDashboardData();
      setDashboardData(data);
    } catch {
      showToast(
        "Product return quality failed",
        "Unable to load product return quality intelligence dashboard.",
        "danger"
      );
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const filteredRows = useMemo(() => {
    const rows = dashboardData?.rows ?? [];
    const normalizedSearch = searchText.trim().toLowerCase();

    return rows.filter((row: ProductReturnQualityRow) => {
      const matchesRisk =
        riskFilter === "ALL" || row.riskLevel === riskFilter;

      if (!matchesRisk) return false;
      if (!normalizedSearch) return true;

      const fieldsToSearch = [
        row.productId,
        row.productName,
        row.brand,
        row.category,
        row.sellerId,
        row.sellerName,
        row.topReturnReason,
        row.riskLevel,
        ...row.repeatedReasons,
        ...row.qualitySignals,
      ];

      return fieldsToSearch.some((field) =>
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
        <div className="myn-admin-panel" style={{ padding: "48px 16px" }}>
          <Loader message="Loading product return quality dashboard..." />
        </div>
      </main>
    );
  }

  if (!dashboardData) {
    return (
      <main className="myn-admin-page">
        <div className="myn-admin-empty-panel">
          <EmptyState
            title="Product return quality unavailable"
            message="Product return quality intelligence dashboard could not be loaded."
            iconClassName="bi bi-box-seam"
          />
        </div>
      </main>
    );
  }

  return (
    <main className="myn-admin-page">
      <div className="myn-admin-page-head">
        <div>
          <h1 className="myn-admin-page-title">
            Product Return Quality Intelligence
          </h1>
          <p className="myn-admin-page-sub">
            Detect high-return products, repeated quality complaints, QC
            failures, damaged inventory impact, and product-level risk.
          </p>
        </div>

        <button
          type="button"
          className="myn-admin-btn myn-admin-btn-outline"
          disabled={isLoading}
          onClick={() => void loadDashboard()}
        >
          <i className="bi bi-arrow-clockwise" />
          Refresh
        </button>
      </div>

      <ProductReturnQualitySummaryCards summary={dashboardData.summary} />

      <ProductReturnQualityCharts
        summary={dashboardData.summary}
        reasonMetrics={dashboardData.reasonMetrics}
      />

      <div className="myn-admin-panel" style={{ marginBottom: 16 }}>
        <div style={{ padding: 16 }}>
          <div className="myn-admin-form-grid">
            <div className="myn-admin-col-7" style={{ gridColumn: "span 7" }}>
              <label htmlFor="product-search-input" className="myn-admin-label">
                Search
              </label>
              <div className="myn-admin-search">
                <i className="bi bi-search" />
                <input
                  id="product-search-input"
                  type="search"
                  className="myn-admin-input"
                  value={searchText}
                  placeholder="Search product, brand, category, seller, reason, signal, risk..."
                  onChange={(event) => setSearchText(event.target.value)}
                />
              </div>
            </div>

            <div className="myn-admin-col-3">
              <label className="myn-admin-label">Risk Level</label>
              <ResponsiveDropdown
                value={riskFilter}
                options={riskFilterOptions}
                onChange={(value) => setRiskFilter(value as RiskFilter)}
              />
            </div>

            <div
              className="myn-admin-col-2"
              style={{ display: "flex", alignItems: "flex-end" }}
            >
              <button
                type="button"
                className="myn-admin-btn myn-admin-btn-outline"
                style={{ width: "100%", justifyContent: "center" }}
                disabled={!searchText && riskFilter === "ALL"}
                onClick={handleClearFilters}
              >
                <i className="bi bi-x-circle" />
                Clear
              </button>
            </div>
          </div>
        </div>
      </div>

      <ProductReturnQualityTable rows={filteredRows} />
    </main>
  );
};

export default AdminProductReturnQualityPage;