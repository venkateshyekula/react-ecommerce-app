import heroWesternDresses from "../assets/women/hero-western-dresses.png";
import heroIndianSarees from "../assets/women/hero-indian-sarees.png";
import heroHandbagsFlats from "../assets/women/hero-handbags-flats.png";
import indianWearMustardKurta from "../assets/women/indian-wear-mustard-kurta.png";
import footwearPastelHeels from "../assets/women/footwear-pastel-heels.png";
import accessoriesRoseGoldWatch from "../assets/women/accessories-rose-gold-watch.png";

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
    path: "/products?search=Dresses&gender=women",
    image: heroWesternDresses,
    alt: "Women's metallic gold and champagne pleated party dresses",
  },
  {
    id: "women-hero-sarees",
    tag: "ETHNIC & FESTIVE",
    title: "Timeless Silk Sarees",
    subtitle: "Handloom drapes, embroidered kurtas & festive sets",
    ctaLabel: "SHOP ETHNIC",
    path: "/products?search=Sarees&gender=women",
    image: heroIndianSarees,
    alt: "Woman wearing an ivory and pastel gold embroidered silk saree",
  },
  {
    id: "women-hero-bags-heels",
    tag: "BAGS & FOOTWEAR",
    title: "Elevated Everyday Carry",
    subtitle: "Structured totes, sling bags & comfort block heels",
    ctaLabel: "SHOP ACCESSORIES",
    path: "/products?category=Accessories&gender=women",
    image: heroHandbagsFlats,
    alt: "Dusty blue structured tote handbag and blush pink block heels",
  },
  {
    id: "women-hero-indian",
    tag: "FESTIVE FAVORITES",
    title: "Regal Kurta Sets",
    subtitle: "Biba, W for Woman, Anouk & Sangria",
    ctaLabel: "SHOP KURTAS",
    path: "/products?search=Kurtas&gender=women",
    image: indianWearMustardKurta,
    alt: "Mustard yellow embroidered cotton kurta set",
  },
  {
    id: "women-hero-footwear",
    tag: "STEP IN STYLE",
    title: "Heels & Pastel Sneakers",
    subtitle: "Rocia, Dressberry & Kook N Keech — Up to 50% Off",
    ctaLabel: "SHOP FOOTWEAR",
    path: "/products?category=Footwear&gender=women",
    image: footwearPastelHeels,
    alt: "Metallic rose gold strappy block heels and cream sneakers",
  },
  {
    id: "women-hero-watches",
    tag: "FINISHING TOUCHES",
    title: "Watches & Fine Jewellery",
    subtitle: "Rose gold dials, kundan drops & everyday accents",
    ctaLabel: "SHOP WATCHES",
    path: "/products?category=Accessories&search=Watches&gender=women",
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
    path: "/products?search=Biba",
  },
  {
    id: "deal-w",
    brand: "W for Woman",
    offer: "30–60% Off",
    image: heroIndianSarees,
    path: "/products?search=W+for+Woman",
  },
  {
    id: "deal-marks-spencer",
    brand: "Marks & Spencer",
    offer: "Up To 60% Off",
    image: heroWesternDresses,
    path: "/products?search=Marks+%26+Spencer",
  },
  {
    id: "deal-vero-moda",
    brand: "Vero Moda",
    offer: "Min. 50% Off",
    image: heroWesternDresses,
    path: "/products?search=Vero+Moda",
  },
  {
    id: "deal-only",
    brand: "ONLY",
    offer: "Min. 50% Off",
    image: heroHandbagsFlats,
    path: "/products?search=ONLY",
  },
  {
    id: "deal-forever21",
    brand: "Forever 21",
    offer: "35–55% Off",
    image: heroWesternDresses,
    path: "/products?search=Forever+21",
  },
  {
    id: "deal-levis",
    brand: "Levi's",
    offer: "Min. 30% Off",
    image: footwearPastelHeels,
    path: "/products?search=Levi%27s&gender=women",
  },
  {
    id: "deal-nike-puma",
    brand: "Nike & Puma",
    offer: "Up To 45% Off",
    image: footwearPastelHeels,
    path: "/products?category=Footwear&gender=women",
  },
];

export const WOMEN_CATEGORIES_TO_BAG: WomenCategoryCard[] = [
  {
    id: "cat-kurtas",
    label: "Kurtas & Sets",
    image: indianWearMustardKurta,
    path: "/products?search=Kurtas&gender=women",
  },
  {
    id: "cat-sarees",
    label: "Sarees",
    image: heroIndianSarees,
    path: "/products?search=Sarees&gender=women",
  },
  {
    id: "cat-dresses",
    label: "Dresses",
    image: heroWesternDresses,
    path: "/products?search=Dresses&gender=women",
  },
  {
    id: "cat-heels",
    label: "Flats & Heels",
    image: footwearPastelHeels,
    path: "/products?category=Footwear&search=Heels&gender=women",
  },
  {
    id: "cat-handbags",
    label: "Handbags",
    image: heroHandbagsFlats,
    path: "/products?category=Accessories&search=Handbags&gender=women",
  },
  {
    id: "cat-jewellery",
    label: "Jewellery",
    image: accessoriesRoseGoldWatch,
    path: "/products?category=Accessories&search=Jewellery&gender=women",
  },
];

export const WOMEN_TOP_BRANDS: WomenDealCard[] = [
  {
    id: "top-only",
    brand: "ONLY",
    offer: "Up To 60% Off",
    image: heroWesternDresses,
    path: "/products?search=ONLY",
  },
  {
    id: "top-anouk",
    brand: "Anouk",
    offer: "40–60% Off",
    image: indianWearMustardKurta,
    path: "/products?search=Anouk",
  },
  {
    id: "top-mac",
    brand: "M.A.C",
    offer: "Starting At ₹1950",
    image: accessoriesRoseGoldWatch,
    path: "/products?search=M.A.C",
  },
  {
    id: "top-w",
    brand: "W for Woman",
    offer: "Up To 40% Off",
    image: heroIndianSarees,
    path: "/products?search=W+for+Woman",
  },
  {
    id: "top-hm",
    brand: "H&M",
    offer: "Starting At ₹599",
    image: heroWesternDresses,
    path: "/products?search=H%26M",
  },
];

export const WOMEN_TRENDING_WESTERN: WomenEditorialCard[] = [
  {
    id: "west-moss",
    title: "Moss & Melange",
    subtitle: "Earthy utility silhouettes for the season",
    image: heroWesternDresses,
    path: "/products?search=Mango&gender=women",
  },
  {
    id: "west-colorblock",
    title: "Modern Colourblocking",
    subtitle: "Clean neutrals built for easy layering",
    image: heroHandbagsFlats,
    path: "/products?search=Dorothy+Perkins",
  },
  {
    id: "west-red-tops",
    title: "Statement Tops & Tees",
    subtitle: "Bold everyday staples with crisp fits",
    image: heroWesternDresses,
    path: "/products?search=Tops&gender=women",
  },
  {
    id: "west-daily-tees",
    title: "Smart Daily Wear Tees",
    subtitle: "Breathable cotton basics you'll re-wear",
    badge: "BESTSELLER",
    image: heroWesternDresses,
    path: "/products?search=H%26M",
  },
  {
    id: "west-wide-jeans",
    title: "High-Rise Denim",
    subtitle: "Relaxed wide-leg and skinny fits",
    image: heroHandbagsFlats,
    path: "/products?search=Jeans&gender=women",
  },
];

export const WOMEN_TRENDING_INDIAN: WomenEditorialCard[] = [
  {
    id: "ind-prints",
    title: "Print Paradise",
    subtitle: "Block prints and playful floral drapes",
    image: heroIndianSarees,
    path: "/products?search=Anouk",
  },
  {
    id: "ind-mustard",
    title: "Regal Mustard",
    subtitle: "Warm festive tones crafted in cotton silk",
    image: indianWearMustardKurta,
    path: "/products?search=Mustard&gender=women",
  },
  {
    id: "ind-fusion",
    title: "Fusion Dresses By W",
    subtitle: "Flowy silhouettes with ethnic detailing",
    image: heroIndianSarees,
    path: "/products?search=W+for+Woman",
  },
  {
    id: "ind-biba",
    title: "Kurta Sets By Biba",
    subtitle: "Matched sets ready for every celebration",
    badge: "BESTSELLER",
    image: indianWearMustardKurta,
    path: "/products?search=Biba",
  },
  {
    id: "ind-sangria",
    title: "Summer-Ready Ethnic",
    subtitle: "Light breathable weaves for daytime ease",
    image: heroIndianSarees,
    path: "/products?search=Sangria",
  },
];

export const WOMEN_TRENDING_SPORTS: WomenEditorialCard[] = [
  {
    id: "sport-skechers",
    title: "Skechers Go Walk",
    subtitle: "Memory-foam comfort for long walks",
    image: footwearPastelHeels,
    path: "/products?search=Skechers",
  },
  {
    id: "sport-ua-bra",
    title: "Under Armour Support",
    subtitle: "High-impact activewear built to move",
    image: heroWesternDresses,
    path: "/products?search=Under+Armour",
  },
  {
    id: "sport-joggers",
    title: "Training Joggers",
    subtitle: "Tapered French terry fits for gym & travel",
    image: heroHandbagsFlats,
    path: "/products?search=Joggers&gender=women",
  },
  {
    id: "sport-athleisure",
    title: "Athleisure Apparel",
    subtitle: "Seamless tops and ribbed tights",
    image: heroWesternDresses,
    path: "/products?search=HRX",
  },
  {
    id: "sport-running",
    title: "Running Shoes",
    subtitle: "Responsive cushioning from Nike & Puma",
    image: footwearPastelHeels,
    path: "/products?category=Footwear&search=Running&gender=women",
  },
];

export const WOMEN_TRENDING_FOOTWEAR: WomenEditorialCard[] = [
  {
    id: "foot-printed",
    title: "Printed Sneakers",
    subtitle: "Playful slip-ons to lift casual denim",
    image: footwearPastelHeels,
    path: "/products?search=Mast+%26+Harbour",
  },
  {
    id: "foot-flats",
    title: "Everyday Flats",
    subtitle: "Minimal open-toe pairs for warm days",
    image: heroHandbagsFlats,
    path: "/products?search=Flats&gender=women",
  },
  {
    id: "foot-flatforms",
    title: "Colourblocked Flatforms",
    subtitle: "Added height with everyday sneaker ease",
    image: footwearPastelHeels,
    path: "/products?search=Flatform",
  },
  {
    id: "foot-rocia",
    title: "Footwear By Rocia",
    subtitle: "Polished pumps and party block heels",
    badge: "BESTSELLER",
    image: footwearPastelHeels,
    path: "/products?search=Rocia",
  },
  {
    id: "foot-comfort",
    title: "Comfort Mules",
    subtitle: "Cushioned soles made for all-day wear",
    image: heroHandbagsFlats,
    path: "/products?search=Mule",
  },
];

export const WOMEN_TRENDING_ACCESSORIES: WomenEditorialCard[] = [
  {
    id: "acc-imittire",
    title: "Best Of Imittire",
    subtitle: "Kundan and pearl drops for festive looks",
    image: accessoriesRoseGoldWatch,
    path: "/products?search=Imittire",
  },
  {
    id: "acc-mangalsutra",
    title: "Minimal Mangalsutras",
    subtitle: "Delicate daily-wear beaded silhouettes",
    image: accessoriesRoseGoldWatch,
    path: "/products?search=Mangalsutra",
  },
  {
    id: "acc-handcrafted",
    title: "Handcrafted Jewellery",
    subtitle: "Oxidised studs and artisanal accents",
    image: accessoriesRoseGoldWatch,
    path: "/products?search=Oxidised",
  },
  {
    id: "acc-rosegold",
    title: "Rose Gold Watches",
    subtitle: "Sleek mesh dials that pair with everything",
    badge: "BESTSELLER",
    image: accessoriesRoseGoldWatch,
    path: "/products?search=Rose+Gold",
  },
  {
    id: "acc-white",
    title: "White Dial Classics",
    subtitle: "Clean steel designs for work to weekend",
    image: heroHandbagsFlats,
    path: "/products?search=Fossil",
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