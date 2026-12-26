import { useMemo, useState, type MouseEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

import ViewSimilarModal from "./ViewSimilarModal";

import { useAuth } from "../../context/useAuth";
import { useWishlist } from "../../context/useWishlist";

import type {
  Product,
  ProductSizeOption,
  ProductViewMode,
} from "../../types/product";

import { getDiscountedPrice } from "../../utils/currencyFormatter";

interface ProductCardProps {
  product: Product;
  viewMode?: ProductViewMode;
}

const MAX_VISIBLE_SIZES = 4;

const PASTEL_BACKGROUNDS = [
  "product-bg-mint",
  "product-bg-blue",
  "product-bg-peach",
  "product-bg-pink",
] as const;

const getRatingCount = (rating: number): string => {
  const count = Math.max(120, Math.round(rating * 485));

  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}k`;
  }

  return String(count);
};

const formatRsPrice = (amount: number): string => {
  return `Rs. ${Math.round(amount).toLocaleString("en-IN")}`;
};

const getSizeLabel = (option: string | ProductSizeOption): string => {
  return typeof option === "string" ? option : option.size;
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

const ProductCard = ({ product, viewMode = "grid" }: ProductCardProps) => {
  const { currentUser } = useAuth();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const navigate = useNavigate();

  const [isViewSimilarOpen, setIsViewSimilarOpen] = useState<boolean>(false);
  const [hasImageError, setHasImageError] = useState<boolean>(false);

  const userRole = currentUser?.role;
  const canUseWishlist =
    !currentUser || userRole === "CUSTOMER" || userRole === "ADMIN";

  const productRoute = `/products/${product.id}`;
  const discountedPrice = getDiscountedPrice(product.price, product.discount);

  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const isWishlisted = isInWishlist(product.id);
  const isNewProduct =
    Boolean(product.qualityVerified) && product.rating >= 4.5;

  const sizeOptions = useMemo<string[]>(() => {
    return (product.sizeOptions ?? []).map(getSizeLabel).filter(Boolean);
  }, [product.sizeOptions]);

  const visibleSizes = sizeOptions.slice(0, MAX_VISIBLE_SIZES);
  const hiddenSizeCount = Math.max(sizeOptions.length - visibleSizes.length, 0);

  const ratingCount = useMemo<string>(() => {
    return getRatingCount(product.rating);
  }, [product.rating]);

  const pastelClass = useMemo<string>(() => {
    return getPastelClass(product.id);
  }, [product.id]);

  const handleWishlistClick = (event: MouseEvent<HTMLButtonElement>): void => {
    event.preventDefault();
    event.stopPropagation();

    if (!currentUser) {
      navigate("/login", {
        state: {
          from: productRoute,
          message: "Please log in to add products to your wishlist.",
        },
      });
      return;
    }

    if (!canUseWishlist) {
      return;
    }

    toggleWishlist(product);
  };

  const handleViewSimilarClick = (
    event: MouseEvent<HTMLButtonElement>,
  ): void => {
    event.preventDefault();
    event.stopPropagation();
    setIsViewSimilarOpen(true);
  };

  const closeViewSimilarModal = (): void => {
    setIsViewSimilarOpen(false);
  };

  const showImage = isImageUrl(product.image) && !hasImageError;

  return (
    <>
      <article
        className={[
          "product-base",
          viewMode === "list" ? "product-base--list" : "",
          isOutOfStock ? "product-base--outOfStock" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <div className="product-mediaWrap">
          <Link
            to={productRoute}
            className="product-cardLink"
            aria-label={`View details for ${product.name}`}
          >
            <div
              className={`product-imageSliderContainer ${
                !showImage ? pastelClass : ""
              }`.trim()}
            >
              {isNewProduct ? (
                <div className="xcelerator-plpXceleratorImageTag">NEW</div>
              ) : null}

              {showImage ? (
                <img
                  src={product.image}
                  alt={product.name}
                  className="product-imgResponsive"
                  loading="lazy"
                  onError={() => setHasImageError(true)}
                />
              ) : (
                <div className="product-imagePlaceholder">
                  <strong>{product.name}</strong>
                </div>
              )}

              {isOutOfStock ? (
                <div className="product-outOfStockBadge">
                  <span>Out of Stock</span>
                </div>
              ) : null}
            </div>
          </Link>

          {product.rating > 0 ? (
            <div
              className="product-ratingsContainer"
              aria-label={`${product.rating} rating from ${ratingCount} users`}
            >
              <span>{product.rating}</span>
              <span className="product-starIcon" aria-hidden="true">
                <svg
                  width="11"
                  height="11"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M12 2L14.95 8.63L22 9.27L16.65 13.97L18.18 21L12 17.27L5.82 21L7.35 13.97L2 9.27L9.05 8.63L12 2Z" />
                </svg>
              </span>
              <span className="product-ratingsCount">
                <span className="product-separator" aria-hidden="true">
                  |
                </span>
                {ratingCount}
              </span>
            </div>
          ) : null}

          {viewMode === "grid" ? (
            <button
              type="button"
              className="product-similarItemCta"
              onClick={handleViewSimilarClick}
              aria-label={`View products similar to ${product.name}`}
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <rect
                  x="1.5"
                  y="2"
                  width="5"
                  height="5"
                  rx="0.8"
                  stroke="currentColor"
                  strokeWidth="1.3"
                />
                <rect
                  x="9.5"
                  y="2"
                  width="5"
                  height="5"
                  rx="0.8"
                  stroke="currentColor"
                  strokeWidth="1.3"
                />
                <rect
                  x="1.5"
                  y="9"
                  width="5"
                  height="5"
                  rx="0.8"
                  stroke="currentColor"
                  strokeWidth="1.3"
                />
                <rect
                  x="9.5"
                  y="9"
                  width="5"
                  height="5"
                  rx="0.8"
                  stroke="currentColor"
                  strokeWidth="1.3"
                />
              </svg>
              <span>View Similar</span>
            </button>
          ) : null}
        </div>

        <div className="product-infoWrap">
          <Link
            to={productRoute}
            className="product-cardLink"
            aria-label={`Open ${product.name}`}
          >
            <div className="product-productMetaInfo">
              <h3 className="product-brand" title={product.brand}>
                {product.brand}
              </h3>

              <h4 className="product-product" title={product.name}>
                {product.name}
              </h4>

              {sizeOptions.length > 0 ? (
                <p className="product-sizes">
                  Sizes:{" "}
                  <span>
                    {visibleSizes.join(", ")}
                    {hiddenSizeCount > 0 ? ` +${hiddenSizeCount}` : ""}
                  </span>
                </p>
              ) : null}

              <div className="product-price">
                <span className="product-discountedPrice">
                  {formatRsPrice(discountedPrice)}
                </span>

                {product.discount > 0 ? (
                  <>
                    <span className="product-strike">
                      {formatRsPrice(product.price)}
                    </span>
                    <span className="product-discountPercentage">
                      ({product.discount}% OFF)
                    </span>
                  </>
                ) : null}
              </div>

              {isLowStock ? (
                <p className="product-lowStock">Only Few Left!</p>
              ) : null}

              {isOutOfStock ? (
                <p className="product-outOfStockText">Currently unavailable</p>
              ) : null}
            </div>
          </Link>

          {canUseWishlist ? (
            <div className="product-actions">
              <button
                type="button"
                className={[
                  "product-actionsButton",
                  isWishlisted ? "product-actionsButton--active" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                aria-label={
                  !currentUser
                    ? `Log in to add ${product.name} to wishlist`
                    : isWishlisted
                      ? `Remove ${product.name} from wishlist`
                      : `Add ${product.name} to wishlist`
                }
                aria-pressed={currentUser ? isWishlisted : false}
                onClick={handleWishlistClick}
              >
                <span
                  className={
                    isWishlisted ? "product-wishlistIcon--active" : undefined
                  }
                  aria-hidden="true"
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
                </span>
                <span>{isWishlisted ? "WISHLISTED" : "WISHLIST"}</span>
              </button>

              {sizeOptions.length > 0 && viewMode === "grid" ? (
                <div className="product-sizeDisplayDiv">
                  <span>Sizes:</span>
                  <span className="product-sizeButtonsContaier">
                    {visibleSizes.map((size) => (
                      <Link
                        key={size}
                        to={productRoute}
                        className="product-sizeChip"
                      >
                        {size}
                      </Link>
                    ))}
                    {hiddenSizeCount > 0 ? (
                      <Link to={productRoute} className="product-sizeChip">
                        +{hiddenSizeCount}
                      </Link>
                    ) : null}
                  </span>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </article>

      {isViewSimilarOpen ? (
        <ViewSimilarModal product={product} onClose={closeViewSimilarModal} />
      ) : null}
    </>
  );
};

export default ProductCard;