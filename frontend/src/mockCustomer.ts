// Mock data for the Customer side — Flipkart-like marketplace.
// Used for UI demo. Will be replaced by real APIs in Phase 2.

export type Shop = {
  id: string;
  name: string;
  owner: string;
  village: string;
  rating: number;
  distance_km: number;
  delivery_min: number;
  emoji: string;
  color: string;
};

export type Product = {
  id: string;
  name: string;          // Hindi / generic name
  name_en: string;
  category: string;      // category id
  shop_id: string;
  price: number;
  mrp: number;
  unit: string;          // kg, ltr, piece
  emoji: string;
  in_stock: boolean;
  badge?: "trending" | "deal" | "new";
};

export type Category = {
  id: string;
  name_hi: string;
  name_en: string;
  emoji: string;
  color: string;
};

export type CustomerOrder = {
  id: string;
  short_id: string;
  shop_id: string;
  items: { product_id: string; name: string; qty: number; price: number; emoji: string }[];
  total: number;
  delivery_fee: number;
  payment_mode: "COD" | "UPI" | "CARD";
  status: "placed" | "confirmed" | "packed" | "dispatched" | "delivered";
  placed_at: string;     // ISO
  eta_min: number;
  partner_name?: string;
  partner_phone?: string;
  address: string;
};

// --- CATEGORIES ---
export const CATEGORIES: Category[] = [
  { id: "sabzi",   name_hi: "सब्ज़ी",   name_en: "Vegetables", emoji: "🥬", color: "#4CAF50" },
  { id: "fal",     name_hi: "फल",      name_en: "Fruits",     emoji: "🍎", color: "#E53935" },
  { id: "anaaj",   name_hi: "अनाज",    name_en: "Grains",     emoji: "🌾", color: "#F5A623" },
  { id: "daal",    name_hi: "दाल",     name_en: "Pulses",     emoji: "🫘", color: "#8B5E3C" },
  { id: "masala",  name_hi: "मसाला",   name_en: "Spices",     emoji: "🌶️", color: "#FF5722" },
  { id: "dudh",    name_hi: "डेयरी",   name_en: "Dairy",      emoji: "🥛", color: "#42A5F5" },
  { id: "tel",     name_hi: "तेल",     name_en: "Oils",       emoji: "🛢️", color: "#FBC02D" },
  { id: "snacks",  name_hi: "नमकीन",   name_en: "Snacks",     emoji: "🍿", color: "#9C27B0" },
  { id: "sabun",   name_hi: "साबुन",   name_en: "Personal",   emoji: "🧴", color: "#26A69A" },
  { id: "chai",    name_hi: "चाय",     name_en: "Tea",        emoji: "🍵", color: "#6D4C41" },
];

// --- SHOPS ---
export const SHOPS: Shop[] = [
  { id: "s1", name: "राम जनरल स्टोर",    owner: "राम लाल",     village: "Rampur",  rating: 4.6, distance_km: 0.4, delivery_min: 15, emoji: "🏪", color: "#F5A623" },
  { id: "s2", name: "श्याम किराना",       owner: "श्याम जी",     village: "Rampur",  rating: 4.4, distance_km: 0.8, delivery_min: 20, emoji: "🛒", color: "#4CAF50" },
  { id: "s3", name: "गुप्ता स्टोर",        owner: "गुप्ता जी",    village: "Sitapur", rating: 4.2, distance_km: 1.2, delivery_min: 25, emoji: "🥬", color: "#8B5E3C" },
  { id: "s4", name: "बाबा डेयरी",          owner: "मोहन",         village: "Rampur",  rating: 4.8, distance_km: 0.6, delivery_min: 12, emoji: "🥛", color: "#42A5F5" },
  { id: "s5", name: "देसी ताज़ा मार्केट",  owner: "सुनीता",       village: "Sitapur", rating: 4.5, distance_km: 1.5, delivery_min: 30, emoji: "🌾", color: "#9C27B0" },
];

// --- PRODUCTS (multi-shop on purpose for 'aalu' etc.) ---
export const PRODUCTS: Product[] = [
  // ALU — across multiple shops (matches user's example)
  { id: "p1",  name: "आलू (ताज़ा)",       name_en: "Potato (Fresh)",   category: "sabzi",  shop_id: "s1", price: 28, mrp: 35, unit: "kg",   emoji: "🥔", in_stock: true, badge: "deal" },
  { id: "p2",  name: "आलू (देसी)",        name_en: "Potato (Local)",   category: "sabzi",  shop_id: "s2", price: 25, mrp: 30, unit: "kg",   emoji: "🥔", in_stock: true },
  { id: "p3",  name: "आलू (पहाड़ी)",      name_en: "Potato (Hill)",    category: "sabzi",  shop_id: "s3", price: 32, mrp: 40, unit: "kg",   emoji: "🥔", in_stock: true, badge: "new" },
  { id: "p4",  name: "आलू (छोटा)",        name_en: "Potato (Baby)",    category: "sabzi",  shop_id: "s5", price: 30, mrp: 35, unit: "kg",   emoji: "🥔", in_stock: true },
  // Other sabzi
  { id: "p5",  name: "प्याज़",             name_en: "Onion",            category: "sabzi",  shop_id: "s1", price: 35, mrp: 40, unit: "kg",   emoji: "🧅", in_stock: true, badge: "trending" },
  { id: "p6",  name: "टमाटर",             name_en: "Tomato",           category: "sabzi",  shop_id: "s2", price: 40, mrp: 50, unit: "kg",   emoji: "🍅", in_stock: true },
  { id: "p7",  name: "हरी मिर्च",         name_en: "Green Chilli",     category: "sabzi",  shop_id: "s3", price: 60, mrp: 80, unit: "kg",   emoji: "🌶️", in_stock: true },
  { id: "p8",  name: "धनिया पत्ता",       name_en: "Coriander",        category: "sabzi",  shop_id: "s5", price: 20, mrp: 25, unit: "100g", emoji: "🌿", in_stock: true },
  // Fruits
  { id: "p9",  name: "सेब (शिमला)",       name_en: "Apple (Shimla)",   category: "fal",    shop_id: "s1", price: 120, mrp: 150, unit: "kg", emoji: "🍎", in_stock: true, badge: "trending" },
  { id: "p10", name: "केला",              name_en: "Banana",           category: "fal",    shop_id: "s2", price: 50, mrp: 60, unit: "dozen", emoji: "🍌", in_stock: true },
  // Anaaj
  { id: "p11", name: "चावल (बासमती)",     name_en: "Basmati Rice",     category: "anaaj",  shop_id: "s1", price: 80, mrp: 95, unit: "kg",   emoji: "🍚", in_stock: true },
  { id: "p12", name: "आटा (गेहूँ)",       name_en: "Wheat Flour",      category: "anaaj",  shop_id: "s5", price: 45, mrp: 55, unit: "kg",   emoji: "🌾", in_stock: true, badge: "deal" },
  // Daal
  { id: "p13", name: "अरहर दाल",         name_en: "Toor Dal",         category: "daal",   shop_id: "s2", price: 140, mrp: 160, unit: "kg", emoji: "🫘", in_stock: true },
  { id: "p14", name: "चना दाल",          name_en: "Chana Dal",        category: "daal",   shop_id: "s3", price: 100, mrp: 120, unit: "kg", emoji: "🫘", in_stock: true },
  // Dairy
  { id: "p15", name: "दूध (फ्रेश)",      name_en: "Fresh Milk",       category: "dudh",   shop_id: "s4", price: 55, mrp: 60, unit: "ltr",  emoji: "🥛", in_stock: true, badge: "trending" },
  { id: "p16", name: "दही",              name_en: "Curd",             category: "dudh",   shop_id: "s4", price: 40, mrp: 45, unit: "500g", emoji: "🍶", in_stock: true },
  { id: "p17", name: "पनीर",             name_en: "Paneer",           category: "dudh",   shop_id: "s4", price: 320, mrp: 350, unit: "kg", emoji: "🧀", in_stock: true, badge: "deal" },
  // Tel
  { id: "p18", name: "सरसों तेल",        name_en: "Mustard Oil",      category: "tel",    shop_id: "s1", price: 165, mrp: 190, unit: "ltr", emoji: "🛢️", in_stock: true },
  // Masala
  { id: "p19", name: "हल्दी पाउडर",      name_en: "Turmeric Powder",  category: "masala", shop_id: "s5", price: 50, mrp: 60, unit: "200g", emoji: "🌶️", in_stock: true },
  // Snacks
  { id: "p20", name: "बिस्किट",         name_en: "Biscuits",         category: "snacks", shop_id: "s2", price: 30, mrp: 35, unit: "pkt",  emoji: "🍪", in_stock: true },
  // Sabun
  { id: "p21", name: "साबुन",           name_en: "Soap",             category: "sabun",  shop_id: "s1", price: 35, mrp: 40, unit: "pc",   emoji: "🧼", in_stock: true },
  // Chai
  { id: "p22", name: "चाय पत्ती",       name_en: "Tea Leaves",       category: "chai",   shop_id: "s5", price: 240, mrp: 280, unit: "500g", emoji: "🍵", in_stock: true, badge: "trending" },
];

// Featured banners
export const BANNERS = [
  { id: "b1", title: "ताज़ी सब्ज़ियाँ",     sub: "₹30 से शुरू",       color: "#4CAF50", emoji: "🥬" },
  { id: "b2", title: "डेयरी पर ऑफर",     sub: "फ्रेश दूध आज ही",  color: "#42A5F5", emoji: "🥛" },
  { id: "b3", title: "मसाले की बहार",    sub: "असली देसी मसाले",  color: "#FF5722", emoji: "🌶️" },
];

// Mock orders for the orders screen
export const MOCK_ORDERS: CustomerOrder[] = [
  {
    id: "o1", short_id: "GB202506-001", shop_id: "s1",
    items: [
      { product_id: "p1", name: "आलू (ताज़ा)", qty: 2, price: 28, emoji: "🥔" },
      { product_id: "p5", name: "प्याज़", qty: 1, price: 35, emoji: "🧅" },
    ],
    total: 91, delivery_fee: 15, payment_mode: "COD", status: "dispatched",
    placed_at: new Date(Date.now() - 25 * 60_000).toISOString(),
    eta_min: 10, partner_name: "राकेश", partner_phone: "9876543210",
    address: "घर नं. 12, राम मोहल्ला, रामपुर",
  },
  {
    id: "o2", short_id: "GB202506-002", shop_id: "s4",
    items: [{ product_id: "p15", name: "दूध (फ्रेश)", qty: 2, price: 55, emoji: "🥛" }],
    total: 110, delivery_fee: 0, payment_mode: "UPI", status: "delivered",
    placed_at: new Date(Date.now() - 26 * 3600_000).toISOString(),
    eta_min: 0, address: "घर नं. 12, राम मोहल्ला, रामपुर",
  },
  {
    id: "o3", short_id: "GB202506-003", shop_id: "s5",
    items: [
      { product_id: "p12", name: "आटा (गेहूँ)", qty: 5, price: 45, emoji: "🌾" },
      { product_id: "p22", name: "चाय पत्ती", qty: 1, price: 240, emoji: "🍵" },
    ],
    total: 465, delivery_fee: 20, payment_mode: "CARD", status: "confirmed",
    placed_at: new Date(Date.now() - 8 * 60_000).toISOString(),
    eta_min: 35, address: "घर नं. 12, राम मोहल्ला, रामपुर",
  },
];

export function shopById(id: string): Shop | undefined {
  return SHOPS.find((s) => s.id === id);
}
export function productById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}
export function categoryById(id: string): Category | undefined {
  return CATEGORIES.find((c) => c.id === id);
}

// Simple fuzzy search across hi + en
export function searchProducts(q: string): Product[] {
  const term = q.trim().toLowerCase();
  if (!term) return [];
  return PRODUCTS.filter((p) =>
    p.name.toLowerCase().includes(term) ||
    p.name_en.toLowerCase().includes(term) ||
    p.category.includes(term) ||
    // Hinglish helpers
    (term === "aalu" && p.id.startsWith("p") && p.name_en.toLowerCase().includes("potato")) ||
    (term === "pyaaz" && p.name_en.toLowerCase().includes("onion")) ||
    (term === "tamatar" && p.name_en.toLowerCase().includes("tomato")) ||
    (term === "chawal" && p.name_en.toLowerCase().includes("rice")) ||
    (term === "dudh" && p.name_en.toLowerCase().includes("milk")) ||
    (term === "chai" && p.name_en.toLowerCase().includes("tea"))
  );
}
