import { useId, useMemo } from "react";

import type { Product } from "../../types/product";
import "./ProductSizeSelector.css";

/* ==========================================================================
   Inline SVG Icons
   ========================================================================== */

const RulerIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z" />
    <path d="m14.5 12.5 2-2" />
    <path d="m11.5 9.5 2-2" />
    <path d="m8.5 6.5 2-2" />
    <path d="m17.5 15.5 2-2" />
  </svg>
);

const ChevronRightIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m9 18 6-6-6-6" />
  </svg>
);

const CheckIcon = () => (
  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const AlertCircleIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

const AlertCircleFillIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm1 15h-2v-2h2Zm0-4h-2V7h2Z" />
  </svg>
);

/* ==========================================================================
   Types
   ========================================================================== */

export interface ProductSizeOption {
  size: string;
  stock?: number;
  available?: boolean;
}

interface ProductSizeSelectorProps {
  product: Product;
  sizes?: Array<string | ProductSizeOption>;
  selectedSize: string;
  onSizeChange: (size: string) => void;
  disabled?: boolean;
  required?: boolean;
  errorMessage?: string;
  showStockCount?: boolean;
  showSizeGuide?: boolean;
  onOpenSizeChart?: () => void;
  onSizeGuideClick?: () => void;
  className?: string;
}

interface NormalizedSizeOption {
  size: string;
  stock?: number;
  available: boolean;
}

/* ==========================================================================
   Constants & Helpers
   ========================================================================== */

const LOW_STOCK_THRESHOLD = 5;

const normalizeSizeOption = (
  sizeOption: string | ProductSizeOption
): NormalizedSizeOption => {
  if (typeof sizeOption === "string") {
    return {
      size: sizeOption.trim(),
      available: true
    };
  }

  const normalizedStock =
    typeof sizeOption.stock === "number" && Number.isFinite(sizeOption.stock)
      ? Math.max(0, Math.floor(sizeOption.stock))
      : undefined;

  const isAvailable =
    sizeOption.available ??
    (normalizedStock === undefined || normalizedStock > 0);

  return {
    size: sizeOption.size.trim(),
    stock: normalizedStock,
    available: isAvailable
  };
};

const getSizeSectionTitle = (product: Product): string => {
  if (product.category === "Footwear") {
    return "Select Size (UK Size)";
  }
  return "Select Size";
};

const createInputIdPart = (size: string): string => {
  const sanitizedSize = size
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
  return sanitizedSize || "size";
};

/* ==========================================================================
   Product Size Selector Component
   ========================================================================== */

const ProductSizeSelector = ({
  product,
  sizes,
  selectedSize,
  onSizeChange,
  disabled = false,
  required = true,
  errorMessage = "",
  showStockCount = true,
  showSizeGuide = true,
  onOpenSizeChart,
  onSizeGuideClick,
  className = ""
}: ProductSizeSelectorProps) => {
  const generatedId = useId();

  const sourceSizes = useMemo<Array<string | ProductSizeOption>>(() => {
    if (Array.isArray(sizes) && sizes.length > 0) {
      return sizes;
    }
    return product.sizeOptions ?? [];
  }, [product.sizeOptions, sizes]);

  const normalizedSizes = useMemo<NormalizedSizeOption[]>(() => {
    const uniqueSizes = new Map<string, NormalizedSizeOption>();

    sourceSizes.forEach((sizeOption) => {
      const normalizedOption = normalizeSizeOption(sizeOption);
      const trimmedSize = normalizedOption.size.trim();
      if (!trimmedSize) {
        return;
      }

      const normalizedKey = trimmedSize.toLowerCase();
      if (!uniqueSizes.has(normalizedKey)) {
        uniqueSizes.set(normalizedKey, {
          ...normalizedOption,
          size: trimmedSize
        });
      }
    });

    return Array.from(uniqueSizes.values());
  }, [sourceSizes]);

  const normalizedSelectedSize = selectedSize.trim().toLowerCase();

  const selectedSizeOption = useMemo(() => {
    return normalizedSizes.find(
      (sizeOption) => sizeOption.size.toLowerCase() === normalizedSelectedSize
    );
  }, [normalizedSelectedSize, normalizedSizes]);

  const availableSizeCount = useMemo(() => {
    return normalizedSizes.filter((sizeOption) => sizeOption.available).length;
  }, [normalizedSizes]);

  const hasError = Boolean(errorMessage.trim());
  const hasAvailableSizes = availableSizeCount > 0;
  const hasSizeChart = Boolean(product.sizeChart?.rows?.length);

  const sizeGuideHandler = onOpenSizeChart ?? onSizeGuideClick;
  const shouldShowSizeGuide =
    showSizeGuide && hasSizeChart && Boolean(sizeGuideHandler);

  const handleSizeChange = (sizeOption: NormalizedSizeOption): void => {
    if (disabled || !sizeOption.available) {
      return;
    }
    onSizeChange(sizeOption.size);
  };

  const handleSizeGuideClick = (): void => {
    if (disabled) {
      return;
    }
    sizeGuideHandler?.();
  };

  if (normalizedSizes.length === 0) {
    return null;
  }

  return (
    <section
      className={`product-size-selector ${
        disabled ? "product-size-selector-disabled" : ""
      } ${hasError ? "product-size-selector-invalid" : ""} ${className}`.trim()}
      aria-labelledby={`${generatedId}-title`}
    >
      <div className="product-size-selector-header">
        <div className="product-size-selector-heading">
          <h3
            id={`${generatedId}-title`}
            className="product-size-selector-title"
          >
            {getSizeSectionTitle(product)}

            {required ? (
              <>
                <span className="product-size-required" aria-hidden="true">
                  *
                </span>
                <span className="pdp-size-sr-only">Required</span>
              </>
            ) : null}
          </h3>

          {selectedSizeOption ? (
            <span className="product-selected-size-label" aria-live="polite">
              Selected: <strong>{selectedSizeOption.size}</strong>
            </span>
          ) : null}
        </div>

        {shouldShowSizeGuide ? (
          <button
            type="button"
            className="product-size-guide-button"
            disabled={disabled}
            aria-label={`Open size guide for ${product.name}`}
            onClick={handleSizeGuideClick}
          >
            <RulerIcon />
            <span>Size Guide</span>
            <ChevronRightIcon />
          </button>
        ) : null}
      </div>

      {hasAvailableSizes ? (
        <div
          className="product-size-options"
          aria-label={`Available sizes for ${product.name}`}
          aria-required={required}
          aria-invalid={hasError}
          aria-describedby={
            hasError ? `${generatedId}-error` : `${generatedId}-help`
          }
        >
          {normalizedSizes.map((sizeOption, index) => {
            const isSelected =
              normalizedSelectedSize === sizeOption.size.toLowerCase();
            const isUnavailable = !sizeOption.available;
            const isOptionDisabled = disabled || isUnavailable;
            const isLowStock =
              sizeOption.available &&
              typeof sizeOption.stock === "number" &&
              sizeOption.stock > 0 &&
              sizeOption.stock <= LOW_STOCK_THRESHOLD;

            const inputId = `${generatedId}-${createInputIdPart(
              sizeOption.size
            )}-${index}`;

            return (
              <div
                className="product-size-option-wrapper"
                key={`${sizeOption.size}-${index}`}
              >
                <input
                  id={inputId}
                  className="product-size-input pdp-size-sr-only"
                  type="radio"
                  name={`${generatedId}-product-size`}
                  value={sizeOption.size}
                  checked={isSelected}
                  disabled={isOptionDisabled}
                  onChange={() => handleSizeChange(sizeOption)}
                />

                <label
                  className={`product-size-option ${
                    isSelected ? "selected" : ""
                  } ${isUnavailable ? "unavailable" : ""} ${
                    isLowStock ? "low-stock" : ""
                  }`.trim()}
                  htmlFor={inputId}
                  title={
                    isUnavailable
                      ? `${sizeOption.size} is unavailable`
                      : `Select size ${sizeOption.size}`
                  }
                >
                  <span className="product-size-value">
                    {sizeOption.size}
                  </span>

                  {isSelected ? (
                    <span
                      className="product-size-selected-icon"
                      aria-hidden="true"
                    >
                      <CheckIcon />
                    </span>
                  ) : null}

                  {isUnavailable ? (
                    <>
                      <span
                        className="product-size-unavailable-line"
                        aria-hidden="true"
                      />
                      <span className="pdp-size-sr-only">Unavailable</span>
                    </>
                  ) : null}
                </label>

                {showStockCount &&
                isLowStock &&
                sizeOption.stock !== undefined ? (
                  <span
                    className="product-size-stock-message"
                    aria-label={`${sizeOption.stock} units remaining for size ${sizeOption.size}`}
                  >
                    {sizeOption.stock} left
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="product-size-empty-state" role="status">
          <AlertCircleIcon />
          <span>All sizes are currently unavailable.</span>
        </div>
      )}

      {hasError ? (
        <p
          id={`${generatedId}-error`}
          className="product-size-error-message"
          role="alert"
        >
          <AlertCircleFillIcon />
          <span>{errorMessage}</span>
        </p>
      ) : (
        <p id={`${generatedId}-help`} className="product-size-help-text">
          {selectedSizeOption
            ? `Size ${selectedSizeOption.size} is selected.`
            : required
            ? "Please select an available size before continuing."
            : "You can optionally select an available size."}
        </p>
      )}
    </section>
  );
};

export default ProductSizeSelector;