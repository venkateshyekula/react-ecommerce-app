import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";

import ProductSizeChart from "./ProductSizeChart";
import ProductSizeSelector from "./ProductSizeSelector";

import { useAuth } from "../../context/useAuth";
import { useCart } from "../../context/useCart";
import { useWishlist } from "../../context/useWishlist";

import type { Product, ProductSizeOption } from "../../types/product";

import {
  formatCurrency,
  getDiscountedPrice,
} from "../../utils/currencyFormatter";
import "./QuickViewModal.css";

interface QuickViewModalProps {
  product: Product;
  onClose: () => void;
}

const FOCUSABLE_ELEMENT_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  ':not([tabindex="-1"])',
].join(",");

const getProductImage = (product: Product): string => {
  const firstProductImage = product.media?.find(
    (mediaItem) =>
      mediaItem.type === "IMAGE" && Boolean(mediaItem.url?.trim()),
  );

  if (firstProductImage?.url?.trim()) {
    return firstProductImage.url.trim();
  }

  if (product.image?.trim()) {
    return product.image.trim();
  }

  return "";
};

const getProductImageAlt = (product: Product): string => {
  const firstProductImage = product.media?.find(
    (mediaItem) =>
      mediaItem.type === "IMAGE" && Boolean(mediaItem.url?.trim()),
  );

  return firstProductImage?.alt?.trim() || product.name;
};

const hasProductSizeOptions = (product: Product): boolean => {
  if (!product.sizeOptions || product.sizeOptions.length === 0) {
    return false;
  }

  return product.sizeOptions.some((opt: string | ProductSizeOption) => {
    const sizeVal = typeof opt === "string" ? opt : opt?.size;
    return Boolean(sizeVal?.trim());
  });
};

const formatProductRating = (rating: number): string => {
  if (!Number.isFinite(rating)) {
    return "0.0";
  }

  return Math.min(5, Math.max(0, rating)).toFixed(1);
};

const formatRatingCount = (count: number): string => {
  return new Intl.NumberFormat("en-IN", {
    notation: count >= 1000 ? "compact" : "standard",
    maximumFractionDigits: 1,
  }).format(Math.max(0, count));
};

const QuickViewModal = ({ product, onClose }: QuickViewModalProps) => {
  const generatedId = useId();
  const navigate = useNavigate();

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previouslyFocusedElementRef = useRef<HTMLElement | null>(null);

  const { currentUser } = useAuth();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [selectedSize, setSelectedSize] = useState<string>("");
  const [sizeError, setSizeError] = useState<string>("");
  const [isSizeChartOpen, setIsSizeChartOpen] = useState<boolean>(false);
  const [hasImageError, setHasImageError] = useState<boolean>(false);

  const modalTitleId = `${generatedId}-title`;
  const modalDescriptionId = `${generatedId}-description`;

  const productImage = useMemo(() => getProductImage(product), [product]);
  const productImageAlt = useMemo(() => getProductImageAlt(product), [product]);

  const discountedPrice = useMemo(
    () => getDiscountedPrice(product.price, product.discount),
    [product.discount, product.price],
  );

  const savedAmount = Math.max(0, product.price - discountedPrice);
  const isOutOfStock = product.stock <= 0;
  const isLowStock = !isOutOfStock && product.stock <= 5;
  const hasSizeOptions = hasProductSizeOptions(product);
  const isWishlisted = isInWishlist(product.id);

  const genuineRatingCount = product.ratingSummary?.totalRatings;
  const hasGenuineRatingCount =
    typeof genuineRatingCount === "number" &&
    Number.isFinite(genuineRatingCount) &&
    genuineRatingCount >= 0;

  const userRole = currentUser?.role;
  const canUseShoppingFeatures =
    !currentUser || userRole === "CUSTOMER" || userRole === "ADMIN";
  const canUseWishlist =
    !currentUser || userRole === "CUSTOMER" || userRole === "ADMIN";

  useEffect(() => {
    setSelectedSize("");
    setSizeError("");
    setIsSizeChartOpen(false);
    setHasImageError(false);
  }, [product.id]);

  useEffect(() => {
    previouslyFocusedElementRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    return () => {
      document.body.style.overflow = previousBodyOverflow;

      window.requestAnimationFrame(() => {
        previouslyFocusedElementRef.current?.focus();
      });
    };
  }, []);

  useEffect(() => {
    const handleDocumentKeyDown = (event: globalThis.KeyboardEvent): void => {
      if (isSizeChartOpen) {
        return;
      }

      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const dialogElement = dialogRef.current;
      if (!dialogElement) {
        return;
      }

      const focusableElements = Array.from(
        dialogElement.querySelectorAll<HTMLElement>(FOCUSABLE_ELEMENT_SELECTOR),
      ).filter((element) => {
        const isDisabled = element.hasAttribute("disabled");
        const isAriaHidden = element.getAttribute("aria-hidden") === "true";
        const isHidden = element.offsetParent === null;

        return !isDisabled && !isAriaHidden && !isHidden;
      });

      if (focusableElements.length === 0) {
        event.preventDefault();
        dialogElement.focus();
        return;
      }

      const firstFocusableElement = focusableElements[0];
      const lastFocusableElement =
        focusableElements[focusableElements.length - 1];
      const activeElement = document.activeElement;

      if (
        event.shiftKey &&
        (activeElement === firstFocusableElement ||
          activeElement === dialogElement)
      ) {
        event.preventDefault();
        lastFocusableElement.focus();
        return;
      }

      if (!event.shiftKey && activeElement === lastFocusableElement) {
        event.preventDefault();
        firstFocusableElement.focus();
      }
    };

    document.addEventListener("keydown", handleDocumentKeyDown);
    return () => {
      document.removeEventListener("keydown", handleDocumentKeyDown);
    };
  }, [isSizeChartOpen, onClose]);

  const validateSelectedSize = (): boolean => {
    if (hasSizeOptions && !selectedSize) {
      setSizeError("Please select a size before continuing.");
      return false;
    }

    if (
      selectedSize &&
      !product.sizeOptions?.some((opt: string | ProductSizeOption) => {
        const val = typeof opt === "string" ? opt : opt?.size;
        return val === selectedSize;
      })
    ) {
      setSizeError("The selected size is no longer available.");
      return false;
    }

    setSizeError("");
    return true;
  };

  const handleBackdropMouseDown = (event: MouseEvent<HTMLDivElement>): void => {
    if (event.target === event.currentTarget && !isSizeChartOpen) {
      onClose();
    }
  };

  const handleSizeChange = (size: string): void => {
    setSelectedSize(size);
    setSizeError("");
  };

  const handleAddToCart = (): void => {
    if (isOutOfStock || !canUseShoppingFeatures || !validateSelectedSize()) {
      return;
    }

    addToCart(product, selectedSize || undefined);
  };

  const handleBuyNow = (): void => {
    if (isOutOfStock || !canUseShoppingFeatures || !validateSelectedSize()) {
      return;
    }

    addToCart(product, selectedSize || undefined);
    onClose();
    navigate("/cart");
  };

  const handleWishlistClick = (): void => {
    if (!canUseWishlist) {
      return;
    }

    toggleWishlist(product);
  };

  const handleOpenSizeChart = (): void => {
    if (!product.sizeChart) {
      return;
    }

    setIsSizeChartOpen(true);
  };

  const handleCloseSizeChart = (): void => {
    setIsSizeChartOpen(false);

    window.requestAnimationFrame(() => {
      dialogRef.current?.focus();
    });
  };

  const stockClass = isOutOfStock ? "is-out" : isLowStock ? "is-low" : "is-in";
  const stockText = isOutOfStock
    ? "Out of Stock"
    : isLowStock
      ? `Only ${product.stock} Left`
      : "In Stock";

  const modalContent = (
    <>
      <div className="myn-qv-overlay" onMouseDown={handleBackdropMouseDown}>
        <section
          ref={dialogRef}
          className="myn-qv-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby={modalTitleId}
          aria-describedby={modalDescriptionId}
          tabIndex={-1}
        >
          <header className="myn-qv-header">
            <div className="myn-qv-header-text">
              <p className="myn-qv-eyebrow">
                <i className="bi bi-eye" aria-hidden="true" />
                Quick View
              </p>

              <h2 id={modalTitleId} className="myn-qv-title">
                {product.name}
              </h2>

              <p id={modalDescriptionId} className="myn-qv-sr-desc">
                Preview product information, pricing, sizing, and shopping actions.
              </p>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              className="myn-qv-close"
              aria-label="Close quick view"
              onClick={onClose}
            >
              <i className="bi bi-x-lg" aria-hidden="true" />
            </button>
          </header>

          <div className="myn-qv-body">
            <div className="myn-qv-layout">
              <div className="myn-qv-media">
                {productImage && !hasImageError ? (
                  <img
                    src={productImage}
                    alt={productImageAlt}
                    onError={() => setHasImageError(true)}
                    className="myn-qv-img"
                  />
                ) : (
                  <div className="myn-qv-img-fallback">
                    <i className="bi bi-image" aria-hidden="true" />
                    No Image
                  </div>
                )}

                {product.discount > 0 ? (
                  <span className="myn-qv-discount-tag">
                    {product.discount}% OFF
                  </span>
                ) : null}

                <span className={`myn-qv-stock-tag ${stockClass}`}>
                  {stockText}
                </span>
              </div>

              <div className="myn-qv-info">
                <div className="myn-qv-badges">
                  <span className="myn-qv-badge">{product.category}</span>
                  <span className="myn-qv-badge">{product.brand}</span>
                  {product.sellerVerified ? (
                    <span className="myn-qv-badge is-verified">
                      <i className="bi bi-patch-check-fill" aria-hidden="true" />
                      Verified Seller
                    </span>
                  ) : null}
                </div>

                <p className="myn-qv-brand">{product.brand}</p>
                <h3 className="myn-qv-name">{product.name}</h3>

                <div className="myn-qv-rating-row">
                  <span
                    className="myn-qv-rating-pill"
                    aria-label={`${formatProductRating(product.rating)} out of 5 stars${
                      hasGenuineRatingCount
                        ? ` from ${genuineRatingCount} ratings`
                        : ""
                    }`}
                  >
                    {formatProductRating(product.rating)}
                    <i className="bi bi-star-fill" aria-hidden="true" />
                  </span>

                  {hasGenuineRatingCount ? (
                    <span className="myn-qv-rating-count">
                      {formatRatingCount(genuineRatingCount)} ratings
                    </span>
                  ) : null}
                </div>

                {product.description ? (
                  <p className="myn-qv-desc">{product.description}</p>
                ) : null}

                <div className="myn-qv-price-box">
                  <div className="myn-qv-price-row">
                    <strong className="myn-qv-price-current">
                      {formatCurrency(discountedPrice)}
                    </strong>

                    {product.discount > 0 ? (
                      <>
                        <span className="myn-qv-price-mrp">
                          {formatCurrency(product.price)}
                        </span>
                        <span className="myn-qv-price-off">
                          ({product.discount}% OFF)
                        </span>
                      </>
                    ) : null}
                  </div>

                  {savedAmount > 0 ? (
                    <p className="myn-qv-savings">
                      You save {formatCurrency(savedAmount)}
                    </p>
                  ) : null}

                  {product.isTaxInclusive ? (
                    <p className="myn-qv-tax-note">
                      inclusive of all taxes
                    </p>
                  ) : null}
                </div>

                {hasSizeOptions ? (
                  <ProductSizeSelector
                    product={product}
                    selectedSize={selectedSize}
                    errorMessage={sizeError}
                    onSizeChange={handleSizeChange}
                    onOpenSizeChart={handleOpenSizeChart}
                  />
                ) : null}

                {canUseShoppingFeatures ? (
                  <div className="myn-qv-actions">
                    <button
                      type="button"
                      className="myn-qv-btn myn-qv-btn-primary"
                      disabled={isOutOfStock}
                      onClick={handleAddToCart}
                    >
                      <i className="bi bi-bag-plus" aria-hidden="true" />
                      {isOutOfStock ? "Out of Stock" : "Add to Bag"}
                    </button>

                    <button
                      type="button"
                      className="myn-qv-btn myn-qv-btn-success"
                      disabled={isOutOfStock}
                      onClick={handleBuyNow}
                    >
                      <i className="bi bi-lightning-charge" aria-hidden="true" />
                      Buy Now
                    </button>

                    {canUseWishlist ? (
                      <button
                        type="button"
                        className={`myn-qv-btn myn-qv-btn-outline myn-qv-btn-wishlist myn-qv-btn-full${
                          isWishlisted ? " is-active" : ""
                        }`}
                        onClick={handleWishlistClick}
                        aria-pressed={isWishlisted}
                        aria-label={
                          isWishlisted
                            ? `Remove ${product.name} from wishlist`
                            : `Add ${product.name} to wishlist`
                        }
                      >
                        <i
                          className={
                            isWishlisted ? "bi bi-heart-fill" : "bi bi-heart"
                          }
                          aria-hidden="true"
                        />
                        {isWishlisted ? "Wishlisted" : "Wishlist"}
                      </button>
                    ) : null}
                  </div>
                ) : (
                  <div className="myn-qv-notice" role="status">
                    <i className="bi bi-info-circle" aria-hidden="true" />
                    <span>
                      Shopping actions are available only for customer and
                      administrator accounts.
                    </span>
                  </div>
                )}

                <Link
                  to={`/products/${product.id}`}
                  className="myn-qv-btn myn-qv-btn-outline myn-qv-details-link"
                  onClick={onClose}
                >
                  View Full Product Details
                  <i className="bi bi-arrow-right" aria-hidden="true" />
                </Link>

                <div className="myn-qv-seller">
                  <i
                    className="bi bi-shop myn-qv-seller-icon"
                    aria-hidden="true"
                  />

                  <div className="myn-qv-seller-meta">
                    <span className="myn-qv-seller-label">Sold by</span>
                    <strong className="myn-qv-seller-name">
                      {product.sellerName}
                    </strong>
                  </div>

                  {typeof product.sellerRating === "number" &&
                  Number.isFinite(product.sellerRating) ? (
                    <span className="myn-qv-seller-rating">
                      {product.sellerRating.toFixed(1)}
                      <i className="bi bi-star-fill" aria-hidden="true" />
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {isSizeChartOpen && product.sizeChart ? (
        <ProductSizeChart
          sizeChart={product.sizeChart}
          onClose={handleCloseSizeChart}
        />
      ) : null}
    </>
  );

  return createPortal(modalContent, document.body);
};

export default QuickViewModal;