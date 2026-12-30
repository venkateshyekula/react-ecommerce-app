import { useMemo, type ReactNode } from "react";

import type { Product } from "../../types/product";

import "./pdpInfoPanelsFlat.css";

interface ProductTrustHighlightsProps {
  product: Product;
}

interface TrustHighlight {
  id: string;
  title: string;
  description: string;
  icon: ReactNode;
  variant: "primary" | "success" | "warning" | "info";
}

const ShieldCheckIcon = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <polyline points="9 12 11 14 15 10" />
  </svg>
);

const PatchCheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

const StoreIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 9l1.5-5h15L21 9" />
    <path d="M3 9v10a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V9" />
    <path d="M9 20v-6h6v6" />
  </svg>
);

const ReturnIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="1 4 1 10 7 10" />
    <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
  </svg>
);

const AlertCircleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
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

const LockIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="11" width="18" height="11" rx="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const HeadsetIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
    <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
  </svg>
);

const InfoCircleIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="16" x2="12" y2="12" />
    <line x1="12" y1="8" x2="12.01" y2="8" />
  </svg>
);

const isPositiveInteger = (value: number | undefined): value is number =>
  typeof value === "number" && Number.isInteger(value) && value > 0;

const getReturnPolicyDescription = (
  returnPeriodDays: number,
  exchangeAvailable: boolean | undefined
): string => {
  const base = `${returnPeriodDays}-day return window`;
  return exchangeAvailable === true
    ? `${base} with exchange support, subject to the applicable return policy.`
    : `${base}, subject to the applicable return policy.`;
};

const getDeliveryDescription = (
  estimatedDeliveryDays: number | undefined,
  freeDelivery: boolean | undefined
): string => {
  const parts: string[] = [];
  if (isPositiveInteger(estimatedDeliveryDays)) {
    parts.push(
      `Estimated delivery in ${estimatedDeliveryDays} ${estimatedDeliveryDays === 1 ? "day" : "days"}`
    );
  }
  if (freeDelivery === true) parts.push("free delivery available");
  else if (freeDelivery === false) parts.push("delivery charges may apply");

  if (parts.length === 0) {
    return "Delivery availability and charges are confirmed using the delivery pincode.";
  }
  return `${parts.join(" with ")}. Final availability is confirmed using the delivery pincode.`;
};

const ProductTrustHighlights = ({ product }: ProductTrustHighlightsProps) => {
  const trustHighlights = useMemo<TrustHighlight[]>(() => {
    const highlights: TrustHighlight[] = [];

    if (product.qualityVerified === true) {
      highlights.push({
        id: "quality-verified",
        title: "Quality Verified",
        description: "This product is marked as quality verified in the ShopEase catalog.",
        icon: <PatchCheckIcon />,
        variant: "success",
      });
    }

    if (product.sellerVerified === true) {
      const sellerDisplayName = product.sellerName?.trim() || "This seller";
      highlights.push({
        id: "verified-seller",
        title: "Verified Marketplace Seller",
        description: `${sellerDisplayName} is marked as a verified seller on ShopEase.`,
        icon: <StoreIcon />,
        variant: "primary",
      });
    }

    const returnPeriodDays = product.deliveryInformation?.returnPeriodDays;
    if (isPositiveInteger(returnPeriodDays)) {
      highlights.push({
        id: "return-policy",
        title: `${returnPeriodDays}-Day Returns`,
        description: getReturnPolicyDescription(
          returnPeriodDays,
          product.deliveryInformation?.exchangeAvailable
        ),
        icon: <ReturnIcon />,
        variant: "info",
      });
    }

    if (product.deliveryInformation?.returnPeriodDays === 0) {
      highlights.push({
        id: "non-returnable",
        title: "Non-Returnable Product",
        description:
          "This product is marked as non-returnable. Review the applicable policy before placing the order.",
        icon: <AlertCircleIcon />,
        variant: "warning",
      });
    }

    const hasDeliveryInformation =
      isPositiveInteger(product.deliveryInformation?.estimatedDeliveryDays) ||
      typeof product.deliveryInformation?.freeDelivery === "boolean";

    if (hasDeliveryInformation) {
      highlights.push({
        id: "delivery",
        title:
          product.deliveryInformation?.freeDelivery === true
            ? "Free Delivery"
            : "Delivery Information",
        description: getDeliveryDescription(
          product.deliveryInformation?.estimatedDeliveryDays,
          product.deliveryInformation?.freeDelivery
        ),
        icon: <TruckIcon />,
        variant: "primary",
      });
    }

    highlights.push({
      id: "secure-checkout",
      title: "Secure Checkout",
      description:
        "Payment and order processing are completed through the ShopEase checkout flow.",
      icon: <LockIcon />,
      variant: "success",
    });

    highlights.push({
      id: "customer-support",
      title: "Customer Support",
      description:
        "Customers can raise product questions and order-related support tickets through ShopEase.",
      icon: <HeadsetIcon />,
      variant: "info",
    });

    return highlights;
  }, [
    product.deliveryInformation,
    product.qualityVerified,
    product.sellerName,
    product.sellerVerified,
  ]);

  const titleId = `product-trust-title-${product.id ?? "default"}`;

  return (
    <section className="mtrust-card" aria-labelledby={titleId}>
      <div className="mtrust-header">
        <div>
          <h3 id={titleId} className="mtrust-title">
            <ShieldCheckIcon size={16} />
            <span>Shop with Confidence</span>
          </h3>
          <p className="mtrust-sub">
            Product, seller, delivery, and marketplace assurances available for this item.
          </p>
        </div>
      </div>

      <div className="mtrust-grid">
        {trustHighlights.map((highlight) => (
          <article key={highlight.id} className="mtrust-item">
            <span className={`mtrust-icon is-${highlight.variant}`}>
              {highlight.icon}
            </span>
            <div className="mtrust-content">
              <h4>{highlight.title}</h4>
              <p>{highlight.description}</p>
            </div>
          </article>
        ))}
      </div>

      <div className="mtrust-note">
        <InfoCircleIcon />
        <p>
          Delivery, return, exchange, and payment availability may depend on the
          delivery location, product category, seller, and order status.
        </p>
      </div>
    </section>
  );
};

export default ProductTrustHighlights;