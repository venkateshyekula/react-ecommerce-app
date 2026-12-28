import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import Pagination from "../../components/common/Pagination";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import { useToast } from "../../context/useToast";
import { returnAutomationRuleService } from "../../services/returnAutomationRuleService";
import type {
  ReturnAutomationRule,
  ReturnAutomationRuleAction,
  ReturnAutomationRuleAuditLog,
  ReturnAutomationRuleCondition,
  ReturnAutomationRuleDraft,
  ReturnAutomationRulePriority,
  ReturnAutomationRuleStatus,
  ReturnAutomationRuleTrigger
} from "../../types/returnAutomationRules";

type StatusFilter = "ALL" | ReturnAutomationRuleStatus;
type PriorityFilter = "ALL" | ReturnAutomationRulePriority;

const pageSizeOptions = [5, 10, 20, 50];

const triggerOptions: ReturnAutomationRuleTrigger[] = [
  "LOW_RISK_RETURN",
  "HIGH_RISK_CUSTOMER",
  "HIGH_RISK_PRODUCT",
  "HIGH_RISK_SELLER",
  "QC_PASSED",
  "QC_FAILED",
  "REFUND_AMOUNT_LIMIT",
  "RETURN_REASON_MATCH",
  "SLA_BREACH",
  "SELLER_DISPUTE_APPROVED",
  "FRAUD_PATTERN_DETECTED"
];

const actionOptions: ReturnAutomationRuleAction[] = [
  "AUTO_APPROVE_RETURN",
  "AUTO_REJECT_RETURN",
  "HOLD_REFUND",
  "RELEASE_REFUND",
  "FLAG_FRAUD_REVIEW",
  "REQUIRE_MANUAL_REVIEW",
  "AUTO_RESTOCK",
  "MOVE_TO_DAMAGED_INVENTORY",
  "HOLD_SELLER_PAYOUT",
  "ESCALATE_SLA"
];

const priorityOptions: ReturnAutomationRulePriority[] = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "CRITICAL"
];

const emptyDraft: ReturnAutomationRuleDraft = {
  ruleName: "",
  description: "",
  trigger: "LOW_RISK_RETURN",
  action: "REQUIRE_MANUAL_REVIEW",
  priority: "MEDIUM",
  status: "INACTIVE",
  conditions: [],
  stopFurtherRules: false,
  requiresAudit: true
};

const formatLabel = (value: string): string => {
  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

const triggerDropdownOptions = triggerOptions.map((trigger) => ({
  value: trigger,
  label: formatLabel(trigger)
}));

const actionDropdownOptions = actionOptions.map((action) => ({
  value: action,
  label: formatLabel(action)
}));

const priorityDropdownOptions = priorityOptions.map((priority) => ({
  value: priority,
  label: formatLabel(priority)
}));

const statusDraftOptions = [
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" }
];

const importTypeOptions = [
  { value: "CSV", label: "CSV" },
  { value: "JSON", label: "JSON" }
];

const statusFilterOptions = [
  { value: "ALL", label: "All Statuses" },
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" }
];

const priorityFilterOptions = [
  { value: "ALL", label: "All Priorities" },
  ...priorityOptions.map((priority) => ({
    value: priority,
    label: formatLabel(priority)
  }))
];

const getStatusPillClass = (status: ReturnAutomationRuleStatus): string => {
  return status === "ACTIVE" ? "is-success" : "is-muted";
};

const getPriorityPillClass = (
  priority: ReturnAutomationRulePriority
): string => {
  if (priority === "CRITICAL") {
    return "is-danger";
  }

  if (priority === "HIGH") {
    return "is-warning";
  }

  if (priority === "MEDIUM") {
    return "is-info";
  }

  return "is-success";
};

const conditionToText = (condition: ReturnAutomationRuleCondition): string => {
  const value = Array.isArray(condition.value)
    ? condition.value.join("|")
    : String(condition.value);

  return `${condition.field}:${condition.operator}:${value}`;
};

const AdminReturnAutomationRulesPage = () => {
  const { showToast } = useToast();

  const [rules, setRules] = useState<ReturnAutomationRule[]>([]);
  const [auditLogs, setAuditLogs] = useState<ReturnAutomationRuleAuditLog[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const [searchText, setSearchText] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [priorityFilter, setPriorityFilter] =
    useState<PriorityFilter>("ALL");

  const [draft, setDraft] = useState<ReturnAutomationRuleDraft>(emptyDraft);
  const [conditionText, setConditionText] = useState<string>("");

  const [importType, setImportType] = useState<"CSV" | "JSON">("CSV");
  const [importContent, setImportContent] = useState<string>("");
  const [importFileName, setImportFileName] = useState<string>("");
  const [isDraggingImportFile, setIsDraggingImportFile] =
    useState<boolean>(false);
  const importFileInputRef = useRef<HTMLInputElement | null>(null);

  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  const loadData = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);

      const [ruleData, auditData] = await Promise.all([
        returnAutomationRuleService.getRules(),
        returnAutomationRuleService.getAuditLogs()
      ]);

      setRules(ruleData);
      setAuditLogs(auditData);
    } catch {
      showToast(
        "Automation rules failed",
        "Unable to load return automation rules.",
        "danger"
      );
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredRules = useMemo(() => {
    const normalizedSearch = searchText.trim().toLowerCase();

    return rules.filter((rule) => {
      const searchableText = [
        rule.ruleId,
        rule.ruleName,
        rule.description,
        rule.trigger,
        rule.action,
        rule.priority,
        rule.status
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !normalizedSearch || searchableText.includes(normalizedSearch);

      const matchesStatus =
        statusFilter === "ALL" || rule.status === statusFilter;

      const matchesPriority =
        priorityFilter === "ALL" || rule.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [rules, searchText, statusFilter, priorityFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchText, statusFilter, priorityFilter, pageSize]);

  const totalPages = Math.max(Math.ceil(filteredRules.length / pageSize), 1);

  const paginatedRules = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredRules.slice(startIndex, startIndex + pageSize);
  }, [filteredRules, currentPage, pageSize]);

  const startItem =
    filteredRules.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, filteredRules.length);

  const parseConditionInput = (): ReturnAutomationRuleCondition[] => {
    if (!conditionText.trim()) {
      return [];
    }

    return conditionText
      .split(";")
      .map((condition) => condition.trim())
      .filter(Boolean)
      .map((condition) => {
        const [field = "", operator = "EQUALS", rawValue = ""] =
          condition.split(":");

        const trimmedValue = rawValue.trim();

        let parsedValue: ReturnAutomationRuleCondition["value"];

        if (trimmedValue.includes("|")) {
          parsedValue = trimmedValue
            .split("|")
            .map((item) => item.trim())
            .filter(Boolean);
        } else if (trimmedValue !== "" && !Number.isNaN(Number(trimmedValue))) {
          parsedValue = Number(trimmedValue);
        } else {
          parsedValue = trimmedValue;
        }

        return {
          field: field.trim(),
          operator:
            operator.trim() as ReturnAutomationRuleCondition["operator"],
          value: parsedValue
        };
      });
  };

  const handleCreateRule = async (): Promise<void> => {
    if (!draft.ruleName.trim()) {
      showToast("Validation failed", "Rule name is required.", "warning");
      return;
    }

    try {
      setIsSaving(true);

      const createdRule = await returnAutomationRuleService.createRule({
        ...draft,
        conditions: parseConditionInput()
      });

      setRules((previousRules) => [createdRule, ...previousRules]);
      setDraft(emptyDraft);
      setConditionText("");

      await loadData();

      showToast(
        "Rule created",
        `Rule "${createdRule.ruleName}" was created.`,
        "success"
      );
    } catch {
      showToast(
        "Rule creation failed",
        "Unable to create automation rule.",
        "danger"
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async (
    rule: ReturnAutomationRule
  ): Promise<void> => {
    try {
      const nextStatus: ReturnAutomationRuleStatus =
        rule.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

      const updatedRule = await returnAutomationRuleService.updateRule(rule, {
        status: nextStatus
      });

      setRules((previousRules) =>
        previousRules.map((item) =>
          item.id === updatedRule.id ? updatedRule : item
        )
      );

      await loadData();

      showToast(
        "Rule status updated",
        `Rule "${updatedRule.ruleName}" is now ${nextStatus}.`,
        "success"
      );
    } catch {
      showToast(
        "Status update failed",
        "Unable to update rule status.",
        "danger"
      );
    }
  };

  const handleCloneRule = async (rule: ReturnAutomationRule): Promise<void> => {
    try {
      const clonedRule = await returnAutomationRuleService.cloneRule(rule);

      setRules((previousRules) => [clonedRule, ...previousRules]);

      await loadData();

      showToast(
        "Rule cloned",
        `Rule "${rule.ruleName}" was cloned successfully.`,
        "success"
      );
    } catch {
      showToast("Clone failed", "Unable to clone rule.", "danger");
    }
  };

  const handleDeleteRule = async (rule: ReturnAutomationRule): Promise<void> => {
    try {
      await returnAutomationRuleService.deleteRule(rule);

      setRules((previousRules) =>
        previousRules.filter((item) => item.id !== rule.id)
      );

      await loadData();

      showToast(
        "Rule deleted",
        `Rule "${rule.ruleName}" was deleted.`,
        "success"
      );
    } catch {
      showToast("Delete failed", "Unable to delete rule.", "danger");
    }
  };

  const handleBulkImport = async (): Promise<void> => {
    if (!importContent.trim()) {
      showToast(
        "Import failed",
        "Please paste CSV or JSON content before importing.",
        "warning"
      );
      return;
    }

    try {
      setIsSaving(true);

      const result = await returnAutomationRuleService.bulkImportRules(
        importContent,
        importType
      );

      await loadData();

      showToast(
        "Bulk import completed",
        `${result.importedCount} imported, ${result.skippedCount} skipped.`,
        result.importedCount > 0 ? "success" : "warning"
      );

      if (result.errors.length > 0) {
        console.warn("Return automation import errors:", result.errors);
      }

      setImportContent("");
    } catch {
      showToast(
        "Import failed",
        "Unable to bulk import automation rules.",
        "danger"
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleImportFile = async (file: File | undefined): Promise<void> => {
    if (!file) {
      return;
    }

    const content = await file.text();

    setImportContent(content);
    setImportFileName(file.name);

    if (file.name.toLowerCase().endsWith(".json")) {
      setImportType("JSON");
    }

    if (file.name.toLowerCase().endsWith(".csv")) {
      setImportType("CSV");
    }
  };

  if (isLoading) {
    return (
      <main className="myn-admin-page">
        <div className="myn-admin-panel myn-admin-empty-panel">
          <Loader message="Loading return automation rules..." />
        </div>
      </main>
    );
  }

  const hasActiveFilters =
    Boolean(searchText) || statusFilter !== "ALL" || priorityFilter !== "ALL";

  return (
    <main className="myn-admin-page">
      <header className="myn-admin-page-head">
        <div>
          <h1 className="myn-admin-page-title">
            Return Automation Rules Engine
          </h1>
          <p className="myn-admin-page-sub">
            Configure return automation rules, clone existing rules, bulk import
            rule sets, and track every rule change through audit logs.
          </p>
        </div>

        <button
          type="button"
          className="myn-admin-btn myn-admin-btn-outline"
          onClick={() => void loadData()}
        >
          <i className="bi bi-arrow-clockwise" aria-hidden="true" />
          Refresh
        </button>
      </header>

      <section className="myn-admin-two-col">
        <div className="myn-admin-panel">
          <div className="myn-admin-panel-head">
            <h2 className="myn-admin-panel-title">Create Rule</h2>
          </div>

          <div className="myn-admin-form-grid">
            <div className="myn-admin-col-12">
              <label htmlFor="automationRuleName" className="myn-admin-label">
                Rule Name
              </label>
              <input
                id="automationRuleName"
                type="text"
                className="myn-admin-input"
                value={draft.ruleName}
                placeholder="Enter rule name"
                onChange={(event) =>
                  setDraft((previous) => ({
                    ...previous,
                    ruleName: event.target.value
                  }))
                }
              />
            </div>

            <div className="myn-admin-col-12">
              <label
                htmlFor="automationRuleDescription"
                className="myn-admin-label"
              >
                Description
              </label>
              <textarea
                id="automationRuleDescription"
                className="myn-admin-textarea"
                rows={2}
                value={draft.description}
                placeholder="Describe when this rule should apply"
                onChange={(event) =>
                  setDraft((previous) => ({
                    ...previous,
                    description: event.target.value
                  }))
                }
              />
            </div>

            <div className="myn-admin-col-6">
              <label className="myn-admin-label">Trigger</label>
              <ResponsiveDropdown
                value={draft.trigger}
                options={triggerDropdownOptions}
                placeholder="Select Trigger"
                ariaLabel="Select rule trigger"
                onChange={(value) =>
                  setDraft((previous) => ({
                    ...previous,
                    trigger: value as ReturnAutomationRuleTrigger
                  }))
                }
              />
            </div>

            <div className="myn-admin-col-6">
              <label className="myn-admin-label">Action</label>
              <ResponsiveDropdown
                value={draft.action}
                options={actionDropdownOptions}
                placeholder="Select Action"
                ariaLabel="Select rule action"
                onChange={(value) =>
                  setDraft((previous) => ({
                    ...previous,
                    action: value as ReturnAutomationRuleAction
                  }))
                }
              />
            </div>

            <div className="myn-admin-col-6">
              <label className="myn-admin-label">Priority</label>
              <ResponsiveDropdown
                value={draft.priority}
                options={priorityDropdownOptions}
                placeholder="Select Priority"
                ariaLabel="Select rule priority"
                onChange={(value) =>
                  setDraft((previous) => ({
                    ...previous,
                    priority: value as ReturnAutomationRulePriority
                  }))
                }
              />
            </div>

            <div className="myn-admin-col-6">
              <label className="myn-admin-label">Status</label>
              <ResponsiveDropdown
                value={draft.status}
                options={statusDraftOptions}
                placeholder="Select Status"
                ariaLabel="Select rule status"
                onChange={(value) =>
                  setDraft((previous) => ({
                    ...previous,
                    status: value as ReturnAutomationRuleStatus
                  }))
                }
              />
            </div>

            <div className="myn-admin-col-12">
              <label htmlFor="automationConditions" className="myn-admin-label">
                Conditions
              </label>
              <textarea
                id="automationConditions"
                className="myn-admin-textarea"
                rows={2}
                value={conditionText}
                placeholder="Example: refundAmount:GREATER_THAN:10000;riskLevel:EQUALS:HIGH"
                onChange={(event) => setConditionText(event.target.value)}
              />
              <div className="myn-admin-field-help">
                Format: field:operator:value; anotherField:operator:value
              </div>
            </div>

            <div className="myn-admin-col-12">
              <div className="myn-admin-check-row">
                <label className="myn-admin-check" htmlFor="stopFurtherRules">
                  <input
                    id="stopFurtherRules"
                    type="checkbox"
                    checked={draft.stopFurtherRules}
                    onChange={(event) =>
                      setDraft((previous) => ({
                        ...previous,
                        stopFurtherRules: event.target.checked
                      }))
                    }
                  />
                  <span>Stop further rules</span>
                </label>

                <label className="myn-admin-check" htmlFor="requiresAudit">
                  <input
                    id="requiresAudit"
                    type="checkbox"
                    checked={draft.requiresAudit}
                    onChange={(event) =>
                      setDraft((previous) => ({
                        ...previous,
                        requiresAudit: event.target.checked
                      }))
                    }
                  />
                  <span>Requires audit</span>
                </label>
              </div>
            </div>
          </div>

          <div className="myn-admin-form-actions">
            <button
              type="button"
              className="myn-admin-btn myn-admin-btn-primary"
              disabled={isSaving}
              onClick={() => void handleCreateRule()}
            >
              <i
                className={`bi ${
                  isSaving
                    ? "bi-arrow-repeat myn-admin-spin"
                    : "bi-plus-circle"
                }`}
                aria-hidden="true"
              />
              Create Rule
            </button>
          </div>
        </div>

        <div className="myn-admin-panel">
          <div className="myn-admin-panel-head">
            <h2 className="myn-admin-panel-title">Bulk Rule Import</h2>
          </div>

          <div className="myn-admin-form-grid">
            <div className="myn-admin-col-12">
              <label className="myn-admin-label">Import Type</label>
              <ResponsiveDropdown
                value={importType}
                options={importTypeOptions}
                placeholder="CSV"
                ariaLabel="Select bulk import type"
                onChange={(value) => setImportType(value as "CSV" | "JSON")}
              />
            </div>

            <div className="myn-admin-col-12">
              <label className="myn-admin-label" htmlFor="bulkImportFile">
                Upload File
              </label>
              <div
                className={`myn-admin-dropzone${
                  isDraggingImportFile ? " is-dragging" : ""
                }`}
                role="button"
                tabIndex={0}
                aria-label="Upload a CSV or JSON file"
                onClick={(event) => {
                  if (event.target !== importFileInputRef.current) {
                    importFileInputRef.current?.click();
                  }
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    importFileInputRef.current?.click();
                  }
                }}
                onDragOver={(event) => {
                  event.preventDefault();
                  setIsDraggingImportFile(true);
                }}
                onDragLeave={(event) => {
                  if (
                    !event.currentTarget.contains(
                      event.relatedTarget as Node | null,
                    )
                  ) {
                    setIsDraggingImportFile(false);
                  }
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  setIsDraggingImportFile(false);
                  void handleImportFile(event.dataTransfer.files[0]);
                }}
              >
                <input
                  ref={importFileInputRef}
                  id="bulkImportFile"
                  type="file"
                  className="myn-admin-dropzone__input"
                  accept=".csv,.json"
                  tabIndex={-1}
                  onClick={(event) => event.stopPropagation()}
                  onChange={(event) => {
                    void handleImportFile(event.currentTarget.files?.[0]);
                    event.currentTarget.value = "";
                  }}
                />
                <i
                  className="bi bi-cloud-arrow-up myn-admin-dropzone__icon"
                  aria-hidden="true"
                />
                <p className="myn-admin-dropzone__text">
                  Drag &amp; drop a file here or{" "}
                  <span className="myn-admin-dropzone__browse">Browse</span>
                </p>
                <p className="myn-admin-dropzone__hint">
                  {importFileName || "CSV or JSON files"}
                </p>
              </div>
            </div>

            <div className="myn-admin-col-12">
              <label htmlFor="bulkImportContent" className="myn-admin-label">
                Paste Import Content
              </label>
              <textarea
                id="bulkImportContent"
                className="myn-admin-textarea"
                style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" }}
                rows={8}
                value={importContent}
                onChange={(event) => setImportContent(event.target.value)}
                placeholder={
                  importType === "CSV"
                    ? "ruleName,description,trigger,action,priority,status,conditions,stopFurtherRules,requiresAudit"
                    : '[{"ruleName":"Hold high fraud refunds","description":"Hold refund if fraud pattern is detected","trigger":"FRAUD_PATTERN_DETECTED","action":"HOLD_REFUND","priority":"HIGH","status":"ACTIVE","conditions":[{"field":"riskLevel","operator":"EQUALS","value":"HIGH"}],"stopFurtherRules":true,"requiresAudit":true}]'
                }
              />
            </div>
          </div>

          <div className="myn-admin-form-actions" style={{ justifyContent: "flex-start" }}>
            <button
              type="button"
              className="myn-admin-btn myn-admin-btn-teal"
              disabled={isSaving}
              onClick={() => void handleBulkImport()}
            >
              <i className="bi bi-upload" aria-hidden="true" />
              Import Rules
            </button>

            <button
              type="button"
              className="myn-admin-btn myn-admin-btn-secondary"
              onClick={() => setImportContent("")}
            >
              Clear Import Content
            </button>
          </div>

          <div className="myn-admin-info-box" style={{ marginTop: 14 }}>
            <strong className="myn-admin-cell-main">CSV condition example:</strong>
            <div
              className="myn-admin-cell-sub"
              style={{
                marginTop: 4,
                fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace"
              }}
            >
              refundAmount:GREATER_THAN:10000;riskLevel:EQUALS:HIGH
            </div>
          </div>
        </div>
      </section>

      <section className="myn-admin-panel">
        <div className="myn-admin-filter-grid myn-admin-filter-grid--single-row">
          <div>
            <label htmlFor="automationSearchInput" className="myn-admin-label">
              Search
            </label>
            <input
              id="automationSearchInput"
              type="text"
              className="myn-admin-input"
              value={searchText}
              placeholder="Search rule, trigger, action, priority..."
              onChange={(event) => setSearchText(event.target.value)}
            />
          </div>

          <div>
            <label className="myn-admin-label">Status</label>
            <ResponsiveDropdown
              value={statusFilter}
              options={statusFilterOptions}
              placeholder="All Statuses"
              ariaLabel="Filter rules by status"
              onChange={(value) => setStatusFilter(value as StatusFilter)}
            />
          </div>

          <div>
            <label className="myn-admin-label">Priority</label>
            <ResponsiveDropdown
              value={priorityFilter}
              options={priorityFilterOptions}
              placeholder="All Priorities"
              ariaLabel="Filter rules by priority"
              onChange={(value) => setPriorityFilter(value as PriorityFilter)}
            />
          </div>

          <div className="myn-admin-filter-reset">
            <button
              type="button"
              className="myn-admin-btn myn-admin-btn-secondary"
              disabled={!hasActiveFilters}
              onClick={() => {
                setSearchText("");
                setStatusFilter("ALL");
                setPriorityFilter("ALL");
              }}
              aria-label="Reset filters"
              title="Reset filters"
            >
              <i className="bi bi-x-circle" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>
      </section>

      <section className="myn-admin-panel">
        <div className="myn-admin-panel-head">
          <div>
            <h2 className="myn-admin-panel-title">Automation Rules</h2>
            <p className="myn-admin-cell-sub" style={{ marginTop: 2 }}>
              Manage return automation rules. Use clone for faster rule
              creation and audit logs for compliance tracking.
            </p>
          </div>
          <span className="myn-admin-pill is-muted">
            {filteredRules.length} rules
          </span>
        </div>

        {filteredRules.length === 0 ? (
          <div className="myn-admin-empty-panel">
            <EmptyState
              title="No automation rules found"
              message="No rules match the selected filters."
              iconClassName="bi bi-sliders"
            />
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
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Updated</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedRules.map((rule) => (
                    <tr key={rule.id}>
                      <td>
                        <div className="myn-admin-cell-main">
                          {rule.ruleName}
                        </div>
                        <div className="myn-admin-cell-sub">{rule.ruleId}</div>
                        <div className="myn-admin-cell-sub">
                          {rule.description || "No description"}
                        </div>
                      </td>

                      <td>{formatLabel(rule.trigger)}</td>

                      <td>{formatLabel(rule.action)}</td>

                      <td style={{ minWidth: 220 }}>
                        {rule.conditions.length === 0 ? (
                          <span className="myn-admin-cell-sub">
                            No conditions
                          </span>
                        ) : (
                          <ul className="myn-admin-reason-list">
                            {rule.conditions
                              .slice(0, 3)
                              .map((condition, index) => (
                                <li key={`${conditionToText(condition)}-${index}`}>
                                  {conditionToText(condition)}
                                </li>
                              ))}
                          </ul>
                        )}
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

                      <td className="myn-admin-cell-sub">
                        {new Date(rule.updatedAt).toLocaleString("en-IN")}
                      </td>

                      <td style={{ minWidth: 160 }}>
                        <div className="myn-admin-action-stack">
                          <button
                            type="button"
                            className="myn-admin-action-btn is-charcoal"
                            onClick={() => void handleToggleStatus(rule)}
                          >
                            {rule.status === "ACTIVE"
                              ? "Deactivate"
                              : "Activate"}
                          </button>

                          <button
                            type="button"
                            className="myn-admin-action-btn is-muted"
                            onClick={() => void handleCloneRule(rule)}
                          >
                            Clone
                          </button>

                          <button
                            type="button"
                            className="myn-admin-action-btn is-pink"
                            onClick={() => void handleDeleteRule(rule)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="myn-admin-pagination-wrap">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={filteredRules.length}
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

      <section className="myn-admin-panel">
        <div className="myn-admin-panel-head">
          <div>
            <h2 className="myn-admin-panel-title">Rule Change Audit Trail</h2>
            <p className="myn-admin-cell-sub" style={{ marginTop: 2 }}>
              Every create, update, status change, clone, delete, and bulk
              import action is recorded here.
            </p>
          </div>
          <span className="myn-admin-pill is-muted">
            {auditLogs.length} entries
          </span>
        </div>

        {auditLogs.length === 0 ? (
          <div className="myn-admin-empty-box">
            No audit trail records available.
          </div>
        ) : (
          <div className="myn-admin-table-wrap">
            <table className="myn-admin-table">
              <thead>
                <tr>
                  <th>Audit</th>
                  <th>Rule</th>
                  <th>Action</th>
                  <th>Details</th>
                  <th>Changed By</th>
                  <th>Changed At</th>
                </tr>
              </thead>

              <tbody>
                {auditLogs.slice(0, 25).map((log) => (
                  <tr key={log.id}>
                    <td>
                      <div className="myn-admin-cell-main">{log.auditId}</div>
                      <div className="myn-admin-cell-sub">{log.id}</div>
                    </td>

                    <td>
                      <div className="myn-admin-cell-main">{log.ruleName}</div>
                      <div className="myn-admin-cell-sub">{log.ruleId}</div>
                    </td>

                    <td>
                      <span className="myn-admin-pill is-muted">
                        {formatLabel(log.action)}
                      </span>
                    </td>

                    <td>{log.details}</td>

                    <td>{log.changedBy}</td>

                    <td className="myn-admin-cell-sub">
                      {new Date(log.changedAt).toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
};

export default AdminReturnAutomationRulesPage;