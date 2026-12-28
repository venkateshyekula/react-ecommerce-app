import { useEffect, useState } from "react";
import ResponsiveDropdown from "../common/ResponsiveDropdown";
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
  formatInventoryCurrency,
  formatInventoryLabel,
  getReturnDisplayId,
  getSuggestedRestockDecision,
  hasActiveSellerDisputeForItem,
} from "../../utils/inventoryRestockWorkflowUtils";
import "../../styles/adminPortal.css";

type AdminInventoryRestockDecisionCardProps = {
  request: ReturnRequest;
  item: ReturnRestockItem;
  disputes: SellerReturnDispute[];
  restockLogs: InventoryRestockLog[];
  isSaving: boolean;
  onCreateDecision: ({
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
  }) => Promise<void>;
};

const decisionOptions = [
  { label: "Restock as Sellable", value: "SELLABLE" },
  { label: "Move to Open Box", value: "OPEN_BOX" },
  { label: "Move to Damaged Hold", value: "DAMAGED_HOLD" },
  { label: "Block Restock", value: "BLOCKED" },
];

const conditionOptions: Array<{ label: string; value: ReturnItemConditionGrade }> = [
  { label: "Grade A", value: "A" },
  { label: "Grade B", value: "B" },
  { label: "Grade C", value: "C" },
  { label: "Grade D", value: "D" },
];

const AdminInventoryRestockDecisionCard = ({
  request,
  item,
  disputes,
  restockLogs,
  isSaving,
  onCreateDecision,
}: AdminInventoryRestockDecisionCardProps) => {
  const hasActiveDispute = hasActiveSellerDisputeForItem({
    disputes,
    returnRequestDbId: request.id,
    productId: item.productId,
  });

  const existingRestockLog = restockLogs.find((log) => {
    return (
      log.returnRequestDbId === request.id &&
      log.productId === item.productId &&
      log.orderId === request.orderId
    );
  });

  const suggestedDecision = getSuggestedRestockDecision({
    request,
    hasActiveDispute,
  });

  const [decisionType, setDecisionType] =
    useState<InventoryRestockDecisionType>(suggestedDecision.decisionType);
  const [conditionGrade, setConditionGrade] =
    useState<ReturnItemConditionGrade>(suggestedDecision.conditionGrade);
  const [remarks, setRemarks] = useState<string>(suggestedDecision.description);

  useEffect(() => {
    setDecisionType(suggestedDecision.decisionType);
    setConditionGrade(suggestedDecision.conditionGrade);
    setRemarks(suggestedDecision.description);
  }, [
    request.id,
    item.productId,
    suggestedDecision.decisionType,
    suggestedDecision.conditionGrade,
    suggestedDecision.description,
  ]);

  const isDecisionDisabled = isSaving || Boolean(existingRestockLog);

  return (
    <article className="myn-restock-card">
      <div className="myn-restock-top">
        <div className="myn-restock-product">
          {item.image ? (
            <img src={item.image} alt={item.name} className="myn-restock-thumb" />
          ) : (
            <div className="myn-restock-thumb" aria-hidden="true">
              <i className="bi bi-box-seam" />
            </div>
          )}

          <div style={{ minWidth: 0 }}>
            <span className="myn-seller-pill is-info">
              {getReturnDisplayId(request)}
            </span>
            <h3 className="myn-restock-title">{item.name}</h3>
            <p className="myn-restock-meta">
              Order {request.orderId} &middot; Product {item.productId}
            </p>
            <p className="myn-restock-meta" style={{ color: "#282c3f", marginTop: 3 }}>
              Qty: <strong>{item.quantity}</strong> &middot; Value:{" "}
              <strong>
                {formatInventoryCurrency(item.price * item.quantity)}
              </strong>
            </p>
          </div>
        </div>

        <div className="myn-restock-badges">
          <span className="myn-seller-pill is-info">
            QC: {formatInventoryLabel(request.qualityCheckStatus)}
          </span>
          <span className="myn-seller-pill is-pink">
            Refund: {formatInventoryLabel(request.refundStatus)}
          </span>
          {hasActiveDispute ? (
            <span className="myn-seller-pill is-warning">Dispute Pending</span>
          ) : null}
          {existingRestockLog ? (
            <span className="myn-seller-pill is-success">Logged</span>
          ) : null}
        </div>
      </div>

      {request.qualityCheckRemarks ? (
        <div className="myn-admin-note">
          <strong>QC Remarks:</strong> {request.qualityCheckRemarks}
        </div>
      ) : null}

      {existingRestockLog ? (
        <div className="myn-admin-note is-success">
          <strong>Restock decision already logged:</strong>{" "}
          {formatInventoryLabel(existingRestockLog.restockStatus)} &middot;{" "}
          {formatInventoryLabel(existingRestockLog.restockType)}
          {existingRestockLog.remarks ? (
            <div style={{ marginTop: 4 }}>{existingRestockLog.remarks}</div>
          ) : null}
        </div>
      ) : (
        <>
          <div className="myn-admin-note is-suggested">
            <strong>Suggested Decision:</strong> {suggestedDecision.label}
            <div>{suggestedDecision.description}</div>
          </div>

          <div className="myn-restock-form-grid">
            <div className="myn-admin-field">
              <label className="myn-admin-label">Restock Decision</label>
              <ResponsiveDropdown
                value={decisionType}
                disabled={isDecisionDisabled}
                options={decisionOptions}
                onChange={(nextValue) =>
                  setDecisionType(nextValue as InventoryRestockDecisionType)
                }
                ariaLabel={`Restock decision for ${item.name}`}
              />
            </div>

            <div className="myn-admin-field">
              <label className="myn-admin-label">Condition Grade</label>
              <ResponsiveDropdown
                value={conditionGrade}
                disabled={isDecisionDisabled}
                options={conditionOptions}
                onChange={(nextValue) =>
                  setConditionGrade(nextValue as ReturnItemConditionGrade)
                }
                ariaLabel={`Condition grade for ${item.name}`}
              />
            </div>

            <div className="myn-admin-field myn-restock-form-full">
              <label className="myn-admin-label">Remarks</label>
              <textarea
                className="myn-admin-textarea"
                rows={3}
                value={remarks}
                disabled={isDecisionDisabled}
                onChange={(event) => setRemarks(event.target.value)}
                placeholder="Add inventory/restock remarks..."
              />
            </div>
          </div>

          <div className="myn-restock-actions">
            <button
              type="button"
              className="myn-seller-btn-primary"
              disabled={isDecisionDisabled || !remarks.trim()}
              onClick={() =>
                void onCreateDecision({
                  request,
                  item,
                  decisionType,
                  conditionGrade,
                  remarks: remarks.trim(),
                })
              }
            >
              {isSaving ? (
                <>
                  <span className="spinner-border spinner-border-sm" />
                  Saving...
                </>
              ) : (
                <>
                  <i className="bi bi-save" aria-hidden="true" />
                  Save Restock Decision
                </>
              )}
            </button>
          </div>
        </>
      )}
    </article>
  );
};

export default AdminInventoryRestockDecisionCard;