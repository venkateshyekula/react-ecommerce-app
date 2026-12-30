import { useCallback, useEffect, useRef, useState } from "react";

import "./Pagination.css";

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
  variant?: "default" | "storefront";
}

const getPaginationItems = (
  currentPage: number,
  totalPages: number
): Array<number | "..."> => {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, "...", totalPages];
  }

  if (currentPage >= totalPages - 3) {
    return [
      1,
      "...",
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }

  return [
    1,
    "...",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "...",
    totalPages,
  ];
};

const Pagination = ({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  itemsPerPage = pageSize ?? 10,
  itemsPerPageOptions = [10, 20, 50],
  startItem = (currentPage - 1) * itemsPerPage + 1,
  endItem = Math.min(currentPage * itemsPerPage, totalItems),
  onPageChange,
  onItemsPerPageChange,
  className = "",
  variant = "default",
}: PaginationProps) => {
  const [isPageSizeOpen, setIsPageSizeOpen] = useState<boolean>(false);
  const [menuDirection, setMenuDirection] = useState<"down" | "up">("down");
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const updateMenuDirection = useCallback((): void => {
    if (!dropdownRef.current) {
      return;
    }

    const rect = dropdownRef.current.getBoundingClientRect();
    const estimatedMenuHeight = Math.min(
      itemsPerPageOptions.length * 36 + 12,
      220
    );
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;

    if (spaceBelow < estimatedMenuHeight && spaceAbove > spaceBelow) {
      setMenuDirection("up");
    } else {
      setMenuDirection("down");
    }
  }, [itemsPerPageOptions.length]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent): void => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsPageSizeOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        setIsPageSizeOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  useEffect(() => {
    if (!isPageSizeOpen) {
      return;
    }

    updateMenuDirection();

    window.addEventListener("scroll", updateMenuDirection, true);
    window.addEventListener("resize", updateMenuDirection);

    return () => {
      window.removeEventListener("scroll", updateMenuDirection, true);
      window.removeEventListener("resize", updateMenuDirection);
    };
  }, [isPageSizeOpen, updateMenuDirection]);

  const paginationItems = getPaginationItems(currentPage, totalPages);

  if (totalItems === 0 || totalPages <= 1) {
    return null;
  }

  if (variant === "storefront") {
    return (
      <div className={`myn-pgn-storefront ${className}`.trim()}>
        <nav
          className="myn-pgn-storefront-controls"
          aria-label="Product pagination"
        >
          <button
            type="button"
            className="myn-pgn-first"
            onClick={() => onPageChange(1)}
            disabled={currentPage === 1}
            aria-label="Go to first page"
          >
            <i className="bi bi-chevron-double-left" aria-hidden="true" />
            <span>Page 1</span>
          </button>

          <button
            type="button"
            className="myn-pgn-btn"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            <i className="bi bi-chevron-left" aria-hidden="true" />
            <span>Previous</span>
          </button>

          <span className="myn-pgn-status" aria-live="polite">
            Page {currentPage} of {totalPages}
          </span>

          <button
            type="button"
            className="myn-pgn-btn myn-pgn-next"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            <span>Next</span>
            <i className="bi bi-chevron-right" aria-hidden="true" />
          </button>
        </nav>
      </div>
    );
  }

  return (
    <div className={`myn-pgn-wrapper ${className}`.trim()}>
      <div className="myn-pgn-summary">
        Showing <strong>{startItem}</strong> – <strong>{endItem}</strong> of{" "}
        <strong>{totalItems}</strong> items
      </div>

      <div className="myn-pgn-right">
        {onItemsPerPageChange ? (
          <div className="myn-pgn-size-group">
            <span id="itemsPerPageLabel" className="myn-pgn-size-label">
              Items per page
            </span>

            <div className="myn-pgn-select" ref={dropdownRef}>
              <button
                id="itemsPerPage"
                type="button"
                className={`myn-pgn-select-trigger${
                  isPageSizeOpen ? " is-open" : ""
                }`}
                aria-labelledby="itemsPerPageLabel itemsPerPage"
                aria-haspopup="listbox"
                aria-expanded={isPageSizeOpen}
                onClick={() => {
                  if (!isPageSizeOpen) {
                    updateMenuDirection();
                  }
                  setIsPageSizeOpen((prev) => !prev);
                }}
              >
                <span>{itemsPerPage}</span>
                <i
                  className={`bi ${
                    isPageSizeOpen && menuDirection === "up"
                      ? "bi-chevron-up"
                      : "bi-chevron-down"
                  }`}
                  aria-hidden="true"
                />
              </button>

              {isPageSizeOpen ? (
                <ul
                  className={`myn-pgn-select-menu ${
                    menuDirection === "up" ? "is-up" : "is-down"
                  }`}
                  role="listbox"
                  aria-labelledby="itemsPerPageLabel"
                >
                  {itemsPerPageOptions.map((option) => {
                    const isSelected = option === itemsPerPage;

                    return (
                      <li
                        key={option}
                        role="option"
                        aria-selected={isSelected}
                      >
                        <button
                          type="button"
                          className={`myn-pgn-select-option${
                            isSelected ? " is-selected" : ""
                          }`}
                          onClick={() => {
                            onItemsPerPageChange(option);
                            setIsPageSizeOpen(false);
                          }}
                        >
                          {option}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </div>
          </div>
        ) : null}

        <nav aria-label="Table pagination">
          <ul className="myn-pgn-list">
            <li>
              <button
                type="button"
                className="myn-pgn-page-btn"
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
              >
                Previous
              </button>
            </li>

            {paginationItems.map((item, index) => {
              if (item === "...") {
                return (
                  <li key={`ellipsis-${index}`}>
                    <span className="myn-pgn-ellipsis">…</span>
                  </li>
                );
              }

              const isActive = currentPage === item;

              return (
                <li key={item}>
                  <button
                    type="button"
                    className={`myn-pgn-page-btn myn-pgn-num${
                      isActive ? " is-active" : ""
                    }`}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => onPageChange(item)}
                  >
                    {item}
                  </button>
                </li>
              );
            })}

            <li>
              <button
                type="button"
                className="myn-pgn-page-btn"
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                Next
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  );
};

export default Pagination;