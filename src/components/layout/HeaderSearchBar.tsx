import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from "react";
import { useNavigate } from "react-router-dom";
import { productService } from "../../services/productService";
import type { Product } from "../../types/product";
import {
  clearRecentSearches,
  getRecentSearches,
  saveRecentSearch,
} from "../../utils/recentSearchStorage";
import "./HeaderSearchBar.css";

type SearchSuggestionType = "PRODUCT" | "CATEGORY" | "BRAND" | "SUBCATEGORY";

interface SearchSuggestion {
  id: string;
  label: string;
  subtitle?: string;
  type: SearchSuggestionType;
  target: string;
}

/* ==========================================================================
   Inline SVG Icons
   ========================================================================== */

const SearchIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="11" cy="11" r="7" />
    <line x1="20" y1="20" x2="16.2" y2="16.2" />
  </svg>
);

const CloseIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const ClockIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="9" />
    <polyline points="12 7 12 12 15.5 14" />
  </svg>
);

const BoxIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M21 8.5l-9-5-9 5v7l9 5 9-5v-7z" />
    <polyline points="3.3 8.7 12 13.5 20.7 8.7" />
    <line x1="12" y1="13.5" x2="12" y2="20.5" />
  </svg>
);

const GridIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" />
  </svg>
);

const StoreIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M4 9l1.5-5h13L20 9" />
    <path d="M4 9a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 6 0" />
    <path d="M5 11.5V20h14v-8.5" />
    <line x1="10" y1="20" x2="10" y2="15" />
    <line x1="14" y1="20" x2="14" y2="15" />
  </svg>
);

const TagIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z" />
    <circle cx="8" cy="8" r="1.2" fill="currentColor" stroke="none" />
  </svg>
);

const renderSuggestionIcon = (type: SearchSuggestionType) => {
  switch (type) {
    case "PRODUCT":
      return <BoxIcon />;
    case "CATEGORY":
      return <GridIcon />;
    case "BRAND":
      return <StoreIcon />;
    case "SUBCATEGORY":
      return <TagIcon />;
    default:
      return <SearchIcon />;
  }
};

/* ==========================================================================
   Helpers
   ========================================================================== */

const getProductSubcategory = (product: Product): string => {
  return String(
    (product as Product & { subcategory?: string }).subcategory ?? "",
  );
};

const getProductColor = (product: Product): string => {
  return String(product.specifications?.Color ?? "");
};

const getProductIdealFor = (product: Product): string => {
  return String(product.specifications?.["Ideal For"] ?? "");
};

/* ==========================================================================
   Component
   ========================================================================== */

const HeaderSearchBar = () => {
  const navigate = useNavigate();
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listboxId = useId();

  const [products, setProducts] = useState<Product[]>([]);
  const [productLoadError, setProductLoadError] = useState<string>("");
  const [searchText, setSearchText] = useState<string>("");
  const [debouncedSearchText, setDebouncedSearchText] = useState<string>("");
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  // Lazy initializer avoids reading localStorage on every render
  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    getRecentSearches(),
  );

  // Guard state updates if the component unmounts before products finish loading
  useEffect(() => {
    let isMounted = true;

    const loadProducts = async (): Promise<void> => {
      try {
        const result = await productService.getProducts();
        if (isMounted) {
          setProducts(result);
          setProductLoadError("");
        }
      } catch {
        if (isMounted) {
          setProductLoadError(
            "Search suggestions are unavailable. Press Enter to search anyway.",
          );
        }
      }
    };

    void loadProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!searchText.trim()) {
      setDebouncedSearchText("");
      setIsSearching(false);
      return;
    }

    setIsSearching(true);

    const debounceTimer = window.setTimeout(() => {
      setDebouncedSearchText(searchText);
      setIsSearching(false);
    }, 300);

    return () => {
      window.clearTimeout(debounceTimer);
    };
  }, [searchText]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent): void => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const query = debouncedSearchText.trim().toLowerCase();

  const productSuggestions = useMemo<SearchSuggestion[]>(() => {
    if (!query) {
      return [];
    }

    return products
      .filter((product) => {
        const searchableText = [
          product.name,
          product.brand,
          product.category,
          product.sellerName ?? "",
          product.description,
          getProductSubcategory(product),
          getProductColor(product),
          getProductIdealFor(product),
        ]
          .join(" ")
          .toLowerCase();

        return searchableText.includes(query);
      })
      .slice(0, 6)
      .map((product) => ({
        id: `product-${product.id}`,
        label: product.name,
        subtitle: `${product.brand} • ${product.category}`,
        type: "PRODUCT",
        target: `/products/${product.id}`,
      }));
  }, [products, query]);

  const categorySuggestions = useMemo<SearchSuggestion[]>(() => {
    if (!query) {
      return [];
    }

    return Array.from(new Set(products.map((product) => product.category)))
      .filter((category) => category.toLowerCase().includes(query))
      .slice(0, 5)
      .map((category) => ({
        id: `category-${category}`,
        label: category,
        subtitle: "Category",
        type: "CATEGORY",
        target: `/categories/${encodeURIComponent(category)}`,
      }));
  }, [products, query]);

  const brandSuggestions = useMemo<SearchSuggestion[]>(() => {
    if (!query) {
      return [];
    }

    return Array.from(new Set(products.map((product) => product.brand)))
      .filter((brand) => brand.toLowerCase().includes(query))
      .slice(0, 5)
      .map((brand) => ({
        id: `brand-${brand}`,
        label: brand,
        subtitle: "Brand",
        type: "BRAND",
        target: `/products?search=${encodeURIComponent(brand)}`,
      }));
  }, [products, query]);

  const subcategorySuggestions = useMemo<SearchSuggestion[]>(() => {
    if (!query) {
      return [];
    }

    return Array.from(
      new Set(
        products
          .map((product) => getProductSubcategory(product))
          .filter(Boolean),
      ),
    )
      .filter((subcategory) => subcategory.toLowerCase().includes(query))
      .slice(0, 5)
      .map((subcategory) => ({
        id: `subcategory-${subcategory}`,
        label: subcategory,
        subtitle: "Collection",
        type: "SUBCATEGORY",
        target: `/products?search=${encodeURIComponent(subcategory)}`,
      }));
  }, [products, query]);

  const combinedSuggestions = useMemo<SearchSuggestion[]>(() => {
    return [
      ...productSuggestions,
      ...categorySuggestions,
      ...brandSuggestions,
      ...subcategorySuggestions,
    ];
  }, [
    productSuggestions,
    categorySuggestions,
    brandSuggestions,
    subcategorySuggestions,
  ]);

  // Direct O(1) offsets instead of calling findIndex inside .map()
  const categoryOffset = productSuggestions.length;
  const brandOffset = categoryOffset + categorySuggestions.length;
  const subcategoryOffset = brandOffset + brandSuggestions.length;

  // Reset highlighted index whenever results refresh or dropdown closes/opens
  useEffect(() => {
    setActiveIndex(-1);
  }, [debouncedSearchText, isOpen]);

  const activeOptionId =
    isOpen && !isSearching && activeIndex >= 0
      ? `${listboxId}-option-${activeIndex}`
      : undefined;

  // Keep the keyboard-highlighted option visible inside the scrollable dropdown
  useEffect(() => {
    if (!activeOptionId) {
      return;
    }

    const activeElement = document.getElementById(activeOptionId);
    activeElement?.scrollIntoView({ block: "nearest" });
  }, [activeOptionId]);

  const handleInputFocus = (): void => {
    setRecentSearches(getRecentSearches());
    setIsOpen(true);
  };

  const submitSearch = (overrideValue?: string): void => {
    const value = (overrideValue ?? searchText).trim();

    if (!value) {
      return;
    }

    saveRecentSearch(value);
    setRecentSearches(getRecentSearches());

    navigate(`/products?search=${encodeURIComponent(value)}`);
    setIsOpen(false);
  };

  const handleSuggestionClick = (suggestion: SearchSuggestion): void => {
    saveRecentSearch(suggestion.label);
    setRecentSearches(getRecentSearches());

    navigate(suggestion.target);
    setIsOpen(false);
  };

  const handleClearInput = (): void => {
    setSearchText("");
    setDebouncedSearchText("");
    setIsSearching(false);
    setRecentSearches(getRecentSearches());
    setActiveIndex(-1);

    inputRef.current?.focus();
  };

  const totalSuggestionsCount = useMemo(() => {
    if (isSearching) {
      return 0;
    }

    if (!query) {
      return recentSearches.length;
    }

    return combinedSuggestions.length;
  }, [isSearching, query, recentSearches.length, combinedSuggestions.length]);

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === "Escape") {
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();

      if (isSearching || activeIndex === -1) {
        submitSearch();
        return;
      }

      if (!query) {
        const selectedRecent = recentSearches[activeIndex];

        if (selectedRecent) {
          submitSearch(selectedRecent);
        }

        return;
      }

      const selectedSuggestion = combinedSuggestions[activeIndex];

      if (selectedSuggestion) {
        handleSuggestionClick(selectedSuggestion);
      }

      return;
    }

    if (isSearching) {
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
      }

      setActiveIndex((previousIndex) =>
        previousIndex < totalSuggestionsCount - 1
          ? previousIndex + 1
          : previousIndex,
      );

      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      setActiveIndex((previousIndex) =>
        previousIndex > -1 ? previousIndex - 1 : -1,
      );
    }
  };

  const renderSuggestionButton = (
    suggestion: SearchSuggestion,
    globalIndex: number,
  ) => (
    <button
      key={suggestion.id}
      id={`${listboxId}-option-${globalIndex}`}
      type="button"
      role="option"
      aria-selected={activeIndex === globalIndex}
      className={`mhsb-result${activeIndex === globalIndex ? " is-active" : ""}`}
      onClick={() => handleSuggestionClick(suggestion)}
    >
      <span className="mhsb-result-icon">
        {renderSuggestionIcon(suggestion.type)}
      </span>

      <span className="mhsb-result-copy">
        <span className="mhsb-result-label">{suggestion.label}</span>

        {suggestion.subtitle ? (
          <small className="mhsb-result-subtitle">{suggestion.subtitle}</small>
        ) : null}
      </span>
    </button>
  );

  return (
    <div className="mhsb-container" ref={wrapperRef}>
      <div className="mhsb-box">
        <span className="mhsb-search-icon">
          <SearchIcon />
        </span>

        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-label="Search products, brands and more"
          aria-autocomplete="list"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-activedescendant={activeOptionId}
          className="mhsb-input"
          placeholder="Search products, brands and more"
          value={searchText}
          onChange={(event: ChangeEvent<HTMLInputElement>) => {
            setSearchText(event.target.value);
            setIsOpen(true);
          }}
          onFocus={handleInputFocus}
          onKeyDown={handleKeyDown}
        />

        {searchText ? (
          <button
            type="button"
            className="mhsb-clear-btn"
            onClick={handleClearInput}
            aria-label="Clear search input"
          >
            <CloseIcon />
          </button>
        ) : null}
      </div>

      {isOpen ? (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Search suggestions"
          className="mhsb-dropdown"
        >
          {isSearching ? (
            <div className="mhsb-state">
              <div className="mhsb-spinner" role="status">
                <span className="mhsb-sr-only">Searching...</span>
              </div>
              <div>Searching catalog...</div>
            </div>
          ) : null}

          {!isSearching && !query && recentSearches.length > 0 ? (
            <div className="mhsb-section">
              <div className="mhsb-section-header">
                <strong className="mhsb-section-title">Recent Searches</strong>

                <button
                  type="button"
                  className="mhsb-clear-recent-btn"
                  onClick={() => {
                    clearRecentSearches();
                    setRecentSearches([]);
                    setActiveIndex(-1);
                  }}
                >
                  Clear
                </button>
              </div>

              {recentSearches.map((item, index) => (
                <button
                  key={item}
                  id={`${listboxId}-option-${index}`}
                  type="button"
                  role="option"
                  aria-selected={activeIndex === index}
                  className={`mhsb-result${activeIndex === index ? " is-active" : ""}`}
                  onClick={() => submitSearch(item)}
                >
                  <span className="mhsb-result-icon">
                    <ClockIcon />
                  </span>
                  <span className="mhsb-result-copy">
                    <span className="mhsb-result-label">{item}</span>
                  </span>
                </button>
              ))}
            </div>
          ) : null}

          {!isSearching && query && combinedSuggestions.length > 0 ? (
            <div className="mhsb-section">
              {productSuggestions.length > 0 ? (
                <div className="mhsb-group">
                  <strong className="mhsb-section-title">Products</strong>
                  {productSuggestions.map((suggestion, index) =>
                    renderSuggestionButton(suggestion, index),
                  )}
                </div>
              ) : null}

              {categorySuggestions.length > 0 ? (
                <div className="mhsb-group">
                  <strong className="mhsb-section-title">Categories</strong>
                  {categorySuggestions.map((suggestion, index) =>
                    renderSuggestionButton(suggestion, categoryOffset + index),
                  )}
                </div>
              ) : null}

              {brandSuggestions.length > 0 ? (
                <div className="mhsb-group">
                  <strong className="mhsb-section-title">Brands</strong>
                  {brandSuggestions.map((suggestion, index) =>
                    renderSuggestionButton(suggestion, brandOffset + index),
                  )}
                </div>
              ) : null}

              {subcategorySuggestions.length > 0 ? (
                <div className="mhsb-group">
                  <strong className="mhsb-section-title">Collections</strong>
                  {subcategorySuggestions.map((suggestion, index) =>
                    renderSuggestionButton(
                      suggestion,
                      subcategoryOffset + index,
                    ),
                  )}
                </div>
              ) : null}
            </div>
          ) : null}

          {!isSearching && query && combinedSuggestions.length === 0 ? (
            <div
              className={`mhsb-state${productLoadError ? " mhsb-state--error" : ""}`}
            >
              {productLoadError || `No recommendations match "${searchText}"`}
            </div>
          ) : null}

          {!isSearching && !query && recentSearches.length === 0 ? (
            <div className="mhsb-state">
              Start typing to search products, brands, categories, and
              collections.
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};

export default HeaderSearchBar;