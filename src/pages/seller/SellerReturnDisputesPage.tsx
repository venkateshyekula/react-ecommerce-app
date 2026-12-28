import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import { useAuth } from "../../context/useAuth";
import { useToast } from "../../context/useToast";
import { sellerReturnDisputeService } from "../../services/sellerReturnDisputeService";
import type {
  SellerReturnDispute,
  SellerReturnDisputeEvidence,
} from "../../types/sellerReturnDispute";
import { formatReturnLabel } from "../../utils/sellerReturnWorkflowUtils";
import "../../styles/sellerPortal.css";

const MIN_EVIDENCE_REMARKS_LENGTH = 10;
const MAX_EVIDENCE_FILES = 3;
const MAX_EVIDENCE_FILE_SIZE_BYTES = 3 * 1024 * 1024;

const ALLOWED_EVIDENCE_FILE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "application/pdf",
  "text/plain",
];

const getDisputePillClass = (status?: string | null): string => {
  const normalizedStatus = status?.trim().toUpperCase() ?? "";

  if (["APPROVED", "RESOLVED", "ACCEPTED"].includes(normalizedStatus)) {
    return "is-success";
  }

  if (["REJECTED", "DECLINED", "CANCELLED"].includes(normalizedStatus)) {
    return "is-danger";
  }

  if (normalizedStatus === "NEEDS_MORE_EVIDENCE") {
    return "is-info";
  }

  if (
    ["IN_REVIEW", "UNDER_REVIEW", "PENDING_REVIEW", "PENDING", "OPEN"].includes(
      normalizedStatus
    )
  ) {
    return "is-warning";
  }

  return "";
};

const generateEvidenceId = (): string => {
  return `seller-evidence-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
};

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const isImageEvidence = (evidence: SellerReturnDisputeEvidence): boolean => {
  const fileType = evidence.fileType?.toLowerCase() ?? "";
  const fileUrl = evidence.fileUrl?.toLowerCase() ?? "";

  return (
    fileType.startsWith("image/") ||
    fileType === "image" ||
    fileUrl.startsWith("data:image/") ||
    fileUrl.endsWith(".png") ||
    fileUrl.endsWith(".jpg") ||
    fileUrl.endsWith(".jpeg") ||
    fileUrl.endsWith(".webp")
  );
};

const convertFileToEvidence = (
  file: File
): Promise<SellerReturnDisputeEvidence> => {
  return new Promise((resolve, reject) => {
    if (!ALLOWED_EVIDENCE_FILE_TYPES.includes(file.type)) {
      reject(
        new Error(
          "Unsupported file type. Please upload image, PDF, or text evidence."
        )
      );
      return;
    }

    if (file.size > MAX_EVIDENCE_FILE_SIZE_BYTES) {
      reject(new Error("Evidence file should not exceed 3 MB."));
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      resolve({
        id: generateEvidenceId(),
        fileName: file.name,
        fileUrl: String(reader.result),
        fileType: file.type || "FILE",
        uploadedAt: new Date().toISOString(),
      });
    };

    reader.onerror = () => {
      reject(new Error("Unable to read selected evidence file."));
    };

    reader.readAsDataURL(file);
  });
};

const SellerReturnDisputesPage = () => {
  const { currentUser } = useAuth();
  const { showToast } = useToast();

  const sellerId =
    (currentUser as { sellerId?: string } | null)?.sellerId ??
    currentUser?.id ??
    "";

  const [disputes, setDisputes] = useState<SellerReturnDispute[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSavingEvidence, setIsSavingEvidence] = useState<boolean>(false);
  const [deletingEvidenceId, setDeletingEvidenceId] = useState<string>("");

  const [selectedDispute, setSelectedDispute] =
    useState<SellerReturnDispute | null>(null);
  const [sellerRemarks, setSellerRemarks] = useState<string>("");
  const [evidenceUrl, setEvidenceUrl] = useState<string>("");
  const [evidenceFileName, setEvidenceFileName] = useState<string>("");
  const [pendingEvidence, setPendingEvidence] = useState<
    SellerReturnDisputeEvidence[]
  >([]);

  const loadDisputes = useCallback(async (): Promise<void> => {
    if (!sellerId) {
      setDisputes([]);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);

      const data =
        await sellerReturnDisputeService.getDisputesBySellerId(sellerId);

      setDisputes(data ?? []);
    } catch {
      showToast(
        "Disputes load failed",
        "Unable to load seller return disputes.",
        "danger"
      );
    } finally {
      setIsLoading(false);
    }
  }, [sellerId, showToast]);

  useEffect(() => {
    void loadDisputes();
  }, [loadDisputes]);

  const selectedDisputeExistingEvidence = useMemo(() => {
    return selectedDispute?.sellerEvidence ?? [];
  }, [selectedDispute]);

  const handleOpenEvidenceModal = (dispute: SellerReturnDispute): void => {
    setSelectedDispute(dispute);
    setSellerRemarks("");
    setEvidenceUrl("");
    setEvidenceFileName("");
    setPendingEvidence([]);
  };

  const handleCloseEvidenceModal = (): void => {
    if (isSavingEvidence) {
      return;
    }

    setSelectedDispute(null);
    setSellerRemarks("");
    setEvidenceUrl("");
    setEvidenceFileName("");
    setPendingEvidence([]);
  };

  const handleEvidenceFileChange = async (
    event: ChangeEvent<HTMLInputElement>
  ): Promise<void> => {
    const selectedFiles = Array.from(event.target.files ?? []);

    if (selectedFiles.length === 0) {
      return;
    }

    if (pendingEvidence.length + selectedFiles.length > MAX_EVIDENCE_FILES) {
      showToast(
        "Evidence limit reached",
        `You can upload up to ${MAX_EVIDENCE_FILES} evidence files at a time.`,
        "warning"
      );
      event.target.value = "";
      return;
    }

    try {
      const convertedEvidence = await Promise.all(
        selectedFiles.map((file) => convertFileToEvidence(file))
      );

      setPendingEvidence((previousEvidence) => [
        ...previousEvidence,
        ...convertedEvidence,
      ]);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to attach selected evidence file.";

      showToast("Evidence upload failed", message, "danger");
    } finally {
      event.target.value = "";
    }
  };

  const handleRemovePendingEvidence = (evidenceId: string): void => {
    setPendingEvidence((previousEvidence) =>
      previousEvidence.filter((evidence) => evidence.id !== evidenceId)
    );
  };

  const handleDeleteExistingEvidence = async ({
    dispute,
    evidenceId,
  }: {
    dispute: SellerReturnDispute;
    evidenceId: string;
  }): Promise<void> => {
    try {
      setDeletingEvidenceId(evidenceId);

      const updatedEvidence = (dispute.sellerEvidence ?? []).filter(
        (evidence) => evidence.id !== evidenceId
      );

      const updatedDispute = await sellerReturnDisputeService.updateDispute(
        dispute.id,
        {
          sellerEvidence: updatedEvidence,
        }
      );

      setDisputes((previousDisputes) =>
        previousDisputes.map((currentDispute) =>
          currentDispute.id === updatedDispute.id
            ? updatedDispute
            : currentDispute
        )
      );

      setSelectedDispute((currentSelectedDispute) =>
        currentSelectedDispute?.id === updatedDispute.id
          ? updatedDispute
          : currentSelectedDispute
      );

      showToast(
        "Evidence deleted",
        "Seller evidence has been removed from the dispute.",
        "success"
      );
    } catch {
      showToast(
        "Evidence delete failed",
        "Unable to delete seller evidence.",
        "danger"
      );
    } finally {
      setDeletingEvidenceId("");
    }
  };

  const handleSubmitAdditionalEvidence = async (
    event: FormEvent<HTMLFormElement>
  ): Promise<void> => {
    event.preventDefault();

    if (!selectedDispute) {
      return;
    }

    const normalizedRemarks = sellerRemarks.trim();
    const normalizedEvidenceUrl = evidenceUrl.trim();
    const normalizedFileName = evidenceFileName.trim();

    if (
      normalizedRemarks.length < MIN_EVIDENCE_REMARKS_LENGTH &&
      normalizedEvidenceUrl.length === 0 &&
      pendingEvidence.length === 0
    ) {
      showToast(
        "Evidence details required",
        "Please add remarks of at least 10 characters, provide an evidence URL, or upload an evidence file.",
        "warning"
      );
      return;
    }

    const urlEvidence: SellerReturnDisputeEvidence[] = normalizedEvidenceUrl
      ? [
          {
            id: generateEvidenceId(),
            fileName:
              normalizedFileName ||
              `seller-evidence-${selectedDispute.disputeId}`,
            fileUrl: normalizedEvidenceUrl,
            fileType: "URL",
            uploadedAt: new Date().toISOString(),
          },
        ]
      : [];

    const nextEvidence = [...urlEvidence, ...pendingEvidence];

    try {
      setIsSavingEvidence(true);

      const updatedDispute =
        await sellerReturnDisputeService.submitAdditionalEvidence({
          dispute: selectedDispute,
          sellerAdditionalRemarks: normalizedRemarks,
          sellerEvidence: nextEvidence,
        });

      setDisputes((previousDisputes) =>
        previousDisputes.map((dispute) =>
          dispute.id === updatedDispute.id ? updatedDispute : dispute
        )
      );

      showToast(
        "Evidence submitted",
        `Additional evidence submitted for ${updatedDispute.disputeId}.`,
        "success"
      );

      handleCloseEvidenceModal();
    } catch {
      showToast(
        "Evidence submission failed",
        "Unable to submit additional seller evidence.",
        "danger"
      );
    } finally {
      setIsSavingEvidence(false);
    }
  };

  const renderEvidenceList = ({
    dispute,
    evidenceList,
    allowDelete,
  }: {
    dispute: SellerReturnDispute;
    evidenceList: SellerReturnDisputeEvidence[];
    allowDelete: boolean;
  }) => {
    if (evidenceList.length === 0) {
      return null;
    }

    return (
      <div className="myn-evidence-box">
        <h6 className="myn-evidence-heading">Seller Evidence</h6>

        <div className="myn-evidence-list">
          {evidenceList.map((evidence) => (
            <div className="myn-evidence-item" key={evidence.id}>
              <div className="myn-evidence-row">
                <div>
                  <div className="myn-evidence-name">{evidence.fileName}</div>
                  <div className="myn-evidence-meta">
                    {evidence.fileType ?? "Evidence"} ·{" "}
                    {new Date(evidence.uploadedAt).toLocaleString("en-IN")}
                  </div>
                </div>

                <div className="myn-evidence-actions">
                  {evidence.fileUrl ? (
                    <a
                      href={evidence.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="myn-evidence-link"
                    >
                      View <i className="bi bi-box-arrow-up-right" />
                    </a>
                  ) : null}

                  {allowDelete ? (
                    <button
                      type="button"
                      className="myn-seller-btn-danger-outline"
                      disabled={deletingEvidenceId === evidence.id}
                      onClick={() =>
                        void handleDeleteExistingEvidence({
                          dispute,
                          evidenceId: evidence.id,
                        })
                      }
                    >
                      {deletingEvidenceId === evidence.id ? (
                        "Deleting..."
                      ) : (
                        <>
                          <i className="bi bi-trash" aria-hidden="true" />
                          Delete
                        </>
                      )}
                    </button>
                  ) : null}
                </div>
              </div>

              {evidence.fileUrl && isImageEvidence(evidence) ? (
                <img
                  src={evidence.fileUrl}
                  alt={evidence.fileName}
                  className="myn-evidence-img"
                />
              ) : null}
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (isLoading) {
    return <Loader message="Loading seller disputes..." />;
  }

  return (
    <div className="myn-seller-wrap">
      <header className="myn-seller-header">
        <div>
          <h1 className="myn-seller-title">Seller Return Disputes</h1>
          <p className="myn-seller-subtitle">
            Track dispute review status, admin decisions, and evidence requests.
          </p>
        </div>

        <button
          type="button"
          className="myn-seller-btn-outline"
          onClick={() => void loadDisputes()}
          disabled={isLoading}
        >
          <i className="bi bi-arrow-clockwise" aria-hidden="true" />
          Refresh
        </button>
      </header>

      {disputes.length === 0 ? (
        <div className="myn-seller-panel">
          <EmptyState
            title="No return disputes"
            message="You have not raised any seller return disputes yet."
            iconClassName="bi bi-shield-exclamation"
          />
        </div>
      ) : (
        <div className="myn-dispute-grid">
          {disputes.map((dispute) => (
            <article className="myn-dispute-card" key={dispute.id}>
              <div className="myn-dispute-top">
                <div>
                  <span className="myn-dispute-id">{dispute.disputeId}</span>
                  <h2 className="myn-dispute-product">{dispute.productName}</h2>
                  <p className="myn-seller-cell-meta">
                    Return {dispute.returnRequestId} · Order {dispute.orderId}
                  </p>
                </div>

                <span
                  className={`myn-seller-pill ${getDisputePillClass(
                    dispute.status
                  )}`}
                >
                  {formatReturnLabel(dispute.status)}
                </span>
              </div>

              <p className="myn-dispute-reason">
                <strong>Reason:</strong>{" "}
                {formatReturnLabel(dispute.disputeReason)}
              </p>

              <p className="myn-dispute-desc">{dispute.disputeDescription}</p>

              {dispute.adminRemarks ? (
                <div className="myn-dispute-note is-info">
                  <strong>Admin Remarks:</strong> {dispute.adminRemarks}
                </div>
              ) : (
                <div className="myn-dispute-note">Awaiting admin review.</div>
              )}

              {dispute.sellerAdditionalRemarks ? (
                <div className="myn-dispute-note is-success">
                  <strong>Latest Seller Response:</strong>{" "}
                  {dispute.sellerAdditionalRemarks}
                </div>
              ) : null}

              {renderEvidenceList({
                dispute,
                evidenceList: dispute.sellerEvidence ?? [],
                allowDelete: dispute.status === "NEEDS_MORE_EVIDENCE",
              })}

              {dispute.status === "NEEDS_MORE_EVIDENCE" ? (
                <div className="myn-dispute-footer">
                  <button
                    type="button"
                    className="myn-seller-btn-primary myn-seller-btn-sm"
                    onClick={() => handleOpenEvidenceModal(dispute)}
                  >
                    <i className="bi bi-upload" aria-hidden="true" />
                    Provide More Evidence
                  </button>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      )}

      {selectedDispute ? (
        <>
          <div
            className="myn-seller-modal-backdrop"
            onClick={handleCloseEvidenceModal}
          />

          <div
            className="myn-seller-modal-shell"
            role="dialog"
            aria-modal="true"
            aria-labelledby="evidence-modal-title"
          >
            <div className="myn-seller-modal">
              <form onSubmit={(event) => void handleSubmitAdditionalEvidence(event)}>
                <div className="myn-seller-modal-header">
                  <div>
                    <h2
                      id="evidence-modal-title"
                      className="myn-seller-modal-title"
                    >
                      Provide More Evidence
                    </h2>
                    <p className="myn-seller-cell-meta">
                      {selectedDispute.disputeId} ·{" "}
                      {selectedDispute.productName}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="myn-seller-modal-close"
                    onClick={handleCloseEvidenceModal}
                    disabled={isSavingEvidence}
                    aria-label="Close"
                  >
                    <i className="bi bi-x-lg" aria-hidden="true" />
                  </button>
                </div>

                <div className="myn-seller-modal-body">
                  {selectedDispute.adminRemarks ? (
                    <div className="myn-dispute-note is-info">
                      <strong>Admin requested:</strong>{" "}
                      {selectedDispute.adminRemarks}
                    </div>
                  ) : null}

                  {selectedDisputeExistingEvidence.length > 0
                    ? renderEvidenceList({
                        dispute: selectedDispute,
                        evidenceList: selectedDisputeExistingEvidence,
                        allowDelete: true,
                      })
                    : null}

                  <div>
                    <label className="myn-seller-label" htmlFor="ev-remarks">
                      Additional Remarks
                    </label>
                    <textarea
                      id="ev-remarks"
                      className="myn-seller-textarea"
                      rows={4}
                      value={sellerRemarks}
                      disabled={isSavingEvidence}
                      onChange={(event) => setSellerRemarks(event.target.value)}
                      placeholder="Add serial proof, dispatch evidence, packaging details, or explanation requested by admin..."
                    />
                    <div className="myn-seller-help">
                      Minimum {MIN_EVIDENCE_REMARKS_LENGTH} characters
                      recommended.
                    </div>
                  </div>

                  <div className="myn-seller-modal-grid">
                    <div>
                      <label className="myn-seller-label" htmlFor="ev-filename">
                        Evidence File Name
                      </label>
                      <input
                        id="ev-filename"
                        className="myn-seller-input"
                        value={evidenceFileName}
                        disabled={isSavingEvidence}
                        onChange={(event) =>
                          setEvidenceFileName(event.target.value)
                        }
                        placeholder="Example: Dispatch proof photo"
                      />
                    </div>

                    <div>
                      <label className="myn-seller-label" htmlFor="ev-url">
                        Evidence URL
                      </label>
                      <input
                        id="ev-url"
                        className="myn-seller-input"
                        value={evidenceUrl}
                        disabled={isSavingEvidence}
                        onChange={(event) => setEvidenceUrl(event.target.value)}
                        placeholder="Paste image/document URL"
                      />
                    </div>

                    <div className="myn-seller-modal-full">
                      <label className="myn-seller-label" htmlFor="ev-files">
                        Upload Evidence Files
                      </label>
                      <input
                        id="ev-files"
                        type="file"
                        className="myn-seller-input"
                        multiple
                        disabled={isSavingEvidence}
                        accept="image/png,image/jpeg,image/jpg,image/webp,application/pdf,text/plain"
                        onChange={(event) =>
                          void handleEvidenceFileChange(event)
                        }
                      />
                      <div className="myn-seller-help">
                        Upload up to {MAX_EVIDENCE_FILES} files. Supported: PNG,
                        JPG, WEBP, PDF, TXT. Max{" "}
                        {formatFileSize(MAX_EVIDENCE_FILE_SIZE_BYTES)} each.
                      </div>
                    </div>
                  </div>

                  {pendingEvidence.length > 0 ? (
                    <div className="myn-evidence-box">
                      <h6 className="myn-evidence-heading">Pending Evidence</h6>

                      <div className="myn-evidence-list">
                        {pendingEvidence.map((evidence) => (
                          <div className="myn-evidence-item" key={evidence.id}>
                            <div className="myn-evidence-row">
                              <div>
                                <div className="myn-evidence-name">
                                  {evidence.fileName}
                                </div>
                                <div className="myn-evidence-meta">
                                  {evidence.fileType ?? "Evidence"}
                                </div>
                              </div>

                              <button
                                type="button"
                                className="myn-seller-btn-danger-outline"
                                disabled={isSavingEvidence}
                                onClick={() =>
                                  handleRemovePendingEvidence(evidence.id)
                                }
                              >
                                <i
                                  className="bi bi-x-circle"
                                  aria-hidden="true"
                                />
                                Remove
                              </button>
                            </div>

                            {evidence.fileUrl && isImageEvidence(evidence) ? (
                              <img
                                src={evidence.fileUrl}
                                alt={evidence.fileName}
                                className="myn-evidence-img"
                              />
                            ) : null}
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="myn-seller-modal-footer">
                  <button
                    type="button"
                    className="myn-seller-btn-outline"
                    onClick={handleCloseEvidenceModal}
                    disabled={isSavingEvidence}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="myn-seller-btn-primary"
                    disabled={
                      isSavingEvidence ||
                      (sellerRemarks.trim().length <
                        MIN_EVIDENCE_REMARKS_LENGTH &&
                        evidenceUrl.trim().length === 0 &&
                        pendingEvidence.length === 0)
                    }
                  >
                    {isSavingEvidence ? "Submitting..." : "Submit Evidence"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
};

export default SellerReturnDisputesPage;