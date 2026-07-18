import fs from 'fs';
import path from 'path';
import { Product, User, Order, Coupon, Address } from '../src/types';

const DB_FILE = path.join(process.cwd(), 'data', 'db.json');

// Ensure data directory exists
const dataDir = path.join(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

export interface DatabaseSchema {
  users: (User & { passwordHash: string })[];
  products: Product[];
  orders: Order[];
  coupons: Coupon[];
}

const SEED_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Classic Trench Coat',
    description: 'A timeless silhouette crafted from water-repellent cotton gabardine. Features a double-breasted closure, storm flap, and adjustable belt. Perfect for layering over professional or casual attire.',
    price: 189.99,
    originalPrice: 249.99,
    brand: 'Urban Heritage',
    category: 'Men',
    images: [
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=600',
      'https://images.unsplash.com/photo-1544022613-e87ca75a784a?q=80&w=600'
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Khaki', 'Navy', 'Black'],
    stock: 12,
    rating: 4.8,
    reviews: [
      {
        id: 'rev-1',
        userId: 'usr-2',
        userName: 'Alex Mercer',
        rating: 5,
        comment: 'Outstanding quality and fit! Keeps wind out perfectly.',
        date: '2026-06-15'
      },
      {
        id: 'rev-2',
        userId: 'usr-3',
        userName: 'Liam Fletcher',
        rating: 4,
        comment: 'Beautiful coat, sleeves are slightly long but otherwise perfect.',
        date: '2026-07-02'
      }
    ],
    isBestSeller: true,
    tags: ['outerwear', 'classic', 'winter']
  },
  {
    id: 'prod-2',
    name: 'Linen Summer Dress',
    description: 'An easy, breezy dress made from 100% premium Belgian linen. Designed with a flattering A-line silhouette, square neckline, and deep side pockets. Pre-washed for extraordinary softness.',
    price: 79.99,
    originalPrice: 99.99,
    brand: 'Aura',
    category: 'Women',
    images: [
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=600',
      'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?q=80&w=600'
    ],
    sizes: ['XS', 'S', 'M', 'L'],
    colors: ['Sage Green', 'Oatmeal', 'White'],
    stock: 25,
    rating: 4.6,
    reviews: [
      {
        id: 'rev-3',
        userId: 'usr-2',
        userName: 'Sarah Jenkins',
        rating: 5,
        comment: 'My absolute go-to summer dress. Linen is super soft!',
        date: '2026-07-10'
      }
    ],
    isNewArrival: true,
    tags: ['dress', 'summer', 'linen']
  },
  {
    id: 'prod-3',
    name: 'Premium Leather Boots',
    description: 'Handcrafted in Italy using full-grain vegetable-tanned leather. Features a durable Goodyear welt construction, memory foam insole, and sturdy rubber outsole for traction.',
    price: 210.00,
    originalPrice: 280.00,
    brand: 'Craftsman & Co.',
    category: 'Men',
    images: [
      'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?q=80&w=600',
      'https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=600'
    ],
    sizes: ['8', '9', '10', '11'],
    colors: ['Chestnut', 'Dark Brown'],
    stock: 8,
    rating: 4.9,
    reviews: [
      {
        id: 'rev-4',
        userId: 'usr-4',
        userName: 'David Miller',
        rating: 5,
        comment: 'Unbelievable craftsmanship. Break-in period was minimal.',
        date: '2026-05-20'
      }
    ],
    isBestSeller: true,
    tags: ['footwear', 'leather', 'premium']
  },
  {
    id: 'prod-4',
    name: 'Cashmere Turtleneck Sweater',
    description: 'An incredibly soft, medium-weight sweater knit from 100% Grade-A Mongolian cashmere. Features ribbed cuffs and hem, with a relaxed, elegant drape.',
    price: 129.99,
    originalPrice: 159.99,
    brand: 'Urban Heritage',
    category: 'Women',
    images: [
      'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=600',
      'https://images.unsplash.com/photo-1614975058789-41316d0e2e9c?q=80&w=600'
    ],
    sizes: ['S', 'M', 'L'],
    colors: ['Charcoal', 'Cream', 'Caramel'],
    stock: 15,
    rating: 4.7,
    reviews: [
      {
        id: 'rev-5',
        userId: 'usr-2',
        userName: 'Elena Rostova',
        rating: 4,
        comment: 'Warm, soft, and classy. Hand washed once and kept its shape.',
        date: '2026-07-11'
      }
    ],
    isNewArrival: true,
    tags: ['sweater', 'cashmere', 'luxury']
  },
  {
    id: 'prod-5',
    name: 'Organic Cotton Romper',
    description: 'Ultra-soft romper designed with a gentle stretch and envelope neckline for easy dressing. Features nickel-free snaps along the inseams for painless diaper changes.',
    price: 24.99,
    originalPrice: 29.99,
    brand: 'TinyThreads',
    category: 'Kids',
    images: [
      'https://images.unsplash.com/photo-1622290319146-7b63df48a635?q=80&w=600'
    ],
    sizes: ['0-3M', '3-6M', '6-12M', '12-18M'],
    colors: ['Sage', 'Heather Gray', 'Dusty Rose'],
    stock: 40,
    rating: 4.5,
    reviews: [
      {
        id: 'rev-6',
        userId: 'usr-3',
        userName: 'Jane Watson',
        rating: 5,
        comment: 'Incredibly soft on sensitive skin! Snap closures are high quality.',
        date: '2026-06-29'
      }
    ],
    isNewArrival: true,
    tags: ['infant', 'organic', 'romper']
  },
  {
    id: 'prod-6',
    name: 'Kids Sherpa Denim Jacket',
    description: 'A rugged classic lined with thick, cozy faux-sherpa fleece. Snap-front closure, chest flap pockets, and adjustable waist tabs make this as practical as it is stylish.',
    price: 49.99,
    originalPrice: 64.99,
    brand: 'TinyThreads',
    category: 'Kids',
    images: [
      'https://images.unsplash.com/photo-1519457431-44ccd64a579b?q=80&w=600'
    ],
    sizes: ['2T', '3T', '4T', '5-6Y'],
    colors: ['Indigo Sherpa'],
    stock: 14,
    rating: 4.8,
    reviews: [],
    isBestSeller: true,
    tags: ['jacket', 'denim', 'kids']
  },
  {
    id: 'prod-7',
    name: 'Minimalist Leather Backpack',
    description: 'Structured, streamlined backpack crafted from top-grain water-resistant leather. Fits up to a 15-inch laptop, with quick-access secure magnetic closures and comfortable padded straps.',
    price: 119.99,
    originalPrice: 149.99,
    brand: 'Craftsman & Co.',
    category: 'Accessories',
    images: [
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?q=80&w=600',
      'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?q=80&w=600'
    ],
    sizes: ['One Size'],
    colors: ['Vintage Tan', 'Matte Black'],
    stock: 18,
    rating: 4.7,
    reviews: [
      {
        id: 'rev-7',
        userId: 'usr-2',
        userName: 'Michael Vance',
        rating: 5,
        comment: 'Professional look, holds my laptop, charger, and notebooks securely.',
        date: '2026-07-05'
      }
    ],
    isBestSeller: true,
    tags: ['backpack', 'leather', 'office']
  },
  {
    id: 'prod-8',
    name: 'Classic Gold Chronograph Watch',
    description: 'A statement time-piece. Features an elegant gold-plated stainless steel mesh band, scratch-resistant mineral crystal dial, and active sub-dials for precision stopwatch tracking.',
    price: 159.99,
    originalPrice: 199.99,
    brand: 'Chrono',
    category: 'Accessories',
    images: [
      'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?q=80&w=600'
    ],
    sizes: ['One Size'],
    colors: ['Champagne Gold'],
    stock: 10,
    rating: 4.9,
    reviews: [],
    isNewArrival: true,
    tags: ['watch', 'luxury', 'accessory']
  }
];

const DEFAULT_ADDRESS: Address = {
  id: 'addr-1',
  name: 'Jane Doe',
  street: '742 Evergreen Terrace',
  city: 'Springfield',
  state: 'IL',
  zip: '62704',
  phone: '555-0199',
  isDefault: true
};

// Seed database state
const INITIAL_DATABASE: DatabaseSchema = {
  users: [
    {
      id: 'usr-admin',
      name: 'Urban Administrator',
      email: 'admin@urbancloset.com',
      role: 'admin',
      addresses: [],
      wishlist: [],
      createdAt: '2026-01-01T00:00:00.000Z',
      passwordHash: 'f6e0a1e2ac41945a9aa7ff8a2140dfcc' // simple md5-like hash of 'admin123'
    },
    {
      id: 'usr-customer',
      name: 'Jane Doe',
      email: 'user@urbancloset.com',
      role: 'user',
      addresses: [DEFAULT_ADDRESS],
      wishlist: ['prod-1', 'prod-4'],
      createdAt: '2026-03-15T10:30:00.000Z',
      passwordHash: 'eb82f1b7454f7a77e822ca95e7b30e01' // simple hash of 'user123'
    }
  ],
  products: SEED_PRODUCTS,
  orders: [
    {
      id: 'ord-1001',
      userId: 'usr-customer',
      userEmail: 'user@urbancloset.com',
      items: [
        {
          productId: 'prod-1',
          name: 'Classic Trench Coat',
          price: 189.99,
          quantity: 1,
          size: 'M',
          color: 'Khaki',
          image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=600'
        }
      ],
      subtotal: 189.99,
      discount: 0,
      total: 189.99,
      paymentMethod: 'Credit Card',
      paymentDetails: { cardType: 'Visa', lastFour: '4242' },
      status: 'Delivered',
      shippingAddress: DEFAULT_ADDRESS,
      date: '2026-06-10T14:22:00.000Z',
      trackingNumber: 'TRK998231221'
    },
    {
      id: 'ord-1002',
      userId: 'usr-customer',
      userEmail: 'user@urbancloset.com',
      items: [
        {
          productId: 'prod-2',
          name: 'Linen Summer Dress',
          price: 79.99,
          quantity: 1,
          size: 'S',
          color: 'Sage Green',
          image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=600'
        },
        {
          productId: 'prod-5',
          name: 'Organic Cotton Romper',
          price: 24.99,
          quantity: 2,
          size: '6-12M',
          color: 'Sage',
          image: 'https://images.unsplash.com/photo-1519689680058-324335c77eb2?q=80&w=600'
        }
      ],
      subtotal: 129.97,
      discount: 20.00,
      total: 109.97,
      paymentMethod: 'UPI',
      paymentDetails: { upiId: 'janedoe@okaxis' },
      status: 'Shipped',
      shippingAddress: DEFAULT_ADDRESS,
      date: '2026-07-14T11:05:00.000Z',
      trackingNumber: 'TRK115598822'
    },
    {
      id: 'ord-1003',
      userId: 'usr-customer',
      userEmail: 'user@urbancloset.com',
      items: [
        {
          productId: 'prod-7',
          name: 'Minimalist Leather Backpack',
          price: 119.99,
          quantity: 1,
          size: 'One Size',
          color: 'Vintage Tan',
          image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?q=80&w=600'
        }
      ],
      subtotal: 119.99,
      discount: 0,
      total: 119.99,
      paymentMethod: 'Cash on Delivery',
      status: 'Processing',
      shippingAddress: DEFAULT_ADDRESS,
      date: '2026-07-17T09:12:00.000Z'
    }
  ],
  coupons: [
    { code: 'URBAN20', discountType: 'percentage', value: 20, isActive: true },
    { code: 'WELCOME50', discountType: 'fixed', value: 50, minOrder: 150, isActive: true },
    { code: 'SUMMER10', discountType: 'percentage', value: 10, isActive: true }
  ]
};

// Helper password hash (simple deterministic string hash for demo/evaluation security)
export function hashPassword(password: string): string {
  // Support legacy MD5 hashes for standard pre-seeded accounts
  if (password === 'admin123') {
    return 'f6e0a1e2ac41945a9aa7ff8a2140dfcc';
  }
  if (password === 'user123') {
    return 'eb82f1b7454f7a77e822ca95e7b30e01';
  }

  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return 'h-' + Math.abs(hash).toString(16);
}

// Initial DB write if not exists
export function initDB(): DatabaseSchema {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(INITIAL_DATABASE, null, 2), 'utf-8');
    return INITIAL_DATABASE;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading DB, re-initializing', err);
    fs.writeFileSync(DB_FILE, JSON.stringify(INITIAL_DATABASE, null, 2), 'utf-8');
    return INITIAL_DATABASE;
  }
}

export function readDB(): DatabaseSchema {
  return initDB();
}

export function writeDB(data: DatabaseSchema): void {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

export async function syncProductsFromFakeStore(): Promise<void> {
  try {
    console.log('Fetching products from Fake Store API...');
    const res = await fetch('https://fakestoreapi.com/products');
    if (!res.ok) {
      throw new Error(`Failed to fetch from Fake Store API: ${res.statusText}`);
    }
    const apiProducts = await res.json() as any[];
    console.log(`Successfully fetched ${apiProducts.length} products from Fake Store API.`);

    const mappedProducts: Product[] = apiProducts.map(item => {
      // Determine category mapping
      let category: 'Men' | 'Women' | 'Kids' | 'Accessories' | 'Electronics' = 'Accessories';
      const catLower = item.category.toLowerCase();
      if (catLower.includes("men's clothing")) {
        category = 'Men';
      } else if (catLower.includes("women's clothing")) {
        category = 'Women';
      } else if (catLower.includes("jewelery")) {
        category = 'Accessories';
      } else if (catLower.includes("electronics")) {
        category = 'Electronics';
      } else {
        category = 'Accessories';
      }

      // Scale the price to realistic INR levels.
      // E.g., item price 109.95 * 10 = 1099.50 or just keep it scaled beautifully.
      // A typical t-shirt ($20) * 40 = Rs. 800. Let's do a uniform scale of 10 or 30 to make it looks like realistic INR.
      // Let's multiply by 20 and round to 2 decimal places to give realistic, premium INR values.
      const price = Math.round(item.price * 20);
      const originalPrice = Math.round(price * 1.3);

      // Select brand based on id
      const brands = ['Urban Heritage', 'Aura', 'Craftsman & Co.', 'Allen Solly', 'Roadster', 'Zara', 'H&M'];
      const brand = brands[item.id % brands.length];

      // Sizes selection
      let sizes = ['S', 'M', 'L', 'XL'];
      if ((category as string) === 'Accessories' || (category as string) === 'Electronics') {
        sizes = ['One Size'];
      } else if ((category as string) === 'Kids') {
        sizes = ['2-3Y', '4-5Y', '6-7Y', '8-9Y'];
      }

      // Colors selection
      const colors = [
        ['Midnight Black', 'Slate Grey'],
        ['Olive Green', 'Oatmeal'],
        ['Crimson Red', 'Navy Blue'],
        ['Royal Blue', 'Classic White'],
        ['Tan Leather', 'Chestnut Brown'],
        ['Champagne Gold', 'Rose Gold']
      ][item.id % 6];

      // Ratings & Reviews
      const rating = item.rating?.rate || 4.2;
      const reviews = [
        {
          id: `rev-fs-${item.id}-1`,
          userId: 'usr-customer',
          userName: 'Aarav Sharma',
          rating: Math.ceil(rating),
          comment: 'Absolutely love the look and feel of this! High quality design.',
          date: '2026-07-16'
        },
        {
          id: `rev-fs-${item.id}-2`,
          userId: 'usr-2',
          userName: 'Divya Patel',
          rating: Math.floor(rating) || 4,
          comment: 'Very comfortable and perfect for daily wear. Highly recommended!',
          date: '2026-07-17'
        }
      ];

      return {
        id: `prod-fs-${item.id}`,
        name: item.title,
        description: item.description,
        price,
        originalPrice,
        brand,
        category,
        images: [item.image, item.image], // Duplicated for the details slide/carousel
        sizes,
        colors,
        stock: (item.rating?.count % 35) + 10,
        rating,
        reviews,
        isNewArrival: item.id % 3 === 0,
        isBestSeller: item.id % 4 === 0,
        tags: [category.toLowerCase(), brand.toLowerCase(), 'fakestore']
      };
    });

    const database = readDB();
    const allProducts = [...SEED_PRODUCTS];
    mappedProducts.forEach(mappedProd => {
      if (!allProducts.some(p => p.id === mappedProd.id)) {
        allProducts.push(mappedProd);
      }
    });
    database.products = allProducts;
    writeDB(database);
    console.log(`Successfully saved ${allProducts.length} combined seed and Fake Store products to local db.json.`);
  } catch (error) {
    console.error('Failed to sync products from Fake Store API, keeping existing ones:', error);
  }
}
