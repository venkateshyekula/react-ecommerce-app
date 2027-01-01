import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type {
  Product,
  ProductCategory,
  ProductColorFilter,
  ProductFilters,
  ProductGenderFilter,
} from "../../types/product";

interface ProductFilterProps {
  filters: ProductFilters;
  categories: ProductCategory[];
  brands: string[];
  products?: Product[];
  baseCategory?: string;
  showCategoryFilter?: boolean;
  onFilterChange: <K extends keyof ProductFilters>(
    key: K,
    value: ProductFilters[K],
  ) => void;
  onClearFilters: () => void;
}

interface FilterModalItem {
  label: string;
  value: string;
  count: number;
}

type MoreFilterType = "categories" | "brands";

const MIN_PRICE = 0;
const MAX_PRICE = 100000;
const PRICE_STEP = 500;

const formatPriceRangeLabel = (minPrice: number, maxPrice: number): string => {
  const formattedMin = minPrice.toLocaleString("en-IN");
  const formattedMax =
    maxPrice >= MAX_PRICE ? "1,00,000+" : maxPrice.toLocaleString("en-IN");

  return `₹${formattedMin} - ₹${formattedMax}`;
};

const genderOptions: ProductGenderFilter[] = ["Men", "Women", "Boys", "Girls"];

const alphabetOptions = [
  "#",
  "A",
  "B",
  "C",
  "D",
  "E",
  "F",
  "G",
  "H",
  "I",
  "J",
  "K",
  "L",
  "M",
  "N",
  "O",
  "P",
  "Q",
  "R",
  "S",
  "T",
  "U",
  "V",
  "W",
  "X",
  "Y",
  "Z",
];

const colorOptions: Array<{
  label: ProductColorFilter;
  hex: string;
}> = [
  { label: "Black", hex: "#000000" },
  { label: "White", hex: "#FFFFFF" },
  { label: "Blue", hex: "#0000FF" },
  { label: "Navy Blue", hex: "#000080" },
  { label: "Green", hex: "#008000" },
  { label: "Grey", hex: "#808080" },
  { label: "Red", hex: "#FF0000" },
  { label: "Pink", hex: "#FFC0CB" },
  { label: "Gold", hex: "#FFD700" },
  { label: "Purple", hex: "#800080" },
  { label: "Silver", hex: "#C0C0C0" },
  { label: "Yellow", hex: "#FFFF00" },
  { label: "Maroon", hex: "#800000" },
  {
    label: "Multi",
    hex: "conic-gradient(#f15a5a 0deg 90deg, #f6d55c 90deg 180deg, #9b6bff 180deg 270deg, #4cd964 270deg 360deg)",
  },
  { label: "Off White", hex: "#FAF9F6" },
  { label: "Teal", hex: "#008080" },
  { label: "Peach", hex: "#FFE5B4" },
  { label: "Orange", hex: "#FFA500" },
  { label: "Beige", hex: "#F5F5DC" },
  { label: "Brown", hex: "#A52A2A" },
  { label: "Cream", hex: "#FFFDD0" },
  { label: "Mustard", hex: "#FFDB58" },
  { label: "Turquoise Blue", hex: "#40E0D0" },
  { label: "Olive", hex: "#808000" },
  { label: "Lime Green", hex: "#32CD32" },
  { label: "Sea Green", hex: "#2E8B57" },
  { label: "Lavender", hex: "#E6E6FA" },
  { label: "Magenta", hex: "#FF00FF" },
  { label: "Rose Gold", hex: "#B76E79" },
  { label: "Rust", hex: "#B7410E" },
  { label: "Burgundy", hex: "#800020" },
  { label: "Mauve", hex: "#E0B0FF" },
  { label: "Violet", hex: "#8F00FF" },
  { label: "Rose", hex: "#FF007F" },
  { label: "Coral", hex: "#FF7F50" },
  { label: "Coffee Brown", hex: "#6F4E37" },
  { label: "Copper", hex: "#B87333" },
  { label: "Charcoal", hex: "#36454F" },
  { label: "Tan", hex: "#D2B48C" },
  { label: "Fluorescent Green", hex: "#39FF14" },
  { label: "Taupe", hex: "#483C32" },
  { label: "Bronze", hex: "#CD7F32" },
  { label: "Khaki", hex: "#C3B091" },
  { label: "Metallic", hex: "#A8A9AD" },
  { label: "Nude", hex: "#E3BC9A" },
  { label: "Champagne", hex: "#F7E7CE" },
  { label: "Camel Brown", hex: "#C19A6B" },
  { label: "Grey Melange", hex: "#B2B2B2" },
  { label: "Assorted", hex: "#9E9E9E" },
  { label: "Transparent", hex: "#FFFFFF00" },
  { label: "Steel", hex: "#71797E" },
  { label: "Skin", hex: "#F1C27D" },
];

const discountOptions: Array<{
  label: string;
  value: ProductFilters["discount"];
}> = [
  { label: "10% and above", value: "ABOVE_10" },
  { label: "20% and above", value: "ABOVE_20" },
  { label: "30% and above", value: "ABOVE_30" },
  { label: "40% and above", value: "ABOVE_40" },
  { label: "50% and above", value: "ABOVE_50" },
  { label: "60% and above", value: "ABOVE_60" },
  { label: "70% and above", value: "ABOVE_70" },
  { label: "80% and above", value: "ABOVE_80" },
  { label: "90% and above", value: "ABOVE_90" },
];

const PRODUCT_SUBCATEGORY_KEYWORDS: Array<{
  pattern: RegExp;
  label: string;
}> = [
  { pattern: /\bt-?shirts?\b|\btees?\b/i, label: "T-Shirts" },
  { pattern: /\bshirts?\b/i, label: "Shirts" },
  { pattern: /\bjeans\b|\bdenim\b/i, label: "Jeans" },
  { pattern: /\bhoodies?\b/i, label: "Hoodies" },
  { pattern: /\bsweatshirts?\b/i, label: "Sweatshirts" },
  { pattern: /\bsweaters?\b|\bpullovers?\b/i, label: "Sweaters" },
  { pattern: /\bjackets?\b/i, label: "Jackets" },
  { pattern: /\bblazers?\b/i, label: "Blazers" },
  { pattern: /\bkurta sets?\b/i, label: "Kurta Sets" },
  { pattern: /\bkurtas?\b|\bkurtis?\b/i, label: "Kurtas" },
  { pattern: /\bsarees?\b/i, label: "Sarees" },
  { pattern: /\bdresses?\b/i, label: "Dresses" },
  { pattern: /\bjumpsuits?\b/i, label: "Jumpsuits" },
  { pattern: /\bjoggers?\b|\btrack pants?\b/i, label: "Track Pants" },
  { pattern: /\btrousers?\b|\bpants?\b|\bchinos?\b/i, label: "Trousers" },
  { pattern: /\bshorts?\b/i, label: "Shorts" },
  { pattern: /\btops?\b/i, label: "Tops" },
  { pattern: /\bskirts?\b/i, label: "Skirts" },
  { pattern: /\bpalazzos?\b/i, label: "Palazzos" },
  { pattern: /\brunning shoes?\b|\bsports shoes?\b/i, label: "Sports Shoes" },
  { pattern: /\bsneakers?\b|\bhigh-tops?\b/i, label: "Sneakers" },
  { pattern: /\bloafers?\b|\bformal shoes?\b/i, label: "Formal Shoes" },
  { pattern: /\bheels?\b/i, label: "Heels" },
  { pattern: /\bboots?\b/i, label: "Boots" },
  { pattern: /\bsandals?\b|\bclogs?\b/i, label: "Sandals" },
  { pattern: /\bslides?\b|\bflip flops?\b/i, label: "Flip Flops" },
  { pattern: /\bjuttis?\b/i, label: "Ethnic Footwear" },
  { pattern: /\bwallets?\b/i, label: "Wallets" },
  { pattern: /\bbackpacks?\b/i, label: "Backpacks" },
  { pattern: /\bhandbags?\b|\btote\b/i, label: "Handbags" },
  { pattern: /\bclutches?\b/i, label: "Clutches" },
  { pattern: /\bwatches?\b|\bsmartwatch/i, label: "Watches" },
  { pattern: /\bsunglasses?\b/i, label: "Sunglasses" },
  { pattern: /\bbelts?\b/i, label: "Belts" },
  { pattern: /\bscarves?\b|\bscarf\b/i, label: "Scarves" },
  { pattern: /\bsocks?\b/i, label: "Socks" },
  { pattern: /\bnecklace\b|\bjewellery\b|\bearrings?\b/i, label: "Jewellery" },
  {
    pattern: /\bheadphones?\b|\bearbuds?\b|\bairdopes?\b/i,
    label: "Headphones",
  },
  { pattern: /\bspeakers?\b/i, label: "Speakers" },
  { pattern: /\blaptops?\b/i, label: "Laptops" },
  { pattern: /\btablets?\b|\btab\b/i, label: "Tablets" },
  { pattern: /\bmouse\b|\bkeyboard\b/i, label: "Computer Accessories" },
  {
    pattern: /\bphone\b|\bgalaxy\b|\biphone\b|\boneplus\b/i,
    label: "Smartphones",
  },
  { pattern: /\bbooks?\b|\bnovel\b|\bguide\b/i, label: "Books" },
];

const SearchIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.5" />
    <path
      d="M11 11L14 14"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

const CloseIcon = ({ size = 13 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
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
);

const getProductGender = (product: Product): ProductGenderFilter | "" => {
  const idealFor = String(product.specifications?.["Ideal For"] ?? "");
  const searchableText =
    `${product.category} ${product.name} ${product.description} ${idealFor}`.toLowerCase();

  if (/\bboys?\b/.test(searchableText)) return "Boys";
  if (/\bgirls?\b/.test(searchableText)) return "Girls";
  if (/\bwomen\b|\bwoman\b/.test(searchableText)) return "Women";
  if (/\bmen\b|\bman\b/.test(searchableText)) return "Men";
  return "";
};

const getProductColor = (product: Product): string =>
  String(product.specifications?.Color ?? "").trim();

const getProductSubcategory = (product: Product): string | undefined =>
  (product as Product & { subcategory?: string }).subcategory;

const getCleanSubcategoryLabel = (
  product: Product,
  parentCategory?: string,
): string => {
  const raw = (getProductSubcategory(product) ?? "").trim();
  const leaf = raw.includes(">") ? (raw.split(">").pop() ?? "").trim() : raw;
  const cleaned = leaf
    .replace(/\s+(under|above|below|over|from)\s*₹?\s*[\d,]+.*$/i, "")
    .trim();

  const normalizedParent = (parentCategory ?? product.category ?? "")
    .trim()
    .toLowerCase();

  if (
    cleaned &&
    cleaned.toLowerCase() !== normalizedParent &&
    cleaned.toLowerCase() !== "unisex" &&
    cleaned.toLowerCase() !== "clothing"
  ) {
    return cleaned;
  }

  const inferred = PRODUCT_SUBCATEGORY_KEYWORDS.find((entry) =>
    entry.pattern.test(product.name),
  );
  if (inferred) {
    return inferred.label;
  }

  return cleaned || product.category;
};

const getCountByPredicate = (
  products: Product[] | undefined,
  predicate: (product: Product) => boolean,
): number => products?.filter(predicate).length ?? 0;

const getAlphabetForLabel = (label: string): string => {
  const firstCharacter = label.trim().charAt(0).toUpperCase();
  return /^[A-Z]$/.test(firstCharacter) ? firstCharacter : "#";
};

const groupItemsByAlphabet = (
  items: FilterModalItem[],
): Array<{ alphabet: string; items: FilterModalItem[] }> => {
  return alphabetOptions
    .map((alphabet) => ({
      alphabet,
      items: items
        .filter((item) => getAlphabetForLabel(item.label) === alphabet)
        .sort(
          (first, second) =>
            second.count - first.count ||
            first.label.localeCompare(second.label),
        ),
    }))
    .filter((group) => group.items.length > 0);
};

const toggleValueInList = (list: string[], value: string): string[] => {
  const exists = list.some(
    (item) => item.toLowerCase() === value.toLowerCase(),
  );
  return exists
    ? list.filter((item) => item.toLowerCase() !== value.toLowerCase())
    : [...list, value];
};

const ProductFilter = ({
  filters,
  categories,
  brands,
  products,
  baseCategory = "",
  showCategoryFilter = true,
  onFilterChange,
  onClearFilters,
}: ProductFilterProps) => {
  const [categorySearch, setCategorySearch] = useState<string>("");
  const [brandSearch, setBrandSearch] = useState<string>("");
  const [colorSearch, setColorSearch] = useState<string>("");

  const [isCategorySearchOpen, setIsCategorySearchOpen] =
    useState<boolean>(false);
  const [isBrandSearchOpen, setIsBrandSearchOpen] = useState<boolean>(false);
  const [isColorSearchOpen, setIsColorSearchOpen] = useState<boolean>(false);
  const [isColorExpanded, setIsColorExpanded] = useState<boolean>(false);

  const [moreFilterType, setMoreFilterType] = useState<MoreFilterType | null>(
    null,
  );
  const [moreFilterSearch, setMoreFilterSearch] = useState<string>("");
  const [activeAlphabet, setActiveAlphabet] = useState<string>("");
  const moreFilterRef = useRef<HTMLDivElement | null>(null);
  const colorSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!moreFilterType) return;

    const handleOutsideClick = (event: MouseEvent): void => {
      if (
        moreFilterRef.current &&
        !moreFilterRef.current.contains(event.target as Node)
      ) {
        setMoreFilterType(null);
        setMoreFilterSearch("");
        setActiveAlphabet("");
      }
    };

    const handleEscape = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        setMoreFilterType(null);
        setMoreFilterSearch("");
        setActiveAlphabet("");
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [moreFilterType]);

  const normalizedBaseCategory = baseCategory.trim().toLowerCase();

  const activeCategories = useMemo<string[]>(() => {
    if (filters.selectedCategories?.length) return filters.selectedCategories;
    return filters.category ? [filters.category] : [];
  }, [filters.selectedCategories, filters.category]);

  /* Exclude the page-level scope (e.g. "Beauty" on /personal-care) so leaf
     subcategory checkboxes never auto-check and Clear All stays hidden until
     the user picks an actual filter. */
  const userSelectedCategories = useMemo<string[]>(() => {
    if (!normalizedBaseCategory) return activeCategories;
    return activeCategories.filter(
      (cat) => cat.trim().toLowerCase() !== normalizedBaseCategory,
    );
  }, [activeCategories, normalizedBaseCategory]);

  const activeBrands = useMemo<string[]>(() => {
    if (filters.selectedBrands?.length) return filters.selectedBrands;
    return filters.brand ? [filters.brand] : [];
  }, [filters.selectedBrands, filters.brand]);

  const contextScopedProducts = useMemo<Product[]>(() => {
    if (!products?.length) return [];

    return products.filter((product) => {
      if (userSelectedCategories.length > 0) {
        const cleanLabel = getCleanSubcategoryLabel(product, filters.category);
        const matchesCategory = userSelectedCategories.some(
          (cat) =>
            product.category.toLowerCase() === cat.toLowerCase() ||
            cleanLabel.toLowerCase() === cat.toLowerCase(),
        );
        if (!matchesCategory) {
          return false;
        }
      }
      if (
        filters.gender &&
        getProductGender(product).toLowerCase() !== filters.gender.toLowerCase()
      ) {
        return false;
      }
      if (activeBrands.length > 0) {
        const matchesBrand = activeBrands.some(
          (brand) => brand.toLowerCase() === product.brand.toLowerCase(),
        );
        if (!matchesBrand) {
          return false;
        }
      }
      return true;
    });
  }, [
    products,
    userSelectedCategories,
    activeBrands,
    filters.category,
    filters.gender,
  ]);

  const activeParentMatchedLabels = useMemo<Set<string>>(() => {
    const matched = new Set<string>();
    if (!products?.length || userSelectedCategories.length === 0) return matched;

    const activeSet = new Set(
      userSelectedCategories.map((cat) => cat.toLowerCase()),
    );
    const activeBrandSet = new Set(
      activeBrands.map((brand) => brand.toLowerCase()),
    );

    products.forEach((product) => {
      if (!activeSet.has(product.category.toLowerCase())) return;
      if (
        filters.gender &&
        getProductGender(product).toLowerCase() !== filters.gender.toLowerCase()
      ) {
        return;
      }
      if (
        activeBrandSet.size > 0 &&
        !activeBrandSet.has(product.brand.toLowerCase())
      ) {
        return;
      }
      matched.add(
        getCleanSubcategoryLabel(product, filters.category).toLowerCase(),
      );
    });

    return matched;
  }, [
    products,
    userSelectedCategories,
    activeBrands,
    filters.gender,
    filters.category,
  ]);

  const isCategoryItemActive = useCallback(
    (label: string): boolean => {
      const lower = label.toLowerCase();
      return (
        userSelectedCategories.some((item) => item.toLowerCase() === lower) ||
        activeParentMatchedLabels.has(lower) ||
        filters.searchText.toLowerCase() === lower
      );
    },
    [userSelectedCategories, activeParentMatchedLabels, filters.searchText],
  );

  const derivedCategoryLabels = useMemo<FilterModalItem[]>(() => {
    if (!products?.length) {
      return categories.map((category) => ({
        label: category,
        value: category,
        count: 0,
      }));
    }

    const sourceProducts = filters.gender
      ? products.filter(
          (product) =>
            getProductGender(product).toLowerCase() ===
            filters.gender.toLowerCase(),
        )
      : products;

    const categoryMap = new Map<string, { label: string; count: number }>();

    sourceProducts.forEach((product) => {
      const label = getCleanSubcategoryLabel(product, filters.category);
      const key = label.toLowerCase();
      const existing = categoryMap.get(key);

      if (existing) {
        existing.count += 1;
        const existingCaps = (existing.label.match(/[A-Z]/g) ?? []).length;
        const candidateCaps = (label.match(/[A-Z]/g) ?? []).length;
        if (candidateCaps > existingCaps) {
          existing.label = label;
        }
      } else {
        categoryMap.set(key, { label, count: 1 });
      }
    });

    return Array.from(categoryMap.values())
      .map(({ label, count }) => ({ label, value: label, count }))
      .sort((first, second) => {
        const firstActive = isCategoryItemActive(first.label) ? 1 : 0;
        const secondActive = isCategoryItemActive(second.label) ? 1 : 0;
        return (
          secondActive - firstActive ||
          second.count - first.count ||
          first.label.localeCompare(second.label)
        );
      });
  }, [
    products,
    categories,
    filters.category,
    filters.gender,
    isCategoryItemActive,
  ]);

  const brandItems = useMemo<FilterModalItem[]>(() => {
    const sourceProducts =
      userSelectedCategories.length > 0 || filters.gender
        ? contextScopedProducts
        : products;

    return brands
      .map((brand) => ({
        label: brand,
        value: brand,
        count: getCountByPredicate(
          sourceProducts,
          (product) => product.brand === brand,
        ),
      }))
      .filter((item) =>
        userSelectedCategories.length > 0 || filters.gender
          ? item.count > 0
          : true,
      )
      .sort(
        (first, second) =>
          second.count - first.count || first.label.localeCompare(second.label),
      );
  }, [
    brands,
    products,
    contextScopedProducts,
    userSelectedCategories.length,
    filters.gender,
  ]);

  const filteredCategoryLabels = useMemo(() => {
    const query = categorySearch.trim().toLowerCase();
    return derivedCategoryLabels.filter((category) =>
      category.label.toLowerCase().includes(query),
    );
  }, [derivedCategoryLabels, categorySearch]);

  const filteredBrands = useMemo(() => {
    const query = brandSearch.trim().toLowerCase();
    return brandItems.filter((brand) =>
      brand.label.toLowerCase().includes(query),
    );
  }, [brandItems, brandSearch]);

  const filteredColors = useMemo(() => {
    const query = colorSearch.trim().toLowerCase();
    return colorOptions.filter((color) =>
      color.label.toLowerCase().includes(query),
    );
  }, [colorSearch]);

  const visibleColors = useMemo(() => {
    return isColorExpanded ? filteredColors : filteredColors.slice(0, 7);
  }, [filteredColors, isColorExpanded]);

  const hiddenColorCount = Math.max(
    filteredColors.length - visibleColors.length,
    0,
  );

  const moreFilterSourceItems = useMemo<FilterModalItem[]>(() => {
    return moreFilterType === "categories" ? derivedCategoryLabels : brandItems;
  }, [moreFilterType, derivedCategoryLabels, brandItems]);

  const availableAlphabets = useMemo<Set<string>>(() => {
    const query = moreFilterSearch.trim().toLowerCase();
    const letters = new Set<string>();
    moreFilterSourceItems.forEach((item) => {
      if (!query || item.label.toLowerCase().includes(query)) {
        letters.add(getAlphabetForLabel(item.label));
      }
    });
    return letters;
  }, [moreFilterSourceItems, moreFilterSearch]);

  const moreFilterItems = useMemo<FilterModalItem[]>(() => {
    const query = moreFilterSearch.trim().toLowerCase();

    return moreFilterSourceItems.filter((item) => {
      const matchesSearch = !query || item.label.toLowerCase().includes(query);
      const matchesAlphabet =
        !activeAlphabet || getAlphabetForLabel(item.label) === activeAlphabet;
      return matchesSearch && matchesAlphabet;
    });
  }, [moreFilterSourceItems, moreFilterSearch, activeAlphabet]);

  const groupedMoreFilterItems = useMemo(
    () => groupItemsByAlphabet(moreFilterItems),
    [moreFilterItems],
  );

  const hasAnyFilter =
    Boolean(filters.searchText) ||
    Boolean(filters.gender) ||
    userSelectedCategories.length > 0 ||
    activeBrands.length > 0 ||
    Boolean(filters.color) ||
    Boolean(filters.priceRange) ||
    filters.priceMin > MIN_PRICE ||
    filters.priceMax < MAX_PRICE ||
    Boolean(filters.discount) ||
    Boolean(filters.availability);

  const handleGenderChange = (gender: ProductGenderFilter): void => {
    onFilterChange(
      "gender",
      filters.gender.toLowerCase() === gender.toLowerCase() ? "" : gender,
    );
  };

  const handleCategoryChange = (categoryLabel: string): void => {
    const updated = toggleValueInList(userSelectedCategories, categoryLabel);
    onFilterChange("selectedCategories", updated);
    onFilterChange(
      "category",
      updated.length === 1
        ? (updated[0] as ProductFilters["category"])
        : ((baseCategory || "") as ProductFilters["category"]),
    );
  };

  const handleBrandChange = (brand: string): void => {
    const updated = toggleValueInList(activeBrands, brand);
    onFilterChange("selectedBrands", updated);
    onFilterChange("brand", updated.length === 1 ? updated[0] : "");
  };

  const handleColorChange = (color: ProductColorFilter): void => {
    onFilterChange("color", filters.color === color ? "" : color);
  };

  const handleToggleColors = (currentButton: HTMLButtonElement): void => {
    currentButton.blur();
    const section = colorSectionRef.current;
    const beforeTop = section?.getBoundingClientRect().top ?? null;

    setIsColorExpanded((prev) => !prev);

    if (section && beforeTop !== null) {
      requestAnimationFrame(() => {
        const afterTop = section.getBoundingClientRect().top;
        const delta = afterTop - beforeTop;
        if (Math.abs(delta) > 1) {
          window.scrollBy({ top: delta, behavior: "instant" });
        }
      });
    }
  };

  const handleOpenMoreFilter = (type: MoreFilterType): void => {
    setMoreFilterType(type);
    setMoreFilterSearch("");
    setActiveAlphabet("");
  };

  const handleCloseMoreFilter = (): void => {
    setMoreFilterType(null);
    setMoreFilterSearch("");
    setActiveAlphabet("");
  };

  const handleClearFilterUI = (): void => {
    setCategorySearch("");
    setBrandSearch("");
    setColorSearch("");
    setIsCategorySearchOpen(false);
    setIsBrandSearchOpen(false);
    setIsColorSearchOpen(false);
    setIsColorExpanded(false);
    setMoreFilterType(null);
    setMoreFilterSearch("");
    setActiveAlphabet("");
  };

  const isBrandItemActive = (brand: string): boolean => {
    return activeBrands.some(
      (item) => item.toLowerCase() === brand.toLowerCase(),
    );
  };

  const isMoreFilterItemActive = (item: FilterModalItem): boolean => {
    if (moreFilterType === "brands") return isBrandItemActive(item.value);
    return isCategoryItemActive(item.label);
  };

  const handleMoreFilterItemChange = (item: FilterModalItem): void => {
    if (moreFilterType === "brands") {
      handleBrandChange(item.value);
      return;
    }

    handleCategoryChange(item.value);
  };

  const handleMinPriceChange = (value: number): void => {
    const clamped = Math.max(MIN_PRICE, Math.min(value, filters.priceMax));
    onFilterChange("priceMin", clamped);
    onFilterChange("priceRange", "");
  };

  const handleMaxPriceChange = (value: number): void => {
    const clamped = Math.min(MAX_PRICE, Math.max(value, filters.priceMin));
    onFilterChange("priceMax", clamped);
    onFilterChange("priceRange", "");
  };

  const renderMoreFilterPanel = (type: MoreFilterType) => {
    if (moreFilterType !== type) return null;

    return (
      <div
        ref={moreFilterRef}
        className="more-filter-overlay-base"
        role="dialog"
        aria-modal="false"
        aria-label={type === "categories" ? "All categories" : "All brands"}
      >
        <div className="more-filter-modal">
          <div className="more-filter-toolbar">
            <input
              type="text"
              className="more-filter-search"
              value={moreFilterSearch}
              onChange={(event) => setMoreFilterSearch(event.target.value)}
              placeholder={
                type === "categories" ? "Search Categories" : "Search Brands"
              }
              autoFocus
            />

            <div className="alphabet-row">
              {alphabetOptions.map((alphabet) => {
                const hasItems = availableAlphabets.has(alphabet);
                return (
                  <button
                    type="button"
                    disabled={!hasItems}
                    className={activeAlphabet === alphabet ? "active" : ""}
                    key={alphabet}
                    onClick={() =>
                      setActiveAlphabet(
                        activeAlphabet === alphabet ? "" : alphabet,
                      )
                    }
                  >
                    {alphabet}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              className="more-filter-close"
              onClick={handleCloseMoreFilter}
              aria-label="Close more filters"
            >
              <CloseIcon size={18} />
            </button>
          </div>

          <div className="more-filter-content">
            {groupedMoreFilterItems.length === 0 ? (
              <div className="more-filter-empty">No items found.</div>
            ) : (
              <div className="more-filter-flow">
                {groupedMoreFilterItems.flatMap((group) => [
                  <div
                    className="more-filter-letter"
                    key={`letter-${group.alphabet}`}
                  >
                    {group.alphabet}
                  </div>,
                  ...group.items.map((item) => {
                    const isActive = isMoreFilterItemActive(item);

                    return (
                      <label
                        className="more-filter-option"
                        key={`${group.alphabet}-${item.label}`}
                      >
                        <input
                          type="checkbox"
                          checked={isActive}
                          onChange={() => handleMoreFilterItemChange(item)}
                        />
                        <span className="checkbox-ui" />
                        <span className="option-label">{item.label}</span>
                        <span className="option-count">({item.count})</span>
                      </label>
                    );
                  }),
                ])}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <aside className="condition-render-verticalFilters condition-render-boundary-top">
      <div className="header-container">
        <span className="header-title">Filters</span>
        {hasAnyFilter ? (
          <button
            type="button"
            className="header-clearAllBtn"
            onClick={() => {
              onClearFilters();
              handleClearFilterUI();
            }}
          >
            Clear All
          </button>
        ) : null}
      </div>

      {/* Gender Filter */}
      <section className="vertical-filters-filters">
        <ul className="gender-list">
          {genderOptions.map((gender) => (
            <li key={gender}>
              <label className="common-customRadio vertical-filters-label vertical-filters-label--strong">
                <input
                  type="radio"
                  name="gender"
                  checked={
                    filters.gender.toLowerCase() === gender.toLowerCase()
                  }
                  onChange={() => handleGenderChange(gender)}
                />
                <span className="common-radioIndicator" />
                <span className="vertical-filters-labelText">{gender}</span>
              </label>
            </li>
          ))}
        </ul>
      </section>

      {/* Categories Filter */}
      {showCategoryFilter ? (
        <section
          className={`vertical-filters-filters more-filter-anchor ${
            moreFilterType === "categories"
              ? "vertical-filters-filters--active"
              : ""
          }`.trim()}
        >
          <div className="vertical-filters-headerRow">
            {!isCategorySearchOpen ? (
              <h6 className="vertical-filters-header">Categories</h6>
            ) : null}

            <div className="filter-search-filterSearchBox">
              {isCategorySearchOpen ? (
                <input
                  type="text"
                  className="filter-search-inputBox"
                  value={categorySearch}
                  onChange={(event) => setCategorySearch(event.target.value)}
                  placeholder="Search for Categories"
                  autoFocus
                />
              ) : null}

              <button
                type="button"
                className={`filter-search-iconBtn ${
                  isCategorySearchOpen ? "filter-search-iconBtn--inside" : ""
                }`.trim()}
                onClick={() => {
                  setIsCategorySearchOpen((prev) => !prev);
                  if (isCategorySearchOpen) setCategorySearch("");
                }}
                aria-label={
                  isCategorySearchOpen
                    ? "Close category search"
                    : "Search categories"
                }
              >
                {isCategorySearchOpen ? <CloseIcon /> : <SearchIcon />}
              </button>
            </div>
          </div>

          <ul className="categories-list">
            {filteredCategoryLabels.slice(0, 8).map((category) => {
              const isActive = isCategoryItemActive(category.label);

              return (
                <li key={category.label}>
                  <label className="common-customCheckbox vertical-filters-label">
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={() => handleCategoryChange(category.label)}
                    />
                    <span className="common-checkboxIndicator" />
                    <span className="vertical-filters-labelText">
                      {category.label}
                    </span>
                    <span className="categories-num">({category.count})</span>
                  </label>
                </li>
              );
            })}
          </ul>

          {filteredCategoryLabels.length > 8 ? (
            <button
              type="button"
              className="categories-more"
              onClick={() => handleOpenMoreFilter("categories")}
            >
              + {filteredCategoryLabels.length - 8} more
            </button>
          ) : null}

          {renderMoreFilterPanel("categories")}
        </section>
      ) : null}

      {/* Brand Filter */}
      <section
        className={`vertical-filters-filters brand-container more-filter-anchor ${
          moreFilterType === "brands" ? "vertical-filters-filters--active" : ""
        }`.trim()}
      >
        <div className="vertical-filters-headerRow">
          {!isBrandSearchOpen ? (
            <h6 className="vertical-filters-header">Brand</h6>
          ) : null}

          <div className="filter-search-filterSearchBox">
            {isBrandSearchOpen ? (
              <input
                type="text"
                className="filter-search-inputBox"
                value={brandSearch}
                onChange={(event) => setBrandSearch(event.target.value)}
                placeholder="Search for Brand"
                autoFocus
              />
            ) : null}

            <button
              type="button"
              className={`filter-search-iconBtn ${
                isBrandSearchOpen ? "filter-search-iconBtn--inside" : ""
              }`.trim()}
              onClick={() => {
                setIsBrandSearchOpen((prev) => !prev);
                if (isBrandSearchOpen) setBrandSearch("");
              }}
              aria-label={
                isBrandSearchOpen ? "Close brand search" : "Search brands"
              }
            >
              {isBrandSearchOpen ? <CloseIcon /> : <SearchIcon />}
            </button>
          </div>
        </div>

        <ul className="brand-list">
          {filteredBrands.slice(0, 8).map((brand) => (
            <li key={brand.label}>
              <label className="common-customCheckbox vertical-filters-label">
                <input
                  type="checkbox"
                  checked={isBrandItemActive(brand.label)}
                  onChange={() => handleBrandChange(brand.label)}
                />
                <span className="common-checkboxIndicator" />
                <span className="vertical-filters-labelText">
                  {brand.label}
                </span>
                <span className="brand-num">({brand.count})</span>
              </label>
            </li>
          ))}
        </ul>

        {filteredBrands.length > 8 ? (
          <button
            type="button"
            className="brand-more"
            onClick={() => handleOpenMoreFilter("brands")}
          >
            + {filteredBrands.length - 8} more
          </button>
        ) : null}

        {renderMoreFilterPanel("brands")}
      </section>

      {/* Price Filter */}
      <section className="vertical-filters-filters">
        <div className="vertical-filters-headerRow">
          <h6 className="vertical-filters-header">Price</h6>
        </div>

        <div className="slider-sliderContainer">
          <div className="slider-root">
            <div className="slider-rootRail">
              <div
                className="slider-rootRailRange"
                style={{
                  left: `${(filters.priceMin / MAX_PRICE) * 100}%`,
                  right: `${100 - (filters.priceMax / MAX_PRICE) * 100}%`,
                }}
              />
            </div>

            <input
              type="range"
              min={MIN_PRICE}
              max={MAX_PRICE}
              step={PRICE_STEP}
              value={filters.priceMin}
              onChange={(event) =>
                handleMinPriceChange(Number(event.target.value))
              }
              className="slider-rangeInput slider-rootRailThumbLeft"
              aria-label="Minimum price"
            />

            <input
              type="range"
              min={MIN_PRICE}
              max={MAX_PRICE}
              step={PRICE_STEP}
              value={filters.priceMax}
              onChange={(event) =>
                handleMaxPriceChange(Number(event.target.value))
              }
              className="slider-rangeInput slider-rootRailThumbRight"
              aria-label="Maximum price"
            />
          </div>

          <div className="slider-dotContainer">
            {formatPriceRangeLabel(filters.priceMin, filters.priceMax)}
          </div>
        </div>
      </section>

      {/* Color Filter */}
      <section ref={colorSectionRef} className="vertical-filters-filters">
        <div className="vertical-filters-headerRow">
          {!isColorSearchOpen ? (
            <h6 className="vertical-filters-header">Color</h6>
          ) : null}

          <div className="filter-search-filterSearchBox">
            {isColorSearchOpen ? (
              <input
                type="text"
                className="filter-search-inputBox"
                value={colorSearch}
                onChange={(event) => {
                  setColorSearch(event.target.value);
                  setIsColorExpanded(true);
                }}
                placeholder="Search for Color"
                autoFocus
              />
            ) : null}

            <button
              type="button"
              className={`filter-search-iconBtn ${
                isColorSearchOpen ? "filter-search-iconBtn--inside" : ""
              }`.trim()}
              onClick={() => {
                setIsColorSearchOpen((prev) => !prev);
                if (isColorSearchOpen) {
                  setColorSearch("");
                  setIsColorExpanded(false);
                }
              }}
              aria-label={
                isColorSearchOpen ? "Close color search" : "Search colors"
              }
            >
              {isColorSearchOpen ? <CloseIcon /> : <SearchIcon />}
            </button>
          </div>
        </div>

        <ul className="colour-list">
          {visibleColors.map((color) => {
            const count = getCountByPredicate(
              contextScopedProducts.length > 0
                ? contextScopedProducts
                : products,
              (product) =>
                getProductColor(product).toLowerCase() ===
                color.label.toLowerCase(),
            );

            return (
              <li className="colour-listItem" key={color.label}>
                <label className="common-customCheckbox vertical-filters-label">
                  <input
                    type="checkbox"
                    checked={filters.color === color.label}
                    onChange={() => handleColorChange(color.label)}
                  />
                  <span className="common-checkboxIndicator" />
                  <span
                    className="colour-colorDisplay"
                    style={{ background: color.hex }}
                  />
                  <span className="vertical-filters-labelText">
                    {color.label}
                  </span>
                  {products ? (
                    <span className="colour-num">({count})</span>
                  ) : null}
                </label>
              </li>
            );
          })}
        </ul>

        {filteredColors.length > 7 ? (
          <button
            type="button"
            className="colour-more"
            onMouseDown={(e) => e.preventDefault()}
            onClick={(e) => {
              handleToggleColors(e.currentTarget);
            }}
          >
            {isColorExpanded ? "Show Less" : `+ ${hiddenColorCount} more`}
          </button>
        ) : null}
      </section>

      {/* Discount Range Filter */}
      <section className="vertical-filters-filters">
        <div className="vertical-filters-headerRow">
          <h6 className="vertical-filters-header">Discount Range</h6>
        </div>

        <ul className="discount-list">
          {discountOptions.map((option) => (
            <li key={option.value}>
              <label className="common-customRadio vertical-filters-label">
                <input
                  type="radio"
                  name="discount"
                  checked={filters.discount === option.value}
                  onChange={() =>
                    onFilterChange(
                      "discount",
                      filters.discount === option.value ? "" : option.value,
                    )
                  }
                />
                <span className="common-radioIndicator" />
                <span className="vertical-filters-labelText">
                  {option.label}
                </span>
              </label>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  );
};

export default ProductFilter;