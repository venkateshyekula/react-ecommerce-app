import { buildProductFilterUrl } from "../utils/productFilterUrl";

import homeHeroImage from "../assets/home/home-hero.png";
import bedLinenImage from "../assets/home/bed-linen.png";
import furnishingsImage from "../assets/home/furnishings.png";
import artDecorImage from "../assets/home/art-decor.png";
import lampsLightingImage from "../assets/home/lamps-lighting.png";
import kitchenDiningImage from "../assets/home/kitchen-dining.png";
import bathImage from "../assets/home/bath.png";
import weddingChecklistImage from "../assets/home/wedding-checklist.png";
import seasonWhiteImage from "../assets/home/season-white.png";
import handcraftedImage from "../assets/home/handcrafted.png";

/* ==========================================================================
   Types
   ========================================================================== */

export interface HomeCategoryCard {
  id: string;
  title: string;
  image: string;
  alt: string;
  path: string;
}

export interface HomeSidebarGroup {
  id: string;
  heading: string;
  path?: string;
  links: Array<{
    label: string;
    path: string;
  }>;
}

export interface HomeInspirationCard {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  alt: string;
  path: string;
}

export interface HomeFeaturedBrand {
  id: string;
  name: string;
  tagline?: string;
  variant: "swayam" | "hm" | "spaces" | "mns" | "ddecor";
  path: string;
}

export interface HomePopularSearchLink {
  label: string;
  path: string;
}

export interface HomeSeoContent {
  heading: string;
  intro: string;
  subHeading: string;
  subIntro: string;
  items: string[];
  paragraphs: string[];
  closingHeading: string;
  closingBody: string;
}

/* ==========================================================================
   Hero Banner
   ========================================================================== */

export const HOME_HERO_BANNER = {
  image: homeHeroImage,
  alt: "Bright modern living room with neutral sofa, teal armchair, and minimalist wooden coffee table",
  heading: "YOUR HOME,\nWITH LOVE",
  subheading: "FURNISH IN STYLE",
  ctaLabel: "+ EXPLORE",
  path: buildProductFilterUrl({ category: "Home" }),
};

/* ==========================================================================
   Main 2x3 Category Cards ("NICE TO SEE YOU, COME ON IN!")
   ========================================================================== */

export const HOME_CATEGORY_CARDS: HomeCategoryCard[] = [
  {
    id: "bed-linen",
    title: "Bed Linen",
    image: bedLinenImage,
    alt: "Cozy bedroom with navy accent wall and patterned cotton bedsheet",
    path: buildProductFilterUrl({ category: "Home", searchText: "Bed" }),
  },
  {
    id: "furnishings",
    title: "Furnishings",
    image: furnishingsImage,
    alt: "Scandinavian grey sofa styled with botanical cushions and sage green throw",
    path: buildProductFilterUrl({ category: "Home", searchText: "Cushion" }),
  },
  {
    id: "art-decor",
    title: "Art & Decor",
    image: artDecorImage,
    alt: "Minimalist white table with botanical art print, reed diffuser, and glass lantern",
    path: buildProductFilterUrl({ category: "Home", searchText: "Decor" }),
  },
  {
    id: "lamps-lighting",
    title: "Lamps & Lighting",
    image: lampsLightingImage,
    alt: "Warm glowing pleated table lamp with bronze base on wooden bedside table",
    path: buildProductFilterUrl({ category: "Home", searchText: "Lamp" }),
  },
  {
    id: "kitchen-dining",
    title: "Kitchen & Dining",
    image: kitchenDiningImage,
    alt: "Hand-painted indigo blue and white ceramic teapot and matching tea cups set",
    path: buildProductFilterUrl({ category: "Home", searchText: "Kitchen" }),
  },
  {
    id: "bath",
    title: "Bath",
    image: bathImage,
    alt: "Folded pastel pink cotton bath towels with ceramic soap dispenser and seashells",
    path: buildProductFilterUrl({ category: "Home", searchText: "Bath" }),
  },
];

/* ==========================================================================
   Right Sidebar Directory Links
   ========================================================================== */

export const HOME_SIDEBAR_GROUPS: HomeSidebarGroup[] = [
  {
    id: "furnishings-bed-linen",
    heading: "Furnishings & Bed Linen",
    links: [
      { label: "Bed Sheets", path: buildProductFilterUrl({ category: "Home", searchText: "Bedsheet" }) },
      { label: "Bedding Sets & Bed Covers", path: buildProductFilterUrl({ category: "Home", searchText: "Bedding Set" }) },
      { label: "Blankets, Quilts & Dohars", path: buildProductFilterUrl({ category: "Home", searchText: "Blanket" }) },
      { label: "Pillows & Pillow Covers", path: buildProductFilterUrl({ category: "Home", searchText: "Pillow" }) },
      { label: "Cushions & Cushion Covers", path: buildProductFilterUrl({ category: "Home", searchText: "Cushion" }) },
      { label: "Curtains", path: buildProductFilterUrl({ category: "Home", searchText: "Curtain" }) },
      { label: "Mats & Dhurries", path: buildProductFilterUrl({ category: "Home", searchText: "Dhurrie" }) },
      { label: "Carpets", path: buildProductFilterUrl({ category: "Home", searchText: "Carpet" }) },
    ],
  },
  {
    id: "bath-bed-linen",
    heading: "Bath & Bed Linen",
    links: [
      { label: "Towels & Towel Sets", path: buildProductFilterUrl({ category: "Home", searchText: "Towel" }) },
      { label: "Bath Robes", path: buildProductFilterUrl({ category: "Home", searchText: "Bath Robe" }) },
      { label: "Bathroom Accessories", path: buildProductFilterUrl({ category: "Home", searchText: "Bathroom Accessories" }) },
      { label: "Shower Curtains", path: buildProductFilterUrl({ category: "Home", searchText: "Shower Curtain" }) },
      { label: "Bath Rugs", path: buildProductFilterUrl({ category: "Home", searchText: "Bath Rug" }) },
    ],
  },
  {
    id: "home-decor",
    heading: "Home Décor",
    links: [
      { label: "Pooja Essentials", path: buildProductFilterUrl({ category: "Home", searchText: "Pooja" }) },
      { label: "Laptop Table", path: buildProductFilterUrl({ category: "Home", searchText: "Laptop Table" }) },
      { label: "Ottomans", path: buildProductFilterUrl({ category: "Home", searchText: "Ottoman" }) },
      { label: "Artificial Flowers & Plants", path: buildProductFilterUrl({ category: "Home", searchText: "Plant" }) },
      { label: "Candles & Candle Holders", path: buildProductFilterUrl({ category: "Home", searchText: "Candle" }) },
      { label: "Clocks", path: buildProductFilterUrl({ category: "Home", searchText: "Clock" }) },
      { label: "Planters & Garden Accessories", path: buildProductFilterUrl({ category: "Home", searchText: "Planter" }) },
      { label: "Home Fragrances", path: buildProductFilterUrl({ category: "Home", searchText: "Diffuser" }) },
      { label: "Mirrors", path: buildProductFilterUrl({ category: "Home", searchText: "Mirror" }) },
      { label: "Wall Art", path: buildProductFilterUrl({ category: "Home", searchText: "Wall Art" }) },
      { label: "Wall Décor", path: buildProductFilterUrl({ category: "Home", searchText: "Wall" }) },
      { label: "Wall Shelves", path: buildProductFilterUrl({ category: "Home", searchText: "Wall Shelf" }) },
      { label: "Showpieces & Vases", path: buildProductFilterUrl({ category: "Home", searchText: "Vase" }) },
    ],
  },
  {
    id: "lamps-lighting",
    heading: "Lamps & Lighting",
    path: buildProductFilterUrl({ category: "Home", searchText: "Lamp" }),
    links: [
      { label: "Floor Lamps", path: buildProductFilterUrl({ category: "Home", searchText: "Floor Lamp" }) },
      { label: "Table Lamps", path: buildProductFilterUrl({ category: "Home", searchText: "Table Lamp" }) },
      { label: "Wall Lamp & String Lights", path: buildProductFilterUrl({ category: "Home", searchText: "String Light" }) },
      { label: "Bathroom Lights & Outdoor Lamps", path: buildProductFilterUrl({ category: "Home", searchText: "Outdoor Lamp" }) },
      { label: "Ceiling Lamps", path: buildProductFilterUrl({ category: "Home", searchText: "Ceiling Lamp" }) },
    ],
  },
  {
    id: "kitchen-table",
    heading: "Kitchen & Table",
    path: buildProductFilterUrl({ category: "Home", searchText: "Kitchen" }),
    links: [
      { label: "Dinnerware", path: buildProductFilterUrl({ category: "Home", searchText: "Dinnerware" }) },
      { label: "Cups & Mugs", path: buildProductFilterUrl({ category: "Home", searchText: "Mug" }) },
      { label: "Water Bottles", path: buildProductFilterUrl({ category: "Home", searchText: "Water Bottle" }) },
      { label: "Bakeware", path: buildProductFilterUrl({ category: "Home", searchText: "Bakeware" }) },
      { label: "Trays & Serveware", path: buildProductFilterUrl({ category: "Home", searchText: "Tray" }) },
      { label: "Bar & Drinkware", path: buildProductFilterUrl({ category: "Home", searchText: "Drinkware" }) },
      { label: "Cookware & Kitchen Tools", path: buildProductFilterUrl({ category: "Home", searchText: "Cookware" }) },
      { label: "Kitchen Storage", path: buildProductFilterUrl({ category: "Home", searchText: "Kitchen Storage" }) },
      { label: "Table Covers & Furnishings", path: buildProductFilterUrl({ category: "Home", searchText: "Table" }) },
    ],
  },
  {
    id: "storage-organisers",
    heading: "Storage & Organisers",
    links: [
      { label: "Organisers", path: buildProductFilterUrl({ category: "Home", searchText: "Organiser" }) },
      { label: "Hooks & Holders", path: buildProductFilterUrl({ category: "Home", searchText: "Holder" }) },
    ],
  },
];

/* ==========================================================================
   Trends to Take Home ("Get Inspired..")
   ========================================================================== */

export const HOME_INSPIRATION_CARDS: HomeInspirationCard[] = [
  {
    id: "wedding-checklist",
    title: "WEDDING CHECK-LIST",
    subtitle: "Drape It!",
    image: weddingChecklistImage,
    alt: "Ornate cream tufted bridal bed with sheer champagne canopy drapes",
    path: buildProductFilterUrl({ category: "Home", searchText: "Bridal" }),
  },
  {
    id: "season-white",
    title: "COLOUR OF THE SEASON - WHITE",
    subtitle: "Flaunt Now",
    image: seasonWhiteImage,
    alt: "All-white minimalist living room sofa with textured ivory throw and monochrome cushions",
    path: buildProductFilterUrl({ category: "Home", searchText: "White" }),
  },
  {
    id: "handcrafted",
    title: "HANDCRAFTED",
    subtitle: "Beautify Your Home",
    image: handcraftedImage,
    alt: "Hand-carved wooden owl bookends holding vintage hardcover books on walnut desk",
    path: buildProductFilterUrl({
      category: "Home",
      brands: ["ExclusiveLane", "RANGRAGE", "VarEesha", "eCraftIndia"],
    }),
  },
];

/* ==========================================================================
   Featured Brands
   ========================================================================== */

export const HOME_FEATURED_BRANDS: HomeFeaturedBrand[] = [
  {
    id: "swayam",
    name: "SWAYAM",
    tagline: "SOMETHING BEAUTIFUL",
    variant: "swayam",
    path: buildProductFilterUrl({ category: "Home", brands: ["SWAYAM"] }),
  },
  {
    id: "hm",
    name: "H&M",
    variant: "hm",
    path: buildProductFilterUrl({ category: "Home", brands: ["H&M"] }),
  },
  {
    id: "spaces",
    name: "SPACES",
    tagline: "BED • BATH • RUGS",
    variant: "spaces",
    path: buildProductFilterUrl({ category: "Home", brands: ["Spaces"] }),
  },
  {
    id: "marks-spencer",
    name: "MARKS & SPENCER",
    tagline: "LONDON",
    variant: "mns",
    path: buildProductFilterUrl({
      category: "Home",
      brands: ["Marks & Spencer"],
    }),
  },
  {
    id: "ddecor",
    name: "D'DECOR",
    tagline: "Live beautiful",
    variant: "ddecor",
    path: buildProductFilterUrl({ category: "Home", brands: ["D'Decor"] }),
  },
];

/* ==========================================================================
   Footer Popular Searches (Synced with Home & Living)
   ========================================================================== */

export const HOME_POPULAR_SEARCHES: HomePopularSearchLink[] = [
  { label: "Pillow", path: buildProductFilterUrl({ category: "Home", searchText: "Pillow" }) },
  { label: "Towels And Towel Sets", path: buildProductFilterUrl({ category: "Home", searchText: "Towel" }) },
  { label: "Bath Robes", path: buildProductFilterUrl({ category: "Home", searchText: "Bath Robe" }) },
  { label: "Bathroom Accessories", path: buildProductFilterUrl({ category: "Home", searchText: "Bathroom Accessories" }) },
  { label: "Bathroom Rugs", path: buildProductFilterUrl({ category: "Home", searchText: "Bath Rug" }) },
  { label: "Blankets", path: buildProductFilterUrl({ category: "Home", searchText: "Blanket" }) },
  { label: "Cushions", path: buildProductFilterUrl({ category: "Home", searchText: "Cushion" }) },
  { label: "Candles", path: buildProductFilterUrl({ category: "Home", searchText: "Candle" }) },
  { label: "Photo Frame", path: buildProductFilterUrl({ category: "Home", searchText: "Photo Frame" }) },
  { label: "Wall Art", path: buildProductFilterUrl({ category: "Home", searchText: "Wall Art" }) },
  { label: "Home Decor", path: buildProductFilterUrl({ category: "Home", searchText: "Decor" }) },
  { label: "Windchimes", path: buildProductFilterUrl({ category: "Home", searchText: "Windchime" }) },
  { label: "Wall Shelves", path: buildProductFilterUrl({ category: "Home", searchText: "Wall Shelf" }) },
  { label: "Wall Stickers & Decals", path: buildProductFilterUrl({ category: "Home", searchText: "Wall" }) },
  { label: "Candle Holder", path: buildProductFilterUrl({ category: "Home", searchText: "Candle Holder" }) },
  { label: "Bed Covers", path: buildProductFilterUrl({ category: "Home", searchText: "Bed Cover" }) },
  { label: "Coasters", path: buildProductFilterUrl({ category: "Home", searchText: "Coaster" }) },
  { label: "Home Furnishing", path: buildProductFilterUrl({ category: "Home" }) },
  { label: "Clock", path: buildProductFilterUrl({ category: "Home", searchText: "Clock" }) },
  { label: "Plants & Planters", path: buildProductFilterUrl({ category: "Home", searchText: "Plant" }) },
  { label: "Scented Candles", path: buildProductFilterUrl({ category: "Home", searchText: "Scented Candle" }) },
  { label: "Mirrors", path: buildProductFilterUrl({ category: "Home", searchText: "Mirror" }) },
  { label: "Wall Decor", path: buildProductFilterUrl({ category: "Home", searchText: "Wall" }) },
  { label: "Fountains", path: buildProductFilterUrl({ category: "Home", searchText: "Fountain" }) },
  { label: "Vases", path: buildProductFilterUrl({ category: "Home", searchText: "Vase" }) },
  { label: "Showpieces", path: buildProductFilterUrl({ category: "Home", searchText: "Showpiece" }) },
  { label: "Wall Lamps", path: buildProductFilterUrl({ category: "Home", searchText: "Wall Lamp" }) },
  { label: "Table Lamps", path: buildProductFilterUrl({ category: "Home", searchText: "Table Lamp" }) },
  { label: "Tableware", path: buildProductFilterUrl({ category: "Home", searchText: "Dinnerware" }) },
  { label: "Bar & Drinkware", path: buildProductFilterUrl({ category: "Home", searchText: "Drinkware" }) },
  { label: "Kitchen Storage", path: buildProductFilterUrl({ category: "Home", searchText: "Kitchen Storage" }) },
  { label: "Curtains", path: buildProductFilterUrl({ category: "Home", searchText: "Curtain" }) },
  { label: "Carpets", path: buildProductFilterUrl({ category: "Home", searchText: "Carpet" }) },
  { label: "Bed Sheets", path: buildProductFilterUrl({ category: "Home", searchText: "Bedsheet" }) },
  { label: "Doormats", path: buildProductFilterUrl({ category: "Home", searchText: "Door Mat" }) },
  { label: "Diwans", path: buildProductFilterUrl({ category: "Home", searchText: "Diwan" }) },
  { label: "Face Towels", path: buildProductFilterUrl({ category: "Home", searchText: "Face Towel" }) },
  { label: "Hand Towels", path: buildProductFilterUrl({ category: "Home", searchText: "Hand Towel" }) },
  { label: "Laundry Bags", path: buildProductFilterUrl({ category: "Home", searchText: "Laundry Bag" }) },
  { label: "Key Holders", path: buildProductFilterUrl({ category: "Home", searchText: "Key Holder" }) },
  { label: "Aroma Oil Diffusers", path: buildProductFilterUrl({ category: "Home", searchText: "Diffuser" }) },
  { label: "Bedding Sets", path: buildProductFilterUrl({ category: "Home", searchText: "Bedding Set" }) },
  { label: "Bins", path: buildProductFilterUrl({ category: "Home", searchText: "Bin" }) },
  { label: "Hooks & Holders", path: buildProductFilterUrl({ category: "Home", searchText: "Holder" }) },
  { label: "Cushion Covers", path: buildProductFilterUrl({ category: "Home", searchText: "Cushion Cover" }) },
  { label: "Pillow Covers", path: buildProductFilterUrl({ category: "Home", searchText: "Pillow Cover" }) },
  { label: "Table Placemats", path: buildProductFilterUrl({ category: "Home", searchText: "Placemat" }) },
  { label: "Table Covers", path: buildProductFilterUrl({ category: "Home", searchText: "Table Cover" }) },
  { label: "Runners", path: buildProductFilterUrl({ category: "Home", searchText: "Runner" }) },
  { label: "Water Bottle", path: buildProductFilterUrl({ category: "Home", searchText: "Water Bottle" }) },
];

/* ==========================================================================
   Footer SEO Content (Home & Living Storefront)
   ========================================================================== */

export const HOME_SEO_CONTENT: HomeSeoContent = {
  heading: "Home & Living Online Shopping At ShopEase",
  intro:
    "Refresh every corner of your space with ShopEase Home & Living. Explore curated furnishings, cotton bed linen, plush bath essentials, ambient lighting, artisanal wall decor, and functional kitchenware designed for modern Indian homes.",
  subHeading: "Everything You Need For Every Room",
  subIntro:
    "Browse thoughtfully organized collections from trusted home brands and handcrafted studios across every style and budget:",
  items: [
    "Bed Linen & Furnishings: Pure cotton bedsheets, quilted bed covers, bridal bedding sets, summer dohars, curtains, carpets, dhurries, and cushion covers.",
    "Bath & Spa Essentials: Hygro-cotton towels, bath robes, anti-skid bath rugs, shower curtains, and ceramic bathroom accessory sets.",
    "Home Décor & Fragrances: Wall art, silent analog clocks, mirrors, brass pooja essentials, artificial plants, reed diffusers, soy candles, and handcrafted showpieces.",
    "Lamps & Lighting: Sculptural floor lamps, bedside table lamps, ceiling chandeliers, and warm string curtain lights.",
    "Kitchen & Table: Hand-painted ceramic dinnerware, studio tea sets, wooden serving trays, glassware, bakeware, and airtight storage jars.",
    "Storage & Organisers: Woven rope bins, floating wall shelves, foldable laundry bags, and wooden key holders.",
  ],
  paragraphs: [
    "Compare fabrics, thread counts, GSM ratings, dimensions, discounts, and customer reviews before adding items to your cart.",
    "Enjoy streamlined doorstep delivery, transparent pricing, wallet and reward savings, and category-specific return eligibility across every Home & Living order.",
  ],
  closingHeading: "Curate A Home You Love",
  closingBody:
    "From timeless white minimalism and bridal bedroom drapes to handcrafted Indian accents from ExclusiveLane, RANGRAGE, VarEesha, and eCraftIndia, ShopEase makes upgrading your living space simple and rewarding.",
};