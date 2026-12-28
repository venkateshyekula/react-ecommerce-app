import { useCallback, useEffect, useMemo, useState } from "react";
import AdminInventoryRestockDecisionCard from "../../components/admin/AdminInventoryRestockDecisionCard";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import { useToast } from "../../context/useToast";
import { inventoryRestockService } from "../../services/inventoryRestockService";
import { sellerReturnDisputeService } from "../../services/sellerReturnDisputeService";
import type { ReturnRequest } from "../../types/returnRequest";
import type {
  InventoryRestockLog,
  ReturnItemConditionGrade,
} from "../../types/inventoryRestock";
import type { SellerReturnDispute } from "../../types/sellerReturnDispute";
import type {
  InventoryRestockDecisionType,
  ReturnRestockItem,
} from "../../utils/inventoryRestockWorkflowUtils";
import {
  getReturnItemsForRestock,
  normalizeRestockStatus,
} from "../../utils/inventoryRestockWorkflowUtils";
import "../../styles/adminPortal.css";

type RestockStatusFilter =
  | "ALL"
  | "READY"
  | "DISPUTE_PENDING"
  | "LOGGED"
  | "QC_FAILED";

const statusFilterOptions: Array<{ value: RestockStatusFilter; label: string }> = [
  { value: "ALL", label: "All" },
  { value: "READY", label: "Ready" },
  { value: "DISPUTE_PENDING", label: "Dispute Pending" },
  { value: "QC_FAILED", label: "QC Failed" },
  { value: "LOGGED", label: "Logged" },
];

const AdminInventoryRestockPage = () => {
  const { showToast } = useToast();

  const [returns, setReturns] = useState<ReturnRequest[]>([]);
  const [disputes, setDisputes] = useState<SellerReturnDispute[]>([]);
  const [restockLogs, setRestockLogs] = useState<InventoryRestockLog[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [savingKey, setSavingKey] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<RestockStatusFilter>("ALL");
  const [searchText, setSearchText] = useState<string>("");

  const loadData = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);

      const [returnData, disputeData, logData] = await Promise.all([
        inventoryRestockService.getReturnRequests(),
        sellerReturnDisputeService.getDisputes(),
        inventoryRestockService.getRestockLogs(),
      ]);

      setReturns(returnData);
      setDisputes(disputeData);
      setRestockLogs(logData);
    } catch {
      showToast(
        "Restock workflow load failed",
        "Unable to load inventory restock workflow data.",
        "danger"
      );
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const restockCandidates = useMemo(() => {
    const normalizedSearch = searchText.trim().toLowerCase();

    return returns.flatMap((request) => {
      const items = getReturnItemsForRestock(request);
      const qcStatus = normalizeRestockStatus(request.qualityCheckStatus);

      return items.map((item) => {
        const existingLog = restockLogs.find((log) => {
          return (
            log.returnRequestDbId === request.id &&
            log.productId === item.productId &&
            log.orderId === request.orderId
          );
        });

        const hasPendingDispute = disputes.some((dispute) => {
          return (
            dispute.returnRequestDbId === request.id &&
            dispute.productId === item.productId &&
            !["APPROVED", "REJECTED", "CANCELLED"].includes(dispute.status)
          );
        });

        const searchableText = [
          request.id,
          request.returnRequestId ?? "",
          request.requestId ?? "",
          request.orderId,
          request.status,
          request.qualityCheckStatus ?? "",
          request.refundStatus ?? "",
          item.productId,
          item.name,
          item.sellerId ?? "",
          item.sellerName ?? "",
        ]
          .join(" ")
          .toLowerCase();

        const matchesSearch =
          !normalizedSearch || searchableText.includes(normalizedSearch);

        const matchesFilter =
          statusFilter === "ALL" ||
          (statusFilter === "LOGGED" && Boolean(existingLog)) ||
          (statusFilter === "DISPUTE_PENDING" && hasPendingDispute) ||
          (statusFilter === "QC_FAILED" &&
            ["FAILED", "REJECTED", "QUALITY_CHECK_FAILED", "QC_REJECTED"].includes(
              qcStatus
            )) ||
          (statusFilter === "READY" &&
            !existingLog &&
            !hasPendingDispute &&
            ["PASSED", "APPROVED", "COMPLETED"].includes(qcStatus));

        return {
          request,
          item,
          existingLog,
          hasPendingDispute,
          matchesSearch,
          matchesFilter,
        };
      });
    });
  }, [returns, restockLogs, disputes, searchText, statusFilter]);

  const visibleCandidates = useMemo(() => {
    return restockCandidates.filter(
      (candidate) => candidate.matchesSearch && candidate.matchesFilter
    );
  }, [restockCandidates]);

  const summary = useMemo(() => {
    let logged = 0;
    let disputePending = 0;
    let ready = 0;
    let qcFailed = 0;

    for (const candidate of restockCandidates) {
      if (candidate.existingLog) logged++;
      if (candidate.hasPendingDispute) disputePending++;

      const qcStatus = normalizeRestockStatus(
        candidate.request.qualityCheckStatus
      );

      if (
        !candidate.existingLog &&
        !candidate.hasPendingDispute &&
        ["PASSED", "APPROVED", "COMPLETED"].includes(qcStatus)
      ) {
        ready++;
      }

      if (
        ["FAILED", "REJECTED", "QUALITY_CHECK_FAILED", "QC_REJECTED"].includes(
          qcStatus
        )
      ) {
        qcFailed++;
      }
    }

    return {
      totalItems: restockCandidates.length,
      logged,
      disputePending,
      ready,
      qcFailed,
    };
  }, [restockCandidates]);

  const handleCreateDecision = useCallback(
    async ({
      request,
      item,
      decisionType,
      conditionGrade,
      remarks,
    }: {
      request: ReturnRequest;
      item: ReturnRestockItem;
      decisionType: InventoryRestockDecisionType;
      conditionGrade: ReturnItemConditionGrade;
      remarks: string;
    }): Promise<void> => {
      const saveKey = `${request.id}-${item.productId}`;

      try {
        setSavingKey(saveKey);

        const createdLog = await inventoryRestockService.createRestockDecision({
          request,
          productId: item.productId,
          productName: item.name,
          sellerId: item.sellerId ?? "unknown-seller",
          sellerName: item.sellerName ?? "Unknown Seller",
          quantity: item.quantity,
          price: item.price,
          decisionType,
          conditionGrade,
          remarks: remarks || undefined,
        });

        setRestockLogs((previousLogs) => [createdLog, ...previousLogs]);

        showToast(
          "Restock decision saved",
          `Inventory restock decision ${createdLog.restockId} has been saved.`,
          "success"
        );
      } catch {
        showToast(
          "Restock decision failed",
          "Unable to save inventory restock decision.",
          "danger"
        );
      } finally {
        setSavingKey("");
      }
    },
    [showToast]
  );

  if (isLoading) {
    return <Loader message="Loading inventory restock workflow..." />;
  }

  return (
    <div className="myn-seller-wrap">
      <header className="myn-seller-header">
        <div>
          <h1 className="myn-seller-title">Inventory Restock Workflow</h1>
          <p className="myn-seller-subtitle">
            Decide whether returned products go back to sellable stock, open-box
            inventory, damaged hold, or blocked restock.
          </p>
        </div>

        <button
          type="button"
          className="myn-seller-btn-outline"
          onClick={() => void loadData()}
        >
          <i className="bi bi-arrow-clockwise" aria-hidden="true" />
          Refresh
        </button>
      </header>

      <section className="myn-admin-kpi-grid">
        <div className="myn-admin-kpi-tile">
          <span className="myn-admin-kpi-tile-label">Return Items</span>
          <strong className="myn-admin-kpi-tile-val">{summary.totalItems}</strong>
        </div>
        <div className="myn-admin-kpi-tile">
          <span className="myn-admin-kpi-tile-label">Ready</span>
          <strong className="myn-admin-kpi-tile-val" style={{ color: "#03a685" }}>
            {summary.ready}
          </strong>
        </div>
        <div className="myn-admin-kpi-tile">
          <span className="myn-admin-kpi-tile-label">Dispute Pending</span>
          <strong className="myn-admin-kpi-tile-val" style={{ color: "#b77900" }}>
            {summary.disputePending}
          </strong>
        </div>
        <div className="myn-admin-kpi-tile">
          <span className="myn-admin-kpi-tile-label">QC Failed</span>
          <strong className="myn-admin-kpi-tile-val" style={{ color: "#ff3f6c" }}>
            {summary.qcFailed}
          </strong>
        </div>
        <div className="myn-admin-kpi-tile">
          <span className="myn-admin-kpi-tile-label">Logged</span>
          <strong className="myn-admin-kpi-tile-val">{summary.logged}</strong>
        </div>
      </section>

      <section className="myn-admin-filter-bar">
        <div className="myn-admin-field">
          <label className="myn-admin-label">Search</label>
          <input
            className="myn-admin-input"
            value={searchText}
            placeholder="Search return, order, product, seller..."
            onChange={(event) => setSearchText(event.target.value)}
          />
        </div>

        <div className="myn-admin-field">
          <label className="myn-admin-label">Status Filter</label>
          <ResponsiveDropdown
            value={statusFilter}
            options={statusFilterOptions}
            onChange={(nextValue) =>
              setStatusFilter(nextValue as RestockStatusFilter)
            }
            ariaLabel="Filter restock status"
          />
        </div>

        <button
          type="button"
          className="myn-seller-btn-outline"
          disabled={!searchText && statusFilter === "ALL"}
          onClick={() => {
            setSearchText("");
            setStatusFilter("ALL");
          }}
        >
          <i className="bi bi-x-circle" aria-hidden="true" />
          Clear
        </button>
      </section>

      {visibleCandidates.length === 0 ? (
        <EmptyState
          title="No restock candidates found"
          message="No returned products match the selected restock filters."
          iconClassName="bi bi-box-arrow-in-down text-primary"
        />
      ) : (
        <div className="myn-admin-card-grid">
          {visibleCandidates.map((candidate) => (
            <AdminInventoryRestockDecisionCard
              key={`${candidate.request.id}-${candidate.item.productId}`}
              request={candidate.request}
              item={candidate.item}
              disputes={disputes}
              restockLogs={restockLogs}
              isSaving={
                savingKey ===
                `${candidate.request.id}-${candidate.item.productId}`
              }
              onCreateDecision={handleCreateDecision}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminInventoryRestockPage;