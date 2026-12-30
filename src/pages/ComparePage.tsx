import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import EmptyState from "../components/common/EmptyState";
import { useComparison } from "../context/useComparison";
import { formatCurrency, getDiscountedPrice } from "../utils/currencyFormatter";
import "./ComparePage.css";

const ComparePage = () => {
  const { compareItems, removeFromCompare, clearCompare } = useComparison();
  const [showDifferencesOnly, setShowDifferencesOnly] = useState(false);

  const allSpecificationKeys = useMemo(() => {
    return Array.from(
      new Set(
        compareItems.flatMap((product) =>
          product.specifications ? Object.keys(product.specifications) : [],
        ),
      ),
    );
  }, [compareItems]);

  const hasDifference = (values: (string | number | undefined)[]) => {
    const normalized = values.map((v) =>
      v === undefined || v === null || v === "" ? "-" : String(v).trim().toLowerCase(),
    );
    return new Set(normalized).size > 1;
  };

  const visibleSpecKeys = useMemo(() => {
    if (!showDifferencesOnly) {
      return allSpecificationKeys;
    }

    return allSpecificationKeys.filter((key) =>
      hasDifference(compareItems.map((product) => product.specifications?.[key])),
    );
  }, [allSpecificationKeys, compareItems, showDifferencesOnly]);

  if (compareItems.length < 2) {
    return (
      <main className="myn-cmp-page">
        <div className="myn-cmp-empty-wrap">
          <EmptyState
            iconClassName="bi bi-layout-split"
            title="Compare Products"
            message="Select at least two items to unlock side-by-side comparison details."
            action={
              <Link to="/products" className="myn-cmp-btn myn-cmp-btn-primary">
                Browse Products
              </Link>
            }
          />
        </div>
      </main>
    );
  }

  const priceDiffers = hasDifference(
    compareItems.map((p) => getDiscountedPrice(p.price, p.discount)),
  );
  const ratingDiffers = hasDifference(compareItems.map((p) => p.rating));
  const categoryDiffers = hasDifference(compareItems.map((p) => p.category));
  const stockDiffers = hasDifference(
    compareItems.map((p) => (p.stock <= 0 ? "Out of Stock" : p.stock)),
  );
  const sellerDiffers = hasDifference(compareItems.map((p) => p.sellerName));

  const showPriceRow = !showDifferencesOnly || priceDiffers;
  const showRatingRow = !showDifferencesOnly || ratingDiffers;
  const showCategoryRow = !showDifferencesOnly || categoryDiffers;
  const showStockRow = !showDifferencesOnly || stockDiffers;
  const showSellerRow = !showDifferencesOnly || sellerDiffers;

  return (
    <main className="myn-cmp-page">
      <section className="myn-cmp-header">
        <div className="myn-cmp-header-inner">
          <div className="myn-cmp-title-wrap">
            <h1 className="myn-cmp-title">Product Comparison</h1>
            <p className="myn-cmp-subtitle">
              Compare selected products side by side across price, ratings, and specs.
            </p>
          </div>

          <div className="myn-cmp-header-actions">
            <Link to="/products" className="myn-cmp-btn myn-cmp-btn-outline">
              <i className="bi bi-plus-lg" aria-hidden="true" />
              Add Products
            </Link>

            <button
              type="button"
              className="myn-cmp-btn myn-cmp-btn-danger-outline"
              onClick={clearCompare}
            >
              <i className="bi bi-trash" aria-hidden="true" />
              Clear Comparison
            </button>
          </div>
        </div>
      </section>

      <section className="myn-cmp-body">
        <div className="myn-cmp-toolbar">
          <span className="myn-cmp-count">
            Comparing {compareItems.length} / 4 Products
          </span>

          <label className="myn-cmp-diff-toggle">
            <input
              type="checkbox"
              className="myn-cmp-diff-checkbox"
              checked={showDifferencesOnly}
              onChange={(e) => setShowDifferencesOnly(e.target.checked)}
            />
            <span>Show differences only</span>
          </label>
        </div>

        <div className="myn-cmp-table-card">
          <div className="myn-cmp-table-scroll">
            <table className="myn-cmp-table">
              <thead>
                <tr>
                  <th className="myn-cmp-label-col" scope="col">
                    Feature
                  </th>

                  {compareItems.map((product) => (
                    <th key={product.id} className="myn-cmp-product-col" scope="col">
                      <div className="myn-cmp-product-head">
                        <Link
                          to={`/products/${product.id}`}
                          className="myn-cmp-img-link"
                          aria-label={`View ${product.name}`}
                        >
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={product.name}
                              className="myn-cmp-img"
                              loading="lazy"
                            />
                          ) : (
                            <span className="myn-cmp-img-fallback">
                              <i className="bi bi-image" aria-hidden="true" />
                              No Image
                            </span>
                          )}
                        </Link>

                        <div className="myn-cmp-product-meta">
                          <p className="myn-cmp-brand">{product.brand}</p>
                          <Link
                            to={`/products/${product.id}`}
                            className="myn-cmp-name"
                            title={product.name}
                          >
                            {product.name}
                          </Link>
                        </div>

                        <div className="myn-cmp-head-actions">
                          <Link
                            to={`/products/${product.id}`}
                            className="myn-cmp-btn myn-cmp-btn-primary myn-cmp-btn-sm"
                          >
                            View Product
                          </Link>

                          <button
                            type="button"
                            className="myn-cmp-btn myn-cmp-btn-outline myn-cmp-btn-sm"
                            onClick={() => removeFromCompare(product.id)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                <tr className="myn-cmp-section-row">
                  <td colSpan={compareItems.length + 1}>Overview</td>
                </tr>

                {showPriceRow && (
                  <tr className={showDifferencesOnly ? undefined : priceDiffers ? "myn-cmp-row-diff" : undefined}>
                    <td className="myn-cmp-label-col">Price</td>
                    {compareItems.map((product) => (
                      <td key={`${product.id}-price`}>
                        <div className="myn-cmp-price-wrap">
                          <span className="myn-cmp-price-current">
                            {formatCurrency(
                              getDiscountedPrice(product.price, product.discount),
                            )}
                          </span>
                          {product.discount > 0 && (
                            <>
                              <span className="myn-cmp-price-mrp">
                                {formatCurrency(product.price)}
                              </span>
                              <span className="myn-cmp-discount">
                                ({product.discount}% OFF)
                              </span>
                            </>
                          )}
                        </div>
                      </td>
                    ))}
                  </tr>
                )}

                {showRatingRow && (
                  <tr className={showDifferencesOnly ? undefined : ratingDiffers ? "myn-cmp-row-diff" : undefined}>
                    <td className="myn-cmp-label-col">Rating</td>
                    {compareItems.map((product) => (
                      <td key={`${product.id}-rating`}>
                        <span className="myn-cmp-rating-pill">
                          {product.rating}
                          <i className="bi bi-star-fill" aria-hidden="true" />
                        </span>
                      </td>
                    ))}
                  </tr>
                )}

                {showCategoryRow && (
                  <tr className={showDifferencesOnly ? undefined : categoryDiffers ? "myn-cmp-row-diff" : undefined}>
                    <td className="myn-cmp-label-col">Category</td>
                    {compareItems.map((product) => (
                      <td key={`${product.id}-category`}>
                        <span className="myn-cmp-value">{product.category}</span>
                      </td>
                    ))}
                  </tr>
                )}

                {showStockRow && (
                  <tr className={showDifferencesOnly ? undefined : stockDiffers ? "myn-cmp-row-diff" : undefined}>
                    <td className="myn-cmp-label-col">Availability</td>
                    {compareItems.map((product) => (
                      <td key={`${product.id}-stock`}>
                        <span
                          className={`myn-cmp-status-pill ${
                            product.stock <= 0
                              ? "myn-cmp-status-out"
                              : "myn-cmp-status-in"
                          }`}
                        >
                          {product.stock <= 0
                            ? "Out of Stock"
                            : `${product.stock} in stock`}
                        </span>
                      </td>
                    ))}
                  </tr>
                )}

                {showSellerRow && (
                  <tr className={showDifferencesOnly ? undefined : sellerDiffers ? "myn-cmp-row-diff" : undefined}>
                    <td className="myn-cmp-label-col">Seller</td>
                    {compareItems.map((product) => (
                      <td key={`${product.id}-seller`}>
                        <span
                          className={
                            product.sellerName
                              ? "myn-cmp-value"
                              : "myn-cmp-value-muted"
                          }
                        >
                          {product.sellerName ?? "—"}
                        </span>
                      </td>
                    ))}
                  </tr>
                )}

                {visibleSpecKeys.length > 0 && (
                  <>
                    <tr className="myn-cmp-section-row">
                      <td colSpan={compareItems.length + 1}>Specifications</td>
                    </tr>

                    {visibleSpecKeys.map((specificationKey) => {
                      const differs = hasDifference(
                        compareItems.map(
                          (product) => product.specifications?.[specificationKey],
                        ),
                      );

                      return (
                        <tr
                          key={specificationKey}
                          className={
                            !showDifferencesOnly && differs
                              ? "myn-cmp-row-diff"
                              : undefined
                          }
                        >
                          <td className="myn-cmp-label-col">{specificationKey}</td>
                          {compareItems.map((product) => {
                            const val = product.specifications?.[specificationKey];
                            return (
                              <td key={`${product.id}-${specificationKey}`}>
                                <span
                                  className={
                                    val ? "myn-cmp-value" : "myn-cmp-value-muted"
                                  }
                                >
                                  {val ?? "—"}
                                </span>
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
};

export default ComparePage;