import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import EmptyState from "../components/common/EmptyState";
import Loader from "../components/common/Loader";

import accessoriesImage from "../assets/images/Accessories.png";
import beautyImage from "../assets/images/Beauty.png";
import booksImage from "../assets/images/Books.png";
import electronicsImage from "../assets/images/Electronics.png";
import footwearImage from "../assets/images/Footwear.png";
import homeLivingImage from "../assets/images/Home Living.png";
import kidsFashionImage from "../assets/images/Kids Fashion.png";
import activewearImage from "../assets/images/Activewear.png";
import casualWearImage from "../assets/images/Casual Wear.png";
import ethnicWearImage from "../assets/images/Ethnic Wear.png";
import watchesImage from "../assets/images/Watches.png";
import westernWearImage from "../assets/images/Western Wear.png";

import { productService } from "../services/productService";

import type { Product, ProductCategory } from "../types/product";

import "./HomePage.css";

/* ==========================================================================
   Types
   ========================================================================== */

interface HeroSlide {
  id: string;
  tag: string;
  headline: string;
  offer: string;
  subtext: string;
  to: string;
  image: string;
  imageAlt: string;
  theme: "pink" | "charcoal" | "teal" | "sand";
}

interface CategoryTile {
  id: string;
  title: string;
  category: ProductCategory;
  image: string;
}

/* ==========================================================================
   Full-Bleed Carousel Slides
   ========================================================================== */

const heroSlides: HeroSlide[] = [
  {
    id: "activewear-banner",
    tag: "ACTIVEWEAR",
    headline: "MOVE IN STYLE",
    offer: "30–70% OFF",
    subtext: "Performance gear, joggers & everyday athleisure",
    to: "/categories/Men",
    image: activewearImage,
    imageAlt: "Activewear banner",
    theme: "teal",
  },
  {
    id: "ethnic-banner",
    tag: "ETHNIC WEAR",
    headline: "FESTIVE & EVERYDAY EDITS",
    offer: "50–80% OFF",
    subtext: "Kurtas, fusion silhouettes & occasion wear",
    to: "/categories/Women",
    image: ethnicWearImage,
    imageAlt: "Ethnic wear banner",
    theme: "pink",
  },
  {
    id: "western-banner",
    tag: "WESTERN WEAR",
    headline: "SEASON'S FRESHEST FITS",
    offer: "40–80% OFF",
    subtext: "Dresses, tops, shirts & layering staples",
    to: "/categories/Clothing",
    image: westernWearImage,
    imageAlt: "Western wear banner",
    theme: "charcoal",
  },
  {
    id: "watches-banner",
    tag: "WATCHES & ACCESSORIES",
    headline: "UNDERSTATED DETAIL",
    offer: "UP TO 80% OFF",
    subtext: "Classic dials, bags & daily finishing touches",
    to: "/categories/Accessories",
    image: watchesImage,
    imageAlt: "Watches and accessories banner",
    theme: "sand",
  },
];

/* ==========================================================================
   Shop By Category Tiles (All 12 With Complete Card Artwork)
   ========================================================================== */

const categoryTiles: CategoryTile[] = [
  {
    id: "women-ethnic",
    title: "Ethnic Wear",
    category: "Women",
    image: ethnicWearImage,
  },
  {
    id: "casual-wear",
    title: "Casual Wear",
    category: "Clothing",
    image: casualWearImage,
  },
  {
    id: "men-activewear",
    title: "Men's Activewear",
    category: "Men",
    image: activewearImage,
  },
  {
    id: "western-wear",
    title: "Western Wear",
    category: "Clothing",
    image: westernWearImage,
  },
  {
    id: "watches",
    title: "Watches",
    category: "Accessories",
    image: watchesImage,
  },
  {
    id: "footwear",
    title: "Footwear",
    category: "Footwear",
    image: footwearImage,
  },
  {
    id: "electronics",
    title: "Electronics",
    category: "Electronics",
    image: electronicsImage,
  },
  {
    id: "kids",
    title: "Kids' Fashion",
    category: "Kids",
    image: kidsFashionImage,
  },
  {
    id: "beauty",
    title: "Beauty",
    category: "Beauty",
    image: beautyImage,
  },
  {
    id: "home",
    title: "Home & Living",
    category: "Home",
    image: homeLivingImage,
  },
  {
    id: "books",
    title: "Books",
    category: "Books",
    image: booksImage,
  },
  {
    id: "accessories",
    title: "Accessories",
    category: "Accessories",
    image: accessoriesImage,
  },
];

/* ==========================================================================
   Home Page
   ========================================================================== */

const HomePage = () => {
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);
  const [isCarouselPaused, setIsCarouselPaused] = useState<boolean>(false);
  const [isOfferSidebarOpen, setIsOfferSidebarOpen] = useState<boolean>(false);

  useEffect(() => {
    let isMounted = true;

    const loadProducts = async (): Promise<void> => {
      try {
        setIsLoading(true);
        setErrorMessage("");

        const products = await productService.getProducts();

        if (!isMounted) {
          return;
        }

        setAllProducts(products.filter((product) => product.stock > 0));
      } catch {
        if (!isMounted) {
          return;
        }

        setAllProducts([]);
        setErrorMessage(
          "Unable to load products. Please make sure JSON Server is running."
        );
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

  useEffect(() => {
    if (isCarouselPaused) {
      return;
    }

    const timerId = window.setInterval(() => {
      setActiveSlideIndex((prev) =>
        prev === heroSlides.length - 1 ? 0 : prev + 1
      );
    }, 5000);

    return () => {
      window.clearInterval(timerId);
    };
  }, [isCarouselPaused]);

  const visibleCategoryTiles = useMemo<CategoryTile[]>(() => {
    if (allProducts.length === 0) {
      return categoryTiles;
    }

    return categoryTiles.filter((tile) =>
      allProducts.some(
        (product) =>
          product.category.toLowerCase() === tile.category.toLowerCase()
      )
    );
  }, [allProducts]);

  const showPreviousSlide = (): void => {
    setActiveSlideIndex((prev) =>
      prev === 0 ? heroSlides.length - 1 : prev - 1
    );
  };

  const showNextSlide = (): void => {
    setActiveSlideIndex((prev) =>
      prev === heroSlides.length - 1 ? 0 : prev + 1
    );
  };

  return (
    <main className="shop-base">
      <div className="myx-base">
        {/* 1. Full-Bleed Hero Carousel */}
        <section
          className="myx-indexContainer myx-stretch"
          aria-label="ShopEase featured promotions"
          onMouseEnter={() => setIsCarouselPaused(true)}
          onMouseLeave={() => setIsCarouselPaused(false)}
        >
          <div className="myn-carousel-base">
            <div className="myn-carousel-viewport">
              <div
                className="myn-carousel-track"
                style={{
                  transform: `translate3d(-${activeSlideIndex * 100}%, 0, 0)`,
                }}
              >
                {heroSlides.map((slide) => (
                  <div className="myn-carousel-slide" key={slide.id}>
                    <Link
                      to={slide.to}
                      className={`myn-hero-banner myn-hero-theme-${slide.theme}`}
                      aria-label={`${slide.tag} — ${slide.offer}`}
                    >
                      <div className="myn-hero-banner-copy">
                        <span className="myn-hero-banner-tag">{slide.tag}</span>
                        <h1 className="myn-hero-banner-headline">
                          {slide.headline}
                        </h1>
                        <div className="myn-hero-banner-offer">
                          {slide.offer}
                        </div>
                        <p className="myn-hero-banner-subtext">
                          {slide.subtext}
                        </p>
                        <span className="myn-hero-banner-cta">+ EXPLORE</span>
                      </div>

                      <div className="myn-hero-banner-media">
                        <img
                          src={slide.image}
                          alt={slide.imageAlt}
                          className="myn-hero-banner-img"
                        />
                      </div>
                    </Link>
                  </div>
                ))}
              </div>

              <button
                type="button"
                className="myn-carousel-nav myn-carousel-prev"
                aria-label="Previous slide"
                onClick={showPreviousSlide}
              >
                <i className="bi bi-chevron-left" aria-hidden="true" />
              </button>

              <button
                type="button"
                className="myn-carousel-nav myn-carousel-next"
                aria-label="Next slide"
                onClick={showNextSlide}
              >
                <i className="bi bi-chevron-right" aria-hidden="true" />
              </button>
            </div>

            <ul
              className="myn-carousel-dots"
              role="group"
              aria-label="Featured promotion slides"
            >
              {heroSlides.map((slide, index) => {
                const isActive = activeSlideIndex === index;

                return (
                  <li key={slide.id} className={isActive ? "is-active" : ""}>
                    <button
                      type="button"
                      aria-label={`Show slide ${index + 1}: ${slide.tag}`}
                      aria-pressed={isActive}
                      onClick={() => setActiveSlideIndex(index)}
                    />
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* 2. Thin Horizontal Offer Strip Banner */}
        <section
          className="myx-indexContainer myx-stretch"
          aria-label="Current offer"
        >
          <Link to="/products" className="myn-promo-strip">
            <div className="myn-promo-strip-inner">
              <span className="myn-promo-strip-badge">FLAT ₹400 OFF</span>
              <span className="myn-promo-strip-text">
                On your first order above ₹1,999 — Use code{" "}
                <strong>SHOPEASE400</strong>
              </span>
              <span className="myn-promo-strip-action">
                SHOP NOW
                <i className="bi bi-chevron-right" aria-hidden="true" />
              </span>
            </div>
          </Link>
        </section>

        {/* 3. Text Banner Heading */}
        <div className="myx-indexContainer">
          <div className="text-banner-container">
            <h4 className="text-banner-title">Shop By Category</h4>
          </div>
        </div>

        {/* 4. Loading / Error / Empty States */}
        {isLoading ? (
          <div className="myx-indexContainer myn-home-state">
            <Loader />
          </div>
        ) : null}

        {!isLoading && errorMessage ? (
          <div className="myx-indexContainer myn-home-state">
            <EmptyState
              title="Unable to load products"
              message={errorMessage}
              icon="bi bi-exclamation-triangle"
            />
            <Link to="/products" className="myn-state-btn myn-state-btn-pink">
              TRY PRODUCTS PAGE
            </Link>
          </div>
        ) : null}

        {!isLoading && !errorMessage && allProducts.length === 0 ? (
          <div className="myx-indexContainer myn-home-state">
            <EmptyState
              title="No products available"
              message="There are currently no in-stock products available. Please check again later."
              icon="bi bi-box-seam"
            />
            <Link to="/products" className="myn-state-btn myn-state-btn-outline">
              BROWSE ALL PRODUCTS
            </Link>
          </div>
        ) : null}

        {/* 5. 6-Column Clean Image-Only Category Tile Grid */}
        {!isLoading && !errorMessage && allProducts.length > 0 ? (
          <section
            className="myx-indexContainer myx-stretch"
            aria-label="Shop by category"
          >
            <div className="myn-cat-grid">
              {visibleCategoryTiles.map((tile) => (
                <Link
                  key={tile.id}
                  to={`/categories/${encodeURIComponent(tile.category)}`}
                  className="myn-cat-tile"
                  aria-label={`Shop ${tile.title}`}
                >
                  <img
                    src={tile.image}
                    alt={tile.title}
                    className="myn-cat-tile-img"
                    loading="lazy"
                  />
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </div>

      {/* 6. Fixed Right-Edge Collapsible Offer Sidebar */}
      <aside
        className={`myn-offer-sidebar${
          isOfferSidebarOpen ? " is-expanded" : ""
        }`}
        aria-label="Special discount banner"
      >
        <button
          type="button"
          className="myn-offer-sidebar-handle"
          aria-expanded={isOfferSidebarOpen}
          onClick={() => setIsOfferSidebarOpen((prev) => !prev)}
        >
          <span
            className={`myn-offer-sidebar-arrow${
              isOfferSidebarOpen ? " is-open" : ""
            }`}
            aria-hidden="true"
          />
          <span className="myn-offer-sidebar-label">UPTO ₹400 OFF</span>
        </button>

        {isOfferSidebarOpen ? (
          <div className="myn-offer-sidebar-panel">
            <p className="myn-offer-sidebar-eyebrow">AVAILABLE ON FIRST ORDER</p>
            <h5 className="myn-offer-sidebar-title">UPTO ₹400 OFF</h5>
            <div className="myn-offer-sidebar-code-row">
              <span>Coupon Code:</span>
              <strong>SHOPEASE400</strong>
            </div>
            <Link
              to="/products"
              className="myn-offer-sidebar-cta"
              onClick={() => setIsOfferSidebarOpen(false)}
            >
              SHOP NOW
            </Link>
          </div>
        ) : null}
      </aside>
    </main>
  );
};

export default HomePage;