import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import EmptyState from "../components/common/EmptyState";
import Loader from "../components/common/Loader";
import OfferSidebarBanner from "../components/common/OfferSidebarBanner";

import activewearImage from "../assets/images/Activewear.png";
import beautyImage from "../assets/images/Beauty.png";
import booksImage from "../assets/images/Books.png";
import casualWearImage from "../assets/images/Casual Wear.png";
import ethnicWearImage from "../assets/images/Ethnic Wear.png";
import footwearImage from "../assets/images/Footwear.png";
import homeLivingImage from "../assets/images/Home Living.png";
import kidsFashionImage from "../assets/images/Kids Fashion.png";
import watchesImage from "../assets/images/Watches.png";
import westernWearImage from "../assets/images/Western Wear.png";

import heroPoloShirtsBanner from "../assets/landing-page/hero-polo-shirts.png";
import heroGenZYellowBanner from "../assets/landing-page/hero-genz-yellow.png";
import heroActivewearBanner from "../assets/landing-page/hero-activewear.png";
import heroHandbagsBanner from "../assets/landing-page/hero-handbags.png";
import loungewearCardImage from "../assets/landing-page/loungewear.png";
import innerwearCardImage from "../assets/landing-page/innerwear.png";
import lingerieCardImage from "../assets/landing-page/lingerie.png";
import groomingCardImage from "../assets/landing-page/grooming.png";
import bagsBeltsWalletsCardImage from "../assets/landing-page/bags-belts-wallets.png";
import officeWearCardImage from "../assets/landing-page/office-wear.png";
import mensEthnicWearCardImage from "../assets/landing-page/mens-ethnic-wear.png";
import headphonesSpeakersCardImage from "../assets/landing-page/headphones-speakers.png";
import eyewearCardImage from "../assets/landing-page/eyewear.png";
import trolleysLuggageCardImage from "../assets/landing-page/trolleys-luggage.png";
import flipFlopsCardImage from "../assets/landing-page/flip-flops.png";
import sportswearCardImage from "../assets/landing-page/sportswear.png";
import handbagsCardImage from "../assets/landing-page/handbags.png";
import jewelleryCardImage from "../assets/landing-page/jewellery.png";
import sleepwearCardImage from "../assets/landing-page/sleepwear.png";
import bagsBackpacksCardImage from "../assets/landing-page/bags-backpacks.png";
import womensFootwearCardImage from "../assets/landing-page/womens-footwear.png";

import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { productService } from "../services/productService";

import type { Product } from "../types/product";

import "./HomePage.css";

/* ==========================================================================
   Types
   ========================================================================== */

interface HeroSlide {
  id: string;
  layout: "split" | "full";
  brandMark: string;
  brandSub: string;
  title: string;
  offer: string;
  ctaLabel: string;
  to: string;
  image: string;
  imageAlt: string;
}

interface CategoryOfferCard {
  id: string;
  title: string;
  offer: string;
  to: string;
  image: string;
  alt: string;
}

/* ==========================================================================
   Hero Carousel Slides (Split Photo Left + Editorial Brand Panel Right)
   ========================================================================== */

const heroSlides: HeroSlide[] = [
  {
    id: "polo-shirts-banner",
    layout: "split",
    brandMark: "POLO CLUB",
    brandSub: "SINCE 1890",
    title: "SHIRTS & POLOS",
    offer: "Up To 50% Off",
    ctaLabel: "+ Explore",
    to: "/products?category=Men&search=Shirt",
    image: heroPoloShirtsBanner,
    imageAlt: "Three men wearing linen button-down shirts outdoors beside two horses",
  },
  {
    id: "genz-yellow-banner",
    layout: "full",
    brandMark: "GENZ",
    brandSub: "BY SHOPEASE",
    title: "Gen-Z Fashion For All",
    offer: "UNDER ₹999",
    ctaLabel: "SHOP NOW >",
    to: "/products?category=Genz&priceMax=999",
    image: heroGenZYellowBanner,
    imageAlt: "Gen-Z Fashion For All yellow editorial banner",
  },
  {
    id: "activewear-banner",
    layout: "split",
    brandMark: "HRX",
    brandSub: "BY SHOPEASE",
    title: "Activewear",
    offer: "40-70% Off",
    ctaLabel: "+ Explore",
    to: "/products?search=Activewear",
    image: heroActivewearBanner,
    imageAlt: "Activewear runner in red jacket against cloudy blue sky",
  },
  {
    id: "handbags-banner",
    layout: "split",
    brandMark: "CAPRESE",
    brandSub: "HANDBAGS EDIT",
    title: "HANDBAGS",
    offer: "Min. 60% Off",
    ctaLabel: "+ Explore",
    to: "/products?search=Bag",
    image: heroHandbagsBanner,
    imageAlt: "Minimalist white pebbled crossbody handbag with gold chain charms",
  },
];

/* ==========================================================================
   Shop By Category — 33 Cards (5 Rows of 6 + Centered Final Row of 3)
   Matches reference PDF layout & category labels verbatim
   ========================================================================== */

const primaryCategoryCards: CategoryOfferCard[] = [
  { id: "ethnic-wear", title: "Ethnic Wear", offer: "50-80% OFF", to: "/products?search=Ethnic", image: ethnicWearImage, alt: "Ethnic Wear" },
  { id: "casual-wear", title: "Casual Wear", offer: "40-80% OFF", to: "/products?category=Clothing", image: casualWearImage, alt: "Casual Wear" },
  { id: "mens-activewear", title: "Men's Activewear", offer: "30-70% OFF", to: "/products?category=Men&search=Activewear", image: activewearImage, alt: "Men's Activewear" },
  { id: "womens-activewear", title: "Women's Activewear", offer: "30-70% OFF", to: "/products?category=Women&search=Activewear", image: activewearImage, alt: "Women's Activewear" },
  { id: "western-wear", title: "Western Wear", offer: "40-80% OFF", to: "/products?category=Women&search=Dress", image: westernWearImage, alt: "Western Wear" },
  { id: "sportswear", title: "Sportswear", offer: "30-80% OFF", to: "/products?search=Sports", image: sportswearCardImage, alt: "Sportswear" },

  { id: "loungewear", title: "Loungewear", offer: "30-60% OFF", to: "/products?search=Loungewear", image: loungewearCardImage, alt: "Loungewear" },
  { id: "innerwear", title: "Innerwear", offer: "UP TO 70% OFF", to: "/products?search=Innerwear", image: innerwearCardImage, alt: "Innerwear" },
  { id: "lingerie", title: "Lingerie", offer: "UP TO 70% OFF", to: "/products?search=Lingerie", image: lingerieCardImage, alt: "Lingerie" },
  { id: "watches", title: "Watches", offer: "UP TO 80% OFF", to: "/products?search=Watch", image: watchesImage, alt: "Watches" },
  { id: "grooming", title: "Grooming", offer: "UP TO 60% OFF", to: "/personal-care", image: groomingCardImage, alt: "Grooming" },
  { id: "beauty-makeup", title: "Beauty & Makeup", offer: "UP TO 60% OFF", to: "/personal-care", image: beautyImage, alt: "Beauty & Makeup" },

  { id: "kids-wear", title: "Kids Wear", offer: "50-70% OFF", to: "/shop/kids", image: kidsFashionImage, alt: "Kids Wear" },
  { id: "mens-footwear", title: "Men's Footwear", offer: "50-70% OFF", to: "/products?category=Footwear", image: footwearImage, alt: "Men's Footwear" },
  { id: "womens-footwear", title: "Women's Footwear", offer: "40-80% OFF", to: "/products?category=Footwear", image: womensFootwearCardImage, alt: "Women's Footwear" },
  { id: "bags-belts-wallets", title: "Bags, Belts & Wallets", offer: "40-70% OFF", to: "/products?category=Accessories", image: bagsBeltsWalletsCardImage, alt: "Bags, Belts & Wallets" },
  { id: "office-wear", title: "Office Wear", offer: "40-70% OFF", to: "/products?search=Shirt", image: officeWearCardImage, alt: "Office Wear" },
  { id: "mens-ethnic-wear", title: "Men's Ethnic Wear", offer: "UP TO 60% OFF", to: "/products?category=Men&search=Kurta", image: mensEthnicWearCardImage, alt: "Men's Ethnic Wear" },

  { id: "home-decor", title: "Home Decor", offer: "40-70% OFF", to: "/shop/home-living", image: homeLivingImage, alt: "Home Decor" },
  { id: "handbags", title: "Handbags", offer: "40-80% OFF", to: "/products?search=Bag", image: handbagsCardImage, alt: "Handbags" },
  { id: "headphones-speakers", title: "Headphones & Speakers", offer: "UP TO 70% OFF", to: "/products?category=Electronics", image: headphonesSpeakersCardImage, alt: "Headphones & Speakers" },
  { id: "jewellery", title: "Jewellery", offer: "UP TO 80% OFF", to: "/products?search=Jewellery", image: jewelleryCardImage, alt: "Jewellery" },
  { id: "size-inclusive", title: "Size-Inclusive Styles", offer: "UP TO 60% OFF", to: "/products?category=Women", image: westernWearImage, alt: "Size-Inclusive Styles" },
  { id: "inclusive-styles", title: "Inclusive Styles", offer: "UP TO 60% OFF", to: "/products?category=Men", image: casualWearImage, alt: "Inclusive Styles" },

  { id: "watches-wearables", title: "Watches & Wearables", offer: "UP TO 80% OFF", to: "/products?search=Watch", image: watchesImage, alt: "Watches & Wearables" },
  { id: "sleepwear", title: "Sleepwear", offer: "30-70% OFF", to: "/products?search=Sleepwear", image: sleepwearCardImage, alt: "Sleepwear" },
  { id: "workwear-1", title: "Workwear", offer: "40-70% OFF", to: "/products?search=Shirt", image: casualWearImage, alt: "Workwear" },
  { id: "eyewear", title: "Eyewear", offer: "UP TO 80% OFF", to: "/products?category=Accessories", image: eyewearCardImage, alt: "Eyewear" },
  { id: "workwear-2", title: "Workwear", offer: "40-80% OFF", to: "/products?category=Women&search=Blazer", image: westernWearImage, alt: "Workwear" },
  { id: "casual-styles", title: "Casual Styles", offer: "40-80% OFF", to: "/shop/genz", image: booksImage, alt: "Casual Styles" },
];

const trailingCategoryCards: CategoryOfferCard[] = [
  { id: "bags-backpacks", title: "Bags & Backpacks", offer: "30-80% OFF", to: "/products?search=Bag", image: bagsBackpacksCardImage, alt: "Bags & Backpacks" },
  { id: "trolleys-luggage", title: "Trolleys & Luggage Bags", offer: "30-70% OFF", to: "/products?category=Accessories", image: trolleysLuggageCardImage, alt: "Trolleys & Luggage Bags" },
  { id: "flip-flops", title: "Flip-Flops", offer: "30-70% OFF", to: "/products?category=Footwear", image: flipFlopsCardImage, alt: "Flip-Flops" },
];

/* ==========================================================================
   Home Page
   ========================================================================== */

const HomePage = () => {
  useDocumentTitle("Online Shopping for Women, Men, Kids Fashion & Lifestyle - ShopEase");
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);
  const [isCarouselPaused, setIsCarouselPaused] = useState<boolean>(false);

  useEffect(() => {
    let isMounted = true;

    const loadProducts = async (): Promise<void> => {
      try {
        setIsLoading(true);
        setErrorMessage("");
        const products = await productService.getProducts();
        if (!isMounted) return;
        setAllProducts(products.filter((product) => product.stock > 0));
      } catch {
        if (!isMounted) return;
        setAllProducts([]);
        setErrorMessage(
          "Unable to load products. Please make sure JSON Server is running.",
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
    if (isCarouselPaused) return undefined;

    const timerId = window.setInterval(() => {
      setActiveSlideIndex((prev) =>
        prev === heroSlides.length - 1 ? 0 : prev + 1,
      );
    }, 5000);

    return () => window.clearInterval(timerId);
  }, [isCarouselPaused]);

  const showPreviousSlide = (): void => {
    setActiveSlideIndex((prev) =>
      prev === 0 ? heroSlides.length - 1 : prev - 1,
    );
  };

  const showNextSlide = (): void => {
    setActiveSlideIndex((prev) =>
      prev === heroSlides.length - 1 ? 0 : prev + 1,
    );
  };

  return (
    <main className="shop-base">
      <div className="myx-base">
        {/* 1. Full-Bleed Split Hero Carousel */}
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
                    {slide.layout === "full" ? (
                      <Link
                        to={slide.to}
                        className="myn-hero-full"
                        aria-label={`${slide.title} — ${slide.offer}`}
                      >
                        <img
                          src={slide.image}
                          alt={slide.imageAlt}
                          className="myn-hero-full-img"
                        />
                        <div className="myn-hero-full-overlay">
                          <span className="myn-hero-full-wordmark">
                            {slide.brandMark}
                          </span>
                          <div className="myn-hero-full-copy">
                            <h1 className="myn-hero-full-title">
                              {slide.title}
                            </h1>
                            <p className="myn-hero-full-offer">{slide.offer}</p>
                            <span className="myn-hero-full-cta">
                              {slide.ctaLabel}
                            </span>
                          </div>
                        </div>
                      </Link>
                    ) : (
                      <Link
                        to={slide.to}
                        className="myn-hero-split"
                        aria-label={`${slide.title} — ${slide.offer}`}
                      >
                        <div className="myn-hero-split-media">
                          <img
                            src={slide.image}
                            alt={slide.imageAlt}
                            className="myn-hero-split-img"
                          />
                        </div>

                        <div className="myn-hero-split-panel">
                          <div className="myn-hero-brand-box">
                            <span className="myn-hero-brand-mark">
                              {slide.brandMark}
                            </span>
                            <span className="myn-hero-brand-sub">
                              {slide.brandSub}
                            </span>
                          </div>

                          <h1 className="myn-hero-split-title">{slide.title}</h1>
                          <p className="myn-hero-split-offer">{slide.offer}</p>
                          <span className="myn-hero-split-cta">
                            {slide.ctaLabel}
                          </span>
                        </div>
                      </Link>
                    )}
                  </div>
                ))}
              </div>

              <button
                type="button"
                className="myn-carousel-nav myn-carousel-prev"
                aria-label="Previous slide"
                onClick={showPreviousSlide}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>

              <button
                type="button"
                className="myn-carousel-nav myn-carousel-next"
                aria-label="Next slide"
                onClick={showNextSlide}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="9 18 15 12 9 6" />
                </svg>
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
                      aria-label={`Show slide ${index + 1}: ${slide.title}`}
                      aria-pressed={isActive}
                      onClick={() => setActiveSlideIndex(index)}
                    />
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* 2. Outlined Credit Card / Cashback Strip Banner */}
        <section
          className="myn-cashback-wrap"
          aria-label="Credit card cashback offer"
        >
          <Link to="/credit-card/apply" className="myn-cashback-banner">
            <div className="myn-cashback-cards" aria-hidden="true">
              <span className="myn-card-chip myn-card-chip--blue">SE</span>
              <span className="myn-card-chip myn-card-chip--dark">PAY</span>
            </div>

            <span className="myn-cashback-divider" aria-hidden="true" />

            <div className="myn-cashback-copy">
              <p className="myn-cashback-title">Get 7.5% Cashback*</p>
              <p className="myn-cashback-subtitle">
                with ShopEase Axis Bank &amp; SBI Credit Cards
              </p>
            </div>

            <span className="myn-cashback-cta">
              Apply Now
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" fill="#ffffff" stroke="none" />
                <polyline points="10.5 8.5 14 12 10.5 15.5" stroke="#ff3f6c" />
              </svg>
            </span>

            <span className="myn-cashback-tnc">*T&amp;C Apply</span>
          </Link>
        </section>

        {/* 3. Section Heading */}
        <div className="text-banner-container">
          <h4 className="text-banner-title">SHOP BY CATEGORY</h4>
        </div>

        {/* 4. Loading / Error / Empty States */}
        {isLoading ? (
          <div className="myn-home-state">
            <Loader />
          </div>
        ) : null}

        {!isLoading && errorMessage ? (
          <div className="myn-home-state">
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
          <div className="myn-home-state">
            <EmptyState
              title="No products available"
              message="There are currently no in-stock products available. Please check again later."
              icon="bi bi-box-seam"
            />
            <Link
              to="/products"
              className="myn-state-btn myn-state-btn-outline"
            >
              BROWSE ALL PRODUCTS
            </Link>
          </div>
        ) : null}

        {/* 5. 6-Column Peach-Framed Category Card Grid + Centered Last Row */}
        {!isLoading && !errorMessage && allProducts.length > 0 ? (
          <section className="myn-cat-section" aria-label="Shop by category">
            <div className="myn-cat-grid">
              {primaryCategoryCards.map((card) => (
                <Link
                  key={card.id}
                  to={card.to}
                  className="myn-peach-card"
                  aria-label={`${card.title} ${card.offer}`}
                >
                  <div className="myn-peach-card-media">
                    <img
                      src={card.image}
                      alt={card.alt}
                      className="myn-peach-card-img"
                      loading="lazy"
                    />
                  </div>
                  <div className="myn-peach-card-info">
                    <span className="myn-peach-card-title">{card.title}</span>
                    <span className="myn-peach-card-offer">{card.offer}</span>
                    <span className="myn-peach-card-cta">Shop Now</span>
                  </div>
                </Link>
              ))}
            </div>

            <div className="myn-cat-grid-centered">
              {trailingCategoryCards.map((card) => (
                <Link
                  key={card.id}
                  to={card.to}
                  className="myn-peach-card"
                  aria-label={`${card.title} ${card.offer}`}
                >
                  <div className="myn-peach-card-media">
                    <img
                      src={card.image}
                      alt={card.alt}
                      className="myn-peach-card-img"
                      loading="lazy"
                    />
                  </div>
                  <div className="myn-peach-card-info">
                    <span className="myn-peach-card-title">{card.title}</span>
                    <span className="myn-peach-card-offer">{card.offer}</span>
                    <span className="myn-peach-card-cta">Shop Now</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </div>

      {/* 6. Reusable FreeShippingBanner-style Offer Sidebar */}
      <OfferSidebarBanner />
    </main>
  );
};

export default HomePage;