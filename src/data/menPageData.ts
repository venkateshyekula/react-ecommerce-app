import heroWorkwear from "../assets/men/hero-workwear.png";
import heroSportswear from "../assets/men/hero-sportswear.png";
import heroBackpacks from "../assets/men/hero-backpacks.png";
import indianWearWhiteKurta from "../assets/men/indian-wear-white-kurta.png";
import footwearNeutralSneakers from "../assets/men/footwear-neutral-sneakers.png";
import accessoriesMinimalWatches from "../assets/men/accessories-minimal-watches.png";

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
    to: "/products?category=Clothing&gender=men",
    image: heroWorkwear,
    imageAlt: "Men formal workwear navy blazer and crisp white shirt",
  },
  {
    id: "sportswear",
    eyebrow: "Activewear",
    title: "Performance Running & Training",
    subtitle: "Breathable tees, joggers & sports shoes — Up to 50% Off",
    ctaLabel: "Explore Activewear",
    to: "/products?category=Footwear&gender=men",
    image: heroSportswear,
    imageAlt: "Men athletic sportswear and running shoes",
  },
  {
    id: "backpacks",
    eyebrow: "Travel & Gear",
    title: "Backpacks & Weekend Luggage",
    subtitle: "Minimalist leather packs & duffel bags — Min. 30% Off",
    ctaLabel: "Shop Bags",
    to: "/products?category=Accessories&gender=men",
    image: heroBackpacks,
    imageAlt: "Matte black leather backpack and canvas weekend duffel",
  },
  {
    id: "indian-wear",
    eyebrow: "Festive & Ethnic",
    title: "Effortless Indian Wear",
    subtitle: "Embroidered kurtas, sets & Nehru jackets",
    ctaLabel: "Shop Ethnic",
    to: "/products?category=Clothing&gender=men",
    image: indianWearWhiteKurta,
    imageAlt: "Ivory white embroidered cotton kurta for men",
  },
  {
    id: "footwear",
    eyebrow: "Footwear Spotlight",
    title: "Neutral Suede Sneakers",
    subtitle: "All-day comfort built for everyday rotation",
    ctaLabel: "Shop Sneakers",
    to: "/products?category=Footwear&gender=men",
    image: footwearNeutralSneakers,
    imageAlt: "Minimalist stone gray suede sneakers for men",
  },
  {
    id: "watches",
    eyebrow: "Accessories Edit",
    title: "Minimalist & Sporty Watches",
    subtitle: "Leather straps, steel mesh & chronographs",
    ctaLabel: "Shop Watches",
    to: "/products?category=Accessories&gender=men",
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
    to: "/products?brand=U.S.%20Polo%20Assn.&gender=men",
    tone: "#eef3f8",
  },
  {
    id: "deal-levis",
    brand: "Levi's",
    offerText: "Min. 40% Off",
    image: footwearNeutralSneakers,
    to: "/products?brand=Levi's&gender=men",
    tone: "#f5f5f6",
  },
  {
    id: "deal-tommy",
    brand: "Tommy Hilfiger",
    offerText: "30–50% Off",
    image: heroWorkwear,
    to: "/products?brand=Tommy%20Hilfiger&gender=men",
    tone: "#f3f5f8",
  },
  {
    id: "deal-ucb",
    brand: "United Colors of Benetton",
    offerText: "40–70% Off",
    image: indianWearWhiteKurta,
    to: "/products?brand=UCB&gender=men",
    tone: "#eef7f3",
  },
  {
    id: "deal-nike",
    brand: "Nike",
    offerText: "Up To 50% Off",
    image: heroSportswear,
    to: "/products?brand=Nike&gender=men",
    tone: "#f7f3ee",
  },
  {
    id: "deal-puma",
    brand: "Puma",
    offerText: "30–70% Off",
    image: heroSportswear,
    to: "/products?brand=Puma&gender=men",
    tone: "#f3f0f8",
  },
  {
    id: "deal-skechers",
    brand: "Skechers",
    offerText: "Up To 40% Off",
    image: footwearNeutralSneakers,
    to: "/products?brand=Skechers&gender=men",
    tone: "#eef4f8",
  },
  {
    id: "deal-crocs",
    brand: "Crocs",
    offerText: "Up To 50% Off",
    image: heroBackpacks,
    to: "/products?brand=Crocs&gender=men",
    tone: "#f5f5f6",
  },
];

export const MEN_CATEGORIES_TO_BAG: MenCategoryCircleCard[] = [
  {
    id: "cat-shirts",
    label: "Shirts",
    image: heroWorkwear,
    to: "/products?category=Clothing&gender=men",
    tone: "#e6eff6",
  },
  {
    id: "cat-tshirts",
    label: "T-Shirts",
    image: heroSportswear,
    to: "/products?category=Clothing&gender=men",
    tone: "#fce8de",
  },
  {
    id: "cat-jeans",
    label: "Jeans",
    image: heroBackpacks,
    to: "/products?category=Clothing&gender=men",
    tone: "#ece6f5",
  },
  {
    id: "cat-trousers",
    label: "Shorts & Trousers",
    image: indianWearWhiteKurta,
    to: "/products?category=Clothing&gender=men",
    tone: "#e8efe5",
  },
  {
    id: "cat-casual-shoes",
    label: "Casual Shoes",
    image: footwearNeutralSneakers,
    to: "/products?category=Footwear&gender=men",
    tone: "#ede5f3",
  },
  {
    id: "cat-watches",
    label: "Watches & Gear",
    image: accessoriesMinimalWatches,
    to: "/products?category=Accessories&gender=men",
    tone: "#f5e8eb",
  },
];

export const MEN_EXPLORE_TOP_BRANDS: MenBrandDealCard[] = [
  {
    id: "explore-nike",
    brand: "Nike",
    offerText: "Fitness Collection",
    image: heroSportswear,
    to: "/products?brand=Nike&gender=men",
    tone: "#f5f5f6",
  },
  {
    id: "explore-levis",
    brand: "Levi's",
    offerText: "Flat 50% Off",
    image: heroWorkwear,
    to: "/products?brand=Levi's&gender=men",
    tone: "#f7f3ee",
  },
  {
    id: "explore-roadster",
    brand: "Roadster",
    offerText: "40–70% Off",
    image: heroBackpacks,
    to: "/products?brand=Roadster&gender=men",
    tone: "#f4f1ec",
  },
  {
    id: "explore-jack-jones",
    brand: "Jack & Jones",
    offerText: "Up To 60% Off",
    image: heroWorkwear,
    to: "/products?brand=Jack%20%26%20Jones&gender=men",
    tone: "#f2f4f7",
  },
  {
    id: "explore-hrx",
    brand: "HRX",
    offerText: "30–70% Off",
    image: heroSportswear,
    to: "/products?brand=HRX&gender=men",
    tone: "#e8f5f3",
  },
];

export const MEN_LUXE_BRANDS: MenLuxeCard[] = [
  {
    id: "luxe-farah",
    brand: "FARAH",
    tagline: "The Iconic Heritage",
    image: heroWorkwear,
    to: "/products?category=Clothing&gender=men",
  },
  {
    id: "luxe-collective",
    brand: "THE COLLECTIVE",
    tagline: "Created For The Luxe Life",
    image: indianWearWhiteKurta,
    to: "/products?category=Clothing&gender=men",
  },
  {
    id: "luxe-penguin",
    brand: "ORIGINAL PENGUIN",
    tagline: "An American Classic",
    image: heroWorkwear,
    to: "/products?category=Clothing&gender=men",
  },
  {
    id: "luxe-d1-milano",
    brand: "D1 MILANO",
    tagline: "Made To Stand Out",
    image: accessoriesMinimalWatches,
    to: "/products?category=Accessories&gender=men",
  },
  {
    id: "luxe-hugo",
    brand: "HUGO",
    tagline: "Elan Meets Effortless",
    image: heroBackpacks,
    to: "/products?category=Clothing&gender=men",
  },
  {
    id: "luxe-ducati",
    brand: "DUCATI CORSE",
    tagline: "Sports Meets Style",
    image: accessoriesMinimalWatches,
    to: "/products?category=Accessories&gender=men",
  },
];

export const MEN_TRENDING_INDIAN_WEAR: MenEditorialCard[] = [
  {
    id: "eth-whites",
    title: "All White Indian Wear",
    subtitle: "For an always cool outlook",
    image: indianWearWhiteKurta,
    to: "/products?category=Clothing&gender=men",
  },
  {
    id: "eth-casuals",
    title: "Ethnic Casuals",
    subtitle: "Smart comfort for everyday",
    image: indianWearWhiteKurta,
    to: "/products?category=Clothing&gender=men",
  },
  {
    id: "eth-printed",
    title: "Printed Kurta Sets",
    subtitle: "Festive wear your family will love",
    image: indianWearWhiteKurta,
    to: "/products?category=Clothing&gender=men",
  },
  {
    id: "eth-everyday",
    title: "Everyday Kurtas",
    subtitle: "When style meets comfort",
    image: indianWearWhiteKurta,
    to: "/products?category=Clothing&gender=men",
  },
  {
    id: "eth-trendy",
    title: "Handpicked Trendy Styles",
    subtitle: "Refresh your ethnic wardrobe",
    image: indianWearWhiteKurta,
    to: "/products?category=Clothing&gender=men",
  },
];

export const MEN_TRENDING_SPORTS_WEAR: MenEditorialCard[] = [
  {
    id: "sprt-nike",
    title: "Online Exclusive Nike Styles",
    subtitle: "Built for every workout",
    image: heroSportswear,
    to: "/products?brand=Nike&gender=men",
  },
  {
    id: "sprt-proline",
    title: "Activewear By Proline",
    subtitle: "Step into stretchable comfort",
    image: heroSportswear,
    to: "/products?category=Clothing&gender=men",
  },
  {
    id: "sprt-asics",
    title: "ASICS Gel Running Shoes",
    subtitle: "Get your A-game on",
    image: footwearNeutralSneakers,
    to: "/products?category=Footwear&gender=men",
  },
  {
    id: "sprt-active",
    title: "Best Of Activewear",
    subtitle: "Transform the way you train",
    image: heroSportswear,
    to: "/products?category=Clothing&gender=men",
  },
  {
    id: "sprt-footwear",
    title: "Footwear By Nike",
    subtitle: "Join the running revolution",
    image: footwearNeutralSneakers,
    to: "/products?category=Footwear&gender=men",
    badge: "Bestseller",
  },
];

export const MEN_TRENDING_FOOTWEAR: MenEditorialCard[] = [
  {
    id: "foot-neutral",
    title: "Neutral Shades",
    subtitle: "Pairs cleanly with everything",
    image: footwearNeutralSneakers,
    to: "/products?category=Footwear&gender=men",
  },
  {
    id: "foot-dancers",
    title: "Sneakers For Movers",
    subtitle: "Lightweight grip & flexibility",
    image: footwearNeutralSneakers,
    to: "/products?category=Footwear&gender=men",
  },
  {
    id: "foot-printed",
    title: "Printed Sneakers For Men",
    subtitle: "Give everyday staples an edge",
    image: footwearNeutralSneakers,
    to: "/products?category=Footwear&gender=men",
  },
  {
    id: "foot-outdoor",
    title: "Outback Outdoor Shoes",
    subtitle: "Bring the adventure home",
    image: footwearNeutralSneakers,
    to: "/products?category=Footwear&gender=men",
  },
  {
    id: "foot-slides",
    title: "Flip-Flops & Sliders",
    subtitle: "Slide right into ease",
    image: footwearNeutralSneakers,
    to: "/products?category=Footwear&gender=men",
  },
];

export const MEN_TRENDING_ACCESSORIES: MenEditorialCard[] = [
  {
    id: "acc-audio",
    title: "Wireless Headphones",
    subtitle: "Tangled wires? Never again",
    image: accessoriesMinimalWatches,
    to: "/products?category=Accessories&gender=men",
  },
  {
    id: "acc-sporty-watches",
    title: "Sporty Watches",
    subtitle: "Built for style & performance",
    image: accessoriesMinimalWatches,
    to: "/products?category=Accessories&gender=men",
  },
  {
    id: "acc-white-watches",
    title: "White Dial Watches",
    subtitle: "A classic in every sense",
    image: accessoriesMinimalWatches,
    to: "/products?category=Accessories&gender=men",
  },
  {
    id: "acc-fastrack",
    title: "Best Of Fastrack",
    subtitle: "Where sport meets everyday",
    image: accessoriesMinimalWatches,
    to: "/products?category=Accessories&gender=men",
  },
  {
    id: "acc-minimalist",
    title: "Minimalist Watches",
    subtitle: "Understated style statement",
    image: accessoriesMinimalWatches,
    to: "/products?category=Accessories&gender=men",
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
  heading: "MEN’S SHOPPING AT SHOP EASE: A SUPERIOR EXPERIENCE",
  intro:
    "ShopEase brings together curated menswear, footwear, accessories, and everyday essentials designed for sharp style and lasting comfort. Explore seasonal offers on casual wear, suits, blazers, sneakers, and ethnic favorites without stretching your budget.",
  subHeading: "ONLINE SHOPPING FOR MEN: OPTIONS UNLIMITED",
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