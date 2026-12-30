import type { AgentMobileSummary } from "../../types/agentMobileExperience";
import {
  AlertTriangleIcon,
  CameraIcon,
  CheckCircleIcon,
  ListTaskIcon,
  MapPinIcon,
  RepeatIcon,
  UserCheckIcon,
  XCircleIcon,
} from "./AgentMobileIcons";

type AgentMobileSummaryCardsProps = {
  summary: AgentMobileSummary;
};

const AgentMobileSummaryCards = ({ summary }: AgentMobileSummaryCardsProps) => {
  const cards = [
    {
      label: "Tasks",
      value: summary.totalTasks,
      icon: <ListTaskIcon size={15} />,
      iconTone: "is-pink",
    },
    {
      label: "Assigned",
      value: summary.assignedTasks,
      icon: <UserCheckIcon size={15} />,
      iconTone: "is-info",
    },
    {
      label: "In Progress",
      value: summary.inProgressTasks,
      icon: <RepeatIcon size={15} />,
      iconTone: "is-warning",
    },
    {
      label: "Reached",
      value: summary.reachedLocationTasks,
      icon: <MapPinIcon size={15} />,
      iconTone: "is-pink",
    },
    {
      label: "Completed",
      value: summary.completedTasks,
      icon: <CheckCircleIcon size={15} />,
      iconTone: "is-success",
    },
    {
      label: "Failed",
      value: summary.failedTasks,
      icon: <XCircleIcon size={15} />,
      iconTone: "is-danger",
    },
    {
      label: "Proof Pending",
      value: summary.proofPendingTasks,
      icon: <CameraIcon size={15} />,
      iconTone: "is-warning",
    },
    {
      label: "High Priority",
      value: summary.highPriorityTasks + summary.criticalPriorityTasks,
      subValue:
        summary.criticalPriorityTasks > 0
          ? `${summary.criticalPriorityTasks} Critical`
          : undefined,
      icon: <AlertTriangleIcon size={15} />,
      iconTone: "is-danger",
    },
  ];

  return (
    <div className="myn-agent-kpi-4-grid">
      {cards.map((card) => (
        <div className="myn-agent-kpi" key={card.label}>
          <div className="myn-agent-kpi-head">
            <div>
              <span className="myn-agent-kpi-label">{card.label}</span>
              <strong className="myn-agent-kpi-value">{card.value}</strong>
              {card.subValue ? (
                <span className="myn-agent-kpi-sub">{card.subValue}</span>
              ) : null}
            </div>

            <span className={`myn-agent-kpi-icon ${card.iconTone}`}>
              {card.icon}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default AgentMobileSummaryCards;