import React from "react";
import {
  ReturnAutomationRule,
  returnAutomationActionLabels,
  returnAutomationPriorityLabels,
  returnAutomationTriggerLabels,
} from "../../types/returnAutomationRules";

interface ReturnAutomationRulesTableProps {
  records: ReturnAutomationRule[];
  loading: boolean;
  onEditRule: (rule: ReturnAutomationRule) => void;
  onToggleStatus: (rule: ReturnAutomationRule) => void;
  onDeleteRule: (rule: ReturnAutomationRule) => void;
}

const formatDateTime = (value?: string): string => {
  if (!value) {
    return "N/A";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "N/A";
  }

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getPriorityPillClass = (
  priority: ReturnAutomationRule["priority"]
): string => {
  switch (priority) {
    case "CRITICAL":
      return "myn-admin-pill is-danger";
    case "HIGH":
      return "myn-admin-pill is-warning";
    case "MEDIUM":
      return "myn-admin-pill is-info";
    case "LOW":
    default:
      return "myn-admin-pill is-success";
  }
};

const ReturnAutomationRulesTable: React.FC<ReturnAutomationRulesTableProps> = ({
  records,
  loading,
  onEditRule,
  onToggleStatus,
  onDeleteRule,
}) => {
  return (
    <div className="myn-admin-panel">
      <div className="myn-admin-panel-head">
        <div>
          <h3 className="myn-admin-panel-title">Automation Rules</h3>
          <p className="myn-admin-cell-sub" style={{ marginTop: 2 }}>
            Showing {records.length.toLocaleString()} configured return
            automation rules
          </p>
        </div>
      </div>

      <div className="myn-admin-table-wrap">
        <table className="myn-admin-table">
          <thead>
            <tr>
              <th scope="col" style={{ minWidth: 200 }}>
                Rule
              </th>
              <th scope="col">Trigger</th>
              <th scope="col">Priority</th>
              <th scope="col">Status</th>
              <th scope="col">Conditions</th>
              <th scope="col">Actions</th>
              <th scope="col">Executions</th>
              <th scope="col">Last Run</th>
              <th scope="col" style={{ textAlign: "right", minWidth: 210 }}>
                Manage
              </th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={9} className="myn-admin-empty-cell">
                  <i
                    className="bi bi-arrow-clockwise myn-admin-spin"
                    style={{ marginRight: 8 }}
                  />
                  Loading return automation rules...
                </td>
              </tr>
            ) : records.length === 0 ? (
              <tr>
                <td colSpan={9} className="myn-admin-empty-cell">
                  <div className="myn-admin-cell-main">
                    No automation rules found.
                  </div>
                  <div className="myn-admin-cell-sub" style={{ marginTop: 4 }}>
                    Create a rule to get started with return automation.
                  </div>
                </td>
              </tr>
            ) : (
              records.map((rule) => {
                const resolvedTrigger = rule.triggerType ?? rule.trigger;
                const triggerLabel =
                  returnAutomationTriggerLabels[resolvedTrigger] ??
                  resolvedTrigger;
                const priorityLabel =
                  returnAutomationPriorityLabels[rule.priority] ??
                  rule.priority;
                const actions = rule.actions ?? [];
                const executionCount = rule.executionCount ?? 0;
                const successCount = rule.successCount ?? 0;
                const failureCount = rule.failureCount ?? 0;

                return (
                  <tr key={rule.id}>
                    <td>
                      <div className="myn-admin-cell-main">{rule.ruleName}</div>
                      {rule.description && (
                        <div
                          className="myn-admin-cell-sub"
                          style={{
                            maxWidth: 250,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                          title={rule.description}
                        >
                          {rule.description}
                        </div>
                      )}
                    </td>

                    <td>
                      <span style={{ fontSize: 13, color: "#535766" }}>
                        {triggerLabel}
                      </span>
                    </td>

                    <td>
                      <span className={getPriorityPillClass(rule.priority)}>
                        {priorityLabel}
                      </span>
                    </td>

                    <td>
                      <span
                        className={
                          rule.status === "ACTIVE"
                            ? "myn-admin-pill is-success"
                            : "myn-admin-pill is-muted"
                        }
                      >
                        {rule.status}
                      </span>
                    </td>

                    <td>
                      <span className="myn-admin-pill is-muted">
                        {rule.conditions.length} condition
                        {rule.conditions.length === 1 ? "" : "s"}
                      </span>
                    </td>

                    <td>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 4,
                          alignItems: "flex-start",
                        }}
                      >
                        {actions.length > 0 ? (
                          <>
                            {actions.slice(0, 2).map((action, idx) => {
                              const actionLabel =
                                returnAutomationActionLabels[
                                  action.actionType
                                ] ?? action.actionType;

                              return (
                                <span
                                  key={action.id ?? `${rule.id}-action-${idx}`}
                                  className="myn-admin-pill is-muted"
                                  style={{
                                    maxWidth: 160,
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap",
                                  }}
                                  title={actionLabel}
                                >
                                  {actionLabel}
                                </span>
                              );
                            })}

                            {actions.length > 2 && (
                              <span className="myn-admin-cell-sub">
                                +{actions.length - 2} more
                              </span>
                            )}
                          </>
                        ) : (
                          <span
                            className="myn-admin-pill is-muted"
                            style={{
                              maxWidth: 160,
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                            title={
                              returnAutomationActionLabels[rule.action] ??
                              rule.action
                            }
                          >
                            {returnAutomationActionLabels[rule.action] ??
                              rule.action}
                          </span>
                        )}
                      </div>
                    </td>

                    <td>
                      <div className="myn-admin-cell-main">
                        {executionCount.toLocaleString()}
                      </div>
                      <div className="myn-admin-cell-sub">
                        <span style={{ color: "#03a685", fontWeight: 600 }}>
                          {successCount}
                        </span>{" "}
                        /{" "}
                        <span style={{ color: "#e63562", fontWeight: 600 }}>
                          {failureCount}
                        </span>
                      </div>
                    </td>

                    <td
                      style={{
                        whiteSpace: "nowrap",
                        fontSize: 12.5,
                        color: "#535766",
                      }}
                    >
                      {formatDateTime(rule.lastExecutedAt)}
                    </td>

                    <td>
                      <div
                        style={{
                          display: "flex",
                          gap: 6,
                          justifyContent: "flex-end",
                          flexWrap: "wrap",
                        }}
                      >
                        <button
                          type="button"
                          className="myn-admin-action-btn is-charcoal"
                          onClick={() => onEditRule(rule)}
                          title="Edit Rule"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className={
                            rule.status === "ACTIVE"
                              ? "myn-admin-action-btn is-amber"
                              : "myn-admin-action-btn is-teal"
                          }
                          onClick={() => onToggleStatus(rule)}
                          title={
                            rule.status === "ACTIVE"
                              ? "Disable Rule"
                              : "Enable Rule"
                          }
                        >
                          {rule.status === "ACTIVE" ? "Disable" : "Enable"}
                        </button>

                        <button
                          type="button"
                          className="myn-admin-action-btn is-pink"
                          onClick={() => onDeleteRule(rule)}
                          title="Delete Rule"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ReturnAutomationRulesTable;