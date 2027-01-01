import type { ProductFilters } from "../types/product";

const DEFAULT_MIN_PRICE = 0;
const DEFAULT_MAX_PRICE = 100000;

const GENDER_PARAM_MAP: Record<string, ProductFilters["gender"]> = {
  men: "Men",
  women: "Women",
  boys: "Boys",
  girls: "Girls",
};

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
  rating?: ProductFilters["rating"];
  discount?: ProductFilters["discount"];
  availability?: ProductFilters["availability"];
  sortBy?: ProductFilters["sortBy"];
  search?: string;
}

const normalizeGenderParam = (
  value: string | null,
  fallback: ProductFilters["gender"],
): ProductFilters["gender"] => {
  if (!value) return fallback;
  const normalized = value.trim().toLowerCase();
  return GENDER_PARAM_MAP[normalized] ?? fallback;
};

const parsePriceParam = (value: string | null, fallback: number): number => {
  if (value === null || value.trim() === "") return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const parseCsvParam = (value: string | null): string[] => {
  if (!value) return [];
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

/**
- Helper for building /products?... links from carousels, banners, and cards.
 */
export const buildProductFilterUrl = (
  params: ProductFilterLinkParams,
): string => {
  const searchParams = new URLSearchParams();

  if (params.title) {
    searchParams.set("title", params.title);
  }

  if (params.searchText) {
    searchParams.set("search", params.searchText);
  }

  if (params.gender) {
    searchParams.set("gender", params.gender);
  }

  if (params.category) {
    searchParams.set("category", params.category);
  }

  if (params.categories?.length) {
    searchParams.set("categories", params.categories.join(","));
  }

  if (params.brands?.length) {
    searchParams.set("brands", params.brands.join(","));
  }

  if (params.color) {
    searchParams.set("color", params.color);
  }

  if (params.priceRange) {
    searchParams.set("priceRange", params.priceRange);
  }

  if (
    typeof params.priceMin === "number" &&
    params.priceMin > DEFAULT_MIN_PRICE
  ) {
    searchParams.set("min", String(params.priceMin));
  }

  if (
    typeof params.priceMax === "number" &&
    params.priceMax < DEFAULT_MAX_PRICE
  ) {
    searchParams.set("max", String(params.priceMax));
  }

  if (params.rating) {
    searchParams.set("rating", params.rating);
  }

  if (params.discount) {
    searchParams.set("discount", params.discount);
  }

  if (params.availability) {
    searchParams.set("availability", params.availability);
  }

  if (params.sortBy && params.sortBy !== "RELEVANCE") {
    searchParams.set("sort", params.sortBy);
  }

  if (params.search && params.search.trim().length > 0) {
    searchParams.set("search", params.search.trim());
  }

  const query = searchParams.toString();
  return query ? `/products?${query}` : "/products";
};

export const getProductFiltersFromSearchParams = (
  searchParams: URLSearchParams,
  defaultFilters: ProductFilters,
): ProductFilters => {
  const rawCategory = (searchParams.get("category") ?? "").trim();
  const rawBrand = (searchParams.get("brand") ?? "").trim();

  const categoriesParam = parseCsvParam(searchParams.get("categories"));
  const brandsParam = parseCsvParam(searchParams.get("brands"));

  const selectedCategories =
    categoriesParam.length > 0
      ? categoriesParam
      : rawCategory
        ? [rawCategory]
        : (defaultFilters.selectedCategories ?? []);

  const selectedBrands =
    brandsParam.length > 0
      ? brandsParam
      : rawBrand
        ? [rawBrand]
        : (defaultFilters.selectedBrands ?? []);

  return {
    ...defaultFilters,
    searchText: searchParams.get("search") ?? defaultFilters.searchText,
    gender: normalizeGenderParam(
      searchParams.get("gender"),
      defaultFilters.gender,
    ),
    category:
      selectedCategories.length === 1
        ? (selectedCategories[0] as ProductFilters["category"])
        : rawCategory
          ? (rawCategory as ProductFilters["category"])
          : defaultFilters.category,
    brand:
      selectedBrands.length === 1
        ? selectedBrands[0]
        : rawBrand || defaultFilters.brand,
    selectedCategories,
    selectedBrands,
    color:
      (searchParams.get("color") as ProductFilters["color"]) ??
      defaultFilters.color,
    priceRange:
      (searchParams.get("priceRange") as ProductFilters["priceRange"]) ??
      defaultFilters.priceRange,
    priceMin: parsePriceParam(searchParams.get("min"), defaultFilters.priceMin),
    priceMax: parsePriceParam(searchParams.get("max"), defaultFilters.priceMax),
    rating:
      (searchParams.get("rating") as ProductFilters["rating"]) ??
      defaultFilters.rating,
    discount:
      (searchParams.get("discount") as ProductFilters["discount"]) ??
      defaultFilters.discount,
    availability:
      (searchParams.get("availability") as ProductFilters["availability"]) ??
      defaultFilters.availability,
    sortBy:
      (searchParams.get("sort") as ProductFilters["sortBy"]) ??
      defaultFilters.sortBy,
  };
};

export const getSearchParamsFromProductFilters = (
  filters: ProductFilters,
): URLSearchParams => {
  const params = new URLSearchParams();

  if (filters.searchText) {
    params.set("search", filters.searchText);
  }

  if (filters.gender) {
    params.set("gender", filters.gender);
  }

  const activeCategories =
    filters.selectedCategories && filters.selectedCategories.length > 0
      ? filters.selectedCategories
      : filters.category
        ? [filters.category]
        : [];
  if (activeCategories.length > 1) {
    params.set("categories", activeCategories.join(","));
  } else if (activeCategories.length === 1) {
    params.set("category", activeCategories[0]);
  }

  const activeBrands =
    filters.selectedBrands && filters.selectedBrands.length > 0
      ? filters.selectedBrands
      : filters.brand
        ? [filters.brand]
        : [];
  if (activeBrands.length > 1) {
    params.set("brands", activeBrands.join(","));
  } else if (activeBrands.length === 1) {
    params.set("brand", activeBrands[0]);
  }

  if (filters.color) {
    params.set("color", filters.color);
  }

  if (filters.priceRange) {
    params.set("priceRange", filters.priceRange);
  }

  if (filters.priceMin > DEFAULT_MIN_PRICE) {
    params.set("min", String(filters.priceMin));
  }

  if (filters.priceMax < DEFAULT_MAX_PRICE) {
    params.set("max", String(filters.priceMax));
  }

  if (filters.rating) {
    params.set("rating", filters.rating);
  }

  if (filters.discount) {
    params.set("discount", filters.discount);
  }

  if (filters.availability) {
    params.set("availability", filters.availability);
  }

  if (filters.sortBy !== "RELEVANCE") {
    params.set("sort", filters.sortBy);
  }

  return params;
};

export const shouldSyncFilterToUrl = (key: keyof ProductFilters): boolean => {
  return key !== "category" && key !== "selectedCategories";
};