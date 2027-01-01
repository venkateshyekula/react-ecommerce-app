import { buildProductFilterUrl } from "../utils/productFilterUrl";

import heroChicDresses from "../assets/genz/hero-chic-dresses.png";
import heroCrispShirts from "../assets/genz/hero-crisp-shirts.png";
import heroAccessoriesEdit from "../assets/genz/hero-accessories-edit.png";
import heroEthnicFits from "../assets/genz/hero-ethnic-fits.png";
import heroJeansTrousers from "../assets/genz/hero-jeans-trousers.png";
import heroTopsTees from "../assets/genz/hero-tops-tees.png";
import heroFootwearEdit from "../assets/genz/hero-footwear-edit.png";
import dealAnalogWatches from "../assets/genz/analog-watches.png";
import dealBaggyJeans from "../assets/genz/baggy-jeans.png";
import dealBlockHeels from "../assets/genz/block-heels.png";
import dealCargoPants from "../assets/genz/cargo-pants.png";
import dealCropSweatshirts from "../assets/genz/crop-sweatshirts.png";
import dealCropTops from "../assets/genz/crop-tops.png";
import dealDenimJackets from "../assets/genz/denim-jackets.png";
import dealFlaredDresses from "../assets/genz/flared-dresses.png";
import dealGoldPlatedJewellery from "../assets/genz/gold-plated-jewellery.png";
import dealMiniSkirts from "../assets/genz/mini-skirts.png";
import dealOversizedTees from "../assets/genz/oversized-tees.png";
import dealResortShirts from "../assets/genz/resort-shirts.png";
import dealShortKurtis from "../assets/genz/short-kurtis.png";
import dealSlingBags from "../assets/genz/sling-bags.png";
import dealWhiteSneakers from "../assets/genz/white-sneakers.png";

/* ==========================================================================
   Types
   ========================================================================== */

export interface GenZHeroSlide {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  priceLabel: string;
  priceValue: string;
  ctaLabel: string;
  path: string;
  image?: string;
  alt: string;
  themeBg: string;
  themeAccent: string;
}

export interface GenZPromoBanner {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  codeLabel?: string;
  ctaLabel?: string;
  path: string;
  variant: "coupon" | "app";
}

export interface GenZDripDealCard {
  id: string;
  title: string;
  priceTag: string;
  path: string;
  image?: string;
  alt: string;
  placeholderBg: string;
  placeholderInk: string;
  categoryHint: string;
}

export interface GenZPopularSearchLink {
  label: string;
  path: string;
}

/* ==========================================================================
   Hero Carousel Slides (7 Slides)
   ========================================================================== */

export const GENZ_HERO_SLIDES: GenZHeroSlide[] = [
  {
    id: "chic-dresses",
    badge: "GENZ",
    title: "CHIC DRESSES",
    subtitle: "Fit & flare, bodycon & more",
    priceLabel: "UNDER",
    priceValue: "₹599",
    ctaLabel: "SHOP NOW >",
    path: buildProductFilterUrl({
      category: "Genz",
      searchText: "Dress",
      priceMax: 599,
    }),
    image: heroChicDresses,
    alt: "Two young women wearing floral mini and blush lace chic dresses",
    themeBg: "linear-gradient(120deg, #0b57c4 0%, #1565d8 52%, #0d47a1 100%)",
    themeAccent: "#d9ecff",
  },
  {
    id: "crisp-shirts",
    badge: "GENZ",
    title: "CRISP SHIRTS",
    subtitle: "Printed, textured & more",
    priceLabel: "UNDER",
    priceValue: "₹599",
    ctaLabel: "SHOP NOW >",
    path: buildProductFilterUrl({
      category: "Genz",
      searchText: "Shirt",
      priceMax: 599,
    }),
    image: heroCrispShirts,
    alt: "Two young men wearing navy button-up and sage textured overshirt",
    themeBg: "linear-gradient(120deg, #4b2a9d 0%, #6836c7 52%, #3c1f80 100%)",
    themeAccent: "#ede5ff",
  },
  {
    id: "accessories-edit",
    badge: "GENZ",
    title: "ACCESSORIES EDIT",
    subtitle: "Watches, slings & jewellery",
    priceLabel: "60–80% OFF",
    priceValue: "UNDER ₹1,500",
    ctaLabel: "SHOP NOW >",
    path: buildProductFilterUrl({
      category: "Genz",
      searchText: "Accessories",
      priceMax: 1500,
    }),
    image: heroAccessoriesEdit,
    alt: "Analog watch, quilted tan sling bag, and gold-plated jewellery on teal ribbed backdrop",
    themeBg: "linear-gradient(120deg, #0e6b6b 0%, #0db7af 55%, #084f4c 100%)",
    themeAccent: "#dffaf8",
  },
  {
    id: "ethnic-fits",
    badge: "GENZ",
    title: "ETHNIC FITS",
    subtitle: "Short kurtis, sets & more",
    priceLabel: "UNDER",
    priceValue: "₹700",
    ctaLabel: "SHOP NOW >",
    path: buildProductFilterUrl({
      category: "Genz",
      searchText: "Kurti",
      priceMax: 700,
    }),
    image: heroEthnicFits,
    alt: "Two South Asian women in embroidered short kurti and floral kurti set on berry ribbed backdrop",
    themeBg: "linear-gradient(120deg, #9d2449 0%, #c83260 55%, #731834 100%)",
    themeAccent: "#ffe4ec",
  },
  {
    id: "jeans-trousers",
    badge: "GENZ",
    title: "JEANS & TROUSERS",
    subtitle: "Baggy, wide-leg & cargo fits",
    priceLabel: "UNDER",
    priceValue: "₹799",
    ctaLabel: "SHOP NOW >",
    path: buildProductFilterUrl({
      category: "Genz",
      searchText: "Jeans",
      priceMax: 799,
    }),
    image: heroJeansTrousers,
    alt: "Two GenZ models wearing wide-leg baggy jeans and olive cargo pants on navy ribbed backdrop",
    themeBg: "linear-gradient(120deg, #1d3557 0%, #2c5282 55%, #16263d 100%)",
    themeAccent: "#e2edf8",
  },
  {
    id: "tops-tees",
    badge: "GENZ",
    title: "TOPS & TEES",
    subtitle: "Crop tops & oversized tees",
    priceLabel: "UNDER",
    priceValue: "₹299",
    ctaLabel: "SHOP NOW >",
    path: buildProductFilterUrl({
      category: "Genz",
      searchText: "Top",
      priceMax: 299,
    }),
    image: heroTopsTees,
    alt: "Two GenZ models in white ribbed halter crop top and sage oversized tee on terracotta ribbed backdrop",
    themeBg: "linear-gradient(120deg, #c2410c 0%, #e65c2e 55%, #9a3412 100%)",
    themeAccent: "#ffece5",
  },
  {
    id: "footwear-edit",
    badge: "GENZ",
    title: "FOOTWEAR",
    subtitle: "Heels, sneakers & flats",
    priceLabel: "UP TO 60% OFF",
    priceValue: "UNDER ₹1,000",
    ctaLabel: "SHOP NOW >",
    path: buildProductFilterUrl({
      category: "Genz",
      searchText: "Sneakers",
      priceMax: 1000,
    }),
    image: heroFootwearEdit,
    alt: "Chunky white sneakers and pastel mint strappy block heels on charcoal ribbed backdrop",
    themeBg: "linear-gradient(120deg, #1f2937 0%, #374151 55%, #111827 100%)",
    themeAccent: "#e5e7eb",
  },
];

/* ==========================================================================
   2-Column Promo Ticket Strip
   ========================================================================== */

export const GENZ_PROMO_BANNERS: GenZPromoBanner[] = [
  {
    id: "genz-first-order-coupon",
    eyebrow: "LIMITED DROP",
    title: "EXTRA 30% OFF",
    subtitle: "On your 1st order",
    codeLabel: "USE CODE: SEGENZ200",
    path: buildProductFilterUrl({
      category: "Genz",
      priceMax: 999,
    }),
    variant: "coupon",
  },
  {
    id: "genz-app-download",
    eyebrow: "GENZ",
    title: "DOWNLOAD",
    subtitle: "THE APP",
    ctaLabel: "GET IT NOW >",
    path: "/shop/genz",
    variant: "app",
  },
];

/* ==========================================================================
   Biggest Deals on Top Drips (15 Cards — 3x5 Grid)
   ========================================================================== */

export const GENZ_DRIP_DEALS: GenZDripDealCard[] = [
  {
    id: "analog-watches",
    title: "ANALOG WATCHES",
    priceTag: "UNDER ₹399",
    path: buildProductFilterUrl({
      category: "Genz",
      searchText: "Analog Watch",
      priceMax: 399,
    }),
    image: dealAnalogWatches,
    alt: "Sleek matte black minimalist analog watch on cool off-white surface",
    placeholderBg: "#f2f4f8",
    placeholderInk: "#28354a",
    categoryHint: "Timepieces",
  },
  {
    id: "baggy-jeans",
    title: "BAGGY JEANS",
    priceTag: "UNDER ₹799",
    path: buildProductFilterUrl({
      category: "Genz",
      searchText: "Baggy Jeans",
      priceMax: 799,
    }),
    image: dealBaggyJeans,
    alt: "Light-wash wide-leg baggy jeans styled with a cream tote bag",
    placeholderBg: "#eef4fa",
    placeholderInk: "#1d3d5c",
    categoryHint: "Denim",
  },
  {
    id: "block-heels",
    title: "BLOCK HEELS",
    priceTag: "UNDER ₹699",
    path: buildProductFilterUrl({
      category: "Genz",
      searchText: "Block Heels",
      priceMax: 699,
    }),
    image: dealBlockHeels,
    alt: "Pastel mint-green strappy block heel sandals",
    placeholderBg: "#edf8f5",
    placeholderInk: "#1e5b4e",
    categoryHint: "Footwear",
  },
  {
    id: "cargo-pants",
    title: "CARGO PANTS",
    priceTag: "UNDER ₹799",
    path: buildProductFilterUrl({
      category: "Genz",
      searchText: "Cargo Pants",
      priceMax: 799,
    }),
    image: dealCargoPants,
    alt: "Olive green wide-leg multi-pocket cargo pants styled with cream tank",
    placeholderBg: "#f3f4ef",
    placeholderInk: "#3f4632",
    categoryHint: "Bottoms",
  },
  {
    id: "crop-sweatshirts",
    title: "CROP SWEATSHIRTS",
    priceTag: "UNDER ₹799",
    path: buildProductFilterUrl({
      category: "Genz",
      searchText: "Crop Sweatshirt",
      priceMax: 799,
    }),
    image: dealCropSweatshirts,
    alt: "Pastel lavender fleece boxy crop sweatshirt",
    placeholderBg: "#f7f1f6",
    placeholderInk: "#5e2f52",
    categoryHint: "Winterwear",
  },
  {
    id: "crop-tops",
    title: "CROP TOPS",
    priceTag: "UNDER ₹299",
    path: buildProductFilterUrl({
      category: "Genz",
      searchText: "Crop Top",
      priceMax: 299,
    }),
    image: dealCropTops,
    alt: "Crisp white ribbed halter-neck crop top",
    placeholderBg: "#fff1f2",
    placeholderInk: "#7f1d2d",
    categoryHint: "Tops",
  },
  {
    id: "denim-jackets",
    title: "DENIM JACKETS",
    priceTag: "UNDER ₹999",
    path: buildProductFilterUrl({
      category: "Genz",
      searchText: "Denim Jacket",
      priceMax: 999,
    }),
    image: dealDenimJackets,
    alt: "Classic oversized light-medium wash blue denim jacket",
    placeholderBg: "#edf2f7",
    placeholderInk: "#263f59",
    categoryHint: "Outerwear",
  },
  {
    id: "flared-dresses",
    title: "FLARED DRESSES",
    priceTag: "UNDER ₹599",
    path: buildProductFilterUrl({
      category: "Genz",
      searchText: "Flared Dress",
      priceMax: 599,
    }),
    image: dealFlaredDresses,
    alt: "Pink and cream floral fit-and-flare midi dress",
    placeholderBg: "#fdf2f4",
    placeholderInk: "#7a2c40",
    categoryHint: "Dresses",
  },
  {
    id: "gold-plated-jewellery",
    title: "GOLD PLATED JEWELLERY",
    priceTag: "UNDER ₹299",
    path: buildProductFilterUrl({
      category: "Genz",
      searchText: "Gold Plated",
      priceMax: 299,
    }),
    image: dealGoldPlatedJewellery,
    alt: "Gold-plated chunky hoop earrings and layered chain necklace",
    placeholderBg: "#faf6ec",
    placeholderInk: "#6b4f1d",
    categoryHint: "Jewellery",
  },
  {
    id: "mini-skirts",
    title: "MINI SKIRTS",
    priceTag: "UNDER ₹599",
    path: buildProductFilterUrl({
      category: "Genz",
      searchText: "Mini Skirt",
      priceMax: 599,
    }),
    image: dealMiniSkirts,
    alt: "Black pleated tennis mini skirt",
    placeholderBg: "#f5f3f7",
    placeholderInk: "#433454",
    categoryHint: "Skirts",
  },
  {
    id: "oversized-tees",
    title: "OVERSIZED TEES",
    priceTag: "UNDER ₹299",
    path: buildProductFilterUrl({
      category: "Genz",
      searchText: "Oversized Tee",
      priceMax: 299,
    }),
    image: dealOversizedTees,
    alt: "Oversized sage-green heavyweight cotton drop-shoulder t-shirt",
    placeholderBg: "#f4f4f5",
    placeholderInk: "#27272a",
    categoryHint: "Streetwear",
  },
  {
    id: "resort-shirts",
    title: "RESORT SHIRTS",
    priceTag: "UNDER ₹699",
    path: buildProductFilterUrl({
      category: "Genz",
      searchText: "Resort Shirt",
      priceMax: 699,
    }),
    image: dealResortShirts,
    alt: "Ivory and muted teal botanical print Cuban collar resort shirt",
    placeholderBg: "#eef8f7",
    placeholderInk: "#115e59",
    categoryHint: "Shirts",
  },
  {
    id: "short-kurtis",
    title: "SHORT KURTIS",
    priceTag: "UNDER ₹299",
    path: buildProductFilterUrl({
      category: "Genz",
      searchText: "Short Kurti",
      priceMax: 299,
    }),
    image: dealShortKurtis,
    alt: "Pastel peach embroidered cotton short kurti styled with jeans",
    placeholderBg: "#fff5eb",
    placeholderInk: "#7c3f12",
    categoryHint: "Ethnic",
  },
  {
    id: "sling-bags",
    title: "SLING BAGS",
    priceTag: "UNDER ₹499",
    path: buildProductFilterUrl({
      category: "Genz",
      searchText: "Sling Bag",
      priceMax: 499,
    }),
    image: dealSlingBags,
    alt: "Quilted tan faux-leather mini sling bag with gold chain strap",
    placeholderBg: "#f5f2ef",
    placeholderInk: "#4a382c",
    categoryHint: "Bags",
  },
  {
    id: "white-sneakers",
    title: "WHITE SNEAKERS",
    priceTag: "UNDER ₹899",
    path: buildProductFilterUrl({
      category: "Genz",
      searchText: "White Sneakers",
      priceMax: 899,
    }),
    image: dealWhiteSneakers,
    alt: "Minimalist white chunky sneakers",
    placeholderBg: "#f5f5f6",
    placeholderInk: "#282c3f",
    categoryHint: "Footwear",
  },
];

/* ==========================================================================
   GenZ Popular Searches (from ShopGenz.txt, deduplicated)
   ========================================================================== */

export const GENZ_POPULAR_SEARCHES: GenZPopularSearchLink[] = [
  { label: "Dhotis", path: buildProductFilterUrl({ searchText: "Dhotis" }) },
  { label: "Salwar", path: buildProductFilterUrl({ searchText: "Salwar" }) },
  { label: "Partywear Sarees", path: buildProductFilterUrl({ searchText: "Partywear Sarees" }) },
  { label: "Ethnic Shoes", path: buildProductFilterUrl({ searchText: "Ethnic Shoes" }) },
  { label: "Anarkali Dresses", path: buildProductFilterUrl({ searchText: "Anarkali Dresses" }) },
  { label: "Mobile App", path: "/shop/genz" },
  { label: "Coats", path: buildProductFilterUrl({ searchText: "Coats" }) },
  { label: "Ethnic Jewellery", path: buildProductFilterUrl({ searchText: "Ethnic Jewellery" }) },
  { label: "Women Kurtas", path: buildProductFilterUrl({ category: "Women", searchText: "Kurta" }) },
  { label: "Kids Ethnic Wear", path: buildProductFilterUrl({ category: "Kids", searchText: "Ethnic" }) },
  { label: "Patiala", path: buildProductFilterUrl({ searchText: "Patiala" }) },
  { label: "Men Ethnic Wear", path: buildProductFilterUrl({ category: "Men", searchText: "Ethnic" }) },
  { label: "Men Kurtas", path: buildProductFilterUrl({ category: "Men", searchText: "Kurta" }) },
  { label: "Churidar Kurta", path: buildProductFilterUrl({ searchText: "Churidar Kurta" }) },
  { label: "Ethnic Wear", path: buildProductFilterUrl({ searchText: "Ethnic Wear" }) },
  { label: "Traditional Saree", path: buildProductFilterUrl({ searchText: "Traditional Saree" }) },
  { label: "Sarees", path: buildProductFilterUrl({ category: "Women", searchText: "Saree" }) },
  { label: "Kurtis", path: buildProductFilterUrl({ category: "Women", searchText: "Kurti" }) },
  { label: "Kurtas", path: buildProductFilterUrl({ searchText: "Kurta" }) },
  { label: "Dresses", path: buildProductFilterUrl({ searchText: "Dresses" }) },
  { label: "Anarkali", path: buildProductFilterUrl({ searchText: "Anarkali" }) },
  { label: "Kurta Pyjama", path: buildProductFilterUrl({ searchText: "Kurta Pyjama" }) },
  { label: "Salwar Suit", path: buildProductFilterUrl({ searchText: "Salwar Suit" }) },
  { label: "Lehenga Choli", path: buildProductFilterUrl({ searchText: "Lehenga Choli" }) },
  { label: "Saree Blouse", path: buildProductFilterUrl({ searchText: "Saree Blouse" }) },
  { label: "Bridal Sarees", path: buildProductFilterUrl({ searchText: "Bridal Sarees" }) },
  { label: "Lehenga Sarees", path: buildProductFilterUrl({ searchText: "Lehenga Sarees" }) },
  { label: "Silk Sarees", path: buildProductFilterUrl({ searchText: "Silk Sarees" }) },
  { label: "Cotton Kurtis", path: buildProductFilterUrl({ searchText: "Cotton Kurtis" }) },
  { label: "Designer Sarees", path: buildProductFilterUrl({ searchText: "Designer Sarees" }) },
  { label: "Salwar Kameez", path: buildProductFilterUrl({ searchText: "Salwar Kameez" }) },
  { label: "Georgette Sarees", path: buildProductFilterUrl({ searchText: "Georgette Sarees" }) },
  { label: "Adidas", path: buildProductFilterUrl({ brands: ["Adidas"] }) },
  { label: "Puma", path: buildProductFilterUrl({ brands: ["Puma"] }) },
  { label: "Fila", path: buildProductFilterUrl({ brands: ["Fila"] }) },
  { label: "Lee", path: buildProductFilterUrl({ brands: ["Lee"] }) },
  { label: "Wrangler", path: buildProductFilterUrl({ brands: ["Wrangler"] }) },
  { label: "Fastrack", path: buildProductFilterUrl({ brands: ["Fastrack"] }) },
  { label: "Nautica", path: buildProductFilterUrl({ brands: ["Nautica"] }) },
  { label: "Biba", path: buildProductFilterUrl({ brands: ["Biba"] }) },
  { label: "Fabindia", path: buildProductFilterUrl({ brands: ["Fabindia"] }) },
  { label: "Jeans", path: buildProductFilterUrl({ searchText: "Jeans" }) },
  { label: "Fabdeal", path: buildProductFilterUrl({ brands: ["Fabdeal"] }) },
  { label: "Cole Haan", path: buildProductFilterUrl({ brands: ["Cole Haan"] }) },
];