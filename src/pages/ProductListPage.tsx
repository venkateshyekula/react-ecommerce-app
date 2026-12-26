import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type MouseEvent,
} from "react";
import { Link, useSearchParams } from "react-router-dom";

import Loader from "../components/common/Loader";
import Pagination from "../components/common/Pagination";
import ProductAppliedFilters from "../components/products/ProductAppliedFilters";
import ProductCard from "../components/products/ProductCard";
import ProductFilter from "../components/products/ProductFilter";
import ProductListingToolbar from "../components/products/ProductListingToolbar";

import { usePagination } from "../hooks/usePagination";

import { productService } from "../services/productService";

import type {
  Product,
  ProductAttributeFacet,
  ProductCategory,
  ProductFilters,
} from "../types/product";

import { getDiscountedPrice } from "../utils/currencyFormatter";
import { getProductFiltersFromSearchParams } from "../utils/productFilterUrl";

import "../styles/products.css";

/* ==========================================================================
   Constants
   ========================================================================== */

const DEFAULT_ITEMS_PER_PAGE = 12;
const DEFAULT_MAXIMUM_PRICE = 100000;

/* Prioritized facet order matching products_1.txt & products.txt */
const PREFERRED_FACET_ORDER = [
  "Bundles",
  "Country of Origin",
  "Size",
  "Add-Ons",
  "Collar",
  "Craft",
  "Fabrics",
  "Fabric",
  "Fashion Trends",
  "Fit",
  "Pattern",
  "Sleeve Length",
  "Occasion",
  "Material",
  "Ideal For",
];

const SIZE_SORT_ORDER = [
  "XXS",
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "XXL",
  "2XL",
  "3XL",
  "4XL",
  "5XL",
  "6XL",
  "7XL",
  "FREE SIZE",
  "ONE SIZE",
];

const compareSizeValues = (a: string, b: string): number => {
  const upperA = a.trim().toUpperCase();
  const upperB = b.trim().toUpperCase();
  const indexA = SIZE_SORT_ORDER.indexOf(upperA);
  const indexB = SIZE_SORT_ORDER.indexOf(upperB);

  if (indexA !== -1 && indexB !== -1) return indexA - indexB;
  if (indexA !== -1) return -1;
  if (indexB !== -1) return 1;

  const numA = Number(upperA.replace(/[^0-9.]/g, ""));
  const numB = Number(upperB.replace(/[^0-9.]/g, ""));
  if (!Number.isNaN(numA) && !Number.isNaN(numB) && numA !== numB) {
    return numA - numB;
  }

  return a.localeCompare(b);
};

/* Spec keys already covered by dedicated sidebar filters */
const EXCLUDED_FACET_KEYS = new Set(["color", "colour"]);

/* ==========================================================================
   Product Helpers
   ========================================================================== */

const getProductSearchableText = (product: Product): string => {
  const subcategory = product.subcategory ?? "";
  const color = product.specifications?.Color ?? "";
  const idealFor = product.specifications?.["Ideal For"] ?? "";

  return [
    product.name,
    product.brand,
    product.category,
    subcategory,
    product.sellerName,
    product.description,
    color,
    idealFor,
    product.countryOfOrigin ?? "",
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
};

const getProductGender = (product: Product): string => {
  const searchableText = getProductSearchableText(product);

  if (/\bboys?\b/i.test(searchableText)) return "Boys";
  if (/\bgirls?\b/i.test(searchableText)) return "Girls";
  if (/\bwomen\b|\bwoman\b/i.test(searchableText)) return "Women";
  if (/\bmen\b|\bman\b/i.test(searchableText)) return "Men";

  return "";
};

const getProductColor = (product: Product): string => {
  return String(product.specifications?.Color ?? "").trim();
};

const getProductSellingPrice = (product: Product): number => {
  return getDiscountedPrice(product.price, product.discount);
};

const getProductAttributeValues = (
  product: Product,
): Record<string, string[]> => {
  const values: Record<string, string[]> = {};

  if (product.countryOfOrigin?.trim()) {
    values["Country of Origin"] = [product.countryOfOrigin.trim()];
  }

  const sizes = (product.sizeOptions ?? [])
    .map((option) => {
      if (typeof option === "string") return option.trim();
      if (option.available === false) return "";
      if (typeof option.stock === "number" && option.stock <= 0) return "";
      return option.size.trim();
    })
    .filter(Boolean);

  if (sizes.length > 0) {
    values["Size"] = Array.from(new Set(sizes));
  }

  Object.entries(product.specifications ?? {}).forEach(([rawKey, rawValue]) => {
    const key = rawKey.trim();
    const value = String(rawValue ?? "").trim();
    if (!key || !value) return;
    if (EXCLUDED_FACET_KEYS.has(key.toLowerCase())) return;
    values[key] = [value];
  });

  return values;
};

/* ==========================================================================
   Filter Helpers
   ========================================================================== */

const createInitialFilters = (searchText = ""): ProductFilters => {
  return {
    searchText,
    gender: "",
    category: "",
    brand: "",
    color: "",
    priceRange: "",
    priceMin: 0,
    priceMax: DEFAULT_MAXIMUM_PRICE,
    rating: "",
    discount: "",
    availability: "",
    sortBy: "RELEVANCE",
    countryOfOrigin: "",
    attributes: {},
  };
};

/* ==========================================================================
   Product List Page (Myntra Exact Layout, Zero Bootstrap Classes)
   ========================================================================== */

const ProductListPage = () => {
  const [searchParams] = useSearchParams();

  const [products, setProducts] = useState<Product[]>([]);

  const [filters, setFilters] = useState<ProductFilters>(() => {
    const globalSearch = searchParams.get("search") ?? "";

    return getProductFiltersFromSearchParams(
      searchParams,
      createInitialFilters(globalSearch),
    );
  });

  const [selectedAttributes, setSelectedAttributes] = useState<
    Record<string, string[]>
  >({});

  const [itemsPerPage, setItemsPerPage] = useState<number>(
    DEFAULT_ITEMS_PER_PAGE,
  );
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>("");

  /* ---------------- Synchronize URL Filters ---------------- */
  useEffect(() => {
    const globalSearch = searchParams.get("search") ?? "";

    setFilters(
      getProductFiltersFromSearchParams(
        searchParams,
        createInitialFilters(globalSearch),
      ),
    );
  }, [searchParams]);

  /* ---------------- Load Products ---------------- */
  useEffect(() => {
    let isMounted = true;

    const loadProducts = async (): Promise<void> => {
      try {
        setIsLoading(true);
        setErrorMessage("");

        const productList = await productService.getProducts();

        if (!isMounted) return;
        setProducts(productList);
      } catch {
        if (!isMounted) return;

        setProducts([]);
        setErrorMessage(
          "Unable to load products. Please make sure JSON Server is running.",
        );
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void loadProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  /* ---------------- Mobile Filter Drawer Lock ---------------- */
  useEffect(() => {
    if (!isMobileFilterOpen) return;

    const previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event: globalThis.KeyboardEvent): void => {
      if (event.key === "Escape") {
        setIsMobileFilterOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isMobileFilterOpen]);

  /* ---------------- Filter Options ---------------- */
  const categories = useMemo<ProductCategory[]>(() => {
    return Array.from(
      new Set(products.map((product) => product.category)),
    ).sort((first, second) => first.localeCompare(second));
  }, [products]);

  const brands = useMemo<string[]>(() => {
    return Array.from(
      new Set(products.map((product) => product.brand.trim()).filter(Boolean)),
    ).sort((first, second) => first.localeCompare(second));
  }, [products]);

  /* ---------------- Base Filtered Products (Before Attribute Facets) ---------------- */
  const baseFilteredProducts = useMemo<Product[]>(() => {
    const normalizedSearchText = filters.searchText.trim().toLowerCase();

    return products.filter((product) => {
      const sellingPrice = getProductSellingPrice(product);

      const matchesSearch =
        !normalizedSearchText ||
        getProductSearchableText(product).includes(normalizedSearchText);

      const matchesGender =
        !filters.gender || getProductGender(product) === filters.gender;

      const matchesCategory =
        !filters.category || product.category === filters.category;

      const matchesBrand = !filters.brand || product.brand === filters.brand;

      const matchesColor =
        !filters.color ||
        getProductColor(product).toLowerCase() === filters.color.toLowerCase();

      const matchesPrice =
        sellingPrice >= filters.priceMin && sellingPrice <= filters.priceMax;

      const matchesRating =
        !filters.rating ||
        (filters.rating === "ABOVE_5" && product.rating >= 5) ||
        (filters.rating === "ABOVE_4" && product.rating >= 4) ||
        (filters.rating === "ABOVE_3" && product.rating >= 3) ||
        (filters.rating === "ABOVE_2" && product.rating >= 2);

      const matchesDiscount =
        !filters.discount ||
        Number(filters.discount.replace("ABOVE_", "")) <= product.discount;

      const matchesAvailability =
        !filters.availability ||
        (filters.availability === "IN_STOCK" && product.stock > 0) ||
        (filters.availability === "OUT_OF_STOCK" && product.stock <= 0);

      return (
        matchesSearch &&
        matchesGender &&
        matchesCategory &&
        matchesBrand &&
        matchesColor &&
        matchesPrice &&
        matchesRating &&
        matchesDiscount &&
        matchesAvailability
      );
    });
  }, [filters, products]);

  /* ---------------- Show ATSA Attributes Only When a Category Is Selected ---------------- */
  const hasSelectedCategory = Boolean(filters.category);

  /* Clear stale attribute selections when category changes or is cleared */
  useEffect(() => {
    setSelectedAttributes({});
  }, [filters.category]);

  /* ---------------- Dynamic ATSA Attribute Facets ---------------- */
  const attributeFacets = useMemo<ProductAttributeFacet[]>(() => {
    if (!hasSelectedCategory) return [];

    const facetMap = new Map<string, Map<string, number>>();

    baseFilteredProducts.forEach((product) => {
      const attrs = getProductAttributeValues(product);

      Object.entries(attrs).forEach(([key, attrValues]) => {
        if (!facetMap.has(key)) {
          facetMap.set(key, new Map<string, number>());
        }
        const valueCounts = facetMap.get(key)!;
        attrValues.forEach((value) => {
          valueCounts.set(value, (valueCounts.get(value) ?? 0) + 1);
        });
      });
    });

    const facets: ProductAttributeFacet[] = Array.from(facetMap.entries())
      .map(([key, valueCounts]) => ({
        key,
        label: key,
        options: Array.from(valueCounts.entries())
          .map(([value, count]) => ({ value, count }))
          .sort((a, b) =>
            key === "Size"
              ? compareSizeValues(a.value, b.value)
              : b.count - a.count || a.value.localeCompare(b.value),
          ),
      }))
      .filter((facet) => facet.options.length > 0);

    facets.sort((a, b) => {
      const indexA = PREFERRED_FACET_ORDER.findIndex(
        (name) => name.toLowerCase() === a.label.toLowerCase(),
      );
      const indexB = PREFERRED_FACET_ORDER.findIndex(
        (name) => name.toLowerCase() === b.label.toLowerCase(),
      );

      if (indexA !== -1 && indexB !== -1) return indexA - indexB;
      if (indexA !== -1) return -1;
      if (indexB !== -1) return 1;
      return a.label.localeCompare(b.label);
    });

    return facets;
  }, [hasSelectedCategory, baseFilteredProducts]);

  /* ---------------- Filtered & Sorted Products ---------------- */
  const filteredProducts = useMemo<Product[]>(() => {
    const activeEntries = hasSelectedCategory
      ? Object.entries(selectedAttributes).filter(
          ([, values]) => values.length > 0,
        )
      : [];

    const filtered =
      activeEntries.length === 0
        ? baseFilteredProducts
        : baseFilteredProducts.filter((product) => {
            const attrs = getProductAttributeValues(product);

            return activeEntries.every(([key, allowedValues]) => {
              const productValues = attrs[key];
              return Boolean(
                productValues &&
                  productValues.some((val) => allowedValues.includes(val)),
              );
            });
          });

    return [...filtered].sort((firstProduct, secondProduct) => {
      const firstSellingPrice = getProductSellingPrice(firstProduct);
      const secondSellingPrice = getProductSellingPrice(secondProduct);

      switch (filters.sortBy) {
        case "PRICE_LOW_TO_HIGH":
          return firstSellingPrice - secondSellingPrice;
        case "PRICE_HIGH_TO_LOW":
          return secondSellingPrice - firstSellingPrice;
        case "RATING_HIGH_TO_LOW":
          return secondProduct.rating - firstProduct.rating;
        case "DISCOUNT_HIGH_TO_LOW":
          return secondProduct.discount - firstProduct.discount;
        case "STOCK_HIGH_TO_LOW":
          return secondProduct.stock - firstProduct.stock;
        case "RELEVANCE":
        default:
          return 0;
      }
    });
  }, [hasSelectedCategory, baseFilteredProducts, selectedAttributes, filters.sortBy]);

  /* ---------------- Pagination ---------------- */
  const {
    currentPage,
    totalPages,
    startItem,
    endItem,
    paginatedItems,
    setCurrentPage,
    resetPage,
  } = usePagination<Product>({
    items: filteredProducts,
    itemsPerPage,
  });

  /* ---------------- Handlers ---------------- */
  const handleFilterChange = useCallback(
    <K extends keyof ProductFilters>(key: K, value: ProductFilters[K]): void => {
      setFilters((previousFilters) => {
        const nextFilters: ProductFilters = {
          ...previousFilters,
          [key]: value,
        };

        if (key === "priceMin" && typeof value === "number") {
          nextFilters.priceMin = Math.max(
            0,
            Math.min(value, previousFilters.priceMax),
          );
          nextFilters.priceRange = "";
        }

        if (key === "priceMax" && typeof value === "number") {
          nextFilters.priceMax = Math.max(value, previousFilters.priceMin);
          nextFilters.priceRange = "";
        }

        return nextFilters;
      });

      resetPage();
    },
    [resetPage],
  );

  const handleToggleAttribute = useCallback(
    (facetKey: string, value: string): void => {
      setSelectedAttributes((previous) => {
        const currentValues = previous[facetKey] ?? [];
        const exists = currentValues.includes(value);
        const nextValues = exists
          ? currentValues.filter((item) => item !== value)
          : [...currentValues, value];

        const updated = { ...previous };
        if (nextValues.length === 0) {
          delete updated[facetKey];
        } else {
          updated[facetKey] = nextValues;
        }
        return updated;
      });

      resetPage();
    },
    [resetPage],
  );

  const handleClearAttributeFacet = useCallback(
    (facetKey: string): void => {
      setSelectedAttributes((previous) => {
        const updated = { ...previous };
        delete updated[facetKey];
        return updated;
      });

      resetPage();
    },
    [resetPage],
  );

  const handleClearFilters = useCallback((): void => {
    const globalSearch = searchParams.get("search") ?? "";
    setFilters(createInitialFilters(globalSearch));
    setSelectedAttributes({});
    resetPage();
  }, [searchParams, resetPage]);

  const handleItemsPerPageChange = (newItemsPerPage: number): void => {
    setItemsPerPage(newItemsPerPage);
    resetPage();
  };

  const handleMobileBackdropClick = (
    event: MouseEvent<HTMLDivElement>,
  ): void => {
    if (event.target === event.currentTarget) {
      setIsMobileFilterOpen(false);
    }
  };

  const selectedAttributeChips = useMemo(() => {
    if (!hasSelectedCategory) return [];
    const chips: Array<{ key: string; value: string }> = [];
    Object.entries(selectedAttributes).forEach(([key, values]) => {
      values.forEach((value) => {
        chips.push({ key, value });
      });
    });
    return chips;
  }, [hasSelectedCategory, selectedAttributes]);

  const pageTitle = filters.category || filters.searchText || "All Products";

  /* ---------------- Render ---------------- */
  return (
    <main className="search-base">
      {/* Breadcrumbs */}
      <nav className="breadcrumbs-base" aria-label="Breadcrumb">
        <ul className="breadcrumbs-list">
          <li className="breadcrumbs-item">
            <Link to="/" className="breadcrumbs-crumb">
              Home
            </Link>
            <span className="breadcrumbs-separator" aria-hidden="true">
              /
            </span>
          </li>

          {filters.category ? (
            <>
              <li className="breadcrumbs-item">
                <Link to="/products" className="breadcrumbs-crumb">
                  Products
                </Link>
                <span className="breadcrumbs-separator" aria-hidden="true">
                  /
                </span>
              </li>
              <li className="breadcrumbs-item">
                <span className="breadcrumbs-crumb breadcrumbs-crumb--current">
                  {filters.category}
                </span>
              </li>
            </>
          ) : (
            <li className="breadcrumbs-item">
              <span className="breadcrumbs-crumb breadcrumbs-crumb--current">
                Products
              </span>
            </li>
          )}
        </ul>
      </nav>

      {/* Title & Item Count */}
      <div className="title-container">
        <h1 className="title-title">{pageTitle}</h1>
        {!isLoading && !errorMessage ? (
          <span className="title-count">
            - {filteredProducts.length.toLocaleString("en-IN")}{" "}
            {filteredProducts.length === 1 ? "item" : "items"}
          </span>
        ) : null}
      </div>

      {/* Main Workspace */}
      <div className="search-workspace">
        {isLoading ? <Loader message="Loading products..." /> : null}

        {!isLoading && errorMessage ? (
          <div className="search-statusBox search-statusBox--error" role="alert">
            <p className="search-statusText">{errorMessage}</p>
            <button
              type="button"
              className="search-primaryBtn"
              onClick={() => window.location.reload()}
            >
              Retry
            </button>
          </div>
        ) : null}

        {!isLoading && !errorMessage ? (
          <div className="row-base search-page-row">
            {/* Desktop Left Filter Sidebar */}
            <div className="search-leftContainer column-base">
              <div className="search-stickyFilters">
                <ProductFilter
                  filters={filters}
                  categories={categories}
                  brands={brands}
                  products={products}
                  onFilterChange={handleFilterChange}
                  onClearFilters={handleClearFilters}
                />
              </div>
            </div>

            {/* Right Results Container */}
            <div
              className="search-rightContainer column-base"
              id="desktopSearchResults"
            >
              <ProductListingToolbar
                title={pageTitle}
                totalCount={products.length}
                filteredCount={filteredProducts.length}
                sortBy={filters.sortBy}
                onSortChange={(sortBy) => handleFilterChange("sortBy", sortBy)}
                onOpenMobileFilters={() => setIsMobileFilterOpen(true)}
                attributeFacets={attributeFacets}
                selectedAttributes={selectedAttributes}
                onToggleAttribute={handleToggleAttribute}
                onClearAttributeFacet={handleClearAttributeFacet}
              />

              <ProductAppliedFilters
                filters={filters}
                onFilterChange={handleFilterChange}
                onClearFilters={handleClearFilters}
              />

              {selectedAttributeChips.length > 0 ? (
                <div className="filter-summary-selectedFilterContainer">
                  <ul className="filter-summary-filterList">
                    {selectedAttributeChips.map((chip) => (
                      <li key={`${chip.key}-${chip.value}`}>
                        <button
                          type="button"
                          className="filter-summary-filter"
                          onClick={() =>
                            handleToggleAttribute(chip.key, chip.value)
                          }
                          aria-label={`Remove ${chip.key}: ${chip.value}`}
                        >
                          <span>
                            {chip.key}: {chip.value}
                          </span>
                          <span
                            className="filter-summary-removeIcon"
                            aria-hidden="true"
                          >
                            <svg
                              width="10"
                              height="10"
                              viewBox="0 0 12 12"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M9 3L3 9M3 3L9 9"
                                stroke="currentColor"
                                strokeWidth="1.6"
                                strokeLinecap="round"
                              />
                            </svg>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {filteredProducts.length === 0 ? (
                <div className="search-statusBox">
                  <p className="search-statusText">
                    No products match your active selection criteria.
                  </p>
                  <button
                    type="button"
                    className="search-primaryBtn"
                    onClick={handleClearFilters}
                  >
                    Clear Filters
                  </button>
                </div>
              ) : (
                <div className="search-searchProductsContainer">
                  <ul className="results-base">
                    {paginatedItems.map((productItem, index) => (
                      <li key={`${productItem.id}-${index}`}>
                        <ProductCard product={productItem} />
                      </li>
                    ))}
                  </ul>

                  <div className="results-showMoreContainer">
                    <Pagination
                      currentPage={currentPage}
                      totalPages={totalPages}
                      totalItems={filteredProducts.length}
                      startItem={startItem}
                      endItem={endItem}
                      itemsPerPage={itemsPerPage}
                      itemsPerPageOptions={[12, 24, 36, 48]}
                      onPageChange={setCurrentPage}
                      onItemsPerPageChange={handleItemsPerPageChange}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </div>

      {/* Mobile Filters Drawer */}
      {isMobileFilterOpen ? (
        <div
          className="mobile-filter-overlay"
          role="presentation"
          onMouseDown={handleMobileBackdropClick}
        >
          <aside
            className="mobile-filter-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-product-filter-title"
          >
            <div className="mobile-filter-header">
              <h2
                id="mobile-product-filter-title"
                className="mobile-filter-title"
              >
                Filters
              </h2>

              <button
                type="button"
                className="mobile-filter-closeBtn"
                onClick={() => setIsMobileFilterOpen(false)}
                aria-label="Close filters"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 14 14"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M10.5 3.5L3.5 10.5M3.5 3.5L10.5 10.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>

            <ProductFilter
              filters={filters}
              categories={categories}
              brands={brands}
              products={products}
              onFilterChange={handleFilterChange}
              onClearFilters={handleClearFilters}
            />
          </aside>
        </div>
      ) : null}
    </main>
  );
};

export default ProductListPage;