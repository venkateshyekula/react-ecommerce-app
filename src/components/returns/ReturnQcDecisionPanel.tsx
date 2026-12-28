import { useEffect, useMemo, useState } from "react";
import ResponsiveDropdown from "../common/ResponsiveDropdown";
import type { ReturnRequest } from "../../types/returnRequest";
import type {
  ReturnItemConditionGrade,
  ReturnQcChecklistResult,
  ReturnQcEvidenceFormState,
  ReturnQcInspection,
} from "../../types/returnQc";
import {
  areRequiredChecksPassed,
  buildInitialQcEvidenceState,
  formatReturnQcLabel,
  getDefaultChecklistByCategory,
  getEvidenceMatchStatus,
  isConditionRefundEligible,
  returnConditionGradeOptions,
} from "../../utils/returnQcUtils";
import ReturnQcChecklist from "./ReturnQcChecklist";
import ReturnQcEvidenceCapturePanel from "./ReturnQcEvidenceCapturePanel";
import "../support/SupportLayout.css";

type ReturnRequestItem = ReturnRequest["items"][number];

export interface QcDecisionPayload {
  conditionGrade: ReturnItemConditionGrade;
  checklistResults: ReturnQcChecklistResult[];
  qcRemarks?: string;
  evidence: ReturnQcEvidenceFormState;
}

interface ReturnQcDecisionPanelProps {
  request: ReturnRequest;
  item: ReturnRequestItem;
  inspection?: ReturnQcInspection | null;
  isUpdating?: boolean;
  canPerformQc?: boolean;
  onSaveDraft: (payload: QcDecisionPayload) => Promise<void>;
  onQcPassed: (payload: QcDecisionPayload) => Promise<void>;
  onQcFailed: (
    payload: QcDecisionPayload & {
      qcRemarks: string;
    },
  ) => Promise<void>;
}

const ReturnQcDecisionPanel = ({
  item,
  inspection = null,
  isUpdating = false,
  canPerformQc = false,
  onSaveDraft,
  onQcPassed,
  onQcFailed,
}: ReturnQcDecisionPanelProps) => {
  const [conditionGrade, setConditionGrade] =
    useState<ReturnItemConditionGrade>(
      inspection?.conditionGrade ?? "SELLABLE",
    );

  const [checklistResults, setChecklistResults] = useState<
    ReturnQcChecklistResult[]
  >(
    inspection?.checklistResults ??
      getDefaultChecklistByCategory(item.category),
  );

  const [qcRemarks, setQcRemarks] = useState<string>(
    inspection?.qcRemarks ?? "",
  );

  const [evidenceState, setEvidenceState] =
    useState<ReturnQcEvidenceFormState>(
      buildInitialQcEvidenceState(inspection),
    );

  // Sync form state whenever the active item or its saved inspection changes.
  useEffect(() => {
    setConditionGrade(inspection?.conditionGrade ?? "SELLABLE");
    setChecklistResults(
      inspection?.checklistResults ??
        getDefaultChecklistByCategory(item.category),
    );
    setQcRemarks(inspection?.qcRemarks ?? "");
    setEvidenceState(buildInitialQcEvidenceState(inspection));
  }, [inspection, item.category, item.productId]);

  const conditionGradeDropdownOptions = useMemo(
    () =>
      returnConditionGradeOptions.map(
        (option: {
          value: ReturnItemConditionGrade;
          label: string;
          refundEligible: boolean;
        }) => ({
          value: option.value,
          label: `${option.label}${
            option.refundEligible ? " - Refund Eligible" : " - Review Needed"
          }`,
        }),
      ),
    [],
  );

  const requiredChecksPassed = useMemo(() => {
    return areRequiredChecksPassed(checklistResults);
  }, [checklistResults]);

  const conditionRefundEligible = useMemo(() => {
    return isConditionRefundEligible(conditionGrade);
  }, [conditionGrade]);

  const barcodeMatchStatus = useMemo(() => {
    return getEvidenceMatchStatus({
      expectedValue: evidenceState.expectedBarcode,
      scannedValue: evidenceState.scannedBarcode,
    });
  }, [evidenceState.expectedBarcode, evidenceState.scannedBarcode]);

  const serialMatchStatus = useMemo(() => {
    return getEvidenceMatchStatus({
      expectedValue: evidenceState.expectedSerialNumber,
      scannedValue: evidenceState.scannedSerialNumber,
    });
  }, [evidenceState.expectedSerialNumber, evidenceState.scannedSerialNumber]);

  const hasEvidenceMismatch =
    barcodeMatchStatus === "MISMATCHED" ||
    serialMatchStatus === "MISMATCHED";

  const canPassQc =
    requiredChecksPassed && conditionRefundEligible && !hasEvidenceMismatch;

  const isRemarksEmpty = qcRemarks.trim().length === 0;

  const buildPayload = (): QcDecisionPayload => {
    return {
      conditionGrade,
      checklistResults,
      qcRemarks: qcRemarks.trim() || undefined,
      evidence: evidenceState,
    };
  };

  return (
    <div className="myn-sup-ret-panel">
      {/* Header with item category pill */}
      <div className="myn-sup-ret-panel-head">
        <div>
          <h5 className="myn-sup-ret-panel-title">QC Decision Panel</h5>
          <p className="myn-sup-ret-panel-sub">
            Grade returned item condition, verify barcode or serial number,
            capture evidence, and submit QC decision.
          </p>
        </div>

        <span className="myn-sup-pill is-neutral">
          {item.category ?? "General"}
        </span>
      </div>

      {!canPerformQc ? (
        <div className="myn-sup-alert is-info" style={{ marginBottom: 12 }}>
          You can view warehouse QC details, but only Warehouse Agents or Admins
          can submit QC decisions.
        </div>
      ) : null}

      {/* Selected item summary */}
      <div className="myn-sup-qc-dec-selected">
        <div>
          <strong>Selected Item:</strong> {item.name}
        </div>
        <div>
          <strong>Quantity:</strong> {item.quantity}
          {item.selectedSize ? (
            <>
              {" "}
              · <strong>Size:</strong> {item.selectedSize}
            </>
          ) : null}
        </div>
      </div>

      {/* Item condition grade dropdown */}
      <div className="myn-sup-field myn-sup-qc-dec-block">
        <label className="myn-sup-field-label" htmlFor="qc-condition-grade">
          Item Condition Grade
        </label>
        <ResponsiveDropdown
          options={conditionGradeDropdownOptions}
          value={conditionGrade}
          disabled={isUpdating || !canPerformQc}
          onChange={(val) =>
            setConditionGrade(val as ReturnItemConditionGrade)
          }
        />
      </div>

      {/* Inspection checklist */}
      <div className="myn-sup-qc-dec-block">
        <div className="myn-sup-qc-dec-label-row">
          <label className="myn-sup-field-label">QC Checklist</label>
          <span className="myn-sup-qc-dec-hint">* Required checks</span>
        </div>

        <ReturnQcChecklist
          checklistResults={checklistResults}
          disabled={isUpdating || !canPerformQc}
          onChecklistChange={setChecklistResults}
        />
      </div>

      {/* Barcode / serial / photo evidence capture */}
      <div className="myn-sup-qc-dec-block">
        <ReturnQcEvidenceCapturePanel
          evidenceState={evidenceState}
          disabled={isUpdating || !canPerformQc}
          onEvidenceChange={setEvidenceState}
        />
      </div>

      {/* Remarks textarea */}
      <div className="myn-sup-qc-dec-block">
        <div className="myn-sup-qc-dec-label-row">
          <label className="myn-sup-field-label" htmlFor="qc-remarks">
            QC Remarks
          </label>
          <span className="myn-sup-qc-dec-hint is-danger">
            {canPerformQc && isRemarksEmpty ? "Required for QC Failure" : ""}
          </span>
        </div>

        <textarea
          id="qc-remarks"
          className="myn-sup-textarea"
          rows={4}
          value={qcRemarks}
          disabled={isUpdating || !canPerformQc}
          placeholder="Add warehouse inspection notes, missing parts, damage evidence, serial mismatch details, or refund eligibility remarks..."
          onChange={(event) => setQcRemarks(event.target.value)}
        />
      </div>

      {/* Blocking warning banner when QC pass criteria aren't met */}
      {canPerformQc && !canPassQc ? (
        <div className="myn-sup-alert is-warning" style={{ marginBottom: 14 }}>
          <strong>QC Pass blocked:</strong>{" "}
          {!requiredChecksPassed
            ? "All required checklist items must be passed."
            : null}
          {!conditionRefundEligible
            ? ` ${formatReturnQcLabel(
                conditionGrade,
              )} is not refund eligible. Use QC Failed or save draft.`
            : null}
          {hasEvidenceMismatch
            ? " Barcode or serial verification has mismatch. Resolve mismatch or use QC Failed."
            : null}
        </div>
      ) : null}

      {/* Decision actions */}
      <div className="myn-sup-qc-dec-actions">
        <button
          type="button"
          className="myn-sup-btn is-sm is-outline"
          disabled={isUpdating || !canPerformQc}
          onClick={() => void onSaveDraft(buildPayload())}
        >
          {isUpdating ? "Saving..." : "Save QC Draft"}
        </button>

        <button
          type="button"
          className="myn-sup-btn is-sm is-success"
          disabled={isUpdating || !canPassQc || !canPerformQc}
          onClick={() =>
            void onQcPassed({
              ...buildPayload(),
              qcRemarks:
                qcRemarks.trim() || "QC passed. Item is eligible for refund.",
            })
          }
        >
          {isUpdating ? "Processing..." : "QC Passed + Create Refund"}
        </button>

        <button
          type="button"
          className="myn-sup-btn is-sm is-danger-outline"
          disabled={isUpdating || isRemarksEmpty || !canPerformQc}
          title={
            isRemarksEmpty
              ? "Please provide QC remarks to fail inspection"
              : ""
          }
          onClick={() =>
            void onQcFailed({
              ...buildPayload(),
              qcRemarks: qcRemarks.trim(),
            })
          }
        >
          {isUpdating ? "Processing..." : "QC Failed"}
        </button>
      </div>
    </div>
  );
};

export default ReturnQcDecisionPanel;