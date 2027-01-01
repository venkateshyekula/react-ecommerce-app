import { buildProductFilterUrl } from "../utils/productFilterUrl";

export interface BeautyPopularSearchLink {
  label: string;
  path: string;
}

export interface BeautyPriceListItem {
  label: string;
  price: number;
  path: string;
}

export interface BeautySeoBrandHighlight {
  name: string;
  description: string;
}

export interface BeautySeoFaq {
  question: string;
  answer: string;
}

export interface BeautySeoContent {
  heading: string;
  intro: string;
  subHeading: string;
  subIntro: string;
  items: string[];
  topBrandsHeading?: string;
  topBrandsIntro?: string;
  topBrands?: BeautySeoBrandHighlight[];
  paragraphs: string[];
  closingHeading: string;
  closingBody: string;
  faqs?: BeautySeoFaq[];
}

/* ==========================================================================
   Personal Care Price List (rendered on /shop/beauty & /shop/personal-care)
   ========================================================================== */

export const BEAUTY_PRICE_LIST_UPDATED_ON = "01/01/2027";

export const BEAUTY_PRICE_LIST: BeautyPriceListItem[] = [
  {
    label: "Maybelline New York Colossal Bold Liner - Black - 3ml",
    price: 207,
    path: buildProductFilterUrl({
      category: "Beauty",
      searchText: "Colossal Bold Liner",
    }),
  },
  {
    label: "Blue Heaven Set of 11 Bridal Makeup Kit - 45.55ml + 40.2gm",
    price: 391,
    path: buildProductFilterUrl({
      category: "Beauty",
      searchText: "Bridal Makeup Kit",
    }),
  },
  {
    label: "Minimalist 2% Salicylic Acid Face Wash With LHA - 100 ml",
    price: 269,
    path: buildProductFilterUrl({
      category: "Beauty",
      searchText: "Minimalist 2% Salicylic Acid Face Wash",
    }),
  },
  {
    label: "Cetaphil Derma Gentle Skin Cleanser With Pro-Vitamin B5 & B3 - 118 ml",
    price: 413,
    path: buildProductFilterUrl({
      category: "Beauty",
      searchText: "Gentle Skin Cleanser",
    }),
  },
  {
    label: "Gillette Venus Simply Venus Pink Hair Removal for Women - 5 Razors",
    price: 327,
    path: buildProductFilterUrl({
      category: "Beauty",
      searchText: "Simply Venus",
    }),
  },
  {
    label: "LOreal Professionnel Absolut Repair Mask For Dry Hair with Protein & Omega-9 - 250ml",
    price: 899,
    path: buildProductFilterUrl({
      category: "Beauty",
      searchText: "Absolut Repair Hair Mask",
    }),
  },
  {
    label: "Neze Set Of 4 Long Lasting Nail Polish - 7 ml Each - Nude Brown-Taupe-Mauve Purple",
    price: 268,
    path: buildProductFilterUrl({
      category: "Beauty",
      searchText: "4Pcs Nail Polish",
    }),
  },
  {
    label: "FACES CANADA Weightless Stay Matte Compact SPF20 with Vitamin E & Shea Butter - Natural 02",
    price: 151,
    path: buildProductFilterUrl({
      category: "Beauty",
      searchText: "SPF 20 Compact Natural 02",
    }),
  },
  {
    label: "Beauty of Joseon Korean Sun Relief Set Of 2 Rice + Probiotics SPF 50+ PA++++ - 10ml Each",
    price: 700,
    path: buildProductFilterUrl({
      category: "Beauty",
      searchText: "Sun Relief Probiotics",
    }),
  },
  {
    label: "RENEE Midnight Mini Kohl Pencil - 0.8 g - Black",
    price: 259,
    path: buildProductFilterUrl({
      category: "Beauty",
      searchText: "Midnight Mini Kohl Pencil",
    }),
  },
];

/* ==========================================================================
   Popular Searches (exact order from reference, mapped to ShopEase filters)
   ========================================================================== */

export const BEAUTY_POPULAR_SEARCHES: BeautyPopularSearchLink[] = [
  { label: "Kajal", path: buildProductFilterUrl({ category: "Beauty", searchText: "Kajal" }) },
  { label: "M.A.C Lipstick", path: buildProductFilterUrl({ category: "Beauty", brands: ["M.A.C"], searchText: "Lipstick" }) },
  { label: "Skin Care", path: buildProductFilterUrl({ category: "Beauty", searchText: "Skin Care" }) },
  { label: "Long Lasting Lipstick", path: buildProductFilterUrl({ category: "Beauty", searchText: "Lipstick" }) },
  { label: "Body Lotion", path: buildProductFilterUrl({ category: "Beauty", searchText: "Body Lotion" }) },
  { label: "Liquid Lipstick", path: buildProductFilterUrl({ category: "Beauty", searchText: "Liquid Lipstick" }) },
  { label: "Online Shopping", path: "/products" },
  { label: "Men Online Shopping", path: "/shop/men" },
  { label: "Women Online Shopping", path: "/shop/women" },
  { label: "Home Furnishing", path: "/shop/home-living" },
  { label: "Highlighter", path: buildProductFilterUrl({ category: "Beauty", searchText: "Highlighter" }) },
  { label: "Eye Makeup", path: buildProductFilterUrl({ category: "Beauty", searchText: "Eye" }) },
  { label: "Makeup Kit", path: buildProductFilterUrl({ category: "Beauty", searchText: "Makeup Kit" }) },
  { label: "Lipstick", path: buildProductFilterUrl({ category: "Beauty", searchText: "Lipstick" }) },
  { label: "Lakme Lipstick", path: buildProductFilterUrl({ category: "Beauty", brands: ["Lakme"], searchText: "Lipstick" }) },
  { label: "Lip Balm", path: buildProductFilterUrl({ category: "Beauty", searchText: "Lip Balm" }) },
  { label: "MAC Eyeliner", path: buildProductFilterUrl({ category: "Beauty", brands: ["M.A.C"], searchText: "Eyeliner" }) },
  { label: "Eyeshadow", path: buildProductFilterUrl({ category: "Beauty", searchText: "Eyeshadow" }) },
  { label: "Concealer", path: buildProductFilterUrl({ category: "Beauty", searchText: "Concealer" }) },
  { label: "Nude Lipstick", path: buildProductFilterUrl({ category: "Beauty", searchText: "Nude Lipstick" }) },
  { label: "Matte Lipstick", path: buildProductFilterUrl({ category: "Beauty", searchText: "Matte Lipstick" }) },
  { label: "Blush", path: buildProductFilterUrl({ category: "Beauty", searchText: "Blush" }) },
  { label: "Maybelline Lipstick", path: buildProductFilterUrl({ category: "Beauty", brands: ["Maybelline"], searchText: "Lipstick" }) },
  { label: "Eyeliner", path: buildProductFilterUrl({ category: "Beauty", searchText: "Eyeliner" }) },
  { label: "Foundation", path: buildProductFilterUrl({ category: "Beauty", searchText: "Foundation" }) },
  { label: "Nail Polish", path: buildProductFilterUrl({ category: "Beauty", searchText: "Nail Polish" }) },
  { label: "Makeup", path: buildProductFilterUrl({ category: "Beauty", searchText: "Makeup" }) },
  { label: "Cosmetics", path: buildProductFilterUrl({ category: "Beauty" }) },
  { label: "Hair Colour", path: buildProductFilterUrl({ category: "Beauty", searchText: "Hair Color" }) },
  { label: "Lakme Products", path: buildProductFilterUrl({ category: "Beauty", brands: ["Lakme"] }) },
  { label: "Perfume", path: buildProductFilterUrl({ category: "Beauty", searchText: "Perfume" }) },
  { label: "Loreal Shampoo", path: buildProductFilterUrl({ category: "Beauty", brands: ["LOreal"], searchText: "Shampoo" }) },
  { label: "Cleanser", path: buildProductFilterUrl({ category: "Beauty", searchText: "Cleanser" }) },
  { label: "Makeup Remover", path: buildProductFilterUrl({ category: "Beauty", searchText: "Remover" }) },
  { label: "Lakme Foundation", path: buildProductFilterUrl({ category: "Beauty", brands: ["Lakme"], searchText: "Foundation" }) },
  { label: "Hair Care", path: buildProductFilterUrl({ category: "Beauty", searchText: "Hair" }) },
  { label: "Face Wash", path: buildProductFilterUrl({ category: "Beauty", searchText: "Face Wash" }) },
  { label: "Matte Nail Polish", path: buildProductFilterUrl({ category: "Beauty", searchText: "Nail Polish" }) },
  { label: "Colorbar Nail Polish", path: buildProductFilterUrl({ category: "Beauty", searchText: "Colorbar" }) },
  { label: "Lakme Nail Polish", path: buildProductFilterUrl({ category: "Beauty", brands: ["Lakme"], searchText: "Nail Polish" }) },
  { label: "Mascara", path: buildProductFilterUrl({ category: "Beauty", searchText: "Mascara" }) },
  { label: "Brown Lipstick", path: buildProductFilterUrl({ category: "Beauty", searchText: "Brown Lipstick" }) },
  { label: "Orange Lipstick", path: buildProductFilterUrl({ category: "Beauty", searchText: "Orange Lipstick" }) },
  { label: "Pink Lipstick", path: buildProductFilterUrl({ category: "Beauty", searchText: "Pink Lipstick" }) },
  { label: "Purple Lipstick", path: buildProductFilterUrl({ category: "Beauty", searchText: "Purple Lipstick" }) },
  { label: "Red Lipstick", path: buildProductFilterUrl({ category: "Beauty", searchText: "Red Lipstick" }) },
  { label: "Lip Gloss", path: buildProductFilterUrl({ category: "Beauty", searchText: "Lip Gloss" }) },
  { label: "Lip Liner", path: buildProductFilterUrl({ category: "Beauty", searchText: "Lip Liner" }) },
  { label: "Lip Care", path: buildProductFilterUrl({ category: "Beauty", searchText: "Lip Balm" }) },
  { label: "Lakme Lip Gloss", path: buildProductFilterUrl({ category: "Beauty", brands: ["Lakme"], searchText: "Lip Gloss" }) },
];

/* ==========================================================================
   SEO Content & FAQs (adapted from reference for ShopEase)
   ========================================================================== */

export const BEAUTY_SEO_CONTENT: BeautySeoContent = {
  heading: "Self-Care Starts Here: Personal Care Picks from ShopEase",
  intro:
    "Skincare once meant sourcing ingredients separately and mixing remedies at home. Today, modern personal care makes daily wellness effortless. ShopEase brings together global favourites and trusted homegrown labels across perfumes, sunscreens, haircare, grooming tools, and makeup tailored for diverse skin types and everyday routines.",
  subHeading: "Explore Our Personal Care Range",
  subIntro:
    "Here is our curated range of personal care and beauty essentials online for men and women:",
  items: [
    "Face and Body Care: Formulated with skin-friendly actives like hyaluronic acid and niacinamide, spanning hydrating gel moisturisers, oil-control cleansers, repair masks, anti-pigmentation serums, body washes, and daily SPF protection.",
    "Hair Care: Cleanse, nourish, and style from root to tip with sulphate-free shampoos, repairing conditioners, scalp detox tonics, growth serums, and nourishing oils enriched with rosemary, amla, and biotin.",
    "Beauty Staples: Build bold festive looks or a subtle everyday glow with full-coverage foundations, blendable concealers, waterproof eyeliners, kajals, nail paints, and long-wear lipstick shades enriched with vitamin E and shea butter.",
  ],
  topBrandsHeading: "Discover the Top Brands Available on ShopEase",
  topBrandsIntro:
    "Our unique product line-up features top personal care brands. Here are a few beauty and skin care labels that stand out:",
  topBrands: [
    {
      name: "Lakme",
      description:
        "Established in 1952, Lakme instantly transformed beauty in India, blending European styling with local sensibility. ShopEase celebrates its long-wear lipstick, skin fusion foundation, and waterproof eyeliners, trusted for quality and performance.",
    },
    {
      name: "Nivea",
      description:
        "With 130 years of legacy, this iconic brand was once a complete grooming kit for Indians. Discover the best personal care lotions, moisturising lip balm, scrubs, and deodorants for men and women right on ShopEase. If you prefer sustainable and eco-friendly variants, Nivea is the one.",
    },
    {
      name: "Dove",
      description:
        "Dove is known for its top-quality personal care products that are gentle on the skin. From creamy body moisturisers and bathing soap bars to shampoos for various hair concerns, we have their bestsellers! Plus, their products are certified by PETA and are cruelty-free.",
    },
  ],
  paragraphs: [
    "Use ShopEase filters for bundles, pack sizes, brands, discount range, price, and country of origin to quickly narrow down the best formulations for your routine.",
    "Shop 100% authentic skin, hair, and beauty essentials with doorstep delivery, transparent tax-inclusive pricing, coupon savings, and reward benefits on every qualifying order.",
  ],
  closingHeading: "Buy Personal Care Products on ShopEase",
  closingBody:
    "Whether you are refreshing your daily skincare regimen with Minimalist, CeraVe, Cetaphil, or Plum, upgrading haircare with LOreal and Pilgrim, or discovering fragrances and makeup from Maybelline, Marks & Spencer, and WishCare, ShopEase delivers genuine personal care straight to your door.",
  faqs: [
    {
      question: "Are the personal care products on ShopEase genuine?",
      answer:
        "Yes. Every personal care and beauty listing on ShopEase is sourced from verified sellers and official brand stores with quality checks before dispatch.",
    },
    {
      question: "Can I find organic or natural personal care products on ShopEase?",
      answer:
        "Yes. Browse botanical and ayurvedic labels such as Forest Essentials, Kama Ayurveda, Mamaearth, and Pilgrim for natural and plant-inspired formulations across skin and hair care.",
    },
  ],
};