import { useMemo, useState } from "react";
import ResponsiveDropdown from "../common/ResponsiveDropdown";
import type { ReturnRequest } from "../../types/returnRequest";
import type {
  ReturnRefundFailureReason,
  ReturnRefundSettlement,
  ReturnRefundSettlementMode,
} from "../../types/returnRefundSettlement";
import { returnRefundSettlementService } from "../../services/returnRefundSettlementService";
import { formatCurrency } from "../../utils/currencyFormatter";
import {
  formatSettlementLabel,
  getReturnRefundAmount,
  returnRefundSettlementModeOptions,
} from "../../utils/returnRefundSettlementUtils";
import "../support/SupportLayout.css";

interface ReturnRefundSettlementPanelProps {
  request: ReturnRequest;
  settlement?: ReturnRefundSettlement | null;
  currentUser?: {
    id: string;
    name: string;
  } | null;
  canManageSettlement?: boolean;
  onSettlementChanged: () => Promise<void>;
}

const failureReasonOptions: Array<{
  value: ReturnRefundFailureReason;
  label: string;
}> = [
  { value: "PAYMENT_GATEWAY_FAILURE", label: "Payment Gateway Failure" },
  { value: "BANK_REVERSAL_FAILED", label: "Bank Reversal Failed" },
  { value: "WALLET_CREDIT_FAILED", label: "Wallet Credit Failed" },
  { value: "COUPON_GENERATION_FAILED", label: "Coupon Generation Failed" },
  { value: "CUSTOMER_ACCOUNT_MISMATCH", label: "Customer Account Mismatch" },
  { value: "MANUAL_REVIEW_REQUIRED", label: "Manual Review Required" },
  { value: "OTHER", label: "Other" },
];

// Flat Myntra pill mapping for settlement status values.
const getSettlementStatusPillClass = (status: string): string => {
  switch (status) {
    case "SETTLED":
    case "COMPLETED":
      return "is-success";
    case "FAILED":
      return "is-danger";
    case "MANUAL_REVIEW":
    case "QUEUED":
      return "is-warning";
    case "PROCESSING":
      return "is-info";
    default:
      return "is-neutral";
  }
};

const ReturnRefundSettlementPanel = ({
  request,
  settlement = null,
  currentUser = null,
  canManageSettlement = false,
  onSettlementChanged,
}: ReturnRefundSettlementPanelProps) => {
  const [settlementMode, setSettlementMode] =
    useState<ReturnRefundSettlementMode>(
      request.refundPreference === "WALLET"
        ? "WALLET"
        : "ORIGINAL_PAYMENT_MODE",
    );
  const [failureReason, setFailureReason] =
    useState<ReturnRefundFailureReason>("PAYMENT_GATEWAY_FAILURE");
  const [failureRemarks, setFailureRemarks] = useState<string>("");
  const [remarks, setRemarks] = useState<string>("");
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const refundAmount = useMemo(() => {
    return getReturnRefundAmount(request);
  }, [request]);

  const settlementModeDropdownOptions = useMemo(
    () =>
      returnRefundSettlementModeOptions.map((option) => ({
        value: option.value,
        label: option.label,
      })),
    [],
  );

  // Action permission guards based on QC pass and current settlement status.
  const canQueue =
    canManageSettlement && !settlement && request.qualityCheckStatus === "PASSED";

  const canProcess =
    canManageSettlement &&
    settlement &&
    (settlement.settlementStatus === "QUEUED" ||
      settlement.settlementStatus === "FAILED" ||
      settlement.settlementStatus === "MANUAL_REVIEW");

  const canFail =
    canManageSettlement &&
    settlement &&
    (settlement.settlementStatus === "QUEUED" ||
      settlement.settlementStatus === "PROCESSING");

  const handleQueueSettlement = async (): Promise<void> => {
    if (!currentUser) {
      setErrorMessage("Login is required to queue refund settlement.");
      return;
    }

    try {
      setIsUpdating(true);
      setErrorMessage("");

      await returnRefundSettlementService.queueSettlementForReturn({
        request,
        settlementMode,
        queuedByUserId: currentUser.id,
        queuedByName: currentUser.name,
        settlementRemarks: remarks.trim() || null,
      });

      setRemarks("");
      await onSettlementChanged();
    } catch {
      setErrorMessage("Unable to queue refund settlement.");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleProcessSettlement = async (): Promise<void> => {
    if (!currentUser || !settlement) {
      setErrorMessage("Login is required to process settlement.");
      return;
    }

    try {
      setIsUpdating(true);
      setErrorMessage("");

      await returnRefundSettlementService.processSettlement({
        settlement,
        payload: {
          processedByUserId: currentUser.id,
          processedByName: currentUser.name,
          settlementRemarks: remarks.trim() || settlement.settlementRemarks,
        },
      });

      setRemarks("");
      await onSettlementChanged();
    } catch {
      setErrorMessage("Unable to process refund settlement.");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleFailSettlement = async (): Promise<void> => {
    if (!currentUser || !settlement) {
      setErrorMessage("Login is required to fail settlement.");
      return;
    }

    try {
      setIsUpdating(true);
      setErrorMessage("");

      await returnRefundSettlementService.failSettlement({
        settlement,
        payload: {
          processedByUserId: currentUser.id,
          processedByName: currentUser.name,
          failureReason,
          failureRemarks: failureRemarks.trim(),
        },
      });

      setFailureRemarks("");
      await onSettlementChanged();
    } catch {
      setErrorMessage("Unable to mark settlement failed.");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="myn-sup-ret-panel">
      {/* Header with current settlement status pill */}
      <div className="myn-sup-ret-panel-head">
        <div>
          <h5 className="myn-sup-ret-panel-title">
            Refund Settlement Automation
          </h5>
          <p className="myn-sup-ret-panel-sub">
            Queue and process refund through original payment, wallet, or coupon
            compensation.
          </p>
        </div>

        {settlement ? (
          <span
            className={`myn-sup-pill ${getSettlementStatusPillClass(
              settlement.settlementStatus,
            )}`}
          >
            {formatSettlementLabel(settlement.settlementStatus)}
          </span>
        ) : (
          <span className="myn-sup-pill is-neutral">Not Started</span>
        )}
      </div>

      {errorMessage ? (
        <div className="myn-sup-alert is-primary" style={{ marginBottom: 12 }}>
          {errorMessage}
        </div>
      ) : null}

      {!canManageSettlement ? (
        <div className="myn-sup-alert is-info" style={{ marginBottom: 12 }}>
          You can view settlement details, but only Admin or Refund Support users
          can queue and process settlements.
        </div>
      ) : null}

      {/* Core return / refund KPI summary */}
      <div className="myn-sup-settle-meta">
        <div>
          <span>Return ID</span>
          <strong>{request.returnRequestId ?? request.requestId}</strong>
        </div>
        <div>
          <span>Order ID</span>
          <strong>{request.orderId}</strong>
        </div>
        <div>
          <span>Refund Amount</span>
          <strong>{formatCurrency(refundAmount)}</strong>
        </div>
        <div>
          <span>QC Status</span>
          <strong>{request.qualityCheckStatus ?? "-"}</strong>
        </div>
      </div>

      {/* Existing settlement ledger details */}
      {settlement ? (
        <div className="myn-sup-settle-details">
          <div className="myn-sup-settle-details-grid">
            <div>
              <span>Settlement ID</span>
              <strong>{settlement.settlementId}</strong>
            </div>
            <div>
              <span>Mode</span>
              <strong>{formatSettlementLabel(settlement.settlementMode)}</strong>
            </div>
            <div>
              <span>Gateway Reference</span>
              <strong>{settlement.gatewayReferenceId ?? "-"}</strong>
            </div>
            <div>
              <span>Wallet Transaction</span>
              <strong>{settlement.walletTransactionId ?? "-"}</strong>
            </div>
            <div>
              <span>Coupon Code</span>
              <strong>{settlement.couponCode ?? "-"}</strong>
            </div>
            <div>
              <span>Settled At</span>
              <strong>
                {settlement.settledAt &&
                !isNaN(new Date(settlement.settledAt).getTime())
                  ? new Date(settlement.settledAt).toLocaleString("en-IN")
                  : "-"}
              </strong>
            </div>
          </div>

          {settlement.failureRemarks ? (
            <div className="myn-sup-alert is-primary" style={{ marginTop: 12 }}>
              <strong>Failure:</strong>{" "}
              {formatSettlementLabel(settlement.failureReason)} -{" "}
              {settlement.failureRemarks}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Queue settlement form (before a settlement record exists) */}
      {!settlement ? (
        <div className="myn-sup-settle-form">
          <div className="myn-sup-field">
            <label className="myn-sup-field-label">Settlement Mode</label>
            <ResponsiveDropdown
              options={settlementModeDropdownOptions}
              value={settlementMode}
              disabled={isUpdating || !canQueue}
              onChange={(val) =>
                setSettlementMode(val as ReturnRefundSettlementMode)
              }
            />
            <p className="myn-sup-settle-desc">
              {
                returnRefundSettlementModeOptions.find(
                  (option) => option.value === settlementMode,
                )?.description
              }
            </p>
          </div>

          <div className="myn-sup-field">
            <label className="myn-sup-field-label">Settlement Remarks</label>
            <textarea
              className="myn-sup-textarea"
              rows={3}
              value={remarks}
              disabled={isUpdating || !canQueue}
              placeholder="Add settlement instruction or refund note..."
              onChange={(event) => setRemarks(event.target.value)}
            />
          </div>

          <button
            type="button"
            className="myn-sup-btn is-primary"
            style={{ alignSelf: "flex-start" }}
            disabled={isUpdating || !canQueue}
            onClick={() => void handleQueueSettlement()}
          >
            {isUpdating ? (
              <>
                <span className="myn-sup-spinner on-dark" />
                Queueing...
              </>
            ) : (
              "Queue Refund Settlement"
            )}
          </button>
        </div>
      ) : null}

      {/* Process or fail controls (when a settlement record exists) */}
      {settlement ? (
        <div>
          <button
            type="button"
            className="myn-sup-btn is-success"
            disabled={isUpdating || !canProcess}
            onClick={() => void handleProcessSettlement()}
          >
            {isUpdating ? (
              <>
                <span className="myn-sup-spinner on-dark" />
                Processing...
              </>
            ) : (
              "Process Settlement"
            )}
          </button>

          <div className="myn-sup-settle-failure-box">
            <div className="myn-sup-field">
              <label className="myn-sup-field-label">Failure Reason</label>
              <ResponsiveDropdown
                options={failureReasonOptions}
                value={failureReason}
                disabled={isUpdating || !canFail}
                onChange={(val) =>
                  setFailureReason(val as ReturnRefundFailureReason)
                }
              />
            </div>

            <textarea
              className="myn-sup-textarea"
              rows={2}
              value={failureRemarks}
              disabled={isUpdating || !canFail}
              placeholder="Add failure remarks before marking failed..."
              onChange={(event) => setFailureRemarks(event.target.value)}
            />

            <button
              type="button"
              className="myn-sup-btn is-danger-outline"
              style={{ alignSelf: "flex-start" }}
              disabled={
                isUpdating || !canFail || failureRemarks.trim().length === 0
              }
              onClick={() => void handleFailSettlement()}
            >
              Mark Settlement Failed
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default ReturnRefundSettlementPanel;