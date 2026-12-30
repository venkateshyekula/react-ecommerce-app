import { useMemo, type ReactNode } from "react";

import type { Product } from "../../types/product";

import "./pdpInfoPanelsFlat.css";

interface ProductSellerSummaryProps {
  product: Product;
}

interface SellerMetadataItem {
  id: string;
  icon: ReactNode;
  label: string;
  value: string;
}

const StoreIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 9l1.5-5h15L21 9" />
    <path d="M3 9v10a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V9" />
    <path d="M9 20v-6h6v6" />
  </svg>
);

const VerifiedBadgeIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

const StarFillIcon = () => (
  <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);

const CalendarIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

const ReturnIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="1 4 1 10 7 10" />
    <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
  </svg>
);

const PinIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const ReceiptIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1-2-1z" />
    <line x1="8" y1="9" x2="16" y2="9" />
    <line x1="8" y1="13" x2="14" y2="13" />
  </svg>
);

const DocIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="8" y1="13" x2="16" y2="13" />
    <line x1="8" y1="17" x2="12" y2="17" />
  </svg>
);

const ShieldCheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <polyline points="9 12 11 14 15 10" />
  </svg>
);

const hasText = (value: string | undefined | null): value is string =>
  Boolean(value?.trim());

const formatSellerSince = (value: string | undefined): string | null => {
  if (!hasText(value)) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value.trim();
  return new Intl.DateTimeFormat("en-IN", { month: "short", year: "numeric" }).format(parsed);
};

const formatSellerRatingCount = (value: number): string =>
  new Intl.NumberFormat("en-IN").format(value);

const formatSellerReturnRate = (value: number): string =>
  `${value.toFixed(value % 1 === 0 ? 0 : 1)}%`;

const ProductSellerSummary = ({ product }: ProductSellerSummaryProps) => {
  const sellerName = hasText(product.sellerName)
    ? product.sellerName.trim()
    : "ShopEase Marketplace Seller";

  const hasSellerRating =
    typeof product.sellerRating === "number" &&
    Number.isFinite(product.sellerRating) &&
    product.sellerRating >= 0 &&
    product.sellerRating <= 5;

  const hasSellerRatingCount =
    typeof product.sellerRatingCount === "number" &&
    Number.isFinite(product.sellerRatingCount) &&
    product.sellerRatingCount >= 0;

  const hasSellerReturnRate =
    typeof product.sellerReturnRate === "number" &&
    Number.isFinite(product.sellerReturnRate) &&
    product.sellerReturnRate >= 0;

  const formattedSellerSince = formatSellerSince(product.sellerSince);

  const sellerMetadata = useMemo<SellerMetadataItem[]>(() => {
    const items: SellerMetadataItem[] = [];

    if (formattedSellerSince) {
      items.push({ id: "seller-since", icon: <CalendarIcon />, label: "Selling since", value: formattedSellerSince });
    }
    if (hasSellerReturnRate) {
      items.push({
        id: "seller-return-rate",
        icon: <ReturnIcon />,
        label: "Seller return rate",
        value: formatSellerReturnRate(product.sellerReturnRate as number),
      });
    }
    if (hasText(product.sellerAddress)) {
      items.push({ id: "seller-address", icon: <PinIcon />, label: "Seller address", value: product.sellerAddress.trim() });
    }
    if (hasText(product.sellerGstin)) {
      items.push({ id: "seller-gstin", icon: <ReceiptIcon />, label: "GSTIN", value: product.sellerGstin.trim().toUpperCase() });
    }
    if (hasText(product.sellerPan)) {
      items.push({ id: "seller-pan", icon: <DocIcon />, label: "PAN", value: product.sellerPan.trim().toUpperCase() });
    }

    return items;
  }, [
    formattedSellerSince,
    hasSellerReturnRate,
    product.sellerAddress,
    product.sellerGstin,
    product.sellerPan,
    product.sellerReturnRate,
  ]);

  const titleId = `product-seller-title-${product.id ?? "default"}`;

  return (
    <section className="msel-card" aria-labelledby={titleId}>
      <div className="msel-header">
        <div className="msel-identity">
          <span className="msel-icon">
            <StoreIcon />
          </span>

          <div className="msel-id-body">
            <p className="msel-kicker">Seller</p>
            <div className="msel-name-row">
              <h3 id={titleId} className="msel-name">{sellerName}</h3>
              {product.sellerVerified ? (
                <span className="msel-verified" title="Verified marketplace seller">
                  <VerifiedBadgeIcon />
                  <span>Verified</span>
                </span>
              ) : null}
            </div>
            <p className="msel-sub">Product listed through the ShopEase marketplace.</p>
          </div>
        </div>

        {hasSellerRating ? (
          <div
            className="msel-rating-wrap"
            aria-label={`Seller rating ${product.sellerRating?.toFixed(1)} out of 5${
              hasSellerRatingCount
                ? ` from ${formatSellerRatingCount(product.sellerRatingCount as number)} ratings`
                : ""
            }`}
          >
            <span className="msel-rating-pill">
              {product.sellerRating?.toFixed(1)}
              <StarFillIcon />
            </span>
            {hasSellerRatingCount ? (
              <span className="msel-rating-count">
                {formatSellerRatingCount(product.sellerRatingCount as number)} ratings
              </span>
            ) : null}
          </div>
        ) : null}
      </div>

      {sellerMetadata.length > 0 ? (
        <dl className="msel-meta-grid">
          {sellerMetadata.map((item) => (
            <div className="msel-meta-item" key={item.id}>
              <span className="msel-meta-icon">{item.icon}</span>
              <div>
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            </div>
          ))}
        </dl>
      ) : null}

      <div className="msel-assurance">
        <ShieldCheckIcon />
        <p>
          Payments and order processing are completed through ShopEase. Product
          availability and fulfilment depend on the seller and assigned warehouse.
        </p>
      </div>
    </section>
  );
};

export default ProductSellerSummary;