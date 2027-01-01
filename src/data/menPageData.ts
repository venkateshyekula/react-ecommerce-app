import heroRunningShoes from "../assets/men/hero-running-shoes.png";
import heroCasualShirts from "../assets/men/hero-casual-shirts.png";
import heroEthnicFestive from "../assets/men/hero-ethnic-festive.png";
import heroStreetwearDenim from "../assets/men/hero-streetwear-denim.png";

import dealPoloAccessories from "../assets/men/deal-polo-accessories.png";
import dealLevisDenim from "../assets/men/deal-levis-denim.png";
import dealTommyStreet from "../assets/men/deal-tommy-street.png";
import dealBenettonColor from "../assets/men/deal-benetton-color.png";
import dealNikeRunning from "../assets/men/deal-nike-running.png";
import dealPumaHoodie from "../assets/men/deal-puma-hoodie.png";
import dealSkechersSneakers from "../assets/men/deal-skechers-sneakers.png";
import dealCrocsClogs from "../assets/men/deal-crocs-clogs.png";

import catShirts from "../assets/men/cat-shirts.png";
import catTshirts from "../assets/men/cat-tshirts.png";
import catJeans from "../assets/men/cat-jeans.png";
import catShortsTrousers from "../assets/men/cat-shorts-trousers.png";
import catCasualShoes from "../assets/men/cat-casual-shoes.png";
import catActivewear from "../assets/men/cat-activewear.png";

import exploreFitness from "../assets/men/explore-fitness.png";
import exploreLevisJacket from "../assets/men/explore-levis-jacket.png";
import exploreRoadster from "../assets/men/explore-roadster.png";
import exploreJackJones from "../assets/men/explore-jack-jones.png";
import exploreHrxWorkout from "../assets/men/explore-hrx-workout.png";

import luxeFarah from "../assets/men/luxe-farah.png";
import luxeCollective from "../assets/men/luxe-collective.png";
import luxeClassicPolo from "../assets/men/luxe-classic-polo.png";
import luxeChronograph from "../assets/men/luxe-chronograph.png";
import luxeHugo from "../assets/men/luxe-hugo.png";
import luxeMotorsportWatch from "../assets/men/luxe-motorsport-watch.png";

import indianWhiteKurta from "../assets/men/indian-white-kurta.png";
import indianEthnicCasuals from "../assets/men/indian-ethnic-casuals.png";
import indianPrintedKurtaSet from "../assets/men/indian-printed-kurta-set.png";
import indianEverydayKurta from "../assets/men/indian-everyday-kurta.png";
import indianTrendyStyles from "../assets/men/indian-trendy-styles.png";

import sportsExclusive from "../assets/men/sports-exclusive.png";
import sportsActivewear from "../assets/men/sports-activewear.png";
import sportsRunningShoes from "../assets/men/sports-running-shoes.png";
import sportsTraining from "../assets/men/sports-training.png";
import sportsFootwear from "../assets/men/sports-footwear.png";

import footNeutralSneakers from "../assets/men/foot-neutral-sneakers.png";
import footDancerSneakers from "../assets/men/foot-dancer-sneakers.png";
import footPrintedSneakers from "../assets/men/foot-printed-sneakers.png";
import footOutdoorShoes from "../assets/men/foot-outdoor-shoes.png";
import footFlipflops from "../assets/men/foot-flipflops.png";

import accHeadphones from "../assets/men/acc-headphones.png";
import accSportyWatches from "../assets/men/acc-sporty-watches.png";
import accWhiteWatches from "../assets/men/acc-white-watches.png";
import accChronographSet from "../assets/men/acc-chronograph-set.png";
import accMinimalistWatches from "../assets/men/acc-minimalist-watches.png";

import { buildProductFilterUrl } from "../utils/productFilterUrl";

export interface MenHeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  offer: string;
  subtitle: string;
  ctaLabel: string;
  to: string;
  image: string;
  imageAlt: string;
  theme: "orange" | "teal" | "sand" | "charcoal";
}

export interface MenBrandDealCard {
  id: string;
  brand: string;
  brandTag?: string;
  offerText: string;
  image: string;
  to: string;
  tone: string;
}

export interface MenCategoryCircleCard {
  id: string;
  label: string;
  image: string;
  to: string;
  tone: string;
}

export interface MenLuxeCard {
  id: string;
  brand: string;
  tagline: string;
  image: string;
  to: string;
}

export interface MenEditorialCard {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  to: string;
  badge?: string;
}

export const MEN_HERO_SLIDES: MenHeroSlide[] = [
  {
    id: "sportswear",
    eyebrow: "New Launch",
    title: "Performance Running & Training",
    offer: "Min. 30% + Extra Off",
    subtitle: "Shock-absorption midsole with breathable knitted upper",
    ctaLabel: "Explore Activewear",
    to: buildProductFilterUrl({
      title: "Performance Running & Training",
      gender: "Men",
      categories: ["T-Shirts", "Track Pants & Shorts", "Tracksuits", "Sports Shoes"],
      brands: ["Nike", "Puma", "Adidas", "HRX by Hrithik Roshan", "HRX"],
      discount: "ABOVE_20",
    }),
    image: heroRunningShoes,
    imageAlt: "Dark charcoal and vibrant orange knitted running shoe on circular podium",
    theme: "orange",
  },
  {
    id: "workwear",
    eyebrow: "Formal Edit",
    title: "Sharp Workwear For Every Day",
    offer: "10–50% Off",
    subtitle: "Tailored blazers, crisp linen shirts & trousers",
    ctaLabel: "Shop Workwear",
    to: buildProductFilterUrl({
      title: "Sharp Workwear For Every Day",
      gender: "Men",
      categories: ["Blazers & Coats", "Formal Shirts", "Formal Trousers", "Suits"],
      brands: ["Peter England", "Louis Philippe", "Allen Solly", "Jack & Jones"],
      discount: "ABOVE_10",
    }),
    image: heroCasualShirts,
    imageAlt: "Two men wearing olive green and navy blue tailored linen button-down shirts",
    theme: "teal",
  },
  {
    id: "indian-wear",
    eyebrow: "Festive & Ethnic",
    title: "Effortless Indian Wear",
    offer: "Up To 55% Off",
    subtitle: "Embroidered kurtas, sets & Nehru jackets",
    ctaLabel: "Shop Ethnic",
    to: buildProductFilterUrl({
      title: "Effortless Indian Wear",
      gender: "Men",
      categories: ["Kurtas & Kurta Sets", "Nehru Jackets", "Sherwanis", "Dhotis"],
      brands: ["Ethnix by Raymond", "Hangup", "Anouk"],
    }),
    image: heroEthnicFestive,
    imageAlt: "Man wearing ivory embroidered cotton kurta and cream Nehru jacket",
    theme: "sand",
  },
  {
    id: "backpacks",
    eyebrow: "Streetwear & Denim",
    title: "Trucker Jackets & Cargo Fits",
    offer: "Min. 30% Off",
    subtitle: "Washed denim layers, everyday tees & relaxed joggers",
    ctaLabel: "Shop Streetwear",
    to: buildProductFilterUrl({
      title: "Trucker Jackets & Cargo Fits",
      gender: "Men",
      categories: ["Jackets", "Jeans", "Bags & Backpacks", "Belts", "Wallets"],
      discount: "ABOVE_30",
    }),
    image: heroStreetwearDenim,
    imageAlt: "Man wearing indigo denim trucker jacket over white tee and charcoal cargo joggers",
    theme: "charcoal",
  },
  {
    id: "footwear",
    eyebrow: "Footwear Spotlight",
    title: "Neutral Suede Sneakers",
    offer: "30–60% Off",
    subtitle: "All-day comfort built for everyday rotation",
    ctaLabel: "Shop Sneakers",
    to: buildProductFilterUrl({
      title: "Neutral Suede Sneakers",
      gender: "Men",
      categories: ["Sneakers", "Casual Shoes", "Sports Shoes"],
      brands: ["Nike", "Puma", "Adidas", "Skechers"],
    }),
    image: footNeutralSneakers,
    imageAlt: "Minimalist stone taupe suede sneakers for men",
    theme: "teal",
  },
  {
    id: "watches",
    eyebrow: "Accessories Edit",
    title: "Minimalist & Sporty Watches",
    offer: "Min. 25% Off",
    subtitle: "Leather straps, steel mesh & chronographs",
    ctaLabel: "Shop Watches",
    to: buildProductFilterUrl({
      title: "Minimalist & Sporty Watches",
      gender: "Men",
      categories: ["Watches"],
      brands: ["Fastrack", "D1 Milano", "Ducati Corse", "Fossil"],
    }),
    image: accMinimalistWatches,
    imageAlt: "Minimalist silver and matte black men wristwatches",
    theme: "charcoal",
  },
];

export const MEN_BIGGEST_BRAND_DEALS: MenBrandDealCard[] = [
  {
    id: "deal-uspa",
    brand: "U.S. Polo Assn.",
    brandTag: "SINCE 1890",
    offerText: "30–60% Off",
    image: dealPoloAccessories,
    to: buildProductFilterUrl({
      title: "U.S. Polo Assn.",
      gender: "Men",
      brands: ["U.S. Polo Assn."],
      discount: "ABOVE_30",
    }),
    tone: "#eef4ea",
  },
  {
    id: "deal-levis",
    brand: "Levi's",
    brandTag: "ORIGINAL DENIM",
    offerText: "Min. 40% Off",
    image: dealLevisDenim,
    to: buildProductFilterUrl({
      title: "Levi's",
      gender: "Men",
      brands: ["Levi's", "Levis"],
      discount: "ABOVE_40",
    }),
    tone: "#f3f4f6",
  },
  {
    id: "deal-tommy",
    brand: "Tommy Hilfiger",
    offerText: "30–50% Off",
    image: dealTommyStreet,
    to: buildProductFilterUrl({
      title: "Tommy Hilfiger",
      gender: "Men",
      brands: ["Tommy Hilfiger"],
      discount: "ABOVE_30",
    }),
    tone: "#f4f5f7",
  },
  {
    id: "deal-ucb",
    brand: "United Colors of Benetton",
    offerText: "40–70% Off",
    image: dealBenettonColor,
    to: buildProductFilterUrl({
      title: "United Colors of Benetton",
      gender: "Men",
      brands: ["United Colors of Benetton", "Benetton"],
      discount: "ABOVE_40",
    }),
    tone: "#f2f6f4",
  },
  {
    id: "deal-nike",
    brand: "Nike",
    offerText: "Up To 50% Off",
    image: dealNikeRunning,
    to: buildProductFilterUrl({
      title: "Nike",
      gender: "Men",
      brands: ["Nike"],
      discount: "ABOVE_10",
    }),
    tone: "#f7f3f0",
  },
  {
    id: "deal-puma",
    brand: "Puma",
    offerText: "30–70% Off",
    image: dealPumaHoodie,
    to: buildProductFilterUrl({
      title: "Puma",
      gender: "Men",
      brands: ["Puma"],
      discount: "ABOVE_30",
    }),
    tone: "#f0f2f8",
  },
  {
    id: "deal-skechers",
    brand: "Skechers",
    offerText: "Up To 40% Off",
    image: dealSkechersSneakers,
    to: buildProductFilterUrl({
      title: "Skechers",
      gender: "Men",
      brands: ["Skechers"],
      discount: "ABOVE_10",
    }),
    tone: "#f5f5f6",
  },
  {
    id: "deal-crocs",
    brand: "Crocs",
    offerText: "Up To 50% Off",
    image: dealCrocsClogs,
    to: buildProductFilterUrl({
      title: "Crocs",
      gender: "Men",
      brands: ["Crocs"],
      discount: "ABOVE_10",
    }),
    tone: "#ffffff",
  },
];

export const MEN_CATEGORIES_TO_BAG: MenCategoryCircleCard[] = [
  {
    id: "cat-shirts",
    label: "Shirts",
    image: catShirts,
    to: buildProductFilterUrl({
      title: "Men's Shirts",
      gender: "Men",
      categories: ["Casual Shirts", "Formal Shirts"],
    }),
    tone: "#d9e9f2",
  },
  {
    id: "cat-tshirts",
    label: "T-Shirts",
    image: catTshirts,
    to: buildProductFilterUrl({
      title: "Men's T-Shirts",
      gender: "Men",
      categories: ["T-Shirts"],
    }),
    tone: "#f5d9c6",
  },
  {
    id: "cat-jeans",
    label: "Jeans",
    image: catJeans,
    to: buildProductFilterUrl({
      title: "Men's Jeans",
      gender: "Men",
      categories: ["Jeans"],
    }),
    tone: "#e6dce0",
  },
  {
    id: "cat-trousers",
    label: "Shorts & Trousers",
    image: catShortsTrousers,
    to: buildProductFilterUrl({
      title: "Shorts & Trousers",
      gender: "Men",
      categories: ["Shorts", "Formal Trousers"],
    }),
    tone: "#dbe4d4",
  },
  {
    id: "cat-casual-shoes",
    label: "Casual Shoes",
    image: catCasualShoes,
    to: buildProductFilterUrl({
      title: "Casual Shoes",
      gender: "Men",
      categories: ["Casual Shoes", "Sneakers"],
    }),
    tone: "#e4dfe8",
  },
  {
    id: "cat-activewear",
    label: "Activewear",
    image: catActivewear,
    to: buildProductFilterUrl({
      title: "Activewear",
      gender: "Men",
      categories: ["Track Pants & Shorts", "Tracksuits", "T-Shirts"],
    }),
    tone: "#dfe4e8",
  },
];

export const MEN_EXPLORE_TOP_BRANDS: MenBrandDealCard[] = [
  {
    id: "explore-nike",
    brand: "Nike",
    offerText: "Fitness Collection",
    image: exploreFitness,
    to: buildProductFilterUrl({
      title: "Nike Fitness Collection",
      gender: "Men",
      brands: ["Nike"],
      categories: ["Sports Shoes", "T-Shirts", "Track Pants & Shorts"],
    }),
    tone: "#eef4f8",
  },
  {
    id: "explore-levis",
    brand: "Levi's",
    offerText: "Flat 50% Off",
    image: exploreLevisJacket,
    to: buildProductFilterUrl({
      title: "Levi's Flat 50% Off",
      gender: "Men",
      brands: ["Levi's", "Levis"],
      discount: "ABOVE_50",
    }),
    tone: "#f5f2ed",
  },
  {
    id: "explore-roadster",
    brand: "Roadster",
    offerText: "40–70% Off",
    image: exploreRoadster,
    to: buildProductFilterUrl({
      title: "Roadster Deals",
      gender: "Men",
      brands: ["Roadster"],
      discount: "ABOVE_40",
    }),
    tone: "#f3ece6",
  },
  {
    id: "explore-jack-jones",
    brand: "Jack & Jones",
    offerText: "Up To 60% Off",
    image: exploreJackJones,
    to: buildProductFilterUrl({
      title: "Jack & Jones",
      gender: "Men",
      brands: ["Jack & Jones"],
      discount: "ABOVE_10",
    }),
    tone: "#f0e8dc",
  },
  {
    id: "explore-hrx",
    brand: "HRX",
    offerText: "30–70% Off",
    image: exploreHrxWorkout,
    to: buildProductFilterUrl({
      title: "HRX Activewear",
      gender: "Men",
      brands: ["HRX", "HRX by Hrithik Roshan"],
      discount: "ABOVE_30",
    }),
    tone: "#e6eff0",
  },
];

export const MEN_LUXE_BRANDS: MenLuxeCard[] = [
  {
    id: "luxe-farah",
    brand: "FARAH",
    tagline: "The Iconic Heritage",
    image: luxeFarah,
    to: buildProductFilterUrl({
      title: "FARAH",
      gender: "Men",
      brands: ["Farah", "FARAH"],
    }),
  },
  {
    id: "luxe-collective",
    brand: "THE COLLECTIVE",
    tagline: "Created For The Luxe Life",
    image: luxeCollective,
    to: buildProductFilterUrl({
      title: "The Collective",
      gender: "Men",
      brands: ["The Collective", "THE COLLECTIVE"],
    }),
  },
  {
    id: "luxe-penguin",
    brand: "KENT & CURWEN",
    tagline: "A Modern Knit Classic",
    image: luxeClassicPolo,
    to: buildProductFilterUrl({
      title: "Kent & Curwen",
      gender: "Men",
      brands: ["KENT & CURWEN", "Original Penguin", "Penguin"],
    }),
  },
  {
    id: "luxe-d1-milano",
    brand: "D1 MILANO",
    tagline: "Made To Stand Out",
    image: luxeChronograph,
    to: buildProductFilterUrl({
      title: "D1 Milano",
      gender: "Men",
      brands: ["D1 Milano", "D1 MILANO"],
    }),
  },
  {
    id: "luxe-hugo",
    brand: "HUGO",
    tagline: "Elan Meets Effortless",
    image: luxeHugo,
    to: buildProductFilterUrl({
      title: "HUGO",
      gender: "Men",
      brands: ["HUGO"],
    }),
  },
  {
    id: "luxe-ducati",
    brand: "DUCATI CORSE",
    tagline: "Sports Meets Style",
    image: luxeMotorsportWatch,
    to: buildProductFilterUrl({
      title: "Ducati Corse",
      gender: "Men",
      brands: ["Ducati Corse", "Ducati", "CORSE CHRONO"],
    }),
  },
];

export const MEN_TRENDING_INDIAN_WEAR: MenEditorialCard[] = [
  {
    id: "eth-whites",
    title: "All White Indian Wear",
    subtitle: "For an always cool outlook",
    image: indianWhiteKurta,
    to: buildProductFilterUrl({
      title: "All White Indian Wear",
      gender: "Men",
      categories: ["Kurtas & Kurta Sets", "Sherwanis", "Dhotis"],
    }),
  },
  {
    id: "eth-casuals",
    title: "Ethnic Casuals",
    subtitle: "Smart comfort for everyday",
    image: indianEthnicCasuals,
    to: buildProductFilterUrl({
      title: "Ethnic Casuals",
      gender: "Men",
      categories: ["Kurtas & Kurta Sets", "Nehru Jackets"],
    }),
  },
  {
    id: "eth-printed",
    title: "Nehru Jacket Sets",
    subtitle: "Festive wear your family will love",
    image: indianPrintedKurtaSet,
    to: buildProductFilterUrl({
      title: "Nehru Jacket Sets",
      gender: "Men",
      categories: ["Kurtas & Kurta Sets", "Nehru Jackets"],
    }),
  },
  {
    id: "eth-everyday",
    title: "Everyday Kurtas",
    subtitle: "When style meets comfort",
    image: indianEverydayKurta,
    to: buildProductFilterUrl({
      title: "Everyday Kurtas",
      gender: "Men",
      categories: ["Kurtas & Kurta Sets"],
      brands: ["Ethnix by Raymond", "Hangup", "Anouk"],
    }),
  },
  {
    id: "eth-trendy",
    title: "Handpicked Trendy Styles",
    subtitle: "Refresh your ethnic wardrobe",
    image: indianTrendyStyles,
    to: buildProductFilterUrl({
      title: "Trendy Indian Wear",
      gender: "Men",
      categories: ["Kurtas & Kurta Sets", "Nehru Jackets", "Sherwanis"],
    }),
  },
];

export const MEN_TRENDING_SPORTS_WEAR: MenEditorialCard[] = [
  {
    id: "sprt-nike",
    title: "Online Exclusive Nike Styles",
    subtitle: "Built for every workout",
    image: sportsExclusive,
    to: buildProductFilterUrl({
      title: "Nike Activewear",
      gender: "Men",
      brands: ["Nike"],
    }),
  },
  {
    id: "sprt-proline",
    title: "Activewear By Proline",
    subtitle: "Step into stretchable comfort",
    image: sportsActivewear,
    to: buildProductFilterUrl({
      title: "Proline Activewear",
      gender: "Men",
      brands: ["Proline"],
    }),
  },
  {
    id: "sprt-asics",
    title: "ASICS Gel Running Shoes",
    subtitle: "Get your A-game on",
    image: sportsRunningShoes,
    to: buildProductFilterUrl({
      title: "ASICS Running Shoes",
      gender: "Men",
      brands: ["ASICS"],
      categories: ["Sports Shoes"],
    }),
  },
  {
    id: "sprt-active",
    title: "Best Of Activewear",
    subtitle: "Transform the way you train",
    image: sportsTraining,
    to: buildProductFilterUrl({
      title: "Best Of Activewear",
      gender: "Men",
      categories: ["Track Pants & Shorts", "Tracksuits", "T-Shirts"],
      brands: ["Nike", "Puma", "Adidas", "HRX by Hrithik Roshan", "HRX"],
    }),
  },
  {
    id: "sprt-footwear",
    title: "Footwear By Nike",
    subtitle: "Join the running revolution",
    image: sportsFootwear,
    to: buildProductFilterUrl({
      title: "Nike Footwear",
      gender: "Men",
      brands: ["Nike"],
      categories: ["Sports Shoes", "Sneakers"],
    }),
    badge: "Bestseller",
  },
];

export const MEN_TRENDING_FOOTWEAR: MenEditorialCard[] = [
  {
    id: "foot-neutral",
    title: "Neutral Shades",
    subtitle: "Pairs cleanly with everything",
    image: footNeutralSneakers,
    to: buildProductFilterUrl({
      title: "Neutral Sneakers",
      gender: "Men",
      categories: ["Sneakers", "Casual Shoes"],
    }),
  },
  {
    id: "foot-dancers",
    title: "Sneakers For Movers",
    subtitle: "Lightweight grip & flexibility",
    image: footDancerSneakers,
    to: buildProductFilterUrl({
      title: "Sneakers For Movers",
      gender: "Men",
      categories: ["Sneakers", "Sports Shoes"],
      brands: ["Nike", "Puma", "Adidas"],
    }),
  },
  {
    id: "foot-printed",
    title: "Printed Sneakers For Men",
    subtitle: "Give everyday staples an edge",
    image: footPrintedSneakers,
    to: buildProductFilterUrl({
      title: "Printed Sneakers",
      gender: "Men",
      categories: ["Sneakers"],
    }),
  },
  {
    id: "foot-outdoor",
    title: "Outback Outdoor Shoes",
    subtitle: "Bring the adventure home",
    image: footOutdoorShoes,
    to: buildProductFilterUrl({
      title: "Outdoor Shoes",
      gender: "Men",
      categories: ["Casual Shoes", "Sports Shoes"],
    }),
  },
  {
    id: "foot-slides",
    title: "Flip-Flops & Sliders",
    subtitle: "Slide right into ease",
    image: footFlipflops,
    to: buildProductFilterUrl({
      title: "Flip-Flops & Sliders",
      gender: "Men",
      categories: ["Flip Flops"],
    }),
  },
];

export const MEN_TRENDING_ACCESSORIES: MenEditorialCard[] = [
  {
    id: "acc-audio",
    title: "Wireless Headphones",
    subtitle: "Tangled wires? Never again",
    image: accHeadphones,
    to: buildProductFilterUrl({
      title: "Wireless Headphones",
      gender: "Men",
      categories: ["Accessories"],
    }),
  },
  {
    id: "acc-sporty-watches",
    title: "Sporty Watches",
    subtitle: "Built for style & performance",
    image: accSportyWatches,
    to: buildProductFilterUrl({
      title: "Sporty Watches",
      gender: "Men",
      categories: ["Watches"],
      brands: ["Fastrack", "Ducati Corse", "Ducati"],
    }),
  },
  {
    id: "acc-white-watches",
    title: "White Dial Watches",
    subtitle: "A classic in every sense",
    image: accWhiteWatches,
    to: buildProductFilterUrl({
      title: "White Dial Watches",
      gender: "Men",
      categories: ["Watches"],
      brands: ["Fossil", "D1 Milano"],
    }),
  },
  {
    id: "acc-fastrack",
    title: "Best Of Fastrack",
    subtitle: "Where sport meets everyday",
    image: accChronographSet,
    to: buildProductFilterUrl({
      title: "Best Of Fastrack",
      gender: "Men",
      brands: ["Fastrack"],
    }),
  },
  {
    id: "acc-minimalist",
    title: "Minimalist Watches",
    subtitle: "Understated style statement",
    image: accMinimalistWatches,
    to: buildProductFilterUrl({
      title: "Minimalist Watches",
      gender: "Men",
      categories: ["Watches"],
    }),
  },
];

export const MEN_POPULAR_SEARCHES: string[] = [
  "Sherwani",
  "Track Pants",
  "Blazers",
  "Sweaters For Men",
  "Men Wedding Dresses",
  "Kurta Pajama",
  "Raincoats",
  "Shorts",
  "Trousers",
  "Waistcoat",
  "Inner Wear",
  "Nightwear",
  "Jeans",
  "Shirts",
  "Jogger Jeans",
  "Men Suits",
  "T Shirts",
  "Sweatshirts",
  "Jackets For Men",
  "Tracksuits",
  "Ripped Jeans",
  "Ethnic Wear",
  "Hoodies",
  "Watches",
  "Shoes",
  "Belts",
  "Swimwear",
  "Dhotis",
  "Boxers",
  "Vests",
  "Thermals",
  "Socks",
  "Sunglasses",
  "Headphones",
  "Wallets",
  "Caps",
  "Ties",
  "Cufflinks",
  "Men Sandals",
  "Floaters",
  "Flip Flops",
  "Bags",
];

export const MEN_SEO_CONTENT = {
  heading: "Men's Shopping At ShopEase: A Superior Experience",
  intro:
    "ShopEase brings together curated menswear, footwear, accessories, and everyday essentials designed for sharp style and lasting comfort. Explore seasonal offers on casual wear, suits, blazers, sneakers, and ethnic favorites without stretching your budget.",
  subHeading: "Online Shopping For Men: Options Unlimited",
  subIntro:
    "Explore a versatile menswear edit at ShopEase designed to take you from relaxed weekends to office meetings and festive gatherings. Here are the key wardrobe categories to build around:",
  items: [
    "Everyday, Formal & Active Apparel: Pair graphic or solid T-shirts and casual shirts with jeans, chinos, or shorts for off-duty comfort. Keep weekday dressing crisp with formal shirts, tailored trousers, blazers, and suits, layer up with sweaters and sweatshirts, or switch to kurtas, Nehru jackets, and sherwanis for celebrations. For workouts and travel, browse moisture-wicking activewear and track sets.",
    "Bags, Watches & Everyday Accessories: Round out any outfit with practical add-ons. Pack smartly for daily commutes or weekend trips with backpacks, messenger bags, and cabin trolleys, track your day with classic analog watches or smart wearables, and finish your outdoor look with UV-protective sunglasses.",
    "Footwear for Every Occasion: Step into structured oxfords, derbies, and loafers for work and formal events, or keep things relaxed with casual sneakers and boat shoes. Choose cushioned running shoes for training sessions, and stock up on sandals, floaters, sliders, and everyday socks for effortless downtime.",
  ],
  paragraphs: [
    "If you like expressive casual staples, browse ShopEase's printed T-shirts featuring bold graphics, pop-culture themes, and statement artwork that pair easily with denim and joggers.",
    "You'll also find daily essentials across innerwear, loungewear, track pants, grooming products, leather wallets, belts, and gifting accessories—all in one place.",
  ],
  closingHeading: "Men's Shopping Made Easy at ShopEase",
  closingBody:
    "Browse verified brands, compare styles side by side, check transparent return windows, and check out in just a few taps with fast doorstep delivery.",
};