import { useEffect, useMemo, useState } from "react";
import ResponsiveCalendar from "../common/ResponsiveCalendar";
import ResponsiveDropdown from "../common/ResponsiveDropdown";
import type {
  AgentAssignment,
  AgentProfile,
} from "../../types/agentAssignment";
import {
  getAgentRemainingCapacity,
  getDateKey,
} from "../../utils/agentWorkloadUtils";
import "../../styles/adminPortal.css";

type AdminAgentAssignmentCardProps = {
  assignment: AgentAssignment;
  agents: AgentProfile[];
  assignments?: AgentAssignment[];
  isSaving: boolean;
  onAssign: ({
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
  }) => Promise<void>;
};

const getStatusPillClass = (status: string): string => {
  if (["ASSIGNED", "ACCEPTED"].includes(status)) {
    return "is-info";
  }

  if (["PICKUP_COMPLETED", "DELIVERED"].includes(status)) {
    return "is-success";
  }

  if (["FAILED", "CANCELLED"].includes(status)) {
    return "is-danger";
  }

  if (status === "UNASSIGNED") {
    return "is-warning";
  }

  return "is-muted";
};

const formatLabel = (value: string): string => {
  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

const canAgentHandleTask = ({
  agent,
  taskType,
}: {
  agent: AgentProfile;
  taskType: AgentAssignment["taskType"];
}): boolean => {
  if (agent.status !== "ACTIVE") {
    return false;
  }

  if (agent.agentType === "BOTH") {
    return true;
  }

  if (taskType === "RETURN_PICKUP") {
    return agent.agentType === "PICKUP_AGENT";
  }

  return agent.agentType === "DELIVERY_AGENT";
};

const AdminAgentAssignmentCard = ({
  assignment,
  agents = [],
  assignments = [],
  isSaving,
  onAssign,
}: AdminAgentAssignmentCardProps) => {
  const eligibleAgents = useMemo(() => {
    const filteredAgents = agents.filter((agent) =>
      canAgentHandleTask({
        agent,
        taskType: assignment.taskType,
      }),
    );

    const uniqueAgentMap = new Map<string, AgentProfile>();

    filteredAgents.forEach((agent) => {
      const key = agent.agentId || agent.id;

      if (!uniqueAgentMap.has(key)) {
        uniqueAgentMap.set(key, agent);
      }
    });

    return Array.from(uniqueAgentMap.values());
  }, [agents, assignment.taskType]);

  const agentOptions = useMemo(() => {
    return [
      { value: "", label: "Select agent" },
      ...eligibleAgents.map((agent) => ({
        value: agent.agentId || agent.id,
        label: `${agent.name} · ${formatLabel(agent.agentType)}`,
      })),
    ];
  }, [eligibleAgents]);

  const [selectedAgentId, setSelectedAgentId] = useState<string>(
    assignment.agentId ?? "",
  );
  const [scheduledDate, setScheduledDate] = useState<string>(
    assignment.scheduledDate?.slice(0, 10) ??
      new Date().toISOString().slice(0, 10),
  );
  const [scheduledSlot, setScheduledSlot] = useState<string>(
    assignment.scheduledSlot ?? "",
  );
  const [remarks, setRemarks] = useState<string>(assignment.remarks ?? "");

  useEffect(() => {
    setSelectedAgentId(assignment.agentId ?? "");
    setScheduledDate(
      assignment.scheduledDate?.slice(0, 10) ??
        new Date().toISOString().slice(0, 10),
    );
    setScheduledSlot(assignment.scheduledSlot ?? "");
    setRemarks(assignment.remarks ?? "");
  }, [
    assignment.agentId,
    assignment.scheduledDate,
    assignment.scheduledSlot,
    assignment.remarks,
  ]);

  const selectedAgent = eligibleAgents.find(
    (agent) =>
      (agent.agentId && agent.agentId === selectedAgentId) ||
      agent.id === selectedAgentId,
  );

  const capacity = selectedAgent
    ? getAgentRemainingCapacity({
        agent: selectedAgent,
        assignments,
        scheduledDate,
        ignoreAssignmentDbId: assignment.id,
      })
    : null;

  const isCapacityReached = Boolean(capacity?.isCapacityReached);

  const taskIcon =
    assignment.taskType === "RETURN_PICKUP"
      ? "bi bi-arrow-return-left"
      : "bi bi-truck";

  const handleAssignClick = () => {
    if (!selectedAgent || isCapacityReached) {
      return;
    }

    let isoScheduledDate: string | undefined = assignment.scheduledDate;

    if (scheduledDate) {
      const parsed = new Date(scheduledDate);
      if (!Number.isNaN(parsed.getTime())) {
        isoScheduledDate = parsed.toISOString();
      }
    }

    void onAssign({
      assignment,
      agent: selectedAgent,
      scheduledDate: isoScheduledDate,
      scheduledSlot: scheduledSlot.trim() || assignment.scheduledSlot,
      remarks: remarks.trim() || undefined,
    });
  };

  return (
    <article className="myn-admin-task-card">
      <div className="myn-admin-task-head">
        <div>
          <div className="myn-admin-chip-row">
            <span className="myn-admin-chip">
              <i className={taskIcon} />
              {formatLabel(assignment.taskType)}
            </span>

            <span className="myn-admin-chip">{assignment.assignmentId}</span>
          </div>

          <h3 className="myn-admin-task-title">
            {assignment.customerName || "Customer"}
          </h3>

          <p className="myn-admin-task-meta">
            Task: <strong>{assignment.taskId}</strong>
            {assignment.orderId ? (
              <>
                {" "}
                · Order: <strong>{assignment.orderId}</strong>
              </>
            ) : null}
          </p>
        </div>

        <span
          className={`myn-admin-pill ${getStatusPillClass(assignment.status)}`}
        >
          {formatLabel(assignment.status)}
        </span>
      </div>

      <div className="myn-admin-info-box">
        <div>
          <strong>Address:</strong> {assignment.address}
        </div>

        {assignment.pincode ? (
          <div>
            <strong>Pincode:</strong> {assignment.pincode}
          </div>
        ) : null}

        {assignment.customerPhone ? (
          <div>
            <strong>Phone:</strong> {assignment.customerPhone}
          </div>
        ) : null}

        {assignment.scheduledSlot ? (
          <div>
            <strong>Current Slot:</strong> {assignment.scheduledSlot}
          </div>
        ) : null}
      </div>

      {assignment.agentId ? (
        <div className="myn-admin-assigned-box">
          <strong>Assigned Agent:</strong> {assignment.agentName}{" "}
          {assignment.agentPhone ? `(${assignment.agentPhone})` : ""}
        </div>
      ) : null}

      <div className="myn-admin-form-grid">
        <div className="myn-admin-col-6">
          <label
            className="myn-admin-label"
            htmlFor={`agent-select-${assignment.id}`}
          >
            Agent
          </label>
          <ResponsiveDropdown
            id={`agent-select-${assignment.id}`}
            value={selectedAgentId}
            options={agentOptions}
            onChange={setSelectedAgentId}
            placeholder="Select agent"
            disabled={isSaving}
          />
        </div>

        <div className="myn-admin-col-3">
          <label
            className="myn-admin-label"
            htmlFor={`agent-date-${assignment.id}`}
          >
            Date
          </label>
          <ResponsiveCalendar
            id={`agent-date-${assignment.id}`}
            value={scheduledDate}
            onChange={setScheduledDate}
            placeholder="Select date"
            disabled={isSaving}
          />
        </div>

        <div className="myn-admin-col-3">
          <label
            className="myn-admin-label"
            htmlFor={`agent-slot-${assignment.id}`}
          >
            Slot
          </label>
          <input
            id={`agent-slot-${assignment.id}`}
            className="myn-admin-input"
            value={scheduledSlot}
            disabled={isSaving}
            placeholder="10 AM - 1 PM"
            onChange={(event) => setScheduledSlot(event.target.value)}
          />
        </div>

        <div className="myn-admin-col-12">
          <label
            className="myn-admin-label"
            htmlFor={`agent-remarks-${assignment.id}`}
          >
            Remarks
          </label>
          <textarea
            id={`agent-remarks-${assignment.id}`}
            className="myn-admin-textarea"
            rows={2}
            value={remarks}
            disabled={isSaving}
            onChange={(event) => setRemarks(event.target.value)}
            placeholder="Assignment remarks..."
          />
        </div>
      </div>

      {selectedAgent && capacity ? (
        <div
          className={`myn-admin-capacity-box ${
            isCapacityReached
              ? "is-full"
              : capacity.isUnlimited
                ? ""
                : "is-ok"
          }`}
        >
          <strong>Agent Capacity:</strong>{" "}
          {capacity.isUnlimited ? (
            <>
              {selectedAgent.name} has no daily task limit configured for{" "}
              {getDateKey(scheduledDate)}.
            </>
          ) : (
            <>
              {selectedAgent.name} has {capacity.assignedCount}/
              {capacity.maxDailyTasks} tasks assigned for{" "}
              {getDateKey(scheduledDate)}. Remaining capacity:{" "}
              {capacity.remainingCapacity}.
            </>
          )}
          {isCapacityReached ? (
            <div className="myn-admin-capacity-warn">
              This agent has reached the max daily task limit. Choose another
              agent or another date.
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="myn-admin-task-foot">
        <button
          type="button"
          className="myn-admin-btn myn-admin-btn-primary"
          disabled={isSaving || !selectedAgent || isCapacityReached}
          onClick={handleAssignClick}
        >
          {isSaving ? (
            <>
              <span className="myn-admin-spin" />
              Assigning...
            </>
          ) : assignment.agentId ? (
            <>
              <i className="bi bi-arrow-repeat" />
              Reassign Agent
            </>
          ) : (
            <>
              <i className="bi bi-person-plus" />
              Assign Agent
            </>
          )}
        </button>
      </div>
    </article>
  );
};

export default AdminAgentAssignmentCard;