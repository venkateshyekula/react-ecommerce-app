import { useEffect, useId, useState } from "react";
import { Link } from "react-router-dom";

import ProductCard from "./ProductCard";
import Loader from "../common/Loader";
import { useAuth } from "../../context/useAuth";
import { useCart } from "../../context/useCart";
import { personalizationService } from "../../services/personalizationService";
import type { Product } from "../../types/product";

import "./productShelvesFlat.css";

interface PersonalizedRecommendationsSectionProps {
  title?: string;
  subtitle?: string;
  limit?: number;
  showViewAllLink?: boolean;
}

const PersonalizedRecommendationsSection = ({
  title = "Recommended for You",
  subtitle = "Personalized picks based on your shopping activity.",
  limit = 8,
  showViewAllLink = true
}: PersonalizedRecommendationsSectionProps) => {
  const titleId = useId();
  const { currentUser } = useAuth();
  const { cartItems } = useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;

    const loadRecommendations = async (): Promise<void> => {
      try {
        setIsLoading(true);

        if (currentUser) {
          const result =
            await personalizationService.getRecommendedProductsForUser(
              currentUser.id,
              cartItems,
              limit
            );

          if (isMounted) {
            setProducts(result.products);
          }
          return;
        }

        const allProducts =
          await personalizationService.getRecommendationsFromProducts([], limit);

        if (isMounted) {
          setProducts(allProducts);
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

    void loadRecommendations();

    return () => {
      isMounted = false;
    };
  }, [currentUser, cartItems, limit]);

  if (isLoading) {
    return (
      <section className="mshf-section" aria-busy="true">
        <div className="mshf-loader-wrap">
          <Loader message="Loading recommendations..." />
        </div>
      </section>
    );
  }

  if (products.length === 0) {
    return null;
  }

  return (
    <section className="mshf-section" aria-labelledby={titleId}>
      <div className="mshf-header">
        <div className="mshf-heading-group">
          <h3 id={titleId} className="mshf-title">
            {title}
          </h3>
          {subtitle ? <p className="mshf-subtitle">{subtitle}</p> : null}
        </div>

        {showViewAllLink ? (
          <Link to="/recommended" className="mshf-view-all">
            View All
          </Link>
        ) : null}
      </div>

      <div className="mshf-grid">
        {products.map((product) => (
          <div className="mshf-grid-item" key={product.id}>
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </section>
  );
};

export default PersonalizedRecommendationsSection;