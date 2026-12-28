import { useCallback, useEffect, useMemo, useState } from "react";
import AdminAgentAssignmentCard from "../../components/admin/AdminAgentAssignmentCard";
import AgentWorkloadSummary from "../../components/admin/AgentWorkloadSummary";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import { useAuth } from "../../context/useAuth";
import { useToast } from "../../context/useToast";
import { agentAssignmentService } from "../../services/agentAssignmentService";
import type {
  AgentAssignment,
  AgentProfile,
  AgentTaskType,
} from "../../types/agentAssignment";
import "../../styles/adminPortal.css";

type AssignmentFilter = "ALL" | "UNASSIGNED" | "ASSIGNED";
type TaskTypeFilter = "ALL" | AgentTaskType;

const assignmentFilterOptions = [
  { value: "ALL", label: "All" },
  { value: "UNASSIGNED", label: "Unassigned" },
  { value: "ASSIGNED", label: "Assigned" },
];

const taskTypeFilterOptions = [
  { value: "ALL", label: "All" },
  { value: "RETURN_PICKUP", label: "Return Pickup" },
  { value: "ORDER_DELIVERY", label: "Order Delivery" },
];

const AdminAgentAssignmentPage = () => {
  const { currentUser } = useAuth();
  const { showToast } = useToast();

  const [agents, setAgents] = useState<AgentProfile[]>([]);
  const [assignments, setAssignments] = useState<AgentAssignment[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [savingAssignmentId, setSavingAssignmentId] = useState<string>("");
  const [searchText, setSearchText] = useState<string>("");
  const [assignmentFilter, setAssignmentFilter] =
    useState<AssignmentFilter>("ALL");
  const [taskTypeFilter, setTaskTypeFilter] = useState<TaskTypeFilter>("ALL");

  const loadData = useCallback(
    async (isManualSync = false): Promise<void> => {
      try {
        if (isManualSync) {
          setIsSyncing(true);
        } else {
          setIsLoading(true);
        }

        const [agentData, assignmentData] = await Promise.all([
          agentAssignmentService.getActiveAgents(),
          agentAssignmentService.syncAssignmentCandidates(),
        ]);

        setAgents(agentData);
        setAssignments(assignmentData);

        if (isManualSync) {
          showToast(
            "Sync complete",
            "Tasks and available agents have been synchronized.",
            "success",
          );
        }
      } catch {
        showToast(
          "Agent assignment load failed",
          "Unable to load delivery and pickup assignment dashboard.",
          "danger",
        );
      } finally {
        setIsLoading(false);
        setIsSyncing(false);
      }
    },
    [showToast],
  );

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredAssignments = useMemo(() => {
    const normalizedSearch = searchText.trim().toLowerCase();

    return assignments.filter((assignment) => {
      const searchable = [
        assignment.assignmentId,
        assignment.taskType,
        assignment.taskId,
        assignment.orderId ?? "",
        assignment.returnRequestId ?? "",
        assignment.customerName,
        assignment.customerPhone ?? "",
        assignment.address,
        assignment.pincode ?? "",
        assignment.agentName ?? "",
        assignment.status,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !normalizedSearch || searchable.includes(normalizedSearch);

      const matchesAssignment =
        assignmentFilter === "ALL" ||
        (assignmentFilter === "UNASSIGNED" &&
          assignment.status === "UNASSIGNED") ||
        (assignmentFilter === "ASSIGNED" &&
          assignment.status !== "UNASSIGNED");

      const matchesTaskType =
        taskTypeFilter === "ALL" || assignment.taskType === taskTypeFilter;

      return matchesSearch && matchesAssignment && matchesTaskType;
    });
  }, [assignments, searchText, assignmentFilter, taskTypeFilter]);

  const handleAssignAgent = async ({
    assignment,
    agent,
    scheduledDate,
    scheduledSlot,
    remarks,
  }: {
    assignment: AgentAssignment;
    agent: AgentProfile;
    scheduledDate?: string;
    scheduledSlot?: string;
    remarks?: string;
  }): Promise<void> => {
    if (!currentUser) {
      showToast(
        "Login required",
        "Please login as admin to assign agents.",
        "warning",
      );
      return;
    }

    const isReassignment = Boolean(assignment.agentId);

    try {
      setSavingAssignmentId(assignment.id);

      const resolvedAgentId = agent.agentId || agent.id;

      const updatedAssignment = await agentAssignmentService.assignAgent({
        assignment,
        payload: {
          agentId: resolvedAgentId,
          agentName: agent.name,
          agentPhone: agent.phone,
          agentType: agent.agentType,
          assignedByUserId: currentUser.id,
          assignedByName: currentUser.name,
          scheduledDate,
          scheduledSlot,
          remarks,
        },
      });

      setAssignments((previousAssignments) =>
        previousAssignments.map((currentAssignment) =>
          currentAssignment.id === updatedAssignment.id
            ? updatedAssignment
            : currentAssignment,
        ),
      );

      showToast(
        isReassignment ? "Agent reassigned" : "Agent assigned",
        `${agent.name} has been ${
          isReassignment ? "reassigned to" : "assigned to"
        } task ${assignment.taskId}.`,
        "success",
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to assign agent to the selected task.";

      showToast("Agent assignment failed", message, "danger");
    } finally {
      setSavingAssignmentId("");
    }
  };

  if (isLoading) {
    return (
      <div className="myn-admin-page">
        <Loader message="Loading agent assignments..." />
      </div>
    );
  }

  return (
    <div className="myn-admin-page">
      <div className="myn-admin-page-head">
        <div>
          <h1 className="myn-admin-page-title">
            Delivery + Pickup Agent Assignment
          </h1>
          <p className="myn-admin-page-sub">
            Assign return pickups and forward deliveries with max daily task
            validation.
          </p>
        </div>

        <button
          type="button"
          className="myn-admin-btn myn-admin-btn-outline"
          disabled={isSyncing}
          onClick={() => void loadData(true)}
        >
          {isSyncing ? (
            <>
              <span className="myn-admin-spin" />
              Syncing...
            </>
          ) : (
            <>
              <i className="bi bi-arrow-clockwise" />
              Sync Tasks
            </>
          )}
        </button>
      </div>

      <AgentWorkloadSummary agents={agents} assignments={assignments} />

      <div className="myn-admin-panel">
        <div className="myn-admin-filter-grid">
          <div>
            <label className="myn-admin-label" htmlFor="agentAssignSearch">
              Search
            </label>
            <input
              id="agentAssignSearch"
              className="myn-admin-input"
              value={searchText}
              placeholder="Search task, order, return, customer, pincode, agent..."
              onChange={(event) => setSearchText(event.target.value)}
            />
          </div>

          <div>
            <label className="myn-admin-label" htmlFor="agentAssignStatus">
              Assignment
            </label>
            <ResponsiveDropdown
              id="agentAssignStatus"
              value={assignmentFilter}
              options={assignmentFilterOptions}
              onChange={(value) =>
                setAssignmentFilter(value as AssignmentFilter)
              }
            />
          </div>

          <div>
            <label className="myn-admin-label" htmlFor="agentAssignTaskType">
              Task Type
            </label>
            <ResponsiveDropdown
              id="agentAssignTaskType"
              value={taskTypeFilter}
              options={taskTypeFilterOptions}
              onChange={(value) => setTaskTypeFilter(value as TaskTypeFilter)}
            />
          </div>

          <button
            type="button"
            className="myn-admin-btn myn-admin-btn-secondary"
            title="Clear Filters"
            disabled={
              !searchText &&
              assignmentFilter === "ALL" &&
              taskTypeFilter === "ALL"
            }
            onClick={() => {
              setSearchText("");
              setAssignmentFilter("ALL");
              setTaskTypeFilter("ALL");
            }}
          >
            <i className="bi bi-x-circle" />
            Clear
          </button>
        </div>
      </div>

      {filteredAssignments.length === 0 ? (
        <EmptyState
          title="No assignment tasks found"
          message="No delivery or pickup assignment tasks match the selected filters."
          iconClassName="bi bi-truck"
        />
      ) : (
        <div className="myn-admin-card-grid">
          {filteredAssignments.map((assignment) => (
            <AdminAgentAssignmentCard
              key={assignment.id}
              assignment={assignment}
              agents={agents}
              assignments={assignments}
              isSaving={savingAssignmentId === assignment.id}
              onAssign={handleAssignAgent}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminAgentAssignmentPage;