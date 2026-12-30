import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent
} from "react";
import { useNavigate } from "react-router-dom";

import type { Product } from "../../types/product";
import {
  clearRecentSearches,
  getRecentSearches,
  saveRecentSearch
} from "../../utils/recentSearchStorage";

import "./discoveryToolsFlat.css";

/* ==========================================================================
   Inline SVG Icons
   ========================================================================== */

const SearchIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const CloseIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const ClockIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
    <path d="M3 3v5h5" />
    <path d="M12 7v5l3 2" />
  </svg>
);

const TagIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
    <line x1="7" y1="7" x2="7.01" y2="7" />
  </svg>
);

const GridIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="3" width="7" height="7" />
    <rect x="14" y="3" width="7" height="7" />
    <rect x="14" y="14" width="7" height="7" />
    <rect x="3" y="14" width="7" height="7" />
  </svg>
);

const ArrowRightIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

/* ==========================================================================
   Types & Constants
   ========================================================================== */

interface AdvancedSearchBoxProps {
  value: string;
  products: Product[];
  placeholder?: string;
  onChange: (value: string) => void;
}

const MAX_PRODUCT_SUGGESTIONS = 5;
const MAX_BRAND_SUGGESTIONS = 4;
const MAX_CATEGORY_SUGGESTIONS = 4;

/* ==========================================================================
   Advanced Search Box
   ========================================================================== */

const AdvancedSearchBox = ({
  value,
  products,
  placeholder = "Search products, brands, categories...",
  onChange
}: AdvancedSearchBoxProps) => {
  const navigate = useNavigate();
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    getRecentSearches()
  );

  const query = value.trim().toLowerCase();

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

  const productSuggestions = useMemo(() => {
    if (!query) return [];

    return products
      .filter(
        (product) =>
          product.name.toLowerCase().includes(query) ||
          product.brand.toLowerCase().includes(query) ||
          product.category.toLowerCase().includes(query) ||
          product.sellerName?.toLowerCase().includes(query)
      )
      .slice(0, MAX_PRODUCT_SUGGESTIONS);
  }, [products, query]);

  const brandSuggestions = useMemo(() => {
    if (!query) return [];

    return Array.from(new Set(products.map((product) => product.brand)))
      .filter((brand) => brand.toLowerCase().includes(query))
      .slice(0, MAX_BRAND_SUGGESTIONS);
  }, [products, query]);

  const categorySuggestions = useMemo(() => {
    if (!query) return [];

    return Array.from(new Set(products.map((product) => product.category)))
      .filter((category) => category.toLowerCase().includes(query))
      .slice(0, MAX_CATEGORY_SUGGESTIONS);
  }, [products, query]);

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>): void => {
    onChange(event.target.value);
    setIsOpen(true);
  };

  const handleSearchSubmit = (): void => {
    const searchText = value.trim();
    if (!searchText) return;

    saveRecentSearch(searchText);
    setRecentSearches(getRecentSearches());
    setIsOpen(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === "Enter") {
      handleSearchSubmit();
    }

    if (event.key === "Escape") {
      setIsOpen(false);
    }
  };

  const handleProductClick = (productId: string): void => {
    handleSearchSubmit();
    navigate(`/products/${productId}`);
  };

  const handleBrandClick = (brand: string): void => {
    onChange(brand);
    saveRecentSearch(brand);
    setRecentSearches(getRecentSearches());
    setIsOpen(false);
  };

  const handleCategoryClick = (category: string): void => {
    saveRecentSearch(category);
    setRecentSearches(getRecentSearches());
    setIsOpen(false);
    navigate(`/categories/${encodeURIComponent(category)}`);
  };

  const handleRecentSearchClick = (searchText: string): void => {
    onChange(searchText);
    setIsOpen(false);
  };

  const handleClearRecentSearches = (): void => {
    clearRecentSearches();
    setRecentSearches([]);
  };

  const shouldShowSuggestions =
    isOpen &&
    (Boolean(query) ||
      recentSearches.length > 0 ||
      productSuggestions.length > 0);

  return (
    <div className="masb-box" ref={wrapperRef}>
      <div className="masb-input-wrap">
        <span className="masb-search-icon">
          <SearchIcon />
        </span>

        <input
          type="text"
          className="masb-input"
          placeholder={placeholder}
          aria-label={placeholder}
          aria-expanded={shouldShowSuggestions}
          value={value}
          onChange={handleInputChange}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
        />

        {value ? (
          <button
            type="button"
            className="masb-clear-btn"
            onClick={() => {
              onChange("");
              setIsOpen(true);
            }}
            aria-label="Clear search"
          >
            <CloseIcon />
          </button>
        ) : null}
      </div>

      {shouldShowSuggestions ? (
        <div className="masb-dropdown">
          {!query && recentSearches.length > 0 ? (
            <div className="masb-section">
              <div className="masb-section-head">
                <h6 className="masb-section-title">Recent Searches</h6>

                <button
                  type="button"
                  className="masb-text-btn"
                  onClick={handleClearRecentSearches}
                >
                  Clear
                </button>
              </div>

              <div className="masb-chip-list">
                {recentSearches.map((searchText) => (
                  <button
                    key={searchText}
                    type="button"
                    className="masb-chip"
                    onClick={() => handleRecentSearchClick(searchText)}
                  >
                    <ClockIcon />
                    <span>{searchText}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {productSuggestions.length > 0 ? (
            <div className="masb-section">
              <h6 className="masb-section-title">Products</h6>

              <div className="masb-result-list">
                {productSuggestions.map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    className="masb-result"
                    onClick={() => handleProductClick(product.id)}
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="masb-result-thumb"
                      onError={(e) => {
                        e.currentTarget.src = "/placeholder-image.png";
                      }}
                    />

                    <span className="masb-result-copy">
                      <strong>{product.name}</strong>
                      <small>
                        {product.brand} • {product.category}
                      </small>
                    </span>

                    <span className="masb-result-arrow">
                      <ArrowRightIcon />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {brandSuggestions.length > 0 ? (
            <div className="masb-section">
              <h6 className="masb-section-title">Brands</h6>

              <div className="masb-chip-list">
                {brandSuggestions.map((brand) => (
                  <button
                    key={brand}
                    type="button"
                    className="masb-chip"
                    onClick={() => handleBrandClick(brand)}
                  >
                    <TagIcon />
                    <span>{brand}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {categorySuggestions.length > 0 ? (
            <div className="masb-section">
              <h6 className="masb-section-title">Categories</h6>

              <div className="masb-chip-list">
                {categorySuggestions.map((category) => (
                  <button
                    key={category}
                    type="button"
                    className="masb-chip"
                    onClick={() => handleCategoryClick(category)}
                  >
                    <GridIcon />
                    <span>{category}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {query &&
          productSuggestions.length === 0 &&
          brandSuggestions.length === 0 &&
          categorySuggestions.length === 0 ? (
            <div className="masb-section">
              <p className="masb-empty-msg">
                No suggestions found. Press Enter to search for{" "}
                <strong>{value}</strong>.
              </p>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};

export default AdvancedSearchBox;