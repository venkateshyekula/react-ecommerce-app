import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import Loader from "../components/common/Loader";
import ProductCard from "../components/products/ProductCard";
import ProductComparisonDetails from "../components/products/ProductComparisonDetails";
import ProductDeliveryChecker from "../components/products/ProductDeliveryChecker";
import ProductDetailsTabs, {
  type ProductDetailsTab,
} from "../components/products/ProductDetailsTabs";
import ProductHighlights from "../components/products/ProductHighlights";
import ProductImageGallery from "../components/products/ProductImageGallery";
import ProductOffersPanel from "../components/products/ProductOffersPanel";
import ProductQuestions from "../components/products/ProductQuestions";
import ProductReviews from "../components/products/ProductReviews";
import ProductSellerSummary from "../components/products/ProductSellerSummary";
import ProductSizeChart from "../components/products/ProductSizeChart";
import ProductSizeRecommendationCard from "../components/products/ProductSizeRecommendationCard";
import ProductSizeSelector from "../components/products/ProductSizeSelector";
import ProductTrustHighlights from "../components/products/ProductTrustHighlights";
import RecentlyViewedProductsSection from "../components/products/RecentlyViewedProductsSection";
import RecommendedProductsSection from "../components/products/RecommendedProductsSection";

import { useAuth } from "../context/useAuth";
import { useCart } from "../context/useCart";
import { useWishlist } from "../context/useWishlist";
import { productService } from "../services/productService";

import type { Product } from "../types/product";

import {
  formatCurrency,
  getDiscountedPrice,
} from "../utils/currencyFormatter";
import { saveRecentlyViewedProduct } from "../utils/recentlyViewedStorage";

import "./ProductDetailsPage.css";

const SIMILAR_PRODUCT_LIMIT = 4;
const PRODUCT_HIGHLIGHT_LIMIT = 6;

/* ==========================================================================
   Inline SVG Icons
   ========================================================================== */

const StarIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);

const BagIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
    <line x1="3" y1="6" x2="21" y2="6" />
    <path d="M16 10a4 4 0 0 1-8 0" />
  </svg>
);

const HeartIcon = ({ filled }: { filled: boolean }) => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill={filled ? "currentColor" : "none"}
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);

const ZapIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
  </svg>
);

const AlertTriangleIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

const ArrowLeftIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <line x1="19" y1="12" x2="5" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </svg>
);

const InfoCircleIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="16" x2="12" y2="12" />
    <line x1="12" y1="8" x2="12.01" y2="8" />
  </svg>
);

const CheckIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const ListIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <line x1="8" y1="6" x2="21" y2="6" />
    <line x1="8" y1="12" x2="21" y2="12" />
    <line x1="8" y1="18" x2="21" y2="18" />
    <line x1="3" y1="6" x2="3.01" y2="6" />
    <line x1="3" y1="12" x2="3.01" y2="12" />
    <line x1="3" y1="18" x2="3.01" y2="18" />
  </svg>
);

/* ==========================================================================
   Helpers
   ========================================================================== */

const hasText = (value: string | undefined): value is string =>
  Boolean(value?.trim());

const getProductCategoryPath = (category: string): string =>
  `/categories/${encodeURIComponent(category)}`;

const getProductRatingLabel = (rating: number): string => {
  if (!Number.isFinite(rating)) return "Not rated";
  return rating.toFixed(rating % 1 === 0 ? 0 : 1);
};

const getProductRatingCountLabel = (count: number): string =>
  new Intl.NumberFormat("en-IN").format(count);

/* ==========================================================================
   Component
   ========================================================================== */

const ProductDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { currentUser } = useAuth();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [product, setProduct] = useState<Product | null>(null);
  const [similarProducts, setSimilarProducts] = useState<Product[]>([]);
  const [activeTab, setActiveTab] = useState<ProductDetailsTab>("description");
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [sizeError, setSizeError] = useState<string>("");
  const [isSizeChartOpen, setIsSizeChartOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const userRole = currentUser?.role;
  const canUseShoppingFeatures =
    !currentUser || userRole === "CUSTOMER" || userRole === "ADMIN";
  const canUseWishlist =
    !currentUser || userRole === "CUSTOMER" || userRole === "ADMIN";

  useEffect(() => {
    let isMounted = true;

    const resetProductState = (): void => {
      setProduct(null);
      setSimilarProducts([]);
      setActiveTab("description");
      setSelectedSize("");
      setSizeError("");
      setIsSizeChartOpen(false);
      setErrorMessage("");
    };

    const loadProduct = async (): Promise<void> => {
      if (!id) {
        if (isMounted) {
          resetProductState();
          setErrorMessage("Product ID is missing.");
          setIsLoading(false);
        }
        return;
      }

      try {
        setIsLoading(true);
        resetProductState();

        const productDetails = await productService.getProductById(id);
        if (!isMounted) return;

        if (!productDetails) {
          setErrorMessage("Product not found.");
          return;
        }

        setProduct(productDetails);
        saveRecentlyViewedProduct(productDetails);

        try {
          const allProducts = await productService.getProducts();
          if (!isMounted) return;

          const relatedProducts = allProducts
            .filter(
              (item) =>
                item.category === productDetails.category &&
                item.id !== productDetails.id
            )
            .slice(0, SIMILAR_PRODUCT_LIMIT);

          setSimilarProducts(relatedProducts);
        } catch {
          if (isMounted) setSimilarProducts([]);
        }
      } catch {
        if (!isMounted) return;
        setProduct(null);
        setErrorMessage(
          "Unable to load product details. Please make sure JSON Server is running."
        );
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    void loadProduct();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const specificationHighlights = useMemo(() => {
    if (!product?.specifications) return [];
    return Object.entries(product.specifications).slice(
      0,
      PRODUCT_HIGHLIGHT_LIMIT
    );
  }, [product]);

  const productDetailsList = useMemo<string[]>(() => {
    if (!product) return [];
    return product.productDetails?.filter((d) => Boolean(d.trim())) ?? [];
  }, [product]);

  const materialAndCareList = useMemo<string[]>(() => {
    if (!product) return [];
    return product.materialAndCare?.filter((d) => Boolean(d.trim())) ?? [];
  }, [product]);

  if (isLoading) {
    return (
      <main className="mpdp-page">
        <div className="mpdp-container mpdp-loader-wrap">
          <Loader message="Loading product details..." />
        </div>
      </main>
    );
  }

  if (errorMessage || !product) {
    return (
      <main className="mpdp-page">
        <div className="mpdp-container mpdp-loader-wrap">
          <div className="mpdp-error-state">
            <span className="mpdp-error-icon" aria-hidden="true">
              <AlertTriangleIcon />
            </span>
            <h1 className="mpdp-error-title">Product Unavailable</h1>
            <p className="mpdp-error-text">
              {errorMessage || "Product data is unavailable."}
            </p>
            <Link to="/products" className="mpdp-btn mpdp-btn--primary">
              <ArrowLeftIcon />
              <span>Back to Products</span>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const discountedPrice = getDiscountedPrice(product.price, product.discount);
  const savedAmount = Math.max(0, product.price - discountedPrice);
  const isOutOfStock = product.stock <= 0;
  const isLowStock = !isOutOfStock && product.stock <= 5;
  const isWishlisted = isInWishlist(product.id);
  const hasSizeOptions = Boolean(product.sizeOptions?.length);
  const hasSpecifications =
    Object.keys(product.specifications ?? {}).length > 0;
  const totalRatings = product.ratingSummary?.totalRatings;
  const totalReviews = product.ratingSummary?.totalReviews;

  const validateSelectedSize = (): boolean => {
    if (hasSizeOptions && !selectedSize) {
      setSizeError("Please select a size before continuing.");
      return false;
    }

    if (selectedSize && !product.sizeOptions?.includes(selectedSize)) {
      setSizeError("The selected size is not available.");
      return false;
    }

    setSizeError("");
    return true;
  };

  const handleAddToCart = (): void => {
    if (isOutOfStock || !canUseShoppingFeatures) return;
    if (!validateSelectedSize()) return;
    addToCart(product, selectedSize || undefined);
  };

  const handleBuyNow = (): void => {
    if (isOutOfStock || !canUseShoppingFeatures) return;
    if (!validateSelectedSize()) return;
    addToCart(product, selectedSize || undefined);
    navigate("/cart");
  };

  const handleWishlistClick = (): void => {
    if (!canUseWishlist) return;
    toggleWishlist(product);
  };

  const handleSizeChange = (size: string): void => {
    setSelectedSize(size);
    setSizeError("");
  };

  const handleTabChange = (tab: ProductDetailsTab): void => {
    setActiveTab(tab);
  };

  return (
    <main className="mpdp-page">
      {/* Breadcrumb */}
      <div className="mpdp-breadcrumb-bar">
        <div className="mpdp-container">
          <nav aria-label="Breadcrumb">
            <ol className="mpdp-breadcrumb">
              <li>
                <Link to="/">Home</Link>
              </li>
              <li>
                <Link to="/products">Products</Link>
              </li>
              <li>
                <Link to={getProductCategoryPath(product.category)}>
                  {product.category}
                </Link>
              </li>
              {hasText(product.subcategory) ? (
                <li className="mpdp-breadcrumb-sub">
                  {product.subcategory.trim()}
                </li>
              ) : null}
              <li className="is-current" aria-current="page">
                {product.name}
              </li>
            </ol>
          </nav>
        </div>
      </div>

      {/* Main Product Grid */}
      <section className="mpdp-container mpdp-main-section">
        <div className="mpdp-layout">
          {/* Left Sticky Gallery */}
          <div className="mpdp-gallery-col">
            <div className="mpdp-gallery-sticky">
              <ProductImageGallery product={product} />
            </div>
          </div>

          {/* Right Product Info */}
          <article className="mpdp-info-col">
            <header className="mpdp-identity">
              <h1 className="mpdp-brand">{product.brand}</h1>
              <p className="mpdp-name">{product.name}</p>

              <div className="mpdp-rating-strip">
                <span
                  className="mpdp-rating-box"
                  aria-label={`${getProductRatingLabel(
                    product.rating
                  )} out of 5 stars`}
                >
                  <span className="mpdp-rating-num">
                    {getProductRatingLabel(product.rating)}
                  </span>
                  <span className="mpdp-rating-star">
                    <StarIcon />
                  </span>
                </span>

                {typeof totalRatings === "number" && totalRatings >= 0 ? (
                  <>
                    <span className="mpdp-rating-sep" aria-hidden="true">
                      |
                    </span>
                    <span className="mpdp-rating-text">
                      {getProductRatingCountLabel(totalRatings)} Ratings
                    </span>
                  </>
                ) : null}

                {typeof totalReviews === "number" && totalReviews >= 0 ? (
                  <>
                    <span className="mpdp-rating-sep" aria-hidden="true">
                      |
                    </span>
                    <button
                      type="button"
                      className="mpdp-review-jump"
                      onClick={() => handleTabChange("reviews")}
                    >
                      {getProductRatingCountLabel(totalReviews)} Reviews
                    </button>
                  </>
                ) : null}
              </div>
            </header>

            <hr className="mpdp-divider" />

            {/* Price */}
            <div className="mpdp-price-block">
              <div className="mpdp-price-row">
                <span className="mpdp-price-final">
                  {formatCurrency(discountedPrice)}
                </span>

                {product.discount > 0 ? (
                  <>
                    <span className="mpdp-price-mrp-label">MRP</span>
                    <span className="mpdp-price-mrp">
                      {formatCurrency(product.price)}
                    </span>
                    <span className="mpdp-price-off">
                      ({product.discount}% OFF)
                    </span>
                  </>
                ) : null}
              </div>

              {product.isTaxInclusive ? (
                <p className="mpdp-tax-note">inclusive of all taxes</p>
              ) : null}

              {savedAmount > 0 ? (
                <p className="mpdp-savings">
                  You save {formatCurrency(savedAmount)} on this order
                </p>
              ) : null}

              {isOutOfStock ? (
                <span className="mpdp-stock-pill is-out">Out of Stock</span>
              ) : isLowStock ? (
                <span className="mpdp-stock-pill is-low">
                  Only {product.stock} left in stock
                </span>
              ) : null}
            </div>

            {/* Size Selection & Recommendation */}
            <div className="mpdp-size-block">
              <ProductSizeSelector
                product={product}
                selectedSize={selectedSize}
                errorMessage={sizeError}
                onSizeChange={handleSizeChange}
                onOpenSizeChart={() => setIsSizeChartOpen(true)}
              />

              <ProductSizeRecommendationCard
                product={product}
                selectedSize={selectedSize}
                onSelectSize={handleSizeChange}
              />
            </div>

            {/* Primary Myntra CTA Row */}
            {canUseShoppingFeatures ? (
              <div className="mpdp-actions">
                <div className="mpdp-actions-primary">
                  <button
                    type="button"
                    className="mpdp-btn mpdp-btn--primary mpdp-btn--lg"
                    disabled={isOutOfStock}
                    onClick={handleAddToCart}
                  >
                    <BagIcon />
                    <span>{isOutOfStock ? "Out of Stock" : "Add to Bag"}</span>
                  </button>

                  {canUseWishlist ? (
                    <button
                      type="button"
                      className={`mpdp-btn mpdp-btn--wishlist mpdp-btn--lg${
                        isWishlisted ? " is-active" : ""
                      }`}
                      onClick={handleWishlistClick}
                      aria-pressed={isWishlisted}
                    >
                      <HeartIcon filled={isWishlisted} />
                      <span>{isWishlisted ? "Wishlisted" : "Wishlist"}</span>
                    </button>
                  ) : null}
                </div>

                <button
                  type="button"
                  className="mpdp-btn mpdp-btn--buy-now"
                  disabled={isOutOfStock}
                  onClick={handleBuyNow}
                >
                  <ZapIcon />
                  <span>Buy Now</span>
                </button>
              </div>
            ) : (
              <div className="mpdp-role-notice" role="status">
                <InfoCircleIcon />
                <span>
                  Shopping actions are available only for customer and
                  administrator accounts.
                </span>
              </div>
            )}

            <hr className="mpdp-divider" />

            {/* Delivery Checker & Offers */}
            <div className="mpdp-section-stack">
              <ProductDeliveryChecker product={product} />
              <ProductOffersPanel product={product} />
            </div>

            <hr className="mpdp-divider" />

            {/* Description & Meta */}
            <div className="mpdp-desc-block">
              <h2 className="mpdp-subheading">Product Details</h2>
              <p className="mpdp-short-desc">{product.description}</p>

              <div className="mpdp-meta-tags">
                <span className="mpdp-meta-tag">{product.category}</span>
                {hasText(product.subcategory) ? (
                  <span className="mpdp-meta-tag">
                    {product.subcategory.trim()}
                  </span>
                ) : null}
                {hasText(product.sellerName) ? (
                  <span className="mpdp-meta-tag">
                    Sold by <strong>{product.sellerName}</strong>
                  </span>
                ) : null}
              </div>
            </div>

            {specificationHighlights.length > 0 ? (
              <>
                <hr className="mpdp-divider" />
                <section
                  className="mpdp-spec-highlights"
                  aria-labelledby={`mpdp-spec-hl-${product.id}`}
                >
                  <h2
                    id={`mpdp-spec-hl-${product.id}`}
                    className="mpdp-subheading"
                  >
                    Specifications
                  </h2>

                  <dl className="mpdp-spec-grid">
                    {specificationHighlights.map(([key, value]) => (
                      <div className="mpdp-spec-item" key={key}>
                        <dt>{key}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              </>
            ) : null}

            <hr className="mpdp-divider" />

            {/* Highlights, Seller & Trust */}
            <div className="mpdp-section-stack">
              <ProductHighlights product={product} />
              <ProductSellerSummary product={product} />
              <ProductTrustHighlights product={product} />
            </div>
          </article>
        </div>
      </section>

      {/* Full Width Tabs (Description / Specifications / Reviews / Q&A) */}
      <section className="mpdp-container mpdp-tabs-section">
        <div className="mpdp-tabs-card">
          <ProductDetailsTabs
            activeTab={activeTab}
            onTabChange={handleTabChange}
          />

          <div className="mpdp-tab-content">
            {activeTab === "description" ? (
              <section
                id="product-description-panel"
                role="tabpanel"
                aria-labelledby="product-description-tab"
                tabIndex={0}
                className="mpdp-tab-panel"
              >
                <div className="mpdp-tab-head">
                  <h2>Product Details</h2>
                  <p>Description and additional product information.</p>
                </div>

                <p className="mpdp-long-desc">{product.description}</p>

                {productDetailsList.length > 0 ? (
                  <div className="mpdp-bullet-section">
                    <h3>Additional Details</h3>
                    <ul className="mpdp-check-list">
                      {productDetailsList.map((detail, index) => (
                        <li key={`${detail}-${index}`}>
                          <span className="mpdp-check-icon">
                            <CheckIcon />
                          </span>
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {materialAndCareList.length > 0 ? (
                  <div className="mpdp-bullet-section">
                    <h3>Material and Care</h3>
                    <ul className="mpdp-plain-list">
                      {materialAndCareList.map((instruction, index) => (
                        <li key={`${instruction}-${index}`}>{instruction}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                <dl className="mpdp-origin-grid">
                  {hasText(product.productCode) ? (
                    <div className="mpdp-origin-card">
                      <dt>Product Code</dt>
                      <dd>{product.productCode.trim()}</dd>
                    </div>
                  ) : null}
                  {hasText(product.countryOfOrigin) ? (
                    <div className="mpdp-origin-card">
                      <dt>Country of Origin</dt>
                      <dd>{product.countryOfOrigin.trim()}</dd>
                    </div>
                  ) : null}
                  {hasText(product.warranty) ? (
                    <div className="mpdp-origin-card">
                      <dt>Warranty</dt>
                      <dd>{product.warranty.trim()}</dd>
                    </div>
                  ) : null}
                  {hasText(product.hsnCode) ? (
                    <div className="mpdp-origin-card">
                      <dt>HSN Code</dt>
                      <dd>{product.hsnCode.trim()}</dd>
                    </div>
                  ) : null}
                </dl>
              </section>
            ) : null}

            {activeTab === "specifications" ? (
              <section
                id="product-specifications-panel"
                role="tabpanel"
                aria-labelledby="product-specifications-tab"
                tabIndex={0}
                className="mpdp-tab-panel"
              >
                <div className="mpdp-tab-head">
                  <h2>Specifications</h2>
                  <p>
                    Technical and product attributes provided for this item.
                  </p>
                </div>

                {hasSpecifications ? (
                  <dl className="mpdp-full-spec-list">
                    {Object.entries(product.specifications).map(
                      ([key, value]) => (
                        <div className="mpdp-full-spec-row" key={key}>
                          <dt>{key}</dt>
                          <dd>{value}</dd>
                        </div>
                      )
                    )}
                  </dl>
                ) : (
                  <div className="mpdp-empty-panel">
                    <ListIcon />
                    <p>Product specifications are not available.</p>
                  </div>
                )}
              </section>
            ) : null}

            {activeTab === "reviews" ? (
              <section
                id="product-reviews-panel"
                role="tabpanel"
                aria-labelledby="product-reviews-tab"
                tabIndex={0}
                className="mpdp-tab-panel"
              >
                <ProductReviews product={product} />
              </section>
            ) : null}

            {activeTab === "questions" ? (
              <section
                id="product-questions-panel"
                role="tabpanel"
                aria-labelledby="product-questions-tab"
                tabIndex={0}
                className="mpdp-tab-panel"
              >
                <ProductQuestions product={product} />
              </section>
            ) : null}
          </div>
        </div>
      </section>

      {/* Comparison, Similar, Recommended & Recently Viewed */}
      <section className="mpdp-container mpdp-bottom-sections">
        <ProductComparisonDetails product={product} />

        {similarProducts.length > 0 ? (
          <section
            className="mpdp-similar"
            aria-labelledby="similar-products-title"
          >
            <div className="mpdp-similar-head">
              <div>
                <h2 id="similar-products-title" className="mpdp-subheading">
                  Similar Products
                </h2>
                <p className="mpdp-similar-sub">
                  More products from {product.category}.
                </p>
              </div>

              <Link
                to={getProductCategoryPath(product.category)}
                className="mpdp-btn mpdp-btn--outline-accent"
              >
                View All
              </Link>
            </div>

            <div className="mpdp-similar-grid">
              {similarProducts.map((similarProduct) => (
                <ProductCard key={similarProduct.id} product={similarProduct} />
              ))}
            </div>
          </section>
        ) : null}

        <RecommendedProductsSection product={product} />
        <RecentlyViewedProductsSection currentProductId={product.id} />
      </section>

      {isSizeChartOpen && product.sizeChart ? (
        <ProductSizeChart
          sizeChart={product.sizeChart}
          onClose={() => setIsSizeChartOpen(false)}
        />
      ) : null}
    </main>
  );
};

export default ProductDetailsPage;