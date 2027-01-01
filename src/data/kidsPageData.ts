import heroKidsActivewear from "../assets/kids/hero-kids-activewear.png";
import heroKidsOrangeDress from "../assets/kids/hero-kids-orange-dress.png";
import heroKidsBabyBeach from "../assets/kids/hero-kids-baby-beach.png";
import heroKidsPicnic from "../assets/kids/hero-kids-picnic.png";
import heroKidsYellowTee from "../assets/kids/hero-kids-yellow-tee.png";

import iconicHmKids from "../assets/kids/iconic-hm-kids.png";
import iconicMangoKids from "../assets/kids/iconic-mango-kids.png";
import iconicChiccoBaby from "../assets/kids/iconic-chicco-baby.png";
import iconicMsSleepwear from "../assets/kids/iconic-ms-sleepwear.png";
import iconicTommyKids from "../assets/kids/iconic-tommy-kids.png";

import essMasksAcc from "../assets/kids/ess-masks-acc.png";
import essBabyCare from "../assets/kids/ess-baby-care.png";
import essShorts from "../assets/kids/ess-shorts.png";
import essValuePacks from "../assets/kids/ess-value-packs.png";
import essSleepwear from "../assets/kids/ess-sleepwear.png";
import essEthnicWear from "../assets/kids/ess-ethnic-wear.png";
import essOnesies from "../assets/kids/ess-onesies.png";
import essSandals from "../assets/kids/ess-sandals.png";
import essDresses from "../assets/kids/ess-dresses.png";
import essTshirtsTops from "../assets/kids/ess-tshirts-tops.png";

import exploreLogoMania from "../assets/kids/explore-logo-mania.png";
import exploreCharacter from "../assets/kids/explore-character.png";
import exploreOrganic from "../assets/kids/explore-organic.png";
import exploreEssentials from "../assets/kids/explore-essentials.png";
import exploreUniquely from "../assets/kids/explore-uniquely.png";
import exploreActiveStore from "../assets/kids/explore-active-store.png";

import spaceBathroom from "../assets/kids/space-bathroom.png";
import spaceHomeLinen from "../assets/kids/space-home-linen.png";

import pickFootwear from "../assets/kids/pick-footwear.png";
import pickActivewear from "../assets/kids/pick-activewear.png";

import { buildProductFilterUrl } from "../utils/productFilterUrl";

export interface KidsHeroSlide {
  id: string;
  eyebrow: string;
  brandTag: string;
  title: string;
  subtitle: string;
  offer: string;
  ctaLabel: string;
  to: string;
  image: string;
  imageAlt: string;
  panelTone: string;
}

export interface KidsBrandCircle {
  id: string;
  brand: string;
  badgeText: string;
  accentColor: string;
  monogram: string;
  to: string;
}

export interface KidsTopPickCard {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  to: string;
}

export interface KidsIconicBrandCard {
  id: string;
  brand: string;
  subtitle: string;
  offer: string;
  image: string;
  to: string;
}

export interface KidsEssentialCard {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  to: string;
  tone: string;
}

export interface KidsExploreCard {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  tagline: string;
  image: string;
  to: string;
  panelTone: string;
}

export interface KidsSpaceCard {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  image: string;
  to: string;
}

export interface KidsBudgetCard {
  id: string;
  title: string;
  priceCap: string;
  to: string;
  tone: string;
}

export interface KidsMoreBrandCircle {
  id: string;
  brand: string;
  monogram: string;
  offer: string;
  accentColor: string;
  to: string;
}

export const KIDS_HERO_SLIDES: KidsHeroSlide[] = [
  {
    id: "kids-activewear-basics",
    eyebrow: "Active & Everyday",
    brandTag: "ShopEase Kids",
    title: "Play-Ready Basics & Activewear",
    subtitle: "Breathable cotton tees, joggers & tracksuits built for non-stop play.",
    offer: "Starting ₹199",
    ctaLabel: "+ Explore",
    to: buildProductFilterUrl({
      title: "Kids Activewear & Everyday Basics",
      category: "Kids",
      categories: ["Activewear", "Tracksuits", "T-Shirts"],
      discount: "ABOVE_10",
    }),
    image: heroKidsActivewear,
    imageAlt: "Kids wearing colorful breathable activewear and sporty outfits",
    panelTone: "#f2f7f5",
  },
  {
    id: "kids-orange-dress",
    eyebrow: "Summer Dresses",
    brandTag: "Mango Kids",
    title: "Bright Polka Dresses & Frocks",
    subtitle: "Airy sleeveless silhouettes and playful prints for sunny days out.",
    offer: "Starting ₹349",
    ctaLabel: "+ Explore",
    to: buildProductFilterUrl({
      title: "Kids Dresses & Frocks",
      category: "Kids",
      categories: ["Dresses"],
      brands: ["Mango Kids", "H&M", "Hopscotch"],
    }),
    image: heroKidsOrangeDress,
    imageAlt: "Young girl smiling in a bright orange polka dot summer dress",
    panelTone: "#fff4ec",
  },
  {
    id: "kids-baby-beach",
    eyebrow: "Infant Edit",
    brandTag: "Chicco",
    title: "Soft Infant Wear & Rompers",
    subtitle: "Gentle cotton onesies, sun hats & breathable beach sets for little ones.",
    offer: "Under ₹399",
    ctaLabel: "+ Explore",
    to: buildProductFilterUrl({
      title: "Infant Wear & Rompers",
      category: "Kids",
      categories: ["Onesies & Rompers", "Baby Care"],
      brands: ["Chicco", "Carter's", "Mothercare"],
    }),
    image: heroKidsBabyBeach,
    imageAlt: "Happy baby in soft mint cotton outfit on a sunny beach backdrop",
    panelTone: "#eef8f7",
  },
  {
    id: "kids-picnic-edit",
    eyebrow: "Weekend Edit",
    brandTag: "H&M Kids",
    title: "Picnic-Ready Outfits & Sets",
    subtitle: "Coordinated co-ords, dungarees & cheerful casuals for family outings.",
    offer: "Min. 40% Off",
    ctaLabel: "+ Explore",
    to: buildProductFilterUrl({
      title: "Kids Weekend & Picnic Styles",
      category: "Kids",
      categories: ["Clothing Sets", "T-Shirts", "Shorts", "Dresses"],
      discount: "ABOVE_40",
    }),
    image: heroKidsPicnic,
    imageAlt: "Group of smiling kids dressed in cheerful weekend picnic outfits",
    panelTone: "#fdf7eb",
  },
  {
    id: "kids-yellow-tee",
    eyebrow: "Boys Casuals",
    brandTag: "Tommy Hilfiger",
    title: "Graphic Tees & Cool Shorts",
    subtitle: "Easy-going cotton tees and sturdy everyday bottoms made to mix & match.",
    offer: "Under ₹499",
    ctaLabel: "+ Explore",
    to: buildProductFilterUrl({
      title: "Kids Graphic Tees & Shorts",
      category: "Kids",
      categories: ["T-Shirts", "Shorts"],
      brands: ["Tommy Hilfiger", "Gini & Jony", "Allen Solly Junior"],
    }),
    image: heroKidsYellowTee,
    imageAlt: "Smiling young boy wearing a bright yellow casual t-shirt",
    panelTone: "#fff9e6",
  },
];

export const KIDS_FAVOURITE_BRANDS: KidsBrandCircle[] = [
  {
    id: "fav-hm",
    brand: "H&M",
    badgeText: "NEW DROP",
    accentColor: "#e50010",
    monogram: "H&M",
    to: buildProductFilterUrl({ title: "H&M Kids", category: "Kids", brands: ["H&M"] }),
  },
  {
    id: "fav-mango",
    brand: "Mango Kids",
    badgeText: "MIN. 30% OFF",
    accentColor: "#282c3f",
    monogram: "MANGO",
    to: buildProductFilterUrl({ title: "Mango Kids", category: "Kids", brands: ["Mango Kids"] }),
  },
  {
    id: "fav-ms",
    brand: "Marks & Spencer",
    badgeText: "UP TO 50% OFF",
    accentColor: "#1e5631",
    monogram: "M&S",
    to: buildProductFilterUrl({
      title: "Marks & Spencer Kids",
      category: "Kids",
      brands: ["Marks & Spencer"],
    }),
  },
  {
    id: "fav-tommy",
    brand: "Tommy Hilfiger",
    badgeText: "FLAT 25% OFF",
    accentColor: "#00174f",
    monogram: "TH",
    to: buildProductFilterUrl({
      title: "Tommy Hilfiger Kids",
      category: "Kids",
      brands: ["Tommy Hilfiger"],
    }),
  },
  {
    id: "fav-chicco",
    brand: "Chicco",
    badgeText: "INFANT CARE",
    accentColor: "#0b6b94",
    monogram: "chicco",
    to: buildProductFilterUrl({ title: "Chicco Baby", category: "Kids", brands: ["Chicco"] }),
  },
  {
    id: "fav-uspa",
    brand: "U.S. Polo Assn.",
    badgeText: "MIN. 40% OFF",
    accentColor: "#1b365d",
    monogram: "USPA",
    to: buildProductFilterUrl({
      title: "U.S. Polo Assn. Kids",
      category: "Kids",
      brands: ["U.S. Polo Assn. Kids", "U.S. Polo Assn."],
    }),
  },
  {
    id: "fav-allen-solly",
    brand: "Allen Solly Junior",
    badgeText: "30–60% OFF",
    accentColor: "#2b4d3f",
    monogram: "AS Jr.",
    to: buildProductFilterUrl({
      title: "Allen Solly Junior",
      category: "Kids",
      brands: ["Allen Solly Junior", "Allen Solly"],
    }),
  },
  {
    id: "fav-gini-jony",
    brand: "Gini & Jony",
    badgeText: "UNDER ₹699",
    accentColor: "#d9534f",
    monogram: "G&J",
    to: buildProductFilterUrl({
      title: "Gini & Jony",
      category: "Kids",
      brands: ["Gini & Jony"],
    }),
  },
  {
    id: "fav-mothercare",
    brand: "Mothercare",
    badgeText: "GENTLE PICK",
    accentColor: "#4a7c8f",
    monogram: "mc",
    to: buildProductFilterUrl({
      title: "Mothercare",
      category: "Kids",
      brands: ["Mothercare"],
    }),
  },
];

export const KIDS_TOP_PICKS: KidsTopPickCard[] = [
  {
    id: "pick-dresses",
    title: "Party & Casual Dresses",
    subtitle: "Starting ₹499",
    image: essDresses,
    to: buildProductFilterUrl({
      title: "Kids Dresses",
      category: "Kids",
      categories: ["Dresses"],
    }),
  },
  {
    id: "pick-tshirts",
    title: "Printed Tees & Tops",
    subtitle: "Under ₹399",
    image: essTshirtsTops,
    to: buildProductFilterUrl({
      title: "Kids Tees & Tops",
      category: "Kids",
      categories: ["T-Shirts", "Shirts & Tops"],
    }),
  },
  {
    id: "pick-ethnic",
    title: "Festive Ethnic Sets",
    subtitle: "Min. 35% Off",
    image: essEthnicWear,
    to: buildProductFilterUrl({
      title: "Kids Ethnic Wear",
      category: "Kids",
      categories: ["Kurtas", "Ethnic Wear"],
    }),
  },
  {
    id: "pick-footwear",
    title: "Everyday Footwear",
    subtitle: "Starting ₹549",
    image: pickFootwear,
    to: buildProductFilterUrl({
      title: "Kids Footwear",
      category: "Kids",
      categories: ["Casual Shoes", "Sandals & Clogs"],
    }),
  },
  {
    id: "pick-activewear",
    title: "Sports & Activewear",
    subtitle: "Up to 50% Off",
    image: pickActivewear,
    to: buildProductFilterUrl({
      title: "Kids Activewear",
      category: "Kids",
      categories: ["Activewear", "Tracksuits"],
    }),
  },
  {
    id: "pick-onesies",
    title: "Baby Onesies & Packs",
    subtitle: "Under ₹699",
    image: essOnesies,
    to: buildProductFilterUrl({
      title: "Kids Onesies & Rompers",
      category: "Kids",
      categories: ["Onesies & Rompers"],
    }),
  },
];

export const KIDS_ICONIC_BRANDS: KidsIconicBrandCard[] = [
  {
    id: "iconic-hm",
    brand: "H&M",
    subtitle: "Everyday playful staples",
    offer: "Up to 40% Off",
    image: iconicHmKids,
    to: buildProductFilterUrl({ title: "H&M Kids", category: "Kids", brands: ["H&M"] }),
  },
  {
    id: "iconic-mango",
    brand: "Mango Kids",
    subtitle: "Fresh seasonal edits",
    offer: "Min. 30% Off",
    image: iconicMangoKids,
    to: buildProductFilterUrl({
      title: "Mango Kids",
      category: "Kids",
      brands: ["Mango Kids"],
    }),
  },
  {
    id: "iconic-chicco",
    brand: "Chicco",
    subtitle: "Soft infant essentials",
    offer: "Up to 35% Off",
    image: iconicChiccoBaby,
    to: buildProductFilterUrl({ title: "Chicco Baby", category: "Kids", brands: ["Chicco"] }),
  },
  {
    id: "iconic-ms",
    brand: "Marks & Spencer",
    subtitle: "Cozy cotton sleepwear",
    offer: "Flat 25% Off",
    image: iconicMsSleepwear,
    to: buildProductFilterUrl({
      title: "Marks & Spencer Kids",
      category: "Kids",
      brands: ["Marks & Spencer"],
    }),
  },
  {
    id: "iconic-tommy",
    brand: "Tommy Hilfiger",
    subtitle: "Smart weekend casuals",
    offer: "Up to 30% Off",
    image: iconicTommyKids,
    to: buildProductFilterUrl({
      title: "Tommy Hilfiger Kids",
      category: "Kids",
      brands: ["Tommy Hilfiger"],
    }),
  },
];

export const KIDS_FASHION_ESSENTIALS: KidsEssentialCard[] = [
  {
    id: "ess-masks-acc",
    title: "Masks & Accessories",
    subtitle: "Caps, hair clips & more",
    image: essMasksAcc,
    to: buildProductFilterUrl({
      title: "Kids Masks & Accessories",
      category: "Kids",
      categories: ["Masks & Hats", "Accessories"],
    }),
    tone: "#fef5f2",
  },
  {
    id: "ess-baby-care",
    title: "Baby Care",
    subtitle: "Gentle daily picks",
    image: essBabyCare,
    to: buildProductFilterUrl({
      title: "Kids Baby Care",
      category: "Kids",
      categories: ["Baby Care"],
    }),
    tone: "#f2f8fa",
  },
  {
    id: "ess-shorts",
    title: "Shorts & Bottoms",
    subtitle: "Easy playwear fits",
    image: essShorts,
    to: buildProductFilterUrl({
      title: "Kids Shorts & Jeans",
      category: "Kids",
      categories: ["Shorts", "Jeans"],
    }),
    tone: "#f6f7f2",
  },
  {
    id: "ess-value-packs",
    title: "Value Packs",
    subtitle: "Multi-packs that save",
    image: essValuePacks,
    to: buildProductFilterUrl({
      title: "Kids Value Packs",
      category: "Kids",
      categories: ["Clothing Sets"],
    }),
    tone: "#fff8ed",
  },
  {
    id: "ess-sleepwear",
    title: "Sleepwear",
    subtitle: "Soft night suits",
    image: essSleepwear,
    to: buildProductFilterUrl({
      title: "Kids Sleepwear",
      category: "Kids",
      categories: ["Pyjama Sets"],
    }),
    tone: "#f4f3fa",
  },
  {
    id: "ess-ethnic",
    title: "Ethnic Wear",
    subtitle: "Kurtas & festive sets",
    image: essEthnicWear,
    to: buildProductFilterUrl({
      title: "Kids Ethnic Wear",
      category: "Kids",
      categories: ["Kurtas"],
    }),
    tone: "#fff3f0",
  },
  {
    id: "ess-onesies",
    title: "Onesies & Rompers",
    subtitle: "Snug infant styles",
    image: essOnesies,
    to: buildProductFilterUrl({
      title: "Kids Onesies & Rompers",
      category: "Kids",
      categories: ["Onesies & Rompers"],
    }),
    tone: "#f1f7f5",
  },
  {
    id: "ess-sandals",
    title: "Flip-Flops & Sandals",
    subtitle: "Cushioned comfort",
    image: essSandals,
    to: buildProductFilterUrl({
      title: "Kids Sandals & Clogs",
      category: "Kids",
      categories: ["Sandals & Clogs"],
    }),
    tone: "#f9f5ef",
  },
  {
    id: "ess-dresses",
    title: "Dresses & Frocks",
    subtitle: "Bright everyday prints",
    image: essDresses,
    to: buildProductFilterUrl({
      title: "Kids Dresses",
      category: "Kids",
      categories: ["Dresses"],
    }),
    tone: "#fef2f6",
  },
  {
    id: "ess-tshirts",
    title: "T-Shirts & Tops",
    subtitle: "Cotton wardrobe staples",
    image: essTshirtsTops,
    to: buildProductFilterUrl({
      title: "Kids T-Shirts & Tops",
      category: "Kids",
      categories: ["T-Shirts", "Shirts & Tops"],
    }),
    tone: "#fef8ea",
  },
];

export const KIDS_EXPLORE_MORE: KidsExploreCard[] = [
  {
    id: "explore-logo-mania",
    index: "1",
    title: "LOGO MANIA",
    subtitle: "Iconic brand crests & bold varsity prints for little trendsetters.",
    tagline: "Streetwear staples",
    image: exploreLogoMania,
    to: buildProductFilterUrl({
      title: "Kids Logo Mania",
      category: "Kids",
      categories: ["T-Shirts", "Jackets", "Jeans"],
    }),
    panelTone: "#f7f7f9",
  },
  {
    id: "explore-character",
    index: "2",
    title: "CHARACTER STORE",
    subtitle: "Cheerful graphic tees, backpacks & sets starring favourite prints.",
    tagline: "Playful graphics",
    image: exploreCharacter,
    to: buildProductFilterUrl({
      title: "Kids Character Store",
      category: "Kids",
      categories: ["T-Shirts", "Clothing Sets"],
    }),
    panelTone: "#fff5f0",
  },
  {
    id: "explore-organic",
    index: "3",
    title: "ORGANIC",
    subtitle: "Breathable, skin-friendly organic cotton picked for delicate comfort.",
    tagline: "Soft & sustainable",
    image: exploreOrganic,
    to: buildProductFilterUrl({
      title: "Kids Organic Cotton",
      category: "Kids",
      categories: ["Onesies & Rompers", "Pyjama Sets", "Baby Care"],
    }),
    panelTone: "#f2f7f3",
  },
  {
    id: "explore-essentials",
    index: "4",
    title: "ESSENTIALS",
    subtitle: "Mix-and-match packs, layering tees & everyday basics built to last.",
    tagline: "Daily value edits",
    image: exploreEssentials,
    to: buildProductFilterUrl({
      title: "Kids Daily Essentials",
      category: "Kids",
      categories: ["Clothing Sets", "Shorts", "T-Shirts"],
    }),
    panelTone: "#f4f6fa",
  },
  {
    id: "explore-uniquely",
    index: "5",
    title: "UNIQUELY @SHOPEASE",
    subtitle: "Fresh boutique silhouettes and festive exclusives you won't find elsewhere.",
    tagline: "Exclusive edits",
    image: exploreUniquely,
    to: buildProductFilterUrl({
      title: "Uniquely at ShopEase Kids",
      category: "Kids",
      categories: ["Dresses", "Kurtas", "Shirts & Tops"],
    }),
    panelTone: "#fdf4f6",
  },
  {
    id: "explore-active-store",
    index: "6",
    title: "ACTIVE WEAR STORE",
    subtitle: "Lightweight joggers, jerseys & sneakers made for field days and fun.",
    tagline: "Move with ease",
    image: exploreActiveStore,
    to: buildProductFilterUrl({
      title: "Kids Active Wear Store",
      category: "Kids",
      categories: ["Activewear", "Tracksuits", "Casual Shoes"],
    }),
    panelTone: "#f0f7f8",
  },
];

export const KIDS_SPACE_ITEMS: KidsSpaceCard[] = [
  {
    id: "space-bath",
    title: "Playful Bath Essentials",
    subtitle: "Hooded cotton towels, bathrobes & bright accessories for splash time.",
    ctaLabel: "Shop Bath",
    image: spaceBathroom,
    to: buildProductFilterUrl({
      title: "Kids Bath Towels & Essentials",
      category: "Kids",
      categories: ["Bath Towels"],
    }),
  },
  {
    id: "space-linen",
    title: "Cozy Bedroom Linen",
    subtitle: "Soft printed bedsheets, quilts & room accents for sweet dreams.",
    ctaLabel: "Shop Home Linen",
    image: spaceHomeLinen,
    to: buildProductFilterUrl({
      title: "Kids Bedsheets & Decor",
      category: "Kids",
      categories: ["Bedsheets & Decor"],
    }),
  },
];

export const KIDS_BUDGET_BUYS: KidsBudgetCard[] = [
  {
    id: "budget-tshirts",
    title: "T-SHIRTS",
    priceCap: "UNDER ₹499",
    to: buildProductFilterUrl({
      title: "Kids T-Shirts Under ₹499",
      category: "Kids",
      categories: ["T-Shirts"],
      maxPrice: 499,
    }),
    tone: "#fff3cc",
  },
  {
    id: "budget-dresses",
    title: "DRESSES",
    priceCap: "UNDER ₹799",
    to: buildProductFilterUrl({
      title: "Kids Dresses Under ₹799",
      category: "Kids",
      categories: ["Dresses"],
      maxPrice: 799,
    }),
    tone: "#ffe8b3",
  },
  {
    id: "budget-ethnic",
    title: "ETHNIC WEAR",
    priceCap: "UNDER ₹999",
    to: buildProductFilterUrl({
      title: "Kids Ethnic Wear Under ₹999",
      category: "Kids",
      categories: ["Kurtas"],
      maxPrice: 999,
    }),
    tone: "#ffe0a3",
  },
  {
    id: "budget-shorts",
    title: "SHORTS",
    priceCap: "UNDER ₹599",
    to: buildProductFilterUrl({
      title: "Kids Shorts Under ₹599",
      category: "Kids",
      categories: ["Shorts"],
      maxPrice: 599,
    }),
    tone: "#fff0bf",
  },
  {
    id: "budget-packs",
    title: "VALUE PACKS",
    priceCap: "UNDER ₹799",
    to: buildProductFilterUrl({
      title: "Kids Value Packs Under ₹799",
      category: "Kids",
      categories: ["Clothing Sets"],
      maxPrice: 799,
    }),
    tone: "#ffe5a8",
  },
  {
    id: "budget-footwear",
    title: "FOOTWEAR",
    priceCap: "UNDER ₹699",
    to: buildProductFilterUrl({
      title: "Kids Footwear Under ₹699",
      category: "Kids",
      categories: ["Casual Shoes", "Sandals & Clogs"],
      maxPrice: 699,
    }),
    tone: "#ffdc99",
  },
];

export const KIDS_MORE_BRANDS: KidsMoreBrandCircle[] = [
  {
    id: "more-carters",
    brand: "Carter's",
    monogram: "carter's",
    offer: "Up to 40% Off",
    accentColor: "#00a3e0",
    to: buildProductFilterUrl({
      title: "Carter's Kids",
      category: "Kids",
      brands: ["Carter's"],
    }),
  },
  {
    id: "more-max",
    brand: "Max Kids",
    monogram: "MAX",
    offer: "Starting ₹249",
    accentColor: "#1d3557",
    to: buildProductFilterUrl({
      title: "Max Kids",
      category: "Kids",
      brands: ["Max"],
    }),
  },
  {
    id: "more-hopscotch",
    brand: "Hopscotch",
    monogram: "HS",
    offer: "Min. 35% Off",
    accentColor: "#e63946",
    to: buildProductFilterUrl({
      title: "Hopscotch",
      category: "Kids",
      brands: ["Hopscotch"],
    }),
  },
  {
    id: "more-puma",
    brand: "Puma Kids",
    monogram: "PUMA",
    offer: "Up to 50% Off",
    accentColor: "#282c3f",
    to: buildProductFilterUrl({
      title: "Puma Kids",
      category: "Kids",
      brands: ["Puma"],
    }),
  },
  {
    id: "more-nike",
    brand: "Nike Kids",
    monogram: "NIKE",
    offer: "New Season",
    accentColor: "#111111",
    to: buildProductFilterUrl({
      title: "Nike Kids",
      category: "Kids",
      brands: ["Nike"],
    }),
  },
];

export const KIDS_POPULAR_SEARCHES: string[] = [
  "Kids T-Shirts",
  "Girls Dresses",
  "Boys Shorts",
  "Kids Ethnic Wear",
  "Baby Onesies",
  "Kids Sleepwear",
  "Kids Tracksuits",
  "Kids Sneakers",
  "Kids Sandals",
  "Value Packs",
  "Organic Baby Wear",
  "Kids Bath Towels",
  "Kids Bedsheets",
  "Kids Jeans",
  "Boys Kurtas",
  "Girls Frocks",
  "Infant Rompers",
  "Kids Caps & Hats",
];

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

export const KIDS_SEO_CONTENT: KidsSeoContent = {
  heading:
    "ShopEase Kids — Stylish, Soft & Play-Ready Fashion for Every Age",

  intro:
    "Discover everyday tees, twirl-worthy dresses, festive ethnic sets, " +
    "and gentle organic babywear curated for comfort and durability.",

  subHeading:
    "Explore Fashion, Footwear & Essentials for Kids",

  subIntro:
    "ShopEase Kids brings together favourite global and Indian labels " +
    "for school, playtime, family outings, and celebrations.",

  items: [
    "Everyday Fashion: Browse breathable cotton T-shirts, shorts, " +
      "jeans, dresses, and comfortable clothing sets.",

    "Baby Essentials: Discover gentle organic babywear, onesies, " +
      "rompers, infant care products, and value packs.",

    "Footwear & Activewear: Explore cushioned sneakers, sandals, " +
      "tracksuits, joggers, and comfortable sportswear.",

    "Festive Collections: Shop ethnic outfits, kurtas, party dresses, " +
      "and coordinated celebration wear.",

    "Kids Space: Refresh bedrooms and bathrooms with soft bedsheets, " +
      "cotton towels, and cheerful accessories.",
  ],

  paragraphs: [
    "Discover everyday tees, twirl-worthy dresses, festive ethnic sets, " +
      "and gentle organic babywear curated for comfort and durability. " +
      "ShopEase Kids brings together favourite global and Indian labels " +
      "so dressing little ones for school, playtime, or celebrations " +
      "is effortless.",

    "Browse value multi-packs, breathable cotton sleepwear, cushioned " +
      "footwear, and cheerful bedroom linen under one roof, with " +
      "transparent pricing, easy size guides, and product-specific " +
      "return eligibility.",
  ],

  closingHeading:
    "Shop Kids Fashion & Everyday Essentials at ShopEase",

  closingBody:
    "Explore comfortable clothing, footwear, baby essentials, " +
    "activewear, accessories, and bedroom collections in one place. " +
    "Use category filters, brand selections, and budget options to " +
    "discover products that suit your family's needs.",
};