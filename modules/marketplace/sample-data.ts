/**
 * modules/marketplace/sample-data.ts
 *
 * REALISTIC SAMPLE DATA FOR MARKETPLACE UI DEMONSTRATION.
 *
 * Note on architectural boundaries:
 *   - This dataset provides realistic visual and structural data for the Marketplace UI foundation
 *     prior to backend catalog implementation (Increments 5 & 6).
 *   - In production, products and shops are queried directly from PostgreSQL via Prisma ORM.
 *   - Professional pricing is present in the data model but MUST ONLY be presented when
 *     canViewProfessionalPricing() returns true.
 */

export interface SampleCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  itemCount: number;
  iconName: "Apple" | "Coffee" | "Croissant" | "Milk" | "Sparkles" | "Wine" | "Package";
}

export interface SampleShop {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  address: string;
  city: string;
  region: string;
  latitude: number;
  longitude: number;
  imageUrl: string;
  phone: string;
  email: string;
  verified: boolean;
  featured: boolean;
  productCount: number;
  openingHours: string;
}

export interface SampleProduct {
  id: string;
  name: string;
  slug: string;
  description: string;
  shopId: string;
  shopName: string;
  shopSlug: string;
  shopAddress: string;
  latitude: number;
  longitude: number;
  imageUrl: string;
  category: string;
  retailPrice: number; // In EUR / standard currency unit
  professionalPrice?: number; // In EUR — B2B price, only visible to verified shop owners
  inStock: boolean;
  stockQuantity: number;
  featured: boolean;
  unit: string;
  origin: string;
}

export const SAMPLE_CATEGORIES: SampleCategory[] = [
  {
    id: "cat-1",
    name: "Fresh Produce & Organic",
    slug: "fresh-produce",
    description: "Farm-fresh vegetables, seasonal fruits, and organic harvests from regional growers.",
    itemCount: 42,
    iconName: "Apple",
  },
  {
    id: "cat-2",
    name: "Artisanal Bakery & Pastry",
    slug: "bakery-pastry",
    description: "Sourdough breads, traditional pastries, and fresh bakes delivered daily.",
    itemCount: 28,
    iconName: "Croissant",
  },
  {
    id: "cat-3",
    name: "Specialty Coffee & Teas",
    slug: "coffee-teas",
    description: "Single-origin roasts, loose-leaf herbal teas, and brewing supplies.",
    itemCount: 35,
    iconName: "Coffee",
  },
  {
    id: "cat-4",
    name: "Dairy & Local Cheeses",
    slug: "dairy-cheeses",
    description: "Farmhouse cheeses, artisan butter, and fresh whole milk from local creameries.",
    itemCount: 24,
    iconName: "Milk",
  },
  {
    id: "cat-5",
    name: "Regional Wines & Craft Beers",
    slug: "wines-craft-drinks",
    description: "Locally produced wines, craft ciders, and microbrewery selections.",
    itemCount: 31,
    iconName: "Wine",
  },
  {
    id: "cat-6",
    name: "Handcrafted & Home Goods",
    slug: "handcrafted-goods",
    description: "Handmade ceramic tableware, botanical soaps, and local craft goods.",
    itemCount: 19,
    iconName: "Sparkles",
  },
];

export const SAMPLE_SHOPS: SampleShop[] = [
  {
    id: "shop-1",
    name: "Oakwood Artisan Bakery",
    slug: "oakwood-bakery",
    description:
      "Traditional wood-fired sourdough bakes, viennoiserie, and organic heritage grain flours.",
    category: "Artisanal Bakery & Pastry",
    address: "14 High Street",
    city: "Saint-Germain",
    region: "Île-de-France",
    latitude: 48.8989,
    longitude: 2.0938,
    imageUrl: "/images/shops/oakwood-bakery.jpg",
    phone: "+33 1 42 68 11 00",
    email: "contact@oakwood-bakery.fr",
    verified: true,
    featured: true,
    productCount: 18,
    openingHours: "Tue - Sat: 07:30 - 19:00",
  },
  {
    id: "shop-2",
    name: "Val-de-Loire Organic Orchards",
    slug: "val-de-loire-orchards",
    description:
      "Direct from producer: untreated seasonal fruit, crisp heirloom apples, and pure pressed juices.",
    category: "Fresh Produce & Organic",
    address: "8 Rue des Maraîchers",
    city: "Tours",
    region: "Centre-Val de Loire",
    latitude: 47.3941,
    longitude: 0.6848,
    imageUrl: "/images/shops/val-de-loire-orchards.jpg",
    phone: "+33 2 47 39 20 44",
    email: "bonjour@valdeloire-vergers.fr",
    verified: true,
    featured: true,
    productCount: 25,
    openingHours: "Mon - Sat: 08:30 - 18:30",
  },
  {
    id: "shop-3",
    name: "La Fromagerie des Alpes",
    slug: "fromagerie-des-alpes",
    description:
      "Matured Comté, Beaufort d'Alpage, and raw-milk goat cheeses from independent alpine dairies.",
    category: "Dairy & Local Cheeses",
    address: "27 Avenue du Général de Gaulle",
    city: "Annecy",
    region: "Auvergne-Rhône-Alpes",
    latitude: 45.8992,
    longitude: 6.1294,
    imageUrl: "/images/shops/fromagerie-des-alpes.jpg",
    phone: "+33 4 50 23 88 12",
    email: "info@fromagerie-alpes.com",
    verified: true,
    featured: true,
    productCount: 32,
    openingHours: "Tue - Sun: 09:00 - 19:30",
  },
  {
    id: "shop-4",
    name: "Torréfaction Saint-Michel",
    slug: "torrefaction-saint-michel",
    description:
      "Micro-batch coffee roasters offering ethically traded single origins and custom espresso blends for cafes and homes.",
    category: "Specialty Coffee & Teas",
    address: "5 Place Saint-Michel",
    city: "Bordeaux",
    region: "Nouvelle-Aquitaine",
    latitude: 44.8342,
    longitude: -0.5665,
    imageUrl: "/images/shops/torrefaction-saint-michel.jpg",
    phone: "+33 5 56 91 04 22",
    email: "atelier@torrefaction-stmichel.fr",
    verified: true,
    featured: false,
    productCount: 22,
    openingHours: "Tue - Sat: 08:00 - 18:00",
  },
  {
    id: "shop-5",
    name: "Domaine des Coteaux Bleus",
    slug: "domaine-coteaux-bleus",
    description:
      "Family estate producing biodynamic red and white wines with respect for terroir and natural viticulture.",
    category: "Regional Wines & Craft Beers",
    address: "Route de Saumur",
    city: "Chinon",
    region: "Centre-Val de Loire",
    latitude: 47.1672,
    longitude: 0.2414,
    imageUrl: "/images/shops/domaine-coteaux-bleus.jpg",
    phone: "+33 2 47 93 11 88",
    email: "degustation@coteauxbleus.fr",
    verified: true,
    featured: false,
    productCount: 14,
    openingHours: "Mon - Fri: 10:00 - 17:30",
  },
  {
    id: "shop-6",
    name: "Atelier Terre & Feu Céramique",
    slug: "atelier-terre-et-feu",
    description:
      "Handcrafted stoneware pottery, dinnerware sets, and decorative ceramic pieces crafted locally.",
    category: "Handcrafted & Home Goods",
    address: "3 Cour des Artisans",
    city: "Lyon",
    region: "Auvergne-Rhône-Alpes",
    latitude: 45.764,
    longitude: 4.8357,
    imageUrl: "/images/shops/atelier-terre-et-feu.jpg",
    phone: "+33 4 78 42 19 05",
    email: "contact@terreetfeu-ceramique.fr",
    verified: false,
    featured: false,
    productCount: 11,
    openingHours: "Wed - Sat: 11:00 - 19:00",
  },
];

export const SAMPLE_PRODUCTS: SampleProduct[] = [
  {
    id: "prod-1",
    name: "Stone-Ground Sourdough Country Loaf",
    slug: "stone-ground-sourdough-loaf",
    description:
      "Naturally leavened loaf fermented for 36 hours using organic heritage wheat flours. Crusty, aromatic, and easily digestible.",
    shopId: "shop-1",
    shopName: "Oakwood Artisan Bakery",
    shopSlug: "oakwood-bakery",
    shopAddress: "14 High Street, Saint-Germain",
    latitude: 48.8989,
    longitude: 2.0938,
    imageUrl: "/images/products/sourdough-loaf.jpg",
    category: "Artisanal Bakery & Pastry",
    retailPrice: 5.5,
    professionalPrice: 3.2,
    inStock: true,
    stockQuantity: 30,
    featured: true,
    unit: "800g loaf",
    origin: "Saint-Germain",
  },
  {
    id: "prod-2",
    name: "AOP Butter Croissants (Pack of 4)",
    slug: "aop-butter-croissants-pack",
    description:
      "Laminated pastries made with Charentes-Poitou AOP churned butter. Flaky, golden layers with a light, honeycomb crumb.",
    shopId: "shop-1",
    shopName: "Oakwood Artisan Bakery",
    shopSlug: "oakwood-bakery",
    shopAddress: "14 High Street, Saint-Germain",
    latitude: 48.8989,
    longitude: 2.0938,
    imageUrl: "/images/products/butter-croissants.jpg",
    category: "Artisanal Bakery & Pastry",
    retailPrice: 6.8,
    professionalPrice: 4.0,
    inStock: true,
    stockQuantity: 45,
    featured: false,
    unit: "Pack of 4",
    origin: "Saint-Germain",
  },
  {
    id: "prod-3",
    name: "Heirloom Reine des Reinettes Apples",
    slug: "heirloom-reine-reinettes-apples",
    description:
      "Sweet-tart traditional French eating apple with crisp golden flesh and aromatic flavor. Grown without synthetic pesticides.",
    shopId: "shop-2",
    shopName: "Val-de-Loire Organic Orchards",
    shopSlug: "val-de-loire-orchards",
    shopAddress: "8 Rue des Maraîchers, Tours",
    latitude: 47.3941,
    longitude: 0.6848,
    imageUrl: "/images/products/heirloom-apples.jpg",
    category: "Fresh Produce & Organic",
    retailPrice: 3.9,
    professionalPrice: 2.1,
    inStock: true,
    stockQuantity: 150,
    featured: true,
    unit: "1 kg",
    origin: "Tours",
  },
  {
    id: "prod-4",
    name: "Cold-Pressed Cloudy Apple Juice",
    slug: "cold-pressed-apple-juice",
    description:
      "100% pure apple juice from mixed orchard varieties, lightly pasteurized with zero added sugar or preservatives.",
    shopId: "shop-2",
    shopName: "Val-de-Loire Organic Orchards",
    shopSlug: "val-de-loire-orchards",
    shopAddress: "8 Rue des Maraîchers, Tours",
    latitude: 47.3941,
    longitude: 0.6848,
    imageUrl: "/images/products/apple-juice.jpg",
    category: "Fresh Produce & Organic",
    retailPrice: 4.2,
    professionalPrice: 2.5,
    inStock: true,
    stockQuantity: 80,
    featured: false,
    unit: "1 Liter bottle",
    origin: "Tours",
  },
  {
    id: "prod-5",
    name: "24-Month Reserve Comté AOP",
    slug: "24-month-reserve-comte-aop",
    description:
      "Unpasteurized summer milk cheese aged in alpine caves. Deep nutty notes, crystalline tyrosine crunch, and complex sweetness.",
    shopId: "shop-3",
    shopName: "La Fromagerie des Alpes",
    shopSlug: "fromagerie-des-alpes",
    shopAddress: "27 Avenue du Général de Gaulle, Annecy",
    latitude: 45.8992,
    longitude: 6.1294,
    imageUrl: "/images/products/comte-cheese.jpg",
    category: "Dairy & Local Cheeses",
    retailPrice: 12.9,
    professionalPrice: 8.5,
    inStock: true,
    stockQuantity: 40,
    featured: true,
    unit: "250g wedge",
    origin: "Jura / Annecy",
  },
  {
    id: "prod-6",
    name: "Farmhouse Raw Goat Cheese Crottin",
    slug: "raw-goat-cheese-crottin",
    description:
      "Delicate ivory paste with natural geotrichum rind. Creamy and lactic when young, sharpening into rich hazelnut tones as it matures.",
    shopId: "shop-3",
    shopName: "La Fromagerie des Alpes",
    shopSlug: "fromagerie-des-alpes",
    shopAddress: "27 Avenue du Général de Gaulle, Annecy",
    latitude: 45.8992,
    longitude: 6.1294,
    imageUrl: "/images/products/goat-cheese.jpg",
    category: "Dairy & Local Cheeses",
    retailPrice: 4.5,
    professionalPrice: 2.8,
    inStock: true,
    stockQuantity: 25,
    featured: false,
    unit: "Piece (120g)",
    origin: "Annecy",
  },
  {
    id: "prod-7",
    name: "Ethiopia Yirgacheffe Washed Roast",
    slug: "ethiopia-yirgacheffe-roast",
    description:
      "Single-origin specialty coffee with floral jasmine aroma, bergamot brightness, and a clean honey finish. Light-medium roast.",
    shopId: "shop-4",
    shopName: "Torréfaction Saint-Michel",
    shopSlug: "torrefaction-saint-michel",
    shopAddress: "5 Place Saint-Michel, Bordeaux",
    latitude: 44.8342,
    longitude: -0.5665,
    imageUrl: "/images/products/ethiopia-coffee.jpg",
    category: "Specialty Coffee & Teas",
    retailPrice: 11.5,
    professionalPrice: 7.2,
    inStock: true,
    stockQuantity: 60,
    featured: true,
    unit: "250g whole bean",
    origin: "Bordeaux",
  },
  {
    id: "prod-8",
    name: "Espresso Maison Blend (Whole Beans)",
    slug: "espresso-maison-blend",
    description:
      "Signature balanced espresso blend combining washed Central American Arabica with naturally processed Brazilian beans.",
    shopId: "shop-4",
    shopName: "Torréfaction Saint-Michel",
    shopSlug: "torrefaction-saint-michel",
    shopAddress: "5 Place Saint-Michel, Bordeaux",
    latitude: 44.8342,
    longitude: -0.5665,
    imageUrl: "/images/products/espresso-blend.jpg",
    category: "Specialty Coffee & Teas",
    retailPrice: 9.8,
    professionalPrice: 6.0,
    inStock: true,
    stockQuantity: 90,
    featured: false,
    unit: "500g whole bean",
    origin: "Bordeaux",
  },
  {
    id: "prod-9",
    name: "Chinon Rouge Cuvée Terroir 2022",
    slug: "chinon-rouge-cuvee-terroir-2022",
    description:
      "100% Cabernet Franc from chalky gravel terraces. Ripe red berries, subtle violet notes, and fine velvety tannins.",
    shopId: "shop-5",
    shopName: "Domaine des Coteaux Bleus",
    shopSlug: "domaine-coteaux-bleus",
    shopAddress: "Route de Saumur, Chinon",
    latitude: 47.1672,
    longitude: 0.2414,
    imageUrl: "/images/products/chinon-wine.jpg",
    category: "Regional Wines & Craft Beers",
    retailPrice: 16.5,
    professionalPrice: 10.5,
    inStock: true,
    stockQuantity: 36,
    featured: false,
    unit: "750ml bottle",
    origin: "Chinon",
  },
  {
    id: "prod-10",
    name: "Hand-Thrown Ceramic Coffee Mug",
    slug: "hand-thrown-ceramic-coffee-mug",
    description:
      "Stoneware mug glazed with natural mineral pigments in speckled sage green. Microwave and dishwasher safe, 320ml capacity.",
    shopId: "shop-6",
    shopName: "Atelier Terre & Feu Céramique",
    shopSlug: "atelier-terre-et-feu",
    shopAddress: "3 Cour des Artisans, Lyon",
    latitude: 45.764,
    longitude: 4.8357,
    imageUrl: "/images/products/ceramic-mug.jpg",
    category: "Handcrafted & Home Goods",
    retailPrice: 22.0,
    professionalPrice: 14.0,
    inStock: true,
    stockQuantity: 12,
    featured: false,
    unit: "Handmade ceramic",
    origin: "Lyon",
  },
];

