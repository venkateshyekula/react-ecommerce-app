import type { ProductFilters } from "../types/product";

/* ==========================================================================
   Constants
   ========================================================================== */

const DEFAULT_MIN_PRICE = 0;
const DEFAULT_MAX_PRICE = 100000;

const GENDER_PARAM_MAP: Record<
  string,
  ProductFilters["gender"]
> = {
  men: "Men",
  women: "Women",
  boys: "Boys",
  girls: "Girls",
};

/* ==========================================================================
   Types
   ========================================================================== */

export interface ProductFilterLinkParams {
  title?: string;

  searchText?: string;

  gender?: ProductFilters["gender"];

  category?: ProductFilters["category"];

  categories?: string[];

  brands?: string[];

  color?: ProductFilters["color"];

  priceRange?: ProductFilters["priceRange"];

  priceMin?: number;

  priceMax?: number;

  /**
   * Convenience property for promotional links.
   *
   * Example:
   * maxPrice: 499
   *
   * Generates:
   * max=499
   */
  maxPrice?: number;

  rating?: ProductFilters["rating"];

  discount?: ProductFilters["discount"];

  availability?: ProductFilters["availability"];

  sortBy?: ProductFilters["sortBy"];
}

/* ==========================================================================
   Helper: Normalize Gender
   ========================================================================== */

const normalizeGenderParam = (
  value: string | null,
  fallback: ProductFilters["gender"],
): ProductFilters["gender"] => {
  if (!value) {
    return fallback;
  }

  const normalized = value.trim().toLowerCase();

  return GENDER_PARAM_MAP[normalized] ?? fallback;
};

/* ==========================================================================
   Helper: Parse Price
   ========================================================================== */

const parsePriceParam = (
  value: string | null,
  fallback: number,
): number => {
  if (value === null || value.trim() === "") {
    return fallback;
  }

  const parsed = Number(value);

  if (!Number.isFinite(parsed) || parsed < 0) {
    return fallback;
  }

  return Math.min(parsed, DEFAULT_MAX_PRICE);
};

/* ==========================================================================
   Helper: Parse CSV Values
   ========================================================================== */

const parseCsvParam = (
  value: string | null,
): string[] => {
  if (!value) {
    return [];
  }

  const seen = new Set<string>();

  const result: string[] = [];

  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .forEach((item) => {
      const key = item.toLowerCase();

      if (!seen.has(key)) {
        seen.add(key);
        result.push(item);
      }
    });

  return result;
};

/* ==========================================================================
   Helper: Resolve Maximum Price
   ========================================================================== */

const resolveMaximumPrice = (
  params: ProductFilterLinkParams,
): number | undefined => {
  const maximum =
    params.maxPrice ?? params.priceMax;

  if (
    maximum === undefined ||
    !Number.isFinite(maximum) ||
    maximum < 0
  ) {
    return undefined;
  }

  return Math.min(maximum, DEFAULT_MAX_PRICE);
};

/* ==========================================================================
   Build Product Filter URL

   Used by:
   - Men storefront
   - Women storefront
   - Kids storefront
   - Promotional banners
   - Category cards
   - Brand cards
   - Budget Buy cards
   ========================================================================== */

export const buildProductFilterUrl = (
  params: ProductFilterLinkParams,
): string => {
  const searchParams = new URLSearchParams();

  if (params.title?.trim()) {
    searchParams.set("title", params.title.trim());
  }

  if (params.searchText?.trim()) {
    searchParams.set(
      "search",
      params.searchText.trim(),
    );
  }

  if (params.gender) {
    searchParams.set("gender", params.gender);
  }

  /*
   * Parent category:
   * Kids, Women, Men, Beauty, etc.
   */
  if (params.category) {
    searchParams.set(
      "category",
      params.category,
    );
  }

  /*
   * Subcategories:
   * T-Shirts, Dresses, Shorts, etc.
   */
  if (params.categories?.length) {
    searchParams.set(
      "categories",
      [...new Set(params.categories)].join(","),
    );
  }

  if (params.brands?.length) {
    searchParams.set(
      "brands",
      [...new Set(params.brands)].join(","),
    );
  }

  if (params.color) {
    searchParams.set("color", params.color);
  }

  if (params.priceRange) {
    searchParams.set(
      "priceRange",
      params.priceRange,
    );
  }

  if (
    typeof params.priceMin === "number" &&
    Number.isFinite(params.priceMin) &&
    params.priceMin > DEFAULT_MIN_PRICE
  ) {
    searchParams.set(
      "min",
      String(params.priceMin),
    );
  }

  /*
   * Supports both:
   *
   * priceMax: 499
   * maxPrice: 499
   *
   * Uses the existing canonical URL parameter:
   * max=499
   */
  const maximumPrice =
    resolveMaximumPrice(params);

  if (
    maximumPrice !== undefined &&
    maximumPrice < DEFAULT_MAX_PRICE
  ) {
    searchParams.set(
      "max",
      String(maximumPrice),
    );
  }

  if (params.rating) {
    searchParams.set(
      "rating",
      params.rating,
    );
  }

  if (params.discount) {
    searchParams.set(
      "discount",
      params.discount,
    );
  }

  if (params.availability) {
    searchParams.set(
      "availability",
      params.availability,
    );
  }

  if (
    params.sortBy &&
    params.sortBy !== "RELEVANCE"
  ) {
    searchParams.set(
      "sort",
      params.sortBy,
    );
  }

  const query = searchParams.toString();

  return query
    ? `/products?${query}`
    : "/products";
};

/* ==========================================================================
   Read Product Filters From URL

   Used by:
   ProductListPage.tsx

   Converts URL parameters into ProductFilters.
   ========================================================================== */

export const getProductFiltersFromSearchParams = (
  searchParams: URLSearchParams,
  defaultFilters: ProductFilters,
): ProductFilters => {
  const rawCategory =
    (searchParams.get("category") ?? "").trim();

  const rawBrand =
    (searchParams.get("brand") ?? "").trim();

  const categoriesParam = parseCsvParam(
    searchParams.get("categories"),
  );

  const brandsParam = parseCsvParam(
    searchParams.get("brands"),
  );

  /*
   * Keep the parent category separate from
   * the selected subcategories.
   */
  const selectedCategories =
    categoriesParam.length > 0
      ? categoriesParam
      : rawCategory
        ? [rawCategory]
        : defaultFilters.selectedCategories ?? [];

  const selectedBrands =
    brandsParam.length > 0
      ? brandsParam
      : rawBrand
        ? [rawBrand]
        : defaultFilters.selectedBrands ?? [];

  /*
   * Support both existing max and legacy maxPrice.
   *
   * Canonical parameter:
   * max
   */
  const maximumPriceParam =
    searchParams.get("max") ??
    searchParams.get("maxPrice");

  const parsedMinimum = parsePriceParam(
    searchParams.get("min"),
    defaultFilters.priceMin,
  );

  const parsedMaximum = parsePriceParam(
    maximumPriceParam,
    defaultFilters.priceMax,
  );

  const priceMin = Math.min(
    parsedMinimum,
    parsedMaximum,
  );

  const priceMax = Math.max(
    parsedMinimum,
    parsedMaximum,
  );

  return {
    ...defaultFilters,

    searchText:
      searchParams.get("search") ??
      defaultFilters.searchText,

    gender: normalizeGenderParam(
      searchParams.get("gender"),
      defaultFilters.gender,
    ),

    /*
     * Preserve parent category when both
     * category and categories exist.
     */
    category: rawCategory
      ? (rawCategory as ProductFilters["category"])
      : selectedCategories.length === 1
        ? (selectedCategories[0] as ProductFilters["category"])
        : defaultFilters.category,

    brand:
      rawBrand ||
      (selectedBrands.length === 1
        ? selectedBrands[0]
        : defaultFilters.brand),

    selectedCategories,

    selectedBrands,

    color:
      (searchParams.get(
        "color",
      ) as ProductFilters["color"]) ??
      defaultFilters.color,

    priceRange:
      (searchParams.get(
        "priceRange",
      ) as ProductFilters["priceRange"]) ??
      defaultFilters.priceRange,

    priceMin,

    priceMax,

    rating:
      (searchParams.get(
        "rating",
      ) as ProductFilters["rating"]) ??
      defaultFilters.rating,

    discount:
      (searchParams.get(
        "discount",
      ) as ProductFilters["discount"]) ??
      defaultFilters.discount,

    availability:
      (searchParams.get(
        "availability",
      ) as ProductFilters["availability"]) ??
      defaultFilters.availability,

    sortBy:
      (searchParams.get(
        "sort",
      ) as ProductFilters["sortBy"]) ??
      defaultFilters.sortBy,
  };
};

/* ==========================================================================
   Convert ProductFilters Back To URL Parameters

   Used when:
   - User selects sidebar filters
   - User changes price range
   - User selects brands
   - User changes sorting
   ========================================================================== */

export const getSearchParamsFromProductFilters = (
  filters: ProductFilters,
): URLSearchParams => {
  const params = new URLSearchParams();

  if (filters.searchText) {
    params.set(
      "search",
      filters.searchText,
    );
  }

  if (filters.gender) {
    params.set(
      "gender",
      filters.gender,
    );
  }

  /*
   * Preserve parent category.
   */
  if (filters.category) {
    params.set(
      "category",
      filters.category,
    );
  }

  /*
   * Preserve selected subcategories separately.
   *
   * Avoid duplicating the parent category.
   */
  const activeCategories =
    filters.selectedCategories ?? [];

  const subcategories =
    activeCategories.filter(
      (category) =>
        category.toLowerCase() !==
        filters.category.toLowerCase(),
    );

  if (subcategories.length > 0) {
    params.set(
      "categories",
      subcategories.join(","),
    );
  }

  /*
   * Preserve brand filters.
   */
  const activeBrands =
    filters.selectedBrands?.length
      ? filters.selectedBrands
      : filters.brand
        ? [filters.brand]
        : [];

  if (activeBrands.length > 1) {
    params.set(
      "brands",
      activeBrands.join(","),
    );
  } else if (activeBrands.length === 1) {
    params.set(
      "brand",
      activeBrands[0],
    );
  }

  if (filters.color) {
    params.set(
      "color",
      filters.color,
    );
  }

  if (filters.priceRange) {
    params.set(
      "priceRange",
      filters.priceRange,
    );
  }

  if (filters.priceMin > DEFAULT_MIN_PRICE) {
    params.set(
      "min",
      String(filters.priceMin),
    );
  }

  if (filters.priceMax < DEFAULT_MAX_PRICE) {
    params.set(
      "max",
      String(filters.priceMax),
    );
  }

  if (filters.rating) {
    params.set(
      "rating",
      filters.rating,
    );
  }

  if (filters.discount) {
    params.set(
      "discount",
      filters.discount,
    );
  }

  if (filters.availability) {
    params.set(
      "availability",
      filters.availability,
    );
  }

  if (filters.sortBy !== "RELEVANCE") {
    params.set(
      "sort",
      filters.sortBy,
    );
  }

  return params;
};

/* ==========================================================================
   Determine Whether Filter Should Sync To URL
   ========================================================================== */

export const shouldSyncFilterToUrl = (
  key: keyof ProductFilters,
): boolean => {
  return (
    key !== "category" &&
    key !== "selectedCategories"
  );
};