import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";

import type {
  Product,
  ProductSizeChartRow,
  ProductSizeOption,
} from "../../types/product";

import {
  recommendProductSize,
  type PreferredFit,
  type SizeRecommendationInput,
  type SizeRecommendationResult,
} from "../../utils/sizeRecommendation";

import "./pdpPanelsFlat.css";

/* ==========================================================================
   Inline SVG Icons
   ========================================================================== */

const RulerIcon = ({ size = 16 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z" />
    <path d="m14.5 12.5 2-2" />
    <path d="m11.5 9.5 2-2" />
    <path d="m8.5 6.5 2-2" />
    <path d="m17.5 15.5 2-2" />
  </svg>
);

const ChevronDownIcon = ({ className = "" }: { className?: string }) => (
  <svg
    className={className}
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
    <path d="m6 9 6 6 6-6" />
  </svg>
);

const CheckIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const AlertCircleIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

const SparkleIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
  </svg>
);

const CheckCircleIcon = ({ size = 20 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="10" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

const CheckCircleFillIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm4.7 8.3-5.2 5.2a1 1 0 0 1-1.4 0l-2.6-2.6a1 1 0 1 1 1.4-1.4l1.9 1.9 4.5-4.5a1 1 0 0 1 1.4 1.4Z" />
  </svg>
);

/* ==========================================================================
   Types
   ========================================================================== */

interface ProductSizeRecommendationCardProps {
  product: Product;
  selectedSize?: string;
  onSelectSize: (size: string) => void;
}

interface RecommendationFormValues {
  chest: string;
  waist: string;
  hip: string;
  footLength: string;
  preferredFit: PreferredFit;
}

interface AvailableMeasurements {
  chest: boolean;
  waist: boolean;
  hip: boolean;
  footLength: boolean;
}

interface ProductSizeOptionLike {
  size: string;
  stock?: number;
  available?: boolean;
}

type ProductSizeValue = string | ProductSizeOptionLike | ProductSizeOption;

type RecommendationChartRow = Record<string, string | number | undefined>;

interface FitOption {
  value: PreferredFit;
  label: string;
}

/* ==========================================================================
   Constants
   ========================================================================== */

const initialFormValues: RecommendationFormValues = {
  chest: "",
  waist: "",
  hip: "",
  footLength: "",
  preferredFit: "REGULAR",
};

const FIT_OPTIONS: FitOption[] = [
  { value: "SLIM", label: "Slim Fit" },
  { value: "REGULAR", label: "Regular Fit" },
  { value: "RELAXED", label: "Relaxed Fit" },
];

/* ==========================================================================
   Helpers
   ========================================================================== */

const isProductSizeOption = (
  value: ProductSizeValue,
): value is ProductSizeOptionLike => {
  return (
    typeof value === "object" &&
    value !== null &&
    "size" in value &&
    typeof value.size === "string"
  );
};

const getSizeLabel = (sizeOption: ProductSizeValue): string => {
  if (typeof sizeOption === "string") {
    return sizeOption.trim();
  }

  if (isProductSizeOption(sizeOption)) {
    return sizeOption.size.trim();
  }

  return "";
};

const isSizeAvailable = (sizeOption: ProductSizeValue): boolean => {
  if (typeof sizeOption === "string") {
    return Boolean(sizeOption.trim());
  }

  if (!isProductSizeOption(sizeOption)) {
    return false;
  }

  const sizeLabel = sizeOption.size.trim();

  if (!sizeLabel || sizeOption.available === false) {
    return false;
  }

  if (typeof sizeOption.stock === "number" && sizeOption.stock <= 0) {
    return false;
  }

  return true;
};

const getNormalizedAvailableSizes = (product: Product): string[] => {
  const rawSizeOptions = (product.sizeOptions ?? []) as ProductSizeValue[];
  const uniqueSizes = new Map<string, string>();

  rawSizeOptions.forEach((sizeOption) => {
    if (!isSizeAvailable(sizeOption)) {
      return;
    }

    const sizeLabel = getSizeLabel(sizeOption);
    if (!sizeLabel) {
      return;
    }

    const normalizedKey = sizeLabel.toLowerCase();
    if (!uniqueSizes.has(normalizedKey)) {
      uniqueSizes.set(normalizedKey, sizeLabel);
    }
  });

  return Array.from(uniqueSizes.values());
};

const convertSizeChartRow = (
  row: ProductSizeChartRow,
): RecommendationChartRow => ({
  size: row.size,
  chest: row.chest,
  waist: row.waist,
  hip: row.hip,
  shoulder: row.shoulder,
  length: row.length,
  footLength: row.footLength,
  ukSize: row.ukSize,
  usSize: row.usSize,
  euSize: row.euSize,
  circumference: row.circumference,
});

const getRecommendationRows = (
  product: Product,
  availableSizes: string[],
): RecommendationChartRow[] => {
  if (product.sizeChart?.rows.length) {
    return product.sizeChart.rows.map(convertSizeChartRow);
  }

  return availableSizes.map((size): RecommendationChartRow => ({ size }));
};

const hasMeasurementValue = (value: string | number | undefined): boolean => {
  if (typeof value === "number") {
    return Number.isFinite(value);
  }
  return Boolean(value?.trim());
};

const getAvailableMeasurements = (product: Product): AvailableMeasurements => {
  const rows = product.sizeChart?.rows ?? [];

  return {
    chest: rows.some((row) => hasMeasurementValue(row.chest)),
    waist: rows.some((row) => hasMeasurementValue(row.waist)),
    hip: rows.some((row) => hasMeasurementValue(row.hip)),
    footLength: rows.some((row) => hasMeasurementValue(row.footLength)),
  };
};

const parseMeasurement = (value: string): number | undefined => {
  const normalizedValue = value.trim();
  if (!normalizedValue) {
    return undefined;
  }

  const numericValue = Number(normalizedValue);
  if (!Number.isFinite(numericValue) || numericValue <= 0) {
    return undefined;
  }

  return numericValue;
};

const hasEnteredMeasurement = (values: RecommendationFormValues): boolean => {
  return [values.chest, values.waist, values.hip, values.footLength].some(
    (value) => value.trim() !== "",
  );
};

const hasInvalidMeasurement = (values: RecommendationFormValues): boolean => {
  return [values.chest, values.waist, values.hip, values.footLength].some(
    (value) => {
      const normalizedValue = value.trim();
      if (!normalizedValue) {
        return false;
      }

      const numericValue = Number(normalizedValue);
      return !Number.isFinite(numericValue) || numericValue <= 0;
    },
  );
};

const getConfidenceClass = (
  confidence: SizeRecommendationResult["confidence"],
): string => {
  switch (confidence) {
    case "HIGH":
      return "success";
    case "MEDIUM":
      return "warning";
    case "LOW":
    default:
      return "secondary";
  }
};

const getConfidenceLabel = (
  confidence: SizeRecommendationResult["confidence"],
): string => {
  switch (confidence) {
    case "HIGH":
      return "High confidence";
    case "MEDIUM":
      return "Medium confidence";
    case "LOW":
    default:
      return "Low confidence";
  }
};

/* ==========================================================================
   Component
   ========================================================================== */

const ProductSizeRecommendationCard = ({
  product,
  selectedSize = "",
  onSelectSize,
}: ProductSizeRecommendationCardProps) => {
  const [formValues, setFormValues] =
    useState<RecommendationFormValues>(initialFormValues);
  const [recommendation, setRecommendation] =
    useState<SizeRecommendationResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [isFitMenuOpen, setIsFitMenuOpen] = useState<boolean>(false);

  const fitDropdownRef = useRef<HTMLDivElement | null>(null);
  const fitTriggerRef = useRef<HTMLButtonElement | null>(null);

  const availableSizes = useMemo<string[]>(
    () => getNormalizedAvailableSizes(product),
    [product],
  );

  const recommendationRows = useMemo<RecommendationChartRow[]>(
    () => getRecommendationRows(product, availableSizes),
    [availableSizes, product],
  );

  const availableMeasurements = useMemo<AvailableMeasurements>(
    () => getAvailableMeasurements(product),
    [product],
  );

  const measurementUnit = product.sizeChart?.unit === "in" ? "in" : "cm";
  const hasSizeOptions = availableSizes.length > 0;
  const hasSupportedMeasurements =
    availableMeasurements.chest ||
    availableMeasurements.waist ||
    availableMeasurements.hip ||
    availableMeasurements.footLength;

  const isSelectedRecommendation =
    Boolean(recommendation) &&
    selectedSize.trim().toLowerCase() ===
      recommendation?.size.trim().toLowerCase();

  const selectedFitLabel =
    FIT_OPTIONS.find((opt) => opt.value === formValues.preferredFit)?.label ??
    "Regular Fit";

  useEffect(() => {
    setFormValues(initialFormValues);
    setRecommendation(null);
    setErrorMessage("");
    setIsFitMenuOpen(false);
  }, [product.id]);

  useEffect(() => {
    if (!isFitMenuOpen) {
      return;
    }

    const handleOutsideClick = (event: MouseEvent): void => {
      if (
        fitDropdownRef.current &&
        !fitDropdownRef.current.contains(event.target as Node)
      ) {
        setIsFitMenuOpen(false);
      }
    };

    const handleKeyDown = (event: globalThis.KeyboardEvent): void => {
      if (event.key === "Escape") {
        setIsFitMenuOpen(false);
        fitTriggerRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isFitMenuOpen]);

  const handleMeasurementChange = (
    event: ChangeEvent<HTMLInputElement>,
  ): void => {
    const { name, value } = event.target;
    const fieldName = name as keyof Pick<
      RecommendationFormValues,
      "chest" | "waist" | "hip" | "footLength"
    >;

    if (value !== "" && !/^\d*\.?\d*$/.test(value)) {
      return;
    }

    setFormValues((previousValues) => ({
      ...previousValues,
      [fieldName]: value,
    }));

    setRecommendation(null);
    setErrorMessage("");
  };

  const handlePreferredFitSelect = (preferredFit: PreferredFit): void => {
    setFormValues((previousValues) => ({
      ...previousValues,
      preferredFit,
    }));

    setIsFitMenuOpen(false);
    setRecommendation(null);
    setErrorMessage("");
    fitTriggerRef.current?.focus();
  };

  const handleFitTriggerKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
  ): void => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setIsFitMenuOpen(true);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();

    if (!hasEnteredMeasurement(formValues)) {
      setRecommendation(null);
      setErrorMessage(
        "Enter at least one measurement to get a size recommendation.",
      );
      return;
    }

    if (hasInvalidMeasurement(formValues)) {
      setRecommendation(null);
      setErrorMessage("Measurements must be valid numbers greater than zero.");
      return;
    }

    const recommendationInput: SizeRecommendationInput = {
      chest: parseMeasurement(formValues.chest),
      waist: parseMeasurement(formValues.waist),
      hip: parseMeasurement(formValues.hip),
      footLength: parseMeasurement(formValues.footLength),
      preferredFit: formValues.preferredFit,
    };

    const recommendationResult = recommendProductSize(
      recommendationRows,
      recommendationInput,
    );

    if (!recommendationResult) {
      setRecommendation(null);
      setErrorMessage(
        "A recommendation could not be calculated from the available size chart. Please use the Size Chart to choose a size.",
      );
      return;
    }

    const matchingSize = availableSizes.find(
      (size) =>
        size.toLowerCase() === recommendationResult.size.trim().toLowerCase(),
    );

    if (!matchingSize) {
      setRecommendation(null);
      setErrorMessage(
        "The recommended size is not currently available for this product.",
      );
      return;
    }

    setErrorMessage("");
    setRecommendation({
      ...recommendationResult,
      size: matchingSize,
    });
  };

  const handleSelectRecommendedSize = (): void => {
    if (!recommendation) {
      return;
    }

    const matchingSize = availableSizes.find(
      (size) =>
        size.toLowerCase() === recommendation.size.trim().toLowerCase(),
    );

    if (!matchingSize) {
      setErrorMessage("The recommended size is not currently available.");
      return;
    }

    onSelectSize(matchingSize);
    setErrorMessage("");
  };

  const handleReset = (): void => {
    setFormValues(initialFormValues);
    setRecommendation(null);
    setErrorMessage("");
    setIsFitMenuOpen(false);
  };

  if (!hasSizeOptions || !hasSupportedMeasurements) {
    return null;
  }

  const fitLabelId = `size-preferred-fit-label-${product.id}`;
  const fitListboxId = `size-preferred-fit-listbox-${product.id}`;

  return (
    <section
      className="product-size-recommendation-card"
      aria-labelledby={`size-recommendation-title-${product.id}`}
    >
      <div className="product-size-recommendation-header">
        <div>
          <div className="product-size-recommendation-title-row">
            <RulerIcon size={16} />
            <h5
              id={`size-recommendation-title-${product.id}`}
              className="product-size-recommendation-title"
            >
              Find Your Size
            </h5>
            <span className="product-size-recommendation-beta">Beta</span>
          </div>

          <p className="product-size-recommendation-description">
            Enter your measurements to get a suggested size for this product.
          </p>
        </div>

        <button
          type="button"
          className="product-size-recommendation-reset"
          disabled={!hasEnteredMeasurement(formValues) && !recommendation}
          onClick={handleReset}
        >
          Reset
        </button>
      </div>

      <form
        className="product-size-recommendation-form"
        noValidate
        onSubmit={handleSubmit}
      >
        <div className="product-size-measurement-grid">
          {availableMeasurements.chest ? (
            <div className="product-size-measurement-field">
              <label
                htmlFor={`size-chest-${product.id}`}
                className="product-size-measurement-label"
              >
                <span>Chest</span>
                <span>({measurementUnit})</span>
              </label>

              <input
                id={`size-chest-${product.id}`}
                name="chest"
                type="text"
                className="product-size-measurement-input"
                value={formValues.chest}
                inputMode="decimal"
                autoComplete="off"
                placeholder={`Chest in ${measurementUnit}`}
                onChange={handleMeasurementChange}
              />
            </div>
          ) : null}

          {availableMeasurements.waist ? (
            <div className="product-size-measurement-field">
              <label
                htmlFor={`size-waist-${product.id}`}
                className="product-size-measurement-label"
              >
                <span>Waist</span>
                <span>({measurementUnit})</span>
              </label>

              <input
                id={`size-waist-${product.id}`}
                name="waist"
                type="text"
                className="product-size-measurement-input"
                value={formValues.waist}
                inputMode="decimal"
                autoComplete="off"
                placeholder={`Waist in ${measurementUnit}`}
                onChange={handleMeasurementChange}
              />
            </div>
          ) : null}

          {availableMeasurements.hip ? (
            <div className="product-size-measurement-field">
              <label
                htmlFor={`size-hip-${product.id}`}
                className="product-size-measurement-label"
              >
                <span>Hip</span>
                <span>({measurementUnit})</span>
              </label>

              <input
                id={`size-hip-${product.id}`}
                name="hip"
                type="text"
                className="product-size-measurement-input"
                value={formValues.hip}
                inputMode="decimal"
                autoComplete="off"
                placeholder={`Hip in ${measurementUnit}`}
                onChange={handleMeasurementChange}
              />
            </div>
          ) : null}

          {availableMeasurements.footLength ? (
            <div className="product-size-measurement-field">
              <label
                htmlFor={`size-foot-length-${product.id}`}
                className="product-size-measurement-label"
              >
                <span>Foot Length</span>
                <span>({measurementUnit})</span>
              </label>

              <input
                id={`size-foot-length-${product.id}`}
                name="footLength"
                type="text"
                className="product-size-measurement-input"
                value={formValues.footLength}
                inputMode="decimal"
                autoComplete="off"
                placeholder={`Foot length in ${measurementUnit}`}
                onChange={handleMeasurementChange}
              />
            </div>
          ) : null}

          <div className="product-size-measurement-field">
            <span id={fitLabelId} className="product-size-measurement-label">
              Preferred Fit
            </span>

            <div className="pdp-flat-dropdown" ref={fitDropdownRef}>
              <button
                ref={fitTriggerRef}
                type="button"
                className={`pdp-flat-dropdown-trigger ${
                  isFitMenuOpen ? "is-open" : ""
                }`}
                aria-labelledby={fitLabelId}
                aria-haspopup="listbox"
                aria-expanded={isFitMenuOpen}
                aria-controls={fitListboxId}
                onClick={() => setIsFitMenuOpen((open) => !open)}
                onKeyDown={handleFitTriggerKeyDown}
              >
                <span>{selectedFitLabel}</span>
                <ChevronDownIcon className="pdp-flat-dropdown-chevron" />
              </button>

              {isFitMenuOpen ? (
                <ul
                  id={fitListboxId}
                  className="pdp-flat-dropdown-menu"
                  role="listbox"
                  aria-labelledby={fitLabelId}
                >
                  {FIT_OPTIONS.map((option) => {
                    const isSelected = formValues.preferredFit === option.value;

                    return (
                      <li
                        key={option.value}
                        role="option"
                        aria-selected={isSelected}
                      >
                        <button
                          type="button"
                          className={`pdp-flat-dropdown-option ${
                            isSelected ? "is-selected" : ""
                          }`}
                          onClick={() => handlePreferredFitSelect(option.value)}
                        >
                          <span>{option.label}</span>
                          {isSelected ? <CheckIcon /> : null}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </div>
          </div>
        </div>

        {errorMessage ? (
          <div className="product-size-recommendation-error" role="alert">
            <AlertCircleIcon />
            <span>{errorMessage}</span>
          </div>
        ) : null}

        <div className="product-size-recommendation-actions">
          <button
            type="submit"
            className="pdp-flat-btn pdp-flat-btn-outline product-size-recommendation-submit"
          >
            <SparkleIcon />
            <span>Recommend Size</span>
          </button>
        </div>
      </form>

      {recommendation ? (
        <div
          className="product-size-recommendation-result"
          aria-live="polite"
        >
          <div className="product-size-recommendation-result-icon">
            <CheckCircleIcon size={20} />
          </div>

          <div className="product-size-recommendation-result-content">
            <div className="product-size-recommendation-result-top">
              <span className="product-size-recommendation-label">
                Recommended Size
              </span>

              <span
                className={`product-size-confidence-badge ${getConfidenceClass(
                  recommendation.confidence,
                )}`}
              >
                {getConfidenceLabel(recommendation.confidence)}
              </span>
            </div>

            <strong className="product-size-recommendation-value">
              {recommendation.size}
            </strong>

            <p className="product-size-recommendation-reason">
              {recommendation.reason}
            </p>

            {isSelectedRecommendation ? (
              <span className="product-size-recommendation-selected">
                <CheckCircleFillIcon />
                <span>Size selected</span>
              </span>
            ) : (
              <button
                type="button"
                className="pdp-flat-btn pdp-flat-btn-primary product-size-recommendation-select"
                onClick={handleSelectRecommendedSize}
              >
                Select {recommendation.size}
              </button>
            )}
          </div>
        </div>
      ) : null}
    </section>
  );
};

export default ProductSizeRecommendationCard;