import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import OfferSidebarBanner from "../components/common/OfferSidebarBanner";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

import {
  MEN_BIGGEST_BRAND_DEALS,
  MEN_CATEGORIES_TO_BAG,
  MEN_EXPLORE_TOP_BRANDS,
  MEN_HERO_SLIDES,
  MEN_LUXE_BRANDS,
  MEN_TRENDING_ACCESSORIES,
  MEN_TRENDING_FOOTWEAR,
  MEN_TRENDING_INDIAN_WEAR,
  MEN_TRENDING_SPORTS_WEAR,
  type MenEditorialCard,
} from "../data/menPageData";

import "./MenPage.css";

const HERO_AUTOPLAY_MS = 5000;

const ChevronLeftIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 18 18"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M11 4L6 9l5 5" />
  </svg>
);

const ChevronRightIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 18 18"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M7 4l5 5-5 5" />
  </svg>
);

const CardGraphicIcon = () => (
  <svg
    width="76"
    height="44"
    viewBox="0 0 76 44"
    fill="none"
    aria-hidden="true"
  >
    <rect
      x="2"
      y="4"
      width="44"
      height="28"
      rx="3"
      transform="rotate(-8 2 4)"
      fill="#2874f0"
    />
    <rect
      x="4"
      y="10"
      width="40"
      height="4"
      transform="rotate(-8 4 10)"
      fill="#ffe500"
    />
    <rect x="28" y="12" width="46" height="28" rx="3" fill="#1a1f36" />
    <circle cx="62" cy="22" r="4" fill="#ff3f6c" />
    <circle cx="66" cy="22" r="4" fill="#f5a623" fillOpacity="0.85" />
    <rect x="34" y="29" width="18" height="3" rx="1" fill="#8b92a9" />
  </svg>
);

interface EditorialSectionProps {
  title: string;
  items: MenEditorialCard[];
}

const EditorialSection = ({ title, items }: EditorialSectionProps) => (
  <section className="myn-men-section">
    <h2 className="myn-men-section-title">{title}</h2>
    <div className="myn-men-editorial-grid">
      {items.map((item) => (
        <Link key={item.id} to={item.to} className="myn-men-editorial-card">
          <div className="myn-men-editorial-media">
            <img src={item.image} alt={item.title} loading="lazy" />
            {item.badge ? (
              <span className="myn-men-badge">{item.badge}</span>
            ) : null}
          </div>
          <div className="myn-men-editorial-body">
            <h3>{item.title}</h3>
            <p>{item.subtitle}</p>
            <span className="myn-men-explore-link">+ Explore</span>
          </div>
        </Link>
      ))}
    </div>
  </section>
);

const MenPage = () => {
  useDocumentTitle("Men Shopping Online - Shop for Mens Fashion & Lifestyle - ShopEase");

  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);
  const [isCarouselPaused, setIsCarouselPaused] = useState<boolean>(false);

  const slideCount = MEN_HERO_SLIDES.length;

  useEffect(() => {
    if (isCarouselPaused || slideCount <= 1) {
      return;
    }

    const timerId = window.setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % slideCount);
    }, HERO_AUTOPLAY_MS);

    return () => window.clearInterval(timerId);
  }, [isCarouselPaused, slideCount]);

  const showPreviousSlide = (): void => {
    setActiveSlideIndex((prev) => (prev - 1 + slideCount) % slideCount);
  };

  const showNextSlide = (): void => {
    setActiveSlideIndex((prev) => (prev + 1) % slideCount);
  };

  return (
    <main className="myn-men-page">
      <div className="myn-men-inner">
        {/* 1. Full-Bleed Split-Panel Hero Carousel */}
        <section
          className="myn-men-hero-section"
          aria-label="Featured Men collections"
          onMouseEnter={() => setIsCarouselPaused(true)}
          onMouseLeave={() => setIsCarouselPaused(false)}
        >
          <div className="myn-men-carousel">
            <div className="myn-men-carousel-viewport">
              <div
                className="myn-men-carousel-track"
                style={{
                  transform: `translate3d(-${activeSlideIndex * 100}%, 0, 0)`,
                }}
              >
                {MEN_HERO_SLIDES.map((slide) => (
                  <div className="myn-men-carousel-slide" key={slide.id}>
                    <Link
                      to={slide.to}
                      className={`myn-men-hero-banner is-theme-${slide.theme}`}
                      aria-label={`${slide.eyebrow} — ${slide.title} — ${slide.offer}`}
                    >
                      <div className="myn-men-hero-media">
                        <img
                          src={slide.image}
                          alt={slide.imageAlt}
                          className="myn-men-hero-img"
                          loading="lazy"
                        />
                      </div>

                      <div className="myn-men-hero-copy">
                        <span className="myn-men-hero-tag">{slide.eyebrow}</span>
                        <h1 className="myn-men-hero-headline">{slide.title}</h1>
                        <div className="myn-men-hero-offer">{slide.offer}</div>
                        <p className="myn-men-hero-subtext">{slide.subtitle}</p>
                        <span className="myn-men-hero-cta">
                          + {slide.ctaLabel}
                        </span>
                      </div>
                    </Link>
                  </div>
                ))}
              </div>

              {slideCount > 1 ? (
                <>
                  <button
                    type="button"
                    className="myn-men-carousel-nav is-prev"
                    aria-label="Previous slide"
                    onClick={showPreviousSlide}
                  >
                    <ChevronLeftIcon />
                  </button>

                  <button
                    type="button"
                    className="myn-men-carousel-nav is-next"
                    aria-label="Next slide"
                    onClick={showNextSlide}
                  >
                    <ChevronRightIcon />
                  </button>
                </>
              ) : null}
            </div>

            {slideCount > 1 ? (
              <ul
                className="myn-men-carousel-dots"
                role="group"
                aria-label="Featured Men slides"
              >
                {MEN_HERO_SLIDES.map((slide, index) => {
                  const isActive = index === activeSlideIndex;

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
            ) : null}
          </div>
        </section>

        {/* 2. Outlined Credit Card / Cashback Strip Banner */}
        <section
          className="myn-men-cashback-wrap"
          aria-label="ShopEase credit card cashback offer"
        >
          <Link to="/credit-card/apply" className="myn-men-cashback-banner">
            <div className="myn-men-cashback-cards" aria-hidden="true">
              <CardGraphicIcon />
            </div>

            <span className="myn-men-cashback-divider" aria-hidden="true" />

            <div className="myn-men-cashback-copy">
              <p className="myn-men-cashback-title">Get 7.5% Cashback*</p>
              <p className="myn-men-cashback-subtitle">
                with ShopEase Partner Axis Bank &amp; SBI Credit Cards
              </p>
            </div>

            <span className="myn-men-cashback-cta">
              Apply Now
              <span className="myn-men-cashback-cta-arrow" aria-hidden="true">
                <ChevronRightIcon />
              </span>
            </span>

            <span className="myn-men-cashback-tnc">*T&amp;C Apply</span>
          </Link>
        </section>

        {/* 3. Biggest Deals On Top Brands (4 × 2 Grid) */}
        <section className="myn-men-section">
          <h2 className="myn-men-section-title">Biggest Deals On Top Brands</h2>
          <div className="myn-men-brand-grid is-4-col">
            {MEN_BIGGEST_BRAND_DEALS.map((deal) => (
              <Link key={deal.id} to={deal.to} className="myn-men-brand-card">
                <div
                  className="myn-men-brand-media"
                  style={{ backgroundColor: deal.tone }}
                >
                  <img src={deal.image} alt={deal.brand} loading="lazy" />
                </div>
                <div className="myn-men-brand-body">
                  <strong className="myn-men-brand-name">{deal.brand}</strong>
                  {deal.brandTag ? (
                    <span className="myn-men-brand-tag">{deal.brandTag}</span>
                  ) : null}
                  <span className="myn-men-brand-offer">{deal.offerText}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 4. Categories To Bag (6 Circular Cards) */}
        <section className="myn-men-section">
          <h2 className="myn-men-section-title">Categories To Bag</h2>
          <div className="myn-men-cat-grid">
            {MEN_CATEGORIES_TO_BAG.map((cat) => (
              <Link key={cat.id} to={cat.to} className="myn-men-cat-card">
                <div
                  className="myn-men-cat-circle"
                  style={{ backgroundColor: cat.tone }}
                >
                  <img src={cat.image} alt={cat.label} loading="lazy" />
                </div>
                <span className="myn-men-cat-label">{cat.label}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* 5. Explore Top Brands (5-Column Row) */}
        <section className="myn-men-section">
          <h2 className="myn-men-section-title">Explore Top Brands</h2>
          <div className="myn-men-brand-grid is-5-col">
            {MEN_EXPLORE_TOP_BRANDS.map((deal) => (
              <Link key={deal.id} to={deal.to} className="myn-men-brand-card">
                <div
                  className="myn-men-brand-media"
                  style={{ backgroundColor: deal.tone }}
                >
                  <img src={deal.image} alt={deal.brand} loading="lazy" />
                </div>
                <div className="myn-men-brand-body">
                  <strong className="myn-men-brand-name">{deal.brand}</strong>
                  <span className="myn-men-brand-offer">{deal.offerText}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 6. ShopEase Luxe (6 Dark Editorial Cards) */}
        <section className="myn-men-section">
          <h2 className="myn-men-section-title">ShopEase Luxe</h2>
          <div className="myn-men-luxe-grid">
            {MEN_LUXE_BRANDS.map((item) => (
              <Link key={item.id} to={item.to} className="myn-men-luxe-card">
                <img src={item.image} alt={item.brand} loading="lazy" />
                <div className="myn-men-luxe-overlay">
                  <span className="myn-men-luxe-kicker">ShopEase Luxe</span>
                  <strong className="myn-men-luxe-brand">{item.brand}</strong>
                  <span className="myn-men-luxe-tagline">{item.tagline}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 7. Trending Editorial Sections */}
        <EditorialSection
          title="Trending In Indian Wear"
          items={MEN_TRENDING_INDIAN_WEAR}
        />
        <EditorialSection
          title="Trending In Sports Wear"
          items={MEN_TRENDING_SPORTS_WEAR}
        />
        <EditorialSection
          title="Trending In Footwear"
          items={MEN_TRENDING_FOOTWEAR}
        />
        <EditorialSection
          title="Trending In Accessories"
          items={MEN_TRENDING_ACCESSORIES}
        />
      </div>

      {/* 8. Shared Fixed Right-Edge Collapsible Offer Sidebar */}
      <OfferSidebarBanner />
    </main>
  );
};

export default MenPage;