import type { FC } from "react";
import ResponsiveDropdown, {
  type DropdownOption,
} from "../common/ResponsiveDropdown";
import "../../styles/sellerPortal.css";

export type SellerReturnQcFilter =
  | "ALL"
  | "NOT_STARTED"
  | "PENDING"
  | "IN_PROGRESS"
  | "PASSED"
  | "FAILED";

export type SellerReturnRefundFilter =
  | "ALL"
  | "PENDING"
  | "PROCESSING"
  | "INITIATED"
  | "COMPLETED"
  | "FAILED";

export type SellerReturnPickupFilter =
  | "ALL"
  | "NOT_SCHEDULED"
  | "SCHEDULED"
  | "OUT_FOR_PICKUP"
  | "PICKED_UP"
  | "FAILED";

export type SellerReturnDisputeFilter =
  | "ALL"
  | "ELIGIBLE"
  | "RAISED"
  | "NOT_ELIGIBLE";

const qcOptions: DropdownOption<SellerReturnQcFilter>[] = [
  { value: "ALL", label: "All Statuses" },
  { value: "NOT_STARTED", label: "Not Started" },
  { value: "PENDING", label: "Pending" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "PASSED", label: "Passed" },
  { value: "FAILED", label: "Failed" },
];

const refundOptions: DropdownOption<SellerReturnRefundFilter>[] = [
  { value: "ALL", label: "All Statuses" },
  { value: "PENDING", label: "Pending" },
  { value: "PROCESSING", label: "Processing" },
  { value: "INITIATED", label: "Initiated" },
  { value: "COMPLETED", label: "Completed" },
  { value: "FAILED", label: "Failed" },
];

const pickupOptions: DropdownOption<SellerReturnPickupFilter>[] = [
  { value: "ALL", label: "All Statuses" },
  { value: "NOT_SCHEDULED", label: "Not Scheduled" },
  { value: "SCHEDULED", label: "Scheduled" },
  { value: "OUT_FOR_PICKUP", label: "Out for Pickup" },
  { value: "PICKED_UP", label: "Picked Up" },
  { value: "FAILED", label: "Failed" },
];

const disputeOptions: DropdownOption<SellerReturnDisputeFilter>[] = [
  { value: "ALL", label: "All Statuses" },
  { value: "ELIGIBLE", label: "Eligible" },
  { value: "RAISED", label: "Raised" },
  { value: "NOT_ELIGIBLE", label: "Not Eligible" },
];

type SellerReturnDashboardFiltersProps = {
  searchText: string;
  qcFilter: SellerReturnQcFilter;
  refundFilter: SellerReturnRefundFilter;
  pickupFilter: SellerReturnPickupFilter;
  disputeFilter: SellerReturnDisputeFilter;
  hasActiveFilters: boolean;
  onSearchTextChange: (value: string) => void;
  onQcFilterChange: (value: SellerReturnQcFilter) => void;
  onRefundFilterChange: (value: SellerReturnRefundFilter) => void;
  onPickupFilterChange: (value: SellerReturnPickupFilter) => void;
  onDisputeFilterChange: (value: SellerReturnDisputeFilter) => void;
  onClearFilters: () => void;
};

const SellerReturnDashboardFilters: FC<SellerReturnDashboardFiltersProps> = ({
  searchText,
  qcFilter,
  refundFilter,
  pickupFilter,
  disputeFilter,
  hasActiveFilters,
  onSearchTextChange,
  onQcFilterChange,
  onRefundFilterChange,
  onPickupFilterChange,
  onDisputeFilterChange,
  onClearFilters,
}) => {
  return (
    <div className="myn-seller-panel" style={{ marginBottom: 0 }}>
      <div className="myn-ret-filters-grid">
        <div className="myn-ret-search-col">
          <label className="myn-seller-label" htmlFor="seller-return-search">
            Search
          </label>
          <div className="myn-ret-search-box">
            <i
              className="bi bi-search myn-ret-search-icon"
              aria-hidden="true"
            />
            <input
              id="seller-return-search"
              className="myn-seller-input myn-ret-search-input"
              value={searchText}
              placeholder="Search return, order, product ID..."
              onChange={(event) => onSearchTextChange(event.target.value)}
            />
            {searchText ? (
              <button
                type="button"
                className="myn-ret-search-clear"
                onClick={() => onSearchTextChange("")}
                aria-label="Clear search"
              >
                <i className="bi bi-x-lg" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>

        <div>
          <label className="myn-seller-label" htmlFor="seller-return-qc-filter">
            QC Status
          </label>
          <ResponsiveDropdown
            id="seller-return-qc-filter"
            label="QC Status"
            value={qcFilter}
            options={qcOptions}
            onChange={onQcFilterChange}
          />
        </div>

        <div>
          <label
            className="myn-seller-label"
            htmlFor="seller-return-refund-filter"
          >
            Refund Status
          </label>
          <ResponsiveDropdown
            id="seller-return-refund-filter"
            label="Refund Status"
            value={refundFilter}
            options={refundOptions}
            onChange={onRefundFilterChange}
          />
        </div>

        <div>
          <label
            className="myn-seller-label"
            htmlFor="seller-return-pickup-filter"
          >
            Pickup Status
          </label>
          <ResponsiveDropdown
            id="seller-return-pickup-filter"
            label="Pickup Status"
            value={pickupFilter}
            options={pickupOptions}
            onChange={onPickupFilterChange}
          />
        </div>

        <div>
          <label
            className="myn-seller-label"
            htmlFor="seller-return-dispute-filter"
          >
            Dispute Status
          </label>
          <ResponsiveDropdown
            id="seller-return-dispute-filter"
            label="Dispute Status"
            value={disputeFilter}
            options={disputeOptions}
            onChange={onDisputeFilterChange}
          />
        </div>
      </div>

      <div className="myn-ret-filter-footer">
        <button
          type="button"
          className="myn-seller-btn-outline myn-seller-btn-sm"
          disabled={!hasActiveFilters}
          onClick={onClearFilters}
        >
          <i className="bi bi-x-circle" aria-hidden="true" />
          Clear All Filters
        </button>
      </div>
    </div>
  );
};

export default SellerReturnDashboardFilters;