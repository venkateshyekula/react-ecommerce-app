import { useCallback, useEffect, useMemo, useState } from "react";
import { BellIcon, RefreshCwIcon } from "../../components/agent/AgentMobileIcons";
import AgentMobileSummaryCards from "../../components/agent/AgentMobileSummaryCards";
import AgentMobileTaskCard from "../../components/agent/AgentMobileTaskCard";
import AgentMobileTaskFilters from "../../components/agent/AgentMobileTaskFilters";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import { useAuth } from "../../context/useAuth";
import { useToast } from "../../context/useToast";
import {
  agentMobileExperienceService,
  requestNotificationPermission,
  showLocalNotification,
} from "../../services/agentMobileExperienceService";
import type {
  AgentMobileDashboardData,
  AgentMobileFilters,
  AgentMobileTaskUpdatePayload,
} from "../../types/agentMobileExperience";
import "../../components/agent/AgentLayout.css";

const defaultFilters: AgentMobileFilters = {
  searchText: "",
  status: "ALL",
  taskType: "ALL",
  priority: "ALL",
};

interface AgentAuthUser {
  id?: string;
  name?: string;
  role?: string;
  partnerId?: string;
  pickupPartnerId?: string;
  deliveryPartnerId?: string;
}

const getAuthenticatedAgentId = (user?: AgentAuthUser | null): string => {
  if (!user) {
    return "";
  }

  if (user.role === "PICKUP_AGENT") {
    return user.pickupPartnerId ?? user.partnerId ?? "";
  }

  if (user.role === "DELIVERY_AGENT") {
    return user.deliveryPartnerId ?? user.partnerId ?? "";
  }

  return "";
};

const AgentMobileExperiencePage = () => {
  const { showToast } = useToast();
  const auth = useAuth();

  const authenticatedUser = (
    auth && typeof auth === "object"
      ? "user" in auth
        ? auth.user
        : "currentUser" in auth
          ? auth.currentUser
          : null
      : null
  ) as AgentAuthUser | null;

  const authenticatedAgentId = getAuthenticatedAgentId(authenticatedUser);

  const isFieldAgent =
    authenticatedUser?.role === "PICKUP_AGENT" ||
    authenticatedUser?.role === "DELIVERY_AGENT";

  const [dashboardData, setDashboardData] =
    useState<AgentMobileDashboardData | null>(null);
  const [filters, setFilters] = useState<AgentMobileFilters>(defaultFilters);
  const [agentIdInput, setAgentIdInput] = useState<string>(
    authenticatedAgentId ||
      agentMobileExperienceService.getCurrentAgentId() ||
      "",
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [savingTaskId, setSavingTaskId] = useState<string>("");

  const [notificationPermission, setNotificationPermission] = useState<
    NotificationPermission | "unsupported"
  >(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      return Notification.permission;
    }
    return "unsupported";
  });

  const loadDashboard = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);
      const response = await agentMobileExperienceService.getDashboardData();
      setDashboardData(response);
    } catch (caughtError) {
      showToast(
        "Agent mobile dashboard failed",
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to load assigned agent tasks.",
        "danger",
      );
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (authenticatedAgentId) {
      agentMobileExperienceService.setCurrentAgentId(authenticatedAgentId);
      setAgentIdInput(authenticatedAgentId);
    }

    void loadDashboard();
  }, [authenticatedAgentId, loadDashboard]);

  const filteredTasks = useMemo(() => {
    const tasks = dashboardData?.tasks ?? [];
    const search = filters.searchText.trim().toLowerCase();

    return tasks.filter((task) => {
      const searchableText = [
        task.taskId,
        task.id,
        task.assignmentId ?? "",
        task.returnRequestId ?? "",
        task.orderId ?? "",
        task.trackingId ?? "",
        task.customer?.customerName ?? "",
        task.customer?.customerPhone ?? "",
        task.address?.city ?? "",
        task.address?.state ?? "",
        task.address?.pincode ?? "",
        task.productName ?? "",
        task.status,
        task.priority,
        task.taskType,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        (!search || searchableText.includes(search)) &&
        (filters.status === "ALL" || task.status === filters.status) &&
        (filters.taskType === "ALL" || task.taskType === filters.taskType) &&
        (filters.priority === "ALL" || task.priority === filters.priority)
      );
    });
  }, [dashboardData, filters]);

  const handleAgentFilterApply = async (): Promise<void> => {
    const normalizedAgentId = agentIdInput.trim();

    if (normalizedAgentId) {
      agentMobileExperienceService.setCurrentAgentId(normalizedAgentId);
    } else {
      agentMobileExperienceService.clearCurrentAgentId();
    }

    await loadDashboard();
  };

  const handleEnableNotifications = async (): Promise<void> => {
    try {
      const isGranted = await requestNotificationPermission();
      const permissionState: NotificationPermission = isGranted
        ? "granted"
        : "denied";
      setNotificationPermission(permissionState);

      if (isGranted) {
        showToast(
          "Notifications enabled",
          "Task status notifications are now enabled.",
          "success",
        );

        showLocalNotification("ShopEase notifications enabled", {
          body: "Agent task updates will appear here.",
          tag: "agent-mobile-notifications-enabled",
        });
        return;
      }

      showToast(
        "Notifications not enabled",
        "Browser notification permission was not granted.",
        "warning",
      );
    } catch {
      showToast(
        "Notifications unavailable",
        "Unable to enable browser notifications.",
        "warning",
      );
    }
  };

  const handleTaskUpdate = async (
    payload: AgentMobileTaskUpdatePayload,
  ): Promise<void> => {
    const { task, nextStatus } = payload;

    try {
      setSavingTaskId(task.id);

      await agentMobileExperienceService.updateTaskStatus(payload);
      await loadDashboard();

      const formattedStatus = nextStatus.replace(/_/g, " ");

      showToast(
        "Task updated",
        `Task ${task.taskId} updated to ${formattedStatus}.`,
        "success",
      );

      showLocalNotification("Task Status Updated", {
        body: `Task ${task.taskId} marked as ${formattedStatus}.`,
        tag: task.taskId,
      });
    } catch (caughtError) {
      showToast(
        "Task update failed",
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to update the agent task.",
        "danger",
      );

      throw caughtError;
    } finally {
      setSavingTaskId("");
    }
  };

  if (isLoading) {
    return (
      <div className="myn-agent-panel">
        <Loader message="Loading mobile agent tasks..." />
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="myn-agent-panel">
        <EmptyState
          title="Agent mobile dashboard unavailable"
          message="Assigned agent tasks could not be loaded."
          iconClassName=""
        />
      </div>
    );
  }

  return (
    <section>
      <header className="myn-agent-mobile-head">
        <div>
          <h1 className="myn-agent-page-title">Agent Mobile Experience</h1>
          <p className="myn-agent-page-sub">
            Mobile-first task workflow with coordinates, proof uploads, OTP,
            failure reporting, and notifications.
          </p>
        </div>

        <div className="myn-agent-actions-row">
          {notificationPermission !== "unsupported" &&
            notificationPermission !== "granted" && (
              <button
                type="button"
                className="myn-agent-btn myn-agent-btn-sm myn-agent-btn-outline"
                disabled={Boolean(savingTaskId)}
                onClick={() => void handleEnableNotifications()}
              >
                <BellIcon size={13} />
                Enable Notifications
              </button>
            )}

          <button
            type="button"
            className="myn-agent-btn myn-agent-btn-sm myn-agent-btn-outline"
            disabled={Boolean(savingTaskId)}
            onClick={() => void loadDashboard()}
          >
            <RefreshCwIcon size={13} />
            Refresh
          </button>
        </div>
      </header>

      {isFieldAgent ? (
        <div className="myn-agent-panel myn-agent-mb-16">
          <div className="myn-agent-kpi-head is-centered">
            <div>
              <span className="myn-agent-kpi-label">Logged-in agent</span>
              <div className="myn-agent-agent-name">
                {authenticatedUser?.name || "Field Agent"}
              </div>
            </div>

            <span className="myn-agent-pill is-muted myn-agent-mono">
              {authenticatedAgentId || "Agent ID unavailable"}
            </span>
          </div>
        </div>
      ) : (
        <div className="myn-agent-panel myn-agent-mb-16">
          <label htmlFor="agentIdFilterInput" className="myn-agent-label">
            Agent ID Filter
          </label>

          <div className="myn-agent-inline-filter">
            <input
              id="agentIdFilterInput"
              className="myn-agent-input"
              value={agentIdInput}
              placeholder="Example: RPP-001 or DLA-001"
              disabled={Boolean(savingTaskId)}
              onChange={(event) => setAgentIdInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  void handleAgentFilterApply();
                }
              }}
            />

            <button
              type="button"
              className="myn-agent-btn myn-agent-btn-primary"
              disabled={Boolean(savingTaskId)}
              onClick={() => void handleAgentFilterApply()}
            >
              Apply
            </button>
          </div>

          <div className="myn-agent-helper-text">
            Leave blank to show all tasks. Manual filtering is available only
            for non-field-agent roles.
          </div>
        </div>
      )}

      <AgentMobileSummaryCards summary={dashboardData.summary} />

      <AgentMobileTaskFilters filters={filters} onChange={setFilters} />

      {filteredTasks.length === 0 ? (
        <div className="myn-agent-panel">
          <EmptyState
            title="No mobile tasks found"
            message="No assigned tasks match the selected filters."
            iconClassName=""
          />
        </div>
      ) : (
        <div className="myn-agent-mobile-tasks">
          {filteredTasks.map((task) => (
            <AgentMobileTaskCard
              key={task.id || task.taskId}
              task={task}
              disabled={Boolean(savingTaskId) && savingTaskId !== task.id}
              onUpdateStatus={handleTaskUpdate}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default AgentMobileExperiencePage;