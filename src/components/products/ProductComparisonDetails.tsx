import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import Loader from "../common/Loader";
import { productService } from "../../services/productService";
import type { Product } from "../../types/product";
import {
  formatCurrency,
  getDiscountedPrice
} from "../../utils/currencyFormatter";

import "./pdpSectionsFlat.css";

/* ==========================================================================
   Inline SVG Icons
   ========================================================================== */

const ColumnsIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="3" width="7" height="18" rx="1" />
    <rect x="14" y="3" width="7" height="18" rx="1" />
  </svg>
);

const ArrowRightIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

const StarFillIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);

/* ==========================================================================
   Types & Constants
   ========================================================================== */

interface ProductComparisonDetailsProps {
  product: Product;
}

const MAX_INLINE_COMPARE_PRODUCTS = 4;

/* ==========================================================================
   Product Comparison Details
   ========================================================================== */

const ProductComparisonDetails = ({
  product
}: ProductComparisonDetailsProps) => {
  const [categoryProducts, setCategoryProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadCategoryProducts = async (): Promise<void> => {
      try {
        setIsLoading(true);
        const products = await productService.getProductsByCategory(
          product.category
        );
        setCategoryProducts(products);
      } finally {
        setIsLoading(false);
      }
    };

    void loadCategoryProducts();
  }, [product.category]);

  const comparisonProducts = useMemo(() => {
    const similarProducts = categoryProducts
      .filter((item) => item.id !== product.id)
      .sort((firstProduct, secondProduct) => {
        const firstSameBrandScore =
          firstProduct.brand === product.brand ? 1 : 0;
        const secondSameBrandScore =
          secondProduct.brand === product.brand ? 1 : 0;

        if (secondSameBrandScore !== firstSameBrandScore) {
          return secondSameBrandScore - firstSameBrandScore;
        }

        return secondProduct.rating - firstProduct.rating;
      })
      .slice(0, MAX_INLINE_COMPARE_PRODUCTS - 1);

    return [product, ...similarProducts];
  }, [categoryProducts, product]);

  const allSpecificationKeys = useMemo(() => {
    return Array.from(
      new Set(
        comparisonProducts.flatMap((item) =>
          Object.keys(item.specifications ?? {})
        )
      )
    );
  }, [comparisonProducts]);

  if (isLoading) {
    return (
      <section className="mcmp-section">
        <div className="mcmp-card">
          <Loader message="Loading product comparison..." />
        </div>
      </section>
    );
  }

  if (comparisonProducts.length < 2) {
    return (
      <section className="mcmp-section">
        <div className="mcmp-card">
          <div className="mcmp-empty">
            <span className="mcmp-empty-icon">
              <ColumnsIcon />
            </span>

            <div>
              <h3>No similar products found for comparison</h3>
              <p>
                This product does not currently have enough products in the same
                category to generate a side-by-side comparison.
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      className="mcmp-section"
      aria-labelledby={`product-compare-title-${product.id}`}
    >
      <div className="mcmp-card">
        <div className="mcmp-header">
          <div>
            <h3
              id={`product-compare-title-${product.id}`}
              className="mcmp-title"
            >
              Compare Similar Products
            </h3>
            <p className="mcmp-subtitle">
              Automatically comparing this product with similar products from{" "}
              <strong>{product.category}</strong>.
            </p>
          </div>

          <Link
            to={`/categories/${encodeURIComponent(product.category)}`}
            className="mcmp-btn-outline"
          >
            <span>View More {product.category}</span>
            <ArrowRightIcon />
          </Link>
        </div>

        <div className="mcmp-table-wrap">
          <table className="mcmp-table">
            <thead>
              <tr>
                <th className="mcmp-label-cell" scope="col">
                  Feature
                </th>

                {comparisonProducts.map((item) => (
                  <th key={item.id} scope="col">
                    <div className="mcmp-product-head">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="mcmp-product-thumb"
                        onError={(e) => {
                          e.currentTarget.src = "/placeholder-image.png";
                        }}
                      />

                      <h4 className="mcmp-product-name">{item.name}</h4>
                      <p className="mcmp-product-brand">{item.brand}</p>

                      {item.id === product.id ? (
                        <span className="mcmp-badge mcmp-badge-current">
                          Current Product
                        </span>
                      ) : (
                        <Link
                          to={`/products/${item.id}`}
                          className="mcmp-btn-outline mcmp-btn-sm"
                        >
                          View Product
                        </Link>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              <tr>
                <th className="mcmp-label-cell" scope="row">
                  Price
                </th>

                {comparisonProducts.map((item) => {
                  const discountedPrice = getDiscountedPrice(
                    item.price,
                    item.discount
                  );

                  return (
                    <td key={`${item.id}-price`}>
                      <strong className="mcmp-price-now">
                        {formatCurrency(discountedPrice)}
                      </strong>

                      {item.discount > 0 ? (
                        <div className="mcmp-price-meta">
                          <span className="mcmp-price-mrp">
                            {formatCurrency(item.price)}
                          </span>
                          <span className="mcmp-price-off">
                            {item.discount}% OFF
                          </span>
                        </div>
                      ) : null}
                    </td>
                  );
                })}
              </tr>

              <tr>
                <th className="mcmp-label-cell" scope="row">
                  Rating
                </th>

                {comparisonProducts.map((item) => (
                  <td key={`${item.id}-rating`}>
                    <span className="mcmp-rating-pill">
                      {item.rating}
                      <StarFillIcon />
                    </span>
                  </td>
                ))}
              </tr>

              <tr>
                <th className="mcmp-label-cell" scope="row">
                  Brand
                </th>

                {comparisonProducts.map((item) => (
                  <td key={`${item.id}-brand`}>{item.brand}</td>
                ))}
              </tr>

              <tr>
                <th className="mcmp-label-cell" scope="row">
                  Category
                </th>

                {comparisonProducts.map((item) => (
                  <td key={`${item.id}-category`}>{item.category}</td>
                ))}
              </tr>

              <tr>
                <th className="mcmp-label-cell" scope="row">
                  Stock
                </th>

                {comparisonProducts.map((item) => (
                  <td key={`${item.id}-stock`}>
                    <span
                      className={`mcmp-badge ${
                        item.stock <= 0
                          ? "mcmp-badge-outstock"
                          : "mcmp-badge-instock"
                      }`}
                    >
                      {item.stock <= 0
                        ? "Out of Stock"
                        : `${item.stock} available`}
                    </span>
                  </td>
                ))}
              </tr>

              <tr>
                <th className="mcmp-label-cell" scope="row">
                  Seller
                </th>

                {comparisonProducts.map((item) => (
                  <td key={`${item.id}-seller`}>{item.sellerName ?? "-"}</td>
                ))}
              </tr>

              <tr>
                <th className="mcmp-label-cell" scope="row">
                  Size Options
                </th>

                {comparisonProducts.map((item) => (
                  <td key={`${item.id}-sizes`}>
                    {item.sizeOptions?.length
                      ? item.sizeOptions.join(", ")
                      : "-"}
                  </td>
                ))}
              </tr>

              {allSpecificationKeys.map((specificationKey) => (
                <tr key={specificationKey}>
                  <th className="mcmp-label-cell" scope="row">
                    {specificationKey}
                  </th>

                  {comparisonProducts.map((item) => (
                    <td key={`${item.id}-${specificationKey}`}>
                      {item.specifications?.[specificationKey] ?? "-"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};

export default ProductComparisonDetails;