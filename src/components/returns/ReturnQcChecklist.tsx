import type { ReturnQcChecklistResult } from "../../types/returnQc";

interface ReturnQcChecklistProps {
  checklistResults: ReturnQcChecklistResult[];
  disabled?: boolean;
  onChecklistChange: (updatedChecklist: ReturnQcChecklistResult[]) => void;
}

const ReturnQcChecklist = ({
  checklistResults,
  disabled = false,
  onChecklistChange,
}: ReturnQcChecklistProps) => {
  // Toggle individual QC check pass state when panel is editable
  const handleToggle = (checkId: string): void => {
    if (disabled) return;

    const updatedChecklist = checklistResults.map((check) =>
      check.checkId === checkId
        ? {
            ...check,
            passed: !check.passed,
          }
        : check,
    );

    onChecklistChange(updatedChecklist);
  };

  if (checklistResults.length === 0) {
    return (
      <div className="myn-sup-ev-empty">
        No QC checklist configured for this item.
      </div>
    );
  }

  return (
    <div className="myn-sup-qc-checklist">
      {checklistResults.map((check) => {
        const inputId = `qc-check-${check.checkId}`;

        return (
          <div
            key={check.checkId}
            className={`myn-sup-qc-check-item ${
              check.passed ? "is-passed" : ""
            } ${disabled ? "is-disabled" : ""}`}
          >
            <input
              id={inputId}
              className="myn-sup-qc-checkbox"
              type="checkbox"
              checked={check.passed}
              disabled={disabled}
              aria-required={check.required}
              onChange={() => handleToggle(check.checkId)}
            />

            <label htmlFor={inputId} className="myn-sup-qc-check-label">
              <span>{check.label}</span>
              {check.required ? (
                <span className="myn-sup-qc-req" aria-hidden="true">
                  *
                </span>
              ) : (
                <span className="myn-sup-qc-opt">(Optional)</span>
              )}
            </label>
          </div>
        );
      })}
    </div>
  );
};

export default ReturnQcChecklist;