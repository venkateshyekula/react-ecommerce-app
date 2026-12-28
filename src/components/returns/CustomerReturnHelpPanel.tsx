import { Link } from "react-router-dom";
import type { ReturnRequest } from "../../types/returnRequest";

type CustomerReturnHelpPanelProps = {
  request: ReturnRequest;
  onContactSupport?: () => void;
  onRaiseIssue?: () => void;
};

const getStringValue = (
  request: ReturnRequest,
  keys: string[],
  fallback = "Not available"
): string => {
  const source = request as unknown as Record<string, unknown>;

  for (const key of keys) {
    const value = source[key];

    if (typeof value === "string" && value.trim().length > 0) {
      return value;
    }

    if (typeof value === "number") {
      return String(value);
    }
  }

  return fallback;
};

const buildSupportQuery = ({
  orderId,
  returnId,
  issueType,
}: {
  orderId: string;
  returnId: string;
  issueType?: string;
}): string => {
  const params = new URLSearchParams();

  params.set("category", "RETURN_REFUND");

  const hasOrderId = orderId && orderId !== "Not available";
  const hasReturnId = returnId && returnId !== "Not available";

  if (hasOrderId) {
    params.set("orderId", orderId);
  }

  if (hasReturnId) {
    params.set("returnRequestId", returnId);
  }

  const subjectText = hasOrderId
    ? `Return / Refund issue for order ${orderId}`
    : `Return / Refund issue for Return ID ${returnId}`;

  params.set("subject", subjectText);

  if (issueType) {
    params.set("issueType", issueType);
  }

  return params.toString();
};

const CustomerReturnHelpPanel = ({
  request,
  onContactSupport,
  onRaiseIssue,
}: CustomerReturnHelpPanelProps) => {
  const returnId = getStringValue(request, ["returnRequestId", "requestId", "id"]);
  const orderId = getStringValue(request, ["orderId", "orderNumber"]);
  const returnStatus = getStringValue(request, [
    "status",
    "returnStatus",
    "requestStatus",
  ]);
  const rawRefundAmount = getStringValue(request, [
    "refundAmount",
    "settlementAmount",
    "amount",
  ]);

  const refundAmount =
    !Number.isNaN(Number(rawRefundAmount)) && rawRefundAmount !== "Not available"
      ? `₹${Number(rawRefundAmount).toLocaleString("en-IN")}`
      : rawRefundAmount;

  const contactSupportQuery = buildSupportQuery({
    orderId,
    returnId,
  });

  const raiseIssueQuery = buildSupportQuery({
    orderId,
    returnId,
    issueType: "RAISE_RETURN_ISSUE",
  });

  const myTicketsQuery = new URLSearchParams();

  if (orderId && orderId !== "Not available") {
    myTicketsQuery.set("orderId", orderId);
  }

  if (returnId && returnId !== "Not available") {
    myTicketsQuery.set("returnRequestId", returnId);
  }

  const handleDownloadSummary = (): void => {
    const fileNameId =
      returnId && returnId !== "Not available"
        ? returnId.replace(/[^a-zA-Z0-9_-]/g, "_")
        : "details";

    const summaryLines = [
      "========================================",
      "         ShopEase Return Summary        ",
      "========================================",
      "",
      `Return ID     : ${returnId}`,
      `Order ID      : ${orderId}`,
      `Status        : ${returnStatus}`,
      `Refund Amount : ${refundAmount}`,
      `Generated At  : ${new Date().toLocaleString("en-IN")}`,
      "",
      "----------------------------------------",
      "Need help? Contact our support team with",
      "your Return ID for faster resolution.",
      "----------------------------------------",
    ];

    const blob = new Blob([summaryLines.join("\n")], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = `return-summary-${fileNameId}.txt`;

    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);

    URL.revokeObjectURL(url);
  };

  return (
    <div className="mr-row-card">
      <div
        className="mr-row-card__icon mr-row-card__icon--help"
        aria-hidden="true"
      >
        <i className="bi bi-headset" />
      </div>

      <div className="mr-row-card__content">
        <h5 className="mr-row-card__title">Need help?</h5>
        <p className="mr-row-card__desc">
          If you have any questions about your return or refund, we&apos;re here to
          help.
        </p>

        <div className="mr-help-actions">
          <Link
            to={`/contact-support?${contactSupportQuery}`}
            className="mr-btn mr-btn--primary"
            target="_blank"
            rel="noreferrer"
            onClick={() => onContactSupport?.()}
          >
            Contact Support
          </Link>

          <Link
            to={`/contact-support?${raiseIssueQuery}`}
            className="mr-btn mr-btn--outline-primary"
            target="_blank"
            rel="noreferrer"
            onClick={() => onRaiseIssue?.()}
          >
            Raise Issue
          </Link>

          <Link
            to={`/support-tickets?${myTicketsQuery.toString()}`}
            className="mr-help-textLink"
          >
            View Tickets
          </Link>

          <button
            type="button"
            className="mr-help-textLink"
            onClick={handleDownloadSummary}
          >
            Download Summary
          </button>
        </div>
      </div>
    </div>
  );
};

export default CustomerReturnHelpPanel;
