import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ReturnLogisticsAutomationCharts from "../../components/admin/ReturnLogisticsAutomationCharts";
import ReturnLogisticsAutomationRulesTable from "../../components/admin/ReturnLogisticsAutomationRulesTable";
import ReturnLogisticsAutomationSummaryCards from "../../components/admin/ReturnLogisticsAutomationSummaryCards";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import { useToast } from "../../context/useToast";
import { returnLogisticsAutomationRuleService } from "../../services/returnLogisticsAutomationRuleService";
import type {
  ReturnLogisticsAutomationAction,
  ReturnLogisticsAutomationAuditLog,
  ReturnLogisticsAutomationCondition,
  ReturnLogisticsAutomationDashboardData,
  ReturnLogisticsAutomationRule,
  ReturnLogisticsAutomationRuleDraft,
  ReturnLogisticsAutomationRulePriority,
  ReturnLogisticsAutomationRuleStatus,
  ReturnLogisticsAutomationTrigger
} from "../../types/returnLogisticsAutomationRule";

type StatusFilter = "ALL" | ReturnLogisticsAutomationRuleStatus;
type PriorityFilter = "ALL" | ReturnLogisticsAutomationRulePriority;
type TargetTeam = ReturnLogisticsAutomationRuleDraft["targetTeam"];

const triggerOptions: ReturnLogisticsAutomationTrigger[] = [
  "RETURN_CREATED",
  "PICKUP_DELAYED",
  "PICKUP_FAILED",
  "QC_DELAYED",
  "QC_FAILED",
  "REFUND_DELAYED",
  "SLA_BREACHED",
  "AGENT_UNAVAILABLE",
  "WAREHOUSE_OVERLOAD",
  "HIGH_RISK_RETURN",
  "SELLER_DISPUTE_RAISED",
  "PACKAGE_STUCK_IN_TRANSIT"
];

const actionOptions: ReturnLogisticsAutomationAction[] = [
  "AUTO_ASSIGN_PICKUP_AGENT",
  "REASSIGN_PICKUP_AGENT",
  "ESCALATE_TO_PICKUP_MANAGER",
  "ESCALATE_TO_QC_MANAGER",
  "ESCALATE_TO_REFUND_TEAM",
  "ESCALATE_TO_SUPPORT",
  "HOLD_REFUND",
  "RELEASE_REFUND",
  "CREATE_SUPPORT_TICKET",
  "SEND_CUSTOMER_NOTIFICATION",
  "SEND_SELLER_NOTIFICATION",
  "MOVE_TO_PRIORITY_QUEUE",
  "BLOCK_AUTO_APPROVAL",
  "AUTO_CLOSE_LOW_RISK_CASE"
];

const priorityOptions: ReturnLogisticsAutomationRulePriority[] = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "CRITICAL"
];

const targetTeamOptions: TargetTeam[] = [
  "PICKUP_TEAM",
  "QC_TEAM",
  "WAREHOUSE_TEAM",
  "REFUND_TEAM",
  "SUPPORT_TEAM",
  "ADMIN_TEAM",
  "SYSTEM"
];

const emptyDraft: ReturnLogisticsAutomationRuleDraft = {
  ruleName: "",
  description: "",
  trigger: "RETURN_CREATED",
  action: "MOVE_TO_PRIORITY_QUEUE",
  priority: "MEDIUM",
  status: "INACTIVE",
  conditions: [],
  targetTeam: "ADMIN_TEAM",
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

const targetTeamDropdownOptions = targetTeamOptions.map((team) => ({
  value: team,
  label: formatLabel(team)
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

const parseConditionText = (
  conditionText: string
): ReturnLogisticsAutomationCondition[] => {
  if (!conditionText.trim()) {
    return [];
  }

  return conditionText
    .split(";")
    .map((condition) => condition.trim())
    .filter(Boolean)
    .map((condition) => {
      const [field = "", operator = "EQUALS", value = ""] =
        condition.split(":");

      const parsedValue = value.includes("|")
        ? value
            .split("|")
            .map((item) => item.trim())
            .filter(Boolean)
        : Number.isNaN(Number(value))
          ? value.trim()
          : Number(value);

      return {
        id: `COND-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        field: field.trim(),
        operator:
          operator.trim() as ReturnLogisticsAutomationCondition["operator"],
        value: parsedValue
      };
    });
};

const AdminReturnLogisticsAutomationRulesPage = () => {
  const { showToast } = useToast();

  const [dashboardData, setDashboardData] =
    useState<ReturnLogisticsAutomationDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const [searchText, setSearchText] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [priorityFilter, setPriorityFilter] =
    useState<PriorityFilter>("ALL");

  const [draft, setDraft] =
    useState<ReturnLogisticsAutomationRuleDraft>(emptyDraft);
  const [conditionText, setConditionText] = useState<string>("");

  const [importType, setImportType] = useState<"CSV" | "JSON">("CSV");
  const [importContent, setImportContent] = useState<string>("");
  const [importFileName, setImportFileName] = useState<string>("");
  const [isDraggingImportFile, setIsDraggingImportFile] =
    useState<boolean>(false);
  const importFileInputRef = useRef<HTMLInputElement | null>(null);

  const loadDashboard = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);

      const data =
        await returnLogisticsAutomationRuleService.getDashboardData();

      setDashboardData(data);
    } catch {
      showToast(
        "Automation rules failed",
        "Unable to load return logistics automation rules.",
        "danger"
      );
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const filteredRules = useMemo(() => {
    const rules = dashboardData?.rules ?? [];
    const normalizedSearch = searchText.trim().toLowerCase();

    return rules.filter((rule) => {
      const searchableText = [
        rule.ruleId,
        rule.ruleName,
        rule.description,
        rule.trigger,
        rule.action,
        rule.priority,
        rule.status,
        rule.targetTeam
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
  }, [dashboardData, searchText, statusFilter, priorityFilter]);

  const handleCreateRule = async (): Promise<void> => {
    if (!draft.ruleName.trim()) {
      showToast("Validation failed", "Rule name is required.", "warning");
      return;
    }

    try {
      setIsSaving(true);

      await returnLogisticsAutomationRuleService.createRule({
        ...draft,
        conditions: parseConditionText(conditionText)
      });

      setDraft(emptyDraft);
      setConditionText("");
      await loadDashboard();

      showToast("Rule created", "Automation rule was created.", "success");
    } catch {
      showToast("Create failed", "Unable to create automation rule.", "danger");
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async (
    rule: ReturnLogisticsAutomationRule
  ): Promise<void> => {
    try {
      await returnLogisticsAutomationRuleService.updateRule(rule, {
        status: rule.status === "ACTIVE" ? "INACTIVE" : "ACTIVE"
      });

      await loadDashboard();
      showToast("Rule updated", "Rule status updated.", "success");
    } catch {
      showToast("Update failed", "Unable to update rule status.", "danger");
    }
  };

  const handleCloneRule = async (
    rule: ReturnLogisticsAutomationRule
  ): Promise<void> => {
    try {
      await returnLogisticsAutomationRuleService.cloneRule(rule);
      await loadDashboard();
      showToast("Rule cloned", "Rule cloned as inactive.", "success");
    } catch {
      showToast("Clone failed", "Unable to clone rule.", "danger");
    }
  };

  const handleDeleteRule = async (
    rule: ReturnLogisticsAutomationRule
  ): Promise<void> => {
    try {
      await returnLogisticsAutomationRuleService.deleteRule(rule);
      await loadDashboard();
      showToast("Rule deleted", "Automation rule deleted.", "success");
    } catch {
      showToast("Delete failed", "Unable to delete rule.", "danger");
    }
  };

  const handleBulkImport = async (): Promise<void> => {
    if (!importContent.trim()) {
      showToast("Import failed", "Paste CSV or JSON content.", "warning");
      return;
    }

    try {
      setIsSaving(true);

      const result =
        await returnLogisticsAutomationRuleService.bulkImportRules(
          importContent,
          importType
        );

      await loadDashboard();

      showToast(
        "Import completed",
        `${result.importedCount} imported, ${result.skippedCount} skipped.`,
        result.importedCount > 0 ? "success" : "warning"
      );

      if (result.errors.length > 0) {
        console.warn("Return logistics automation import errors:", result.errors);
      }

      setImportContent("");
    } catch {
      showToast("Import failed", "Unable to import rules.", "danger");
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

  if (isLoading || !dashboardData) {
    return (
      <main className="myn-admin-page">
        <div className="myn-admin-panel myn-admin-empty-panel">
          <Loader message="Loading return logistics automation rules..." />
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
            Return + Logistics Automation Rules Engine
          </h1>
          <p className="myn-admin-page-sub">
            Configure logistics automation for return pickup, QC, refund,
            escalation, agent reassignment, and priority queue workflows.
          </p>
        </div>

        <button
          type="button"
          className="myn-admin-btn myn-admin-btn-outline"
          disabled={isSaving}
          onClick={() => void loadDashboard()}
        >
          <i className="bi bi-arrow-clockwise" aria-hidden="true" />
          Refresh
        </button>
      </header>

      <ReturnLogisticsAutomationSummaryCards summary={dashboardData.summary} />

      <ReturnLogisticsAutomationCharts summary={dashboardData.summary} />

      <section className="myn-admin-two-col">
        <div className="myn-admin-panel">
          <div className="myn-admin-panel-head">
            <h2 className="myn-admin-panel-title">Create Rule</h2>
          </div>

          <div className="myn-admin-form-grid">
            <div className="myn-admin-col-12">
              <label htmlFor="logisticsRuleName" className="myn-admin-label">
                Rule Name
              </label>
              <input
                id="logisticsRuleName"
                type="text"
                className="myn-admin-input"
                value={draft.ruleName}
                placeholder="e.g., Escalated QC Reassignment"
                onChange={(event) =>
                  setDraft((previous) => ({
                    ...previous,
                    ruleName: event.target.value
                  }))
                }
              />
            </div>

            <div className="myn-admin-col-12">
              <label htmlFor="logisticsRuleDesc" className="myn-admin-label">
                Description
              </label>
              <textarea
                id="logisticsRuleDesc"
                className="myn-admin-textarea"
                rows={2}
                value={draft.description}
                placeholder="Brief overview of rule triggering logic..."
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
                ariaLabel="Select logistics trigger"
                onChange={(value) =>
                  setDraft((previous) => ({
                    ...previous,
                    trigger: value as ReturnLogisticsAutomationTrigger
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
                ariaLabel="Select logistics action"
                onChange={(value) =>
                  setDraft((previous) => ({
                    ...previous,
                    action: value as ReturnLogisticsAutomationAction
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
                ariaLabel="Select logistics priority"
                onChange={(value) =>
                  setDraft((previous) => ({
                    ...previous,
                    priority: value as ReturnLogisticsAutomationRulePriority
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
                ariaLabel="Select logistics rule status"
                onChange={(value) =>
                  setDraft((previous) => ({
                    ...previous,
                    status: value as ReturnLogisticsAutomationRuleStatus
                  }))
                }
              />
            </div>

            <div className="myn-admin-col-12">
              <label className="myn-admin-label">Target Team</label>
              <ResponsiveDropdown
                value={draft.targetTeam}
                options={targetTeamDropdownOptions}
                placeholder="Select Target Team"
                ariaLabel="Select target team"
                onChange={(value) =>
                  setDraft((previous) => ({
                    ...previous,
                    targetTeam: value as TargetTeam
                  }))
                }
              />
            </div>

            <div className="myn-admin-col-12">
              <label
                htmlFor="logisticsRuleConditions"
                className="myn-admin-label"
              >
                Conditions
              </label>
              <textarea
                id="logisticsRuleConditions"
                className="myn-admin-textarea"
                rows={2}
                value={conditionText}
                placeholder="Example: breachedHours:GREATER_THAN:8;stage:EQUALS:PICKUP"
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
              style={{ width: "100%", justifyContent: "center" }}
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
              {isSaving ? "Saving..." : "Create Rule"}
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
                ariaLabel="Select import type"
                onChange={(value) => setImportType(value as "CSV" | "JSON")}
              />
            </div>

            <div className="myn-admin-col-12">
              <label htmlFor="logisticsImportFile" className="myn-admin-label">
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
                  id="logisticsImportFile"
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
              <label
                htmlFor="logisticsImportContent"
                className="myn-admin-label"
              >
                Paste Import Content
              </label>
              <textarea
                id="logisticsImportContent"
                className="myn-admin-textarea"
                style={{
                  fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace"
                }}
                rows={8}
                value={importContent}
                onChange={(event) => setImportContent(event.target.value)}
                placeholder={
                  importType === "CSV"
                    ? "ruleName,description,trigger,action,priority,status,conditions,targetTeam,stopFurtherRules,requiresAudit"
                    : '[{"ruleName":"Escalate delayed pickups","description":"Escalate pickup SLA breaches","trigger":"PICKUP_DELAYED","action":"ESCALATE_TO_PICKUP_MANAGER","priority":"HIGH","status":"ACTIVE","conditions":[],"targetTeam":"PICKUP_TEAM","stopFurtherRules":true,"requiresAudit":true}]'
                }
              />
            </div>
          </div>

          <div
            className="myn-admin-form-actions"
            style={{ justifyContent: "flex-start" }}
          >
            <button
              type="button"
              className="myn-admin-btn myn-admin-btn-teal"
              disabled={isSaving}
              onClick={() => void handleBulkImport()}
            >
              <i
                className={`bi ${
                  isSaving ? "bi-arrow-repeat myn-admin-spin" : "bi-upload"
                }`}
                aria-hidden="true"
              />
              {isSaving ? "Importing..." : "Import Rules"}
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
            <strong className="myn-admin-cell-main">
              CSV condition example:
            </strong>
            <div
              className="myn-admin-cell-sub"
              style={{
                marginTop: 4,
                fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace"
              }}
            >
              breachedHours:GREATER_THAN:8;stage:EQUALS:PICKUP
            </div>
          </div>
        </div>
      </section>

      <section className="myn-admin-panel">
        <div className="myn-admin-filter-grid myn-admin-filter-grid--single-row">
          <div>
            <label htmlFor="logisticsSearchInput" className="myn-admin-label">
              Search
            </label>
            <input
              id="logisticsSearchInput"
              type="text"
              className="myn-admin-input"
              value={searchText}
              placeholder="Search rule, trigger, action, team..."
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

      <ReturnLogisticsAutomationRulesTable
        rules={filteredRules}
        onToggleStatus={(rule) => void handleToggleStatus(rule)}
        onCloneRule={(rule) => void handleCloneRule(rule)}
        onDeleteRule={(rule) => void handleDeleteRule(rule)}
      />

      <section className="myn-admin-panel">
        <div className="myn-admin-panel-head">
          <div>
            <h2 className="myn-admin-panel-title">Rule Change Audit Trail</h2>
            <p className="myn-admin-cell-sub" style={{ marginTop: 2 }}>
              Tracks create, update, status change, clone, delete, and bulk
              import actions.
            </p>
          </div>
          <span className="myn-admin-pill is-muted">
            {dashboardData.auditLogs.length} entries
          </span>
        </div>

        {dashboardData.auditLogs.length === 0 ? (
          <div className="myn-admin-empty-box">
            No audit log records available.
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
                {dashboardData.auditLogs
                  .slice(0, 30)
                  .map((log: ReturnLogisticsAutomationAuditLog) => (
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

export default AdminReturnLogisticsAutomationRulesPage;