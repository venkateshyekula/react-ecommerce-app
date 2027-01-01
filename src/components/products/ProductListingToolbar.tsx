import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react";

import type {
  ProductAttributeFacet,
  ProductFilters,
  ProductSortOption,
} from "../../types/product";

/* ==========================================================================
   Types
   ========================================================================== */

interface ProductListingToolbarProps {
  title: string;
  totalCount: number;
  filteredCount: number;
  sortBy: ProductFilters["sortBy"];
  onSortChange: (sortBy: ProductFilters["sortBy"]) => void;
  onOpenMobileFilters: () => void;
  attributeFacets?: ProductAttributeFacet[];
  selectedAttributes?: Record<string, string[]>;
  onToggleAttribute?: (facetKey: string, value: string) => void;
  onClearAttributeFacet?: (facetKey: string) => void;
  isExpandedMode?: boolean;
}

interface SortOption {
  value: ProductSortOption;
  label: string;
}

/* ==========================================================================
   Constants
   ========================================================================== */

const DEFAULT_VISIBLE_FACETS = 7;

const sortOptions: SortOption[] = [
  { value: "RELEVANCE", label: "Recommended" },
  { value: "DISCOUNT_HIGH_TO_LOW", label: "Better Discount" },
  { value: "PRICE_HIGH_TO_LOW", label: "Price: High to Low" },
  { value: "PRICE_LOW_TO_HIGH", label: "Price: Low to High" },
  { value: "RATING_HIGH_TO_LOW", label: "Customer Rating" },
  { value: "STOCK_HIGH_TO_LOW", label: "Availability" },
];

/* ==========================================================================
   Helpers
   ========================================================================== */

const getSortLabel = (sortValue: ProductFilters["sortBy"]): string => {
  return (
    sortOptions.find((option) => option.value === sortValue)?.label ??
    "Recommended"
  );
};

/* ==========================================================================
   Product Listing Toolbar Component (Myntra Horizontal Filters + ATSA Bar)
   ========================================================================== */

const ProductListingToolbar = ({
  title,
  totalCount,
  filteredCount,
  sortBy,
  onSortChange,
  onOpenMobileFilters,
  attributeFacets = [],
  selectedAttributes = {},
  onToggleAttribute,
  onClearAttributeFacet,
  isExpandedMode = true,
}: ProductListingToolbarProps) => {
  const sortDropdownRef = useRef<HTMLDivElement | null>(null);
  const sortMenuRef = useRef<HTMLUListElement | null>(null);
  const sortToggleRef = useRef<HTMLButtonElement | null>(null);
  const atsaContainerRef = useRef<HTMLDivElement | null>(null);

  const [isSortMenuOpen, setIsSortMenuOpen] = useState<boolean>(false);
  const [openFacetKey, setOpenFacetKey] = useState<string | null>(null);
  const [showAllFacets, setShowAllFacets] = useState<boolean>(false);

  const activeSortLabel = getSortLabel(sortBy);

  const orderedFacets = useMemo<ProductAttributeFacet[]>(() => {
    if (!isExpandedMode) return attributeFacets;
    return [...attributeFacets].sort((first, second) =>
      first.label.localeCompare(second.label),
    );
  }, [attributeFacets, isExpandedMode]);

  const visibleFacets = showAllFacets
    ? orderedFacets
    : orderedFacets.slice(0, DEFAULT_VISIBLE_FACETS);
  const hiddenFacetCount = Math.max(
    orderedFacets.length - visibleFacets.length,
    0,
  );

  const openFacet = orderedFacets.find((facet) => facet.key === openFacetKey);

  /* ---------------- Reset ATSA Tray When Facets Hide/Change ---------------- */
  useEffect(() => {
    if (!isExpandedMode) {
      setShowAllFacets(false);
    }

    if (orderedFacets.length === 0) {
      setOpenFacetKey(null);
      setShowAllFacets(false);
      return;
    }

    if (
      openFacetKey &&
      !orderedFacets.some((facet) => facet.key === openFacetKey)
    ) {
      setOpenFacetKey(null);
    }
  }, [orderedFacets, openFacetKey, isExpandedMode]);

  /* ---------------- Close Sort Dropdown ---------------- */
  useEffect(() => {
    if (!isSortMenuOpen) return;

    const handleDocumentMouseDown = (event: globalThis.MouseEvent): void => {
      const clickedNode = event.target as Node;
      if (!sortDropdownRef.current?.contains(clickedNode)) {
        setIsSortMenuOpen(false);
      }
    };

    const handleDocumentKeyDown = (event: globalThis.KeyboardEvent): void => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setIsSortMenuOpen(false);
      window.requestAnimationFrame(() => {
        sortToggleRef.current?.focus();
      });
    };

    document.addEventListener("mousedown", handleDocumentMouseDown);
    document.addEventListener("keydown", handleDocumentKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleDocumentMouseDown);
      document.removeEventListener("keydown", handleDocumentKeyDown);
    };
  }, [isSortMenuOpen]);

  /* ---------------- Close ATSA Attribute Tray ---------------- */
  useEffect(() => {
    if (!openFacetKey) return;

    const handleOutsideClick = (event: globalThis.MouseEvent): void => {
      if (!atsaContainerRef.current?.contains(event.target as Node)) {
        setOpenFacetKey(null);
      }
    };

    const handleEscape = (event: globalThis.KeyboardEvent): void => {
      if (event.key === "Escape") {
        setOpenFacetKey(null);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [openFacetKey]);

  const focusSortOptionAtIndex = (index: number): void => {
    const sortButtons =
      sortMenuRef.current?.querySelectorAll<HTMLButtonElement>(
        '[role="menuitemradio"]',
      );
    sortButtons?.[index]?.focus();
  };

  const openSortMenu = (focusOption: boolean): void => {
    setOpenFacetKey(null);
    setIsSortMenuOpen(true);

    if (!focusOption) return;

    const activeIndex = Math.max(
      0,
      sortOptions.findIndex((option) => option.value === sortBy),
    );

    window.requestAnimationFrame(() => {
      focusSortOptionAtIndex(activeIndex);
    });
  };

  const closeSortMenu = (restoreFocus = false): void => {
    setIsSortMenuOpen(false);

    if (restoreFocus) {
      window.requestAnimationFrame(() => {
        sortToggleRef.current?.focus();
      });
    }
  };

  const handleSortToggleClick = (): void => {
    if (isSortMenuOpen) {
      closeSortMenu();
      return;
    }
    openSortMenu(false);
  };

  const handleSortToggleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
  ): void => {
    switch (event.key) {
      case "ArrowDown":
      case "Enter":
      case " ":
        event.preventDefault();
        openSortMenu(true);
        break;
      case "ArrowUp":
        event.preventDefault();
        setIsSortMenuOpen(true);
        window.requestAnimationFrame(() => {
          focusSortOptionAtIndex(sortOptions.length - 1);
        });
        break;
      default:
        break;
    }
  };

  const handleSortSelection = (sortValue: ProductFilters["sortBy"]): void => {
    onSortChange(sortValue);
    closeSortMenu(true);
  };

  const handleSortOptionKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    currentIndex: number,
  ): void => {
    let nextIndex = currentIndex;

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        nextIndex =
          currentIndex === sortOptions.length - 1 ? 0 : currentIndex + 1;
        break;
      case "ArrowUp":
        event.preventDefault();
        nextIndex =
          currentIndex === 0 ? sortOptions.length - 1 : currentIndex - 1;
        break;
      case "Home":
        event.preventDefault();
        nextIndex = 0;
        break;
      case "End":
        event.preventDefault();
        nextIndex = sortOptions.length - 1;
        break;
      case "Tab":
        closeSortMenu();
        return;
      default:
        return;
    }

    focusSortOptionAtIndex(nextIndex);
  };

  const handleSortMenuClick = (event: MouseEvent<HTMLUListElement>): void => {
    event.stopPropagation();
  };

  const handleFacetToggle = (facetKey: string): void => {
    setIsSortMenuOpen(false);
    setOpenFacetKey((previousKey) =>
      previousKey === facetKey ? null : facetKey,
    );
  };

  return (
    <section
      ref={atsaContainerRef}
      className="horizontal-filters-base"
      aria-label={`${title} toolbar showing ${filteredCount} of ${totalCount} items`}
    >
      <div className="horizontal-filters-topRow">
        {/* Dynamic Attribute Filter Chips (atsa-base) */}
        <div className="atsa-base">
          {orderedFacets.length > 0 ? (
            <ul className="atsa-filters">
              {visibleFacets.map((facet) => {
                const selectedCount = selectedAttributes[facet.key]?.length ?? 0;
                const isOpen = openFacetKey === facet.key;
                const isActive = selectedCount > 0;

                return (
                  <li key={facet.key}>
                    <button
                      type="button"
                      className={[
                        "atsa-filterBtn",
                        isActive ? "atsa-filterBtn--active" : "",
                        isOpen ? "atsa-filterBtn--open" : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      onClick={() => handleFacetToggle(facet.key)}
                      aria-expanded={isOpen}
                    >
                      <h4 className="atsa-title">{facet.label}</h4>
                      {selectedCount > 0 ? (
                        <span className="atsa-badgeCount">{selectedCount}</span>
                      ) : null}
                      <span className="atsa-chevron" aria-hidden="true">
                        <svg
                          width="11"
                          height="11"
                          viewBox="0 0 12 12"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M2.5 4.5L6 8L9.5 4.5"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </span>
                    </button>
                  </li>
                );
              })}

              {hiddenFacetCount > 0 ? (
                <li className="atsa-moreItem">
                  <button
                    type="button"
                    className="atsa-more"
                    onClick={() => setShowAllFacets(true)}
                  >
                    + {hiddenFacetCount} more
                  </button>
                </li>
              ) : showAllFacets &&
                orderedFacets.length > DEFAULT_VISIBLE_FACETS ? (
                <li className="atsa-moreItem">
                  <button
                    type="button"
                    className="atsa-more atsa-more--less"
                    onClick={() => setShowAllFacets(false)}
                  >
                    Show less
                  </button>
                </li>
              ) : null}
            </ul>
          ) : null}
        </div>

        {/* Right Controls */}
        <div className="horizontal-filters-controls">
          <button
            type="button"
            className="horizontal-filters-mobileBtn"
            onClick={onOpenMobileFilters}
            aria-label="Open product filters"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M2 3H14L9.5 8.5V13L6.5 11.5V8.5L2 3Z"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </svg>
            <span>Filters</span>
          </button>

          {/* Sort Dropdown */}
          <div
            ref={sortDropdownRef}
            className={`horizontal-filters-sortContainer ${
              isSortMenuOpen ? "horizontal-filters-sortContainer--open" : ""
            }`.trim()}
            onMouseEnter={() => openSortMenu(false)}
            onMouseLeave={() => closeSortMenu()}
          >
            <button
              ref={sortToggleRef}
              type="button"
              id="product-listing-sort-toggle"
              className="sort-sortBy"
              aria-haspopup="menu"
              aria-expanded={isSortMenuOpen}
              aria-controls="product-listing-sort-menu"
              onClick={handleSortToggleClick}
              onKeyDown={handleSortToggleKeyDown}
            >
              <span>
                <span className="sort-prefix">Sort by :</span>
                <span className="sort-selectedLabel">{activeSortLabel}</span>
              </span>
              <span className="sort-downArrow" aria-hidden="true">
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M2.5 4.5L6 8L9.5 4.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </button>

            <ul
              ref={sortMenuRef}
              id="product-listing-sort-menu"
              className={`sort-list ${
                isSortMenuOpen ? "sort-list--open" : ""
              }`.trim()}
              role="menu"
              aria-labelledby="product-listing-sort-toggle"
              onClick={handleSortMenuClick}
            >
              {sortOptions.map((option, index) => {
                const isSelected = option.value === sortBy;

                return (
                  <li key={option.value} role="none">
                    <button
                      type="button"
                      role="menuitemradio"
                      className={`sort-label ${
                        isSelected ? "sort-label--active" : ""
                      }`.trim()}
                      aria-checked={isSelected}
                      tabIndex={isSortMenuOpen && isSelected ? 0 : -1}
                      onClick={() => handleSortSelection(option.value)}
                      onKeyDown={(event) =>
                        handleSortOptionKeyDown(event, index)
                      }
                    >
                      <span>{option.label}</span>
                      {isSelected ? (
                        <span className="sort-checkIcon" aria-hidden="true">
                          <svg
                            width="13"
                            height="13"
                            viewBox="0 0 16 16"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              d="M3 8.5L6.5 12L13 4"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </span>
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>

      {/* Expandable Attribute Options Tray (atsa-atsaFiltersOptionCtn) */}
      {openFacet ? (
        <div className="atsa-atsaFiltersOptionCtn">
          {(selectedAttributes[openFacet.key]?.length ?? 0) > 0 &&
          onClearAttributeFacet ? (
            <div className="atsa-valuesHeader">
              <button
                type="button"
                className="atsa-clearFacetBtn"
                onClick={() => onClearAttributeFacet(openFacet.key)}
              >
                Clear {openFacet.label}
              </button>
            </div>
          ) : null}

          <ul className="atsa-values">
            {openFacet.options.map((option) => {
              const isChecked =
                selectedAttributes[openFacet.key]?.includes(option.value) ??
                false;

              return (
                <li className="atsa-valueItem" key={option.value}>
                  <label className="common-customCheckbox atsa-valueLabel">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() =>
                        onToggleAttribute?.(openFacet.key, option.value)
                      }
                    />
                    <span className="common-checkboxIndicator" />
                    <span>{option.value}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </section>
  );
};

export default ProductListingToolbar;