import { useMemo } from "react";
import type {
  AgentAssignment,
  AgentProfile,
} from "../../types/agentAssignment";
import "../../styles/adminPortal.css";

type AgentWorkloadSummaryProps = {
  agents?: AgentProfile[];
  assignments?: AgentAssignment[];
};

const AgentWorkloadSummary = ({
  agents = [],
  assignments = [],
}: AgentWorkloadSummaryProps) => {
  const metrics = useMemo(() => {
    let assigned = 0;
    let unassigned = 0;
    let pickup = 0;
    let delivery = 0;

    for (const assignment of assignments) {
      if (assignment.status === "UNASSIGNED") {
        unassigned++;
      } else {
        assigned++;
      }

      if (assignment.taskType === "RETURN_PICKUP") {
        pickup++;
      } else if (assignment.taskType === "ORDER_DELIVERY") {
        delivery++;
      }
    }

    const activeAgents = agents.filter(
      (agent) => agent.status === "ACTIVE",
    ).length;

    return {
      activeAgents,
      totalTasks: assignments.length,
      assigned,
      unassigned,
      pickup,
      delivery,
    };
  }, [agents, assignments]);

  const summaryItems = [
    {
      label: "Active Agents",
      value: metrics.activeAgents,
      iconClassName: "bi bi-person-check",
      tone: "is-teal",
    },
    {
      label: "Total Tasks",
      value: metrics.totalTasks,
      iconClassName: "bi bi-list-task",
      tone: "is-charcoal",
    },
    {
      label: "Assigned",
      value: metrics.assigned,
      iconClassName: "bi bi-check-circle",
      tone: "is-teal",
    },
    {
      label: "Unassigned",
      value: metrics.unassigned,
      iconClassName: "bi bi-exclamation-circle",
      tone: "is-amber",
    },
    {
      label: "Return Pickups",
      value: metrics.pickup,
      iconClassName: "bi bi-arrow-return-left",
      tone: "is-pink",
    },
    {
      label: "Deliveries",
      value: metrics.delivery,
      iconClassName: "bi bi-truck",
      tone: "is-pink",
    },
  ];

  return (
    <div className="myn-admin-kpi-6-grid">
      {summaryItems.map((item) => (
        <div className="myn-admin-kpi-compact" key={item.label}>
          <div>
            <p className="myn-admin-kpi-label">{item.label}</p>
            <p className="myn-admin-kpi-value">{item.value}</p>
          </div>

          <span className={`myn-admin-kpi-compact-icon ${item.tone}`}>
            <i className={item.iconClassName} />
          </span>
        </div>
      ))}
    </div>
  );
};

export default AgentWorkloadSummary;