import { useCallback, useEffect, useMemo, useState } from "react";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import PickupAttemptFailedModal from "../../components/pickup/PickupAttemptFailedModal";
import PickupProofModal from "../../components/pickup/PickupProofModal";
import PickupTaskCard from "../../components/pickup/PickupTaskCard";
import { useAuth } from "../../context/useAuth";
import { useToast } from "../../context/useToast";
import { pickupAgentService } from "../../services/pickupAgentService";
import type { AgentAssignment } from "../../types/agentAssignment";
import type { CreatePickupProofPayload } from "../../types/pickupAgent";
import "../../components/agent/AgentLayout.css";

type PickupTaskFilter =
  | "ALL"
  | "ASSIGNED"
  | "OUT_FOR_PICKUP"
  | "PICKUP_ATTEMPTED"
  | "PICKUP_COMPLETED";

const PickupAgentDashboardPage = () => {
  const { currentUser } = useAuth();
  const { showToast } = useToast();

  const agentId =
    (currentUser as { pickupPartnerId?: string; partnerId?: string } | null)
      ?.pickupPartnerId ??
    (currentUser as { partnerId?: string } | null)?.partnerId ??
    currentUser?.id ??
    "";

  const [tasks, setTasks] = useState<AgentAssignment[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [updatingTaskId, setUpdatingTaskId] = useState<string>("");
  const [filter, setFilter] = useState<PickupTaskFilter>("ALL");
  const [selectedTask, setSelectedTask] = useState<AgentAssignment | null>(
    null
  );
  const [attemptedTask, setAttemptedTask] = useState<AgentAssignment | null>(
    null
  );

  const loadTasks = useCallback(async (): Promise<void> => {
    if (!agentId) {
      setTasks([]);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const data = await pickupAgentService.getPickupTasksByAgentId(agentId);
      setTasks(data || []);
    } catch {
      showToast(
        "Pickup tasks load failed",
        "Unable to load assigned pickup tasks.",
        "danger"
      );
    } finally {
      setIsLoading(false);
    }
  }, [agentId, showToast]);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  const filteredTasks = useMemo(() => {
    if (filter === "ALL") {
      return tasks;
    }

    return tasks.filter((task) => task.status === filter);
  }, [tasks, filter]);

  const summary = useMemo(() => {
    return {
      total: tasks.length,
      assigned: tasks.filter((task) => task.status === "ASSIGNED").length,
      outForPickup: tasks.filter((task) => task.status === "OUT_FOR_PICKUP")
        .length,
      attempted: tasks.filter((task) => task.status === "PICKUP_ATTEMPTED")
        .length,
      completed: tasks.filter((task) => task.status === "PICKUP_COMPLETED")
        .length,
    };
  }, [tasks]);

  const filterOptions = useMemo(
    () => [
      { value: "ALL", label: `All (${summary.total})` },
      { value: "ASSIGNED", label: `Assigned (${summary.assigned})` },
      {
        value: "OUT_FOR_PICKUP",
        label: `Out for Pickup (${summary.outForPickup})`,
      },
      {
        value: "PICKUP_ATTEMPTED",
        label: `Pickup Attempted (${summary.attempted})`,
      },
      {
        value: "PICKUP_COMPLETED",
        label: `Pickup Completed (${summary.completed})`,
      },
    ],
    [summary]
  );

  const updateTaskInState = (updatedTask: AgentAssignment): void => {
    setTasks((previousTasks) =>
      previousTasks.map((task) => {
        const isMatch =
          (task.id && task.id === updatedTask.id) ||
          (task.assignmentId &&
            updatedTask.assignmentId &&
            task.assignmentId === updatedTask.assignmentId);

        return isMatch ? updatedTask : task;
      })
    );
  };

  const handleStartPickup = async (
    assignment: AgentAssignment
  ): Promise<void> => {
    const targetId = assignment.id || assignment.assignmentId || "";
    try {
      setUpdatingTaskId(targetId);

      const updatedTask = await pickupAgentService.startPickup(assignment);

      updateTaskInState(updatedTask);

      showToast(
        "Pickup started",
        `Pickup started for ${assignment.taskId}.`,
        "success"
      );
    } catch {
      showToast(
        "Pickup start failed",
        "Unable to start pickup task.",
        "danger"
      );
    } finally {
      setUpdatingTaskId("");
    }
  };

  const handleMarkAttempted = async (
    assignment: AgentAssignment
  ): Promise<void> => {
    setAttemptedTask(assignment);
  };

  const handleSubmitAttemptReason = async (reason: string): Promise<void> => {
    if (!attemptedTask) {
      return;
    }

    const targetId = attemptedTask.id || attemptedTask.assignmentId || "";

    try {
      setUpdatingTaskId(targetId);

      const updatedTask = await pickupAgentService.markPickupAttempted({
        assignment: attemptedTask,
        remarks: reason,
      });

      updateTaskInState(updatedTask);

      showToast(
        "Pickup attempt recorded",
        `Pickup attempt reason saved for ${attemptedTask.taskId}.`,
        "warning"
      );

      setAttemptedTask(null);
    } catch {
      showToast(
        "Attempt update failed",
        "Unable to mark pickup attempted.",
        "danger"
      );
    } finally {
      setUpdatingTaskId("");
    }
  };

  const handleCompletePickup = (assignment: AgentAssignment): void => {
    setSelectedTask(assignment);
  };

  const handleCloseProofModal = (): void => {
    if (updatingTaskId) {
      return;
    }

    setSelectedTask(null);
  };

  const handleCloseAttemptModal = (): void => {
    if (updatingTaskId) {
      return;
    }

    setAttemptedTask(null);
  };

  const handleSubmitProof = async (
    proofPayload: CreatePickupProofPayload
  ): Promise<void> => {
    if (!selectedTask) {
      return;
    }

    const targetId = selectedTask.id || selectedTask.assignmentId || "";

    try {
      setUpdatingTaskId(targetId);

      const result = await pickupAgentService.completePickup({
        assignment: selectedTask,
        proofPayload,
      });

      updateTaskInState(result.assignment);

      showToast(
        "Pickup completed",
        `Pickup completed for ${selectedTask.taskId}.`,
        "success"
      );

      setSelectedTask(null);
    } catch {
      showToast(
        "Pickup completion failed",
        "Unable to complete pickup with proof.",
        "danger"
      );
    } finally {
      setUpdatingTaskId("");
    }
  };

  if (isLoading) {
    return (
      <main className="myn-agent-panel" style={{ padding: "48px 16px" }}>
        <Loader message="Loading pickup tasks..." />
      </main>
    );
  }

  const kpiItems: Array<{
    label: string;
    count: number;
    key: PickupTaskFilter;
  }> = [
    { label: "Total", count: summary.total, key: "ALL" },
    { label: "Assigned", count: summary.assigned, key: "ASSIGNED" },
    {
      label: "Out for Pickup",
      count: summary.outForPickup,
      key: "OUT_FOR_PICKUP",
    },
    {
      label: "Attempted",
      count: summary.attempted,
      key: "PICKUP_ATTEMPTED",
    },
    {
      label: "Completed",
      count: summary.completed,
      key: "PICKUP_COMPLETED",
    },
  ];

  return (
    <main>
      <div className="myn-agent-page-head">
        <div>
          <h1 className="myn-agent-page-title">Pickup Agent Dashboard</h1>
          <p className="myn-agent-page-sub">
            View assigned return pickups, update pickup status, and capture
            pickup proof.
          </p>
        </div>

        <button
          type="button"
          className="myn-agent-btn myn-agent-btn-outline"
          onClick={() => void loadTasks()}
          disabled={isLoading}
        >
          <i className="bi bi-arrow-clockwise" />
          Refresh
        </button>
      </div>

      <div className="myn-agent-kpi-5-grid">
        {kpiItems.map((item) => {
          const isActive = filter === item.key;

          return (
            <button
              key={item.key}
              type="button"
              className="myn-agent-kpi"
              style={{
                textAlign: "left",
                cursor: "pointer",
                background: isActive ? "#fff0f3" : "#ffffff",
                borderColor: isActive ? "#ffc6d3" : "#eaeaec",
                borderTopColor: isActive ? "#ff3f6c" : "#282c3f",
                borderTopWidth: 2,
              }}
              onClick={() => setFilter(item.key)}
            >
              <span
                className="myn-agent-kpi-label"
                style={{ color: isActive ? "#e63562" : undefined }}
              >
                {item.label}
              </span>
              <strong
                className="myn-agent-kpi-value"
                style={{ color: isActive ? "#ff3f6c" : undefined }}
              >
                {item.count}
              </strong>
            </button>
          );
        })}
      </div>

      <div
        className="myn-agent-panel"
        style={{ padding: 16, marginBottom: 16 }}
      >
        <div style={{ maxWidth: 320 }}>
          <label className="myn-agent-label">Status Filter</label>
          <ResponsiveDropdown
            value={filter}
            options={filterOptions}
            onChange={(value) => setFilter(value as PickupTaskFilter)}
          />
        </div>
      </div>

      {filteredTasks.length === 0 ? (
        <div className="myn-agent-panel" style={{ padding: "32px 16px" }}>
          <EmptyState
            title="No pickup tasks found"
            message={`No pickup tasks match the "${filter}" filter.`}
            iconClassName="bi bi-arrow-return-left"
          />
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(460px, 1fr))",
            gap: 16,
          }}
        >
          {filteredTasks.map((task) => {
            const taskId = task.id || task.assignmentId;
            return (
              <PickupTaskCard
                key={taskId}
                assignment={task}
                isUpdating={updatingTaskId === taskId}
                onStartPickup={handleStartPickup}
                onMarkAttempted={handleMarkAttempted}
                onCompletePickup={handleCompletePickup}
              />
            );
          })}
        </div>
      )}

      {selectedTask ? (
        <PickupProofModal
          assignment={selectedTask}
          isSaving={
            updatingTaskId === (selectedTask.id || selectedTask.assignmentId)
          }
          onClose={handleCloseProofModal}
          onSubmit={handleSubmitProof}
        />
      ) : null}

      {attemptedTask ? (
        <PickupAttemptFailedModal
          assignment={attemptedTask}
          isSaving={
            updatingTaskId === (attemptedTask.id || attemptedTask.assignmentId)
          }
          onClose={handleCloseAttemptModal}
          onSubmit={handleSubmitAttemptReason}
        />
      ) : null}
    </main>
  );
};

export default PickupAgentDashboardPage;