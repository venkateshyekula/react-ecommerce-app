import { useCallback, useEffect, useMemo, useState } from "react";
import AgentGeoTrackingSummaryCards from "../../components/admin/AgentGeoTrackingSummaryCards";
import AgentGeoTrackingTable from "../../components/admin/AgentGeoTrackingTable";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import { useToast } from "../../context/useToast";
import { agentGeoTrackingService } from "../../services/agentGeoTrackingService";
import type {
  AgentGeoRiskLevel,
  AgentGeoTaskType,
  AgentGeoTrackingDashboardData,
  AgentGeoTrackingFilters,
  AgentGeoTrackingStatus,
} from "../../types/agentGeoTracking";
import "../../styles/adminPortal.css";

const defaultFilters: AgentGeoTrackingFilters = {
  searchText: "",
  taskType: "ALL",
  trackingStatus: "ALL",
  riskLevel: "ALL",
};

const formatLabel = (value: string): string => {
  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

const taskTypeOptions: AgentGeoTaskType[] = [
  "RETURN_PICKUP",
  "DELIVERY",
  "PROOF_VERIFICATION",
  "SUPPORT_VISIT",
];

const trackingStatusOptions: AgentGeoTrackingStatus[] = [
  "LIVE",
  "STALE",
  "NO_LOCATION",
  "COMPLETED",
  "FAILED",
];

const riskOptions: AgentGeoRiskLevel[] = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];

const taskTypeDropdownOptions = [
  { value: "ALL", label: "All Types" },
  ...taskTypeOptions.map((taskType) => ({
    value: taskType,
    label: formatLabel(taskType),
  })),
];

const trackingDropdownOptions = [
  { value: "ALL", label: "All Tracking" },
  ...trackingStatusOptions.map((status) => ({
    value: status,
    label: formatLabel(status),
  })),
];

const riskDropdownOptions = [
  { value: "ALL", label: "All Risk" },
  ...riskOptions.map((risk) => ({
    value: risk,
    label: formatLabel(risk),
  })),
];

const AdminAgentGeoTrackingPage = () => {
  const { showToast } = useToast();

  const [dashboardData, setDashboardData] =
    useState<AgentGeoTrackingDashboardData | null>(null);

  const [filters, setFilters] =
    useState<AgentGeoTrackingFilters>(defaultFilters);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<string>(
    new Date().toISOString(),
  );

  const loadDashboard = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);

      const data = await agentGeoTrackingService.getDashboardData();

      setDashboardData(data);
      setLastRefreshedAt(new Date().toISOString());
    } catch {
      showToast(
        "Geo tracking failed",
        "Unable to load agent geo tracking dashboard.",
        "danger",
      );
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  const refreshDashboard = useCallback(async (): Promise<void> => {
    try {
      setIsRefreshing(true);

      const data = await agentGeoTrackingService.getDashboardData();

      setDashboardData(data);
      setLastRefreshedAt(new Date().toISOString());

      showToast(
        "Geo tracking refreshed",
        "Latest agent tracking data loaded.",
        "success",
      );
    } catch {
      showToast(
        "Refresh failed",
        "Unable to refresh agent geo tracking dashboard.",
        "danger",
      );
    } finally {
      setIsRefreshing(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const filteredRows = useMemo(() => {
    const rows = dashboardData?.rows ?? [];
    const search = filters.searchText.trim().toLowerCase();

    return rows.filter((row) => {
      const searchableText = [
        row.taskId,
        row.assignmentId ?? "",
        row.agentId,
        row.agentName,
        row.agentPhone ?? "",
        row.returnRequestId ?? "",
        row.orderId ?? "",
        row.customerName ?? "",
        row.customerPhone ?? "",
        row.city ?? "",
        row.state ?? "",
        row.pincode ?? "",
        row.taskType,
        row.taskStatus,
        row.trackingStatus,
        row.riskLevel,
        (row.issueFlags ?? []).join(" "),
        (row.recommendedActions ?? []).join(" "),
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = !search || searchableText.includes(search);

      const matchesType =
        filters.taskType === "ALL" || row.taskType === filters.taskType;

      const matchesTracking =
        filters.trackingStatus === "ALL" ||
        row.trackingStatus === filters.trackingStatus;

      const matchesRisk =
        filters.riskLevel === "ALL" || row.riskLevel === filters.riskLevel;

      return matchesSearch && matchesType && matchesTracking && matchesRisk;
    });
  }, [dashboardData, filters]);

  const handleClearFilters = (): void => {
    setFilters(defaultFilters);
  };

  if (isLoading) {
    return (
      <div className="myn-admin-page">
        <Loader message="Loading agent geo tracking dashboard..." />
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="myn-admin-page">
        <EmptyState
          title="Agent geo tracking unavailable"
          message="Agent geo tracking dashboard could not be loaded."
          iconClassName="bi bi-geo-alt"
        />
      </div>
    );
  }

  return (
    <div className="myn-admin-page">
      <div className="myn-admin-page-head">
        <div>
          <h1 className="myn-admin-page-title">
            Customer Live Tracking + Agent Geo Tracking
          </h1>
          <p className="myn-admin-page-sub">
            Monitor pickup and delivery agent locations, stale tracking, task
            progress, customer tracking status, and geo-risk indicators.
          </p>
        </div>

        <button
          type="button"
          className="myn-admin-btn myn-admin-btn-outline"
          disabled={isRefreshing}
          onClick={() => void refreshDashboard()}
        >
          <i className="bi bi-arrow-clockwise" aria-hidden="true" />
          {isRefreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      <AgentGeoTrackingSummaryCards summary={dashboardData.summary} />

      <div className="myn-admin-panel">
        <div className="myn-admin-filter-5-grid">
          <div>
            <label className="myn-admin-label" htmlFor="geoSearch">
              Search
            </label>
            <input
              id="geoSearch"
              className="myn-admin-input"
              value={filters.searchText}
              placeholder="Search task, agent, customer, order, city, pincode..."
              onChange={(event) =>
                setFilters((previous) => ({
                  ...previous,
                  searchText: event.target.value,
                }))
              }
            />
          </div>

          <div>
            <label className="myn-admin-label" htmlFor="geoTaskType">
              Task Type
            </label>
            <ResponsiveDropdown
              id="geoTaskType"
              value={filters.taskType}
              options={taskTypeDropdownOptions}
              onChange={(value) =>
                setFilters((previous) => ({
                  ...previous,
                  taskType: value as AgentGeoTrackingFilters["taskType"],
                }))
              }
            />
          </div>

          <div>
            <label className="myn-admin-label" htmlFor="geoTrackingStatus">
              Tracking
            </label>
            <ResponsiveDropdown
              id="geoTrackingStatus"
              value={filters.trackingStatus}
              options={trackingDropdownOptions}
              onChange={(value) =>
                setFilters((previous) => ({
                  ...previous,
                  trackingStatus:
                    value as AgentGeoTrackingFilters["trackingStatus"],
                }))
              }
            />
          </div>

          <div>
            <label className="myn-admin-label" htmlFor="geoRiskLevel">
              Risk
            </label>
            <ResponsiveDropdown
              id="geoRiskLevel"
              value={filters.riskLevel}
              options={riskDropdownOptions}
              onChange={(value) =>
                setFilters((previous) => ({
                  ...previous,
                  riskLevel: value as AgentGeoTrackingFilters["riskLevel"],
                }))
              }
            />
          </div>

          <button
            type="button"
            className="myn-admin-btn myn-admin-btn-secondary"
            disabled={
              !filters.searchText &&
              filters.taskType === "ALL" &&
              filters.trackingStatus === "ALL" &&
              filters.riskLevel === "ALL"
            }
            onClick={handleClearFilters}
          >
            <i className="bi bi-x-circle" aria-hidden="true" />
            Clear
          </button>
        </div>
      </div>

      <div className="myn-admin-charts-split">
        <div
          className="myn-admin-panel"
          style={{ marginBottom: 0, order: 2 }}
        >
          <h2 className="myn-admin-panel-title" style={{ marginBottom: 6 }}>
            Tracking Status Overview
          </h2>
          <p className="myn-admin-page-sub" style={{ marginBottom: 14 }}>
            Stale tracking is calculated from old or missing agent location
            updates.
          </p>

          <div
            className="myn-admin-kpi-grid"
            style={{ marginBottom: 0, gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}
          >
            <div className="myn-admin-risk-card">
              <span className="myn-admin-pill is-success">Live</span>
              <span className="myn-admin-risk-value">
                {dashboardData.summary.liveTrackingRows ?? 0}
              </span>
            </div>

            <div className="myn-admin-risk-card">
              <span className="myn-admin-pill is-warning">Stale</span>
              <span className="myn-admin-risk-value">
                {dashboardData.summary.staleTrackingRows ?? 0}
              </span>
            </div>

            <div className="myn-admin-risk-card">
              <span className="myn-admin-pill is-muted">No Location</span>
              <span className="myn-admin-risk-value">
                {dashboardData.summary.noLocationRows ?? 0}
              </span>
            </div>

            <div className="myn-admin-risk-card">
              <span className="myn-admin-pill is-danger">Critical</span>
              <span className="myn-admin-risk-value">
                {dashboardData.summary.criticalRiskRows ?? 0}
              </span>
            </div>
          </div>
        </div>

        <div
          className="myn-admin-panel"
          style={{ marginBottom: 0, order: 1 }}
        >
          <h2 className="myn-admin-panel-title" style={{ marginBottom: 6 }}>
            Live Tracking Control
          </h2>
          <p className="myn-admin-page-sub" style={{ marginBottom: 16 }}>
            This dashboard uses latest latitude and longitude captured from
            agent task updates and activity logs.
          </p>

          <button
            type="button"
            className="myn-admin-btn myn-admin-btn-primary"
            style={{ width: "100%", marginBottom: 16 }}
            disabled={isRefreshing}
            onClick={() => void refreshDashboard()}
          >
            <i className="bi bi-broadcast-pin" aria-hidden="true" />
            {isRefreshing ? "Refreshing..." : "Refresh Live Positions"}
          </button>

          <div className="myn-admin-info-box">
            <div>
              Total rows shown: <strong>{filteredRows.length}</strong>
            </div>
            <div>
              Last refresh:{" "}
              <strong>
                {agentGeoTrackingService.formatDateTime(lastRefreshedAt)}
              </strong>
            </div>
          </div>
        </div>
      </div>

      {filteredRows.length === 0 ? (
        <EmptyState
          title="No tracking rows found"
          message="No agent geo tracking rows match the selected filters."
          iconClassName="bi bi-geo-alt"
        />
      ) : (
        <AgentGeoTrackingTable rows={filteredRows} />
      )}
    </div>
  );
};

export default AdminAgentGeoTrackingPage;