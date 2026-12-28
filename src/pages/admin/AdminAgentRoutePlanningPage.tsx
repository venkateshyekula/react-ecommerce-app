import { useCallback, useEffect, useMemo, useState } from "react";
import AgentRouteClusterCard from "../../components/admin/AgentRouteClusterCard";
import AgentRoutePlanningSummaryCards from "../../components/admin/AgentRoutePlanningSummaryCards";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import { useToast } from "../../context/useToast";
import { agentRoutePlanningService } from "../../services/agentRoutePlanningService";
import type { AgentRoutePlanningDashboardData } from "../../types/agentRoutePlanning";
import type { AgentTaskType } from "../../types/agentAssignment";
import "../../styles/adminPortal.css";

type TaskTypeFilter = "ALL" | AgentTaskType | "MIXED";
type AssignmentFilter = "ALL" | "UNASSIGNED" | "ASSIGNED";

const routeTaskTypeOptions = [
  { value: "ALL", label: "All Types" },
  { value: "RETURN_PICKUP", label: "Return Pickup" },
  { value: "ORDER_DELIVERY", label: "Order Delivery" },
  { value: "MIXED", label: "Mixed" },
];

const routeAssignmentOptions = [
  { value: "ALL", label: "All Tasks" },
  { value: "UNASSIGNED", label: "Has Unassigned Tasks" },
  { value: "ASSIGNED", label: "Has Assigned Tasks" },
];

const AdminAgentRoutePlanningPage = () => {
  const { showToast } = useToast();

  const [dashboardData, setDashboardData] =
    useState<AgentRoutePlanningDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchText, setSearchText] = useState<string>("");
  const [taskTypeFilter, setTaskTypeFilter] = useState<TaskTypeFilter>("ALL");
  const [assignmentFilter, setAssignmentFilter] =
    useState<AssignmentFilter>("ALL");

  const loadDashboard = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);

      const data = await agentRoutePlanningService.getDashboardData();

      setDashboardData(data);
    } catch {
      showToast(
        "Route planning dashboard failed",
        "Unable to load agent route planning data.",
        "danger",
      );
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const filteredClusters = useMemo(() => {
    const clusters = dashboardData?.clusters ?? [];
    const normalizedSearch = searchText.trim().toLowerCase();

    return clusters.filter((cluster) => {
      const searchableText = [
        cluster.clusterId,
        cluster.pincode,
        cluster.city ?? "",
        cluster.taskType,
        ...(cluster.tasks ?? []).flatMap((task) => [
          task.taskId ?? "",
          task.customerName ?? "",
          task.address ?? "",
          task.agentName ?? "",
          task.agentId ?? "",
          task.status ?? "",
        ]),
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !normalizedSearch || searchableText.includes(normalizedSearch);

      const matchesTaskType =
        taskTypeFilter === "ALL" || cluster.taskType === taskTypeFilter;

      const matchesAssignment =
        assignmentFilter === "ALL" ||
        (assignmentFilter === "UNASSIGNED" && cluster.unassignedTasks > 0) ||
        (assignmentFilter === "ASSIGNED" && cluster.assignedTasks > 0);

      return matchesSearch && matchesTaskType && matchesAssignment;
    });
  }, [dashboardData, searchText, taskTypeFilter, assignmentFilter]);

  if (isLoading) {
    return (
      <div className="myn-admin-page">
        <Loader message="Loading route planning dashboard..." />
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="myn-admin-page">
        <EmptyState
          title="Route planning unavailable"
          message="Agent route planning data could not be loaded."
          iconClassName="bi bi-diagram-3"
        />
      </div>
    );
  }

  const isFilterActive =
    Boolean(searchText) ||
    taskTypeFilter !== "ALL" ||
    assignmentFilter !== "ALL";

  return (
    <div className="myn-admin-page">
      <div className="myn-admin-page-head">
        <div>
          <h1 className="myn-admin-page-title">
            Agent Route Planning + Pincode Clustering
          </h1>
          <p className="myn-admin-page-sub">
            Group pickup and delivery tasks by pincode, identify nearby tasks,
            and suggest best-fit agents based on capacity and service area.
          </p>
        </div>

        <button
          type="button"
          className="myn-admin-btn myn-admin-btn-outline"
          onClick={() => void loadDashboard()}
        >
          <i className="bi bi-arrow-clockwise" aria-hidden="true" />
          Refresh
        </button>
      </div>

      <AgentRoutePlanningSummaryCards summary={dashboardData.summary} />

      <div className="myn-admin-panel">
        <div className="myn-admin-filter-grid">
          <div>
            <label className="myn-admin-label" htmlFor="routeSearch">
              Search
            </label>
            <input
              id="routeSearch"
              className="myn-admin-input"
              value={searchText}
              placeholder="Search pincode, city, task, customer, agent..."
              onChange={(event) => setSearchText(event.target.value)}
            />
          </div>

          <div>
            <label className="myn-admin-label" htmlFor="routeTaskType">
              Task Type
            </label>
            <ResponsiveDropdown
              id="routeTaskType"
              value={taskTypeFilter}
              options={routeTaskTypeOptions}
              onChange={(value) => setTaskTypeFilter(value as TaskTypeFilter)}
            />
          </div>

          <div>
            <label className="myn-admin-label" htmlFor="routeAssignment">
              Assignment
            </label>
            <ResponsiveDropdown
              id="routeAssignment"
              value={assignmentFilter}
              options={routeAssignmentOptions}
              onChange={(value) =>
                setAssignmentFilter(value as AssignmentFilter)
              }
            />
          </div>

          <button
            type="button"
            className="myn-admin-btn myn-admin-btn-secondary"
            disabled={!isFilterActive}
            title="Reset Filters"
            aria-label="Reset Filters"
            onClick={() => {
              setSearchText("");
              setTaskTypeFilter("ALL");
              setAssignmentFilter("ALL");
            }}
          >
            <i className="bi bi-x-circle" aria-hidden="true" />
            Clear
          </button>
        </div>
      </div>

      {filteredClusters.length === 0 ? (
        <EmptyState
          title="No route clusters found"
          message="No pickup or delivery clusters match the selected filters."
          iconClassName="bi bi-diagram-3"
        />
      ) : (
        <div className="myn-admin-card-grid">
          {filteredClusters.map((cluster) => (
            <AgentRouteClusterCard key={cluster.clusterId} cluster={cluster} />
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminAgentRoutePlanningPage;