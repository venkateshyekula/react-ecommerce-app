import { useCallback, useEffect, useMemo, useState } from "react";
import AgentSlaBreachTable from "../../components/admin/AgentSlaBreachTable";
import AgentSlaSummaryCards from "../../components/admin/AgentSlaSummaryCards";
import AgentWorkloadByAgentTable from "../../components/admin/AgentWorkloadByAgentTable";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import { useToast } from "../../context/useToast";
import { agentSlaDashboardService } from "../../services/agentSlaDashboardService";
import type {
  AgentSlaDashboardData,
  AgentSlaStatus,
} from "../../types/agentSla";
import type { AgentTaskType } from "../../types/agentAssignment";
import "../../styles/adminPortal.css";

type TaskFilter = "ALL" | AgentTaskType;
type SlaFilter = "ALL" | AgentSlaStatus;

const taskFilterOptions = [
  { value: "ALL", label: "All Tasks" },
  { value: "RETURN_PICKUP", label: "Return Pickup" },
  { value: "ORDER_DELIVERY", label: "Order Delivery" },
];

const slaFilterOptions = [
  { value: "ALL", label: "All Statuses" },
  { value: "ON_TRACK", label: "On Track" },
  { value: "AT_RISK", label: "At Risk" },
  { value: "BREACHED", label: "Breached" },
  { value: "COMPLETED", label: "Completed" },
];

const AdminAgentWorkloadDashboardPage = () => {
  const { showToast } = useToast();

  const [dashboardData, setDashboardData] =
    useState<AgentSlaDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchText, setSearchText] = useState<string>("");
  const [taskFilter, setTaskFilter] = useState<TaskFilter>("ALL");
  const [slaFilter, setSlaFilter] = useState<SlaFilter>("ALL");

  const loadDashboard = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);

      const data = await agentSlaDashboardService.getDashboardData();

      setDashboardData(data);
    } catch {
      showToast(
        "Agent SLA dashboard failed",
        "Unable to load agent workload and SLA dashboard.",
        "danger",
      );
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const filteredTasks = useMemo(() => {
    const tasks = dashboardData?.taskRows ?? [];
    const normalizedSearch = searchText.trim().toLowerCase();

    return tasks.filter((task) => {
      const searchableText = [
        task.assignmentId ?? "",
        task.taskId ?? "",
        task.orderId ?? "",
        task.returnRequestId ?? "",
        task.customerName ?? "",
        task.agentId ?? "",
        task.agentName ?? "",
        task.pincode ?? "",
        task.city ?? "",
        task.status ?? "",
        task.slaStatus ?? "",
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !normalizedSearch || searchableText.includes(normalizedSearch);

      const matchesTask = taskFilter === "ALL" || task.taskType === taskFilter;

      const matchesSla = slaFilter === "ALL" || task.slaStatus === slaFilter;

      return matchesSearch && matchesTask && matchesSla;
    });
  }, [dashboardData, searchText, taskFilter, slaFilter]);

  const visibleRiskTasks = useMemo(() => {
    return filteredTasks.filter((task) =>
      ["BREACHED", "AT_RISK", "ON_TRACK"].includes(task.slaStatus),
    );
  }, [filteredTasks]);

  const handleResetFilters = () => {
    setSearchText("");
    setTaskFilter("ALL");
    setSlaFilter("ALL");
  };

  const isFilterActive =
    Boolean(searchText.trim()) || taskFilter !== "ALL" || slaFilter !== "ALL";

  if (isLoading) {
    return (
      <div className="myn-admin-page">
        <Loader message="Loading agent workload SLA dashboard..." />
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="myn-admin-page">
        <EmptyState
          title="Dashboard unavailable"
          message="Agent workload dashboard could not be loaded."
          iconClassName="bi bi-speedometer2"
        />
      </div>
    );
  }

  return (
    <div className="myn-admin-page">
      <div className="myn-admin-page-head">
        <div>
          <h1 className="myn-admin-page-title">
            Agent Workload + SLA Dashboard
          </h1>
          <p className="myn-admin-page-sub">
            Monitor agent workload, capacity, delayed tasks, SLA risk, and
            breached pickup or delivery tasks.
          </p>
        </div>

        <button
          type="button"
          className="myn-admin-btn myn-admin-btn-outline"
          onClick={() => void loadDashboard()}
          title="Refresh Dashboard Data"
        >
          <i className="bi bi-arrow-clockwise" />
          Refresh
        </button>
      </div>

      <AgentSlaSummaryCards summary={dashboardData.summary} />

      <AgentWorkloadByAgentTable agents={dashboardData.agentRows} />

      <div className="myn-admin-panel">
        <div className="myn-admin-filter-grid">
          <div>
            <label className="myn-admin-label" htmlFor="workloadSearch">
              Search
            </label>
            <input
              id="workloadSearch"
              className="myn-admin-input"
              value={searchText}
              placeholder="Search task, order, return, customer, agent, pincode..."
              onChange={(event) => setSearchText(event.target.value)}
            />
          </div>

          <div>
            <label className="myn-admin-label" htmlFor="workloadTaskType">
              Task Type
            </label>
            <ResponsiveDropdown
              id="workloadTaskType"
              value={taskFilter}
              options={taskFilterOptions}
              onChange={(value) => setTaskFilter(value as TaskFilter)}
            />
          </div>

          <div>
            <label className="myn-admin-label" htmlFor="workloadSlaStatus">
              SLA Status
            </label>
            <ResponsiveDropdown
              id="workloadSlaStatus"
              value={slaFilter}
              options={slaFilterOptions}
              onChange={(value) => setSlaFilter(value as SlaFilter)}
            />
          </div>

          <button
            type="button"
            className="myn-admin-btn myn-admin-btn-secondary"
            disabled={!isFilterActive}
            onClick={handleResetFilters}
          >
            <i className="bi bi-x-circle" />
            Reset Filters
          </button>
        </div>
      </div>

      <AgentSlaBreachTable tasks={visibleRiskTasks} />
    </div>
  );
};

export default AdminAgentWorkloadDashboardPage;