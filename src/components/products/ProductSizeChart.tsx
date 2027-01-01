import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react";

import type {
  ProductSizeChart as ProductSizeChartType,
  ProductSizeChartRow,
} from "../../types/product";

import "./pdpPanelsFlat.css";

/* ==========================================================================
   Inline SVG Icons
   ========================================================================== */

const CloseIcon = () => (
  <svg
    width="18"
    height="18"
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

const BagIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
    <path d="M3 6h18" />
    <path d="M16 10a4 4 0 0 1-8 0" />
  </svg>
);

const HeartIcon = ({ filled = false }: { filled?: boolean }) => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill={filled ? "currentColor" : "none"}
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);

const RulerIcon = ({ size = 24 }: { size?: number }) => (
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

const InfoCircleIcon = ({ size = 14 }: { size?: number }) => (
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
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="16" x2="12" y2="12" />
    <line x1="12" y1="8" x2="12.01" y2="8" />
  </svg>
);

/* ==========================================================================
   Types & Constants
   ========================================================================== */

interface ProductSizeChartProps {
  sizeChart: ProductSizeChartType;
  onClose: () => void;
  /** Optional product header info matching the drawer layout */
  productImage?: string;
  brand?: string;
  productName?: string;
  price?: number;
  mrp?: number;
  discount?: number;
  deliveryMessage?: string;
  /** Optional radio selection & bottom CTA support */
  selectedSize?: string;
  disabledSizes?: string[];
  isWishlisted?: boolean;
  measureImage?: string;
  onSelectSize?: (size: string) => void;
  onAddToBag?: (size: string) => void;
  onToggleWishlist?: () => void;
}

type SizeChartTab = "chart" | "measure";
type MeasurementUnit = "cm" | "in";

interface SizeChartColumns {
  hasChest: boolean;
  hasWaist: boolean;
  hasHip: boolean;
  hasShoulder: boolean;
  hasLength: boolean;
  hasFootLength: boolean;
  hasUkSize: boolean;
  hasUsSize: boolean;
  hasEuSize: boolean;
  hasCircumference: boolean;
}

const CM_TO_INCH = 0.393701;
const INCH_TO_CM = 2.54;

const sizeChartTabs: Array<{ id: SizeChartTab; label: string }> = [
  { id: "chart", label: "Size Chart" },
  { id: "measure", label: "How to measure" },
];

const hasValue = (value: string | undefined): boolean => Boolean(value?.trim());

const getMeasurementUnitLabel = (unit: MeasurementUnit): string =>
  unit === "cm" ? "cm" : "in";

const getMeasurementUnitDescription = (unit: MeasurementUnit): string =>
  unit === "cm" ? "Centimetres" : "Inches";

const formatInr = (value: number): string =>
  `₹ ${Math.round(value).toLocaleString("en-IN")}`;

const convertSingleMeasurement = (
  value: string,
  sourceUnit: MeasurementUnit,
  targetUnit: MeasurementUnit,
): string => {
  const normalizedValue = value.trim();
  if (!normalizedValue) {
    return "-";
  }
  if (sourceUnit === targetUnit) {
    return normalizedValue;
  }

  const numericValue = Number(normalizedValue);
  if (!Number.isFinite(numericValue)) {
    return normalizedValue;
  }

  const convertedValue =
    sourceUnit === "cm"
      ? numericValue * CM_TO_INCH
      : numericValue * INCH_TO_CM;

  return convertedValue.toFixed(1);
};

const convertMeasurement = (
  value: string | undefined,
  sourceUnit: MeasurementUnit,
  targetUnit: MeasurementUnit,
): string => {
  if (!value?.trim()) {
    return "-";
  }

  const normalizedValue = value.trim();
  if (sourceUnit === targetUnit) {
    return normalizedValue;
  }

  const rangeMatch = normalizedValue.match(
    /^(-?\d+(?:\.\d+)?)\s*(?:-|–|—|to)\s*(-?\d+(?:\.\d+)?)$/i,
  );

  if (rangeMatch) {
    const start = convertSingleMeasurement(
      rangeMatch[1],
      sourceUnit,
      targetUnit,
    );
    const end = convertSingleMeasurement(rangeMatch[2], sourceUnit, targetUnit);
    return `${start} - ${end}`;
  }

  return convertSingleMeasurement(normalizedValue, sourceUnit, targetUnit);
};

/* ==========================================================================
   Component (Right-Side Slide-Over Drawer)
   ========================================================================== */

const ProductSizeChart = ({
  sizeChart,
  onClose,
  productImage,
  brand,
  productName,
  price,
  mrp,
  discount,
  deliveryMessage,
  selectedSize,
  disabledSizes = [],
  isWishlisted = false,
  measureImage,
  onSelectSize,
  onAddToBag,
  onToggleWishlist,
}: ProductSizeChartProps) => {
  const modalRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const tabListRef = useRef<HTMLDivElement | null>(null);

  const [activeTab, setActiveTab] = useState<SizeChartTab>("chart");
  const [measurementUnit, setMeasurementUnit] = useState<MeasurementUnit>(
    sizeChart.unit === "in" ? "in" : "cm",
  );
  const [internalSelectedSize, setInternalSelectedSize] = useState<string>(
    selectedSize ?? "",
  );

  const activeSize =
    selectedSize !== undefined ? selectedSize : internalSelectedSize;

  const sourceMeasurementUnit: MeasurementUnit =
    sizeChart.unit === "in" ? "in" : "cm";

  const disabledSizeSet = useMemo<Set<string>>(() => {
    return new Set(disabledSizes.map((s) => s.trim().toLowerCase()));
  }, [disabledSizes]);

  const availableColumns = useMemo<SizeChartColumns>(() => {
    return {
      hasChest: sizeChart.rows.some((row) => hasValue(row.chest)),
      hasWaist: sizeChart.rows.some((row) => hasValue(row.waist)),
      hasHip: sizeChart.rows.some((row) => hasValue(row.hip)),
      hasShoulder: sizeChart.rows.some((row) => hasValue(row.shoulder)),
      hasLength: sizeChart.rows.some((row) => hasValue(row.length)),
      hasFootLength: sizeChart.rows.some((row) => hasValue(row.footLength)),
      hasUkSize: sizeChart.rows.some((row) => hasValue(row.ukSize)),
      hasUsSize: sizeChart.rows.some((row) => hasValue(row.usSize)),
      hasEuSize: sizeChart.rows.some((row) => hasValue(row.euSize)),
      hasCircumference: sizeChart.rows.some((row) =>
        hasValue(row.circumference),
      ),
    };
  }, [sizeChart.rows]);

  const hasMeasurementColumns =
    availableColumns.hasChest ||
    availableColumns.hasWaist ||
    availableColumns.hasHip ||
    availableColumns.hasShoulder ||
    availableColumns.hasLength ||
    availableColumns.hasFootLength ||
    availableColumns.hasCircumference;

  const hasProductHeader = Boolean(
    productImage || brand || productName || typeof price === "number",
  );

  const hasActionFooter = Boolean(onAddToBag || onToggleWishlist);

  useEffect(() => {
    setActiveTab("chart");
    setMeasurementUnit(sizeChart.unit === "in" ? "in" : "cm");
  }, [sizeChart]);

  useEffect(() => {
    if (selectedSize !== undefined) {
      setInternalSelectedSize(selectedSize);
    }
  }, [selectedSize]);

  useEffect(() => {
    const previouslyFocusedElement =
      document.activeElement as HTMLElement | null;
    const previousBodyOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleDocumentKeyDown = (event: globalThis.KeyboardEvent): void => {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key !== "Tab" || !modalRef.current) {
        return;
      }

      const focusableElements = modalRef.current.querySelectorAll<HTMLElement>(
        [
          "button:not([disabled])",
          "a[href]",
          "input:not([disabled])",
          "select:not([disabled])",
          "textarea:not([disabled])",
          '[tabindex]:not([tabindex="-1"])',
        ].join(","),
      );

      if (focusableElements.length === 0) {
        return;
      }

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
        return;
      }

      if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    document.addEventListener("keydown", handleDocumentKeyDown);

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.removeEventListener("keydown", handleDocumentKeyDown);

      window.requestAnimationFrame(() => {
        previouslyFocusedElement?.focus();
      });
    };
  }, [onClose]);

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>): void => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  const handleRowSelect = (size: string, isDisabled: boolean): void => {
    if (isDisabled) return;
    setInternalSelectedSize(size);
    onSelectSize?.(size);
  };

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    currentIndex: number,
  ): void => {
    let nextIndex = currentIndex;

    switch (event.key) {
      case "ArrowRight":
        event.preventDefault();
        nextIndex =
          currentIndex === sizeChartTabs.length - 1 ? 0 : currentIndex + 1;
        break;
      case "ArrowLeft":
        event.preventDefault();
        nextIndex =
          currentIndex === 0 ? sizeChartTabs.length - 1 : currentIndex - 1;
        break;
      case "Home":
        event.preventDefault();
        nextIndex = 0;
        break;
      case "End":
        event.preventDefault();
        nextIndex = sizeChartTabs.length - 1;
        break;
      default:
        return;
    }

    const nextTab = sizeChartTabs[nextIndex];
    setActiveTab(nextTab.id);

    window.requestAnimationFrame(() => {
      const tabButtons =
        tabListRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
      tabButtons?.[nextIndex]?.focus();
    });
  };

  const renderMeasurementCell = (value: string | undefined): string =>
    convertMeasurement(value, sourceMeasurementUnit, measurementUnit);

  const renderSizeRow = (row: ProductSizeChartRow, index: number) => {
    const isDisabled = disabledSizeSet.has(row.size.trim().toLowerCase());
    const isSelected = !isDisabled && activeSize === row.size;
    const radioId = `sc-size-radio-${row.size}-${index}`;

    return (
      <tr
        key={`${row.size}-${index}`}
        className={[
          "sc-table-row",
          isDisabled ? "is-disabled" : "",
          isSelected ? "is-selected" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        onClick={() => handleRowSelect(row.size, isDisabled)}
      >
        <td className="sc-radio-cell">
          <label className="sc-radio-label" htmlFor={radioId}>
            <input
              id={radioId}
              type="radio"
              name="size-chart-selection"
              className="sc-radio-input"
              checked={isSelected}
              disabled={isDisabled}
              onChange={() => handleRowSelect(row.size, isDisabled)}
              aria-label={`Select size ${row.size}`}
            />
            <span className="sc-radio-indicator" aria-hidden="true" />
          </label>
        </td>
        <th scope="row" className="sc-size-cell">
          {row.size}
        </th>
        {availableColumns.hasChest ? (
          <td>{renderMeasurementCell(row.chest)}</td>
        ) : null}
        {availableColumns.hasWaist ? (
          <td>{renderMeasurementCell(row.waist)}</td>
        ) : null}
        {availableColumns.hasHip ? (
          <td>{renderMeasurementCell(row.hip)}</td>
        ) : null}
        {availableColumns.hasShoulder ? (
          <td>{renderMeasurementCell(row.shoulder)}</td>
        ) : null}
        {availableColumns.hasLength ? (
          <td>{renderMeasurementCell(row.length)}</td>
        ) : null}
        {availableColumns.hasFootLength ? (
          <td>{renderMeasurementCell(row.footLength)}</td>
        ) : null}
        {availableColumns.hasUkSize ? <td>{row.ukSize?.trim() || "-"}</td> : null}
        {availableColumns.hasUsSize ? <td>{row.usSize?.trim() || "-"}</td> : null}
        {availableColumns.hasEuSize ? <td>{row.euSize?.trim() || "-"}</td> : null}
        {availableColumns.hasCircumference ? (
          <td>{renderMeasurementCell(row.circumference)}</td>
        ) : null}
      </tr>
    );
  };

  return (
    <div
      className="sc-drawer-overlay"
      role="presentation"
      onMouseDown={handleBackdropClick}
    >
      <div
        ref={modalRef}
        className="sc-drawer-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="size-chart-dialog-title"
      >
        <div className="sc-drawer-scroll">
          {/* Header with close icon + optional product preview */}
          <header className="sc-drawer-header">
            {hasProductHeader ? (
              <div className="sc-product-header">
                {productImage ? (
                  <img
                    src={productImage}
                    alt={productName || brand || "Product"}
                    className="sc-product-thumb"
                    draggable={false}
                  />
                ) : null}
                <div className="sc-product-info">
                  <h2 id="size-chart-dialog-title" className="sc-product-title">
                    {brand || "Size Guide"}
                  </h2>
                  {productName ? (
                    <p className="sc-product-subtitle">{productName}</p>
                  ) : null}
                  {typeof price === "number" ? (
                    <div className="sc-product-price-row">
                      <strong className="sc-price-current">
                        {formatInr(price)}
                      </strong>
                      {typeof mrp === "number" && mrp > price ? (
                        <s className="sc-price-mrp">{formatInr(mrp)}</s>
                      ) : null}
                      {typeof discount === "number" && discount > 0 ? (
                        <span className="sc-price-discount">
                          ({discount}% OFF)
                        </span>
                      ) : null}
                    </div>
                  ) : null}
                  {deliveryMessage ? (
                    <span className="sc-delivery-msg">{deliveryMessage}</span>
                  ) : null}
                </div>
              </div>
            ) : (
              <div className="sc-simple-header-text">
                <h2 id="size-chart-dialog-title" className="sc-product-title">
                  Size Guide
                </h2>
                <p className="sc-product-subtitle">
                  Measurements in {getMeasurementUnitDescription(measurementUnit)}
                </p>
              </div>
            )}

            <button
              ref={closeButtonRef}
              type="button"
              className="sc-drawer-close"
              aria-label="Close size chart"
              onClick={onClose}
            >
              <CloseIcon />
            </button>
          </header>

          {/* 2-Tab Underline Navigation */}
          <div
            ref={tabListRef}
            className="sc-tabs"
            role="tablist"
            aria-label="Size guide sections"
          >
            {sizeChartTabs.map((tab, index) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`size-chart-${tab.id}-tab`}
                  type="button"
                  role="tab"
                  className={`sc-tab ${isActive ? "is-active" : ""}`}
                  aria-selected={isActive}
                  aria-controls={`size-chart-${tab.id}-panel`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Size Chart Panel */}
          {activeTab === "chart" ? (
            <section
              id="size-chart-chart-panel"
              className="sc-panel"
              role="tabpanel"
              aria-labelledby="size-chart-chart-tab"
              tabIndex={0}
            >
              {hasMeasurementColumns ? (
                <div className="sc-unit-row">
                  <div
                    className="size-unit-toggle"
                    data-unit={measurementUnit}
                    role="group"
                    aria-label="Measurement unit"
                  >
                    <span className="size-unit-thumb" aria-hidden="true" />
                    <button
                      type="button"
                      className={`size-unit-btn ${
                        measurementUnit === "in" ? "is-active" : ""
                      }`}
                      aria-pressed={measurementUnit === "in"}
                      onClick={() => setMeasurementUnit("in")}
                    >
                      in
                    </button>
                    <button
                      type="button"
                      className={`size-unit-btn ${
                        measurementUnit === "cm" ? "is-active" : ""
                      }`}
                      aria-pressed={measurementUnit === "cm"}
                      onClick={() => setMeasurementUnit("cm")}
                    >
                      cm
                    </button>
                  </div>
                </div>
              ) : null}

              {sizeChart.rows.length > 0 ? (
                <div className="sc-table-wrap">
                  <table className="sc-table">
                    <caption className="pdp-sr-only">
                      Product size measurements in{" "}
                      {getMeasurementUnitDescription(measurementUnit)}
                    </caption>
                    <thead>
                      <tr>
                        <th className="sc-radio-col" aria-label="Select" />
                        <th scope="col">Size</th>
                        {availableColumns.hasChest ? (
                          <th scope="col">
                            Chest ({getMeasurementUnitLabel(measurementUnit)})
                          </th>
                        ) : null}
                        {availableColumns.hasWaist ? (
                          <th scope="col">
                            Waist ({getMeasurementUnitLabel(measurementUnit)})
                          </th>
                        ) : null}
                        {availableColumns.hasHip ? (
                          <th scope="col">
                            Hip ({getMeasurementUnitLabel(measurementUnit)})
                          </th>
                        ) : null}
                        {availableColumns.hasShoulder ? (
                          <th scope="col">
                            Across Shoulder (
                            {getMeasurementUnitLabel(measurementUnit)})
                          </th>
                        ) : null}
                        {availableColumns.hasLength ? (
                          <th scope="col">
                            Front Length (
                            {getMeasurementUnitLabel(measurementUnit)})
                          </th>
                        ) : null}
                        {availableColumns.hasFootLength ? (
                          <th scope="col">
                            Foot Length (
                            {getMeasurementUnitLabel(measurementUnit)})
                          </th>
                        ) : null}
                        {availableColumns.hasUkSize ? (
                          <th scope="col">UK</th>
                        ) : null}
                        {availableColumns.hasUsSize ? (
                          <th scope="col">US</th>
                        ) : null}
                        {availableColumns.hasEuSize ? (
                          <th scope="col">EU</th>
                        ) : null}
                        {availableColumns.hasCircumference ? (
                          <th scope="col">
                            Circumference (
                            {getMeasurementUnitLabel(measurementUnit)})
                          </th>
                        ) : null}
                      </tr>
                    </thead>
                    <tbody>{sizeChart.rows.map(renderSizeRow)}</tbody>
                  </table>
                </div>
              ) : (
                <div className="size-chart-empty">
                  <RulerIcon size={26} />
                  <p>Size measurements are not available for this product.</p>
                </div>
              )}

              {hasMeasurementColumns ? (
                <p className="sc-unit-footnote">
                  * Garment Measurements in{" "}
                  {getMeasurementUnitDescription(measurementUnit)}
                </p>
              ) : null}

              {hasMeasurementColumns &&
              sourceMeasurementUnit !== measurementUnit ? (
                <p className="size-chart-conversion-note">
                  <InfoCircleIcon size={14} />
                  <span>
                    Values converted from{" "}
                    {getMeasurementUnitDescription(sourceMeasurementUnit).toLowerCase()}{" "}
                    and rounded to one decimal place.
                  </span>
                </p>
              ) : null}

            </section>
          ) : null}

          {/* How to Measure Tab Panel */}
          {activeTab === "measure" ? (
            <section
              id="size-chart-measure-panel"
              className="sc-panel"
              role="tabpanel"
              aria-labelledby="size-chart-measure-tab"
              tabIndex={0}
            >
              <div className="sc-measure-section">
                <h3 className="sc-measure-title">How to measure yourself</h3>
                <p className="sc-measure-subtitle">
                  Use a flexible measuring tape and keep the tape level while
                  measuring.
                </p>
                {measureImage ? (
                  <img
                    src={measureImage}
                    alt="How to measure guide"
                    className="sc-measure-diagram"
                    draggable={false}
                  />
                ) : null}
                {sizeChart.howToMeasure.length > 0 ? (
                  <ol className="how-to-measure-list">
                    {sizeChart.howToMeasure.map((instruction, index) => (
                      <li
                        className="how-to-measure-step"
                        key={`${index}-${instruction}`}
                      >
                        <span
                          className="how-to-measure-number"
                          aria-hidden="true"
                        >
                          {index + 1}
                        </span>
                        <p>{instruction}</p>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <div className="size-chart-empty">
                    <InfoCircleIcon size={24} />
                    <p>
                      Measurement instructions are not available for this
                      product.
                    </p>
                  </div>
                )}
              </div>
            </section>
          ) : null}
        </div>

        {/* Sticky Bottom CTA Bar */}
        <footer className="sc-drawer-footer">
          {hasActionFooter ? (
            <div className="sc-cta-bar">
              <button
                type="button"
                className="sc-btn-add-to-bag"
                disabled={!activeSize || !onAddToBag}
                onClick={() => {
                  if (activeSize && onAddToBag) {
                    onAddToBag(activeSize);
                  }
                }}
              >
                <BagIcon />
                <span>ADD TO BAG</span>
              </button>

              <button
                type="button"
                className={`sc-btn-wishlist ${isWishlisted ? "is-active" : ""}`}
                aria-pressed={isWishlisted}
                onClick={() => onToggleWishlist?.()}
              >
                <HeartIcon filled={isWishlisted} />
                <span>{isWishlisted ? "WISHLISTED" : "WISHLIST"}</span>
              </button>
            </div>
          ) : (
            <div className="sc-simple-footer">
              <p>Size measurements may vary slightly by brand and style.</p>
              <button
                type="button"
                className="pdp-flat-btn pdp-flat-btn-primary"
                onClick={onClose}
              >
                Done
              </button>
            </div>
          )}
        </footer>
      </div>
    </div>
  );
};

export default ProductSizeChart;