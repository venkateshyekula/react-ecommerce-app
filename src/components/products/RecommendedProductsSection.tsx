import { useEffect, useId, useMemo, useState } from "react";

import Loader from "../common/Loader";
import ProductCard from "./ProductCard";
import { productService } from "../../services/productService";
import type { Product } from "../../types/product";

import "./productShelvesFlat.css";

interface RecommendedProductsSectionProps {
  product: Product;
}

const RecommendedProductsSection = ({
  product
}: RecommendedProductsSectionProps) => {
  const titleId = useId();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;

    const loadProducts = async (): Promise<void> => {
      try {
        setIsLoading(true);
        const productList = await productService.getProducts();
        if (isMounted) {
          setProducts(productList);
        }
      } catch {
        if (isMounted) {
          setProducts([]);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void loadProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  const recommendedProducts = useMemo(() => {
    const sameCategoryProducts = products.filter(
      (item) => item.category === product.category && item.id !== product.id
    );

    const sameBrandProducts = products.filter(
      (item) => item.brand === product.brand && item.id !== product.id
    );

    const topRatedProducts = products
      .filter((item) => item.id !== product.id)
      .sort(
        (firstProduct, secondProduct) =>
          secondProduct.rating - firstProduct.rating
      );

    const combinedProducts = [
      ...sameCategoryProducts,
      ...sameBrandProducts,
      ...topRatedProducts
    ];

    const uniqueProducts = new Map<string, Product>();

    combinedProducts.forEach((item) => {
      if (!uniqueProducts.has(item.id)) {
        uniqueProducts.set(item.id, item);
      }
    });

    return Array.from(uniqueProducts.values()).slice(0, 4);
  }, [products, product]);

  if (isLoading) {
    return (
      <section
        className="mshf-section mshf-section-compact"
        aria-busy="true"
      >
        <div className="mshf-loader-wrap">
          <Loader message="Loading recommendations..." />
        </div>
      </section>
    );
  }

  if (recommendedProducts.length === 0) {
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
            Recommended for You
          </h3>
          <p className="mshf-subtitle">
            Products selected based on this product&apos;s category, brand, and
            rating.
          </p>
        </div>
      </div>

      <div className="mshf-grid">
        {recommendedProducts.map((recommendedProduct) => (
          <div className="mshf-grid-item" key={recommendedProduct.id}>
            <ProductCard product={recommendedProduct} />
          </div>
        ))}
      </div>
    </section>
  );
};

export default RecommendedProductsSection;