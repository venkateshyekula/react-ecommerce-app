import { useCallback, useEffect, useMemo, useState } from "react";
import CustomerReturnAbuseRiskCharts from "../../components/admin/CustomerReturnAbuseRiskCharts";
import CustomerReturnAbuseSummaryCards from "../../components/admin/CustomerReturnAbuseSummaryCards";
import CustomerReturnAbuseTable from "../../components/admin/CustomerReturnAbuseTable";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import { useToast } from "../../context/useToast";
import { customerReturnAbuseService } from "../../services/customerReturnAbuseService";
import type {
  CustomerAbuseRiskLevel,
  CustomerReturnAbuseDashboardData,
  CustomerReturnAbuseRow,
} from "../../types/customerReturnAbuse";

type RiskFilter = "ALL" | CustomerAbuseRiskLevel;

const riskFilterOptions = [
  { value: "ALL", label: "All" },
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "CRITICAL", label: "Critical" },
];

const AdminCustomerReturnAbusePage = () => {
  const { showToast } = useToast();

  const [dashboardData, setDashboardData] =
    useState<CustomerReturnAbuseDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchText, setSearchText] = useState<string>("");
  const [riskFilter, setRiskFilter] = useState<RiskFilter>("ALL");

  const loadDashboard = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);
      const data = await customerReturnAbuseService.getDashboardData();
      setDashboardData(data);
    } catch {
      showToast(
        "Customer abuse detection failed",
        "Unable to load customer return abuse dashboard.",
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

    return rows.filter((row: CustomerReturnAbuseRow) => {
      const matchesRisk =
        riskFilter === "ALL" || row.riskLevel === riskFilter;

      if (!matchesRisk) return false;
      if (!normalizedSearch) return true;

      const fieldsToSearch = [
        row.customerId,
        row.customerName,
        row.customerEmail,
        row.customerPhone,
        row.topReturnReason,
        row.riskLevel,
        ...row.repeatedReasons,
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
          <Loader message="Loading customer return abuse dashboard..." />
        </div>
      </main>
    );
  }

  if (!dashboardData) {
    return (
      <main className="myn-admin-page">
        <div className="myn-admin-empty-panel">
          <EmptyState
            title="Customer abuse dashboard unavailable"
            message="Customer return abuse dashboard could not be loaded."
            iconClassName="bi bi-person-exclamation"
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
            Customer Return Abuse Detection
          </h1>
          <p className="myn-admin-page-sub">
            Detect suspicious return patterns using return frequency, refund
            value, repeated reasons, QC failures, failed pickup attempts, and
            rejected proof records.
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

      <CustomerReturnAbuseSummaryCards summary={dashboardData.summary} />

      <CustomerReturnAbuseRiskCharts
        summary={dashboardData.summary}
        reasonMetrics={dashboardData.reasonMetrics}
      />

      <div className="myn-admin-panel" style={{ marginBottom: 16 }}>
        <div style={{ padding: 16 }}>
          <div className="myn-admin-form-grid">
            <div className="myn-admin-col-7" style={{ gridColumn: "span 7" }}>
              <label htmlFor="abuse-search-input" className="myn-admin-label">
                Search
              </label>
              <div className="myn-admin-search">
                <i className="bi bi-search" />
                <input
                  id="abuse-search-input"
                  type="search"
                  className="myn-admin-input"
                  value={searchText}
                  placeholder="Search customer name, email, phone, reason, risk..."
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

      <CustomerReturnAbuseTable rows={filteredRows} />
    </main>
  );
};

export default AdminCustomerReturnAbusePage;