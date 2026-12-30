import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import EmptyState from "../components/common/EmptyState";
import { useWishlist } from "../context/useWishlist";
import { useCart } from "../context/useCart";
import { useCustomToast } from "../context/useCustomToast";
import { productService } from "../services/productService";
import type { Product } from "../types/product";
import "./WishlistPage.css";

/* ==========================================================================
   Inline SVG Icons
   ========================================================================== */

const ImagePlaceholderIcon = () => (
  <svg
    width="26"
    height="26"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <circle cx="8.5" cy="9.5" r="1.5" />
    <path d="M21 15l-5-5L5 20" />
  </svg>
);

const CloseIcon = ({ size = 12 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const TrashIcon = () => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6" />
    <path d="M14 11v6" />
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </svg>
);

/* ==========================================================================
   Helpers
   ========================================================================== */

const formatPrice = (amount: number): string => {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
};

const getOriginalPrice = (price: number, discount: number): number | null => {
  if (!discount || discount <= 0 || discount >= 100) {
    return null;
  }
  return Math.round(price / (1 - discount / 100));
};

interface WishlistProductImageProps {
  product: Product;
  className: string;
  placeholderClassName: string;
}

const WishlistProductImage = ({
  product,
  className,
  placeholderClassName,
}: WishlistProductImageProps) => {
  const [hasImageError, setHasImageError] = useState(false);
  const imageUrl =
    product.media?.find((media) => media.type === "IMAGE")?.url ??
    product.image;

  if (!imageUrl || hasImageError) {
    return (
      <div
        className={placeholderClassName}
        role="img"
        aria-label={`Image unavailable for ${product.name}`}
      >
        <ImagePlaceholderIcon />
        <span>Image unavailable</span>
      </div>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={product.name}
      className={className}
      loading="lazy"
      onError={() => setHasImageError(true)}
    />
  );
};

/* ==========================================================================
   Component
   ========================================================================== */

const WishlistPage = () => {
  const { wishlistItems, wishlistCount, removeFromWishlist, clearWishlist } =
    useWishlist();
  const { addToCart } = useCart();
  const { showToast } = useCustomToast();

  const [similarTarget, setSimilarTarget] = useState<Product | null>(null);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [isLoadingSimilar, setIsLoadingSimilar] = useState(false);
  const drawerCloseRef = useRef<HTMLButtonElement | null>(null);

  const handleMoveToBag = useCallback(
    (product: Product) => {
      if (product.stock <= 0) {
        return;
      }
      addToCart(product);
      removeFromWishlist(product.id);
      showToast(
        "Moved to Bag",
        `${product.name} has been moved to your bag.`,
        "success",
      );
    },
    [addToCart, removeFromWishlist, showToast],
  );

  const handleRemove = useCallback(
    (product: Product) => {
      removeFromWishlist(product.id);
      showToast("Removed from Wishlist", `${product.name} removed.`, "info");
    },
    [removeFromWishlist, showToast],
  );

  const handleOpenSimilar = useCallback(
    async (product: Product) => {
      setSimilarTarget(product);
      if (allProducts.length > 0) {
        return;
      }
      setIsLoadingSimilar(true);
      try {
        const fetched = await productService.getProducts();
        setAllProducts(fetched);
      } catch {
        showToast(
          "Unable to load similar products",
          "Please try again shortly.",
          "danger",
        );
      } finally {
        setIsLoadingSimilar(false);
      }
    },
    [allProducts.length, showToast],
  );

  const handleCloseSimilar = useCallback(() => {
    setSimilarTarget(null);
  }, []);

  useEffect(() => {
    if (!similarTarget) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    drawerCloseRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleCloseSimilar();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [similarTarget, handleCloseSimilar]);

  const similarProducts = useMemo(() => {
    if (!similarTarget || allProducts.length === 0) {
      return [];
    }
    const targetCategory = similarTarget.category?.toLowerCase();
    const targetSub = similarTarget.subcategory?.toLowerCase();

    return allProducts
      .filter((item) => item.id !== similarTarget.id && item.stock > 0)
      .sort((a, b) => {
        const aSubMatch =
          targetSub && a.subcategory?.toLowerCase() === targetSub ? 2 : 0;
        const bSubMatch =
          targetSub && b.subcategory?.toLowerCase() === targetSub ? 2 : 0;
        const aCatMatch = a.category?.toLowerCase() === targetCategory ? 1 : 0;
        const bCatMatch = b.category?.toLowerCase() === targetCategory ? 1 : 0;
        return bSubMatch + bCatMatch - (aSubMatch + aCatMatch);
      })
      .filter(
        (item) =>
          item.category?.toLowerCase() === targetCategory ||
          (targetSub && item.subcategory?.toLowerCase() === targetSub),
      )
      .slice(0, 8);
  }, [similarTarget, allProducts]);

  return (
    <main className="mwl-page">
      <div className="mwl-container">
        {wishlistItems.length === 0 ? (
          <div className="mwl-empty-wrap">
            <EmptyState
              title="Your Wishlist is Empty"
              message="You haven't saved any products yet. Explore our marketplace to compile your favorite items!"
              action={
                <Link to="/products" className="mwl-btn mwl-btn--primary">
                  Continue Shopping
                </Link>
              }
            />
          </div>
        ) : (
          <>
            <header className="mwl-heading-row">
              <div className="mwl-heading-group">
                <h1 className="mwl-heading">My Wishlist</h1>
                <span className="mwl-count">
                  {wishlistCount} {wishlistCount === 1 ? "item" : "items"}
                </span>
              </div>

              <div className="mwl-header-actions">
                <Link to="/products" className="mwl-btn mwl-btn--outline">
                  Continue Shopping
                </Link>
                <button
                  type="button"
                  className="mwl-btn mwl-btn--danger-outline"
                  onClick={clearWishlist}
                >
                  <TrashIcon />
                  Clear Wishlist
                </button>
              </div>
            </header>

            <ul className="mwl-grid" aria-label="Wishlist items">
              {wishlistItems.map((product) => {
                const isOutOfStock = product.stock <= 0;
                const mrp = getOriginalPrice(product.price, product.discount);

                return (
                  <li
                    key={product.id}
                    className={`mwl-card${isOutOfStock ? " is-oos" : ""}`}
                  >
                    <div className="mwl-image-wrap">
                      <Link
                        to={`/products/${product.id}`}
                        className="mwl-image-link"
                      >
                        <WishlistProductImage
                          product={product}
                          className={`mwl-image${isOutOfStock ? " is-oos" : ""}`}
                          placeholderClassName="mwl-image-placeholder"
                        />
                      </Link>

                      <button
                        type="button"
                        className="mwl-remove-btn"
                        aria-label={`Remove ${product.name} from wishlist`}
                        onClick={() => handleRemove(product)}
                      >
                        <CloseIcon size={12} />
                      </button>

                      {isOutOfStock ? (
                        <div className="mwl-oos-band">Out of Stock</div>
                      ) : null}
                    </div>

                    <div className="mwl-body">
                      <div className="mwl-details">
                        <Link
                          to={`/products/${product.id}`}
                          className="mwl-label"
                          title={product.name}
                        >
                          {product.name}
                        </Link>

                        <div className="mwl-pricing">
                          <span className="mwl-price">
                            {formatPrice(product.price)}
                          </span>
                          {mrp !== null ? (
                            <span className="mwl-mrp">{formatPrice(mrp)}</span>
                          ) : null}
                          {product.discount > 0 ? (
                            <span className="mwl-discount">
                              ({product.discount}% OFF)
                            </span>
                          ) : null}
                        </div>
                      </div>

                      <div className="mwl-action-wrap">
                        {isOutOfStock ? (
                          <button
                            type="button"
                            className="mwl-action-btn mwl-action-btn--similar"
                            onClick={() => void handleOpenSimilar(product)}
                          >
                            Show Similar
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="mwl-action-btn mwl-action-btn--bag"
                            onClick={() => handleMoveToBag(product)}
                          >
                            Move to Bag
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>

      {/* Show Similar Slide-Over Drawer */}
      {similarTarget ? (
        <div
          className="mwl-drawer-backdrop"
          role="presentation"
          onClick={handleCloseSimilar}
        >
          <aside
            className="mwl-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Similar Products"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mwl-drawer-header">
              <div>
                <h2 className="mwl-drawer-title">Similar Products</h2>
                <p className="mwl-drawer-subtitle">
                  Based on {similarTarget.name}
                </p>
              </div>
              <button
                ref={drawerCloseRef}
                type="button"
                className="mwl-drawer-close"
                aria-label="Close similar products drawer"
                onClick={handleCloseSimilar}
              >
                <CloseIcon size={16} />
              </button>
            </div>

            <div className="mwl-drawer-content">
              {isLoadingSimilar ? (
                <div className="mwl-drawer-status">
                  <div className="mwl-spinner" role="status" />
                  <span>Loading similar items...</span>
                </div>
              ) : similarProducts.length === 0 ? (
                <div className="mwl-drawer-status">
                  No in-stock similar products found right now.
                </div>
              ) : (
                <div className="mwl-drawer-grid">
                  {similarProducts.map((item) => {
                    const mrp = getOriginalPrice(item.price, item.discount);
                    return (
                      <div key={item.id} className="mwl-drawer-card">
                        <Link
                          to={`/products/${item.id}`}
                          className="mwl-drawer-img-link"
                          onClick={handleCloseSimilar}
                        >
                          <WishlistProductImage
                            product={item}
                            className="mwl-drawer-img"
                            placeholderClassName="mwl-drawer-image-placeholder"
                          />
                        </Link>
                        <div className="mwl-drawer-info">
                          <span className="mwl-drawer-brand">{item.brand}</span>
                          <Link
                            to={`/products/${item.id}`}
                            className="mwl-drawer-name"
                            onClick={handleCloseSimilar}
                          >
                            {item.name}
                          </Link>
                          <div className="mwl-pricing">
                            <span className="mwl-price">
                              {formatPrice(item.price)}
                            </span>
                            {mrp !== null ? (
                              <span className="mwl-mrp">{formatPrice(mrp)}</span>
                            ) : null}
                            {item.discount > 0 ? (
                              <span className="mwl-discount">
                                ({item.discount}% OFF)
                              </span>
                            ) : null}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="mwl-action-btn mwl-action-btn--bag"
                          onClick={() => {
                            addToCart(item);
                            showToast(
                              "Added to Bag",
                              `${item.name} added to your bag.`,
                              "success",
                            );
                          }}
                        >
                          Add to Bag
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </aside>
        </div>
      ) : null}
    </main>
  );
};

export default WishlistPage;