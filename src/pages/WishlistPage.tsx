import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import EmptyState from "../components/common/EmptyState";
import { useWishlist } from "../context/useWishlist";
import { useCart } from "../context/useCart";
import { useCustomToast } from "../context/useCustomToast";
import { productService } from "../services/productService";
import type { Product } from "../types/product";
import "./WishlistPage.css";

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
        <i className="bi bi-image" aria-hidden="true" />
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

const WishlistPage = () => {
  const { wishlistItems, wishlistCount, removeFromWishlist, clearWishlist } =
    useWishlist();
  const { addToCart } = useCart();
  const { showToast } = useCustomToast();

  const [similarTarget, setSimilarTarget] = useState<Product | null>(null);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [isLoadingSimilar, setIsLoadingSimilar] = useState(false);

  const handleMoveToBag = useCallback(
    (product: Product) => {
      if (product.stock <= 0) {
        return;
      }
      addToCart(product);
      removeFromWishlist(product.id);
      showToast("Moved to Bag", `${product.name} has been moved to your bag.`, "success");
    },
    [addToCart, removeFromWishlist, showToast]
  );

  const handleRemove = useCallback(
    (product: Product) => {
      removeFromWishlist(product.id);
      showToast("Removed from Wishlist", `${product.name} removed.`, "info");
    },
    [removeFromWishlist, showToast]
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
        showToast("Unable to load similar products", "Please try again shortly.", "danger");
      } finally {
        setIsLoadingSimilar(false);
      }
    },
    [allProducts.length, showToast]
  );

  const handleCloseSimilar = useCallback(() => {
    setSimilarTarget(null);
  }, []);

  useEffect(() => {
    if (!similarTarget) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleCloseSimilar();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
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
        const aSubMatch = targetSub && a.subcategory?.toLowerCase() === targetSub ? 2 : 0;
        const bSubMatch = targetSub && b.subcategory?.toLowerCase() === targetSub ? 2 : 0;
        const aCatMatch = a.category?.toLowerCase() === targetCategory ? 1 : 0;
        const bCatMatch = b.category?.toLowerCase() === targetCategory ? 1 : 0;
        return bSubMatch + bCatMatch - (aSubMatch + aCatMatch);
      })
      .filter(
        (item) =>
          item.category?.toLowerCase() === targetCategory ||
          (targetSub && item.subcategory?.toLowerCase() === targetSub)
      )
      .slice(0, 8);
  }, [similarTarget, allProducts]);

  return (
    <main className="wishlist-page">
      <div className="wishlist-container">
        {wishlistItems.length === 0 ? (
          <div className="wishlist-empty-wrap">
            <EmptyState
              title="Your Wishlist is Empty"
              message="You haven't saved any products yet. Explore our marketplace to compile your favorite items!"
              action={
                <Link to="/products" className="btn btn-primary px-4">
                  Continue Shopping
                </Link>
              }
            />
          </div>
        ) : (
          <>
            <header className="wishlist-heading-row">
              <div className="wishlist-heading-group">
                <h1 className="wishlist-heading">My Wishlist</h1>
                <span className="wishlist-count">
                  {wishlistCount} {wishlistCount === 1 ? "item" : "items"}
                </span>
              </div>

              <div className="wishlist-header-actions">
                <Link to="/products" className="btn btn-sm btn-outline-secondary">
                  Continue Shopping
                </Link>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger"
                  onClick={clearWishlist}
                >
                  <i className="bi bi-trash me-1" />
                  Clear Wishlist
                </button>
              </div>
            </header>

            <ul className="wishlist-grid" aria-label="Wishlist items">
              {wishlistItems.map((product) => {
                const isOutOfStock = product.stock <= 0;
                const mrp = getOriginalPrice(product.price, product.discount);

                return (
                  <li
                    key={product.id}
                    className={`wishlist-item-card${isOutOfStock ? " is-oos" : ""}`}
                  >
                    <div className="wishlist-item-image-wrap">
                      <Link
                        to={`/products/${product.id}`}
                        className="wishlist-item-image-link"
                      >
                        <WishlistProductImage
                          product={product}
                          className={`wishlist-item-image${isOutOfStock ? " is-oos" : ""}`}
                          placeholderClassName="wishlist-item-image-placeholder"
                        />
                      </Link>

                      <button
                        type="button"
                        className="wishlist-remove-btn"
                        aria-label={`Remove ${product.name} from wishlist`}
                        onClick={() => handleRemove(product)}
                      >
                        <i className="bi bi-x-lg" aria-hidden="true" />
                      </button>

                      {isOutOfStock && (
                        <div className="wishlist-oos-band">OUT OF STOCK</div>
                      )}
                    </div>

                    <div className="wishlist-item-body">
                      <div className="wishlist-item-details">
                        <Link
                          to={`/products/${product.id}`}
                          className="wishlist-item-label"
                          title={product.name}
                        >
                          {product.name}
                        </Link>

                        <div className="wishlist-item-pricing">
                          <span className="wishlist-price">
                            {formatPrice(product.price)}
                          </span>
                          {mrp !== null && (
                            <span className="wishlist-mrp">{formatPrice(mrp)}</span>
                          )}
                          {product.discount > 0 && (
                            <span className="wishlist-discount">
                              ({product.discount}% OFF)
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="wishlist-item-action">
                        {isOutOfStock ? (
                          <button
                            type="button"
                            className="wishlist-action-btn wishlist-action-btn-similar"
                            onClick={() => handleOpenSimilar(product)}
                          >
                            SHOW SIMILAR
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="wishlist-action-btn wishlist-action-btn-bag"
                            onClick={() => handleMoveToBag(product)}
                          >
                            MOVE TO BAG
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

      {/* SHOW SIMILAR Slide-Over Drawer */}
      {similarTarget && (
        <div
          className="wishlist-drawer-backdrop"
          role="presentation"
          onClick={handleCloseSimilar}
        >
          <aside
            className="wishlist-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Similar Products"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="wishlist-drawer-header">
              <div>
                <h2 className="wishlist-drawer-title">Similar Products</h2>
                <p className="wishlist-drawer-subtitle">
                  Based on {similarTarget.name}
                </p>
              </div>
              <button
                type="button"
                className="wishlist-drawer-close"
                aria-label="Close similar products drawer"
                onClick={handleCloseSimilar}
              >
                <i className="bi bi-x-lg" aria-hidden="true" />
              </button>
            </div>

            <div className="wishlist-drawer-content">
              {isLoadingSimilar ? (
                <div className="wishlist-drawer-status">
                  <div className="spinner-border spinner-border-sm text-primary me-2" role="status" />
                  Loading similar items...
                </div>
              ) : similarProducts.length === 0 ? (
                <div className="wishlist-drawer-status">
                  No in-stock similar products found right now.
                </div>
              ) : (
                <div className="wishlist-drawer-grid">
                  {similarProducts.map((item) => {
                    const mrp = getOriginalPrice(item.price, item.discount);
                    return (
                      <div key={item.id} className="wishlist-drawer-card">
                        <Link
                          to={`/products/${item.id}`}
                          className="wishlist-drawer-img-link"
                          onClick={handleCloseSimilar}
                        >
                          <WishlistProductImage
                            product={item}
                            className="wishlist-drawer-img"
                            placeholderClassName="wishlist-drawer-image-placeholder"
                          />
                        </Link>
                        <div className="wishlist-drawer-info">
                          <span className="wishlist-drawer-brand">{item.brand}</span>
                          <Link
                            to={`/products/${item.id}`}
                            className="wishlist-drawer-name"
                            onClick={handleCloseSimilar}
                          >
                            {item.name}
                          </Link>
                          <div className="wishlist-item-pricing">
                            <span className="wishlist-price">
                              {formatPrice(item.price)}
                            </span>
                            {mrp !== null && (
                              <span className="wishlist-mrp">{formatPrice(mrp)}</span>
                            )}
                            {item.discount > 0 && (
                              <span className="wishlist-discount">
                                ({item.discount}% OFF)
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="wishlist-action-btn wishlist-action-btn-bag"
                          onClick={() => {
                            addToCart(item);
                            showToast(
                              "Added to Bag",
                              `${item.name} added to your bag.`,
                              "success"
                            );
                          }}
                        >
                          ADD TO BAG
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </main>
  );
};

export default WishlistPage;
