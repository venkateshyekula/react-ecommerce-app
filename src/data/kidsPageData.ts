import heroKidswear from "../assets/kids/hero-kidswear.png";
import heroEthnicKids from "../assets/kids/hero-ethnic-kids.png";
import heroBabyEssentials from "../assets/kids/hero-baby-essentials.png";
import kidsActivewear from "../assets/kids/kids-activewear.png";
import kidsFootwear from "../assets/kids/kids-footwear.png";
import kidsSpace from "../assets/kids/kids-space.png";

export interface KidsHeroSlide {
  id: string;
  tag: string;
  title: string;
  offer: string;
  subtitle: string;
  ctaLabel: string;
  path: string;
  image: string;
  alt: string;
  theme: "pink" | "teal" | "charcoal" | "sand";
}

export interface KidsBrandCircle {
  id: string;
  name: string;
  shortLabel: string;
  accentColor: string;
  path: string;
}

export interface KidsCardItem {
  id: string;
  title: string;
  subtitle: string;
  path: string;
  image: string;
  alt: string;
  badge?: string;
}

export interface KidsExploreBlock {
  id: string;
  indexLabel: string;
  title: string;
  subtitle: string;
  path: string;
  image: string;
  alt: string;
  tone: string;
}

export interface KidsBudgetTile {
  id: string;
  label: string;
  priceCap: string;
  path: string;
  tone: string;
}

export interface KidsFooterSearch {
  label: string;
  path: string;
}

export interface KidsSeoContent {
  heading: string;
  intro: string;
  subHeading: string;
  subIntro: string;
  items: string[];
  paragraphs: string[];
  closingHeading: string;
  closingBody: string;
}

export const KIDS_HERO_SLIDES: KidsHeroSlide[] = [
  {
    id: "kids-casual-edit",
    tag: "KIDS EVERYDAY EDIT",
    title: "PLAY-READY STYLES",
    offer: "UP TO 55% OFF",
    subtitle: "Cotton tees, dresses, denim shorts & everyday staples",
    ctaLabel: "SHOP KIDS",
    path: "/products?category=Kids",
    image: heroKidswear,
    alt: "Happy children wearing casual cotton T-shirts, dress and sneakers",
    theme: "teal",
  },
  {
    id: "kids-ethnic-edit",
    tag: "FESTIVE & ETHNIC",
    title: "LITTLE CELEBRATIONS",
    offer: "40–60% OFF",
    subtitle: "Kurta-pyjamas, lehenga-cholis & family occasion wear",
    ctaLabel: "SHOP ETHNIC",
    path: "/products?category=Kids&search=Ethnic",
    image: heroEthnicKids,
    alt: "Boy in cream kurta-pyjama and girl in yellow lehenga-choli",
    theme: "sand",
  },
  {
    id: "kids-baby-essentials",
    tag: "BABY & INFANTS",
    title: "ORGANIC ESSENTIALS",
    offer: "STARTING ₹299",
    subtitle: "Soft onesies, rompers, cloth nappies & gentle care sets",
    ctaLabel: "SHOP INFANTS",
    path: "/products?category=Kids&search=Baby",
    image: heroBabyEssentials,
    alt: "Organic cotton baby onesies, rompers and gentle care flatlay",
    theme: "charcoal",
  },
  {
    id: "kids-footwear-edit",
    tag: "FOOTWEAR & ACTIVE",
    title: "STEP INTO COMFORT",
    offer: "MIN. 35% OFF",
    subtitle: "Running shoes, slip-on clogs, sandals & sporty tracksuits",
    ctaLabel: "SHOP FOOTWEAR",
    path: "/products?category=Kids&search=Shoes",
    image: kidsFootwear,
    alt: "Colorful kids sneakers, teal sandals and yellow clogs",
    theme: "pink",
  },
];

export const KIDS_FAVOURITE_BRANDS: KidsBrandCircle[] = [
  { id: "fb-asj", name: "Allen Solly Junior", shortLabel: "ASJ", accentColor: "#282c3f", path: "/products?category=Kids&search=Allen+Solly" },
  { id: "fb-ucb", name: "UCB Kids", shortLabel: "UCB", accentColor: "#03a685", path: "/products?category=Kids&search=Benetton" },
  { id: "fb-nn", name: "Nauti Nati", shortLabel: "NN", accentColor: "#ff3f6c", path: "/products?category=Kids&search=Nauti+Nati" },
  { id: "fb-uspa", name: "U.S. Polo Assn.", shortLabel: "USPA", accentColor: "#282c3f", path: "/products?category=Kids&search=Polo" },
  { id: "fb-mk", name: "Mini Klub", shortLabel: "MK", accentColor: "#03a685", path: "/products?category=Kids&search=Mini+Klub" },
  { id: "fb-lp", name: "LilPicks", shortLabel: "LP", accentColor: "#ff3f6c", path: "/products?category=Kids&search=LilPicks" },
  { id: "fb-pep", name: "Peppermint", shortLabel: "PM", accentColor: "#b77900", path: "/products?category=Kids&search=Peppermint" },
  { id: "fb-gj", name: "Gini & Jony", shortLabel: "G&J", accentColor: "#282c3f", path: "/products?category=Kids&search=Gini" },
  { id: "fb-yk", name: "YK Kids", shortLabel: "YK", accentColor: "#03a685", path: "/products?category=Kids&search=YK" },
];

export const KIDS_TOP_PICKS: KidsCardItem[] = [
  { id: "tp-1", title: "Infant Sets", subtitle: "Soft 0–24M essentials", path: "/products?category=Kids&search=Onesie", image: heroBabyEssentials, alt: "Infant essentials" },
  { id: "tp-2", title: "Fresh Arrivals", subtitle: "Season's new prints", path: "/products?category=Kids", image: heroKidswear, alt: "Kids new arrivals" },
  { id: "tp-3", title: "Festive Picks", subtitle: "Up to 55% off ethnic", path: "/products?category=Kids&search=Ethnic", image: heroEthnicKids, alt: "Kids ethnic picks" },
  { id: "tp-4", title: "Active Gear", subtitle: "Tracksuits & joggers", path: "/products?category=Kids&search=Tracksuit", image: kidsActivewear, alt: "Kids activewear" },
  { id: "tp-5", title: "Easy Footwear", subtitle: "Sneakers, clogs & flats", path: "/products?category=Kids&search=Shoes", image: kidsFootwear, alt: "Kids footwear" },
  { id: "tp-6", title: "Room & Bath", subtitle: "Towels & cotton bedding", path: "/products?category=Kids&search=Towel", image: kidsSpace, alt: "Kids room and bath" },
];

export const KIDS_ICONIC_BRANDS: KidsCardItem[] = [
  { id: "ib-hm", title: "H&M Kids", subtitle: "Everyday organic fits", path: "/products?category=Kids&search=H%26M", image: heroKidswear, alt: "H&M Kids" },
  { id: "ib-mango", title: "Mango Kids", subtitle: "Modern casual staples", path: "/products?category=Kids&search=Mango", image: heroEthnicKids, alt: "Mango Kids" },
  { id: "ib-chicco", title: "Chicco", subtitle: "Newborn comfort care", path: "/products?category=Kids&search=Chicco", image: heroBabyEssentials, alt: "Chicco baby care" },
  { id: "ib-ms", title: "Marks & Spencer", subtitle: "Soft multi-packs", path: "/products?category=Kids&search=Marks", image: kidsSpace, alt: "Marks and Spencer Kids" },
  { id: "ib-th", title: "Tommy Hilfiger", subtitle: "Classic jackets & watches", path: "/products?category=Kids&search=Tommy", image: kidsActivewear, alt: "Tommy Hilfiger Kids" },
];

export const KIDS_FASHION_ESSENTIALS: KidsCardItem[] = [
  { id: "fe-1", title: "T-Shirts & Tops", subtitle: "Printed & solid tees", path: "/products?category=Kids&search=T-Shirt", image: heroKidswear, alt: "Kids T-shirts and tops" },
  { id: "fe-2", title: "Baby Care", subtitle: "Gentle daily basics", path: "/products?category=Kids&search=Baby", image: heroBabyEssentials, alt: "Baby care essentials" },
  { id: "fe-3", title: "Shorts & Jeans", subtitle: "Stretch comfort fits", path: "/products?category=Kids&search=Shorts", image: kidsActivewear, alt: "Kids shorts and jeans" },
  { id: "fe-4", title: "Value Packs", subtitle: "Smart multi-piece sets", path: "/products?category=Kids&search=Pack", image: heroBabyEssentials, alt: "Kids value packs" },
  { id: "fe-5", title: "Sleep & Innerwear", subtitle: "Breathable nightwear", path: "/products?category=Kids&search=Night", image: heroBabyEssentials, alt: "Sleepwear and innerwear" },
  { id: "fe-6", title: "Ethnic Wear", subtitle: "Kurtas & lehengas", path: "/products?category=Kids&search=Ethnic", image: heroEthnicKids, alt: "Kids ethnic wear" },
  { id: "fe-7", title: "Onesies & Rompers", subtitle: "Snap-button ease", path: "/products?category=Kids&search=Romper", image: heroBabyEssentials, alt: "Baby onesies and rompers" },
  { id: "fe-8", title: "Sandals & Clogs", subtitle: "Outdoor-ready soles", path: "/products?category=Kids&search=Sandals", image: kidsFootwear, alt: "Kids sandals and clogs" },
  { id: "fe-9", title: "Dresses & Skirts", subtitle: "Party to picnic edits", path: "/products?category=Kids&search=Dress", image: heroKidswear, alt: "Girls dresses and skirts" },
  { id: "fe-10", title: "Sportswear", subtitle: "Dry-fit training gear", path: "/products?category=Kids&search=Tracksuit", image: kidsActivewear, alt: "Kids sportswear" },
];

export const KIDS_EXPLORE_MORE: KidsExploreBlock[] = [
  { id: "em-1", indexLabel: "1", title: "LOGO MANIA", subtitle: "Everyday branded favorites for little trendsetters", path: "/products?category=Kids&search=Polo", image: heroKidswear, alt: "Branded kids wear", tone: "#fff9eb" },
  { id: "em-2", indexLabel: "2", title: "GRAPHIC TEES", subtitle: "Playful prints designed for all-day movement", path: "/products?category=Kids&search=Graphic", image: kidsActivewear, alt: "Graphic kids tees", tone: "#f5f5f6" },
  { id: "em-3", indexLabel: "3", title: "ALL ORGANIC", subtitle: "100% breathable cotton for gentle skin comfort", path: "/products?category=Kids&search=Organic", image: heroBabyEssentials, alt: "Organic cotton kids wear", tone: "#e6f7f4" },
  { id: "em-4", indexLabel: "4", title: "ACTIVEWEAR STORE", subtitle: "Tracksets, hoodies & running shoes built to play", path: "/products?category=Kids&search=HRX", image: kidsActivewear, alt: "Kids activewear store", tone: "#fff0f3" },
];

export const KIDS_SPACE_ITEMS: KidsCardItem[] = [
  { id: "ks-1", title: "BATHROOM ESSENTIALS", subtitle: "Plush hooded towels & soft cotton rugs", path: "/products?category=Kids&search=Towel", image: kidsSpace, alt: "Kids bathroom essentials" },
  { id: "ks-2", title: "HOME LINEN & DECOR", subtitle: "Patterned bedsheets, cushions & cozy blankets", path: "/products?category=Kids&search=Bedsheet", image: kidsSpace, alt: "Kids bedroom linen and decor" },
];

export const KIDS_BUDGET_BUYS: KidsBudgetTile[] = [
  { id: "bb-1", label: "T-SHIRTS", priceCap: "₹499", path: "/products?category=Kids&search=T-Shirt", tone: "#fff9eb" },
  { id: "bb-2", label: "DRESSES", priceCap: "₹799", path: "/products?category=Kids&search=Dress", tone: "#fff0f3" },
  { id: "bb-3", label: "ETHNIC WEAR", priceCap: "₹999", path: "/products?category=Kids&search=Ethnic", tone: "#e6f7f4" },
  { id: "bb-4", label: "SHORTS", priceCap: "₹599", path: "/products?category=Kids&search=Shorts", tone: "#f5f5f6" },
  { id: "bb-5", label: "VALUE PACKS", priceCap: "₹799", path: "/products?category=Kids&search=Pack", tone: "#fff9eb" },
  { id: "bb-6", label: "FOOTWEAR", priceCap: "₹699", path: "/products?category=Kids&search=Shoes", tone: "#e6f7f4" },
];

export const KIDS_MORE_BRANDS: KidsBrandCircle[] = [
  { id: "mb-1", name: "Pepe Jeans", shortLabel: "PEPE", accentColor: "#282c3f", path: "/products?category=Kids&search=Pepe" },
  { id: "mb-2", name: "HRX Kids", shortLabel: "HRX", accentColor: "#ff3f6c", path: "/products?category=Kids&search=HRX" },
  { id: "mb-3", name: "Sangria", shortLabel: "SANGRIA", accentColor: "#b77900", path: "/products?category=Kids&search=Sangria" },
  { id: "mb-4", name: "Cherokee", shortLabel: "CHEROKEE", accentColor: "#03a685", path: "/products?category=Kids&search=Cherokee" },
  { id: "mb-5", name: "SuperBottoms", shortLabel: "SB", accentColor: "#ff3f6c", path: "/products?category=Kids&search=SuperBottoms" },
];

export const KIDS_POPULAR_SEARCHES: KidsFooterSearch[] = [
  { label: "Kids T-Shirts", path: "/products?category=Kids&search=T-Shirt" },
  { label: "Girls Dresses", path: "/products?category=Kids&search=Dress" },
  { label: "Kids Ethnic Wear", path: "/products?category=Kids&search=Ethnic" },
  { label: "Boys Kurta Sets", path: "/products?category=Kids&search=Kurta" },
  { label: "Lehenga Choli", path: "/products?category=Kids&search=Lehenga" },
  { label: "Kids Jeans", path: "/products?category=Kids&search=Jeans" },
  { label: "Kids Shorts", path: "/products?category=Kids&search=Shorts" },
  { label: "Girls Skirts", path: "/products?category=Kids&search=Skirt" },
  { label: "Kids Jackets", path: "/products?category=Kids&search=Jacket" },
  { label: "Kids Sweaters", path: "/products?category=Kids&search=Sweater" },
  { label: "Kids Sweatshirts", path: "/products?category=Kids&search=Sweatshirt" },
  { label: "Onesies & Rompers", path: "/products?category=Kids&search=Onesie" },
  { label: "Baby Care", path: "/products?category=Kids&search=Baby" },
  { label: "Kids Night Suits", path: "/products?category=Kids&search=Night" },
  { label: "Kids Shoes", path: "/products?category=Kids&search=Shoes" },
  { label: "Kids Sandals", path: "/products?category=Kids&search=Sandals" },
  { label: "Clogs", path: "/products?category=Kids&search=Clogs" },
  { label: "School Bags", path: "/products?category=Kids&search=Backpack" },
  { label: "Kids Watches", path: "/products?category=Kids&search=Watch" },
  { label: "Hair Accessories", path: "/products?category=Kids&search=Hairband" },
  { label: "Kids Bath Towels", path: "/products?category=Kids&search=Towel" },
  { label: "Kids Bedsheets", path: "/products?category=Kids&search=Bedsheet" },
];

export const KIDS_SEO_CONTENT: KidsSeoContent = {
  heading: "ShopEase For Kids: Irresistibly Cool and comfortable",
  intro:
    "ShopEase brings together soft, durable, and cheerful kids' clothing, footwear, baby essentials, and room linen for every stage from newborn to tween. Browse trusted everyday and festive brands with easy sizing and transparent value.",
  subHeading: "ShopEase: The One-Stop Kids' Shopping Destination for Parents and Caregivers",
  subIntro:
    "Build a complete wardrobe for school days, weekend playdates, and family celebrations across these core ShopEase Kids categories:",
  items: [
    "Children's Clothing: Mix and match breathable graphic T-shirts, cotton tops, jeans, joggers, shorts, and skirts for daily wear. Choose playful dresses for parties, cozy jackets and sweaters for cooler months, organic onesies and rompers for infants, and festive kurta-pyjamas, sherwanis, and lehenga-cholis for special occasions.",
    "Kids' Footwear: Keep active feet supported with cushioned running shoes and everyday sneakers, easy hook-and-loop sandals, lightweight slip-on clogs, and dressy ballerina flats built for comfort from playground to family gatherings.",
    "Accessories & The Kids Space: Finish every school-day look with ergonomic backpacks, durable analog watches, and pastel hair accessories, and refresh bedrooms with patterned cotton bedsheets and plush hooded bath towels.",
  ],
  paragraphs: [
    "Every ShopEase Kids collection focuses on skin-friendly fabrics, reinforced stitching for active play, and practical value packs so parents can stock up on essentials effortlessly.",
    "You'll also find coordinated daily basics across innerwear, sleepwear, reusable cloth nappies, and gentle baby care sets—all organized in one easy storefront.",
  ],
  closingHeading: "The Most Convenient Kid’s Online Store for Parents and Caregivers",
  closingBody:
    "With clear age-based size guides, quick filtering by category and budget, and smooth checkout, ShopEase makes shopping for kids simple — right alongside our full Men and Women collections.",
};