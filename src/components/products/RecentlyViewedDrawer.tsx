import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Link } from "react-router-dom";

import {
  clearRecentlyViewedProducts,
  getRecentlyViewedProducts,
  type RecentlyViewedProduct
} from "../../utils/recentlyViewedStorage";
import {
  formatCurrency,
  getDiscountedPrice
} from "../../utils/currencyFormatter";

import "./discoveryToolsFlat.css";

/* ==========================================================================
   Inline SVG Icons
   ========================================================================== */

const ClockHistoryIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
    <path d="M3 3v5h5" />
    <path d="M12 7v5l3 2" />
  </svg>
);

const CloseIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const TrashIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6" />
    <path d="M14 11v6" />
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </svg>
);

/* ==========================================================================
   Recently Viewed Drawer
   ========================================================================== */

const RecentlyViewedDrawer = () => {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [recentProducts, setRecentProducts] = useState<RecentlyViewedProduct[]>(
    []
  );

  const loadRecentProducts = (): void => {
    setRecentProducts(getRecentlyViewedProducts());
  };

  useEffect(() => {
    loadRecentProducts();

    const handleFocus = (): void => {
      loadRecentProducts();
    };

    window.addEventListener("focus", handleFocus);
    return () => {
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleOpen = (): void => {
    loadRecentProducts();
    setIsOpen(true);
  };

  const handleClear = (): void => {
    clearRecentlyViewedProducts();
    setRecentProducts([]);
    setIsOpen(false);
  };

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>): void => {
    if (event.target === event.currentTarget) {
      setIsOpen(false);
    }
  };

  if (recentProducts.length === 0) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        className="mrvd-floating-btn"
        onClick={handleOpen}
      >
        <ClockHistoryIcon />
        <span>Recently Viewed</span>
      </button>

      {isOpen ? (
        <div
          className="mrvd-overlay"
          role="presentation"
          onClick={handleBackdropClick}
        >
          <aside
            className="mrvd-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mrvd-drawer-title"
          >
            <header className="mrvd-header">
              <div>
                <h2 id="mrvd-drawer-title" className="mrvd-title">
                  Recently Viewed
                </h2>
                <p className="mrvd-subtitle">
                  Products viewed during this session.
                </p>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                className="mrvd-close-btn"
                onClick={() => setIsOpen(false)}
                aria-label="Close recently viewed drawer"
              >
                <CloseIcon />
              </button>
            </header>

            <div className="mrvd-body">
              <div className="mrvd-toolbar">
                <span className="mrvd-count">
                  {recentProducts.length}{" "}
                  {recentProducts.length === 1 ? "item" : "items"}
                </span>

                <button
                  type="button"
                  className="mrvd-clear-btn"
                  onClick={handleClear}
                >
                  <TrashIcon />
                  <span>Clear History</span>
                </button>
              </div>

              <div className="mrvd-list">
                {recentProducts.map((product) => (
                  <article className="mrvd-item" key={product.id}>
                    {product.image ? (
                      <div className="mrvd-thumb">
                        <img
                          src={product.image}
                          alt={product.name}
                          onError={(e) => {
                            e.currentTarget.src = "/placeholder-image.png";
                          }}
                        />
                      </div>
                    ) : null}

                    <div className="mrvd-info">
                      <div className="mrvd-badges">
                        {product.discount > 0 ? (
                          <span className="mrvd-badge mrvd-badge-off">
                            {product.discount}% OFF
                          </span>
                        ) : null}
                        <span
                          className={`mrvd-badge ${
                            product.stock <= 0
                              ? "mrvd-badge-out"
                              : "mrvd-badge-in"
                          }`}
                        >
                          {product.stock <= 0 ? "OOS" : "In Stock"}
                        </span>
                      </div>

                      <h3 className="mrvd-item-name">{product.name}</h3>

                      <p className="mrvd-item-meta">
                        {product.brand}
                        {product.sellerName
                          ? ` • Sold by ${product.sellerName}`
                          : ""}
                      </p>

                      <div className="mrvd-item-price">
                        {formatCurrency(
                          getDiscountedPrice(product.price, product.discount)
                        )}
                      </div>
                    </div>

                    <Link
                      to={`/products/${product.id}`}
                      className="mrvd-link-overlay"
                      onClick={() => setIsOpen(false)}
                      aria-label={`View full details for ${product.name}`}
                    />
                  </article>
                ))}
              </div>
            </div>
          </aside>
        </div>
      ) : null}
    </>
  );
};

export default RecentlyViewedDrawer;