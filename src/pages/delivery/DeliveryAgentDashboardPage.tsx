import { useCallback, useEffect, useMemo, useState } from "react";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import DeliveryAttemptFailedModal from "../../components/delivery/DeliveryAttemptFailedModal";
import DeliveryProofModal from "../../components/delivery/DeliveryProofModal";
import DeliveryTaskCard from "../../components/delivery/DeliveryTaskCard";
import { useAuth } from "../../context/useAuth";
import { useToast } from "../../context/useToast";
import { deliveryAgentService } from "../../services/deliveryAgentService";
import type { AgentAssignment } from "../../types/agentAssignment";
import type { CreateDeliveryProofPayload } from "../../types/deliveryAgent";
import "../../components/agent/AgentLayout.css";

type DeliveryTaskFilter =
  | "ALL"
  | "ASSIGNED"
  | "OUT_FOR_DELIVERY"
  | "DELIVERY_ATTEMPTED"
  | "DELIVERED";

const DeliveryAgentDashboardPage = () => {
  const { currentUser } = useAuth();
  const { showToast } = useToast();

  const agentId =
    (currentUser as { deliveryPartnerId?: string; partnerId?: string } | null)
      ?.deliveryPartnerId ??
    (currentUser as { partnerId?: string } | null)?.partnerId ??
    currentUser?.id ??
    "";

  const [tasks, setTasks] = useState<AgentAssignment[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [updatingTaskId, setUpdatingTaskId] = useState<string>("");
  const [filter, setFilter] = useState<DeliveryTaskFilter>("ALL");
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
      const data =
        await deliveryAgentService.getDeliveryTasksByAgentId(agentId);
      setTasks(data);
    } catch {
      showToast(
        "Delivery tasks load failed",
        "Unable to load assigned delivery tasks.",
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
      outForDelivery: tasks.filter((task) => task.status === "OUT_FOR_DELIVERY")
        .length,
      attempted: tasks.filter((task) =>
        ["DELIVERY_ATTEMPTED", "FAILED"].includes(task.status)
      ).length,
      delivered: tasks.filter((task) => task.status === "DELIVERED").length,
    };
  }, [tasks]);

  const filterOptions = useMemo(
    () => [
      { value: "ALL", label: `All (${summary.total})` },
      { value: "ASSIGNED", label: `Assigned (${summary.assigned})` },
      {
        value: "OUT_FOR_DELIVERY",
        label: `Out for Delivery (${summary.outForDelivery})`,
      },
      {
        value: "DELIVERY_ATTEMPTED",
        label: `Delivery Attempted (${summary.attempted})`,
      },
      { value: "DELIVERED", label: `Delivered (${summary.delivered})` },
    ],
    [summary]
  );

  const updateTaskInState = (updatedTask: AgentAssignment): void => {
    const targetId = updatedTask.id || updatedTask.assignmentId;
    setTasks((previousTasks) =>
      previousTasks.map((task) => {
        const currentId = task.id || task.assignmentId;
        return currentId === targetId ? updatedTask : task;
      })
    );
  };

  const handleStartDelivery = async (
    assignment: AgentAssignment
  ): Promise<void> => {
    const targetId = assignment.id || assignment.assignmentId;
    try {
      setUpdatingTaskId(targetId);

      const updatedTask = await deliveryAgentService.startDelivery(assignment);

      updateTaskInState(updatedTask);

      showToast(
        "Delivery started",
        `Delivery started for ${assignment.taskId}.`,
        "success"
      );
    } catch {
      showToast(
        "Delivery start failed",
        "Unable to start delivery task.",
        "danger"
      );
    } finally {
      setUpdatingTaskId("");
    }
  };

  const handleMarkAttempted = (assignment: AgentAssignment): void => {
    setAttemptedTask(assignment);
  };

  const handleSubmitAttemptReason = async (reason: string): Promise<void> => {
    if (!attemptedTask) {
      return;
    }

    const targetId = attemptedTask.id || attemptedTask.assignmentId;

    try {
      setUpdatingTaskId(targetId);

      const updatedTask = await deliveryAgentService.markDeliveryAttempted({
        assignment: attemptedTask,
        remarks: reason,
      });

      updateTaskInState(updatedTask);

      showToast(
        "Delivery attempt recorded",
        `Delivery attempt reason saved for ${attemptedTask.taskId}.`,
        "warning"
      );

      setAttemptedTask(null);
    } catch {
      showToast(
        "Attempt update failed",
        "Unable to mark delivery attempted.",
        "danger"
      );
    } finally {
      setUpdatingTaskId("");
    }
  };

  const handleCompleteDelivery = (assignment: AgentAssignment): void => {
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
    proofPayload: CreateDeliveryProofPayload
  ): Promise<void> => {
    if (!selectedTask) {
      return;
    }

    const targetId = selectedTask.id || selectedTask.assignmentId;

    try {
      setUpdatingTaskId(targetId);

      const result = await deliveryAgentService.completeDelivery({
        assignment: selectedTask,
        proofPayload,
      });

      updateTaskInState(result.assignment);

      showToast(
        "Delivery completed",
        `Delivery completed for ${selectedTask.taskId}.`,
        "success"
      );

      setSelectedTask(null);
    } catch {
      showToast(
        "Delivery completion failed",
        "Unable to complete delivery with proof.",
        "danger"
      );
    } finally {
      setUpdatingTaskId("");
    }
  };

  if (isLoading) {
    return (
      <main className="myn-agent-panel" style={{ padding: "48px 16px" }}>
        <Loader message="Loading delivery tasks..." />
      </main>
    );
  }

  const kpiItems: Array<{
    label: string;
    count: number;
    key: DeliveryTaskFilter;
  }> = [
    { label: "Total", count: summary.total, key: "ALL" },
    { label: "Assigned", count: summary.assigned, key: "ASSIGNED" },
    {
      label: "Out for Delivery",
      count: summary.outForDelivery,
      key: "OUT_FOR_DELIVERY",
    },
    {
      label: "Attempted",
      count: summary.attempted,
      key: "DELIVERY_ATTEMPTED",
    },
    { label: "Delivered", count: summary.delivered, key: "DELIVERED" },
  ];

  return (
    <main>
      <div className="myn-agent-page-head">
        <div>
          <h1 className="myn-agent-page-title">Delivery Agent Dashboard</h1>
          <p className="myn-agent-page-sub">
            View assigned deliveries, update delivery status, and capture
            delivery proof.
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
            onChange={(value) => setFilter(value as DeliveryTaskFilter)}
          />
        </div>
      </div>

      {filteredTasks.length === 0 ? (
        <div className="myn-agent-panel" style={{ padding: "32px 16px" }}>
          <EmptyState
            title="No delivery tasks found"
            message="No delivery tasks match the selected filter."
            iconClassName="bi bi-truck"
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
              <DeliveryTaskCard
                key={taskId}
                assignment={task}
                isUpdating={updatingTaskId === taskId}
                onStartDelivery={handleStartDelivery}
                onMarkAttempted={handleMarkAttempted}
                onCompleteDelivery={handleCompleteDelivery}
              />
            );
          })}
        </div>
      )}

      {selectedTask ? (
        <DeliveryProofModal
          assignment={selectedTask}
          isSaving={
            updatingTaskId === (selectedTask.id || selectedTask.assignmentId)
          }
          onClose={handleCloseProofModal}
          onSubmit={handleSubmitProof}
        />
      ) : null}

      {attemptedTask ? (
        <DeliveryAttemptFailedModal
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

export default DeliveryAgentDashboardPage;