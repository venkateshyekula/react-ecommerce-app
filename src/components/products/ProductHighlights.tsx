import { useMemo, type ReactNode } from "react";

import type { Product } from "../../types/product";

import {
  formatCurrency,
  getDiscountedPrice
} from "../../utils/currencyFormatter";

import "./pdpSectionsFlat.css";

/* ==========================================================================
   Inline SVG Icons
   ========================================================================== */

const SparklesIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
  </svg>
);

const XCircleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <line x1="15" y1="9" x2="9" y2="15" />
    <line x1="9" y1="9" x2="15" y2="15" />
  </svg>
);

const AlertTriangleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

const CheckCircleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

const ReturnIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="1 4 1 10 7 10" />
    <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
  </svg>
);

const SlashCircleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
  </svg>
);

const SavingsIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
    <line x1="7" y1="7" x2="7.01" y2="7" />
  </svg>
);

const ExchangeIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M8 3 4 7l4 4" />
    <path d="M4 7h16" />
    <path d="m16 21 4-4-4-4" />
    <path d="M20 17H4" />
  </svg>
);

const TruckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="1" y="3" width="15" height="13" />
    <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
    <circle cx="5.5" cy="18.5" r="2.5" />
    <circle cx="18.5" cy="18.5" r="2.5" />
  </svg>
);

const CalendarCheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
    <path d="m9 16 2 2 4-4" />
  </svg>
);

const CashIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2" y="6" width="20" height="12" rx="2" />
    <circle cx="12" cy="12" r="2" />
    <path d="M6 12h.01M18 12h.01" />
  </svg>
);

const CreditCardIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2" y="5" width="20" height="14" rx="2" />
    <line x1="2" y1="10" x2="22" y2="10" />
  </svg>
);

const AwardIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="8" r="6" />
    <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
  </svg>
);

const ReceiptIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1-2-1z" />
    <line x1="8" y1="9" x2="16" y2="9" />
    <line x1="8" y1="13" x2="14" y2="13" />
  </svg>
);

/* ==========================================================================
   Types
   ========================================================================== */

interface ProductHighlightsProps {
  product: Product;
}

type ProductHighlightVariant =
  | "primary"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "secondary";

interface ProductHighlightItem {
  id: string;
  icon: ReactNode;
  label: string;
  value: string;
  description?: string;
  variant: ProductHighlightVariant;
}

/* ==========================================================================
   Helpers
   ========================================================================== */

const hasText = (value: string | undefined | null): value is string => {
  return Boolean(value?.trim());
};

const isPositiveNumber = (
  value: number | undefined | null
): value is number => {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
};

const getStockHighlight = (stock: number): ProductHighlightItem => {
  if (stock <= 0) {
    return {
      id: "highlight-stock-out",
      icon: <XCircleIcon />,
      label: "Availability",
      value: "Out of Stock",
      description: "This product is currently unavailable.",
      variant: "danger"
    };
  }

  if (stock <= 5) {
    return {
      id: "highlight-stock-low",
      icon: <AlertTriangleIcon />,
      label: "Availability",
      value: `Only ${stock} Left`,
      description: "Limited stock is currently available.",
      variant: "warning"
    };
  }

  return {
    id: "highlight-stock-available",
    icon: <CheckCircleIcon />,
    label: "Availability",
    value: "In Stock",
    description: `${stock} units are currently available.`,
    variant: "success"
  };
};

const getReturnPolicyHighlight = (
  returnPeriodDays: number,
  exchangeAvailable: boolean | undefined
): ProductHighlightItem => ({
  id: "highlight-return-policy",
  icon: <ReturnIcon />,
  label: "Returns",
  value: `${returnPeriodDays}-Day Return`,
  description:
    exchangeAvailable === true
      ? "Returns and exchanges are subject to the applicable policy."
      : "Returns are subject to the applicable policy.",
  variant: "info"
});

const getNonReturnableHighlight = (): ProductHighlightItem => ({
  id: "highlight-non-returnable",
  icon: <SlashCircleIcon />,
  label: "Returns",
  value: "Non-Returnable",
  description:
    "This product is marked as non-returnable under the applicable category policy.",
  variant: "warning"
});

/* ==========================================================================
   Product Highlights Component
   ========================================================================== */

const ProductHighlights = ({ product }: ProductHighlightsProps) => {
  const titleId = `product-highlights-title-${product.id ?? "default"}`;

  const highlights = useMemo<ProductHighlightItem[]>(() => {
    const items: ProductHighlightItem[] = [];

    const safeDiscount = product.discount ?? 0;
    const discountedPrice = getDiscountedPrice(product.price, safeDiscount);
    const savedAmount = Math.max(0, product.price - discountedPrice);

    if (product.qualityVerified === true) {
      items.push({
        id: "highlight-quality-verified",
        icon: <CheckCircleIcon />,
        label: "Product Quality",
        value: "Quality Verified",
        description:
          "This product is marked as quality verified in the ShopEase catalog.",
        variant: "success"
      });
    }

    if (isPositiveNumber(product.discount) && savedAmount > 0) {
      items.push({
        id: "highlight-savings",
        icon: <SavingsIcon />,
        label: "You Save",
        value: formatCurrency(savedAmount),
        description: `${product.discount}% discount is applied to the listed product price.`,
        variant: "primary"
      });
    }

    items.push(getStockHighlight(product.stock));

    const returnPeriodDays = product.deliveryInformation?.returnPeriodDays;

    if (
      typeof returnPeriodDays === "number" &&
      Number.isFinite(returnPeriodDays)
    ) {
      if (returnPeriodDays > 0) {
        items.push(
          getReturnPolicyHighlight(
            returnPeriodDays,
            product.deliveryInformation?.exchangeAvailable
          )
        );
      } else if (returnPeriodDays === 0) {
        items.push(getNonReturnableHighlight());
      }
    }

    if (
      product.deliveryInformation?.exchangeAvailable === true &&
      isPositiveNumber(returnPeriodDays)
    ) {
      items.push({
        id: "highlight-exchange",
        icon: <ExchangeIcon />,
        label: "Exchange",
        value: "Exchange Available",
        description: `Exchange requests are supported within the ${returnPeriodDays}-day policy window.`,
        variant: "info"
      });
    }

    if (product.deliveryInformation?.freeDelivery === true) {
      items.push({
        id: "highlight-free-delivery",
        icon: <TruckIcon />,
        label: "Delivery",
        value: "Free Delivery",
        description:
          "Free delivery is available for this product. Final availability is confirmed using the delivery pincode.",
        variant: "primary"
      });
    }

    const estimatedDeliveryDays =
      product.deliveryInformation?.estimatedDeliveryDays;

    if (isPositiveNumber(estimatedDeliveryDays)) {
      items.push({
        id: "highlight-delivery-estimate",
        icon: <CalendarCheckIcon />,
        label: "Delivery Estimate",
        value: `${estimatedDeliveryDays} ${
          estimatedDeliveryDays === 1 ? "Day" : "Days"
        }`,
        description:
          "The final delivery date is confirmed after checking the delivery pincode.",
        variant: "primary"
      });
    }

    if (product.deliveryInformation?.cashOnDeliveryAvailable === true) {
      items.push({
        id: "highlight-cod-available",
        icon: <CashIcon />,
        label: "Payment",
        value: "Cash on Delivery",
        description:
          "Cash on Delivery is available for supported delivery locations.",
        variant: "success"
      });
    } else if (
      product.deliveryInformation?.cashOnDeliveryAvailable === false
    ) {
      items.push({
        id: "highlight-cod-unavailable",
        icon: <CreditCardIcon />,
        label: "Payment",
        value: "Prepaid Payment",
        description:
          "Cash on Delivery is not available for this product or delivery configuration.",
        variant: "secondary"
      });
    }

    if (hasText(product.warranty)) {
      items.push({
        id: "highlight-warranty",
        icon: <AwardIcon />,
        label: "Warranty",
        value: product.warranty.trim(),
        description:
          "Warranty coverage is subject to the seller or manufacturer terms.",
        variant: "primary"
      });
    }

    if (product.isTaxInclusive === true) {
      items.push({
        id: "highlight-tax-inclusive",
        icon: <ReceiptIcon />,
        label: "Price",
        value: "Tax Inclusive",
        description: "The displayed product price includes applicable taxes.",
        variant: "secondary"
      });
    }

    return items;
  }, [
    product.deliveryInformation,
    product.discount,
    product.isTaxInclusive,
    product.price,
    product.qualityVerified,
    product.stock,
    product.warranty
  ]);

  if (highlights.length === 0) {
    return null;
  }

  return (
    <section className="mhl-panel" aria-labelledby={titleId}>
      <div className="mhl-header">
        <div>
          <h3 id={titleId} className="mhl-title">
            <SparklesIcon />
            <span>Product Highlights</span>
          </h3>
          <p className="mhl-subtitle">
            Important product, price, delivery, and policy information.
          </p>
        </div>

        <span
          className="mhl-count"
          aria-label={`${highlights.length} product highlights`}
        >
          {highlights.length}
        </span>
      </div>

      <div className="mhl-grid">
        {highlights.map((highlight) => (
          <article key={highlight.id} className="mhl-card">
            <span className={`mhl-icon is-${highlight.variant}`}>
              {highlight.icon}
            </span>

            <div className="mhl-body">
              <span className="mhl-label">{highlight.label}</span>
              <strong className="mhl-value">{highlight.value}</strong>
              {highlight.description ? (
                <p className="mhl-desc">{highlight.description}</p>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default ProductHighlights;