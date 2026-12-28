import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import EmptyState from "../components/common/EmptyState";
import Loader from "../components/common/Loader";
import ProductCard from "../components/products/ProductCard";
import { useAuth } from "../context/useAuth";
import { useCart } from "../context/useCart";
import { personalizationService } from "../services/personalizationService";
import type {
  CustomerPreferenceProfile,
  ProductRecommendationScore,
} from "../types/personalization";
import type { Product } from "../types/product";
import "../styles/accountBenefits.css";
import "../styles/products.css";

const RecommendedForYouPage = () => {
  const { currentUser } = useAuth();
  const { cartItems } = useCart();
  const navigate = useNavigate();

  const [products, setProducts] = useState<Product[]>([]);
  const [scoredProducts, setScoredProducts] = useState<
    ProductRecommendationScore[]
  >([]);
  const [profile, setProfile] = useState<CustomerPreferenceProfile | null>(
    null
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>("");

  useEffect(() => {
    const loadRecommendations = async (): Promise<void> => {
      if (!currentUser) {
        navigate("/login", { replace: true });
        return;
      }

      try {
        setIsLoading(true);
        setErrorMessage("");

        const result =
          await personalizationService.getRecommendedProductsForUser(
            currentUser.id,
            cartItems,
            24
          );

        setProducts(result.products);
        setScoredProducts(result.scoredProducts);
        setProfile(result.profile);
      } catch {
        setErrorMessage(
          "Unable to load recommendations. Please make sure JSON Server is running."
        );
      } finally {
        setIsLoading(false);
      }
    };

    void loadRecommendations();
  }, [currentUser, cartItems, navigate]);

  const reasonMap = useMemo(() => {
    return scoredProducts.reduce<Record<string, string[]>>((map, item) => {
      return {
        ...map,
        [item.product.id]: item.reasons,
      };
    }, {});
  }, [scoredProducts]);

  if (isLoading) {
    return (
      <main className="myn-page">
        <div className="myn-container">
          <Loader message="Loading recommendations..." />
        </div>
      </main>
    );
  }

  if (!currentUser) {
    return null;
  }

  return (
    <main className="myn-page">
      <div className="myn-container">
        <header className="myn-page-header">
          <div>
            <h1 className="myn-page-title">Recommended for You</h1>
            <p className="myn-page-subtitle">
              Personalized products based on your activity, categories and brand
              preferences.
            </p>
          </div>

          <Link to="/products" className="myn-btn-outline">
            Browse All Products
          </Link>
        </header>

        {errorMessage ? (
          <div className="myn-alert-error" role="alert">
            {errorMessage}
          </div>
        ) : null}

        {profile ? (
          <section className="myn-pref-grid" aria-label="Shopping preferences">
            <div className="myn-pref-tile">
              <p className="myn-pref-label">Top Categories</p>
              <p className="myn-pref-value">
                {profile.preferredCategories.length > 0
                  ? profile.preferredCategories.join(", ")
                  : "Not enough data"}
              </p>
            </div>

            <div className="myn-pref-tile">
              <p className="myn-pref-label">Top Brands</p>
              <p className="myn-pref-value">
                {profile.preferredBrands.length > 0
                  ? profile.preferredBrands.join(", ")
                  : "Not enough data"}
              </p>
            </div>

            <div className="myn-pref-tile">
              <p className="myn-pref-label">Price Range</p>
              <p className="myn-pref-value">
                ₹{profile.averagePriceRange.min} – ₹
                {profile.averagePriceRange.max}
              </p>
            </div>
          </section>
        ) : null}

        {products.length === 0 ? (
          <EmptyState
            title="No recommendations yet"
            message="Start exploring products, adding favorites, or placing orders to see personalized suggestions here."
            iconClassName="bi bi-stars"
            action={
              <Link to="/products" className="myn-btn-primary">
                Browse Products
              </Link>
            }
          />
        ) : (
          <div className="myn-rec-grid">
            {products.map((product) => (
              <div key={product.id}>
                <ProductCard product={product} />

                {reasonMap[product.id]?.length ? (
                  <div className="myn-rec-reason">
                    <p className="myn-rec-reason-title">Why recommended?</p>
                    <ul className="myn-rec-reason-list">
                      {reasonMap[product.id].slice(0, 2).map((reason) => (
                        <li key={reason}>{reason}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default RecommendedForYouPage;