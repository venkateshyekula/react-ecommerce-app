import { useCallback, useEffect, useMemo, useState } from "react";
import SellerRiskComplianceCharts from "../../components/admin/SellerRiskComplianceCharts";
import SellerRiskComplianceSummaryCards from "../../components/admin/SellerRiskComplianceSummaryCards";
import SellerRiskComplianceTable from "../../components/admin/SellerRiskComplianceTable";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import { useToast } from "../../context/useToast";
import { sellerRiskComplianceService } from "../../services/sellerRiskComplianceService";
import type {
  SellerComplianceRiskLevel,
  SellerComplianceStatus,
  SellerRiskComplianceDashboardData
} from "../../types/sellerRiskCompliance";

type RiskFilter = "ALL" | SellerComplianceRiskLevel;
type ComplianceFilter = "ALL" | SellerComplianceStatus;

const RISK_FILTER_OPTIONS = [
  { value: "ALL", label: "All Risk Levels" },
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "CRITICAL", label: "Critical" }
];

const COMPLIANCE_FILTER_OPTIONS = [
  { value: "ALL", label: "All Statuses" },
  { value: "COMPLIANT", label: "Compliant" },
  { value: "WATCHLIST", label: "Watchlist" },
  { value: "HIGH_RISK", label: "High Risk" },
  { value: "RESTRICTED", label: "Restricted" }
];

const AdminSellerRiskCompliancePage = () => {
  const { showToast } = useToast();

  const [dashboardData, setDashboardData] =
    useState<SellerRiskComplianceDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [searchText, setSearchText] = useState<string>("");
  const [riskFilter, setRiskFilter] = useState<RiskFilter>("ALL");
  const [complianceFilter, setComplianceFilter] =
    useState<ComplianceFilter>("ALL");

  const loadDashboard = useCallback(
    async (isManualRefresh = false): Promise<void> => {
      try {
        if (isManualRefresh) {
          setIsRefreshing(true);
        } else {
          setIsLoading(true);
        }

        const data = await sellerRiskComplianceService.getDashboardData();
        setDashboardData(data);
      } catch {
        showToast(
          "Seller risk dashboard failed",
          "Unable to load seller risk and compliance score dashboard.",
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

  const filteredRows = useMemo(() => {
    const rows = dashboardData?.rows ?? [];
    const normalizedSearch = searchText.trim().toLowerCase();

    return rows.filter((row) => {
      const searchableText = [
        row.sellerId,
        row.sellerName,
        row.sellerEmail ?? "",
        row.sellerPhone ?? "",
        row.topReturnReason ?? "",
        row.repeatedReturnReasons.join(" "),
        row.riskLevel,
        row.complianceStatus
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !normalizedSearch || searchableText.includes(normalizedSearch);

      const matchesRisk =
        riskFilter === "ALL" || row.riskLevel === riskFilter;

      const matchesCompliance =
        complianceFilter === "ALL" ||
        row.complianceStatus === complianceFilter;

      return matchesSearch && matchesRisk && matchesCompliance;
    });
  }, [dashboardData, searchText, riskFilter, complianceFilter]);

  const isFiltered =
    Boolean(searchText) || riskFilter !== "ALL" || complianceFilter !== "ALL";

  const handleResetFilters = () => {
    setSearchText("");
    setRiskFilter("ALL");
    setComplianceFilter("ALL");
  };

  if (isLoading) {
    return (
      <main className="myn-admin-page">
        <div className="myn-admin-panel myn-admin-empty-panel">
          <Loader message="Loading seller risk compliance dashboard..." />
        </div>
      </main>
    );
  }

  if (!dashboardData) {
    return (
      <main className="myn-admin-page">
        <div className="myn-admin-panel myn-admin-empty-panel">
          <EmptyState
            title="Seller risk dashboard unavailable"
            message="Seller risk and compliance dashboard could not be loaded."
            iconClassName="bi bi-shop-window"
          />
          <div style={{ marginTop: 16 }}>
            <button
              type="button"
              className="myn-admin-btn myn-admin-btn-primary"
              onClick={() => void loadDashboard()}
            >
              <i className="bi bi-arrow-clockwise" />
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
            Seller Risk + Compliance Score
          </h1>
          <p className="myn-admin-page-sub">
            Score sellers using return volume, QC failures, seller disputes,
            refund liability, damaged inventory value, and compliance signals.
          </p>
        </div>

        <button
          type="button"
          className="myn-admin-btn myn-admin-btn-outline"
          disabled={isRefreshing}
          onClick={() => void loadDashboard(true)}
        >
          <i
            className={`bi bi-arrow-clockwise ${isRefreshing ? "myn-admin-spin" : ""}`}
          />
          {isRefreshing ? "Refreshing..." : "Refresh"}
        </button>
      </header>

      <SellerRiskComplianceSummaryCards summary={dashboardData.summary} />

      <SellerRiskComplianceCharts
        summary={dashboardData.summary}
        reasonMetrics={dashboardData.reasonMetrics}
      />

      <section className="myn-admin-panel">
        <div className="myn-admin-filter-grid myn-admin-filter-grid--single-row">
          <div>
            <label htmlFor="seller-search" className="myn-admin-label">
              Search
            </label>
            <input
              id="seller-search"
              type="text"
              className="myn-admin-input"
              value={searchText}
              placeholder="Search seller, email, phone, reason, status..."
              onChange={(event) => setSearchText(event.target.value)}
            />
          </div>

          <div>
            <label className="myn-admin-label">Risk Level</label>
            <ResponsiveDropdown
              value={riskFilter}
              options={RISK_FILTER_OPTIONS}
              placeholder="All Risk Levels"
              ariaLabel="Filter by risk level"
              onChange={(value) => setRiskFilter(value as RiskFilter)}
            />
          </div>

          <div>
            <label className="myn-admin-label">Compliance Status</label>
            <ResponsiveDropdown
              value={complianceFilter}
              options={COMPLIANCE_FILTER_OPTIONS}
              placeholder="All Statuses"
              ariaLabel="Filter by compliance status"
              onChange={(value) =>
                setComplianceFilter(value as ComplianceFilter)
              }
            />
          </div>

          <div className="myn-admin-filter-reset">
            <button
              type="button"
              className="myn-admin-btn myn-admin-btn-secondary"
              disabled={!isFiltered}
              onClick={handleResetFilters}
              aria-label="Reset all search and filter options"
              title="Reset filters"
            >
              <i className="bi bi-x-circle" />
              Reset
            </button>
          </div>
        </div>
      </section>

      <SellerRiskComplianceTable rows={filteredRows} />
    </main>
  );
};

export default AdminSellerRiskCompliancePage;