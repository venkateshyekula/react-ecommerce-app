export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  startItem?: number;
  endItem?: number;
  itemsPerPage?: number;
  itemsPerPageOptions?: number[];
  onPageChange: (page: number) => void;
  onItemsPerPageChange?: (itemsPerPage: number) => void;
  className?: string;
  pageSize?: number;
}

const Pagination = ({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  itemsPerPage = pageSize ?? 12,
  itemsPerPageOptions = [12, 24, 36, 48],
  startItem = (currentPage - 1) * itemsPerPage + 1,
  endItem = Math.min(currentPage * itemsPerPage, totalItems),
  onPageChange,
  onItemsPerPageChange,
  className = "",
}: PaginationProps) => {
  if (totalItems === 0 || totalPages <= 1) {
    return null;
  }

  const isFirstPage = currentPage <= 1;
  const isLastPage = currentPage >= totalPages;

  return (
    <div className={`pagination-container ${className}`.trim()}>
      <div className="pagination-meta">
        <span className="pagination-paginationMeta">
          Page {currentPage} of {totalPages}
        </span>
        <span className="pagination-rangeMeta">
          Showing {startItem} - {endItem} of{" "}
          {totalItems.toLocaleString("en-IN")} items
        </span>
      </div>

      <nav className="pagination-controls" aria-label="Pagination">
        <button
          type="button"
          className={`pagination-btn ${
            isFirstPage ? "pagination-btn--disabled" : ""
          }`.trim()}
          onClick={() => onPageChange(1)}
          disabled={isFirstPage}
        >
          Page 1
        </button>

        <button
          type="button"
          className={`pagination-btn pagination-prev ${
            isFirstPage ? "pagination-btn--disabled" : ""
          }`.trim()}
          onClick={() => onPageChange(currentPage - 1)}
          disabled={isFirstPage}
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M7.5 2.5L4 6L7.5 9.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>Previous</span>
        </button>

        <span className="pagination-currentPage">
          Page {currentPage} of {totalPages}
        </span>

        <button
          type="button"
          className={`pagination-btn pagination-next ${
            isLastPage ? "pagination-btn--disabled" : ""
          }`.trim()}
          onClick={() => onPageChange(currentPage + 1)}
          disabled={isLastPage}
        >
          <span>Next</span>
          <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M4.5 2.5L8 6L4.5 9.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </nav>

      {onItemsPerPageChange ? (
        <div className="pagination-pageSizeWrap">
          <label htmlFor="itemsPerPage" className="pagination-pageSizeLabel">
            Items per page
          </label>
          <select
            id="itemsPerPage"
            className="pagination-pageSizeSelect"
            value={itemsPerPage}
            onChange={(event) =>
              onItemsPerPageChange(Number(event.target.value))
            }
          >
            {itemsPerPageOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      ) : null}
    </div>
  );
};

export default Pagination;