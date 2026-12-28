import { useCallback, useEffect, useMemo, useState } from "react";
import AdminAgentProofReviewCard from "../../components/admin/AdminAgentProofReviewCard";
import AdminAgentProofSummaryCards from "../../components/admin/AdminAgentProofSummaryCards";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import Pagination from "../../components/common/Pagination";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import { useAuth } from "../../context/useAuth";
import { useToast } from "../../context/useToast";
import { agentProofVerificationService } from "../../services/agentProofVerificationService";
import type {
  AgentProofReviewRow,
  AgentProofSourceType,
  AgentProofVerificationDashboardData,
  AgentProofVerificationStatus,
} from "../../types/agentProofVerification";
import "../../styles/adminPortal.css";

type ProofTypeFilter = "ALL" | AgentProofSourceType;
type VerificationFilter = "ALL" | AgentProofVerificationStatus;

const proofSourceOptions = [
  { value: "ALL", label: "All Sources" },
  { value: "PICKUP_PROOF", label: "Pickup Proof" },
  { value: "DELIVERY_PROOF", label: "Delivery Proof" },
];

const verificationOptions = [
  { value: "ALL", label: "All Statuses" },
  { value: "PENDING", label: "Pending" },
  { value: "VERIFIED", label: "Verified" },
  { value: "REJECTED", label: "Rejected" },
];

const AdminAgentProofVerificationPage = () => {
  const { currentUser } = useAuth();
  const { showToast } = useToast();

  const [dashboardData, setDashboardData] =
    useState<AgentProofVerificationDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [savingProofId, setSavingProofId] = useState<string>("");
  const [searchText, setSearchText] = useState<string>("");
  const [proofTypeFilter, setProofTypeFilter] =
    useState<ProofTypeFilter>("ALL");
  const [verificationFilter, setVerificationFilter] =
    useState<VerificationFilter>("ALL");

  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(6);

  const loadDashboard = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);

      const data = await agentProofVerificationService.getDashboardData();

      setDashboardData(data);
    } catch {
      showToast(
        "Proof verification load failed",
        "Unable to load pickup and delivery proof verification dashboard.",
        "danger",
      );
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchText, proofTypeFilter, verificationFilter]);

  const filteredRows = useMemo(() => {
    const rows = dashboardData?.proofRows ?? [];
    const normalizedSearch = searchText.trim().toLowerCase();

    return rows.filter((row) => {
      const searchableText = [
        row.proofId ?? "",
        row.assignmentId ?? "",
        row.taskId ?? "",
        row.orderId ?? "",
        row.returnRequestId ?? "",
        row.agentId ?? "",
        row.agentName ?? "",
        row.customerName ?? "",
        row.proofType ?? "",
        row.verificationStatus ?? "",
        row.sourceType ?? "",
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !normalizedSearch || searchableText.includes(normalizedSearch);

      const matchesProofType =
        proofTypeFilter === "ALL" || row.sourceType === proofTypeFilter;

      const matchesVerification =
        verificationFilter === "ALL" ||
        row.verificationStatus === verificationFilter;

      return matchesSearch && matchesProofType && matchesVerification;
    });
  }, [dashboardData, searchText, proofTypeFilter, verificationFilter]);

  const totalItems = filteredRows.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;

  const paginatedRows = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredRows.slice(startIndex, startIndex + pageSize);
  }, [filteredRows, currentPage, pageSize]);

  const isFilterActive =
    Boolean(searchText.trim()) ||
    proofTypeFilter !== "ALL" ||
    verificationFilter !== "ALL";

  const handleResetFilters = () => {
    setSearchText("");
    setProofTypeFilter("ALL");
    setVerificationFilter("ALL");
  };

  const handleReviewProof = async ({
    row,
    status,
    remarks,
  }: {
    row: AgentProofReviewRow;
    status: AgentProofVerificationStatus;
    remarks: string;
  }): Promise<void> => {
    if (!currentUser) {
      showToast(
        "Login required",
        "Please login as admin to verify proof.",
        "warning",
      );
      return;
    }

    try {
      setSavingProofId(row.id);

      await agentProofVerificationService.reviewProof({
        row,
        payload: {
          status,
          reviewRemarks: remarks,
          reviewedByUserId: currentUser.id,
          reviewedByName: currentUser.name,
        },
      });

      showToast(
        "Proof review saved",
        `Proof ${row.proofId} has been ${status.toLowerCase()}.`,
        "success",
      );

      await loadDashboard();
    } catch {
      showToast(
        "Proof review failed",
        "Unable to update proof verification status.",
        "danger",
      );
    } finally {
      setSavingProofId("");
    }
  };

  if (isLoading) {
    return (
      <div className="myn-admin-page">
        <Loader message="Loading proof verification dashboard..." />
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="myn-admin-page">
        <EmptyState
          title="Proof verification unavailable"
          message="Pickup and delivery proof data could not be loaded."
          iconClassName="bi bi-card-checklist"
        />
      </div>
    );
  }

  return (
    <div className="myn-admin-page">
      <div className="myn-admin-page-head">
        <div>
          <h1 className="myn-admin-page-title">
            Proof of Pickup + Delivery Verification
          </h1>
          <p className="myn-admin-page-sub">
            Verify pickup and delivery proof submitted by field agents.
          </p>
        </div>

        <button
          type="button"
          className="myn-admin-btn myn-admin-btn-outline"
          onClick={() => void loadDashboard()}
          title="Refresh Dashboard Data"
        >
          <i className="bi bi-arrow-clockwise" aria-hidden="true" />
          Refresh
        </button>
      </div>

      <AdminAgentProofSummaryCards summary={dashboardData.summary} />

      <div className="myn-admin-panel">
        <div className="myn-admin-filter-grid">
          <div>
            <label className="myn-admin-label" htmlFor="proofSearch">
              Search
            </label>
            <input
              id="proofSearch"
              className="myn-admin-input"
              value={searchText}
              placeholder="Search proof, task, order, return, agent, customer..."
              onChange={(event) => setSearchText(event.target.value)}
            />
          </div>

          <div>
            <label className="myn-admin-label" htmlFor="proofSourceFilter">
              Proof Source
            </label>
            <ResponsiveDropdown
              id="proofSourceFilter"
              value={proofTypeFilter}
              options={proofSourceOptions}
              onChange={(value) => setProofTypeFilter(value as ProofTypeFilter)}
            />
          </div>

          <div>
            <label className="myn-admin-label" htmlFor="proofVerifyFilter">
              Verification
            </label>
            <ResponsiveDropdown
              id="proofVerifyFilter"
              value={verificationFilter}
              options={verificationOptions}
              onChange={(value) =>
                setVerificationFilter(value as VerificationFilter)
              }
            />
          </div>

          <button
            type="button"
            className="myn-admin-btn myn-admin-btn-secondary"
            disabled={!isFilterActive}
            onClick={handleResetFilters}
          >
            <i className="bi bi-x-circle" aria-hidden="true" />
            Reset Filters
          </button>
        </div>
      </div>

      {filteredRows.length === 0 ? (
        <EmptyState
          title="No proof records found"
          message="No pickup or delivery proof records match the selected filters."
          iconClassName="bi bi-card-checklist"
        />
      ) : (
        <>
          <div className="myn-admin-card-grid">
            {paginatedRows.map((row) => (
              <AdminAgentProofReviewCard
                key={`${row.sourceType}-${row.id}`}
                row={row}
                isSaving={savingProofId === row.id}
                onReview={handleReviewProof}
              />
            ))}
          </div>

          <div className="myn-admin-panel" style={{ marginTop: 20 }}>
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={totalItems}
              itemsPerPage={pageSize}
              onPageChange={setCurrentPage}
              onItemsPerPageChange={(newPageSize) => {
                setPageSize(newPageSize);
                setCurrentPage(1);
              }}
            />
          </div>
        </>
      )}
    </div>
  );
};

export default AdminAgentProofVerificationPage;