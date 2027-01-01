import heroWorkwear from "../assets/men/hero-workwear.png";
import heroSportswear from "../assets/men/hero-sportswear.png";
import heroBackpacks from "../assets/men/hero-backpacks.png";
import indianWearWhiteKurta from "../assets/men/indian-wear-white-kurta.png";
import footwearNeutralSneakers from "../assets/men/footwear-neutral-sneakers.png";
import accessoriesMinimalWatches from "../assets/men/accessories-minimal-watches.png";
import { buildProductFilterUrl } from "../utils/productFilterUrl";

export interface MenHeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  to: string;
  image: string;
  imageAlt: string;
}

export interface MenBrandDealCard {
  id: string;
  brand: string;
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
    id: "workwear",
    eyebrow: "Formal Edit",
    title: "Sharp Workwear For Every Day",
    subtitle: "Tailored blazers, crisp shirts & trousers — 10–50% Off",
    ctaLabel: "Shop Workwear",
    to: buildProductFilterUrl({
      title: "Sharp Workwear For Every Day",
      gender: "Men",
      categories: ["Blazers & Coats", "Formal Shirts", "Formal Trousers", "Suits"],
      brands: ["Peter England", "Louis Philippe", "Allen Solly", "Jack & Jones"],
      discount: "ABOVE_10",
    }),
    image: heroWorkwear,
    imageAlt: "Men formal workwear navy blazer and crisp white shirt",
  },
  {
    id: "sportswear",
    eyebrow: "Activewear",
    title: "Performance Running & Training",
    subtitle: "Breathable tees, joggers & sports shoes — Up to 50% Off",
    ctaLabel: "Explore Activewear",
    to: buildProductFilterUrl({
      title: "Performance Running & Training",
      gender: "Men",
      categories: ["T-Shirts", "Track Pants & Shorts", "Tracksuits", "Sports Shoes"],
      brands: ["Nike", "Puma", "Adidas", "HRX by Hrithik Roshan", "HRX"],
      discount: "ABOVE_20",
    }),
    image: heroSportswear,
    imageAlt: "Men athletic sportswear and running shoes",
  },
  {
    id: "backpacks",
    eyebrow: "Travel & Gear",
    title: "Backpacks & Weekend Luggage",
    subtitle: "Minimalist leather packs & duffel bags — Min. 30% Off",
    ctaLabel: "Shop Bags",
    to: buildProductFilterUrl({
      title: "Backpacks & Weekend Luggage",
      gender: "Men",
      categories: ["Bags & Backpacks", "Belts", "Wallets"],
      discount: "ABOVE_30",
    }),
    image: heroBackpacks,
    imageAlt: "Matte black leather backpack and canvas weekend duffel",
  },
  {
    id: "indian-wear",
    eyebrow: "Festive & Ethnic",
    title: "Effortless Indian Wear",
    subtitle: "Embroidered kurtas, sets & Nehru jackets",
    ctaLabel: "Shop Ethnic",
    to: buildProductFilterUrl({
      title: "Effortless Indian Wear",
      gender: "Men",
      categories: ["Kurtas & Kurta Sets", "Nehru Jackets", "Sherwanis", "Dhotis"],
      brands: ["Ethnix by Raymond", "Hangup", "Anouk"],
    }),
    image: indianWearWhiteKurta,
    imageAlt: "Ivory white embroidered cotton kurta for men",
  },
  {
    id: "footwear",
    eyebrow: "Footwear Spotlight",
    title: "Neutral Suede Sneakers",
    subtitle: "All-day comfort built for everyday rotation",
    ctaLabel: "Shop Sneakers",
    to: buildProductFilterUrl({
      title: "Neutral Suede Sneakers",
      gender: "Men",
      categories: ["Sneakers", "Casual Shoes", "Sports Shoes"],
      brands: ["Nike", "Puma", "Adidas", "Skechers"],
    }),
    image: footwearNeutralSneakers,
    imageAlt: "Minimalist stone gray suede sneakers for men",
  },
  {
    id: "watches",
    eyebrow: "Accessories Edit",
    title: "Minimalist & Sporty Watches",
    subtitle: "Leather straps, steel mesh & chronographs",
    ctaLabel: "Shop Watches",
    to: buildProductFilterUrl({
      title: "Minimalist & Sporty Watches",
      gender: "Men",
      categories: ["Watches"],
      brands: ["Fastrack", "D1 Milano", "Ducati Corse", "Fossil"],
    }),
    image: accessoriesMinimalWatches,
    imageAlt: "Minimalist silver and matte black men wristwatches",
  },
];

export const MEN_BIGGEST_BRAND_DEALS: MenBrandDealCard[] = [
  {
    id: "deal-uspa",
    brand: "U.S. Polo Assn.",
    offerText: "30–60% Off",
    image: heroWorkwear,
    to: buildProductFilterUrl({
      title: "U.S. Polo Assn.",
      gender: "Men",
      brands: ["U.S. Polo Assn."],
      discount: "ABOVE_30",
    }),
    tone: "#eef3f8",
  },
  {
    id: "deal-levis",
    brand: "Levi's",
    offerText: "Min. 40% Off",
    image: footwearNeutralSneakers,
    to: buildProductFilterUrl({
      title: "Levi's",
      gender: "Men",
      brands: ["Levi's", "Levis"],
      discount: "ABOVE_40",
    }),
    tone: "#f5f5f6",
  },
  {
    id: "deal-tommy",
    brand: "Tommy Hilfiger",
    offerText: "30–50% Off",
    image: heroWorkwear,
    to: buildProductFilterUrl({
      title: "Tommy Hilfiger",
      gender: "Men",
      brands: ["Tommy Hilfiger"],
      discount: "ABOVE_30",
    }),
    tone: "#f3f5f8",
  },
  {
    id: "deal-ucb",
    brand: "United Colors of Benetton",
    offerText: "40–70% Off",
    image: indianWearWhiteKurta,
    to: buildProductFilterUrl({
      title: "United Colors of Benetton",
      gender: "Men",
      brands: ["United Colors of Benetton"],
      discount: "ABOVE_40",
    }),
    tone: "#eef7f3",
  },
  {
    id: "deal-nike",
    brand: "Nike",
    offerText: "Up To 50% Off",
    image: heroSportswear,
    to: buildProductFilterUrl({
      title: "Nike",
      gender: "Men",
      brands: ["Nike"],
      discount: "ABOVE_10",
    }),
    tone: "#f7f3ee",
  },
  {
    id: "deal-puma",
    brand: "Puma",
    offerText: "30–70% Off",
    image: heroSportswear,
    to: buildProductFilterUrl({
      title: "Puma",
      gender: "Men",
      brands: ["Puma"],
      discount: "ABOVE_30",
    }),
    tone: "#f3f0f8",
  },
  {
    id: "deal-skechers",
    brand: "Skechers",
    offerText: "Up To 40% Off",
    image: footwearNeutralSneakers,
    to: buildProductFilterUrl({
      title: "Skechers",
      gender: "Men",
      brands: ["Skechers"],
      discount: "ABOVE_10",
    }),
    tone: "#eef4f8",
  },
  {
    id: "deal-crocs",
    brand: "Crocs",
    offerText: "Up To 50% Off",
    image: heroBackpacks,
    to: buildProductFilterUrl({
      title: "Crocs",
      gender: "Men",
      brands: ["Crocs"],
      discount: "ABOVE_10",
    }),
    tone: "#f5f5f6",
  },
];

export const MEN_CATEGORIES_TO_BAG: MenCategoryCircleCard[] = [
  {
    id: "cat-shirts",
    label: "Shirts",
    image: heroWorkwear,
    to: buildProductFilterUrl({
      title: "Men's Shirts",
      gender: "Men",
      categories: ["Casual Shirts", "Formal Shirts"],
    }),
    tone: "#e6eff6",
  },
  {
    id: "cat-tshirts",
    label: "T-Shirts",
    image: heroSportswear,
    to: buildProductFilterUrl({
      title: "Men's T-Shirts",
      gender: "Men",
      categories: ["T-Shirts"],
    }),
    tone: "#fce8de",
  },
  {
    id: "cat-jeans",
    label: "Jeans",
    image: heroBackpacks,
    to: buildProductFilterUrl({
      title: "Men's Jeans",
      gender: "Men",
      categories: ["Jeans"],
    }),
    tone: "#ece6f5",
  },
  {
    id: "cat-trousers",
    label: "Shorts & Trousers",
    image: indianWearWhiteKurta,
    to: buildProductFilterUrl({
      title: "Shorts & Trousers",
      gender: "Men",
      categories: ["Shorts", "Formal Trousers"],
    }),
    tone: "#e8efe5",
  },
  {
    id: "cat-casual-shoes",
    label: "Casual Shoes",
    image: footwearNeutralSneakers,
    to: buildProductFilterUrl({
      title: "Casual Shoes",
      gender: "Men",
      categories: ["Casual Shoes", "Sneakers"],
    }),
    tone: "#ede5f3",
  },
  {
    id: "cat-watches",
    label: "Watches & Gear",
    image: accessoriesMinimalWatches,
    to: buildProductFilterUrl({
      title: "Watches & Gear",
      gender: "Men",
      categories: ["Watches", "Belts", "Wallets"],
    }),
    tone: "#f5e8eb",
  },
];

export const MEN_EXPLORE_TOP_BRANDS: MenBrandDealCard[] = [
  {
    id: "explore-nike",
    brand: "Nike",
    offerText: "Fitness Collection",
    image: heroSportswear,
    to: buildProductFilterUrl({
      title: "Nike Fitness Collection",
      gender: "Men",
      brands: ["Nike"],
      categories: ["Sports Shoes", "T-Shirts", "Track Pants & Shorts"],
    }),
    tone: "#f5f5f6",
  },
  {
    id: "explore-levis",
    brand: "Levi's",
    offerText: "Flat 50% Off",
    image: heroWorkwear,
    to: buildProductFilterUrl({
      title: "Levi's Flat 50% Off",
      gender: "Men",
      brands: ["Levi's", "Levis"],
      discount: "ABOVE_50",
    }),
    tone: "#f7f3ee",
  },
  {
    id: "explore-roadster",
    brand: "Roadster",
    offerText: "40–70% Off",
    image: heroBackpacks,
    to: buildProductFilterUrl({
      title: "Roadster Deals",
      gender: "Men",
      brands: ["Roadster"],
      discount: "ABOVE_40",
    }),
    tone: "#f4f1ec",
  },
  {
    id: "explore-jack-jones",
    brand: "Jack & Jones",
    offerText: "Up To 60% Off",
    image: heroWorkwear,
    to: buildProductFilterUrl({
      title: "Jack & Jones",
      gender: "Men",
      brands: ["Jack & Jones"],
      discount: "ABOVE_10",
    }),
    tone: "#f2f4f7",
  },
  {
    id: "explore-hrx",
    brand: "HRX",
    offerText: "30–70% Off",
    image: heroSportswear,
    to: buildProductFilterUrl({
      title: "HRX Activewear",
      gender: "Men",
      brands: ["HRX", "HRX by Hrithik Roshan"],
      discount: "ABOVE_30",
    }),
    tone: "#e8f5f3",
  },
];

export const MEN_LUXE_BRANDS: MenLuxeCard[] = [
  {
    id: "luxe-farah",
    brand: "FARAH",
    tagline: "The Iconic Heritage",
    image: heroWorkwear,
    to: buildProductFilterUrl({
      title: "FARAH",
      gender: "Men",
      brands: ["Farah"],
    }),
  },
  {
    id: "luxe-collective",
    brand: "THE COLLECTIVE",
    tagline: "Created For The Luxe Life",
    image: indianWearWhiteKurta,
    to: buildProductFilterUrl({
      title: "The Collective",
      gender: "Men",
      brands: ["The Collective"],
    }),
  },
  {
    id: "luxe-penguin",
    brand: "ORIGINAL PENGUIN",
    tagline: "An American Classic",
    image: heroWorkwear,
    to: buildProductFilterUrl({
      title: "Original Penguin",
      gender: "Men",
      brands: ["Original Penguin", "Penguin"],
    }),
  },
  {
    id: "luxe-d1-milano",
    brand: "D1 MILANO",
    tagline: "Made To Stand Out",
    image: accessoriesMinimalWatches,
    to: buildProductFilterUrl({
      title: "D1 Milano",
      gender: "Men",
      brands: ["D1 Milano"],
    }),
  },
  {
    id: "luxe-hugo",
    brand: "HUGO",
    tagline: "Elan Meets Effortless",
    image: heroBackpacks,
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
    image: accessoriesMinimalWatches,
    to: buildProductFilterUrl({
      title: "Ducati Corse",
      gender: "Men",
      brands: ["Ducati Corse", "Ducati"],
    }),
  },
];

export const MEN_TRENDING_INDIAN_WEAR: MenEditorialCard[] = [
  {
    id: "eth-whites",
    title: "All White Indian Wear",
    subtitle: "For an always cool outlook",
    image: indianWearWhiteKurta,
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
    image: indianWearWhiteKurta,
    to: buildProductFilterUrl({
      title: "Ethnic Casuals",
      gender: "Men",
      categories: ["Kurtas & Kurta Sets", "Nehru Jackets"],
    }),
  },
  {
    id: "eth-printed",
    title: "Printed Kurta Sets",
    subtitle: "Festive wear your family will love",
    image: indianWearWhiteKurta,
    to: buildProductFilterUrl({
      title: "Printed Kurta Sets",
      gender: "Men",
      categories: ["Kurtas & Kurta Sets"],
    }),
  },
  {
    id: "eth-everyday",
    title: "Everyday Kurtas",
    subtitle: "When style meets comfort",
    image: indianWearWhiteKurta,
    to: buildProductFilterUrl({
      title: "Everyday Kurtas",
      gender: "Men",
      categories: ["Kurtas & Kurta Sets"],
      brands: ["Ethnix by Raymond", "Hangup"],
    }),
  },
  {
    id: "eth-trendy",
    title: "Handpicked Trendy Styles",
    subtitle: "Refresh your ethnic wardrobe",
    image: indianWearWhiteKurta,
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
    image: heroSportswear,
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
    image: heroSportswear,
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
    image: footwearNeutralSneakers,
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
    image: heroSportswear,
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
    image: footwearNeutralSneakers,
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
    image: footwearNeutralSneakers,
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
    image: footwearNeutralSneakers,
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
    image: footwearNeutralSneakers,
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
    image: footwearNeutralSneakers,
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
    image: footwearNeutralSneakers,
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
    image: accessoriesMinimalWatches,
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
    image: accessoriesMinimalWatches,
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
    image: accessoriesMinimalWatches,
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
    image: accessoriesMinimalWatches,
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
    image: accessoriesMinimalWatches,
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