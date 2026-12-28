import { useEffect, useMemo, useState } from "react";
import AdminTablePagination from "../../components/admin/AdminTablePagination";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import { useAdminTablePagination } from "../../hooks/useAdminTablePagination";
import { orderService } from "../../services/orderService";
import { returnRequestService } from "../../services/returnRequestService";
import type {
  ReturnRequest,
  ReturnRequestStatus,
} from "../../types/returnRequest";
import "../../styles/adminPortal.css";

const statuses: ReturnRequestStatus[] = [
  "REQUESTED",
  "APPROVED",
  "REJECTED",
  "PICKUP_SCHEDULED",
  "PICKED_UP",
  "REFUND_INITIATED",
  "REFUNDED",
  "CLOSED",
];

const statusLabels: Record<ReturnRequestStatus, string> = {
  REQUESTED: "Requested",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  PICKUP_SCHEDULED: "Pickup Scheduled",
  PICKED_UP: "Picked Up",
  PICKUP_COMPLETED: "Pickup Completed",
  RECEIVED_AT_WAREHOUSE: "Received at Warehouse",
  QUALITY_CHECK_PENDING: "Quality Check Pending",
  QUALITY_CHECK_PASSED: "Quality Check Passed",
  QUALITY_CHECK_FAILED: "Quality Check Failed",
  REFUND_INITIATED: "Refund Initiated",
  REFUNDED: "Refunded",
  REFUND_COMPLETED: "Refund Completed",
  CANCELLED: "Cancelled",
  CLOSED: "Closed",
};

const statusFilterOptions = [
  { value: "", label: "All Statuses" },
  ...statuses.map((status) => ({
    value: status,
    label: statusLabels[status],
  })),
];

const rowStatusOptions = statuses.map((status) => ({
  value: status,
  label: statusLabels[status],
}));

const getPillClass = (status: ReturnRequestStatus): string => {
  switch (status) {
    case "APPROVED":
    case "PICKUP_SCHEDULED":
    case "PICKED_UP":
      return "is-pink";
    case "REFUND_INITIATED":
      return "is-warning";
    case "REFUNDED":
    case "CLOSED":
      return "is-success";
    case "REJECTED":
      return "is-danger";
    case "REQUESTED":
    default:
      return "is-info";
  }
};

const AdminReturnRequestsPage = () => {
  const [requests, setRequests] = useState<ReturnRequest[]>([]);
  const [searchText, setSearchText] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<ReturnRequestStatus | "">(
    ""
  );
  const [updatingId, setUpdatingId] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");

  const loadRequests = async (): Promise<void> => {
    try {
      setIsLoading(true);
      setErrorMessage("");

      const data = await returnRequestService.getRequests();

      setRequests(
        data.sort(
          (first, second) =>
            new Date(second.requestedAt).getTime() -
            new Date(first.requestedAt).getTime()
        )
      );
    } catch {
      setErrorMessage("Unable to load return requests.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadRequests();
  }, []);

  const filteredRequests = useMemo(() => {
    const query = searchText.trim().toLowerCase();

    return requests.filter((request) => {
      const matchesStatus = !statusFilter || request.status === statusFilter;

      const searchableText = [
        request.requestId,
        request.orderId,
        request.userId,
        request.reason,
        request.status,
      ]
        .join(" ")
        .toLowerCase();

      return matchesStatus && (!query || searchableText.includes(query));
    });
  }, [requests, searchText, statusFilter]);

  const {
    currentPage,
    itemsPerPage,
    paginatedItems: paginatedRequests,
    setCurrentPage,
    setItemsPerPage,
  } = useAdminTablePagination({
    items: filteredRequests,
    defaultItemsPerPage: 10,
    resetDependencies: [searchText, statusFilter],
  });

  const updateReturnStatus = async (
    request: ReturnRequest,
    status: ReturnRequestStatus
  ): Promise<void> => {
    if (status === request.status) {
      return;
    }

    try {
      setUpdatingId(request.id);
      setErrorMessage("");
      setSuccessMessage("");

      const timestamp = new Date().toISOString();
      const patchPayload: Partial<ReturnRequest> = { status };

      if (status === "APPROVED") patchPayload.approvedAt = timestamp;
      if (status === "REJECTED") patchPayload.rejectedAt = timestamp;
      if (status === "PICKUP_SCHEDULED")
        patchPayload.pickupScheduledAt = timestamp;
      if (status === "PICKED_UP") patchPayload.pickedUpAt = timestamp;
      if (status === "REFUND_INITIATED")
        patchPayload.refundInitiatedAt = timestamp;
      if (status === "REFUNDED") patchPayload.refundedAt = timestamp;

      const updatedRequest = await returnRequestService.updateRequest(
        request.id,
        patchPayload
      );

      setRequests((previousRequests) =>
        previousRequests.map((item) =>
          item.id === updatedRequest.id ? updatedRequest : item
        )
      );

      if (status === "APPROVED") {
        await orderService.updateOrder(request.orderDbId, {
          orderStatus: "Return Requested",
        });
      }

      setSuccessMessage(`Return request ${request.requestId} updated.`);
    } catch {
      setErrorMessage("Unable to update return request.");
    } finally {
      setUpdatingId("");
    }
  };

  if (isLoading) {
    return <Loader message="Loading return requests..." />;
  }

  return (
    <div className="myn-seller-wrap">
      <header className="myn-seller-header">
        <div>
          <h1 className="myn-seller-title">Return Requests</h1>
          <p className="myn-seller-subtitle">
            Review, approve, reject, and process customer return requests.
          </p>
        </div>

        <button
          type="button"
          className="myn-seller-btn-outline"
          onClick={() => void loadRequests()}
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

      <section className="myn-seller-panel">
        <div className="myn-admin-panel-head">
          <h2 className="myn-admin-panel-title">Return Queue</h2>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <input
              className="myn-admin-input myn-admin-search"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              placeholder="Search return request..."
            />

            <div style={{ minWidth: 185 }}>
              <ResponsiveDropdown
                value={statusFilter}
                options={statusFilterOptions}
                onChange={(nextValue) =>
                  setStatusFilter(nextValue as ReturnRequestStatus | "")
                }
                ariaLabel="Filter return request status"
              />
            </div>
          </div>
        </div>

        <div className="myn-seller-table-wrap">
          <table className="myn-seller-table">
            <thead>
              <tr>
                <th>Request</th>
                <th>Order</th>
                <th>Reason</th>
                <th>Items</th>
                <th>Status</th>
                <th>Update</th>
              </tr>
            </thead>

            <tbody>
              {paginatedRequests.map((request) => (
                <tr key={request.id}>
                  <td>
                    <p className="myn-seller-cell-title">{request.requestId}</p>
                    <p className="myn-seller-cell-meta">
                      {new Date(request.requestedAt).toLocaleString("en-IN")}
                    </p>
                  </td>

                  <td>
                    <p className="myn-seller-cell-title">{request.orderId}</p>
                    <p className="myn-seller-cell-meta">{request.userId}</p>
                  </td>

                  <td style={{ maxWidth: 260 }}>
                    <p className="myn-seller-cell-title">{request.reason}</p>
                    {request.comments ? (
                      <p className="myn-seller-cell-meta">{request.comments}</p>
                    ) : null}
                  </td>

                  <td>{request.items.length}</td>

                  <td>
                    <span
                      className={`myn-seller-pill ${getPillClass(
                        request.status
                      )}`}
                    >
                      {statusLabels[request.status]}
                    </span>
                  </td>

                  <td>
                    <div style={{ minWidth: 175 }}>
                      <ResponsiveDropdown
                        value={request.status}
                        disabled={updatingId === request.id}
                        options={rowStatusOptions}
                        onChange={(nextValue) =>
                          void updateReturnStatus(
                            request,
                            nextValue as ReturnRequestStatus
                          )
                        }
                        ariaLabel={`Update status for ${request.requestId}`}
                      />
                    </div>
                  </td>
                </tr>
              ))}

              {filteredRequests.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <p className="myn-seller-empty">No return requests found.</p>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        <AdminTablePagination
          totalItems={filteredRequests.length}
          currentPage={currentPage}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={setItemsPerPage}
          itemLabel="requests"
        />
      </section>
    </div>
  );
};

export default AdminReturnRequestsPage;