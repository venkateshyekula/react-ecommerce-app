import type { SupportTicketMessage } from "../../types/customerSupport";
import SupportAttachmentPreview from "./SupportAttachmentPreview";
import "./SupportLayout.css";

interface SupportConversationThreadProps {
  messages: SupportTicketMessage[];
  title?: string;
  emptyMessage?: string;
}

// Extracts up to two uppercase initials for chat avatars (falls back to "U" for empty names).
const getInitials = (name: string): string => {
  if (!name.trim()) {
    return "U";
  }

  return name
    .trim()
    .split(" ")
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
};

// Converts message author role enum into a display-friendly badge label.
const getRoleLabel = (role: SupportTicketMessage["authorRole"]): string => {
  switch (role) {
    case "SUPPORT":
      return "Support Team";

    case "CUSTOMER":
      return "Customer";

    case "SYSTEM":
    default:
      return "System";
  }
};

const SupportConversationThread = ({
  messages,
  title = "Conversation",
  emptyMessage = "No conversation messages available yet."
}: SupportConversationThreadProps) => {
  // Always display messages in ascending chronological order without mutating the source prop array.
  const sortedMessages = [...messages].sort(
    (firstMessage, secondMessage) =>
      new Date(firstMessage.createdAt).getTime() -
      new Date(secondMessage.createdAt).getTime()
  );

  return (
    <div className="myn-sup-chat-thread">
      {/* Thread header with message count and indicator badge */}
      <div className="myn-sup-chat-header">
        <div>
          <h6 className="myn-sup-chat-title">{title}</h6>
          <p className="myn-sup-chat-count">
            {sortedMessages.length} message
            {sortedMessages.length === 1 ? "" : "s"}
          </p>
        </div>

        <span className="myn-sup-chat-live-badge">
          <i className="bi bi-chat-dots" />
          Thread
        </span>
      </div>

      {/* Empty state vs. chronological message bubble list */}
      {sortedMessages.length === 0 ? (
        <div className="myn-sup-chat-empty">
          <i className="bi bi-chat-square-text" />
          <span>{emptyMessage}</span>
        </div>
      ) : (
        <div className="myn-sup-chat-list">
          {sortedMessages.map((message) => {
            const isSupport = message.authorRole === "SUPPORT";
            const isCustomer = message.authorRole === "CUSTOMER";
            const roleClass = isSupport
              ? "is-support"
              : isCustomer
              ? "is-customer"
              : "is-system";

            return (
              <div className={`myn-sup-chat-row ${roleClass}`} key={message.id}>
                <div className="myn-sup-chat-avatar">
                  {message.authorRole === "SYSTEM" ? (
                    <i className="bi bi-info-circle" />
                  ) : (
                    getInitials(message.authorName)
                  )}
                </div>

                <div className="myn-sup-chat-wrap">
                  <div className="myn-sup-chat-meta">
                    <strong>{message.authorName}</strong>
                    <span className="myn-sup-chat-role">
                      {getRoleLabel(message.authorRole)}
                    </span>
                    <span className="myn-sup-chat-time">
                      {new Date(message.createdAt).toLocaleString("en-IN")}
                    </span>
                  </div>

                  <div className="myn-sup-chat-bubble">
                    <p>{message.message}</p>
                    {message.attachments && message.attachments.length > 0 ? (
                      <SupportAttachmentPreview
                        attachments={message.attachments}
                      />
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SupportConversationThread;