import type { ProductFilters } from "../../types/product";

interface ProductAppliedFiltersProps {
  filters: ProductFilters;
  baseCategory?: string;
  onFilterChange: <K extends keyof ProductFilters>(
    key: K,
    value: ProductFilters[K],
  ) => void;
  onClearFilters: () => void;
}

interface FilterChip {
  id: string;
  label: string;
  group: string;
  onRemove: () => void;
}

const MIN_PRICE = 0;
const MAX_PRICE = 100000;

const priceRangeLabels: Record<
  Exclude<ProductFilters["priceRange"], "">,
  string
> = {
  BELOW_1000: "Below Rs. 1,000",
  BETWEEN_1000_10000: "Rs. 1,000 - Rs. 10,000",
  BETWEEN_10000_50000: "Rs. 10,000 - Rs. 50,000",
  ABOVE_50000: "Above Rs. 50,000",
};

const ratingLabels: Record<Exclude<ProductFilters["rating"], "">, string> = {
  ABOVE_5: "5★ and above",
  ABOVE_4: "4★ and above",
  ABOVE_3: "3★ and above",
  ABOVE_2: "2★ and above",
};

const discountLabels: Record<
  Exclude<ProductFilters["discount"], "">,
  string
> = {
  ABOVE_10: "10 % and above",
  ABOVE_20: "20 % and above",
  ABOVE_30: "30 % and above",
  ABOVE_40: "40 % and above",
  ABOVE_50: "50 % and above",
  ABOVE_60: "60 % and above",
  ABOVE_70: "70 % and above",
  ABOVE_80: "80 % and above",
  ABOVE_90: "90 % and above",
};

const availabilityLabels: Record<
  Exclude<ProductFilters["availability"], "">,
  string
> = {
  IN_STOCK: "In Stock",
  OUT_OF_STOCK: "Out of Stock",
};

const formatPrice = (price: number): string => {
  if (price >= MAX_PRICE) {
    return "Rs. 1,00,000+";
  }

  return `Rs. ${price.toLocaleString("en-IN")}`;
};

const ProductAppliedFilters = ({
  filters,
  baseCategory = "",
  onFilterChange,
}: ProductAppliedFiltersProps) => {
  const chips: FilterChip[] = [];
  const normalizedBaseCategory = baseCategory.trim().toLowerCase();

  const activeBrands =
    filters.selectedBrands && filters.selectedBrands.length > 0
      ? filters.selectedBrands
      : filters.brand
        ? [filters.brand]
        : [];

  const activeCategories =
    filters.selectedCategories && filters.selectedCategories.length > 0
      ? filters.selectedCategories
      : filters.category
        ? [filters.category]
        : [];

  const visibleCategories = normalizedBaseCategory
    ? activeCategories.filter(
        (category) => category.trim().toLowerCase() !== normalizedBaseCategory,
      )
    : activeCategories;

  /* 1. Brand chips first (matches reference order) */
  activeBrands.forEach((brand) => {
    chips.push({
      id: `brand-${brand}`,
      label: brand,
      group: "Brand",
      onRemove: () => {
        const next = activeBrands.filter(
          (item) => item.toLowerCase() !== brand.toLowerCase(),
        );
        onFilterChange("selectedBrands", next);
        onFilterChange("brand", next.length === 1 ? next[0] : "");
      },
    });
  });

  /* 2. Category chips second (excluding page-level baseCategory scope) */
  visibleCategories.forEach((category) => {
    chips.push({
      id: `category-${category}`,
      label: category,
      group: "Categories",
      onRemove: () => {
        const next = visibleCategories.filter(
          (item) => item.toLowerCase() !== category.toLowerCase(),
        );
        onFilterChange("selectedCategories", next);
        onFilterChange(
          "category",
          (next.length === 1
            ? next[0]
            : baseCategory || "") as ProductFilters["category"],
        );
      },
    });
  });

  /* 3. Discount chip */
  if (filters.discount) {
    chips.push({
      id: `discount-${filters.discount}`,
      label: discountLabels[filters.discount],
      group: "Discount Range",
      onRemove: () => onFilterChange("discount", ""),
    });
  }

  /* 4. Remaining optional filters (Color, Price, Rating, Availability, Search) */
  if (filters.color) {
    chips.push({
      id: `color-${filters.color}`,
      label: filters.color,
      group: "Color",
      onRemove: () => onFilterChange("color", ""),
    });
  }

  if (filters.priceRange) {
    chips.push({
      id: `priceRange-${filters.priceRange}`,
      label: priceRangeLabels[filters.priceRange],
      group: "Price",
      onRemove: () => onFilterChange("priceRange", ""),
    });
  } else if (filters.priceMin > MIN_PRICE || filters.priceMax < MAX_PRICE) {
    chips.push({
      id: "priceBounds",
      label: `${formatPrice(filters.priceMin)} - ${formatPrice(filters.priceMax)}`,
      group: "Price",
      onRemove: () => {
        onFilterChange("priceMin", MIN_PRICE);
        onFilterChange("priceMax", MAX_PRICE);
      },
    });
  }

  if (filters.rating) {
    chips.push({
      id: `rating-${filters.rating}`,
      label: ratingLabels[filters.rating],
      group: "Rating",
      onRemove: () => onFilterChange("rating", ""),
    });
  }

  if (filters.availability) {
    chips.push({
      id: `availability-${filters.availability}`,
      label: availabilityLabels[filters.availability],
      group: "Availability",
      onRemove: () => onFilterChange("availability", ""),
    });
  }

  if (filters.searchText) {
    chips.push({
      id: "searchText",
      label: filters.searchText,
      group: "Search",
      onRemove: () => onFilterChange("searchText", ""),
    });
  }

  if (chips.length === 0) {
    return null;
  }

  return (
    <div className="filter-summary-selectedFilterContainer">
      <ul className="filter-summary-filterList">
        {chips.map((chip) => (
          <li key={chip.id}>
            <div className="filter-summary-filter">
              <span>{chip.label}</span>
              <button
                type="button"
                className="filter-summary-removeFilter"
                data-group={chip.group}
                aria-label={`Remove ${chip.label} filter`}
                onClick={chip.onRemove}
              >
                <svg
                  className="filter-summary-removeIcon"
                  viewBox="0 0 12 12"
                  width="10"
                  height="10"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M2.5 2.5L9.5 9.5M9.5 2.5L2.5 9.5" />
                </svg>
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ProductAppliedFilters;