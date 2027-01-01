import heroWesternDresses from "../assets/women/hero-western-dresses.png";
import heroIndianSarees from "../assets/women/hero-indian-sarees.png";
import heroHandbagsFlats from "../assets/women/hero-handbags-flats.png";
import indianWearMustardKurta from "../assets/women/indian-wear-mustard-kurta.png";
import footwearPastelHeels from "../assets/women/footwear-pastel-heels.png";
import accessoriesRoseGoldWatch from "../assets/women/accessories-rose-gold-watch.png";
import { buildProductFilterUrl } from "../utils/productFilterUrl";

export interface WomenHeroSlide {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  path: string;
  image: string;
  alt: string;
}

export interface WomenDealCard {
  id: string;
  brand: string;
  offer: string;
  image: string;
  path: string;
}

export interface WomenCategoryCard {
  id: string;
  label: string;
  image: string;
  path: string;
}

export interface WomenEditorialCard {
  id: string;
  title: string;
  subtitle: string;
  badge?: string;
  image: string;
  path: string;
}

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

export const WOMEN_HERO_SLIDES: WomenHeroSlide[] = [
  {
    id: "women-hero-dresses",
    tag: "WESTERN EDIT",
    title: "Statement Party Dresses",
    subtitle: "Dressberry, Vero Moda & Mango — 50–70% Off",
    ctaLabel: "SHOP DRESSES",
    path: buildProductFilterUrl({
      title: "Statement Party Dresses",
      gender: "Women",
      categories: ["Dresses"],
      brands: ["Dressberry", "DressBerry", "Vero Moda", "Mango"],
      discount: "ABOVE_50",
    }),
    image: heroWesternDresses,
    alt: "Women's metallic gold and champagne pleated party dresses",
  },
  {
    id: "women-hero-sarees",
    tag: "ETHNIC & FESTIVE",
    title: "Timeless Silk Sarees",
    subtitle: "Handloom drapes, embroidered kurtas & festive sets",
    ctaLabel: "SHOP ETHNIC",
    path: buildProductFilterUrl({
      title: "Timeless Silk Sarees",
      gender: "Women",
      categories: ["Sarees", "Kurtas & Suits", "Kurta Sets", "Kurtas"],
    }),
    image: heroIndianSarees,
    alt: "Woman wearing an ivory and pastel gold embroidered silk saree",
  },
  {
    id: "women-hero-bags-heels",
    tag: "BAGS & FOOTWEAR",
    title: "Elevated Everyday Carry",
    subtitle: "Structured totes, sling bags & comfort block heels",
    ctaLabel: "SHOP ACCESSORIES",
    path: buildProductFilterUrl({
      title: "Elevated Everyday Carry",
      gender: "Women",
      categories: ["Handbags", "Heels", "Flats"],
    }),
    image: heroHandbagsFlats,
    alt: "Dusty blue structured tote handbag and blush pink block heels",
  },
  {
    id: "women-hero-indian",
    tag: "FESTIVE FAVORITES",
    title: "Regal Kurta Sets",
    subtitle: "Biba, W for Woman, Anouk & Sangria",
    ctaLabel: "SHOP KURTAS",
    path: buildProductFilterUrl({
      title: "Regal Kurta Sets",
      gender: "Women",
      categories: ["Kurta Sets", "Kurtas", "Kurtas & Suits"],
      brands: ["Biba", "W for Woman", "Anouk", "Sangria"],
    }),
    image: indianWearMustardKurta,
    alt: "Mustard yellow embroidered cotton kurta set",
  },
  {
    id: "women-hero-footwear",
    tag: "STEP IN STYLE",
    title: "Heels & Pastel Sneakers",
    subtitle: "Rocia, Dressberry & Kook N Keech — Up to 50% Off",
    ctaLabel: "SHOP FOOTWEAR",
    path: buildProductFilterUrl({
      title: "Heels & Pastel Sneakers",
      gender: "Women",
      categories: ["Heels", "Flats", "Sneakers", "Sports Shoes"],
      brands: ["Rocia", "Dressberry", "DressBerry"],
      discount: "ABOVE_10",
    }),
    image: footwearPastelHeels,
    alt: "Metallic rose gold strappy block heels and cream sneakers",
  },
  {
    id: "women-hero-watches",
    tag: "FINISHING TOUCHES",
    title: "Watches & Fine Jewellery",
    subtitle: "Rose gold dials, kundan drops & everyday accents",
    ctaLabel: "SHOP WATCHES",
    path: buildProductFilterUrl({
      title: "Watches & Fine Jewellery",
      gender: "Women",
      categories: ["Watches & Wearables", "Watches", "Earrings", "Gold Rings"],
    }),
    image: accessoriesRoseGoldWatch,
    alt: "Rose gold mesh watch and kundan pearl drop earrings",
  },
];

export const WOMEN_BIGGEST_DEALS: WomenDealCard[] = [
  {
    id: "deal-biba",
    brand: "BIBA",
    offer: "30–60% Off",
    image: indianWearMustardKurta,
    path: buildProductFilterUrl({
      title: "BIBA",
      gender: "Women",
      brands: ["Biba"],
      discount: "ABOVE_30",
    }),
  },
  {
    id: "deal-w",
    brand: "W for Woman",
    offer: "30–60% Off",
    image: heroIndianSarees,
    path: buildProductFilterUrl({
      title: "W for Woman",
      gender: "Women",
      brands: ["W for Woman"],
      discount: "ABOVE_30",
    }),
  },
  {
    id: "deal-marks-spencer",
    brand: "Marks & Spencer",
    offer: "Up To 60% Off",
    image: heroWesternDresses,
    path: buildProductFilterUrl({
      title: "Marks & Spencer",
      gender: "Women",
      brands: ["Marks & Spencer"],
      discount: "ABOVE_10",
    }),
  },
  {
    id: "deal-vero-moda",
    brand: "Vero Moda",
    offer: "Min. 50% Off",
    image: heroWesternDresses,
    path: buildProductFilterUrl({
      title: "Vero Moda",
      gender: "Women",
      brands: ["Vero Moda"],
      discount: "ABOVE_50",
    }),
  },
  {
    id: "deal-only",
    brand: "ONLY",
    offer: "Min. 50% Off",
    image: heroHandbagsFlats,
    path: buildProductFilterUrl({
      title: "ONLY",
      gender: "Women",
      brands: ["ONLY"],
      discount: "ABOVE_50",
    }),
  },
  {
    id: "deal-forever21",
    brand: "Forever 21",
    offer: "35–55% Off",
    image: heroWesternDresses,
    path: buildProductFilterUrl({
      title: "Forever 21",
      gender: "Women",
      brands: ["Forever 21"],
      discount: "ABOVE_30",
    }),
  },
  {
    id: "deal-levis",
    brand: "Levi's",
    offer: "Min. 30% Off",
    image: footwearPastelHeels,
    path: buildProductFilterUrl({
      title: "Levi's",
      gender: "Women",
      brands: ["Levi's", "Levis"],
      discount: "ABOVE_30",
    }),
  },
  {
    id: "deal-nike-puma",
    brand: "Nike & Puma",
    offer: "Up To 45% Off",
    image: footwearPastelHeels,
    path: buildProductFilterUrl({
      title: "Nike & Puma Footwear",
      gender: "Women",
      brands: ["Nike", "Puma"],
      categories: ["Sports Shoes", "Sneakers"],
      discount: "ABOVE_10",
    }),
  },
];

export const WOMEN_CATEGORIES_TO_BAG: WomenCategoryCard[] = [
  {
    id: "cat-kurtas",
    label: "Kurtas & Sets",
    image: indianWearMustardKurta,
    path: buildProductFilterUrl({
      title: "Kurtas & Sets",
      gender: "Women",
      categories: ["Kurtas", "Kurta Sets", "Kurtas & Suits"],
    }),
  },
  {
    id: "cat-sarees",
    label: "Sarees",
    image: heroIndianSarees,
    path: buildProductFilterUrl({
      title: "Sarees",
      gender: "Women",
      categories: ["Sarees"],
    }),
  },
  {
    id: "cat-dresses",
    label: "Dresses",
    image: heroWesternDresses,
    path: buildProductFilterUrl({
      title: "Dresses",
      gender: "Women",
      categories: ["Dresses"],
    }),
  },
  {
    id: "cat-heels",
    label: "Flats & Heels",
    image: footwearPastelHeels,
    path: buildProductFilterUrl({
      title: "Flats & Heels",
      gender: "Women",
      categories: ["Flats", "Heels"],
    }),
  },
  {
    id: "cat-handbags",
    label: "Handbags",
    image: heroHandbagsFlats,
    path: buildProductFilterUrl({
      title: "Handbags",
      gender: "Women",
      categories: ["Handbags"],
    }),
  },
  {
    id: "cat-jewellery",
    label: "Jewellery",
    image: accessoriesRoseGoldWatch,
    path: buildProductFilterUrl({
      title: "Jewellery",
      gender: "Women",
      categories: ["Earrings", "Gold Rings"],
    }),
  },
];

export const WOMEN_TOP_BRANDS: WomenDealCard[] = [
  {
    id: "top-only",
    brand: "ONLY",
    offer: "Up To 60% Off",
    image: heroWesternDresses,
    path: buildProductFilterUrl({
      title: "ONLY",
      gender: "Women",
      brands: ["ONLY"],
      discount: "ABOVE_10",
    }),
  },
  {
    id: "top-anouk",
    brand: "Anouk",
    offer: "40–60% Off",
    image: indianWearMustardKurta,
    path: buildProductFilterUrl({
      title: "Anouk",
      gender: "Women",
      brands: ["Anouk"],
      discount: "ABOVE_40",
    }),
  },
  {
    id: "top-mac",
    brand: "M.A.C",
    offer: "Starting At ₹1950",
    image: accessoriesRoseGoldWatch,
    path: buildProductFilterUrl({
      title: "M.A.C",
      gender: "Women",
      brands: ["M.A.C"],
    }),
  },
  {
    id: "top-w",
    brand: "W for Woman",
    offer: "Up To 40% Off",
    image: heroIndianSarees,
    path: buildProductFilterUrl({
      title: "W for Woman",
      gender: "Women",
      brands: ["W for Woman"],
      discount: "ABOVE_10",
    }),
  },
  {
    id: "top-hm",
    brand: "H&M",
    offer: "Starting At ₹599",
    image: heroWesternDresses,
    path: buildProductFilterUrl({
      title: "H&M",
      gender: "Women",
      brands: ["H&M"],
    }),
  },
];

export const WOMEN_TRENDING_WESTERN: WomenEditorialCard[] = [
  {
    id: "west-moss",
    title: "Moss & Melange",
    subtitle: "Earthy utility silhouettes for the season",
    image: heroWesternDresses,
    path: buildProductFilterUrl({
      title: "Moss & Melange",
      gender: "Women",
      brands: ["Mango"],
    }),
  },
  {
    id: "west-colorblock",
    title: "Modern Colourblocking",
    subtitle: "Clean neutrals built for easy layering",
    image: heroHandbagsFlats,
    path: buildProductFilterUrl({
      title: "Modern Colourblocking",
      gender: "Women",
      brands: ["Dorothy Perkins"],
    }),
  },
  {
    id: "west-red-tops",
    title: "Statement Tops & Tees",
    subtitle: "Bold everyday staples with crisp fits",
    image: heroWesternDresses,
    path: buildProductFilterUrl({
      title: "Statement Tops & Tees",
      gender: "Women",
      categories: ["Tops"],
    }),
  },
  {
    id: "west-daily-tees",
    title: "Smart Daily Wear Tees",
    subtitle: "Breathable cotton basics you'll re-wear",
    badge: "BESTSELLER",
    image: heroWesternDresses,
    path: buildProductFilterUrl({
      title: "Smart Daily Wear Tees",
      gender: "Women",
      brands: ["H&M"],
      categories: ["Tops"],
    }),
  },
  {
    id: "west-wide-jeans",
    title: "High-Rise Denim",
    subtitle: "Relaxed wide-leg and skinny fits",
    image: heroHandbagsFlats,
    path: buildProductFilterUrl({
      title: "High-Rise Denim",
      gender: "Women",
      categories: ["Jeans"],
    }),
  },
];

export const WOMEN_TRENDING_INDIAN: WomenEditorialCard[] = [
  {
    id: "ind-prints",
    title: "Print Paradise",
    subtitle: "Block prints and playful floral drapes",
    image: heroIndianSarees,
    path: buildProductFilterUrl({
      title: "Print Paradise",
      gender: "Women",
      brands: ["Anouk"],
    }),
  },
  {
    id: "ind-mustard",
    title: "Regal Mustard",
    subtitle: "Warm festive tones crafted in cotton silk",
    image: indianWearMustardKurta,
    path: buildProductFilterUrl({
      title: "Regal Mustard",
      gender: "Women",
      categories: ["Kurta Sets", "Kurtas"],
    }),
  },
  {
    id: "ind-fusion",
    title: "Fusion Dresses By W",
    subtitle: "Flowy silhouettes with ethnic detailing",
    image: heroIndianSarees,
    path: buildProductFilterUrl({
      title: "Fusion Dresses By W",
      gender: "Women",
      brands: ["W for Woman"],
    }),
  },
  {
    id: "ind-biba",
    title: "Kurta Sets By Biba",
    subtitle: "Matched sets ready for every celebration",
    badge: "BESTSELLER",
    image: indianWearMustardKurta,
    path: buildProductFilterUrl({
      title: "Kurta Sets By Biba",
      gender: "Women",
      brands: ["Biba"],
      categories: ["Kurta Sets", "Kurtas"],
    }),
  },
  {
    id: "ind-sangria",
    title: "Summer-Ready Ethnic",
    subtitle: "Light breathable weaves for daytime ease",
    image: heroIndianSarees,
    path: buildProductFilterUrl({
      title: "Summer-Ready Ethnic",
      gender: "Women",
      brands: ["Sangria"],
    }),
  },
];

export const WOMEN_TRENDING_SPORTS: WomenEditorialCard[] = [
  {
    id: "sport-skechers",
    title: "Skechers Go Walk",
    subtitle: "Memory-foam comfort for long walks",
    image: footwearPastelHeels,
    path: buildProductFilterUrl({
      title: "Skechers Go Walk",
      gender: "Women",
      brands: ["Skechers"],
    }),
  },
  {
    id: "sport-ua-bra",
    title: "Under Armour Support",
    subtitle: "High-impact activewear built to move",
    image: heroWesternDresses,
    path: buildProductFilterUrl({
      title: "Under Armour Support",
      gender: "Women",
      brands: ["Under Armour"],
    }),
  },
  {
    id: "sport-joggers",
    title: "Training Joggers",
    subtitle: "Tapered French terry fits for gym & travel",
    image: heroHandbagsFlats,
    path: buildProductFilterUrl({
      title: "Training Joggers",
      gender: "Women",
      brands: ["Under Armour", "HRX", "Puma"],
    }),
  },
  {
    id: "sport-athleisure",
    title: "Athleisure Apparel",
    subtitle: "Seamless tops and ribbed tights",
    image: heroWesternDresses,
    path: buildProductFilterUrl({
      title: "Athleisure Apparel",
      gender: "Women",
      brands: ["HRX", "HRX by Hrithik Roshan"],
    }),
  },
  {
    id: "sport-running",
    title: "Running Shoes",
    subtitle: "Responsive cushioning from Nike & Puma",
    image: footwearPastelHeels,
    path: buildProductFilterUrl({
      title: "Running Shoes",
      gender: "Women",
      brands: ["Nike", "Puma"],
      categories: ["Sports Shoes"],
    }),
  },
];

export const WOMEN_TRENDING_FOOTWEAR: WomenEditorialCard[] = [
  {
    id: "foot-printed",
    title: "Printed Sneakers",
    subtitle: "Playful slip-ons to lift casual denim",
    image: footwearPastelHeels,
    path: buildProductFilterUrl({
      title: "Printed Sneakers",
      gender: "Women",
      brands: ["Mast & Harbour"],
      categories: ["Sneakers"],
    }),
  },
  {
    id: "foot-flats",
    title: "Everyday Flats",
    subtitle: "Minimal open-toe pairs for warm days",
    image: heroHandbagsFlats,
    path: buildProductFilterUrl({
      title: "Everyday Flats",
      gender: "Women",
      categories: ["Flats"],
    }),
  },
  {
    id: "foot-flatforms",
    title: "Colourblocked Flatforms",
    subtitle: "Added height with everyday sneaker ease",
    image: footwearPastelHeels,
    path: buildProductFilterUrl({
      title: "Colourblocked Flatforms",
      gender: "Women",
      categories: ["Sneakers", "Heels"],
    }),
  },
  {
    id: "foot-rocia",
    title: "Footwear By Rocia",
    subtitle: "Polished pumps and party block heels",
    badge: "BESTSELLER",
    image: footwearPastelHeels,
    path: buildProductFilterUrl({
      title: "Footwear By Rocia",
      gender: "Women",
      brands: ["Rocia"],
    }),
  },
  {
    id: "foot-comfort",
    title: "Comfort Mules",
    subtitle: "Cushioned soles made for all-day wear",
    image: heroHandbagsFlats,
    path: buildProductFilterUrl({
      title: "Comfort Mules",
      gender: "Women",
      categories: ["Flats", "Heels"],
    }),
  },
];

export const WOMEN_TRENDING_ACCESSORIES: WomenEditorialCard[] = [
  {
    id: "acc-imittire",
    title: "Best Of Imittire",
    subtitle: "Kundan and pearl drops for festive looks",
    image: accessoriesRoseGoldWatch,
    path: buildProductFilterUrl({
      title: "Best Of Imittire",
      gender: "Women",
      brands: ["Imittire"],
    }),
  },
  {
    id: "acc-mangalsutra",
    title: "Minimal Mangalsutras",
    subtitle: "Delicate daily-wear beaded silhouettes",
    image: accessoriesRoseGoldWatch,
    path: buildProductFilterUrl({
      title: "Minimal Mangalsutras",
      gender: "Women",
      categories: ["Earrings", "Gold Rings"],
    }),
  },
  {
    id: "acc-handcrafted",
    title: "Handcrafted Jewellery",
    subtitle: "Oxidised studs and artisanal accents",
    image: accessoriesRoseGoldWatch,
    path: buildProductFilterUrl({
      title: "Handcrafted Jewellery",
      gender: "Women",
      categories: ["Earrings", "Gold Rings"],
      brands: ["Imittire", "Anouk"],
    }),
  },
  {
    id: "acc-rosegold",
    title: "Rose Gold Watches",
    subtitle: "Sleek mesh dials that pair with everything",
    badge: "BESTSELLER",
    image: accessoriesRoseGoldWatch,
    path: buildProductFilterUrl({
      title: "Rose Gold Watches",
      gender: "Women",
      categories: ["Watches & Wearables", "Watches"],
    }),
  },
  {
    id: "acc-white",
    title: "White Dial Classics",
    subtitle: "Clean steel designs for work to weekend",
    image: heroHandbagsFlats,
    path: buildProductFilterUrl({
      title: "White Dial Classics",
      gender: "Women",
      brands: ["Fossil"],
      categories: ["Watches & Wearables", "Watches"],
    }),
  },
];

export const WOMEN_POPULAR_SEARCHES: string[] = [
  "Kurtas",
  "Kurta Sets",
  "Sarees",
  "Dresses",
  "Tops",
  "Jeans",
  "Lehenga Cholis",
  "Dupattas",
  "Heels",
  "Flats",
  "Sneakers",
  "Handbags",
  "Sling Bags",
  "Earrings",
  "Mangalsutra",
  "Watches",
  "Lipstick",
  "Compact",
  "Sports Bras",
  "Tights",
  "Night Suits",
  "Loungewear",
  "Bras",
  "Biba",
  "W for Woman",
  "Vero Moda",
  "ONLY",
  "Dressberry",
  "Anouk",
  "Rocia",
];

export const WOMEN_SEO_CONTENT: WomenSeoContent = {
  heading: "Online Shopping For Women: ShopEase All The Way",
  intro:
    "ShopEase brings together curated women's fashion, ethnic drapes, footwear, fine accessories, and beauty staples designed for comfort and confidence. Discover verified brands and transparent pricing across every season and occasion.",
  subHeading: "Women's Online Shopping: Clothes, Accessories, Footwear, and More",
  subIntro:
    "From relaxed weekday staples to celebration-ready silhouettes, explore key categories tailored for modern wardrobes:",
  items: [
    "Western, Ethnic & Fusion Apparel: Pair crisp cotton shirts, graphic tees, and high-rise jeans for everyday style, or choose pleated party dresses and utility midis for evening plans. For festive moments, browse embroidered kurta sets, organza dupattas, handloom sarees, and lehenga cholis from Biba, W for Woman, Anouk, Sangria, and Suta.",
    "Innerwear, Loungewear & Activewear: Shop supportive seamless bras, breathable cotton night suits, satin robes, and high-impact training gear including sports bras, ribbed tights, and tapered joggers from Marks & Spencer, Under Armour, Puma, and HRX.",
    "Jewellery, Watches & Handbags: Complete your look with kundan and pearl drop earrings, minimal beaded mangalsutras, rose gold mesh watches, structured leather totes, and quilted sling bags from Imittire, Daniel Wellington, Fossil, Michael Kors, and Dressberry.",
    "Footwear for Every Plan: Step into metallic block heels and classic office pumps from Rocia, colourblocked flatform sneakers, open-toe everyday flats, and cushioned running shoes from Nike and Skechers.",
  ],
  paragraphs: [
    "Finish your routine with trusted beauty picks from M.A.C—including iconic matte lipsticks and studio-finish compacts—alongside comfortable everyday essentials.",
    "Filter easily by brand, size chart, discount, and category to discover pieces that fit your routine and budget without the guesswork.",
  ],
  closingHeading: "Online Shopping For Women Made Easy With ShopEase",
  closingBody:
    "Skip crowded aisles and checkout queues. Browse curated edits, verify accurate size guides, enjoy clear return windows, and get fast doorstep delivery with ShopEase.",
};