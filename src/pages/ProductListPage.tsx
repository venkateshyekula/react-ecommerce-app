import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";

import Loader from "../components/common/Loader";
import OfferSidebarBanner from "../components/common/OfferSidebarBanner";
import Pagination from "../components/common/Pagination";
/*import PersonalizedRecommendationsSection from "../components/products/PersonalizedRecommendationsSection";*/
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
import {
  getProductFiltersFromSearchParams,
  getSearchParamsFromProductFilters,
} from "../utils/productFilterUrl";

import "../styles/products.css";

/* ==========================================================================
   Constants
   ========================================================================== */

const DEFAULT_ITEMS_PER_PAGE = 36;
const DEFAULT_MAXIMUM_PRICE = 100000;
const BASE_PAGE_SIZE_STEPS = [36, 48, 60, 100];

/* Initial ATSA facets shown on load & direct navbar/carousel navigation */
const BASE_ATSA_FACET_ORDER = ["Bundles", "Country of Origin", "Size"];

const BASE_ATSA_FACET_KEYS = new Set(
  BASE_ATSA_FACET_ORDER.map((label) => label.toLowerCase()),
);

/* Prioritized facet order once a user manually selects a Category, Subcategory, or Brand in filters */
const PREFERRED_FACET_ORDER = [
  "Bundles",
  "Country of Origin",
  "Size",
  "Add-Ons",
  "Character",
  "Closure",
  "Collar",
  "Craft",
  "Fabrics",
  "Fabric",
  "Fashion Trends",
  "Features",
  "Fit",
  "Length",
  "Multipack Set",
  "Neck",
  "Occasion",
  "Pattern",
  "Pockets",
  "Sleeve",
  "Sleeve Length",
  "Wash Care",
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

const BEAUTY_CATEGORY_KEYS = new Set([
  "beauty",
  "personal care",
  "personal-care",
]);

/* ==========================================================================
   Product Helpers
   ========================================================================== */

const normalizeSearchToken = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .replace(/s$/, "");

const isBeautyCategoryValue = (value: string): boolean =>
  BEAUTY_CATEGORY_KEYS.has(value.trim().toLowerCase());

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
    selectedCategories: [],
    selectedBrands: [],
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
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState<Product[]>([]);

  const [filters, setFilters] = useState<ProductFilters>(() => {
    const globalSearch = searchParams.get("search") ?? "";

    return getProductFiltersFromSearchParams(
      searchParams,
      createInitialFilters(globalSearch),
    );
  });

  const filtersRef = useRef<ProductFilters>(filters);
  filtersRef.current = filters;

  const isInternalUrlUpdateRef = useRef<boolean>(false);

  /* Keeps atsa-base collapsed to Bundles / Country of Origin / Size on
     carousel or direct URL loads; expands only after manual sidebar selection */
  const [hasUserSelectedCategoryOrBrand, setHasUserSelectedCategoryOrBrand] =
    useState<boolean>(false);

  const [selectedAttributes, setSelectedAttributes] = useState<
    Record<string, string[]>
  >({});

  const [itemsPerPage, setItemsPerPage] = useState<number>(
    DEFAULT_ITEMS_PER_PAGE,
  );
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>("");

  /* ---------------- Beauty / Personal Care Page Scope ---------------- */
  const normalizedPathname = location.pathname.toLowerCase();
  const isPersonalCarePath =
    normalizedPathname === "/personal-care" ||
    normalizedPathname.startsWith("/personal-care/");
  const normalizedUrlCategory = (searchParams.get("category") ?? "").trim();
  const isBeautyPage =
    isPersonalCarePath || isBeautyCategoryValue(normalizedUrlCategory);
  const baseCategory = isBeautyPage
    ? filters.category || normalizedUrlCategory || "Beauty"
    : "";

  /* ---------------- Synchronize URL Filters ---------------- */
  useEffect(() => {
    if (isInternalUrlUpdateRef.current) {
      isInternalUrlUpdateRef.current = false;
      return;
    }

    const globalSearch = searchParams.get("search") ?? "";
    const nextFilters = getProductFiltersFromSearchParams(
      searchParams,
      createInitialFilters(globalSearch),
    );

    filtersRef.current = nextFilters;
    setFilters(nextFilters);
    setSelectedAttributes({});
    setHasUserSelectedCategoryOrBrand(false);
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

  /* ---------------- Scoped Products for Facets ---------------- */
  const scopedProducts = useMemo<Product[]>(() => {
    if (!isBeautyPage) return products;
    return products.filter((product) =>
      isBeautyCategoryValue(product.category),
    );
  }, [isBeautyPage, products]);

  /* ---------------- Filter Options ---------------- */
  const categories = useMemo<ProductCategory[]>(() => {
    return Array.from(
      new Set(scopedProducts.map((product) => product.category)),
    ).sort((first, second) => first.localeCompare(second));
  }, [scopedProducts]);

  const brands = useMemo<string[]>(() => {
    return Array.from(
      new Set(
        scopedProducts.map((product) => product.brand.trim()).filter(Boolean),
      ),
    ).sort((first, second) => first.localeCompare(second));
  }, [scopedProducts]);

  /* ---------------- Base Filtered Products (Before Attribute Facets) ---------------- */

  const baseFilteredProducts = useMemo<Product[]>(() => {
    const normalizedSearchText = filters.searchText.trim().toLowerCase();

    const normalizedQueryToken = normalizeSearchToken(normalizedSearchText);

    /* ---------------- Parent Category ---------------- */

    const parentCategory = filters.category.trim().toLowerCase();

    /* ---------------- Selected Subcategories ---------------- */

    const selectedSubcategories = (filters.selectedCategories ?? [])
      .map((category) => category.trim().toLowerCase())
      .filter((category) => category.length > 0 && category !== parentCategory);

    /* ---------------- Selected Brands ---------------- */

    const activeBrands =
      filters.selectedBrands && filters.selectedBrands.length > 0
        ? filters.selectedBrands
        : filters.brand
          ? [filters.brand]
          : [];

    /* ---------------- Filter Products ---------------- */

    return scopedProducts.filter((product) => {
      const sellingPrice = getProductSellingPrice(product);

      const searchableText = getProductSearchableText(product);

      /* ---------------- Search ---------------- */

      const matchesSearch =
        !normalizedSearchText ||
        searchableText.includes(normalizedSearchText) ||
        normalizeSearchToken(searchableText).includes(normalizedQueryToken);

      /* ---------------- Gender ---------------- */

      const matchesGender =
        !filters.gender ||
        getProductGender(product).toLowerCase() ===
          filters.gender.toLowerCase();

      /* ---------------- Parent Category ---------------- */

      const matchesParentCategory =
        !parentCategory ||
        product.category.toLowerCase() === parentCategory ||
        (isBeautyPage &&
          isBeautyCategoryValue(parentCategory) &&
          isBeautyCategoryValue(product.category));

      /* ---------------- Subcategory ---------------- */

      const matchesSubcategory =
        selectedSubcategories.length === 0 ||
        selectedSubcategories.some((category) => {
          const productSubcategory = (product.subcategory ?? "")
            .trim()
            .toLowerCase();

          const productName = product.name.toLowerCase();

          return (
            productSubcategory === category ||
            productSubcategory.includes(category) ||
            productName.includes(category)
          );
        });

      /* ---------------- Final Category Match ---------------- */

      const matchesCategory = matchesParentCategory && matchesSubcategory;

      /* ---------------- Brand ---------------- */

      const matchesBrand =
        activeBrands.length === 0 ||
        activeBrands.some(
          (brand) =>
            brand.trim().toLowerCase() === product.brand.trim().toLowerCase(),
        );

      /* ---------------- Color ---------------- */

      const matchesColor =
        !filters.color ||
        getProductColor(product).toLowerCase() === filters.color.toLowerCase();

      /* ---------------- Price ---------------- */

      const matchesPrice =
        sellingPrice >= filters.priceMin && sellingPrice <= filters.priceMax;

      /* ---------------- Rating ---------------- */

      const matchesRating =
        !filters.rating ||
        (filters.rating === "ABOVE_5" && product.rating >= 5) ||
        (filters.rating === "ABOVE_4" && product.rating >= 4) ||
        (filters.rating === "ABOVE_3" && product.rating >= 3) ||
        (filters.rating === "ABOVE_2" && product.rating >= 2);

      /* ---------------- Discount ---------------- */

      const matchesDiscount =
        !filters.discount ||
        Number(filters.discount.replace("ABOVE_", "")) <= product.discount;

      /* ---------------- Availability ---------------- */

      const matchesAvailability =
        !filters.availability ||
        (filters.availability === "IN_STOCK" && product.stock > 0) ||
        (filters.availability === "OUT_OF_STOCK" && product.stock <= 0);

      /* ---------------- Final Result ---------------- */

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
  }, [filters, isBeautyPage, scopedProducts]);

  /* ---------------- Myntra ATSA Mode: Collapsed on Initial URL Load, Expanded on Manual Sidebar Pick ---------------- */
  const isExpandedAtsaMode =
    hasUserSelectedCategoryOrBrand &&
    Boolean(
      (filters.selectedCategories?.length ?? 0) > 0 ||
      (filters.selectedBrands?.length ?? 0) > 0 ||
      (filters.category &&
        (!baseCategory ||
          filters.category.trim().toLowerCase() !==
            baseCategory.trim().toLowerCase())) ||
      filters.brand ||
      filters.searchText,
    );

  /* Preserve base ATSA selections; prune extra attribute selections when exiting expanded mode */
  useEffect(() => {
    if (!isExpandedAtsaMode) {
      setSelectedAttributes((previous) => {
        const next: Record<string, string[]> = {};
        let changed = false;

        Object.entries(previous).forEach(([key, values]) => {
          if (BASE_ATSA_FACET_KEYS.has(key.toLowerCase())) {
            next[key] = values;
          } else {
            changed = true;
          }
        });

        return changed ? next : previous;
      });
    }
  }, [isExpandedAtsaMode]);

  /* ---------------- Dynamic ATSA Attribute Facets ---------------- */
  const attributeFacets = useMemo<ProductAttributeFacet[]>(() => {
    const facetMap = new Map<string, Map<string, number>>();

    baseFilteredProducts.forEach((product) => {
      const attrs = getProductAttributeValues(product);

      Object.entries(attrs).forEach(([key, attrValues]) => {
        if (
          !isExpandedAtsaMode &&
          !BASE_ATSA_FACET_KEYS.has(key.toLowerCase())
        ) {
          return;
        }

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

    const activeOrder = isExpandedAtsaMode
      ? PREFERRED_FACET_ORDER
      : BASE_ATSA_FACET_ORDER;

    facets.sort((a, b) => {
      const indexA = activeOrder.findIndex(
        (name) => name.toLowerCase() === a.label.toLowerCase(),
      );
      const indexB = activeOrder.findIndex(
        (name) => name.toLowerCase() === b.label.toLowerCase(),
      );

      if (indexA !== -1 && indexB !== -1) return indexA - indexB;
      if (indexA !== -1) return -1;
      if (indexB !== -1) return 1;
      return a.label.localeCompare(b.label);
    });

    return facets;
  }, [isExpandedAtsaMode, baseFilteredProducts]);

  /* ---------------- Filtered & Sorted Products ---------------- */
  const filteredProducts = useMemo<Product[]>(() => {
    const activeEntries = Object.entries(selectedAttributes).filter(
      ([key, values]) =>
        values.length > 0 &&
        (isExpandedAtsaMode || BASE_ATSA_FACET_KEYS.has(key.toLowerCase())),
    );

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
  }, [
    isExpandedAtsaMode,
    baseFilteredProducts,
    selectedAttributes,
    filters.sortBy,
  ]);

  /* ---------------- Dynamic Items Per Page Options ---------------- */
  const itemsPerPageOptions = useMemo<number[]>(() => {
    const total = filteredProducts.length;
    if (total === 0) return [DEFAULT_ITEMS_PER_PAGE];

    const steps = BASE_PAGE_SIZE_STEPS.filter((step) => step < total);
    if (steps.length === 0) {
      return [total];
    }

    return [...steps, total];
  }, [filteredProducts.length]);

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

  useEffect(() => {
    if (!itemsPerPageOptions.includes(itemsPerPage)) {
      const nextSize =
        itemsPerPageOptions.find((opt) => opt >= itemsPerPage) ??
        itemsPerPageOptions[itemsPerPageOptions.length - 1];

      if (nextSize && nextSize !== itemsPerPage) {
        setItemsPerPage(nextSize);
        resetPage();
      }
    }
  }, [itemsPerPageOptions, itemsPerPage, resetPage]);

  /* ---------------- Handlers ---------------- */
  const handleFilterChange = useCallback(
    <K extends keyof ProductFilters>(
      key: K,
      value: ProductFilters[K],
    ): void => {
      const previousFilters = filtersRef.current;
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

      if (
        key === "category" ||
        key === "brand" ||
        key === "searchText" ||
        key === "selectedCategories" ||
        key === "selectedBrands"
      ) {
        const hasAny = Boolean(
          (nextFilters.selectedCategories?.length ?? 0) > 0 ||
          (nextFilters.selectedBrands?.length ?? 0) > 0 ||
          (nextFilters.category &&
            (!baseCategory ||
              nextFilters.category.trim().toLowerCase() !==
                baseCategory.trim().toLowerCase())) ||
          nextFilters.brand ||
          nextFilters.searchText,
        );
        setHasUserSelectedCategoryOrBrand(hasAny);
      }

      filtersRef.current = nextFilters;
      setFilters(nextFilters);

      const nextParams = getSearchParamsFromProductFilters(nextFilters);
      const preservedTitle = searchParams.get("title");
      if (preservedTitle) {
        nextParams.set("title", preservedTitle);
      }

      isInternalUrlUpdateRef.current = true;
      setSearchParams(nextParams, { replace: true });

      resetPage();
    },
    [baseCategory, resetPage, searchParams, setSearchParams],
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
    const initialFilters = createInitialFilters("");
    if (isBeautyPage && !isPersonalCarePath && baseCategory) {
      initialFilters.category = baseCategory as ProductCategory;
    }

    filtersRef.current = initialFilters;
    setFilters(initialFilters);
    setHasUserSelectedCategoryOrBrand(false);
    setSelectedAttributes({});

    const nextParams = new URLSearchParams();
    if (isBeautyPage && !isPersonalCarePath && baseCategory) {
      nextParams.set("category", baseCategory);
    }

    isInternalUrlUpdateRef.current = true;
    setSearchParams(nextParams, { replace: true });
    resetPage();
  }, [
    baseCategory,
    isBeautyPage,
    isPersonalCarePath,
    resetPage,
    setSearchParams,
  ]);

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
    const chips: Array<{ key: string; value: string }> = [];
    Object.entries(selectedAttributes).forEach(([key, values]) => {
      if (!isExpandedAtsaMode && !BASE_ATSA_FACET_KEYS.has(key.toLowerCase())) {
        return;
      }
      values.forEach((value) => {
        chips.push({ key, value });
      });
    });
    return chips;
  }, [isExpandedAtsaMode, selectedAttributes]);

  const customTitle = searchParams.get("title")?.trim() ?? "";
  const pageTitle =
    customTitle ||
    (isBeautyPage
      ? "Personal Care"
      : filters.category || filters.searchText || "All Products");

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

          {isBeautyPage && !customTitle ? (
            <li className="breadcrumbs-item">
              <span className="breadcrumbs-crumb breadcrumbs-crumb--current">
                Personal Care
              </span>
            </li>
          ) : filters.category || customTitle ? (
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
                  {customTitle || filters.category}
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
          <div
            className="search-statusBox search-statusBox--error"
            role="alert"
          >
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
                  products={scopedProducts}
                  baseCategory={baseCategory}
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
              <div className="horizontal-filters-base">
                <ProductListingToolbar
                  title={pageTitle}
                  totalCount={scopedProducts.length}
                  filteredCount={filteredProducts.length}
                  sortBy={filters.sortBy}
                  onSortChange={(sortBy) =>
                    handleFilterChange("sortBy", sortBy)
                  }
                  onOpenMobileFilters={() => setIsMobileFilterOpen(true)}
                  attributeFacets={attributeFacets}
                  selectedAttributes={selectedAttributes}
                  onToggleAttribute={handleToggleAttribute}
                  onClearAttributeFacet={handleClearAttributeFacet}
                  isExpandedMode={isExpandedAtsaMode}
                />

                <ProductAppliedFilters
                  filters={filters}
                  baseCategory={baseCategory}
                  onFilterChange={handleFilterChange}
                  onClearFilters={handleClearFilters}
                />

                {selectedAttributeChips.length > 0 ? (
                  <div className="filter-summary-selectedFilterContainer">
                    <ul className="filter-summary-filterList">
                      {selectedAttributeChips.map((chip) => (
                        <li key={`${chip.key}-${chip.value}`}>
                          <div className="filter-summary-filter">
                            <span>
                              {chip.key}: {chip.value}
                            </span>
                            <button
                              type="button"
                              className="filter-summary-removeFilter"
                              onClick={() =>
                                handleToggleAttribute(chip.key, chip.value)
                              }
                              aria-label={`Remove ${chip.key}: ${chip.value}`}
                            >
                              <svg
                                className="filter-summary-removeIcon"
                                width="10"
                                height="10"
                                viewBox="0 0 12 12"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                                aria-hidden="true"
                              >
                                <path
                                  d="M9 3L3 9M3 3L9 9"
                                  stroke="currentColor"
                                  strokeWidth="1.6"
                                  strokeLinecap="round"
                                />
                              </svg>
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>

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
                      itemsPerPageOptions={itemsPerPageOptions}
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

      {/* Personalized Recommendations 
      {!isLoading && !errorMessage ? (
        <section className="recommendations-sectionWrap">
          <PersonalizedRecommendationsSection
            title="More Picks for You"
            subtitle="Based on your browsing and shopping activity."
            limit={4}
          />
        </section>
      ) : null}*/}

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
              products={scopedProducts}
              baseCategory={baseCategory}
              onFilterChange={handleFilterChange}
              onClearFilters={handleClearFilters}
            />
          </aside>
        </div>
      ) : null}

      <OfferSidebarBanner />
    </main>
  );
};

export default ProductListPage;
