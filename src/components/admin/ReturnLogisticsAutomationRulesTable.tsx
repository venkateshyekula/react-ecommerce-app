import { useEffect, useMemo, useState } from "react";
import Pagination from "../common/Pagination";
import type {
  ReturnLogisticsAutomationRule,
  ReturnLogisticsAutomationRulePriority,
  ReturnLogisticsAutomationRuleStatus
} from "../../types/returnLogisticsAutomationRule";

type ReturnLogisticsAutomationRulesTableProps = {
  rules: ReturnLogisticsAutomationRule[];
  onToggleStatus: (rule: ReturnLogisticsAutomationRule) => void;
  onCloneRule: (rule: ReturnLogisticsAutomationRule) => void;
  onDeleteRule: (rule: ReturnLogisticsAutomationRule) => void;
};

const pageSizeOptions = [5, 10, 20, 50];

const getStatusPillClass = (
  status: ReturnLogisticsAutomationRuleStatus
): string => {
  return status === "ACTIVE" ? "is-success" : "is-muted";
};

const getPriorityPillClass = (
  priority: ReturnLogisticsAutomationRulePriority
): string => {
  switch (priority) {
    case "CRITICAL":
      return "is-danger";
    case "HIGH":
      return "is-warning";
    case "MEDIUM":
      return "is-info";
    default:
      return "is-muted";
  }
};

const formatLabel = (value: string): string => {
  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

const formatOperator = (operator: string): string => {
  const map: Record<string, string> = {
    EQUALS: "=",
    NOT_EQUALS: "≠",
    CONTAINS: "contains",
    GREATER_THAN: ">",
    LESS_THAN: "<",
    IN: "in"
  };
  return map[operator] || operator.toLowerCase();
};

const ReturnLogisticsAutomationRulesTable = ({
  rules,
  onToggleStatus,
  onCloneRule,
  onDeleteRule
}: ReturnLogisticsAutomationRulesTableProps) => {
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [ruleToDelete, setRuleToDelete] =
    useState<ReturnLogisticsAutomationRule | null>(null);

  const totalPages = Math.max(Math.ceil(rules.length / pageSize), 1);

  useEffect(() => {
    setCurrentPage(1);
  }, [rules.length, pageSize]);

  const paginatedRows = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return rules.slice(startIndex, startIndex + pageSize);
  }, [rules, currentPage, pageSize]);

  const startItem = rules.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, rules.length);

  const handleConfirmDelete = () => {
    if (ruleToDelete) {
      onDeleteRule(ruleToDelete);
      setRuleToDelete(null);
    }
  };

  return (
    <>
      <section className="myn-admin-panel">
        <div className="myn-admin-panel-head">
          <div>
            <h2 className="myn-admin-panel-title">
              Return + Logistics Automation Rules
            </h2>
            <p className="myn-admin-cell-sub" style={{ marginTop: 2 }}>
              Manage automation rules for pickup reassignment, QC escalation,
              refund delays, SLA breaches, support escalation, and logistics
              queue routing.
            </p>
          </div>
          <span className="myn-admin-pill is-muted">{rules.length} rules</span>
        </div>

        {rules.length === 0 ? (
          <div className="myn-admin-empty-box" role="status">
            No automation rules match the selected filters.
          </div>
        ) : (
          <>
            <div className="myn-admin-table-wrap">
              <table className="myn-admin-table">
                <thead>
                  <tr>
                    <th>Rule</th>
                    <th>Trigger</th>
                    <th>Action</th>
                    <th>Conditions</th>
                    <th>Target Team</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Executions</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedRows.map((rule) => {
                    const extraConditions = rule.conditions.length - 3;

                    return (
                      <tr key={rule.id}>
                        <td>
                          <div className="myn-admin-cell-main">
                            {rule.ruleName}
                          </div>
                          <div
                            className="myn-admin-cell-sub"
                            style={{
                              fontFamily:
                                "ui-monospace, SFMono-Regular, Menlo, monospace"
                            }}
                          >
                            {rule.ruleId}
                          </div>
                          <div
                            className="myn-admin-cell-sub"
                            style={{
                              maxWidth: 200,
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap"
                            }}
                          >
                            {rule.description || "No description"}
                          </div>
                        </td>

                        <td>
                          <span className="myn-admin-pill is-muted">
                            {formatLabel(rule.trigger)}
                          </span>
                        </td>

                        <td>
                          <span className="myn-admin-pill is-muted">
                            {formatLabel(rule.action)}
                          </span>
                        </td>

                        <td style={{ minWidth: 220 }}>
                          {rule.conditions.length === 0 ? (
                            <span className="myn-admin-cell-sub">
                              No conditions
                            </span>
                          ) : (
                            <div>
                              <ul className="myn-admin-reason-list">
                                {rule.conditions.slice(0, 3).map((condition) => (
                                  <li key={condition.id}>
                                    <strong>{condition.field}</strong>{" "}
                                    <span>{formatOperator(condition.operator)}</span>{" "}
                                    <span>
                                      {Array.isArray(condition.value)
                                        ? condition.value.join(", ")
                                        : String(condition.value)}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                              {extraConditions > 0 && (
                                <span
                                  className="myn-admin-cell-sub"
                                  style={{ display: "block", marginTop: 4 }}
                                >
                                  +{extraConditions} more condition
                                  {extraConditions > 1 ? "s" : ""}
                                </span>
                              )}
                            </div>
                          )}
                        </td>

                        <td className="myn-admin-cell-sub">
                          {formatLabel(rule.targetTeam)}
                        </td>

                        <td>
                          <span
                            className={`myn-admin-pill ${getPriorityPillClass(
                              rule.priority
                            )}`}
                          >
                            {rule.priority}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`myn-admin-pill ${getStatusPillClass(
                              rule.status
                            )}`}
                          >
                            {rule.status}
                          </span>
                        </td>

                        <td>
                          <div className="myn-admin-cell-main">
                            {rule.executionCount.toLocaleString()}
                          </div>
                          <div className="myn-admin-cell-sub">
                            <span className="myn-admin-money-pos">
                              S: {rule.successCount}
                            </span>{" "}
                            ·{" "}
                            <span className="myn-admin-money-neg">
                              F: {rule.failureCount}
                            </span>
                          </div>
                        </td>

                        <td style={{ minWidth: 160 }}>
                          <div className="myn-admin-action-stack">
                            <button
                              type="button"
                              className={`myn-admin-action-btn ${
                                rule.status === "ACTIVE"
                                  ? "is-amber"
                                  : "is-teal"
                              }`}
                              onClick={() => onToggleStatus(rule)}
                              aria-label={`${
                                rule.status === "ACTIVE"
                                  ? "Deactivate"
                                  : "Activate"
                              } ${rule.ruleName}`}
                            >
                              {rule.status === "ACTIVE"
                                ? "Deactivate"
                                : "Activate"}
                            </button>

                            <button
                              type="button"
                              className="myn-admin-action-btn is-muted"
                              onClick={() => onCloneRule(rule)}
                              aria-label={`Clone ${rule.ruleName}`}
                            >
                              Clone
                            </button>

                            <button
                              type="button"
                              className="myn-admin-action-btn is-pink"
                              onClick={() => setRuleToDelete(rule)}
                              aria-label={`Delete ${rule.ruleName}`}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="myn-admin-pagination-wrap">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={rules.length}
                pageSize={pageSize}
                itemsPerPage={pageSize}
                itemsPerPageOptions={pageSizeOptions}
                startItem={startItem}
                endItem={endItem}
                onPageChange={setCurrentPage}
                onItemsPerPageChange={(nextPageSize: number) => {
                  setPageSize(nextPageSize);
                  setCurrentPage(1);
                }}
              />
            </div>
          </>
        )}
      </section>

      {ruleToDelete && (
        <div
          className="myn-admin-modal-backdrop"
          role="dialog"
          aria-labelledby="deleteModalTitle"
          aria-modal="true"
          onClick={() => setRuleToDelete(null)}
        >
          <div
            className="myn-admin-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="myn-admin-modal-head">
              <h3 className="myn-admin-modal-title" id="deleteModalTitle">
                Delete Automation Rule
              </h3>
              <button
                type="button"
                className="myn-admin-modal-close"
                aria-label="Close"
                onClick={() => setRuleToDelete(null)}
              >
                <i className="bi bi-x-lg" aria-hidden="true" />
              </button>
            </div>

            <div className="myn-admin-modal-body">
              <p style={{ marginTop: 0, marginBottom: 12 }}>
                Are you sure you want to delete the rule{" "}
                <strong>{ruleToDelete.ruleName}</strong>?
              </p>

              <div className="myn-admin-info-box">
                <div>
                  <strong>Rule ID:</strong>{" "}
                  <span
                    style={{
                      fontFamily:
                        "ui-monospace, SFMono-Regular, Menlo, monospace"
                    }}
                  >
                    {ruleToDelete.ruleId}
                  </span>
                </div>
                <div>
                  <strong>Target Team:</strong>{" "}
                  {formatLabel(ruleToDelete.targetTeam)}
                </div>
                <div>
                  <strong>Executions:</strong>{" "}
                  {ruleToDelete.executionCount.toLocaleString()} total
                </div>
              </div>

              <p
                className="myn-admin-cell-sub"
                style={{ marginTop: 12, marginBottom: 0 }}
              >
                This action cannot be undone and will stop all automated routing
                for this rule.
              </p>
            </div>

            <div className="myn-admin-modal-foot">
              <button
                type="button"
                className="myn-admin-btn myn-admin-btn-secondary"
                onClick={() => setRuleToDelete(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="myn-admin-btn myn-admin-btn-primary"
                onClick={handleConfirmDelete}
              >
                Delete Rule
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ReturnLogisticsAutomationRulesTable;