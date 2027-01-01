import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import OfferSidebarBanner from "../components/common/OfferSidebarBanner";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

import {
  WOMEN_BIGGEST_BRAND_DEALS,
  WOMEN_CATEGORIES_TO_BAG,
  WOMEN_EXPLORE_TOP_BRANDS,
  WOMEN_HERO_SLIDES,
  WOMEN_TRENDING_ACCESSORIES,
  WOMEN_TRENDING_FOOTWEAR,
  WOMEN_TRENDING_INDIAN,
  WOMEN_TRENDING_SPORTS,
  WOMEN_TRENDING_WESTERN,
  type WomenEditorialCard,
} from "../data/womenPageData";

import "./WomenPage.css";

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

/* ==========================================================================
   Credit Card Graphic Icon
   ========================================================================== */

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
  items: WomenEditorialCard[];
}

const EditorialSection = ({ title, items }: EditorialSectionProps) => (
  <section className="myn-women-section">
    <h2 className="myn-women-section-title">{title}</h2>
    <div className="myn-women-editorial-grid">
      {items.map((item) => (
        <Link key={item.id} to={item.to} className="myn-women-editorial-card">
          <div className="myn-women-editorial-media">
            <img src={item.image} alt={item.title} loading="lazy" />
            {item.badge ? (
              <span className="myn-women-badge">{item.badge}</span>
            ) : null}
          </div>
          <div className="myn-women-editorial-body">
            <h3>{item.title}</h3>
            <p>{item.subtitle}</p>
            <span className="myn-women-explore-link">+ Explore</span>
          </div>
        </Link>
      ))}
    </div>
  </section>
);

const WomenPage = () => {
  useDocumentTitle(
    "Online Shopping for Women — Fashion, Ethnic & Footwear | ShopEase",
  );

  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);
  const [isCarouselPaused, setIsCarouselPaused] = useState<boolean>(false);

  const slideCount = WOMEN_HERO_SLIDES.length;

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
    <main className="myn-women-page">
      <div className="myn-women-inner">
        {/* 1. Full-Bleed Split-Panel Hero Carousel (10 Slides) */}
        <section
          className="myn-women-hero-section"
          aria-label="Women featured collections"
          onMouseEnter={() => setIsCarouselPaused(true)}
          onMouseLeave={() => setIsCarouselPaused(false)}
        >
          <div className="myn-women-carousel">
            <div className="myn-women-carousel-viewport">
              <div
                className="myn-women-carousel-track"
                style={{
                  transform: `translate3d(-${activeSlideIndex * 100}%, 0, 0)`,
                }}
              >
                {WOMEN_HERO_SLIDES.map((slide) => (
                  <div
                    key={slide.id}
                    className="myn-women-hero-slide"
                    style={{ backgroundColor: slide.panelTone }}
                  >
                    <Link to={slide.to} className="myn-women-hero-media">
                      <img
                        src={slide.image}
                        alt={slide.imageAlt}
                        loading="lazy"
                      />
                    </Link>
                    <div className="myn-women-hero-panel">
                      <span className="myn-women-hero-brand">
                        {slide.brandTag}
                      </span>
                      <span className="myn-women-hero-eyebrow">
                        {slide.eyebrow}
                      </span>
                      <h1 className="myn-women-hero-title">{slide.title}</h1>
                      <p className="myn-women-hero-subtitle">
                        {slide.subtitle}
                      </p>
                      <strong className="myn-women-hero-offer">
                        {slide.offer}
                      </strong>
                      <Link to={slide.to} className="myn-women-hero-cta">
                        {slide.ctaLabel}
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              className="myn-women-carousel-arrow myn-women-carousel-arrow-prev"
              onClick={showPreviousSlide}
              aria-label="Previous slide"
            >
              <ChevronLeftIcon />
            </button>
            <button
              type="button"
              className="myn-women-carousel-arrow myn-women-carousel-arrow-next"
              onClick={showNextSlide}
              aria-label="Next slide"
            >
              <ChevronRightIcon />
            </button>

            <div className="myn-women-carousel-dots" role="tablist">
              {WOMEN_HERO_SLIDES.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={index === activeSlideIndex}
                  aria-label={`Go to slide ${index + 1}: ${slide.title}`}
                  className={`myn-women-carousel-dot ${
                    index === activeSlideIndex ? "is-active" : ""
                  }`}
                  onClick={() => setActiveSlideIndex(index)}
                />
              ))}
            </div>
          </div>
        </section>

        {/* 2. Outlined Credit Card / Cashback Strip Banner */}

        <section
          className="myn-women-cashback-wrap"
          aria-label="ShopEase Women fashion savings offer"
        >
          <Link
            to="/credit-card/apply"
            className="myn-women-cashback-banner"
          >
            {/* Credit Card Illustration */}

            <div className="myn-women-cashback-cards" aria-hidden="true">
              <CardGraphicIcon />
            </div>

            {/* Vertical Divider */}

            <span className="myn-women-cashback-divider" aria-hidden="true" />

            {/* Offer Details */}

            <div className="myn-women-cashback-copy">
              <p className="myn-women-cashback-title">
                Get Extra 7.5% Instant Savings*
              </p>

              <p className="myn-women-cashback-subtitle">
                On Women&apos;s Fashion with ShopEase Rewards
              </p>
            </div>

            {/* Call to Action */}

            <span className="myn-women-cashback-cta">
              Apply Now
              <span className="myn-women-cashback-cta-arrow" aria-hidden="true">
                <ChevronRightIcon />
              </span>
            </span>

            {/* Terms & Conditions */}

            <span className="myn-women-cashback-tnc">*T&amp;C Apply</span>
          </Link>
        </section>

        {/* 3. Biggest Deals On Top Brands (5 x 2 Grid) */}
        <section className="myn-women-section">
          <h2 className="myn-women-section-title">
            Biggest Deals On Top Brands
          </h2>
          <div className="myn-women-brand-deals-grid">
            {WOMEN_BIGGEST_BRAND_DEALS.map((deal) => (
              <Link
                key={deal.id}
                to={deal.to}
                className="myn-women-deal-card"
                style={{ backgroundColor: deal.tone }}
              >
                <div className="myn-women-deal-media">
                  <img src={deal.image} alt={deal.brand} loading="lazy" />
                </div>
                <div className="myn-women-deal-body">
                  <strong className="myn-women-deal-brand">{deal.brand}</strong>
                  <span className="myn-women-deal-offer">{deal.offerText}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 4. Categories To Bag (6 Circular Cards) */}
        <section className="myn-women-section">
          <h2 className="myn-women-section-title">Categories To Bag</h2>
          <div className="myn-women-cat-circle-grid">
            {WOMEN_CATEGORIES_TO_BAG.map((cat) => (
              <Link
                key={cat.id}
                to={cat.to}
                className="myn-women-cat-circle-card"
              >
                <div
                  className="myn-women-cat-circle-media"
                  style={{ backgroundColor: cat.tone }}
                >
                  <img src={cat.image} alt={cat.label} loading="lazy" />
                </div>
                <span className="myn-women-cat-circle-label">{cat.label}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* 5. Explore Top Brands (5-Column Row) */}
        <section className="myn-women-section">
          <h2 className="myn-women-section-title">Explore Top Brands</h2>
          <div className="myn-women-top-brands-grid">
            {WOMEN_EXPLORE_TOP_BRANDS.map((item) => (
              <Link
                key={item.id}
                to={item.to}
                className="myn-women-deal-card"
                style={{ backgroundColor: item.tone }}
              >
                <div className="myn-women-deal-media">
                  <img src={item.image} alt={item.brand} loading="lazy" />
                </div>
                <div className="myn-women-deal-body">
                  <strong className="myn-women-deal-brand">{item.brand}</strong>
                  <span className="myn-women-deal-offer">{item.offerText}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 6. Five Trending Editorial Rows */}
        <EditorialSection
          title="Trending In Western Wear"
          items={WOMEN_TRENDING_WESTERN}
        />
        <EditorialSection
          title="Trending In Indian Wear"
          items={WOMEN_TRENDING_INDIAN}
        />
        <EditorialSection
          title="Trending In Sports Wear"
          items={WOMEN_TRENDING_SPORTS}
        />
        <EditorialSection
          title="Trending In Footwear"
          items={WOMEN_TRENDING_FOOTWEAR}
        />
        <EditorialSection
          title="Trending In Accessories"
          items={WOMEN_TRENDING_ACCESSORIES}
        />
      </div>

      {/* 7. Shared Fixed Right-Edge Collapsible Offer Sidebar */}
      <OfferSidebarBanner />
    </main>
  );
};

export default WomenPage;
