import React, { useEffect, useMemo, useState } from "react";
import ReturnFraudSummaryCards from "../../components/admin/ReturnFraudSummaryCards";
import ReturnFraudDistributionCharts from "../../components/admin/ReturnFraudDistributionCharts";
import ReturnFraudIntelligenceTable from "../../components/admin/ReturnFraudIntelligenceTable";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import {
  ReturnFraudInvestigationStatus,
  ReturnFraudPatternFilters,
  ReturnFraudPatternRecord,
  ReturnFraudPatternSummary,
  ReturnFraudPatternType,
  ReturnFraudRiskLevel,
  returnFraudPatternTypeLabels,
} from "../../types/returnFraudPattern";
import { returnFraudPatternService } from "../../services/returnFraudPatternService";

const PAGE_SIZE = 10;

const emptySummary: ReturnFraudPatternSummary = {
  totalFlaggedPatterns: 0,
  lowRiskPatterns: 0,
  mediumRiskPatterns: 0,
  highRiskPatterns: 0,
  criticalRiskPatterns: 0,
  totalRefundExposure: 0,
  customersUnderReview: 0,
  sellersLinkedToPatterns: 0,
  productsLinkedToPatterns: 0,
  averageFraudScore: 0,
};

const defaultFilters: ReturnFraudPatternFilters = {
  searchText: "",
  riskLevel: "ALL",
  investigationStatus: "ALL",
  patternType: "ALL",
  minFraudScore: "",
  maxFraudScore: "",
};

const riskLevelOptions = [
  { value: "ALL", label: "All Risk Levels" },
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "CRITICAL", label: "Critical" },
];

const investigationStatusOptions = [
  { value: "ALL", label: "All Status" },
  { value: "AUTO_FLAGGED", label: "Auto Flagged" },
  { value: "UNDER_REVIEW", label: "Under Review" },
  { value: "ACTION_REQUIRED", label: "Action Required" },
  { value: "ESCALATED", label: "Escalated" },
  { value: "CLEARED", label: "Cleared" },
];

const convertToCsv = (records: ReturnFraudPatternRecord[]): string => {
  const headers = [
    "Pattern ID",
    "Customer ID",
    "Customer Name",
    "Customer Email",
    "Customer Phone",
    "Total Orders",
    "Total Returns",
    "Refund Exposure",
    "Fraud Score",
    "Risk Level",
    "Investigation Status",
    "Pattern Types",
    "Common Return Reason",
    "Most Returned Product",
    "Linked Seller",
    "Location Cluster",
    "Order IDs",
    "Return IDs",
    "Risk Reasons",
    "Recommended Actions",
    "First Return Date",
    "Last Return Date",
  ];

  const rows = records.map((item) => [
    item.id,
    item.customerId,
    item.customerName,
    item.customerEmail ?? "",
    item.customerPhone ?? "",
    item.totalOrders,
    item.totalReturns,
    item.totalRefundAmount,
    item.fraudScore,
    item.riskLevel,
    item.investigationStatus,
    item.patternTypes
      .map((type) => returnFraudPatternTypeLabels[type] || type)
      .join(" | "),
    item.mostCommonReturnReason,
    item.mostReturnedProduct ?? "",
    item.mostLinkedSeller ?? "",
    item.locationCluster ?? "",
    item.orderIds.join(" | "),
    item.returnIds.join(" | "),
    item.riskReasons.join(" | "),
    item.recommendedActions.join(" | "),
    item.firstReturnDate ?? "",
    item.lastReturnDate ?? "",
  ]);

  const escapeCsvValue = (value: unknown): string => {
    const text = String(value ?? "");
    const escaped = text.replace(/"/g, '""');
    return `"${escaped}"`;
  };

  return [headers, ...rows]
    .map((row) => row.map(escapeCsvValue).join(","))
    .join("\n");
};

const downloadCsv = (
  records: ReturnFraudPatternRecord[],
  filePrefix = "return-fraud-patterns"
): void => {
  if (records.length === 0) return;

  const csv = convertToCsv(records);
  const blob = new Blob([csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `${filePrefix}-${new Date().toISOString().slice(0, 10)}.csv`;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
};

const AdminReturnFraudPatternDashboardPage: React.FC = () => {
  const [records, setRecords] = useState<ReturnFraudPatternRecord[]>([]);
  const [summary, setSummary] =
    useState<ReturnFraudPatternSummary>(emptySummary);
  const [filters, setFilters] =
    useState<ReturnFraudPatternFilters>(defaultFilters);
  const [selectedPattern, setSelectedPattern] =
    useState<ReturnFraudPatternRecord | null>(null);

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [currentPage, setCurrentPage] = useState<number>(1);

  const patternTypeOptions = useMemo(
    () => [
      { value: "ALL", label: "All Patterns" },
      ...Object.entries(returnFraudPatternTypeLabels).map(([value, label]) => ({
        value,
        label,
      })),
    ],
    []
  );

  const loadReturnFraudPatterns = async (): Promise<void> => {
    try {
      setLoading(true);
      setError("");

      const response =
        await returnFraudPatternService.getReturnFraudPatterns();

      setRecords(response.records);
      setSummary(response.summary);
    } catch {
      setError("Unable to load return fraud pattern intelligence data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReturnFraudPatterns();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [filters]);

  const filteredRecords = useMemo(() => {
    const search = filters.searchText.trim().toLowerCase();

    return records.filter((item) => {
      const matchesSearch =
        !search ||
        item.customerName.toLowerCase().includes(search) ||
        item.customerId.toLowerCase().includes(search) ||
        String(item.customerEmail ?? "").toLowerCase().includes(search) ||
        String(item.customerPhone ?? "").toLowerCase().includes(search) ||
        String(item.sellerName ?? "").toLowerCase().includes(search) ||
        String(item.productName ?? "").toLowerCase().includes(search) ||
        String(item.locationCluster ?? "").toLowerCase().includes(search) ||
        item.patternTypes.some((type) =>
          (returnFraudPatternTypeLabels[type] || type)
            .toLowerCase()
            .includes(search)
        );

      const matchesRiskLevel =
        filters.riskLevel === "ALL" || item.riskLevel === filters.riskLevel;

      const matchesStatus =
        filters.investigationStatus === "ALL" ||
        item.investigationStatus === filters.investigationStatus;

      const matchesPatternType =
        filters.patternType === "ALL" ||
        item.patternTypes.includes(filters.patternType);

      const minScore = filters.minFraudScore
        ? Number(filters.minFraudScore)
        : null;

      const maxScore = filters.maxFraudScore
        ? Number(filters.maxFraudScore)
        : null;

      const matchesMinScore =
        minScore === null || item.fraudScore >= minScore;
      const matchesMaxScore =
        maxScore === null || item.fraudScore <= maxScore;

      return (
        matchesSearch &&
        matchesRiskLevel &&
        matchesStatus &&
        matchesPatternType &&
        matchesMinScore &&
        matchesMaxScore
      );
    });
  }, [records, filters]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredRecords.length / PAGE_SIZE)
  );

  const paginatedRecords = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE;
    return filteredRecords.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredRecords, currentPage]);

  const resetFilters = (): void => {
    setFilters(defaultFilters);
  };

  const scoreBreakdownItems = selectedPattern
    ? [
        { label: "Return Frequency", value: selectedPattern.returnFrequencyScore },
        { label: "Refund Value", value: selectedPattern.refundValueScore },
        { label: "Reason Pattern", value: selectedPattern.reasonPatternScore },
        { label: "Seller Pattern", value: selectedPattern.sellerPatternScore },
        { label: "Product Pattern", value: selectedPattern.productPatternScore },
        { label: "Location Pattern", value: selectedPattern.locationPatternScore },
        { label: "QC Failure", value: selectedPattern.qcFailureScore },
        { label: "Fast Return", value: selectedPattern.fastReturnScore },
      ]
    : [];

  return (
    <div className="myn-admin-page">
      <div className="myn-admin-page-head">
        <div>
          <h2 className="myn-admin-page-title">
            Return Fraud Pattern Intelligence
          </h2>
          <p className="myn-admin-page-sub">
            Detect repeated return abuse, high refund exposure, seller-linked
            patterns, product return clusters, fast returns, QC failure signals,
            and suspicious refund behavior.
          </p>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            className="myn-admin-btn myn-admin-btn-outline"
            onClick={loadReturnFraudPatterns}
            disabled={loading}
          >
            <i className={`bi bi-arrow-clockwise${loading ? " myn-admin-spin" : ""}`} />
            {loading ? "Refreshing..." : "Refresh"}
          </button>

          <button
            type="button"
            className="myn-admin-btn myn-admin-btn-primary"
            onClick={() => downloadCsv(filteredRecords)}
            disabled={filteredRecords.length === 0}
          >
            <i className="bi bi-download" />
            Export CSV
          </button>
        </div>
      </div>

      {error && (
        <div
          className="myn-admin-notice"
          style={{
            background: "#fff0f3",
            borderColor: "#ffc6d3",
            color: "#e63562",
            marginBottom: 16,
          }}
          role="alert"
        >
          <i className="bi bi-exclamation-triangle-fill" />
          <span>{error}</span>
        </div>
      )}

      <ReturnFraudSummaryCards summary={summary} />

      <ReturnFraudDistributionCharts summary={summary} records={records} />

      <div className="myn-admin-panel" style={{ marginBottom: 16 }}>
        <div style={{ padding: 16 }}>
          <div className="myn-admin-form-grid">
            <div className="myn-admin-col-3">
              <label className="myn-admin-label">Search</label>
              <input
                type="text"
                className="myn-admin-input"
                placeholder="Customer, seller, product, location..."
                value={filters.searchText}
                onChange={(event) =>
                  setFilters((prev) => ({
                    ...prev,
                    searchText: event.target.value,
                  }))
                }
              />
            </div>

            <div className="myn-admin-col-2">
              <label className="myn-admin-label">Risk Level</label>
              <ResponsiveDropdown
                value={filters.riskLevel}
                options={riskLevelOptions}
                onChange={(val) =>
                  setFilters((prev) => ({
                    ...prev,
                    riskLevel: val as "ALL" | ReturnFraudRiskLevel,
                  }))
                }
              />
            </div>

            <div className="myn-admin-col-2">
              <label className="myn-admin-label">Status</label>
              <ResponsiveDropdown
                value={filters.investigationStatus}
                options={investigationStatusOptions}
                onChange={(val) =>
                  setFilters((prev) => ({
                    ...prev,
                    investigationStatus: val as
                      | "ALL"
                      | ReturnFraudInvestigationStatus,
                  }))
                }
              />
            </div>

            <div className="myn-admin-col-2">
              <label className="myn-admin-label">Pattern Type</label>
              <ResponsiveDropdown
                value={filters.patternType}
                options={patternTypeOptions}
                onChange={(val) =>
                  setFilters((prev) => ({
                    ...prev,
                    patternType: val as "ALL" | ReturnFraudPatternType,
                  }))
                }
              />
            </div>

            <div className="myn-admin-col-1" style={{ gridColumn: "span 1" }}>
              <label className="myn-admin-label">Min Score</label>
              <input
                type="number"
                className="myn-admin-input"
                placeholder="0"
                min="0"
                max="100"
                value={filters.minFraudScore}
                onChange={(event) =>
                  setFilters((prev) => ({
                    ...prev,
                    minFraudScore: event.target.value,
                  }))
                }
              />
            </div>

            <div className="myn-admin-col-1" style={{ gridColumn: "span 1" }}>
              <label className="myn-admin-label">Max Score</label>
              <input
                type="number"
                className="myn-admin-input"
                placeholder="100"
                min="0"
                max="100"
                value={filters.maxFraudScore}
                onChange={(event) =>
                  setFilters((prev) => ({
                    ...prev,
                    maxFraudScore: event.target.value,
                  }))
                }
              />
            </div>

            <div
              className="myn-admin-col-1"
              style={{ gridColumn: "span 1", display: "flex", alignItems: "flex-end" }}
            >
              <button
                type="button"
                className="myn-admin-btn myn-admin-btn-outline"
                style={{ width: "100%", justifyContent: "center" }}
                onClick={resetFilters}
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      </div>

      <ReturnFraudIntelligenceTable
        records={paginatedRecords}
        loading={loading}
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={filteredRecords.length}
        pageSize={PAGE_SIZE}
        onPageChange={setCurrentPage}
        onViewPattern={setSelectedPattern}
      />

      {selectedPattern && (
        <div
          className="myn-admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedPattern(null)}
        >
          <div
            className="myn-admin-modal"
            style={{ maxWidth: 880, width: "100%" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="myn-admin-modal-head">
              <div>
                <h3 className="myn-admin-modal-title">
                  {selectedPattern.customerName}
                </h3>
                <p className="myn-admin-page-sub" style={{ marginTop: 2 }}>
                  {selectedPattern.customerEmail || selectedPattern.customerId}
                </p>
              </div>
              <button
                type="button"
                className="myn-admin-modal-close"
                aria-label="Close modal"
                onClick={() => setSelectedPattern(null)}
              >
                <i className="bi bi-x-lg" />
              </button>
            </div>

            <div
              className="myn-admin-modal-body"
              style={{ maxHeight: "70vh", overflowY: "auto" }}
            >
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
                  gap: 12,
                  marginBottom: 20,
                }}
              >
                <div className="myn-admin-risk-card">
                  <div className="myn-admin-cell-sub">Fraud Score</div>
                  <div
                    className="myn-admin-risk-value"
                    style={{ color: "#ff3f6c" }}
                  >
                    {selectedPattern.fraudScore}
                  </div>
                </div>

                <div className="myn-admin-risk-card">
                  <div className="myn-admin-cell-sub">Risk Level</div>
                  <div className="myn-admin-risk-value">
                    {selectedPattern.riskLevel}
                  </div>
                </div>

                <div className="myn-admin-risk-card">
                  <div className="myn-admin-cell-sub">Returns</div>
                  <div className="myn-admin-risk-value">
                    {selectedPattern.totalReturns}
                  </div>
                </div>

                <div className="myn-admin-risk-card">
                  <div className="myn-admin-cell-sub">Seller</div>
                  <div
                    className="myn-admin-cell-main"
                    style={{
                      marginTop: 4,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                    title={selectedPattern.sellerName || "N/A"}
                  >
                    {selectedPattern.sellerName || "N/A"}
                  </div>
                </div>

                <div className="myn-admin-risk-card">
                  <div className="myn-admin-cell-sub">Location</div>
                  <div
                    className="myn-admin-cell-main"
                    style={{
                      marginTop: 4,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                    title={selectedPattern.locationCluster || "N/A"}
                  >
                    {selectedPattern.locationCluster || "N/A"}
                  </div>
                </div>
              </div>

              <div className="myn-admin-panel-title" style={{ marginBottom: 10 }}>
                Score Breakdown
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))",
                  gap: 8,
                  marginBottom: 20,
                }}
              >
                {scoreBreakdownItems.map((item) => (
                  <div
                    key={item.label}
                    style={{
                      border: "1px solid #eaeaec",
                      background: "#fafafa",
                      borderRadius: 4,
                      padding: "8px 12px",
                      fontSize: 13,
                      color: "#535766",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <span>{item.label}</span>
                    <strong style={{ color: "#282c3f" }}>{item.value}</strong>
                  </div>
                ))}
              </div>

              <div className="myn-admin-panel-title" style={{ marginBottom: 10 }}>
                Detected Pattern Types
              </div>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 8,
                  marginBottom: 20,
                }}
              >
                {selectedPattern.patternTypes.map((type) => (
                  <span key={type} className="myn-admin-pill is-danger">
                    {returnFraudPatternTypeLabels[type] || type}
                  </span>
                ))}
              </div>

              <div className="myn-admin-panel-title" style={{ marginBottom: 8 }}>
                Risk Reasons
              </div>
              <ul
                className="myn-admin-reason-list"
                style={{ marginBottom: 20 }}
              >
                {selectedPattern.riskReasons.map((reason, idx) => (
                  <li key={`${reason}-${idx}`}>{reason}</li>
                ))}
              </ul>

              <div className="myn-admin-panel-title" style={{ marginBottom: 8 }}>
                Recommended Actions
              </div>
              <ul className="myn-admin-reason-list" style={{ marginBottom: 0 }}>
                {selectedPattern.recommendedActions.map((action, idx) => (
                  <li key={`${action}-${idx}`}>{action}</li>
                ))}
              </ul>
            </div>

            <div className="myn-admin-modal-foot">
              <button
                type="button"
                className="myn-admin-btn myn-admin-btn-outline"
                onClick={() => setSelectedPattern(null)}
              >
                Close
              </button>

              <button
                type="button"
                className="myn-admin-btn myn-admin-btn-teal"
                onClick={() =>
                  downloadCsv([selectedPattern], "return-fraud-pattern")
                }
              >
                <i className="bi bi-download" />
                Export Pattern CSV
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminReturnFraudPatternDashboardPage;