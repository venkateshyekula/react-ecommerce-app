import ResponsiveDropdown from "../common/ResponsiveDropdown";

interface AdminTablePaginationProps {
  totalItems: number;
  currentPage: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange: (itemsPerPage: number) => void;
  itemLabel?: string;
}

const pageSizeOptions = [
  { value: "5", label: "5 / page" },
  { value: "10", label: "10 / page" },
  { value: "20", label: "20 / page" },
  { value: "50", label: "50 / page" },
];

const AdminTablePagination = ({
  totalItems,
  currentPage,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  itemLabel = "items",
}: AdminTablePaginationProps) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const startItem =
    totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  if (totalItems === 0) {
    return null;
  }

  return (
    <div className="myn-admin-pagination">
      <div>
        Showing <strong>{startItem}</strong> to <strong>{endItem}</strong> of{" "}
        <strong>{totalItems}</strong> {itemLabel}
      </div>

      <div className="myn-admin-pagination-actions">
        <div className="myn-admin-page-size">
          <ResponsiveDropdown
            value={String(itemsPerPage)}
            options={pageSizeOptions}
            onChange={(nextValue) => {
              onItemsPerPageChange(Number(nextValue));
              onPageChange(1);
            }}
            ariaLabel="Items per page"
          />
        </div>

        <button
          type="button"
          className="myn-admin-icon-btn"
          disabled={currentPage === 1}
          onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
          aria-label="Previous page"
          title="Previous"
        >
          <i className="bi bi-chevron-left" aria-hidden="true" />
        </button>

        <span className="myn-admin-page-indicator">
          Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
        </span>

        <button
          type="button"
          className="myn-admin-icon-btn"
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
          aria-label="Next page"
          title="Next"
        >
          <i className="bi bi-chevron-right" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

export default AdminTablePagination;