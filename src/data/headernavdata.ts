export interface HeaderCategoryLink {
  label: string;
  path: string;
}

export interface HeaderCategorySection {
  title: string;
  titlePath: string;
  links?: HeaderCategoryLink[];
  showDividerAfter?: boolean;
}

export interface HeaderMegaColumn {
  id: string;
  isEven?: boolean;
  sections: HeaderCategorySection[];
}

export interface HeaderNavItem {
  id: string;
  label: string;
  path: string;
  color: string;
  badge?: string;
  isStudio?: boolean;
  columns?: HeaderMegaColumn[];
}

export const HEADER_NAV_ITEMS: HeaderNavItem[] = [
  {
    id: "men",
    label: "Men",
    path: "/products?gender=men",
    color: "#ee5f73",
    columns: [
      {
        id: "men-col-1",
        sections: [
          {
            title: "Topwear",
            titlePath: "/products?category=Clothing&gender=men",
            showDividerAfter: true,
            links: [
              { label: "T-Shirts", path: "/products?search=T-Shirts&gender=men" },
              { label: "Casual Shirts", path: "/products?search=Casual+Shirts&gender=men" },
              { label: "Formal Shirts", path: "/products?search=Formal+Shirts&gender=men" },
              { label: "Sweatshirts", path: "/products?search=Sweatshirts&gender=men" },
              { label: "Sweaters", path: "/products?search=Sweaters&gender=men" },
              { label: "Jackets", path: "/products?search=Jackets&gender=men" },
              { label: "Blazers & Coats", path: "/products?search=Blazers&gender=men" },
              { label: "Suits", path: "/products?search=Suits&gender=men" },
              { label: "Rain Jackets", path: "/products?search=Rain+Jackets&gender=men" },
            ],
          },
          {
            title: "Indian & Festive Wear",
            titlePath: "/products?search=Ethnic&gender=men",
            links: [
              { label: "Kurtas & Kurta Sets", path: "/products?search=Kurtas&gender=men" },
              { label: "Sherwanis", path: "/products?search=Sherwani&gender=men" },
              { label: "Nehru Jackets", path: "/products?search=Nehru+Jackets&gender=men" },
              { label: "Dhotis", path: "/products?search=Dhoti&gender=men" },
            ],
          },
        ],
      },
      {
        id: "men-col-2",
        isEven: true,
        sections: [
          {
            title: "Bottomwear",
            titlePath: "/products?search=Bottomwear&gender=men",
            showDividerAfter: true,
            links: [
              { label: "Jeans", path: "/products?search=Jeans&gender=men" },
              { label: "Casual Trousers", path: "/products?search=Casual+Trousers&gender=men" },
              { label: "Formal Trousers", path: "/products?search=Formal+Trousers&gender=men" },
              { label: "Shorts", path: "/products?search=Shorts&gender=men" },
              { label: "Track Pants & Joggers", path: "/products?search=Track+Pants&gender=men" },
            ],
          },
          {
            title: "Innerwear & Sleepwear",
            titlePath: "/products?search=Innerwear&gender=men",
            showDividerAfter: true,
            links: [
              { label: "Briefs & Trunks", path: "/products?search=Briefs&gender=men" },
              { label: "Boxers", path: "/products?search=Boxers&gender=men" },
              { label: "Vests", path: "/products?search=Vests&gender=men" },
              { label: "Sleepwear & Loungewear", path: "/products?search=Loungewear&gender=men" },
              { label: "Thermals", path: "/products?search=Thermals&gender=men" },
            ],
          },
          {
            title: "Plus Size",
            titlePath: "/products?search=Plus+Size&gender=men",
          },
        ],
      },
      {
        id: "men-col-3",
        sections: [
          {
            title: "Footwear",
            titlePath: "/products?category=Footwear&gender=men",
            showDividerAfter: true,
            links: [
              { label: "Casual Shoes", path: "/products?category=Footwear&search=Casual+Shoes&gender=men" },
              { label: "Sports Shoes", path: "/products?category=Footwear&search=Sports+Shoes&gender=men" },
              { label: "Formal Shoes", path: "/products?category=Footwear&search=Formal+Shoes&gender=men" },
              { label: "Sneakers", path: "/products?category=Footwear&search=Sneakers&gender=men" },
              { label: "Sandals & Floaters", path: "/products?category=Footwear&search=Sandals&gender=men" },
              { label: "Flip Flops", path: "/products?category=Footwear&search=Flip+Flops&gender=men" },
              { label: "Socks", path: "/products?search=Socks&gender=men" },
            ],
          },
          {
            title: "Personal Care & Grooming",
            titlePath: "/products?category=Beauty&gender=men",
          },
          {
            title: "Sunglasses & Frames",
            titlePath: "/products?category=Accessories&search=Sunglasses&gender=men",
          },
          {
            title: "Watches",
            titlePath: "/products?category=Accessories&search=Watches&gender=men",
          },
        ],
      },
      {
        id: "men-col-4",
        isEven: true,
        sections: [
          {
            title: "Sports & Active Wear",
            titlePath: "/products?search=Activewear&gender=men",
            showDividerAfter: true,
            links: [
              { label: "Sports Shoes", path: "/products?category=Footwear&search=Sports+Shoes&gender=men" },
              { label: "Sports Sandals", path: "/products?category=Footwear&search=Sports+Sandals&gender=men" },
              { label: "Active T-Shirts", path: "/products?search=Active+T-Shirts&gender=men" },
              { label: "Track Pants & Shorts", path: "/products?search=Track+Pants&gender=men" },
              { label: "Tracksuits", path: "/products?search=Tracksuits&gender=men" },
              { label: "Jackets & Sweatshirts", path: "/products?search=Sports+Jackets&gender=men" },
              { label: "Sports Accessories", path: "/products?search=Sports+Accessories&gender=men" },
              { label: "Swimwear", path: "/products?search=Swimwear&gender=men" },
            ],
          },
          {
            title: "Gadgets",
            titlePath: "/products?category=Electronics",
            links: [
              { label: "Smart Wearables", path: "/products?category=Electronics&search=Smart+Wearables" },
              { label: "Fitness Gadgets", path: "/products?category=Electronics&search=Fitness" },
              { label: "Headphones", path: "/products?category=Electronics&search=Headphones" },
              { label: "Speakers", path: "/products?category=Electronics&search=Speakers" },
            ],
          },
        ],
      },
      {
        id: "men-col-5",
        sections: [
          {
            title: "Fashion Accessories",
            titlePath: "/products?category=Accessories&gender=men",
            showDividerAfter: true,
            links: [
              { label: "Wallets", path: "/products?category=Accessories&search=Wallets&gender=men" },
              { label: "Belts", path: "/products?category=Accessories&search=Belts&gender=men" },
              { label: "Perfumes & Body Mists", path: "/products?search=Perfume&gender=men" },
              { label: "Trimmers", path: "/products?search=Trimmer&gender=men" },
              { label: "Deodorants", path: "/products?search=Deodorant&gender=men" },
              { label: "Ties, Cufflinks & Pocket Squares", path: "/products?search=Ties&gender=men" },
              { label: "Accessory Gift Sets", path: "/products?search=Gift+Set&gender=men" },
              { label: "Caps & Hats", path: "/products?category=Accessories&search=Caps&gender=men" },
              { label: "Mufflers, Scarves & Gloves", path: "/products?search=Scarves&gender=men" },
              { label: "Phone Cases", path: "/products?search=Phone+Cases" },
              { label: "Rings & Wristwear", path: "/products?search=Rings&gender=men" },
              { label: "Helmets", path: "/products?search=Helmets" },
            ],
          },
          {
            title: "Bags & Backpacks",
            titlePath: "/products?category=Accessories&search=Bags&gender=men",
          },
          {
            title: "Luggages & Trolleys",
            titlePath: "/products?category=Accessories&search=Trolley&gender=men",
          },
        ],
      },
    ],
  },
  {
    id: "women",
    label: "Women",
    path: "/products?gender=women",
    color: "#fb56c1",
    columns: [
      {
        id: "women-col-1",
        sections: [
          {
            title: "Indian & Fusion Wear",
            titlePath: "/products?search=Ethnic&gender=women",
            showDividerAfter: true,
            links: [
              { label: "Kurtas & Suits", path: "/products?search=Kurtas&gender=women" },
              { label: "Kurtis, Tunics & Tops", path: "/products?search=Kurtis&gender=women" },
              { label: "Sarees", path: "/products?search=Sarees&gender=women" },
              { label: "Ethnic Wear", path: "/products?search=Ethnic+Wear&gender=women" },
              { label: "Leggings, Salwars & Churidars", path: "/products?search=Leggings&gender=women" },
              { label: "Skirts & Palazzos", path: "/products?search=Palazzos&gender=women" },
              { label: "Dress Materials", path: "/products?search=Dress+Materials&gender=women" },
              { label: "Lehenga Cholis", path: "/products?search=Lehenga&gender=women" },
              { label: "Dupattas & Shawls", path: "/products?search=Dupatta&gender=women" },
              { label: "Jackets", path: "/products?search=Jackets&gender=women" },
            ],
          },
          {
            title: "Belts, Scarves & More",
            titlePath: "/products?category=Accessories&gender=women",
          },
          {
            title: "Watches & Wearables",
            titlePath: "/products?category=Accessories&search=Watches&gender=women",
          },
        ],
      },
      {
        id: "women-col-2",
        isEven: true,
        sections: [
          {
            title: "Western Wear",
            titlePath: "/products?search=Western&gender=women",
            showDividerAfter: true,
            links: [
              { label: "Dresses", path: "/products?search=Dresses&gender=women" },
              { label: "Tops", path: "/products?search=Tops&gender=women" },
              { label: "Tshirts", path: "/products?search=T-Shirts&gender=women" },
              { label: "Jeans", path: "/products?search=Jeans&gender=women" },
              { label: "Trousers & Capris", path: "/products?search=Trousers&gender=women" },
              { label: "Shorts & Skirts", path: "/products?search=Skirts&gender=women" },
              { label: "Co-ords", path: "/products?search=Co-ords&gender=women" },
              { label: "Playsuits", path: "/products?search=Playsuit&gender=women" },
              { label: "Jumpsuits", path: "/products?search=Jumpsuit&gender=women" },
              { label: "Shrugs", path: "/products?search=Shrug&gender=women" },
              { label: "Sweaters & Sweatshirts", path: "/products?search=Sweaters&gender=women" },
              { label: "Jackets & Coats", path: "/products?search=Jackets&gender=women" },
              { label: "Blazers & Waistcoats", path: "/products?search=Blazers&gender=women" },
            ],
          },
          {
            title: "Plus Size",
            titlePath: "/products?search=Plus+Size&gender=women",
          },
        ],
      },
      {
        id: "women-col-3",
        sections: [
          {
            title: "Maternity",
            titlePath: "/products?search=Maternity&gender=women",
          },
          {
            title: "Sunglasses & Frames",
            titlePath: "/products?category=Accessories&search=Sunglasses&gender=women",
          },
          {
            title: "Footwear",
            titlePath: "/products?category=Footwear&gender=women",
            showDividerAfter: true,
            links: [
              { label: "Flats", path: "/products?category=Footwear&search=Flats&gender=women" },
              { label: "Casual Shoes", path: "/products?category=Footwear&search=Casual+Shoes&gender=women" },
              { label: "Heels", path: "/products?category=Footwear&search=Heels&gender=women" },
              { label: "Boots", path: "/products?category=Footwear&search=Boots&gender=women" },
              { label: "Sports Shoes & Floaters", path: "/products?category=Footwear&search=Sports+Shoes&gender=women" },
            ],
          },
          {
            title: "Sports & Active Wear",
            titlePath: "/products?search=Activewear&gender=women",
            links: [
              { label: "Clothing", path: "/products?category=Clothing&search=Active&gender=women" },
              { label: "Footwear", path: "/products?category=Footwear&search=Sports&gender=women" },
              { label: "Sports Accessories", path: "/products?search=Sports+Accessories&gender=women" },
              { label: "Sports Equipment", path: "/products?search=Sports+Equipment" },
            ],
          },
        ],
      },
      {
        id: "women-col-4",
        isEven: true,
        sections: [
          {
            title: "Lingerie & Sleepwear",
            titlePath: "/products?search=Lingerie&gender=women",
            showDividerAfter: true,
            links: [
              { label: "Bra", path: "/products?search=Bra&gender=women" },
              { label: "Briefs", path: "/products?search=Briefs&gender=women" },
              { label: "Shapewear", path: "/products?search=Shapewear&gender=women" },
              { label: "Sleepwear & Loungewear", path: "/products?search=Loungewear&gender=women" },
              { label: "Swimwear", path: "/products?search=Swimwear&gender=women" },
              { label: "Camisoles & Thermals", path: "/products?search=Camisoles&gender=women" },
            ],
          },
          {
            title: "Beauty & Personal Care",
            titlePath: "/products?category=Beauty&gender=women",
            links: [
              { label: "Makeup", path: "/products?category=Beauty&search=Makeup" },
              { label: "Skincare", path: "/products?category=Beauty&search=Skincare" },
              { label: "Premium Beauty", path: "/products?category=Beauty&search=Premium" },
              { label: "Lipsticks", path: "/products?category=Beauty&search=Lipstick" },
              { label: "Fragrances", path: "/products?category=Beauty&search=Perfume" },
            ],
          },
        ],
      },
      {
        id: "women-col-5",
        sections: [
          {
            title: "Gadgets",
            titlePath: "/products?category=Electronics",
            showDividerAfter: true,
            links: [
              { label: "Smart Wearables", path: "/products?category=Electronics&search=Smart+Wearables" },
              { label: "Fitness Gadgets", path: "/products?category=Electronics&search=Fitness" },
              { label: "Headphones", path: "/products?category=Electronics&search=Headphones" },
              { label: "Speakers", path: "/products?category=Electronics&search=Speakers" },
            ],
          },
          {
            title: "Jewellery",
            titlePath: "/products?category=Accessories&search=Jewellery&gender=women",
            showDividerAfter: true,
            links: [
              { label: "Fashion Jewellery", path: "/products?search=Fashion+Jewellery" },
              { label: "Fine Jewellery", path: "/products?search=Fine+Jewellery" },
              { label: "Earrings", path: "/products?search=Earrings" },
            ],
          },
          {
            title: "Backpacks",
            titlePath: "/products?category=Accessories&search=Backpacks&gender=women",
          },
          {
            title: "Handbags, Bags & Wallets",
            titlePath: "/products?category=Accessories&search=Handbags&gender=women",
          },
          {
            title: "Luggages & Trolleys",
            titlePath: "/products?category=Accessories&search=Trolley",
          },
        ],
      },
    ],
  },
  {
    id: "kids",
    label: "Kids",
    path: "/products?category=Kids",
    color: "#f26a10",
    columns: [
      {
        id: "kids-col-1",
        sections: [
          {
            title: "Boys Clothing",
            titlePath: "/products?gender=boys",
            links: [
              { label: "T-Shirts", path: "/products?search=T-Shirts&gender=boys" },
              { label: "Shirts", path: "/products?search=Shirts&gender=boys" },
              { label: "Shorts", path: "/products?search=Shorts&gender=boys" },
              { label: "Jeans", path: "/products?search=Jeans&gender=boys" },
              { label: "Trousers", path: "/products?search=Trousers&gender=boys" },
              { label: "Clothing Sets", path: "/products?search=Clothing+Sets&gender=boys" },
              { label: "Ethnic Wear", path: "/products?search=Ethnic&gender=boys" },
              { label: "Track Pants & Pyjamas", path: "/products?search=Track+Pants&gender=boys" },
              { label: "Jacket, Sweater & Sweatshirts", path: "/products?search=Jackets&gender=boys" },
              { label: "Party Wear", path: "/products?search=Party+Wear&gender=boys" },
              { label: "Innerwear & Thermals", path: "/products?search=Innerwear&gender=boys" },
              { label: "Nightwear & Loungewear", path: "/products?search=Nightwear&gender=boys" },
              { label: "Value Packs", path: "/products?search=Value+Packs&gender=boys" },
            ],
          },
        ],
      },
      {
        id: "kids-col-2",
        isEven: true,
        sections: [
          {
            title: "Girls Clothing",
            titlePath: "/products?gender=girls",
            links: [
              { label: "Dresses", path: "/products?search=Dresses&gender=girls" },
              { label: "Tops", path: "/products?search=Tops&gender=girls" },
              { label: "Tshirts", path: "/products?search=T-Shirts&gender=girls" },
              { label: "Clothing Sets", path: "/products?search=Clothing+Sets&gender=girls" },
              { label: "Lehenga Choli", path: "/products?search=Lehenga&gender=girls" },
              { label: "Kurta Sets", path: "/products?search=Kurta&gender=girls" },
              { label: "Party Wear", path: "/products?search=Party+Wear&gender=girls" },
              { label: "Dungarees & Jumpsuits", path: "/products?search=Jumpsuits&gender=girls" },
              { label: "Skirts & Shorts", path: "/products?search=Skirts&gender=girls" },
              { label: "Tights & Leggings", path: "/products?search=Leggings&gender=girls" },
              { label: "Jeans, Trousers & Capris", path: "/products?search=Jeans&gender=girls" },
              { label: "Jacket, Sweater & Sweatshirts", path: "/products?search=Jackets&gender=girls" },
              { label: "Innerwear & Thermals", path: "/products?search=Innerwear&gender=girls" },
              { label: "Nightwear & Loungewear", path: "/products?search=Nightwear&gender=girls" },
              { label: "Value Packs", path: "/products?search=Value+Packs&gender=girls" },
            ],
          },
        ],
      },
      {
        id: "kids-col-3",
        sections: [
          {
            title: "Footwear",
            titlePath: "/products?category=Footwear",
            showDividerAfter: true,
            links: [
              { label: "Casual Shoes", path: "/products?category=Footwear&search=Casual+Shoes" },
              { label: "Flipflops", path: "/products?category=Footwear&search=Flip+Flops" },
              { label: "Sports Shoes", path: "/products?category=Footwear&search=Sports+Shoes" },
              { label: "Flats", path: "/products?category=Footwear&search=Flats" },
              { label: "Sandals", path: "/products?category=Footwear&search=Sandals" },
              { label: "Heels", path: "/products?category=Footwear&search=Heels" },
              { label: "School Shoes", path: "/products?category=Footwear&search=School+Shoes" },
              { label: "Socks", path: "/products?search=Socks" },
            ],
          },
          {
            title: "Toys & Games",
            titlePath: "/products?search=Toys",
            links: [
              { label: "Learning & Development", path: "/products?search=Learning+Toys" },
              { label: "Activity Toys", path: "/products?search=Activity+Toys" },
              { label: "Soft Toys", path: "/products?search=Soft+Toys" },
              { label: "Action Figure / Play Set", path: "/products?search=Play+Set" },
            ],
          },
        ],
      },
      {
        id: "kids-col-4",
        isEven: true,
        sections: [
          {
            title: "Infants",
            titlePath: "/products?search=Infant",
            showDividerAfter: true,
            links: [
              { label: "Bodysuits", path: "/products?search=Bodysuit" },
              { label: "Rompers & Sleepsuits", path: "/products?search=Rompers" },
              { label: "Clothing Sets", path: "/products?search=Baby+Clothing" },
              { label: "Tshirts & Tops", path: "/products?search=Baby+Tshirts" },
              { label: "Dresses", path: "/products?search=Baby+Dresses" },
              { label: "Bottom Wear", path: "/products?search=Baby+Bottoms" },
              { label: "Winter Wear", path: "/products?search=Baby+Winter" },
              { label: "Innerwear & Sleepwear", path: "/products?search=Baby+Sleepwear" },
              { label: "Infant Care", path: "/products?search=Infant+Care" },
            ],
          },
          {
            title: "Home & Bath",
            titlePath: "/products?category=Home",
          },
          {
            title: "Personal Care",
            titlePath: "/products?category=Beauty",
          },
        ],
      },
      {
        id: "kids-col-5",
        sections: [
          {
            title: "Kids Accessories",
            titlePath: "/products?category=Accessories",
            showDividerAfter: true,
            links: [
              { label: "Bags & Backpacks", path: "/products?search=Backpacks" },
              { label: "Watches", path: "/products?search=Watches" },
              { label: "Jewellery & Hair Accessory", path: "/products?search=Hair+Accessory" },
              { label: "Sunglasses", path: "/products?search=Sunglasses" },
              { label: "Masks & Protective Gears", path: "/products?search=Masks" },
              { label: "Caps & Hats", path: "/products?search=Caps" },
            ],
          },
          {
            title: "Brands",
            titlePath: "/products?category=Kids",
            links: [
              { label: "H&M", path: "/products?search=H%26M" },
              { label: "Max Kids", path: "/products?search=Max" },
              { label: "Pantaloons", path: "/products?search=Pantaloons" },
              { label: "United Colors Of Benetton", path: "/products?search=Benetton" },
              { label: "YK", path: "/products?search=YK" },
              { label: "U.S. Polo Assn. Kids", path: "/products?search=U.S.+Polo" },
              { label: "Mothercare", path: "/products?search=Mothercare" },
              { label: "HRX", path: "/products?search=HRX" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "home",
    label: "Home",
    path: "/products?category=Home",
    color: "#f2c210",
    columns: [
      {
        id: "home-col-1",
        sections: [
          {
            title: "Bed Linen & Furnishing",
            titlePath: "/products?category=Home&search=Bedding",
            showDividerAfter: true,
            links: [
              { label: "Bed Runners", path: "/products?category=Home&search=Bed+Runners" },
              { label: "Mattress Protectors", path: "/products?category=Home&search=Mattress" },
              { label: "Bedsheets", path: "/products?category=Home&search=Bedsheets" },
              { label: "Bedding Sets", path: "/products?category=Home&search=Bedding+Sets" },
              { label: "Blankets, Quilts & Dohars", path: "/products?category=Home&search=Blankets" },
              { label: "Pillows & Pillow Covers", path: "/products?category=Home&search=Pillows" },
              { label: "Bed Covers", path: "/products?category=Home&search=Bed+Covers" },
              { label: "Diwan Sets", path: "/products?category=Home&search=Diwan" },
              { label: "Chair Pads & Covers", path: "/products?category=Home&search=Chair+Covers" },
              { label: "Sofa Covers", path: "/products?category=Home&search=Sofa+Covers" },
            ],
          },
          {
            title: "Flooring",
            titlePath: "/products?category=Home&search=Carpets",
            links: [
              { label: "Floor Runners", path: "/products?category=Home&search=Floor+Runners" },
              { label: "Carpets", path: "/products?category=Home&search=Carpets" },
              { label: "Floor Mats & Dhurries", path: "/products?category=Home&search=Floor+Mats" },
              { label: "Door Mats", path: "/products?category=Home&search=Door+Mats" },
            ],
          },
        ],
      },
      {
        id: "home-col-2",
        isEven: true,
        sections: [
          {
            title: "Bath",
            titlePath: "/products?category=Home&search=Bath",
            showDividerAfter: true,
            links: [
              { label: "Bath Towels", path: "/products?category=Home&search=Bath+Towels" },
              { label: "Hand & Face Towels", path: "/products?category=Home&search=Hand+Towels" },
              { label: "Beach Towels", path: "/products?category=Home&search=Beach+Towels" },
              { label: "Towels Set", path: "/products?category=Home&search=Towel+Set" },
              { label: "Bath Rugs", path: "/products?category=Home&search=Bath+Rugs" },
              { label: "Bath Robes", path: "/products?category=Home&search=Bath+Robes" },
              { label: "Bathroom Accessories", path: "/products?category=Home&search=Bathroom" },
              { label: "Shower Curtains", path: "/products?category=Home&search=Shower+Curtains" },
            ],
          },
          {
            title: "Lamps & Lighting",
            titlePath: "/products?category=Home&search=Lamps",
            links: [
              { label: "Floor Lamps", path: "/products?category=Home&search=Floor+Lamps" },
              { label: "Ceiling Lamps", path: "/products?category=Home&search=Ceiling+Lamps" },
              { label: "Table Lamps", path: "/products?category=Home&search=Table+Lamps" },
              { label: "Wall Lamps", path: "/products?category=Home&search=Wall+Lamps" },
              { label: "Outdoor Lamps", path: "/products?category=Home&search=Outdoor+Lamps" },
              { label: "String Lights", path: "/products?category=Home&search=String+Lights" },
            ],
          },
        ],
      },
      {
        id: "home-col-3",
        sections: [
          {
            title: "Home Décor",
            titlePath: "/products?category=Home&search=Decor",
            showDividerAfter: true,
            links: [
              { label: "Plants & Planters", path: "/products?category=Home&search=Planters" },
              { label: "Aromas & Candles", path: "/products?category=Home&search=Candles" },
              { label: "Clocks", path: "/products?category=Home&search=Clocks" },
              { label: "Mirrors", path: "/products?category=Home&search=Mirrors" },
              { label: "Wall Décor", path: "/products?category=Home&search=Wall+Decor" },
              { label: "Festive Decor", path: "/products?category=Home&search=Festive+Decor" },
              { label: "Pooja Essentials", path: "/products?category=Home&search=Pooja" },
              { label: "Wall Shelves", path: "/products?category=Home&search=Wall+Shelves" },
              { label: "Fountains", path: "/products?category=Home&search=Fountains" },
              { label: "Showpieces & Vases", path: "/products?category=Home&search=Vases" },
              { label: "Ottoman", path: "/products?category=Home&search=Ottoman" },
            ],
          },
          {
            title: "Cushions & Cushion Covers",
            titlePath: "/products?category=Home&search=Cushions",
          },
          {
            title: "Curtains",
            titlePath: "/products?category=Home&search=Curtains",
          },
        ],
      },
      {
        id: "home-col-4",
        isEven: true,
        sections: [
          {
            title: "Furniture",
            titlePath: "/products?category=Home&search=Furniture",
          },
          {
            title: "Home Gift Sets",
            titlePath: "/products?category=Home&search=Gift+Sets",
          },
          {
            title: "Kitchen & Table",
            titlePath: "/products?category=Home&search=Kitchen",
            links: [
              { label: "Table Runners", path: "/products?category=Home&search=Table+Runners" },
              { label: "Dinnerware & Serveware", path: "/products?category=Home&search=Dinnerware" },
              { label: "Cups and Mugs", path: "/products?category=Home&search=Mugs" },
              { label: "Bakeware & Cookware", path: "/products?category=Home&search=Cookware" },
              { label: "Kitchen Storage & Tools", path: "/products?category=Home&search=Kitchen+Storage" },
              { label: "Bar & Drinkware", path: "/products?category=Home&search=Drinkware" },
              { label: "Table Covers & Furnishings", path: "/products?category=Home&search=Table+Covers" },
            ],
          },
        ],
      },
      {
        id: "home-col-5",
        sections: [
          {
            title: "Storage",
            titlePath: "/products?category=Home&search=Storage",
            links: [
              { label: "Bins", path: "/products?category=Home&search=Bins" },
              { label: "Hangers", path: "/products?category=Home&search=Hangers" },
              { label: "Organisers", path: "/products?category=Home&search=Organisers" },
              { label: "Hooks & Holders", path: "/products?category=Home&search=Hooks" },
              { label: "Laundry Bags", path: "/products?category=Home&search=Laundry+Bags" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "beauty",
    label: "Beauty",
    path: "/products?category=Beauty",
    color: "#0db7af",
    columns: [
      {
        id: "beauty-col-1",
        sections: [
          {
            title: "Makeup",
            titlePath: "/products?category=Beauty&search=Makeup",
            links: [
              { label: "Lipstick", path: "/products?category=Beauty&search=Lipstick" },
              { label: "Lip Gloss", path: "/products?category=Beauty&search=Lip+Gloss" },
              { label: "Lip Liner", path: "/products?category=Beauty&search=Lip+Liner" },
              { label: "Mascara", path: "/products?category=Beauty&search=Mascara" },
              { label: "Eyeliner", path: "/products?category=Beauty&search=Eyeliner" },
              { label: "Kajal", path: "/products?category=Beauty&search=Kajal" },
              { label: "Eyeshadow", path: "/products?category=Beauty&search=Eyeshadow" },
              { label: "Foundation", path: "/products?category=Beauty&search=Foundation" },
              { label: "Primer", path: "/products?category=Beauty&search=Primer" },
              { label: "Concealer", path: "/products?category=Beauty&search=Concealer" },
              { label: "Compact", path: "/products?category=Beauty&search=Compact" },
              { label: "Nail Polish", path: "/products?category=Beauty&search=Nail+Polish" },
            ],
          },
        ],
      },
      {
        id: "beauty-col-2",
        isEven: true,
        sections: [
          {
            title: "Skincare, Bath & Body",
            titlePath: "/products?category=Beauty&search=Skincare",
            showDividerAfter: true,
            links: [
              { label: "Face Moisturiser", path: "/products?category=Beauty&search=Moisturiser" },
              { label: "Cleanser", path: "/products?category=Beauty&search=Cleanser" },
              { label: "Masks & Peel", path: "/products?category=Beauty&search=Masks" },
              { label: "Sunscreen", path: "/products?category=Beauty&search=Sunscreen" },
              { label: "Serum", path: "/products?category=Beauty&search=Serum" },
              { label: "Face Wash", path: "/products?category=Beauty&search=Face+Wash" },
              { label: "Eye Cream", path: "/products?category=Beauty&search=Eye+Cream" },
              { label: "Lip Balm", path: "/products?category=Beauty&search=Lip+Balm" },
              { label: "Body Lotion", path: "/products?category=Beauty&search=Body+Lotion" },
              { label: "Body Wash", path: "/products?category=Beauty&search=Body+Wash" },
              { label: "Body Scrub", path: "/products?category=Beauty&search=Body+Scrub" },
              { label: "Hand Cream", path: "/products?category=Beauty&search=Hand+Cream" },
            ],
          },
          {
            title: "Baby Care",
            titlePath: "/products?category=Beauty&search=Baby+Care",
          },
          {
            title: "Masks",
            titlePath: "/products?category=Beauty&search=Masks",
          },
        ],
      },
      {
        id: "beauty-col-3",
        sections: [
          {
            title: "Haircare",
            titlePath: "/products?category=Beauty&search=Haircare",
            showDividerAfter: true,
            links: [
              { label: "Shampoo", path: "/products?category=Beauty&search=Shampoo" },
              { label: "Conditioner", path: "/products?category=Beauty&search=Conditioner" },
              { label: "Hair Cream", path: "/products?category=Beauty&search=Hair+Cream" },
              { label: "Hair Oil", path: "/products?category=Beauty&search=Hair+Oil" },
              { label: "Hair Gel", path: "/products?category=Beauty&search=Hair+Gel" },
              { label: "Hair Color", path: "/products?category=Beauty&search=Hair+Color" },
              { label: "Hair Serum", path: "/products?category=Beauty&search=Hair+Serum" },
              { label: "Hair Accessory", path: "/products?category=Beauty&search=Hair+Accessory" },
            ],
          },
          {
            title: "Fragrances",
            titlePath: "/products?category=Beauty&search=Fragrance",
            links: [
              { label: "Perfume", path: "/products?category=Beauty&search=Perfume" },
              { label: "Deodorant", path: "/products?category=Beauty&search=Deodorant" },
              { label: "Body Mist", path: "/products?category=Beauty&search=Body+Mist" },
            ],
          },
        ],
      },
      {
        id: "beauty-col-4",
        isEven: true,
        sections: [
          {
            title: "Appliances",
            titlePath: "/products?category=Electronics&search=Beauty",
            showDividerAfter: true,
            links: [
              { label: "Hair Straightener", path: "/products?search=Hair+Straightener" },
              { label: "Hair Dryer", path: "/products?search=Hair+Dryer" },
              { label: "Epilator", path: "/products?search=Epilator" },
            ],
          },
          {
            title: "Men's Grooming",
            titlePath: "/products?category=Beauty&gender=men",
            showDividerAfter: true,
            links: [
              { label: "Trimmers", path: "/products?search=Trimmer" },
              { label: "Beard Oil", path: "/products?search=Beard+Oil" },
              { label: "Hair Wax", path: "/products?search=Hair+Wax" },
            ],
          },
          {
            title: "Beauty Gift & Makeup Set",
            titlePath: "/products?category=Beauty&search=Gift+Set",
            showDividerAfter: true,
            links: [
              { label: "Beauty Gift", path: "/products?category=Beauty&search=Gift" },
              { label: "Makeup Kit", path: "/products?category=Beauty&search=Makeup+Kit" },
            ],
          },
          {
            title: "Premium Beauty",
            titlePath: "/products?category=Beauty&search=Premium",
          },
          {
            title: "Wellness & Hygiene",
            titlePath: "/products?category=Beauty&search=Wellness",
          },
        ],
      },
      {
        id: "beauty-col-5",
        sections: [
          {
            title: "Top Brands",
            titlePath: "/products?category=Beauty",
            links: [
              { label: "Lakme", path: "/products?search=Lakme" },
              { label: "Maybelline", path: "/products?search=Maybelline" },
              { label: "L'Oreal", path: "/products?search=Loreal" },
              { label: "Philips", path: "/products?search=Philips" },
              { label: "Bath & Body Works", path: "/products?search=Bath+and+Body" },
              { label: "THE BODY SHOP", path: "/products?search=Body+Shop" },
              { label: "Biotique", path: "/products?search=Biotique" },
              { label: "Mamaearth", path: "/products?search=Mamaearth" },
              { label: "MCaffeine", path: "/products?search=MCaffeine" },
              { label: "Nivea", path: "/products?search=Nivea" },
              { label: "Lotus Herbals", path: "/products?search=Lotus" },
              { label: "M.A.C", path: "/products?search=M.A.C" },
              { label: "Forest Essentials", path: "/products?search=Forest+Essentials" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "genz",
    label: "Genz",
    path: "/products?collection=genz",
    color: "#0db7af",
    columns: [
      {
        id: "genz-col-1",
        sections: [
          {
            title: "Women's Western Wear",
            titlePath: "/products?gender=women&priceMax=900",
            links: [
              { label: "Dresses Under ₹599", path: "/products?search=Dresses&gender=women&priceMax=599" },
              { label: "Tops Under ₹399", path: "/products?search=Tops&gender=women&priceMax=399" },
              { label: "Jeans Under ₹599", path: "/products?search=Jeans&gender=women&priceMax=599" },
              { label: "Trousers Under ₹699", path: "/products?search=Trousers&gender=women&priceMax=699" },
              { label: "T-shirts Under ₹299", path: "/products?search=T-Shirts&gender=women&priceMax=299" },
              { label: "Shirts Under ₹499", path: "/products?search=Shirts&gender=women&priceMax=499" },
              { label: "Skirts Under ₹499", path: "/products?search=Skirts&gender=women&priceMax=499" },
              { label: "Shorts Under ₹699", path: "/products?search=Shorts&gender=women&priceMax=699" },
              { label: "Co-ords Under ₹799", path: "/products?search=Co-ords&gender=women&priceMax=799" },
              { label: "Jumpsuits Under ₹899", path: "/products?search=Jumpsuits&gender=women&priceMax=899" },
              { label: "Jackets Under ₹899", path: "/products?search=Jackets&gender=women&priceMax=899" },
              { label: "Sweatshirts Under ₹699", path: "/products?search=Sweatshirts&gender=women&priceMax=699" },
            ],
          },
        ],
      },
      {
        id: "genz-col-2",
        isEven: true,
        sections: [
          {
            title: "Women's Ethnic Wear",
            titlePath: "/products?search=Ethnic&gender=women&priceMax=1000",
            showDividerAfter: true,
            links: [
              { label: "Kurtas Under ₹399", path: "/products?search=Kurtas&gender=women&priceMax=399" },
              { label: "Kurtis Under ₹499", path: "/products?search=Kurtis&gender=women&priceMax=499" },
              { label: "Kurta sets Under ₹499", path: "/products?search=Kurta+Set&gender=women&priceMax=499" },
              { label: "Ethnic Dresses Under ₹999", path: "/products?search=Ethnic+Dress&gender=women&priceMax=999" },
              { label: "Palazzos Under ₹799", path: "/products?search=Palazzos&gender=women&priceMax=799" },
            ],
          },
          {
            title: "Lingerie & Loungewear",
            titlePath: "/products?search=Loungewear&gender=women&priceMax=1000",
            links: [
              { label: "Bras Under ₹399", path: "/products?search=Bra&priceMax=399" },
              { label: "Night suits Under ₹799", path: "/products?search=Night+Suit&priceMax=799" },
              { label: "Nightdresses Under ₹999", path: "/products?search=Nightdress&priceMax=999" },
              { label: "Lounge pants Under ₹999", path: "/products?search=Lounge+Pants&priceMax=999" },
              { label: "Briefs Under ₹599", path: "/products?search=Briefs&priceMax=599" },
            ],
          },
        ],
      },
      {
        id: "genz-col-3",
        sections: [
          {
            title: "Men's Casual Wear",
            titlePath: "/products?gender=men&priceMax=900",
            showDividerAfter: true,
            links: [
              { label: "T-shirts Under ₹299", path: "/products?search=T-Shirts&gender=men&priceMax=299" },
              { label: "Shirts Under ₹499", path: "/products?search=Shirts&gender=men&priceMax=499" },
              { label: "Jeans Under ₹599", path: "/products?search=Jeans&gender=men&priceMax=599" },
              { label: "Trousers Under ₹699", path: "/products?search=Trousers&gender=men&priceMax=699" },
              { label: "Shorts Under ₹599", path: "/products?search=Shorts&gender=men&priceMax=599" },
              { label: "Track pants Under ₹699", path: "/products?search=Track+Pants&gender=men&priceMax=699" },
              { label: "Jackets Under ₹899", path: "/products?search=Jackets&gender=men&priceMax=899" },
              { label: "Sweatshirts Under ₹699", path: "/products?search=Sweatshirts&gender=men&priceMax=699" },
              { label: "Sweaters Under ₹999", path: "/products?search=Sweaters&gender=men&priceMax=999" },
              { label: "Co-ords Under ₹999", path: "/products?search=Co-ords&gender=men&priceMax=999" },
            ],
          },
          {
            title: "Men's Occasion Wear",
            titlePath: "/products?search=Kurtas&gender=men&priceMax=1000",
            links: [
              { label: "Kurtas Under ₹799", path: "/products?search=Kurtas&gender=men&priceMax=799" },
              { label: "Kurta Sets Under ₹999", path: "/products?search=Kurta+Set&gender=men&priceMax=999" },
            ],
          },
        ],
      },
      {
        id: "genz-col-4",
        isEven: true,
        sections: [
          {
            title: "Women's Footwear",
            titlePath: "/products?category=Footwear&gender=women&priceMax=1000",
            showDividerAfter: true,
            links: [
              { label: "Heels Under ₹599", path: "/products?category=Footwear&search=Heels&gender=women&priceMax=599" },
              { label: "Flats Under ₹499", path: "/products?category=Footwear&search=Flats&gender=women&priceMax=499" },
              { label: "Casual shoes Under ₹699", path: "/products?category=Footwear&search=Casual+Shoes&gender=women&priceMax=699" },
              { label: "Sports shoes Under ₹999", path: "/products?category=Footwear&search=Sports+Shoes&gender=women&priceMax=999" },
              { label: "Flip flops Under ₹799", path: "/products?category=Footwear&search=Flip+Flops&gender=women&priceMax=799" },
              { label: "Boots Under ₹999", path: "/products?category=Footwear&search=Boots&gender=women&priceMax=999" },
            ],
          },
          {
            title: "Men's Footwear",
            titlePath: "/products?category=Footwear&gender=men&priceMax=1000",
            links: [
              { label: "Casual shoes Under ₹799", path: "/products?category=Footwear&search=Casual+Shoes&gender=men&priceMax=799" },
              { label: "Sports shoes Under ₹999", path: "/products?category=Footwear&search=Sports+Shoes&gender=men&priceMax=999" },
              { label: "Formal shoes Under ₹999", path: "/products?category=Footwear&search=Formal+Shoes&gender=men&priceMax=999" },
              { label: "Sandals Under ₹799", path: "/products?category=Footwear&search=Sandals&gender=men&priceMax=799" },
              { label: "Flip flops Under ₹499", path: "/products?category=Footwear&search=Flip+Flops&gender=men&priceMax=499" },
            ],
          },
        ],
      },
      {
        id: "genz-col-5",
        sections: [
          {
            title: "Beauty & Grooming",
            titlePath: "/products?category=Beauty&priceMax=1000",
            showDividerAfter: true,
            links: [
              { label: "Skincare Under ₹299", path: "/products?category=Beauty&search=Skincare&priceMax=299" },
              { label: "Haircare Under ₹399", path: "/products?category=Beauty&search=Haircare&priceMax=399" },
              { label: "Bath & Body Under ₹399", path: "/products?category=Beauty&search=Body&priceMax=399" },
              { label: "MakeUp Under ₹299", path: "/products?category=Beauty&search=Makeup&priceMax=299" },
              { label: "Fragrances Under ₹399", path: "/products?category=Beauty&search=Perfume&priceMax=399" },
            ],
          },
          {
            title: "Accessories",
            titlePath: "/products?category=Accessories&priceMax=1000",
            links: [
              { label: "Jewellery Under ₹299", path: "/products?category=Accessories&search=Jewellery&priceMax=299" },
              { label: "Handbags Under ₹499", path: "/products?category=Accessories&search=Handbags&priceMax=499" },
              { label: "Backpacks Under ₹699", path: "/products?category=Accessories&search=Backpacks&priceMax=699" },
              { label: "Wallets Under ₹499", path: "/products?category=Accessories&search=Wallets&priceMax=499" },
              { label: "Sunglasses Under ₹699", path: "/products?category=Accessories&search=Sunglasses&priceMax=699" },
              { label: "Belts Under ₹799", path: "/products?category=Accessories&search=Belts&priceMax=799" },
              { label: "Caps Under ₹899", path: "/products?category=Accessories&search=Caps&priceMax=899" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "studio",
    label: "Studio",
    path: "/products?collection=studio",
    color: "#ff3f6c",
    badge: "new",
    isStudio: true,
  },
];