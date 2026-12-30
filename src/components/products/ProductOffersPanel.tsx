import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import type {
  Product,
  ProductOffer,
  ProductOfferType
} from "../../types/product";

import {
  formatCurrency,
  getDiscountedPrice
} from "../../utils/currencyFormatter";

import "./pdpSectionsFlat.css";

/* ==========================================================================
   Inline SVG Icons
   ========================================================================== */

const TagsIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
    <line x1="7" y1="7" x2="7.01" y2="7" />
  </svg>
);

const CreditCardIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2" y="5" width="20" height="14" rx="2" />
    <line x1="2" y1="10" x2="22" y2="10" />
  </svg>
);

const CashCoinIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M14.8 9A2 2 0 0 0 13 8h-2a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4h-2a2 2 0 0 1-1.8-1" />
    <line x1="12" y1="6" x2="12" y2="8" />
    <line x1="12" y1="16" x2="12" y2="18" />
  </svg>
);

const TicketIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
    <path d="M13 5v2" />
    <path d="M13 17v2" />
    <path d="M13 11v2" />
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

const GiftIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="8" width="18" height="4" rx="1" />
    <path d="M12 8v13" />
    <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
    <path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5" />
  </svg>
);

const CopyIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="9" y="9" width="13" height="13" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

const CheckIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const ChevronIcon = ({ rotated = false }: { rotated?: boolean }) => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    style={{ transform: rotated ? "rotate(180deg)" : "none", transition: "transform 0.15s ease" }}
  >
    <path d="m6 9 6 6 6-6" />
  </svg>
);

/* ==========================================================================
   Types & Constants
   ========================================================================== */

interface ProductOffersPanelProps {
  product: Product;
}

interface DisplayOffer {
  id: string;
  title: string;
  description: string;
  offerType: ProductOfferType;
  icon: ReactNode;
  terms?: string;
  code?: string;
  minimumSpend?: number;
  maximumDiscount?: number;
  isCalculatedProductDiscount?: boolean;
}

const COPY_SUCCESS_DURATION = 2000;

/* ==========================================================================
   Helpers
   ========================================================================== */

const getOfferIcon = (offerType: ProductOfferType): ReactNode => {
  switch (offerType) {
    case "BANK":
      return <CreditCardIcon />;
    case "CASHBACK":
      return <CashCoinIcon />;
    case "COUPON":
      return <TicketIcon />;
    case "EMI":
      return <CalendarCheckIcon />;
    case "BEST_PRICE":
      return <TagsIcon />;
    case "OTHER":
    default:
      return <GiftIcon />;
  }
};

const hasValidOfferContent = (offer: ProductOffer): boolean => {
  return Boolean(
    offer.id?.trim() &&
      offer.title?.trim() &&
      offer.description?.trim()
  );
};

const normalizeOffer = (offer: ProductOffer): DisplayOffer => ({
  id: offer.id.trim(),
  title: offer.title.trim(),
  description: offer.description.trim(),
  offerType: offer.offerType,
  icon: getOfferIcon(offer.offerType),
  terms: offer.terms?.trim() || undefined,
  code: offer.code?.trim() || undefined,
  minimumSpend: offer.minimumSpend,
  maximumDiscount: offer.maximumDiscount
});

const buildCalculatedDiscountOffer = (
  product: Product
): DisplayOffer | null => {
  if (
    !Number.isFinite(product.price) ||
    product.price <= 0 ||
    !Number.isFinite(product.discount) ||
    (product.discount ?? 0) <= 0
  ) {
    return null;
  }

  const discountedPrice = getDiscountedPrice(
    product.price,
    product.discount!
  );
  const savedAmount = Math.max(0, product.price - discountedPrice);

  if (savedAmount <= 0) {
    return null;
  }

  return {
    id: `${product.id}-calculated-product-discount`,
    title: "Best Price",
    description: `Save ${formatCurrency(
      savedAmount
    )} with the current ${product.discount}% product discount.`,
    offerType: "BEST_PRICE",
    icon: getOfferIcon("BEST_PRICE"),
    isCalculatedProductDiscount: true
  };
};

/* ==========================================================================
   Product Offers Panel
   ========================================================================== */

const ProductOffersPanel = ({ product }: ProductOffersPanelProps) => {
  const copyResetTimerRef = useRef<number | null>(null);

  const [expandedOfferIds, setExpandedOfferIds] = useState<Set<string>>(
    () => new Set<string>()
  );
  const [copiedOfferId, setCopiedOfferId] = useState<string>("");

  const displayOffers = useMemo<DisplayOffer[]>(() => {
    const configuredOffers = (product.offers ?? [])
      .filter(hasValidOfferContent)
      .map(normalizeOffer);

    const calculatedDiscountOffer = buildCalculatedDiscountOffer(product);

    if (!calculatedDiscountOffer) {
      return configuredOffers;
    }

    const hasConfiguredBestPrice = configuredOffers.some(
      (offer) => offer.offerType === "BEST_PRICE"
    );

    if (hasConfiguredBestPrice) {
      return configuredOffers;
    }

    return [calculatedDiscountOffer, ...configuredOffers];
  }, [product]);

  useEffect(() => {
    setExpandedOfferIds(new Set<string>());
    setCopiedOfferId("");

    if (copyResetTimerRef.current !== null) {
      window.clearTimeout(copyResetTimerRef.current);
      copyResetTimerRef.current = null;
    }
  }, [product.id]);

  useEffect(() => {
    return () => {
      if (copyResetTimerRef.current !== null) {
        window.clearTimeout(copyResetTimerRef.current);
      }
    };
  }, []);

  const toggleOfferTerms = (offerId: string): void => {
    setExpandedOfferIds((currentExpandedIds) => {
      const updatedExpandedIds = new Set(currentExpandedIds);
      if (updatedExpandedIds.has(offerId)) {
        updatedExpandedIds.delete(offerId);
      } else {
        updatedExpandedIds.add(offerId);
      }
      return updatedExpandedIds;
    });
  };

  const handleCopyOfferCode = async (offer: DisplayOffer): Promise<void> => {
    if (!offer.code) {
      return;
    }

    try {
      await navigator.clipboard.writeText(offer.code);
      setCopiedOfferId(offer.id);

      if (copyResetTimerRef.current !== null) {
        window.clearTimeout(copyResetTimerRef.current);
      }

      copyResetTimerRef.current = window.setTimeout(() => {
        setCopiedOfferId((currentCopiedOfferId) =>
          currentCopiedOfferId === offer.id ? "" : currentCopiedOfferId
        );
        copyResetTimerRef.current = null;
      }, COPY_SUCCESS_DURATION);
    } catch {
      setCopiedOfferId("");
    }
  };

  return (
    <section
      className="moff-panel"
      aria-labelledby={`product-offers-title-${product.id}`}
    >
      <div className="moff-header">
        <div>
          <h3
            id={`product-offers-title-${product.id}`}
            className="moff-title"
          >
            <TagsIcon />
            <span>Best Offers</span>
          </h3>
          <p className="moff-subtitle">
            Available product discounts and marketplace offers.
          </p>
        </div>

        {displayOffers.length > 0 ? (
          <span className="moff-count">
            {displayOffers.length}{" "}
            {displayOffers.length === 1 ? "offer" : "offers"}
          </span>
        ) : null}
      </div>

      {displayOffers.length === 0 ? (
        <div className="moff-empty">
          <span className="moff-empty-icon">
            <TagsIcon />
          </span>

          <div>
            <strong>No additional offers available</strong>
            <p>
              The displayed selling price is the current price for this product.
            </p>
          </div>
        </div>
      ) : (
        <div className="moff-list">
          {displayOffers.map((offer) => {
            const isTermsExpanded = expandedOfferIds.has(offer.id);
            const hasAdditionalConditions =
              offer.minimumSpend !== undefined ||
              offer.maximumDiscount !== undefined;
            const isCodeCopied = copiedOfferId === offer.id;

            return (
              <article className="moff-item" key={offer.id}>
                <span className="moff-icon">{offer.icon}</span>

                <div className="moff-content">
                  <div className="moff-title-row">
                    <strong className="moff-item-title">{offer.title}</strong>

                    {offer.isCalculatedProductDiscount ? (
                      <span className="moff-applied-badge">Applied</span>
                    ) : null}
                  </div>

                  <p className="moff-description">{offer.description}</p>

                  {offer.code ? (
                    <div className="moff-code-row">
                      <span className="moff-code-label">Use code</span>

                      <code className="moff-code">{offer.code}</code>

                      <button
                        type="button"
                        className={`moff-copy-btn${
                          isCodeCopied ? " is-copied" : ""
                        }`}
                        aria-label={`Copy offer code ${offer.code}`}
                        onClick={() => {
                          void handleCopyOfferCode(offer);
                        }}
                      >
                        {isCodeCopied ? <CheckIcon /> : <CopyIcon />}
                        <span>{isCodeCopied ? "Copied" : "Copy"}</span>
                      </button>

                      <span className="pdp-sec-sr-only" aria-live="polite">
                        {isCodeCopied
                          ? `Offer code ${offer.code} copied`
                          : ""}
                      </span>
                    </div>
                  ) : null}

                  {hasAdditionalConditions ? (
                    <ul className="moff-conditions">
                      {offer.minimumSpend !== undefined ? (
                        <li>
                          Minimum spend:{" "}
                          <strong>{formatCurrency(offer.minimumSpend)}</strong>
                        </li>
                      ) : null}

                      {offer.maximumDiscount !== undefined ? (
                        <li>
                          Maximum discount:{" "}
                          <strong>
                            {formatCurrency(offer.maximumDiscount)}
                          </strong>
                        </li>
                      ) : null}
                    </ul>
                  ) : null}

                  {offer.terms ? (
                    <div className="moff-terms-wrap">
                      <button
                        type="button"
                        className="moff-terms-btn"
                        aria-expanded={isTermsExpanded}
                        aria-controls={`product-offer-terms-${offer.id}`}
                        onClick={() => toggleOfferTerms(offer.id)}
                      >
                        <span>
                          {isTermsExpanded
                            ? "Hide terms"
                            : "Terms and conditions"}
                        </span>
                        <ChevronIcon rotated={isTermsExpanded} />
                      </button>

                      {isTermsExpanded ? (
                        <p
                          id={`product-offer-terms-${offer.id}`}
                          className="moff-terms-text"
                        >
                          {offer.terms}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default ProductOffersPanel;