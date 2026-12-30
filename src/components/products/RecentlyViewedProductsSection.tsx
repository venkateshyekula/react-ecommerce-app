import { useEffect, useId, useState } from "react";

import ProductCard from "./ProductCard";
import {
  getRecentlyViewedProducts,
  type RecentlyViewedProduct
} from "../../utils/recentlyViewedStorage";

import "./productShelvesFlat.css";

interface RecentlyViewedProductsSectionProps {
  currentProductId?: string;
}

const RecentlyViewedProductsSection = ({
  currentProductId
}: RecentlyViewedProductsSectionProps) => {
  const titleId = useId();
  const [recentProducts, setRecentProducts] = useState<RecentlyViewedProduct[]>(
    []
  );

  useEffect(() => {
    const products = getRecentlyViewedProducts().filter(
      (product) => product.id !== currentProductId
    );

    setRecentProducts(products);
  }, [currentProductId]);

  if (recentProducts.length === 0) {
    return null;
  }

  return (
    <section
      className="mshf-section mshf-section-compact"
      aria-labelledby={titleId}
    >
      <div className="mshf-header">
        <div className="mshf-heading-group">
          <h3 id={titleId} className="mshf-title">
            Recently Viewed
          </h3>
          <p className="mshf-subtitle">
            Continue browsing products you recently checked.
          </p>
        </div>
      </div>

      <div className="mshf-grid">
        {recentProducts.slice(0, 4).map((product) => (
          <div className="mshf-grid-item" key={product.id}>
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </section>
  );
};

export default RecentlyViewedProductsSection;