import { useEffect, useMemo, useState } from "react";
import AdminTablePagination from "../../components/admin/AdminTablePagination";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import { useAdminTablePagination } from "../../hooks/useAdminTablePagination";
import { orderService } from "../../services/orderService";
import { refundService } from "../../services/refundService";
import { returnRequestService } from "../../services/returnRequestService";
import { walletService } from "../../services/walletService";
import type {
  RefundMethod,
  RefundRecord,
  RefundStatus,
} from "../../types/refund";
import type { ReturnRequest } from "../../types/returnRequest";
import { formatCurrency } from "../../utils/currencyFormatter";
import "../../styles/adminPortal.css";

const refundStatuses: RefundStatus[] = [
  "PENDING",
  "PENDING_REVIEW",
  "INITIATED",
  "PROCESSING",
  "COMPLETED",
  "FAILED",
  "CANCELLED",
];

const refundMethods: RefundMethod[] = [
  "ORIGINAL_PAYMENT",
  "ORIGINAL_PAYMENT_MODE",
  "WALLET",
  "COUPON",
  "MANUAL_BANK_TRANSFER",
];

const statusLabels: Record<RefundStatus, string> = {
  PENDING: "Pending",
  PENDING_REVIEW: "Pending Review",
  INITIATED: "Initiated",
  PROCESSING: "Processing",
  COMPLETED: "Completed",
  FAILED: "Failed",
  CANCELLED: "Cancelled",
};

const methodLabels: Record<RefundMethod, string> = {
  ORIGINAL_PAYMENT: "Original Payment",
  ORIGINAL_PAYMENT_MODE: "Original Payment Mode",
  WALLET: "Wallet Credit",
  COUPON: "Coupon",
  MANUAL_BANK_TRANSFER: "Manual Bank Transfer",
};

const statusFilterOptions = [
  { value: "", label: "All Statuses" },
  ...refundStatuses.map((status) => ({
    value: status,
    label: statusLabels[status],
  })),
];

const rowStatusOptions = refundStatuses.map((status) => ({
  value: status,
  label: statusLabels[status],
}));

const refundableReturnStatuses = [
  "APPROVED",
  "PICKED_UP",
  "PICKUP_COMPLETED",
  "QUALITY_CHECK_PENDING",
  "QUALITY_CHECK_COMPLETED",
  "REFUND_INITIATED",
];

const getPillClass = (status: RefundStatus): string => {
  switch (status) {
    case "COMPLETED":
      return "is-success";
    case "FAILED":
    case "CANCELLED":
      return "is-danger";
    case "PENDING_REVIEW":
      return "is-warning";
    case "INITIATED":
    case "PROCESSING":
      return "is-pink";
    case "PENDING":
    default:
      return "is-info";
  }
};

const getReturnRequestDisplayId = (request: ReturnRequest): string => {
  return request.returnRequestId ?? request.requestId ?? request.id;
};

const getReturnRefundAmount = (request: ReturnRequest): number => {
  if (typeof request.refundAmount === "number") {
    return request.refundAmount;
  }

  if (Array.isArray(request.items)) {
    return request.items.reduce((sum, item) => sum + (item.subtotal ?? 0), 0);
  }

  return 0;
};

const AdminRefundsPage = () => {
  const [refunds, setRefunds] = useState<RefundRecord[]>([]);
  const [returnRequests, setReturnRequests] = useState<ReturnRequest[]>([]);
  const [searchText, setSearchText] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<RefundStatus | "">("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [updatingId, setUpdatingId] = useState<string>("");
  const [creatingReturnRequestId, setCreatingReturnRequestId] =
    useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");

  const loadData = async (): Promise<void> => {
    try {
      setIsLoading(true);
      setErrorMessage("");

      const [refundList, requestList] = await Promise.all([
        refundService.getRefunds(),
        returnRequestService.getRequests(),
      ]);

      setRefunds(
        [...refundList].sort(
          (first, second) =>
            new Date(second.initiatedAt).getTime() -
            new Date(first.initiatedAt).getTime()
        )
      );

      setReturnRequests(
        requestList.filter((request) =>
          refundableReturnStatuses.includes(request.status)
        )
      );
    } catch {
      setErrorMessage("Unable to load refund dashboard.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const refundableRequests = useMemo(() => {
    const refundedReturnIds = new Set(
      refunds.map((refund) => refund.returnRequestId)
    );

    return returnRequests.filter(
      (request) =>
        !refundedReturnIds.has(request.id) &&
        !refundedReturnIds.has(getReturnRequestDisplayId(request))
    );
  }, [returnRequests, refunds]);

  const filteredRefunds = useMemo(() => {
    const query = searchText.trim().toLowerCase();

    return refunds.filter((refund) => {
      const matchesStatus = !statusFilter || refund.status === statusFilter;

      const searchableText = [
        refund.refundId,
        refund.orderId,
        refund.userId,
        refund.method,
        refund.status,
        refund.reason,
        refund.compensationCouponCode,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return matchesStatus && (!query || searchableText.includes(query));
    });
  }, [refunds, searchText, statusFilter]);

  const {
    currentPage,
    itemsPerPage,
    paginatedItems: paginatedRefunds,
    setCurrentPage,
    setItemsPerPage,
  } = useAdminTablePagination({
    items: filteredRefunds,
    defaultItemsPerPage: 10,
    resetDependencies: [searchText, statusFilter],
  });

  const createRefundFromReturnRequest = async (
    request: ReturnRequest,
    method: RefundMethod
  ): Promise<void> => {
    try {
      setCreatingReturnRequestId(request.id);
      setErrorMessage("");
      setSuccessMessage("");

      const refundAmount = getReturnRefundAmount(request);
      const now = new Date().toISOString();

      const createdRefund = await refundService.createRefund({
        refundId: `REF-${Date.now()}`,
        orderId: request.orderId,
        orderDbId: request.orderDbId,
        returnRequestId: request.id,
        userId: request.userId,
        amount: refundAmount,
        method,
        status: "INITIATED",
        reason: request.reason,
        initiatedAt: now,
        compensationCouponCode:
          method === "COUPON" ? `COMP-${Date.now()}` : undefined,
        walletCreditAmount: method === "WALLET" ? refundAmount : undefined,
      });

      const updatePromises: Promise<unknown>[] = [
        returnRequestService.updateRequest(request.id, {
          status: "REFUND_INITIATED",
          refundInitiatedAt: now,
          updatedAt: now,
        }),
      ];

      if (request.orderDbId) {
        updatePromises.push(
          orderService.updateOrder(request.orderDbId, {
            orderStatus: "Returned",
          })
        );
      }

      await Promise.all(updatePromises);

      setRefunds((previousRefunds) => [createdRefund, ...previousRefunds]);
      setSuccessMessage(
        `Refund ${createdRefund.refundId} initiated successfully.`
      );
    } catch {
      setErrorMessage("Unable to initiate refund.");
    } finally {
      setCreatingReturnRequestId("");
    }
  };

  const updateRefundStatus = async (
    refund: RefundRecord,
    status: RefundStatus
  ): Promise<void> => {
    if (status === refund.status) {
      return;
    }

    try {
      setUpdatingId(refund.id);
      setErrorMessage("");
      setSuccessMessage("");

      const now = new Date().toISOString();
      const patchPayload: Partial<RefundRecord> = { status };

      if (status === "COMPLETED") {
        patchPayload.completedAt = now;
      }

      if (status === "FAILED" || status === "CANCELLED") {
        patchPayload.failedAt = now;
      }

      const updatedRefund = await refundService.updateRefund(
        refund.id,
        patchPayload
      );

      if (status === "COMPLETED") {
        await returnRequestService.updateRequest(refund.returnRequestId, {
          status: "REFUND_COMPLETED",
          refundedAt: now,
          updatedAt: now,
        });

        if (refund.method === "WALLET") {
          const existingWalletTransactions =
            await walletService.getTransactionsByReferenceId(refund.refundId);

          const alreadyCredited = existingWalletTransactions.some(
            (transaction) =>
              transaction.source === "REFUND" &&
              transaction.refundId === refund.refundId
          );

          if (!alreadyCredited) {
            await walletService.createTransaction({
              transactionId: `WAL-${Date.now()}`,
              userId: refund.userId,
              type: "CREDIT",
              source: "REFUND",
              amount: refund.walletCreditAmount ?? refund.amount,
              description: `Wallet credit for refund ${refund.refundId}`,
              createdAt: now,
              referenceId: refund.refundId,
              refundId: refund.refundId,
              orderId: refund.orderId,
            });
          }
        }
      }

      setRefunds((previousRefunds) =>
        previousRefunds.map((item) =>
          item.id === updatedRefund.id ? updatedRefund : item
        )
      );

      setSuccessMessage(
        `Refund ${refund.refundId} updated to ${statusLabels[status]}.`
      );
    } catch {
      setErrorMessage("Unable to update refund status.");
    } finally {
      setUpdatingId("");
    }
  };

  if (isLoading) {
    return <Loader message="Loading refunds..." />;
  }

  return (
    <div className="myn-seller-wrap">
      <header className="myn-seller-header">
        <div>
          <h1 className="myn-seller-title">Refunds</h1>
          <p className="myn-seller-subtitle">
            Initiate and manage customer refunds, coupons, and wallet credits.
          </p>
        </div>

        <button
          type="button"
          className="myn-seller-btn-outline"
          onClick={() => void loadData()}
        >
          <i className="bi bi-arrow-repeat" aria-hidden="true" />
          Refresh
        </button>
      </header>

      {errorMessage ? (
        <div className="myn-seller-alert" role="alert">
          {errorMessage}
        </div>
      ) : null}

      {successMessage ? (
        <div className="myn-admin-alert-success" role="status">
          {successMessage}
        </div>
      ) : null}

      <section className="myn-seller-panel" style={{ marginBottom: 18 }}>
        <div className="myn-admin-panel-head">
          <h2 className="myn-admin-panel-title">
            Approved Returns Awaiting Refund
          </h2>
        </div>

        {refundableRequests.length === 0 ? (
          <p className="myn-seller-empty">
            No approved return requests pending refund.
          </p>
        ) : (
          <div className="myn-seller-table-wrap">
            <table className="myn-seller-table">
              <thead>
                <tr>
                  <th>Return Request</th>
                  <th>Order</th>
                  <th>Reason</th>
                  <th>Amount</th>
                  <th>Initiate</th>
                </tr>
              </thead>

              <tbody>
                {refundableRequests.map((request) => {
                  const refundAmount = getReturnRefundAmount(request);

                  return (
                    <tr key={request.id}>
                      <td>
                        <p className="myn-seller-cell-title">
                          {getReturnRequestDisplayId(request)}
                        </p>
                        <p className="myn-seller-cell-meta">
                          {request.requestedAt
                            ? new Date(request.requestedAt).toLocaleString(
                                "en-IN"
                              )
                            : "Requested date not available"}
                        </p>
                      </td>

                      <td>{request.orderId}</td>
                      <td>{request.reason}</td>
                      <td>
                        <strong>{formatCurrency(refundAmount)}</strong>
                      </td>

                      <td>
                        <div
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: 6,
                          }}
                        >
                          {refundMethods.map((method) => (
                            <button
                              key={method}
                              type="button"
                              className="myn-seller-btn-outline"
                              style={{ padding: "5px 9px", fontSize: 11 }}
                              disabled={creatingReturnRequestId === request.id}
                              onClick={() =>
                                void createRefundFromReturnRequest(
                                  request,
                                  method
                                )
                              }
                            >
                              {methodLabels[method]}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="myn-seller-panel">
        <div className="myn-admin-panel-head">
          <h2 className="myn-admin-panel-title">Refund Records</h2>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <input
              className="myn-admin-input myn-admin-search"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              placeholder="Search refund..."
            />

            <div style={{ minWidth: 185 }}>
              <ResponsiveDropdown
                value={statusFilter}
                options={statusFilterOptions}
                onChange={(nextValue) =>
                  setStatusFilter(nextValue as RefundStatus | "")
                }
                ariaLabel="Filter refund status"
              />
            </div>
          </div>
        </div>

        <div className="myn-seller-table-wrap">
          <table className="myn-seller-table">
            <thead>
              <tr>
                <th>Refund</th>
                <th>Order</th>
                <th>Method</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Update</th>
              </tr>
            </thead>

            <tbody>
              {paginatedRefunds.map((refund) => (
                <tr key={refund.id}>
                  <td>
                    <p className="myn-seller-cell-title">{refund.refundId}</p>
                    <p className="myn-seller-cell-meta">
                      {new Date(refund.initiatedAt).toLocaleString("en-IN")}
                    </p>
                  </td>

                  <td>{refund.orderId}</td>
                  <td>{methodLabels[refund.method]}</td>
                  <td>
                    <strong>{formatCurrency(refund.amount)}</strong>
                  </td>

                  <td>
                    <span
                      className={`myn-seller-pill ${getPillClass(
                        refund.status
                      )}`}
                    >
                      {statusLabels[refund.status]}
                    </span>
                  </td>

                  <td>
                    <div style={{ minWidth: 170 }}>
                      <ResponsiveDropdown
                        value={refund.status}
                        disabled={updatingId === refund.id}
                        options={rowStatusOptions}
                        onChange={(nextValue) =>
                          void updateRefundStatus(
                            refund,
                            nextValue as RefundStatus
                          )
                        }
                        ariaLabel={`Update status for ${refund.refundId}`}
                      />
                    </div>
                  </td>
                </tr>
              ))}

              {filteredRefunds.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <p className="myn-seller-empty">No refunds found.</p>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        <AdminTablePagination
          totalItems={filteredRefunds.length}
          currentPage={currentPage}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={setItemsPerPage}
          itemLabel="refunds"
        />
      </section>
    </div>
  );
};

export default AdminRefundsPage;