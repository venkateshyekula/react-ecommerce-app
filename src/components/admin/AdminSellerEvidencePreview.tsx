import type {
  SellerReturnDispute,
  SellerReturnDisputeEvidence,
} from "../../types/sellerReturnDispute";
import "../../styles/adminPortal.css";

type AdminSellerEvidencePreviewProps = {
  dispute: SellerReturnDispute;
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

const AdminSellerEvidencePreview = ({
  dispute,
}: AdminSellerEvidencePreviewProps) => {
  const evidenceList = dispute.sellerEvidence ?? [];

  if (evidenceList.length === 0 && !dispute.sellerAdditionalRemarks) {
    return (
      <div className="myn-admin-note">
        No seller evidence has been submitted yet.
      </div>
    );
  }

  return (
    <div className="myn-subpanel">
      <h3 className="myn-subpanel-title">Seller Re-review Evidence</h3>

      {dispute.sellerAdditionalRemarks ? (
        <div
          className="myn-admin-note is-success"
          style={{ marginBottom: evidenceList.length > 0 ? 12 : 0 }}
        >
          <strong>Seller Response:</strong> {dispute.sellerAdditionalRemarks}
          {dispute.sellerRespondedAt ? (
            <div className="myn-seller-cell-meta" style={{ marginTop: 4 }}>
              Submitted:{" "}
              {new Date(dispute.sellerRespondedAt).toLocaleString("en-IN")}
            </div>
          ) : null}
        </div>
      ) : null}

      {evidenceList.length > 0 ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {evidenceList.map((evidence) => (
            <div className="myn-evidence-item" key={evidence.id}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  gap: 10,
                  flexWrap: "wrap",
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <p className="myn-seller-cell-title">{evidence.fileName}</p>
                  <p className="myn-seller-cell-meta">
                    {evidence.fileType ?? "Evidence"} &middot;{" "}
                    {new Date(evidence.uploadedAt).toLocaleString("en-IN")}
                  </p>
                </div>

                {evidence.fileUrl ? (
                  <a
                    href={evidence.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="myn-seller-btn-outline"
                    title="View evidence in a new tab"
                    style={{
                      padding: "5px 10px",
                      fontSize: 11,
                      textDecoration: "none",
                    }}
                  >
                    View
                    <i
                      className="bi bi-box-arrow-up-right"
                      aria-hidden="true"
                    />
                  </a>
                ) : null}
              </div>

              {evidence.fileUrl && isImageEvidence(evidence) ? (
                <img
                  src={evidence.fileUrl}
                  alt={evidence.fileName || "Evidence thumbnail"}
                  className="myn-evidence-thumb"
                />
              ) : null}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
};

export default AdminSellerEvidencePreview;