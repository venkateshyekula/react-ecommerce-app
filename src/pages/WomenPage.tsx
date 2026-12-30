import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  WOMEN_BIGGEST_DEALS,
  WOMEN_CATEGORIES_TO_BAG,
  WOMEN_HERO_SLIDES,
  WOMEN_TOP_BRANDS,
  WOMEN_TRENDING_ACCESSORIES,
  WOMEN_TRENDING_FOOTWEAR,
  WOMEN_TRENDING_INDIAN,
  WOMEN_TRENDING_SPORTS,
  WOMEN_TRENDING_WESTERN,
} from "../data/womenPageData";

import "./WomenPage.css";

const HERO_AUTOPLAY_MS = 5000;

type HeroTheme = "pink" | "teal" | "charcoal" | "sand";

const HERO_THEMES: HeroTheme[] = ["pink", "sand", "charcoal", "teal"];

const HERO_OFFERS: string[] = [
  "50–70% OFF",
  "40–65% OFF",
  "UP TO 60% OFF",
  "MIN. 45% OFF",
];

const ChevronLeftIcon = () => (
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
    <path d="M15 18l-6-6 6-6" />
  </svg>
);

const ChevronRightIcon = () => (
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
    <path d="M9 18l6-6-6-6" />
  </svg>
);

const WomenPage = () => {
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);
  const [isCarouselPaused, setIsCarouselPaused] = useState<boolean>(false);
  const [isOfferSidebarOpen, setIsOfferSidebarOpen] = useState<boolean>(false);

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
        {/* 1. Full-Bleed Split-Panel Hero Carousel */}
        <section
          className="myn-women-hero-section"
          aria-label="Women featured offers"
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
                {WOMEN_HERO_SLIDES.map((slide, index) => {
                  const theme = HERO_THEMES[index % HERO_THEMES.length];
                  const offer = HERO_OFFERS[index % HERO_OFFERS.length];

                  return (
                    <div className="myn-women-carousel-slide" key={slide.id}>
                      <Link
                        to={slide.path}
                        className={`myn-women-hero-banner is-theme-${theme}`}
                        aria-label={`${slide.tag} — ${offer}`}
                      >
                        <div className="myn-women-hero-media">
                          <img
                            src={slide.image}
                            alt={slide.alt}
                            className="myn-women-hero-img"
                          />
                        </div>

                        <div className="myn-women-hero-copy">
                          <span className="myn-women-hero-tag">
                            {slide.tag}
                          </span>
                          <h1 className="myn-women-hero-headline">
                            {slide.title}
                          </h1>
                          <div className="myn-women-hero-offer">{offer}</div>
                          <p className="myn-women-hero-subtext">
                            {slide.subtitle}
                          </p>
                          <span className="myn-women-hero-cta">
                            {slide.ctaLabel
                              ? `+ ${slide.ctaLabel}`
                              : "+ EXPLORE"}
                          </span>
                        </div>
                      </Link>
                    </div>
                  );
                })}
              </div>

              {slideCount > 1 ? (
                <>
                  <button
                    type="button"
                    className="myn-women-carousel-nav is-prev"
                    onClick={showPreviousSlide}
                    aria-label="Previous slide"
                  >
                    <ChevronLeftIcon />
                  </button>

                  <button
                    type="button"
                    className="myn-women-carousel-nav is-next"
                    onClick={showNextSlide}
                    aria-label="Next slide"
                  >
                    <ChevronRightIcon />
                  </button>
                </>
              ) : null}
            </div>

            {slideCount > 1 ? (
              <ul
                className="myn-women-carousel-dots"
                role="group"
                aria-label="Hero slides"
              >
                {WOMEN_HERO_SLIDES.map((slide, idx) => {
                  const isActive = idx === activeSlideIndex;

                  return (
                    <li key={slide.id} className={isActive ? "is-active" : ""}>
                      <button
                        type="button"
                        aria-pressed={isActive}
                        aria-label={`Slide ${idx + 1}: ${slide.title}`}
                        onClick={() => setActiveSlideIndex(idx)}
                      />
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>
        </section>

        {/* 2. Thin Horizontal Offer Strip Banner */}
        <section
          className="myn-women-promo-wrap"
          aria-label="Current offer for women"
        >
          <Link to="/products?gender=women" className="myn-women-promo-strip">
            <div className="myn-women-promo-strip-inner">
              <span className="myn-women-promo-strip-badge">FLAT ₹400 OFF</span>
              <span className="myn-women-promo-strip-text">
                On your first women&apos;s order above ₹1,999 — Use code{" "}
                <strong>SHOPEASE400</strong>
              </span>
              <span className="myn-women-promo-strip-action">
                SHOP NOW
                <ChevronRightIcon />
              </span>
            </div>
          </Link>
        </section>

        {/* 3. Biggest Deals On Top Brands */}
        <section className="myn-women-section">
          <h2 className="myn-women-section-title">
            BIGGEST DEALS ON TOP BRANDS
          </h2>
          <div className="myn-women-grid-4">
            {WOMEN_BIGGEST_DEALS.map((deal) => (
              <Link
                to={deal.path}
                key={deal.id}
                className="myn-women-deal-card"
              >
                <div className="myn-women-deal-img-wrap">
                  <img src={deal.image} alt={deal.brand} loading="lazy" />
                </div>
                <div className="myn-women-deal-meta">
                  <span className="myn-women-deal-brand">{deal.brand}</span>
                  <span className="myn-women-deal-offer">{deal.offer}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 4. Categories To Bag */}
        <section className="myn-women-section">
          <h2 className="myn-women-section-title">CATEGORIES TO BAG</h2>
          <div className="myn-women-grid-6">
            {WOMEN_CATEGORIES_TO_BAG.map((cat) => (
              <Link to={cat.path} key={cat.id} className="myn-women-cat-card">
                <div className="myn-women-cat-circle">
                  <img src={cat.image} alt={cat.label} loading="lazy" />
                </div>
                <span className="myn-women-cat-label">{cat.label}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* 5. Explore Top Brands */}
        <section className="myn-women-section">
          <h2 className="myn-women-section-title">EXPLORE TOP BRANDS</h2>
          <div className="myn-women-grid-5">
            {WOMEN_TOP_BRANDS.map((brand) => (
              <Link
                to={brand.path}
                key={brand.id}
                className="myn-women-deal-card"
              >
                <div className="myn-women-deal-img-wrap">
                  <img src={brand.image} alt={brand.brand} loading="lazy" />
                </div>
                <div className="myn-women-deal-meta">
                  <span className="myn-women-deal-brand">{brand.brand}</span>
                  <span className="myn-women-deal-offer">{brand.offer}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 6. Editorial Sections */}
        {[
          { title: "TRENDING IN WESTERN WEAR", items: WOMEN_TRENDING_WESTERN },
          { title: "TRENDING IN INDIAN WEAR", items: WOMEN_TRENDING_INDIAN },
          { title: "TRENDING IN SPORTS WEAR", items: WOMEN_TRENDING_SPORTS },
          { title: "TRENDING IN FOOTWEAR", items: WOMEN_TRENDING_FOOTWEAR },
          {
            title: "TRENDING IN ACCESSORIES",
            items: WOMEN_TRENDING_ACCESSORIES,
          },
        ].map((section) => (
          <section className="myn-women-section" key={section.title}>
            <h2 className="myn-women-section-title">{section.title}</h2>
            <div className="myn-women-grid-5">
              {section.items.map((item) => (
                <Link
                  to={item.path}
                  key={item.id}
                  className="myn-women-editorial-card"
                >
                  <div className="myn-women-editorial-img-wrap">
                    <img src={item.image} alt={item.title} loading="lazy" />
                    {item.badge ? (
                      <span className="myn-women-editorial-badge">
                        {item.badge}
                      </span>
                    ) : null}
                  </div>
                  <div className="myn-women-editorial-body">
                    <h3>{item.title}</h3>
                    <p>{item.subtitle}</p>
                    <span className="myn-women-editorial-link">+ EXPLORE</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* 7. Fixed Right-Edge Collapsible Special Discount Sidebar */}
      <aside
        className={`myn-women-offer-sidebar${
          isOfferSidebarOpen ? " is-expanded" : ""
        }`}
        aria-label="Special discount banner"
      >
        <button
          type="button"
          className="myn-women-offer-sidebar-handle"
          aria-expanded={isOfferSidebarOpen}
          onClick={() => setIsOfferSidebarOpen((prev) => !prev)}
        >
          <span
            className={`myn-women-offer-sidebar-arrow${
              isOfferSidebarOpen ? " is-open" : ""
            }`}
            aria-hidden="true"
          />
          <span className="myn-women-offer-sidebar-label">UPTO ₹400 OFF</span>
        </button>

        {isOfferSidebarOpen ? (
          <div className="myn-women-offer-sidebar-panel">
            <p className="myn-women-offer-sidebar-eyebrow">
              AVAILABLE ON FIRST ORDER
            </p>
            <h5 className="myn-women-offer-sidebar-title">UPTO ₹400 OFF</h5>
            <div className="myn-women-offer-sidebar-code-row">
              <span>Coupon Code:</span>
              <strong>SHOPEASE400</strong>
            </div>
            <Link
              to="/products?gender=women"
              className="myn-women-offer-sidebar-cta"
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

export default WomenPage;
