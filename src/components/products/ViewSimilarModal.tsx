import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";

import Loader from "../common/Loader";

import { useCart } from "../../context/useCart";
import { useWishlist } from "../../context/useWishlist";

import { productService } from "../../services/productService";

import type { Product, ProductSizeOption } from "../../types/product";

import { getDiscountedPrice } from "../../utils/currencyFormatter";

import "../../styles/products.css";

/* ==========================================================================
   Types
   ========================================================================== */

interface ViewSimilarModalProps {
  product: Product;
  onClose: () => void;
}

/* ==========================================================================
   Constants
   ========================================================================== */

const MAX_SIMILAR_PRODUCTS = 8;
const MAX_VISIBLE_SIZES = 4;

const PASTEL_BACKGROUNDS = [
  "product-bg-mint",
  "product-bg-blue",
  "product-bg-peach",
  "product-bg-pink",
] as const;

const FOCUSABLE_ELEMENT_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  ':not([tabindex="-1"])',
].join(",");

/* ==========================================================================
   Helpers
   ========================================================================== */

const formatRsPrice = (amount: number): string => {
  return `Rs. ${Math.round(amount).toLocaleString("en-IN")}`;
};

const getPastelClass = (id: string): string => {
  let hash = 0;

  for (let index = 0; index < id.length; index += 1) {
    hash = (hash + id.charCodeAt(index)) % PASTEL_BACKGROUNDS.length;
  }

  return PASTEL_BACKGROUNDS[hash];
};

const isImageUrl = (image: string): boolean => {
  const normalizedImage = image.trim().toLowerCase();

  return (
    normalizedImage.startsWith("http://") ||
    normalizedImage.startsWith("https://") ||
    normalizedImage.startsWith("data:image/") ||
    normalizedImage.startsWith("blob:") ||
    normalizedImage.startsWith("/") ||
    normalizedImage.startsWith("./") ||
    normalizedImage.startsWith("../") ||
    normalizedImage.endsWith(".jpg") ||
    normalizedImage.endsWith(".jpeg") ||
    normalizedImage.endsWith(".png") ||
    normalizedImage.endsWith(".webp") ||
    normalizedImage.endsWith(".gif") ||
    normalizedImage.endsWith(".avif")
  );
};

const getProductImage = (product: Product): string => {
  const productMedia = product.media ?? [];
  const firstProductImage = productMedia.find(
    (mediaItem) =>
      mediaItem.type === "IMAGE" && Boolean(mediaItem.url?.trim()),
  );

  if (firstProductImage?.url?.trim()) {
    return firstProductImage.url.trim();
  }

  return product.image?.trim() ?? "";
};

const getProductImageAlt = (product: Product): string => {
  const productMedia = product.media ?? [];
  const firstProductImage = productMedia.find(
    (mediaItem) =>
      mediaItem.type === "IMAGE" && Boolean(mediaItem.url?.trim()),
  );

  return firstProductImage?.alt?.trim() || product.name;
};

const getSizeLabel = (option: string | ProductSizeOption): string => {
  return typeof option === "string" ? option : option?.size ?? "";
};

const getVisibleSizes = (product: Product): string[] => {
  const uniqueSizes = new Map<string, string>();

  product.sizeOptions?.forEach((opt: string | ProductSizeOption) => {
    const trimmedSize = getSizeLabel(opt).trim();
    if (!trimmedSize) return;

    const normalizedKey = trimmedSize.toLowerCase();
    if (!uniqueSizes.has(normalizedKey)) {
      uniqueSizes.set(normalizedKey, trimmedSize);
    }
  });

  return Array.from(uniqueSizes.values());
};

const formatRating = (rating: number): string => {
  if (!Number.isFinite(rating)) return "0.0";
  return Math.min(5, Math.max(0, rating)).toFixed(1);
};

const getRatingCount = (product: Product): number | null => {
  const ratingCount = product.ratingSummary?.totalRatings;

  if (
    typeof ratingCount !== "number" ||
    !Number.isFinite(ratingCount) ||
    ratingCount < 0
  ) {
    return null;
  }

  return Math.floor(ratingCount);
};

const formatRatingCount = (count: number): string => {
  return new Intl.NumberFormat("en-IN", {
    notation: count >= 1000 ? "compact" : "standard",
    maximumFractionDigits: 1,
  }).format(Math.max(0, count));
};

const calculateSimilarityScore = (
  candidateProduct: Product,
  currentProduct: Product,
): number => {
  let score = 0;

  if (candidateProduct.category === currentProduct.category) {
    score += 100;
  }

  const candidateBrand = candidateProduct.brand.trim().toLowerCase();
  const currentBrand = currentProduct.brand.trim().toLowerCase();
  if (candidateBrand && candidateBrand === currentBrand) {
    score += 40;
  }

  const candidateSubcategory = candidateProduct.subcategory
    ?.trim()
    .toLowerCase();
  const currentSubcategory = currentProduct.subcategory?.trim().toLowerCase();
  if (
    candidateSubcategory &&
    currentSubcategory &&
    candidateSubcategory === currentSubcategory
  ) {
    score += 30;
  }

  const currentProductPrice = getDiscountedPrice(
    currentProduct.price,
    currentProduct.discount,
  );
  const candidateProductPrice = getDiscountedPrice(
    candidateProduct.price,
    candidateProduct.discount,
  );

  if (currentProductPrice > 0 && candidateProductPrice > 0) {
    const priceDifferenceRatio =
      Math.abs(candidateProductPrice - currentProductPrice) /
      currentProductPrice;

    if (priceDifferenceRatio <= 0.1) score += 25;
    else if (priceDifferenceRatio <= 0.25) score += 15;
    else if (priceDifferenceRatio <= 0.5) score += 5;
  }

  if (Number.isFinite(candidateProduct.rating)) {
    score += Math.min(5, Math.max(0, candidateProduct.rating));
  }

  return score;
};

const sortSimilarProducts = (
  products: Product[],
  currentProduct: Product,
): Product[] => {
  return [...products].sort((firstProduct, secondProduct) => {
    const firstScore = calculateSimilarityScore(firstProduct, currentProduct);
    const secondScore = calculateSimilarityScore(secondProduct, currentProduct);

    if (secondScore !== firstScore) return secondScore - firstScore;
    if (secondProduct.rating !== firstProduct.rating) {
      return secondProduct.rating - firstProduct.rating;
    }
    if (secondProduct.discount !== firstProduct.discount) {
      return secondProduct.discount - firstProduct.discount;
    }

    return firstProduct.name.localeCompare(secondProduct.name);
  });
};

/* ==========================================================================
   View Similar Halfcard Slide-Over Drawer (Myntra Exact Style)
   ========================================================================== */

const ViewSimilarModal = ({ product, onClose }: ViewSimilarModalProps) => {
  const generatedId = useId();

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previouslyFocusedElementRef = useRef<HTMLElement | null>(null);

  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [similarProducts, setSimilarProducts] = useState<Product[]>([]);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const modalTitleId = `${generatedId}-title`;
  const modalDescriptionId = `${generatedId}-description`;

  const modalTitle = useMemo(() => {
    return `Similar ${product.category}`;
  }, [product.category]);

  /* ---------------- Load Similar Products ---------------- */
  useEffect(() => {
    let isMounted = true;

    const loadSimilarProducts = async (): Promise<void> => {
      try {
        setIsLoading(true);
        setErrorMessage("");
        setSimilarProducts([]);
        setFailedImages({});

        const categoryProducts = await productService.getProductsByCategory(
          product.category,
        );

        if (!isMounted) return;

        const filteredProducts = categoryProducts.filter(
          (candidateProduct) => candidateProduct.id !== product.id,
        );

        const sortedProducts = sortSimilarProducts(
          filteredProducts,
          product,
        ).slice(0, MAX_SIMILAR_PRODUCTS);

        setSimilarProducts(sortedProducts);
      } catch {
        if (!isMounted) return;

        setSimilarProducts([]);
        setErrorMessage(
          "Unable to load similar products. Please make sure JSON Server is running.",
        );
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void loadSimilarProducts();

    return () => {
      isMounted = false;
    };
  }, [product]);

  /* ---------------- Body Scroll Lock & Focus Restoration ---------------- */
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

  /* ---------------- Escape & Focus Trap ---------------- */
  useEffect(() => {
    const handleDocumentKeyDown = (event: globalThis.KeyboardEvent): void => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab") return;

      const dialogElement = dialogRef.current;
      if (!dialogElement) return;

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
  }, [onClose]);

  const handleBackdropMouseDown = (event: MouseEvent<HTMLDivElement>): void => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  const handleAddToCart = (selectedProduct: Product): void => {
    const visibleSizes = getVisibleSizes(selectedProduct);
    if (selectedProduct.stock <= 0 || visibleSizes.length > 0) {
      return;
    }

    addToCart(selectedProduct);
  };

  const handleImageFailed = (productId: string): void => {
    setFailedImages((prev) => ({ ...prev, [productId]: true }));
  };

  return createPortal(
    <div
      className="halfcard-leftCardContainer"
      onMouseDown={handleBackdropMouseDown}
    >
      <div
        ref={dialogRef}
        className="halfcard-narrowLeftCard"
        role="dialog"
        aria-modal="true"
        aria-labelledby={modalTitleId}
        aria-describedby={modalDescriptionId}
        tabIndex={-1}
      >
        {/* Header */}
        <header className="halfcard-paddedHeader">
          <div className="halfcard-headerText">
            <h2 id={modalTitleId} className="halfcard-actualHeader">
              {modalTitle}
            </h2>
            <p id={modalDescriptionId} className="halfcard-subHeader">
              Inspired by <strong>{product.name}</strong>
            </p>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            className="halfcard-closeBtn"
            onClick={onClose}
            aria-label="Close similar products drawer"
          >
            <svg
              width="16"
              height="16"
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
          </button>
        </header>

        {/* Body */}
        <div className="halfcard-body">
          {isLoading ? <Loader message="Loading similar products..." /> : null}

          {!isLoading && errorMessage ? (
            <div className="halfcard-errorBox" role="alert">
              <p>{errorMessage}</p>
            </div>
          ) : null}

          {!isLoading && !errorMessage && similarProducts.length === 0 ? (
            <div className="halfcard-emptyBox" role="status">
              <h3>No similar products found</h3>
              <p>There are no other products available in this category.</p>
            </div>
          ) : null}

          {!isLoading && !errorMessage && similarProducts.length > 0 ? (
            <ul className="halfcard-grid">
              {similarProducts.map((similarProduct) => {
                const discountedPrice = getDiscountedPrice(
                  similarProduct.price,
                  similarProduct.discount,
                );
                const visibleSizes = getVisibleSizes(similarProduct);
                const productHasSizes = visibleSizes.length > 0;
                const isOutOfStock = similarProduct.stock <= 0;
                const isWishlisted = isInWishlist(similarProduct.id);
                const ratingCount = getRatingCount(similarProduct);
                const productImage = getProductImage(similarProduct);
                const productImageAlt = getProductImageAlt(similarProduct);
                const showImage =
                  Boolean(productImage) &&
                  isImageUrl(productImage) &&
                  !failedImages[similarProduct.id];

                return (
                  <li className="halfcard-card" key={similarProduct.id}>
                    <div className="halfcard-cardMedia">
                      <Link
                        to={`/products/${similarProduct.id}`}
                        onClick={onClose}
                        className="halfcard-imageLink"
                        aria-label={`View details for ${similarProduct.name}`}
                      >
                        <div
                          className={`halfcard-imageBox ${
                            !showImage ? getPastelClass(similarProduct.id) : ""
                          }`.trim()}
                        >
                          {showImage ? (
                            <img
                              src={productImage}
                              alt={productImageAlt}
                              onError={() =>
                                handleImageFailed(similarProduct.id)
                              }
                              loading="lazy"
                            />
                          ) : (
                            <div className="product-imagePlaceholder">
                              <strong>{similarProduct.name}</strong>
                            </div>
                          )}

                          {isOutOfStock ? (
                            <div className="product-outOfStockBadge">
                              <span>Out of Stock</span>
                            </div>
                          ) : null}
                        </div>
                      </Link>

                      <button
                        type="button"
                        className={`halfcard-wishlistBtn ${
                          isWishlisted ? "halfcard-wishlistBtn--active" : ""
                        }`.trim()}
                        onClick={() => toggleWishlist(similarProduct)}
                        aria-label={
                          isWishlisted
                            ? `Remove ${similarProduct.name} from wishlist`
                            : `Add ${similarProduct.name} to wishlist`
                        }
                        aria-pressed={isWishlisted}
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill={isWishlisted ? "currentColor" : "none"}
                          stroke="currentColor"
                          strokeWidth="2"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                        </svg>
                      </button>

                      {similarProduct.rating > 0 ? (
                        <div className="product-ratingsContainer">
                          <span>{formatRating(similarProduct.rating)}</span>
                          <span className="product-starIcon" aria-hidden="true">
                            <svg
                              width="10"
                              height="10"
                              viewBox="0 0 24 24"
                              fill="currentColor"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path d="M12 2L14.95 8.63L22 9.27L16.65 13.97L18.18 21L12 17.27L5.82 21L7.35 13.97L2 9.27L9.05 8.63L12 2Z" />
                            </svg>
                          </span>
                          {ratingCount !== null ? (
                            <span className="product-ratingsCount">
                              <span
                                className="product-separator"
                                aria-hidden="true"
                              >
                                |
                              </span>
                              {formatRatingCount(ratingCount)}
                            </span>
                          ) : null}
                        </div>
                      ) : null}
                    </div>

                    <div className="halfcard-cardInfo">
                      <Link
                        to={`/products/${similarProduct.id}`}
                        onClick={onClose}
                        className="halfcard-brand"
                      >
                        {similarProduct.brand}
                      </Link>

                      <Link
                        to={`/products/${similarProduct.id}`}
                        onClick={onClose}
                        className="halfcard-productTitle"
                      >
                        {similarProduct.name}
                      </Link>

                      {productHasSizes ? (
                        <p className="halfcard-sizes">
                          Sizes:{" "}
                          <span>
                            {visibleSizes.slice(0, MAX_VISIBLE_SIZES).join(", ")}
                            {visibleSizes.length > MAX_VISIBLE_SIZES
                              ? ` +${visibleSizes.length - MAX_VISIBLE_SIZES}`
                              : ""}
                          </span>
                        </p>
                      ) : null}

                      <div className="product-price">
                        <span className="product-discountedPrice">
                          {formatRsPrice(discountedPrice)}
                        </span>

                        {similarProduct.discount > 0 ? (
                          <>
                            <span className="product-strike">
                              {formatRsPrice(similarProduct.price)}
                            </span>
                            <span className="product-discountPercentage">
                              ({similarProduct.discount}% OFF)
                            </span>
                          </>
                        ) : null}
                      </div>

                      <div className="halfcard-cardAction">
                        {productHasSizes ? (
                          isOutOfStock ? (
                            <button
                              type="button"
                              className="halfcard-actionBtn halfcard-actionBtn--disabled"
                              disabled
                            >
                              Out of Stock
                            </button>
                          ) : (
                            <Link
                              to={`/products/${similarProduct.id}`}
                              onClick={onClose}
                              className="halfcard-actionBtn halfcard-actionBtn--primary"
                            >
                              Select Size
                            </Link>
                          )
                        ) : (
                          <button
                            type="button"
                            className={`halfcard-actionBtn ${
                              isOutOfStock
                                ? "halfcard-actionBtn--disabled"
                                : "halfcard-actionBtn--primary"
                            }`}
                            disabled={isOutOfStock}
                            onClick={() => handleAddToCart(similarProduct)}
                          >
                            {isOutOfStock ? "Out of Stock" : "Add to Bag"}
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default ViewSimilarModal;