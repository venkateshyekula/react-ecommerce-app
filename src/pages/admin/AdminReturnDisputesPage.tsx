import { useCallback, useEffect, useMemo, useState } from "react";
import AdminReturnDisputeReviewPanel from "../../components/admin/AdminReturnDisputeReviewPanel";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import { useAuth } from "../../context/useAuth";
import { useToast } from "../../context/useToast";
import { sellerReturnDisputeService } from "../../services/sellerReturnDisputeService";
import type { SellerReturnDispute } from "../../types/sellerReturnDispute";
import "../../styles/adminPortal.css";

type AdminDisputeStatusFilter =
  | "ALL"
  | "PENDING_REVIEW"
  | "NEEDS_MORE_EVIDENCE"
  | "APPROVED"
  | "REJECTED";

const statusFilterOptions: Array<{
  value: AdminDisputeStatusFilter;
  label: string;
}> = [
  { value: "ALL", label: "All" },
  { value: "PENDING_REVIEW", label: "Pending Review" },
  { value: "NEEDS_MORE_EVIDENCE", label: "Needs More Evidence" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
];

const AdminReturnDisputesPage = () => {
  const { currentUser } = useAuth();
  const { showToast } = useToast();

  const [disputes, setDisputes] = useState<SellerReturnDispute[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [savingDisputeId, setSavingDisputeId] = useState<string>("");
  const [statusFilter, setStatusFilter] =
    useState<AdminDisputeStatusFilter>("ALL");
  const [searchTerm, setSearchTerm] = useState<string>("");

  const loadDisputes = useCallback(
    async (isManualRefresh = false): Promise<void> => {
      try {
        if (isManualRefresh) {
          setIsRefreshing(true);
        } else {
          setIsLoading(true);
        }

        const data = await sellerReturnDisputeService.getDisputes();
        setDisputes(data);
      } catch {
        showToast(
          "Disputes load failed",
          "Unable to load seller return disputes.",
          "danger"
        );
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    void loadDisputes();
  }, [loadDisputes]);

  const filteredDisputes = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return disputes.filter((dispute) => {
      const matchesStatus =
        statusFilter === "ALL" || dispute.status === statusFilter;

      const matchesSearch =
        !query ||
        dispute.disputeId?.toLowerCase().includes(query) ||
        dispute.orderId?.toLowerCase().includes(query) ||
        dispute.sellerName?.toLowerCase().includes(query) ||
        dispute.productName?.toLowerCase().includes(query);

      return matchesStatus && matchesSearch;
    });
  }, [disputes, statusFilter, searchTerm]);

  const summary = useMemo(() => {
    return {
      total: disputes.length,
      pending: disputes.filter((dispute) => dispute.status === "PENDING_REVIEW")
        .length,
      needsEvidence: disputes.filter(
        (dispute) => dispute.status === "NEEDS_MORE_EVIDENCE"
      ).length,
      approved: disputes.filter((dispute) => dispute.status === "APPROVED")
        .length,
      rejected: disputes.filter((dispute) => dispute.status === "REJECTED")
        .length,
    };
  }, [disputes]);

  const updateDisputeDecision = async ({
    dispute,
    status,
    adminDecision,
    remarks,
  }: {
    dispute: SellerReturnDispute;
    status: SellerReturnDispute["status"];
    adminDecision: SellerReturnDispute["adminDecision"];
    remarks: string;
  }): Promise<void> => {
    if (!currentUser) {
      showToast(
        "Login required",
        "Please login as admin to update dispute decision.",
        "warning"
      );
      return;
    }

    try {
      setSavingDisputeId(dispute.id);

      const updatedDispute =
        await sellerReturnDisputeService.updateAdminDecision({
          dispute,
          status,
          adminDecision,
          adminRemarks: remarks,
          reviewedByUserId: currentUser.id,
          reviewedByName: currentUser.name,
        });

      setDisputes((previousDisputes) =>
        previousDisputes.map((currentDispute) =>
          currentDispute.id === updatedDispute.id
            ? updatedDispute
            : currentDispute
        )
      );

      showToast(
        "Dispute updated",
        `Dispute ${updatedDispute.disputeId} has been updated.`,
        "success"
      );
    } catch {
      showToast(
        "Dispute update failed",
        "Unable to update seller dispute decision.",
        "danger"
      );
    } finally {
      setSavingDisputeId("");
    }
  };

  if (isLoading) {
    return <Loader message="Loading return disputes..." />;
  }

  return (
    <div className="myn-seller-wrap">
      <header className="myn-seller-header">
        <div>
          <h1 className="myn-seller-title">Admin Return Disputes</h1>
          <p className="myn-seller-subtitle">
            Review seller evidence, decision history, and return dispute
            re-review requests.
          </p>
        </div>

        <button
          type="button"
          className="myn-seller-btn-outline"
          disabled={isRefreshing}
          onClick={() => void loadDisputes(true)}
        >
          <i className="bi bi-arrow-clockwise" aria-hidden="true" />
          {isRefreshing ? "Refreshing..." : "Refresh"}
        </button>
      </header>

      <section className="myn-admin-kpi-grid">
        <div
          className={`myn-admin-kpi-tile is-clickable ${statusFilter === "ALL" ? "is-selected" : ""}`}
          onClick={() => setStatusFilter("ALL")}
          role="button"
          tabIndex={0}
        >
          <span className="myn-admin-kpi-tile-label">Total</span>
          <strong className="myn-admin-kpi-tile-val">{summary.total}</strong>
        </div>

        <div
          className={`myn-admin-kpi-tile is-clickable ${statusFilter === "PENDING_REVIEW" ? "is-selected" : ""}`}
          onClick={() => setStatusFilter("PENDING_REVIEW")}
          role="button"
          tabIndex={0}
        >
          <span className="myn-admin-kpi-tile-label">Pending</span>
          <strong
            className="myn-admin-kpi-tile-val"
            style={{ color: "#b77900" }}
          >
            {summary.pending}
          </strong>
        </div>

        <div
          className={`myn-admin-kpi-tile is-clickable ${statusFilter === "NEEDS_MORE_EVIDENCE" ? "is-selected" : ""}`}
          onClick={() => setStatusFilter("NEEDS_MORE_EVIDENCE")}
          role="button"
          tabIndex={0}
        >
          <span className="myn-admin-kpi-tile-label">Needs Evidence</span>
          <strong
            className="myn-admin-kpi-tile-val"
            style={{ color: "#ff3f6c" }}
          >
            {summary.needsEvidence}
          </strong>
        </div>

        <div
          className={`myn-admin-kpi-tile is-clickable ${statusFilter === "APPROVED" ? "is-selected" : ""}`}
          onClick={() => setStatusFilter("APPROVED")}
          role="button"
          tabIndex={0}
        >
          <span className="myn-admin-kpi-tile-label">Approved</span>
          <strong
            className="myn-admin-kpi-tile-val"
            style={{ color: "#03a685" }}
          >
            {summary.approved}
          </strong>
        </div>

        <div
          className={`myn-admin-kpi-tile is-clickable ${statusFilter === "REJECTED" ? "is-selected" : ""}`}
          onClick={() => setStatusFilter("REJECTED")}
          role="button"
          tabIndex={0}
        >
          <span className="myn-admin-kpi-tile-label">Rejected</span>
          <strong
            className="myn-admin-kpi-tile-val"
            style={{ color: "#d92d55" }}
          >
            {summary.rejected}
          </strong>
        </div>
      </section>

      <section className="myn-admin-filter-bar">
        <div className="myn-admin-field">
          <label className="myn-admin-label">Search Disputes</label>
          <input
            type="text"
            className="myn-admin-input"
            placeholder="Search by Dispute ID, Order ID, Seller or Product..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <div className="myn-admin-field">
          <label className="myn-admin-label">Status Filter</label>
          <ResponsiveDropdown
            value={statusFilter}
            options={statusFilterOptions}
            onChange={(nextValue) =>
              setStatusFilter(nextValue as AdminDisputeStatusFilter)
            }
            ariaLabel="Filter disputes by status"
          />
        </div>

        <button
          type="button"
          className="myn-seller-btn-outline"
          disabled={!searchTerm && statusFilter === "ALL"}
          onClick={() => {
            setSearchTerm("");
            setStatusFilter("ALL");
          }}
        >
          <i className="bi bi-x-circle" aria-hidden="true" />
          Clear
        </button>
      </section>

      {filteredDisputes.length === 0 ? (
        <EmptyState
          title="No seller disputes"
          message="No seller return disputes match the selected filter or search term."
          iconClassName="bi bi-shield-check text-primary"
        />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {filteredDisputes.map((dispute) => (
            <AdminReturnDisputeReviewPanel
              key={dispute.id}
              dispute={dispute}
              isSaving={savingDisputeId === dispute.id}
              onApprove={(remarks) =>
                updateDisputeDecision({
                  dispute,
                  status: "APPROVED",
                  adminDecision: "SELLER_APPROVED",
                  remarks,
                })
              }
              onReject={(remarks) =>
                updateDisputeDecision({
                  dispute,
                  status: "REJECTED",
                  adminDecision: "SELLER_REJECTED",
                  remarks,
                })
              }
              onNeedEvidence={(remarks) =>
                updateDisputeDecision({
                  dispute,
                  status: "NEEDS_MORE_EVIDENCE",
                  adminDecision: "MORE_EVIDENCE",
                  remarks,
                })
              }
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminReturnDisputesPage;