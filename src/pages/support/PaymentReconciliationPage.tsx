import { useCallback, useEffect, useMemo, useState } from "react";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import PaymentReconciliationCard from "../../components/support/PaymentReconciliationCard";
import { useAuth } from "../../context/useAuth";
import { useToast } from "../../context/useToast";
import { checkoutPaymentSessionService } from "../../services/checkoutPaymentSessionService";
import { paymentTransactionService } from "../../services/paymentTransactionService";
import { refundService } from "../../services/refundService";
import { supportTeamService } from "../../services/supportTeamService";
import type { CheckoutPaymentSession } from "../../types/checkoutPayment";
import type { PaymentTransaction } from "../../types/payment";
import type { RefundRequest } from "../../types/refund";
import type { SupportTeamMember } from "../../types/supportTeam";
import {
  buildPaymentReconciliationRecords,
  type PaymentReconciliationIssueType,
  type PaymentReconciliationRecord,
  type PaymentReconciliationSeverity,
} from "../../utils/paymentReconciliationUtils";

type ReconciliationIssueFilter = "ALL" | PaymentReconciliationIssueType;
type ReconciliationSeverityFilter = "ALL" | PaymentReconciliationSeverity;

const issueFilterOptions = [
  { value: "ALL", label: "All" },
  { value: "CAPTURED_PAYMENT_WITHOUT_ORDER", label: "Captured Without Order" },
  { value: "DUPLICATE_SUCCESSFUL_PAYMENT", label: "Duplicate Successful Payment" },
  { value: "REFUND_REQUIRED_MISSING_REQUEST", label: "Refund Missing Request" },
  { value: "PENDING_GATEWAY_STALE", label: "Stale Pending Gateway" },
  {
    value: "FAILED_PAYMENT_WITH_ACTIVE_SESSION",
    label: "Failed Payment Active Session",
  },
  {
    value: "SESSION_PAYMENT_STATUS_MISMATCH",
    label: "Session Payment Mismatch",
  },
  { value: "HEALTHY", label: "Healthy" },
];

const severityFilterOptions = [
  { value: "ALL", label: "All" },
  { value: "DANGER", label: "Danger" },
  { value: "WARNING", label: "Warning" },
  { value: "INFO", label: "Info" },
  { value: "OK", label: "OK" },
];

const PaymentReconciliationPage = () => {
  const { currentUser } = useAuth();
  const { showToast } = useToast();

  const [payments, setPayments] = useState<PaymentTransaction[]>([]);
  const [sessions, setSessions] = useState<CheckoutPaymentSession[]>([]);
  const [refundRequests, setRefundRequests] = useState<RefundRequest[]>([]);
  const [currentTeamMember, setCurrentTeamMember] =
    useState<SupportTeamMember | null>(null);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [creatingRefundPaymentId, setCreatingRefundPaymentId] =
    useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");

  const [searchText, setSearchText] = useState<string>("");
  const [issueFilter, setIssueFilter] =
    useState<ReconciliationIssueFilter>("ALL");
  const [severityFilter, setSeverityFilter] =
    useState<ReconciliationSeverityFilter>("ALL");

  const loadReconciliationData = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);
      setErrorMessage("");

      const [paymentData, sessionData, refundData] = await Promise.all([
        paymentTransactionService.getTransactions(),
        checkoutPaymentSessionService.getSessions(),
        refundService.getRefundRequests(),
      ]);

      setPayments(paymentData);
      setSessions(sessionData);
      setRefundRequests(refundData);
    } catch {
      setErrorMessage(
        "Unable to load payment reconciliation data. Please make sure JSON Server is running."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReconciliationData();
  }, [loadReconciliationData]);

  useEffect(() => {
    let isMounted = true;

    const loadCurrentTeamMember = async (): Promise<void> => {
      if (!currentUser || currentUser.role !== "SUPPORT") {
        if (isMounted) setCurrentTeamMember(null);
        return;
      }

      try {
        const member = await supportTeamService.getMemberByUserId(
          currentUser.id
        );
        if (isMounted) setCurrentTeamMember(member);
      } catch {
        if (isMounted) setCurrentTeamMember(null);
      }
    };

    void loadCurrentTeamMember();

    return () => {
      isMounted = false;
    };
  }, [currentUser]);

  const canViewReconciliation = useMemo(() => {
    if (!currentUser) return false;
    if (currentUser.role === "ADMIN") return true;

    if (currentUser.role === "SUPPORT") {
      return (
        !currentTeamMember ||
        currentTeamMember.teamCode === "PAYMENT_FINANCE" ||
        currentTeamMember.teamCode === "REFUND_TEAM"
      );
    }

    return false;
  }, [currentUser, currentTeamMember]);

  const reconciliationRecords = useMemo(() => {
    if (!canViewReconciliation) {
      return [];
    }

    return buildPaymentReconciliationRecords({
      payments,
      sessions,
      refundRequests,
    });
  }, [payments, sessions, refundRequests, canViewReconciliation]);

  const filteredRecords = useMemo(() => {
    const normalizedSearch = searchText.trim().toLowerCase();

    return reconciliationRecords.filter((record) => {
      const matchesIssue =
        issueFilter === "ALL" || record.issueType === issueFilter;
      const matchesSeverity =
        severityFilter === "ALL" || record.severity === severityFilter;

      if (!matchesIssue || !matchesSeverity) return false;

      const searchableText = [
        record.payment.paymentId,
        record.payment.orderId ?? "",
        record.payment.checkoutReferenceId ?? "",
        record.payment.gatewayReferenceId ?? "",
        record.payment.status,
        record.payment.gatewayStatus ?? "",
        record.payment.issueFlag ?? "",
        record.checkoutSession?.checkoutReferenceId ?? "",
        record.checkoutSession?.status ?? "",
        record.title,
        record.description,
      ]
        .join(" ")
        .toLowerCase();

      return !normalizedSearch || searchableText.includes(normalizedSearch);
    });
  }, [reconciliationRecords, searchText, issueFilter, severityFilter]);

  const summary = useMemo(() => {
    let danger = 0;
    let warning = 0;
    let ok = 0;
    let refundCreatable = 0;

    for (let i = 0; i < reconciliationRecords.length; i++) {
      const record = reconciliationRecords[i];
      if (record.severity === "DANGER") danger++;
      if (record.severity === "WARNING") warning++;
      if (record.severity === "OK") ok++;
      if (record.canCreateRefundRequest) refundCreatable++;
    }

    return {
      total: reconciliationRecords.length,
      danger,
      warning,
      ok,
      refundCreatable,
    };
  }, [reconciliationRecords]);

  const handleCreateRefundRequest = useCallback(
    async (record: PaymentReconciliationRecord): Promise<void> => {
      try {
        setCreatingRefundPaymentId(record.payment.paymentId);

        const refundRequest = await refundService.createRefundRequest({
          paymentId: record.payment.paymentId,
          orderId: record.payment.orderId ?? null,
          userId: record.payment.userId,
          userName: record.checkoutSession?.checkoutSnapshot.user.name,
          amount: record.payment.amount,
          refundMode: "ORIGINAL_PAYMENT_MODE",
          reason: record.recommendedAction,
          createdBy: currentUser?.role === "ADMIN" ? "ADMIN" : "SUPPORT",
          assignedTeam: "REFUND_TEAM",
        });

        await paymentTransactionService.markRefundRequired({
          transactionDbId: record.payment.id,
          refundId: refundRequest.refundId,
          issueFlag:
            record.issueType === "DUPLICATE_SUCCESSFUL_PAYMENT"
              ? "DUPLICATE_DEBIT"
              : "ORDER_NOT_CREATED",
        });

        showToast(
          "Refund request created",
          `Refund request ${refundRequest.refundId} has been assigned to Refund Team.`,
          "success"
        );

        await loadReconciliationData();
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Unable to create refund request.";
        showToast("Refund request failed", message, "danger");
      } finally {
        setCreatingRefundPaymentId("");
      }
    },
    [currentUser, showToast, loadReconciliationData]
  );

  const handleClearFilters = (): void => {
    setSearchText("");
    setIssueFilter("ALL");
    setSeverityFilter("ALL");
  };

  const hasActiveFilters =
    searchText.trim().length > 0 ||
    issueFilter !== "ALL" ||
    severityFilter !== "ALL";

  if (isLoading) {
    return <Loader message="Loading payment reconciliation..." />;
  }

  return (
    <div>
      <div className="myn-sup-page-header">
        <div>
          <h1 className="myn-sup-page-title">Payment Reconciliation</h1>
          <p className="myn-sup-page-subtitle">
            Detect payment mismatches, duplicate debit, missing orders, and refund gaps.
          </p>
        </div>

        <button
          type="button"
          className="myn-sup-btn"
          onClick={() => void loadReconciliationData()}
        >
          <i className="bi bi-arrow-clockwise" aria-hidden="true" />
          Refresh
        </button>
      </div>

      {!canViewReconciliation ? (
        <div
          className="myn-sup-notice myn-sup-notice--warning myn-sup-mb-3"
          role="alert"
        >
          <i className="bi bi-shield-exclamation" aria-hidden="true" />
          <span>You do not have access to payment reconciliation.</span>
        </div>
      ) : null}

      {errorMessage ? (
        <div
          className="myn-sup-notice myn-sup-notice--danger myn-sup-mb-3"
          role="alert"
        >
          <i className="bi bi-exclamation-circle" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      ) : null}

      {canViewReconciliation ? (
        <>
          <div className="myn-sup-kpi-grid">
            <div className="myn-sup-kpi-card">
              <div className="myn-sup-kpi-body">
                <span className="myn-sup-kpi-label">Total</span>
                <span className="myn-sup-kpi-value">{summary.total}</span>
              </div>
              <span className="myn-sup-kpi-icon" aria-hidden="true">
                <i className="bi bi-receipt-cutoff" />
              </span>
            </div>

            <div className="myn-sup-kpi-card">
              <div className="myn-sup-kpi-body">
                <span className="myn-sup-kpi-label">Critical</span>
                <span className="myn-sup-kpi-value myn-sup-kpi-value--pink">
                  {summary.danger}
                </span>
              </div>
              <span
                className="myn-sup-kpi-icon myn-sup-kpi-icon--pink"
                aria-hidden="true"
              >
                <i className="bi bi-exclamation-octagon" />
              </span>
            </div>

            <div className="myn-sup-kpi-card">
              <div className="myn-sup-kpi-body">
                <span className="myn-sup-kpi-label">Warnings</span>
                <span className="myn-sup-kpi-value myn-sup-kpi-value--amber">
                  {summary.warning}
                </span>
              </div>
              <span
                className="myn-sup-kpi-icon myn-sup-kpi-icon--amber"
                aria-hidden="true"
              >
                <i className="bi bi-exclamation-triangle" />
              </span>
            </div>

            <div className="myn-sup-kpi-card">
              <div className="myn-sup-kpi-body">
                <span className="myn-sup-kpi-label">Refund Needed</span>
                <span className="myn-sup-kpi-value">
                  {summary.refundCreatable}
                </span>
              </div>
              <span
                className="myn-sup-kpi-icon myn-sup-kpi-icon--teal"
                aria-hidden="true"
              >
                <i className="bi bi-arrow-counterclockwise" />
              </span>
            </div>
          </div>

          <div className="myn-sup-toolbar">
            <div className="myn-sup-filter-grid myn-sup-filter-grid--recon">
              <div className="myn-sup-field">
                <label htmlFor="recon-search" className="myn-sup-label">
                  Search
                </label>
                <input
                  id="recon-search"
                  className="myn-sup-input"
                  placeholder="Payment, order, checkout, gateway, issue"
                  value={searchText}
                  onChange={(event) => setSearchText(event.target.value)}
                />
              </div>

              <div className="myn-sup-field">
                <label className="myn-sup-label">Issue</label>
                <ResponsiveDropdown
                  options={issueFilterOptions}
                  value={issueFilter}
                  onChange={(val) =>
                    setIssueFilter(val as ReconciliationIssueFilter)
                  }
                  placeholder="All"
                />
              </div>

              <div className="myn-sup-field">
                <label className="myn-sup-label">Severity</label>
                <ResponsiveDropdown
                  options={severityFilterOptions}
                  value={severityFilter}
                  onChange={(val) =>
                    setSeverityFilter(val as ReconciliationSeverityFilter)
                  }
                  placeholder="All"
                />
              </div>

              <button
                type="button"
                className="myn-sup-btn myn-sup-btn--clear"
                disabled={!hasActiveFilters}
                onClick={handleClearFilters}
              >
                Clear
              </button>
            </div>
          </div>

          {filteredRecords.length === 0 ? (
            <EmptyState
              title="No reconciliation records found"
              message="No payment records match the selected filters."
              iconClassName="bi bi-shield-check"
            />
          ) : (
            <div className="myn-sup-cards-grid">
              {filteredRecords.map((record) => (
                <PaymentReconciliationCard
                  key={record.id}
                  record={record}
                  isCreatingRefund={
                    creatingRefundPaymentId === record.payment.paymentId
                  }
                  onCreateRefundRequest={handleCreateRefundRequest}
                />
              ))}
            </div>
          )}
        </>
      ) : null}
    </div>
  );
};

export default PaymentReconciliationPage;