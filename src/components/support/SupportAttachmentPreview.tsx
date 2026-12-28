import type { SupportTicketAttachment } from "../../types/customerSupport";
import { formatAttachmentSize } from "../../utils/supportAttachmentUtils";
import "./SupportLayout.css";

interface SupportAttachmentPreviewProps {
  attachments: SupportTicketAttachment[];
  onRemove?: (attachmentId: string) => void;
}

// Maps each attachment category to its corresponding Bootstrap icon class.
const getAttachmentIcon = (attachment: SupportTicketAttachment): string => {
  switch (attachment.attachmentType) {
    case "IMAGE":
      return "bi bi-image";
    case "PDF":
      return "bi bi-file-earmark-pdf";
    case "DOCUMENT":
      return "bi bi-file-earmark-text";
    case "OTHER":
    default:
      return "bi bi-paperclip";
  }
};

const SupportAttachmentPreview = ({
  attachments,
  onRemove
}: SupportAttachmentPreviewProps) => {
  // Skip rendering entirely when a message or ticket has no attached files.
  if (attachments.length === 0) {
    return null;
  }

  return (
    <div className="myn-sup-att-list">
      {attachments.map((attachment) => (
        <div className="myn-sup-att-card" key={attachment.id}>
          <div className="myn-sup-att-icon">
            <i className={getAttachmentIcon(attachment)} />
          </div>

          <div className="myn-sup-att-content">
            <strong>{attachment.fileName}</strong>
            <span>{formatAttachmentSize(attachment.fileSize)}</span>
          </div>

          {/* Conditional actions: Preview for inline image data URLs, Open for other valid links, and optional Remove */}
          <div className="myn-sup-att-actions">
            {attachment.attachmentType === "IMAGE" && attachment.dataUrl ? (
              <a
                href={attachment.dataUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="myn-sup-btn is-sm is-outline"
              >
                Preview
              </a>
            ) : attachment.dataUrl || attachment.url ? (
              <a
                href={attachment.dataUrl || attachment.url}
                target="_blank"
                rel="noopener noreferrer"
                className="myn-sup-btn is-sm is-outline"
              >
                Open
              </a>
            ) : null}

            {onRemove ? (
              <button
                type="button"
                className="myn-sup-btn is-sm is-danger-outline"
                onClick={() => onRemove(attachment.id)}
                aria-label={`Remove attachment ${attachment.fileName}`}
              >
                <i className="bi bi-x-lg" />
              </button>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
};

export default SupportAttachmentPreview;