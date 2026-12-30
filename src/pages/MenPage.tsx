import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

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

type HeroTheme = "pink" | "teal" | "charcoal" | "sand";

const HERO_THEMES: HeroTheme[] = ["charcoal", "teal", "sand", "pink"];

const HERO_OFFERS: string[] = [
  "40–70% OFF",
  "30–60% OFF",
  "UP TO 55% OFF",
  "MIN. 40% OFF",
];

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
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);
  const [isCarouselPaused, setIsCarouselPaused] = useState<boolean>(false);
  const [isOfferSidebarOpen, setIsOfferSidebarOpen] = useState<boolean>(false);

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
                {MEN_HERO_SLIDES.map((slide, index) => {
                  const theme = HERO_THEMES[index % HERO_THEMES.length];
                  const offer = HERO_OFFERS[index % HERO_OFFERS.length];

                  return (
                    <div className="myn-men-carousel-slide" key={slide.id}>
                      <Link
                        to={slide.to}
                        className={`myn-men-hero-banner is-theme-${theme}`}
                        aria-label={`${slide.eyebrow} — ${offer}`}
                      >
                        <div className="myn-men-hero-media">
                          <img
                            src={slide.image}
                            alt={slide.imageAlt}
                            className="myn-men-hero-img"
                          />
                        </div>

                        <div className="myn-men-hero-copy">
                          <span className="myn-men-hero-tag">
                            {slide.eyebrow}
                          </span>
                          <h1 className="myn-men-hero-headline">
                            {slide.title}
                          </h1>
                          <div className="myn-men-hero-offer">{offer}</div>
                          <p className="myn-men-hero-subtext">
                            {slide.subtitle}
                          </p>
                          <span className="myn-men-hero-cta">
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
                        aria-label={`Show slide ${index + 1}: ${slide.eyebrow}`}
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

        {/* 2. Thin Horizontal Offer Strip Banner */}
        <section
          className="myn-men-promo-wrap"
          aria-label="Current offer for men"
        >
          <Link to="/products?gender=men" className="myn-men-promo-strip">
            <div className="myn-men-promo-strip-inner">
              <span className="myn-men-promo-strip-badge">FLAT ₹400 OFF</span>
              <span className="myn-men-promo-strip-text">
                On your first men&apos;s order above ₹1,999 — Use code{" "}
                <strong>SHOPEASE400</strong>
              </span>
              <span className="myn-men-promo-strip-action">
                SHOP NOW
                <ChevronRightIcon />
              </span>
            </div>
          </Link>
        </section>

        {/* 3. Biggest Deals On Top Brands */}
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
                  <span className="myn-men-brand-offer">{deal.offerText}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 4. Categories To Bag */}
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

        {/* 5. Explore Top Brands */}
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

        {/* 6. ShopEase Luxe */}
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

      {/* 8. Fixed Right-Edge Collapsible Special Discount Sidebar */}
      <aside
        className={`myn-men-offer-sidebar${
          isOfferSidebarOpen ? " is-expanded" : ""
        }`}
        aria-label="Special discount banner"
      >
        <button
          type="button"
          className="myn-men-offer-sidebar-handle"
          aria-expanded={isOfferSidebarOpen}
          onClick={() => setIsOfferSidebarOpen((prev) => !prev)}
        >
          <span
            className={`myn-men-offer-sidebar-arrow${
              isOfferSidebarOpen ? " is-open" : ""
            }`}
            aria-hidden="true"
          />
          <span className="myn-men-offer-sidebar-label">UPTO ₹400 OFF</span>
        </button>

        {isOfferSidebarOpen ? (
          <div className="myn-men-offer-sidebar-panel">
            <p className="myn-men-offer-sidebar-eyebrow">
              AVAILABLE ON FIRST ORDER
            </p>
            <h5 className="myn-men-offer-sidebar-title">UPTO ₹400 OFF</h5>
            <div className="myn-men-offer-sidebar-code-row">
              <span>Coupon Code:</span>
              <strong>SHOPEASE400</strong>
            </div>
            <Link
              to="/products?gender=men"
              className="myn-men-offer-sidebar-cta"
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

export default MenPage;
