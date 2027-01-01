import heroWomenDresses from "../assets/women/hero-women-dresses.png";
import heroWomenSarees from "../assets/women/hero-women-sarees.png";
import heroWomenWatches from "../assets/women/hero-women-watches.png";
import heroWomenFormalFootwear from "../assets/women/hero-women-formal-footwear.png";
import heroWomenStaycation from "../assets/women/hero-women-staycation.png";
import heroWomenLoungewear from "../assets/women/hero-women-loungewear.png";
import heroWomenSangria from "../assets/women/hero-women-sangria.png";
import heroWomenTopsTees from "../assets/women/hero-women-tops-tees.png";
import heroWomenCasualShoes from "../assets/women/hero-women-casual-shoes.png";
import heroWomenDressberry from "../assets/women/hero-women-dressberry.png";

import dealBiba from "../assets/women/deal-biba.png";
import dealW from "../assets/women/deal-w.png";
import dealMarksSpencer from "../assets/women/deal-marks-spencer.png";
import dealVeroModa from "../assets/women/deal-vero-moda.png";
import dealOnly from "../assets/women/deal-only.png";
import dealForever21 from "../assets/women/deal-forever21.png";
import dealLevis from "../assets/women/deal-levis.png";
import dealGap from "../assets/women/deal-gap.png";
import dealNike from "../assets/women/deal-nike.png";
import dealPuma from "../assets/women/deal-puma.png";

import catKurtas from "../assets/women/cat-kurtas.png";
import catSarees from "../assets/women/cat-sarees.png";
import catDresses from "../assets/women/cat-dresses.png";
import catFlatsHeels from "../assets/women/cat-flats-heels.png";
import catHandbags from "../assets/women/cat-handbags.png";
import catShorts from "../assets/women/cat-shorts.png";

import topOnly from "../assets/women/top-only.png";
import topAnouk from "../assets/women/top-anouk.png";
import topMac from "../assets/women/top-mac.png";
import topWEthnic from "../assets/women/top-w-ethnic.png";
import topHm from "../assets/women/top-hm.png";

import westMossMelange from "../assets/women/west-moss-melange.png";
import westModBlocking from "../assets/women/west-mod-blocking.png";
import westRedTops from "../assets/women/west-red-tops.png";
import westDailyTees from "../assets/women/west-daily-tees.png";
import westEcoFriendly from "../assets/women/west-eco-friendly.png";

import indPrintParadise from "../assets/women/ind-print-paradise.png";
import indRegalMustard from "../assets/women/ind-regal-mustard.png";
import indFusionW from "../assets/women/ind-fusion-w.png";
import indKurtaBiba from "../assets/women/ind-kurta-biba.png";
import indSummerEthnic from "../assets/women/ind-summer-ethnic.png";

import sportSkechers from "../assets/women/sport-skechers.png";
import sportUnderArmour from "../assets/women/sport-under-armour.png";
import sportJoggers from "../assets/women/sport-joggers.png";
import sportAthleisure from "../assets/women/sport-athleisure.png";
import sportRunningShoes from "../assets/women/sport-running-shoes.png";

import footPrintedSneakers from "../assets/women/foot-printed-sneakers.png";
import footEverydayClassics from "../assets/women/foot-everyday-classics.png";
import footColorblocked from "../assets/women/foot-colorblocked.png";
import footRocia from "../assets/women/foot-rocia.png";
import footComfort from "../assets/women/foot-comfort.png";

import accImittire from "../assets/women/acc-imittire.png";
import accMangalsutra from "../assets/women/acc-mangalsutra.png";
import accHandcrafted from "../assets/women/acc-handcrafted.png";
import accRoseGoldWatches from "../assets/women/acc-rose-gold-watches.png";
import accWhiteWatches from "../assets/women/acc-white-watches.png";

import { buildProductFilterUrl } from "../utils/productFilterUrl";

export interface WomenHeroSlide {
  id: string;
  brandTag: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  offer: string;
  ctaLabel: string;
  to: string;
  image: string;
  imageAlt: string;
  panelTone: string;
}

export interface WomenBrandDealCard {
  id: string;
  brand: string;
  offerText: string;
  image: string;
  to: string;
  tone: string;
}

export interface WomenCategoryCircleCard {
  id: string;
  label: string;
  image: string;
  to: string;
  tone: string;
}

export interface WomenEditorialCard {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  to: string;
  badge?: string;
}

export const WOMEN_HERO_SLIDES: WomenHeroSlide[] = [
  {
    id: "women-dresses",
    brandTag: "ShopEase Women",
    eyebrow: "Summer Edit",
    title: "DRESSES",
    subtitle: "Eyelet sundresses, wrap midis & breezy silhouettes for warm days.",
    offer: "Min. 50% Off",
    ctaLabel: "+ Explore",
    to: buildProductFilterUrl({
      title: "Women Dresses",
      category: "Women",
      categories: ["Dresses"],
      discount: "ABOVE_50",
    }),
    image: heroWomenDresses,
    imageAlt: "Woman wearing white eyelet summer dress with floral bucket hat holding ice cream",
    panelTone: "#fff5f4",
  },
  {
    id: "women-sarees",
    brandTag: "Suta & More",
    eyebrow: "Ethnic Drapes",
    title: "SAREES",
    subtitle: "Handcrafted silk, cotton & festive weaves in joyful hues.",
    offer: "Up To 35% Off",
    ctaLabel: "+ Explore",
    to: buildProductFilterUrl({
      title: "Women Sarees",
      category: "Women",
      categories: ["Sarees"],
    }),
    image: heroWomenSarees,
    imageAlt: "Two smiling women dressed in magenta and royal blue silk sarees",
    panelTone: "#fdf7f2",
  },
  {
    id: "women-watches",
    brandTag: "Tommy Hilfiger · Fossil",
    eyebrow: "Timepieces",
    title: "Premium Collection",
    subtitle: "Rose-gold dials, skeleton watches & sleek leather straps.",
    offer: "Up To 50% Off",
    ctaLabel: "+ Explore",
    to: buildProductFilterUrl({
      title: "Women Premium Watches",
      category: "Women",
      categories: ["Watches"],
      discount: "ABOVE_20",
    }),
    image: heroWomenWatches,
    imageAlt: "Luxury rose-gold skeleton wristwatch on dark reflective panels",
    panelTone: "#f5f5f7",
  },
  {
    id: "women-formal-footwear",
    brandTag: "Allen Solly · Carlton London",
    eyebrow: "Work & Events",
    title: "Formal Footwear",
    subtitle: "Pointed-toe pumps, low block heels & polished office loafers.",
    offer: "Up To 70% Off",
    ctaLabel: "+ Explore",
    to: buildProductFilterUrl({
      title: "Women Formal Footwear",
      category: "Women",
      categories: ["Flats & Heels"],
    }),
    image: heroWomenFormalFootwear,
    imageAlt: "Black pointed-toe formal kitten heel pumps on blush pink background",
    panelTone: "#fdf2f4",
  },
  {
    id: "women-staycation",
    brandTag: "ShopEase Edit",
    eyebrow: "Relaxed Living",
    title: "STAYCATION ESSENTIALS",
    subtitle: "Soft knitwear, airy co-ords & easy silhouettes for slow weekends.",
    offer: "Up To 70% Off",
    ctaLabel: "+ Explore",
    to: buildProductFilterUrl({
      title: "Women Staycation Essentials",
      category: "Women",
      categories: ["Loungewear", "Tops & Tees"],
    }),
    image: heroWomenStaycation,
    imageAlt: "Smiling woman in cozy cream knit cardigan painting ceramic pottery",
    panelTone: "#f4f6f1",
  },
  {
    id: "women-loungewear",
    brandTag: "Marks & Spencer · Clovia",
    eyebrow: "Home Comfort",
    title: "LOUNGEWEAR",
    subtitle: "Satin pyjama sets, breathable cotton tees & relaxed nightwear.",
    offer: "Up To 70% Off",
    ctaLabel: "+ Explore",
    to: buildProductFilterUrl({
      title: "Women Loungewear",
      category: "Women",
      categories: ["Loungewear"],
    }),
    image: heroWomenLoungewear,
    imageAlt: "Laughing woman in red printed satin pyjama set holding a retro phone",
    panelTone: "#fff5f5",
  },
  {
    id: "women-sangria",
    brandTag: "SANGRIA",
    eyebrow: "Festive Heritage",
    title: "SANGRIA",
    subtitle: "Embroidered kurta sets & pastel ethnic silhouettes made to shine.",
    offer: "Kurtas & Sets Min. 60% Off",
    ctaLabel: "+ Explore",
    to: buildProductFilterUrl({
      title: "Sangria Kurtas & Sets",
      category: "Women",
      categories: ["Kurtas & Sets"],
      brands: ["Sangria"],
    }),
    image: heroWomenSangria,
    imageAlt: "Two women in sage green embroidered kurta sets in a heritage palace courtyard",
    panelTone: "#f2f6f4",
  },
  {
    id: "women-tops-tees",
    brandTag: "H&M · ONLY",
    eyebrow: "Everyday Staples",
    title: "TOPS & TEES",
    subtitle: "Smocked blouses, crisp tees & effortless mix-and-match basics.",
    offer: "Starting ₹399",
    ctaLabel: "+ Explore",
    to: buildProductFilterUrl({
      title: "Women Tops & Tees",
      category: "Women",
      categories: ["Tops & Tees"],
    }),
    image: heroWomenTopsTees,
    imageAlt: "Smiling woman wearing a mint green smocked puff-sleeve top and denim jeans",
    panelTone: "#f3f7f6",
  },
  {
    id: "women-casual-shoes",
    brandTag: "Red Tape · Skechers",
    eyebrow: "On The Move",
    title: "Casual & Sports Shoes",
    subtitle: "Featherlight knit slip-ons & cushioned sneakers for daily miles.",
    offer: "Min. 30% Off",
    ctaLabel: "+ Explore",
    to: buildProductFilterUrl({
      title: "Women Casual & Sports Shoes",
      category: "Women",
      categories: ["Sneakers", "Sports Shoes"],
    }),
    image: heroWomenCasualShoes,
    imageAlt: "Coral pink knit slip-on sneakers on bright yellow metal step",
    panelTone: "#fff8eb",
  },
  {
    id: "women-dressberry",
    brandTag: "DRESSBERRY",
    eyebrow: "Evening Glamour",
    title: "DRESSBERRY",
    subtitle: "Metallic party dresses, satin midis & statement evening looks.",
    offer: "50–70% Off",
    ctaLabel: "+ Explore",
    to: buildProductFilterUrl({
      title: "Dressberry Party Wear",
      category: "Women",
      categories: ["Dresses"],
      brands: ["Dressberry"],
    }),
    image: heroWomenDressberry,
    imageAlt: "Two glamorous women wearing metallic champagne and gold party dresses",
    panelTone: "#fdf3f6",
  },
];

export const WOMEN_BIGGEST_BRAND_DEALS: WomenBrandDealCard[] = [
  {
    id: "deal-biba",
    brand: "BIBA",
    offerText: "30–60% Off",
    image: dealBiba,
    to: buildProductFilterUrl({ title: "BIBA Women", category: "Women", brands: ["BIBA"] }),
    tone: "#fdf6f4",
  },
  {
    id: "deal-w",
    brand: "W",
    offerText: "30–60% Off",
    image: dealW,
    to: buildProductFilterUrl({ title: "W for Woman", category: "Women", brands: ["W"] }),
    tone: "#f3f6f2",
  },
  {
    id: "deal-ms",
    brand: "MARKS & SPENCER",
    offerText: "Up To 60% Off",
    image: dealMarksSpencer,
    to: buildProductFilterUrl({
      title: "Marks & Spencer Women",
      category: "Women",
      brands: ["Marks & Spencer"],
    }),
    tone: "#f4f6f7",
  },
  {
    id: "deal-vero-moda",
    brand: "VERO MODA",
    offerText: "Min. 50% Off",
    image: dealVeroModa,
    to: buildProductFilterUrl({
      title: "Vero Moda Women",
      category: "Women",
      brands: ["Vero Moda"],
    }),
    tone: "#fff3f3",
  },
  {
    id: "deal-only",
    brand: "ONLY",
    offerText: "Min. 50% Off",
    image: dealOnly,
    to: buildProductFilterUrl({ title: "ONLY Women", category: "Women", brands: ["ONLY"] }),
    tone: "#f3f4f8",
  },
  {
    id: "deal-forever21",
    brand: "FOREVER 21",
    offerText: "Up To 60% Off",
    image: dealForever21,
    to: buildProductFilterUrl({
      title: "Forever 21 Women",
      category: "Women",
      brands: ["Forever 21"],
    }),
    tone: "#fdf4f2",
  },
  {
    id: "deal-levis",
    brand: "Levi's",
    offerText: "Min. 30% Off",
    image: dealLevis,
    to: buildProductFilterUrl({ title: "Levi's Women", category: "Women", brands: ["Levi's"] }),
    tone: "#f5f6f8",
  },
  {
    id: "deal-gap",
    brand: "GAP",
    offerText: "30–60% Off",
    image: dealGap,
    to: buildProductFilterUrl({ title: "GAP Women", category: "Women", brands: ["GAP"] }),
    tone: "#f7f5f0",
  },
  {
    id: "deal-nike",
    brand: "NIKE",
    offerText: "Up To 50% Off",
    image: dealNike,
    to: buildProductFilterUrl({ title: "Nike Women", category: "Women", brands: ["Nike"] }),
    tone: "#f4f6f8",
  },
  {
    id: "deal-puma",
    brand: "PUMA",
    offerText: "30–70% Off",
    image: dealPuma,
    to: buildProductFilterUrl({ title: "Puma Women", category: "Women", brands: ["Puma"] }),
    tone: "#f5f2fa",
  },
];

export const WOMEN_CATEGORIES_TO_BAG: WomenCategoryCircleCard[] = [
  {
    id: "cat-kurtas",
    label: "Kurtas & Kurta Sets",
    image: catKurtas,
    to: buildProductFilterUrl({
      title: "Women Kurtas & Kurta Sets",
      category: "Women",
      categories: ["Kurtas & Sets"],
    }),
    tone: "#fdeff2",
  },
  {
    id: "cat-sarees",
    label: "Sarees",
    image: catSarees,
    to: buildProductFilterUrl({
      title: "Women Sarees",
      category: "Women",
      categories: ["Sarees"],
    }),
    tone: "#f6eef8",
  },
  {
    id: "cat-dresses",
    label: "Dresses",
    image: catDresses,
    to: buildProductFilterUrl({
      title: "Women Dresses",
      category: "Women",
      categories: ["Dresses"],
    }),
    tone: "#fff2ee",
  },
  {
    id: "cat-flats-heels",
    label: "Flats & Heels",
    image: catFlatsHeels,
    to: buildProductFilterUrl({
      title: "Women Flats & Heels",
      category: "Women",
      categories: ["Flats & Heels"],
    }),
    tone: "#fdf1f5",
  },
  {
    id: "cat-handbags",
    label: "Handbags",
    image: catHandbags,
    to: buildProductFilterUrl({
      title: "Women Handbags",
      category: "Women",
      categories: ["Handbags"],
    }),
    tone: "#fff9e6",
  },
  {
    id: "cat-shorts",
    label: "Shorts",
    image: catShorts,
    to: buildProductFilterUrl({
      title: "Women Shorts",
      category: "Women",
      categories: ["Shorts"],
    }),
    tone: "#f3f0fa",
  },
];

export const WOMEN_EXPLORE_TOP_BRANDS: WomenBrandDealCard[] = [
  {
    id: "top-only",
    brand: "ONLY",
    offerText: "Up To 60% Off",
    image: topOnly,
    to: buildProductFilterUrl({ title: "ONLY Denim & Casuals", category: "Women", brands: ["ONLY"] }),
    tone: "#f6f7f9",
  },
  {
    id: "top-anouk",
    brand: "anouk",
    offerText: "40–60% Off",
    image: topAnouk,
    to: buildProductFilterUrl({ title: "Anouk Ethnic", category: "Women", brands: ["Anouk"] }),
    tone: "#f9f3ea",
  },
  {
    id: "top-mac",
    brand: "M·A·C",
    offerText: "Starting At ₹1050",
    image: topMac,
    to: buildProductFilterUrl({ title: "Beauty & Cosmetics", category: "Women", categories: ["Beauty"] }),
    tone: "#f4f2f2",
  },
  {
    id: "top-w",
    brand: "W",
    offerText: "Up To 40% Off",
    image: topWEthnic,
    to: buildProductFilterUrl({ title: "W Festive Edit", category: "Women", brands: ["W"] }),
    tone: "#f1f6f5",
  },
  {
    id: "top-hm",
    brand: "H&M",
    offerText: "Starting At ₹399",
    image: topHm,
    to: buildProductFilterUrl({ title: "H&M Women", category: "Women", brands: ["H&M"] }),
    tone: "#fdf5f0",
  },
];

export const WOMEN_TRENDING_WESTERN: WomenEditorialCard[] = [
  {
    id: "west-moss",
    title: "Moss & Melange",
    subtitle: "The colours of this season",
    image: westMossMelange,
    to: buildProductFilterUrl({
      title: "Moss & Melange Dresses",
      category: "Women",
      categories: ["Dresses"],
    }),
  },
  {
    id: "west-mod-block",
    title: "Mod Blocking",
    subtitle: "Your effortless day-to-night look",
    image: westModBlocking,
    to: buildProductFilterUrl({
      title: "Mod Blocking Tops",
      category: "Women",
      categories: ["Tops & Tees"],
    }),
  },
  {
    id: "west-red-tops",
    title: "Red Tops & Tees",
    subtitle: "The unofficial symbol of all things bold",
    image: westRedTops,
    to: buildProductFilterUrl({
      title: "Red Tops & Tees",
      category: "Women",
      categories: ["Tops & Tees"],
    }),
  },
  {
    id: "west-daily-tees",
    title: "Smart Daily Wear Tees",
    subtitle: "Something new for every day",
    image: westDailyTees,
    badge: "BESTSELLER",
    to: buildProductFilterUrl({
      title: "Smart Daily Wear Tees",
      category: "Women",
      categories: ["Tops & Tees"],
    }),
  },
  {
    id: "west-eco",
    title: "Eco-Friendly Styles",
    subtitle: "When ethics meet aesthetics",
    image: westEcoFriendly,
    to: buildProductFilterUrl({
      title: "Eco-Friendly Bottomwear",
      category: "Women",
      categories: ["Trousers", "Jeans"],
    }),
  },
];

export const WOMEN_TRENDING_INDIAN: WomenEditorialCard[] = [
  {
    id: "ind-print",
    title: "Print Paradise",
    subtitle: "For that extra serving of drama",
    image: indPrintParadise,
    to: buildProductFilterUrl({
      title: "Printed Kurtas",
      category: "Women",
      categories: ["Kurtas & Sets"],
    }),
  },
  {
    id: "ind-mustard",
    title: "Regal Mustard",
    subtitle: "The colour of classy",
    image: indRegalMustard,
    to: buildProductFilterUrl({
      title: "Festive Mustard Kurtas",
      category: "Women",
      categories: ["Kurtas & Sets"],
    }),
  },
  {
    id: "ind-fusion",
    title: "Fusion Dresses From W",
    subtitle: "Easy silhouettes with festive flair",
    image: indFusionW,
    to: buildProductFilterUrl({
      title: "Fusion Ethnic Dresses",
      category: "Women",
      categories: ["Dresses", "Kurtas & Sets"],
      brands: ["W"],
    }),
  },
  {
    id: "ind-biba",
    title: "Kurta Sets By BIBA",
    subtitle: "We've found you the perfect match",
    image: indKurtaBiba,
    badge: "BESTSELLER",
    to: buildProductFilterUrl({
      title: "BIBA Kurta Sets",
      category: "Women",
      categories: ["Kurtas & Sets"],
      brands: ["BIBA"],
    }),
  },
  {
    id: "ind-summer",
    title: "Summer-Ready Ethnic",
    subtitle: "Breezy dresses fit for sunny days",
    image: indSummerEthnic,
    to: buildProductFilterUrl({
      title: "Summer Ethnic Dresses",
      category: "Women",
      categories: ["Kurtas & Sets", "Dresses"],
    }),
  },
];

export const WOMEN_TRENDING_SPORTS: WomenEditorialCard[] = [
  {
    id: "sport-skechers",
    title: "Skechers Go Walk Range",
    subtitle: "Sunset walks encouraged",
    image: sportSkechers,
    to: buildProductFilterUrl({
      title: "Skechers Walking Shoes",
      category: "Women",
      categories: ["Sports Shoes"],
      brands: ["Skechers"],
    }),
  },
  {
    id: "sport-ua",
    title: "Under Armour Styles",
    subtitle: "When practical pairs with sleek",
    image: sportUnderArmour,
    to: buildProductFilterUrl({
      title: "Women Activewear",
      category: "Women",
      categories: ["Activewear"],
    }),
  },
  {
    id: "sport-joggers",
    title: "Joggers By Under Armour",
    subtitle: "A perfect pick for daily movement",
    image: sportJoggers,
    to: buildProductFilterUrl({
      title: "Women Joggers & Track Pants",
      category: "Women",
      categories: ["Activewear"],
    }),
  },
  {
    id: "sport-athleisure",
    title: "Athleisure Apparel",
    subtitle: "Built for studio sessions & beyond",
    image: sportAthleisure,
    to: buildProductFilterUrl({
      title: "Women Athleisure",
      category: "Women",
      categories: ["Activewear"],
    }),
  },
  {
    id: "sport-running",
    title: "Running Shoes",
    subtitle: "Sprint, in style!",
    image: sportRunningShoes,
    to: buildProductFilterUrl({
      title: "Women Running Shoes",
      category: "Women",
      categories: ["Sports Shoes"],
    }),
  },
];

export const WOMEN_TRENDING_FOOTWEAR: WomenEditorialCard[] = [
  {
    id: "foot-printed",
    title: "Printed Sneakers For Women",
    subtitle: "There's no 'sneak'ing past these!",
    image: footPrintedSneakers,
    to: buildProductFilterUrl({
      title: "Printed Sneakers",
      category: "Women",
      categories: ["Sneakers"],
    }),
  },
  {
    id: "foot-everyday",
    title: "Everyday Classics",
    subtitle: "Easy styles for elevated everydays",
    image: footEverydayClassics,
    to: buildProductFilterUrl({
      title: "Everyday Flat Sandals",
      category: "Women",
      categories: ["Flats & Heels"],
    }),
  },
  {
    id: "foot-colorblock",
    title: "Colorblocked Sneakers",
    subtitle: "Block out the monotones with these",
    image: footColorblocked,
    to: buildProductFilterUrl({
      title: "Colorblocked Sneakers",
      category: "Women",
      categories: ["Sneakers"],
    }),
  },
  {
    id: "foot-rocia",
    title: "Women's Footwear By Rocia",
    subtitle: "A little casual, a little glam",
    image: footRocia,
    badge: "BESTSELLER",
    to: buildProductFilterUrl({
      title: "Rocia Formal Footwear",
      category: "Women",
      categories: ["Flats & Heels"],
    }),
  },
  {
    id: "foot-comfort",
    title: "Comfort Footwear",
    subtitle: "Easy to wear & pull off",
    image: footComfort,
    to: buildProductFilterUrl({
      title: "Comfort Flats & Mules",
      category: "Women",
      categories: ["Flats & Heels"],
    }),
  },
];

export const WOMEN_TRENDING_ACCESSORIES: WomenEditorialCard[] = [
  {
    id: "acc-imittire",
    title: "Best Of Imittire",
    subtitle: "Grand jewellery that's sure to turn heads",
    image: accImittire,
    to: buildProductFilterUrl({
      title: "Statement Earrings & Jewellery",
      category: "Women",
      categories: ["Jewellery"],
    }),
  },
  {
    id: "acc-mangalsutra",
    title: "The Mangalsutra Collection",
    subtitle: "A stylish symbol of a lifelong bond",
    image: accMangalsutra,
    to: buildProductFilterUrl({
      title: "Mangalsutra Collection",
      category: "Women",
      categories: ["Jewellery"],
    }),
  },
  {
    id: "acc-handcrafted",
    title: "Handcrafted Jewellery",
    subtitle: "A personal touch to every special piece",
    image: accHandcrafted,
    to: buildProductFilterUrl({
      title: "Handcrafted Oxidized Jewellery",
      category: "Women",
      categories: ["Jewellery"],
    }),
  },
  {
    id: "acc-rose-gold",
    title: "Rose Gold Watches",
    subtitle: "A classic that's always in style",
    image: accRoseGoldWatches,
    badge: "BESTSELLER",
    to: buildProductFilterUrl({
      title: "Rose Gold Watches",
      category: "Women",
      categories: ["Watches"],
    }),
  },
  {
    id: "acc-white",
    title: "White Watches",
    subtitle: "A classic in every sense of the word",
    image: accWhiteWatches,
    to: buildProductFilterUrl({
      title: "White Dial Watches",
      category: "Women",
      categories: ["Watches"],
    }),
  },
];

export const WOMEN_POPULAR_SEARCHES: string[] = [
  "Kurtas & Kurta Sets",
  "Sarees",
  "Dresses",
  "Tops & Tees",
  "Flats & Heels",
  "Handbags",
  "Shorts",
  "Loungewear",
  "Activewear",
  "Running Shoes",
  "Sneakers",
  "Rose Gold Watches",
  "Handcrafted Jewellery",
  "Mangalsutra",
  "Anarkali",
  "Palazzo Pants",
  "Georgette Saree",
  "One Piece Dresses",
  "Formal Loafers",
  "Denim Jackets",
];

export interface WomenSeoContent {
  heading: string;
  intro: string;
  subHeading: string;
  subIntro: string;
  items: string[];
  paragraphs: string[];
  closingHeading: string;
  closingBody: string;
}

export const WOMEN_SEO_CONTENT: WomenSeoContent = {
  heading:
    "ShopEase Women — Curated Fashion, Ethnic Wear, Footwear & Accessories",

  intro:
    "Explore a complete edit of women's fashion on ShopEase, from sunlit " +
    "cotton sundresses, tailored blouses, and denim staples to festive " +
    "sarees, embroidered kurta sets, and contemporary fusion wear.",

  subHeading:
    "Discover Women's Clothing, Footwear, Jewellery & Accessories",

  subIntro:
    "Browse curated collections designed for everyday comfort, " +
    "professional styling, celebrations, and relaxed weekends.",

  items: [
    "Western Fashion: Explore summer dresses, tailored blouses, " +
      "casual tops, T-shirts, jeans, shorts, and contemporary outfits.",

    "Indian & Ethnic Wear: Discover sarees, embroidered kurta sets, " +
      "festive collections, and contemporary fusion styles.",

    "Footwear: Browse comfortable sneakers, running shoes, " +
      "formal pumps, flats, heels, and everyday footwear.",

    "Accessories & Jewellery: Complete your look with structured " +
      "handbags, rose-gold watches, handcrafted jewellery, " +
      "mangalsutras, and statement accessories.",

    "Activewear & Loungewear: Shop breathable sportswear, " +
      "comfortable joggers, casual sets, and relaxed nightwear.",
  ],

  paragraphs: [
    "Explore a complete edit of women's fashion on ShopEase, " +
      "from sunlit cotton sundresses, tailored blouses, and denim " +
      "staples to festive sarees, embroidered kurta sets, " +
      "and contemporary fusion wear.",

    "Round out every outfit with cushioned sneakers, sleek formal " +
      "pumps, structured handbags, fine rose-gold watches, " +
      "and handcrafted jewellery, backed by transparent pricing " +
      "and product-specific return eligibility.",
  ],

  closingHeading:
    "Online Shopping for Women Made Easy with ShopEase",

  closingBody:
    "Explore fashion, ethnic wear, footwear, jewellery, accessories, " +
    "and everyday essentials in one convenient marketplace. " +
    "Use category filters, brand selections, and price ranges " +
    "to discover products that match your style and budget.",
};