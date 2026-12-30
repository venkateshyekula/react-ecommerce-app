import type {
  AgentMobileFilters,
  AgentMobileTaskPriority,
  AgentMobileTaskStatus,
  AgentMobileTaskType,
} from "../../types/agentMobileExperience";
import ResponsiveDropdown from "../common/ResponsiveDropdown";
import { XCircleIcon } from "./AgentMobileIcons";

type AgentMobileTaskFiltersProps = {
  filters: AgentMobileFilters;
  onChange: (filters: AgentMobileFilters) => void;
};

const statusOptions: AgentMobileTaskStatus[] = [
  "ASSIGNED",
  "ACCEPTED",
  "IN_PROGRESS",
  "REACHED_LOCATION",
  "PICKED_UP",
  "DELIVERED",
  "FAILED",
  "RESCHEDULED",
  "COMPLETED",
  "CANCELLED",
];

const typeOptions: AgentMobileTaskType[] = [
  "RETURN_PICKUP",
  "DELIVERY",
  "PROOF_VERIFICATION",
  "SUPPORT_VISIT",
];

const priorityOptions: AgentMobileTaskPriority[] = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "CRITICAL",
];

const formatLabel = (value: string): string => {
  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

const statusDropdownOptions = [
  { value: "ALL", label: "All Status" },
  ...statusOptions.map((status) => ({
    value: status,
    label: formatLabel(status),
  })),
];

const typeDropdownOptions = [
  { value: "ALL", label: "All Types" },
  ...typeOptions.map((type) => ({
    value: type,
    label: formatLabel(type),
  })),
];

const priorityDropdownOptions = [
  { value: "ALL", label: "All Priority" },
  ...priorityOptions.map((priority) => ({
    value: priority,
    label: formatLabel(priority),
  })),
];

const AgentMobileTaskFilters = ({
  filters,
  onChange,
}: AgentMobileTaskFiltersProps) => {
  const hasActiveFilters =
    Boolean(filters.searchText) ||
    filters.status !== "ALL" ||
    filters.taskType !== "ALL" ||
    filters.priority !== "ALL";

  return (
    <div className="myn-agent-panel myn-agent-mb-16">
      <div>
        <label htmlFor="agentTaskSearchInput" className="myn-agent-label">
          Search
        </label>
        <input
          id="agentTaskSearchInput"
          className="myn-agent-input"
          value={filters.searchText}
          placeholder="Search task, return, order, customer, city, pincode..."
          onChange={(event) =>
            onChange({
              ...filters,
              searchText: event.target.value,
            })
          }
        />
      </div>

      <div className="myn-agent-filter-grid">
        <div>
          <label htmlFor="agentTaskStatusSelect" className="myn-agent-label">
            Status
          </label>
          <ResponsiveDropdown
            id="agentTaskStatusSelect"
            value={filters.status}
            options={statusDropdownOptions}
            onChange={(value) =>
              onChange({
                ...filters,
                status: value as AgentMobileFilters["status"],
              })
            }
          />
        </div>

        <div>
          <label htmlFor="agentTaskTypeSelect" className="myn-agent-label">
            Type
          </label>
          <ResponsiveDropdown
            id="agentTaskTypeSelect"
            value={filters.taskType}
            options={typeDropdownOptions}
            onChange={(value) =>
              onChange({
                ...filters,
                taskType: value as AgentMobileFilters["taskType"],
              })
            }
          />
        </div>

        <div>
          <label htmlFor="agentTaskPrioritySelect" className="myn-agent-label">
            Priority
          </label>
          <ResponsiveDropdown
            id="agentTaskPrioritySelect"
            value={filters.priority}
            options={priorityDropdownOptions}
            onChange={(value) =>
              onChange({
                ...filters,
                priority: value as AgentMobileFilters["priority"],
              })
            }
          />
        </div>

        <button
          type="button"
          className="myn-agent-btn myn-agent-btn-outline myn-agent-filter-clear"
          disabled={!hasActiveFilters}
          aria-label="Clear filters"
          title="Clear filters"
          onClick={() =>
            onChange({
              searchText: "",
              status: "ALL",
              taskType: "ALL",
              priority: "ALL",
            })
          }
        >
          <XCircleIcon size={15} />
          <span className="myn-agent-filter-clear-text">Clear Filters</span>
        </button>
      </div>
    </div>
  );
};

export default AgentMobileTaskFilters;