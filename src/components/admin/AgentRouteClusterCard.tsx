import { agentRoutePlanningService } from "../../services/agentRoutePlanningService";
import type { AgentRouteCluster } from "../../types/agentRoutePlanning";
import "../../styles/adminPortal.css";

type AgentRouteClusterCardProps = {
  cluster: AgentRouteCluster;
};

const formatLabel = (value?: string): string => {
  if (!value) {
    return "Not Available";
  }

  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

const getPriorityPillClass = (priority?: string): string => {
  if (priority === "URGENT" || priority === "HIGH") {
    return "is-danger";
  }

  if (priority === "MEDIUM") {
    return "is-warning";
  }

  return "is-muted";
};

const AgentRouteClusterCard = ({ cluster }: AgentRouteClusterCardProps) => {
  const suggestedAgents = cluster?.suggestedAgents ?? [];
  const tasks = cluster?.tasks ?? [];

  return (
    <article className="myn-admin-task-card">
      <div className="myn-admin-task-head">
        <div>
          <div className="myn-admin-chip-row">
            <span className="myn-admin-chip">Pincode {cluster.pincode}</span>

            {cluster.city ? (
              <span className="myn-admin-chip">{cluster.city}</span>
            ) : null}

            <span className="myn-admin-chip">
              {formatLabel(cluster.taskType)}
            </span>
          </div>

          <h3 className="myn-admin-task-title">
            {cluster.totalTasks} task{cluster.totalTasks === 1 ? "" : "s"} in
            this cluster
          </h3>

          <p className="myn-admin-task-meta">
            Scheduled:{" "}
            {agentRoutePlanningService.formatDate(cluster.scheduledDate)}
          </p>
        </div>

        {cluster.urgentTasks > 0 ? (
          <span className="myn-admin-pill is-danger">
            {cluster.urgentTasks} high priority
          </span>
        ) : (
          <span className="myn-admin-pill is-success">Normal priority</span>
        )}
      </div>

      <div className="myn-admin-mini-stats">
        <div className="myn-admin-mini-stat">
          <span className="myn-admin-mini-stat-label">Pickups</span>
          <span className="myn-admin-mini-stat-value">
            {cluster.pickupTasks}
          </span>
        </div>

        <div className="myn-admin-mini-stat">
          <span className="myn-admin-mini-stat-label">Deliveries</span>
          <span className="myn-admin-mini-stat-value">
            {cluster.deliveryTasks}
          </span>
        </div>

        <div className="myn-admin-mini-stat">
          <span className="myn-admin-mini-stat-label">Unassigned</span>
          <span className="myn-admin-mini-stat-value">
            {cluster.unassignedTasks}
          </span>
        </div>

        <div className="myn-admin-mini-stat">
          <span className="myn-admin-mini-stat-label">Assigned</span>
          <span className="myn-admin-mini-stat-value">
            {cluster.assignedTasks}
          </span>
        </div>
      </div>

      <div className="myn-admin-sub-box is-white">
        <h4 className="myn-admin-sub-title">Suggested Agents</h4>

        {suggestedAgents.length === 0 ? (
          <div className="myn-admin-capacity-box is-full">
            No available agent suggestions found. Check agent service pincodes,
            agent type, or max daily capacity.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {suggestedAgents.map((suggestion) => (
              <div
                className="myn-admin-list-item is-soft"
                key={suggestion.agent.agentId || suggestion.agent.id}
              >
                <div className="myn-admin-list-item-row">
                  <div>
                    <div className="myn-admin-cell-main">
                      {suggestion.agent.name}
                    </div>
                    <div className="myn-admin-cell-sub">
                      {suggestion.agent.agentId} ·{" "}
                      {formatLabel(suggestion.agent.agentType)}
                    </div>
                  </div>

                  <div style={{ textAlign: "right" }}>
                    <span
                      className={`myn-admin-pill ${
                        suggestion.isPincodeSupported
                          ? "is-success"
                          : "is-warning"
                      }`}
                    >
                      Score {suggestion.score}
                    </span>
                    <div
                      className="myn-admin-cell-sub"
                      style={{ marginTop: 4 }}
                    >
                      Capacity: {suggestion.remainingCapacity}
                    </div>
                  </div>
                </div>

                <p
                  className="myn-admin-cell-sub"
                  style={{ margin: "6px 0 0" }}
                >
                  {suggestion.recommendationReason}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="myn-admin-sub-box">
        <h4 className="myn-admin-sub-title">Cluster Tasks</h4>

        <div className="myn-admin-scroll-list">
          {tasks.map((task) => (
            <div
              className="myn-admin-list-item"
              key={task.assignment?.id || task.taskId}
            >
              <div className="myn-admin-list-item-row">
                <div>
                  <div className="myn-admin-cell-main">{task.taskId}</div>
                  <div className="myn-admin-cell-sub">
                    {formatLabel(task.taskType)} · {task.customerName}
                  </div>
                </div>

                <div style={{ textAlign: "right" }}>
                  <span
                    className={`myn-admin-pill ${getPriorityPillClass(
                      task.priority,
                    )}`}
                  >
                    {formatLabel(task.priority)}
                  </span>
                  <div className="myn-admin-cell-sub" style={{ marginTop: 4 }}>
                    {task.agentName ?? "Unassigned"}
                  </div>
                </div>
              </div>

              <div className="myn-admin-cell-sub" style={{ marginTop: 6 }}>
                {task.address}
              </div>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
};

export default AgentRouteClusterCard;