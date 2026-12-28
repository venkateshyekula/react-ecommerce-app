import {
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import type {
  ReturnQcEvidenceFormState,
  ReturnQcEvidenceMatchStatus,
} from "../../types/returnQc";
import {
  fileToDataUrl,
  formatEvidenceMatchStatus,
  getEvidenceMatchStatus,
} from "../../utils/returnQcUtils";

interface ReturnQcEvidenceCapturePanelProps {
  evidenceState: ReturnQcEvidenceFormState;
  disabled?: boolean;
  onEvidenceChange: (updatedEvidence: ReturnQcEvidenceFormState) => void;
}

// Map barcode/serial match status to flat Myntra pill modifier
const getEvidenceMatchPillClass = (
  status?: ReturnQcEvidenceMatchStatus,
): string => {
  switch (status) {
    case "MATCHED":
      return "is-success";
    case "MISMATCHED":
      return "is-danger";
    case "NOT_CHECKED":
    default:
      return "is-neutral";
  }
};

const ReturnQcEvidenceCapturePanel = ({
  evidenceState,
  disabled = false,
  onEvidenceChange,
}: ReturnQcEvidenceCapturePanelProps) => {
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [fileInputKey, setFileInputKey] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Live barcode match comparison
  const barcodeMatchStatus = useMemo(() => {
    return getEvidenceMatchStatus({
      expectedValue: evidenceState.expectedBarcode,
      scannedValue: evidenceState.scannedBarcode,
    });
  }, [evidenceState.expectedBarcode, evidenceState.scannedBarcode]);

  // Live serial / IMEI match comparison
  const serialMatchStatus = useMemo(() => {
    return getEvidenceMatchStatus({
      expectedValue: evidenceState.expectedSerialNumber,
      scannedValue: evidenceState.scannedSerialNumber,
    });
  }, [evidenceState.expectedSerialNumber, evidenceState.scannedSerialNumber]);

  const updateEvidenceField = (
    fieldName: keyof ReturnQcEvidenceFormState,
    value: string | null,
  ): void => {
    onEvidenceChange({
      ...evidenceState,
      [fieldName]: value,
    });
  };

  const resetPhoto = (): void => {
    onEvidenceChange({
      ...evidenceState,
      qcPhotoDataUrl: null,
      qcPhotoFileName: null,
    });

    setFileInputKey((previousKey) => previousKey + 1);
  };

  // Validate and encode a single QC evidence image (max 3 MB)
  const processSelectedFile = async (file?: File): Promise<void> => {
    if (!file) {
      resetPhoto();
      return;
    }

    if (!file.type.startsWith("image/")) {
      resetPhoto();
      setErrorMessage("Please upload only image files for QC evidence.");
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      resetPhoto();
      setErrorMessage("QC evidence image should be less than 3 MB.");
      return;
    }

    try {
      const dataUrl = await fileToDataUrl(file);

      onEvidenceChange({
        ...evidenceState,
        qcPhotoDataUrl: dataUrl,
        qcPhotoFileName: file.name,
      });

      setErrorMessage("");
    } catch {
      resetPhoto();
      setErrorMessage("Unable to read selected QC evidence image.");
    }
  };

  const handleQcPhotoChange = (
    event: ChangeEvent<HTMLInputElement>,
  ): void => {
    void processSelectedFile(event.target.files?.[0]);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    void processSelectedFile(event.dataTransfer.files?.[0]);
  };

  return (
    <div className="myn-sup-ev-panel">
      {/* Header */}
      <div className="myn-sup-ev-head">
        <div>
          <h6 className="myn-sup-ev-title">QC Evidence Capture</h6>
          <p className="myn-sup-ev-sub">
            Capture barcode, serial number, package weight, and inspection photo
            proof.
          </p>
        </div>

        <span className="myn-sup-pill is-neutral">Scan / Verify</span>
      </div>

      {errorMessage ? (
        <div className="myn-sup-proof-notice is-danger" style={{ marginTop: 0, marginBottom: "12px" }}>
          {errorMessage}
        </div>
      ) : null}

      <div className="myn-sup-ev-stack">
        {/* Barcode verification */}
        <div className="myn-sup-field">
          <label className="myn-sup-field-label" htmlFor="expectedBarcode">
            Expected Barcode / SKU
          </label>

          <input
            id="expectedBarcode"
            className="myn-sup-input"
            value={evidenceState.expectedBarcode}
            disabled={disabled}
            placeholder="Expected SKU or barcode from order/product record"
            onChange={(event) =>
              updateEvidenceField("expectedBarcode", event.target.value)
            }
          />
        </div>

        <div className="myn-sup-field">
          <label className="myn-sup-field-label" htmlFor="scannedBarcode">
            Scanned Barcode / SKU
          </label>

          <input
            id="scannedBarcode"
            className="myn-sup-input"
            value={evidenceState.scannedBarcode}
            disabled={disabled}
            placeholder="Scan or enter product/package barcode"
            onChange={(event) =>
              updateEvidenceField("scannedBarcode", event.target.value)
            }
          />
        </div>

        <div className="myn-sup-ev-status-row">
          <span>Barcode Match Status</span>
          <span
            className={`myn-sup-pill ${getEvidenceMatchPillClass(
              barcodeMatchStatus,
            )}`}
          >
            {formatEvidenceMatchStatus(barcodeMatchStatus)}
          </span>
        </div>

        {/* Serial / IMEI verification */}
        <div className="myn-sup-field">
          <label className="myn-sup-field-label" htmlFor="expectedSerialNumber">
            Expected Serial / IMEI
          </label>

          <input
            id="expectedSerialNumber"
            className="myn-sup-input"
            value={evidenceState.expectedSerialNumber}
            disabled={disabled}
            placeholder="Expected serial number / IMEI if available"
            onChange={(event) =>
              updateEvidenceField("expectedSerialNumber", event.target.value)
            }
          />
        </div>

        <div className="myn-sup-field">
          <label className="myn-sup-field-label" htmlFor="scannedSerialNumber">
            Scanned Serial / IMEI
          </label>

          <input
            id="scannedSerialNumber"
            className="myn-sup-input"
            value={evidenceState.scannedSerialNumber}
            disabled={disabled}
            placeholder="Scan or enter returned product serial number"
            onChange={(event) =>
              updateEvidenceField("scannedSerialNumber", event.target.value)
            }
          />
        </div>

        <div className="myn-sup-ev-status-row">
          <span>Serial / IMEI Match Status</span>
          <span
            className={`myn-sup-pill ${getEvidenceMatchPillClass(
              serialMatchStatus,
            )}`}
          >
            {formatEvidenceMatchStatus(serialMatchStatus)}
          </span>
        </div>

        {/* Weight verification grid */}
        <div className="myn-sup-ev-weight-grid">
          <div className="myn-sup-field">
            <label
              className="myn-sup-field-label"
              htmlFor="expectedPackageWeightKg"
            >
              Expected Weight KG
            </label>

            <input
              id="expectedPackageWeightKg"
              className="myn-sup-input"
              type="number"
              min="0"
              step="0.01"
              value={evidenceState.expectedPackageWeightKg}
              disabled={disabled}
              placeholder="Example: 1.25"
              onChange={(event) =>
                updateEvidenceField(
                  "expectedPackageWeightKg",
                  event.target.value,
                )
              }
            />
          </div>

          <div className="myn-sup-field">
            <label className="myn-sup-field-label" htmlFor="packageWeightKg">
              Received Weight KG
            </label>

            <input
              id="packageWeightKg"
              className="myn-sup-input"
              type="number"
              min="0"
              step="0.01"
              value={evidenceState.packageWeightKg}
              disabled={disabled}
              placeholder="Example: 1.10"
              onChange={(event) =>
                updateEvidenceField("packageWeightKg", event.target.value)
              }
            />
          </div>
        </div>

        <div className="myn-sup-field">
          <label
            className="myn-sup-field-label"
            htmlFor="packageWeightVarianceNote"
          >
            Weight Variance Note
          </label>

          <input
            id="packageWeightVarianceNote"
            className="myn-sup-input"
            value={evidenceState.packageWeightVarianceNote}
            disabled={disabled}
            placeholder="Example: Weight lower than expected, possible missing accessory"
            onChange={(event) =>
              updateEvidenceField(
                "packageWeightVarianceNote",
                event.target.value,
              )
            }
          />
        </div>

        {/* Drag-and-drop single image uploader matching SupportTicketsPage / ReturnPackageTrackingPanel */}
        <div className="myn-sup-field">
          <div className="myn-sup-attach-header">
            <label className="myn-sup-field-label" htmlFor="qcPhotoInput">
              QC Evidence Photo
            </label>
            <span className="myn-sup-field-hint">
              Max 1 image · PNG, JPG, WEBP · Up to 3 MB
            </span>
          </div>

          <div
            className={`myn-sup-dropzone ${isDragging ? "is-dragging" : ""} ${
              disabled ? "is-disabled" : ""
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => {
              if (!disabled) fileInputRef.current?.click();
            }}
            role="button"
            tabIndex={disabled ? -1 : 0}
            aria-disabled={disabled}
            onKeyDown={(event) => {
              if (!disabled && (event.key === "Enter" || event.key === " ")) {
                event.preventDefault();
                fileInputRef.current?.click();
              }
            }}
          >
            <input
              ref={fileInputRef}
              id="qcPhotoInput"
              key={fileInputKey}
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/webp"
              disabled={disabled}
              className="myn-sup-dropzone-input"
              onChange={handleQcPhotoChange}
            />

            <i className="bi bi-cloud-arrow-up myn-sup-dropzone-icon" />
            <p className="myn-sup-dropzone-text">
              Drag &amp; drop files here or{" "}
              <span className="myn-sup-dropzone-browse">Browse</span>
            </p>
          </div>
        </div>

        {evidenceState.qcPhotoDataUrl ? (
          <div className="myn-sup-ev-photo-preview">
            <img
              src={evidenceState.qcPhotoDataUrl}
              alt="QC Evidence"
              className="myn-sup-ev-photo-thumb"
            />

            <div className="myn-sup-ev-photo-meta">
              <strong>QC Evidence Photo</strong>
              <span>{evidenceState.qcPhotoFileName}</span>
            </div>

            {!disabled ? (
              <button
                type="button"
                className="myn-sup-btn is-sm is-danger-outline"
                onClick={resetPhoto}
              >
                Remove
              </button>
            ) : null}
          </div>
        ) : null}

        {/* Free-text evidence remarks */}
        <div className="myn-sup-field">
          <label className="myn-sup-field-label" htmlFor="evidenceNotes">
            Evidence Notes
          </label>

          <textarea
            id="evidenceNotes"
            className="myn-sup-textarea"
            rows={3}
            value={evidenceState.evidenceNotes}
            disabled={disabled}
            placeholder="Add barcode scan remarks, serial mismatch reason, missing accessory proof, damage observation..."
            onChange={(event) =>
              updateEvidenceField("evidenceNotes", event.target.value)
            }
          />
        </div>
      </div>
    </div>
  );
};

export default ReturnQcEvidenceCapturePanel;