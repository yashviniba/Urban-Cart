import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { readDB, writeDB, hashPassword, syncProductsFromFakeStore } from './server/db';
import { Product, User, Order, Coupon, Address, Review } from './src/types';

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize database
const db = readDB();

// Lazy Gemini Client initialization to prevent crashing on boot if key is missing
let aiClient: any = null;
function getGeminiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is missing. Please configure it in your Secrets panel.');
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
  }
  return aiClient;
}

// ================= AUTHENTICATION ENDPOINTS =================

// Register a new customer
app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }

  const database = readDB();
  const exists = database.users.some(u => u.email.toLowerCase() === email.toLowerCase());
  if (exists) {
    return res.status(400).json({ error: 'User with this email already exists' });
  }

  const newUser = {
    id: 'usr-' + Math.random().toString(36).substr(2, 9),
    name,
    email,
    role: 'user' as const,
    addresses: [],
    wishlist: [],
    createdAt: new Date().toISOString(),
    passwordHash: hashPassword(password)
  };

  database.users.push(newUser);
  writeDB(database);

  // Return user without passwordHash
  const { passwordHash, ...userResponse } = newUser;
  res.status(201).json({ user: userResponse, message: 'Registration successful' });
});

// Login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const database = readDB();
  const user = database.users.find(u => u.email.toLowerCase() === email.toLowerCase());

  if (!user || user.passwordHash !== hashPassword(password)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const { passwordHash, ...userResponse } = user;
  res.json({ user: userResponse, message: 'Login successful' });
});

// Update Profile
app.put('/api/auth/profile', (req, res) => {
  const { userId, name, email } = req.body;
  const database = readDB();
  const index = database.users.findIndex(u => u.id === userId);

  if (index === -1) {
    return res.status(404).json({ error: 'User not found' });
  }

  if (email && email !== database.users[index].email) {
    const exists = database.users.some(u => u.id !== userId && u.email.toLowerCase() === email.toLowerCase());
    if (exists) {
      return res.status(400).json({ error: 'Email already taken' });
    }
    database.users[index].email = email;
  }

  if (name) {
    database.users[index].name = name;
  }

  writeDB(database);
  const { passwordHash, ...userResponse } = database.users[index];
  res.json({ user: userResponse, message: 'Profile updated' });
});

// Manage Addresses
app.post('/api/auth/address', (req, res) => {
  const { userId, address } = req.body;
  if (!userId || !address) {
    return res.status(400).json({ error: 'User ID and Address are required' });
  }

  const database = readDB();
  const userIndex = database.users.findIndex(u => u.id === userId);
  if (userIndex === -1) {
    return res.status(404).json({ error: 'User not found' });
  }

  const newAddress: Address = {
    id: 'addr-' + Math.random().toString(36).substr(2, 9),
    ...address,
    isDefault: address.isDefault || userIndex === 0 && database.users[userIndex].addresses.length === 0
  };

  if (newAddress.isDefault) {
    database.users[userIndex].addresses = database.users[userIndex].addresses.map(a => ({ ...a, isDefault: false }));
  }

  database.users[userIndex].addresses.push(newAddress);
  writeDB(database);

  const { passwordHash, ...userResponse } = database.users[userIndex];
  res.status(201).json({ user: userResponse, address: newAddress });
});

app.put('/api/auth/address', (req, res) => {
  const { userId, addressId, address } = req.body;
  const database = readDB();
  const userIndex = database.users.findIndex(u => u.id === userId);
  if (userIndex === -1) {
    return res.status(404).json({ error: 'User not found' });
  }

  const addrIndex = database.users[userIndex].addresses.findIndex(a => a.id === addressId);
  if (addrIndex === -1) {
    return res.status(404).json({ error: 'Address not found' });
  }

  if (address.isDefault) {
    database.users[userIndex].addresses = database.users[userIndex].addresses.map(a => ({ ...a, isDefault: false }));
  }

  database.users[userIndex].addresses[addrIndex] = {
    ...database.users[userIndex].addresses[addrIndex],
    ...address,
    id: addressId
  };

  writeDB(database);
  const { passwordHash, ...userResponse } = database.users[userIndex];
  res.json({ user: userResponse });
});

app.delete('/api/auth/address', (req, res) => {
  const { userId, addressId } = req.query;
  const database = readDB();
  const userIndex = database.users.findIndex(u => u.id === userId);
  if (userIndex === -1) {
    return res.status(404).json({ error: 'User not found' });
  }

  database.users[userIndex].addresses = database.users[userIndex].addresses.filter(a => a.id !== addressId);
  writeDB(database);
  const { passwordHash, ...userResponse } = database.users[userIndex];
  res.json({ user: userResponse });
});

// Update wishlist
app.post('/api/auth/wishlist', (req, res) => {
  const { userId, productId } = req.body;
  const database = readDB();
  const userIndex = database.users.findIndex(u => u.id === userId);
  if (userIndex === -1) return res.status(404).json({ error: 'User not found' });

  const wishlist = database.users[userIndex].wishlist || [];
  const idx = wishlist.indexOf(productId);
  if (idx > -1) {
    wishlist.splice(idx, 1); // remove
  } else {
    wishlist.push(productId); // add
  }
  database.users[userIndex].wishlist = wishlist;
  writeDB(database);

  res.json({ wishlist });
});

// ================= PRODUCT ENDPOINTS =================

// Get all products (with Search, Filter, Sort)
app.get('/api/products', (req, res) => {
  const { category, search, size, color, brand, sort, minPrice, maxPrice } = req.query;
  const database = readDB();
  let filtered = [...database.products];

  // Category filter
  if (category && category !== 'All') {
    filtered = filtered.filter(p => p.category.toLowerCase() === (category as string).toLowerCase());
  }

  // Search filter
  if (search) {
    const q = (search as string).toLowerCase();
    filtered = filtered.filter(p => 
      p.name.toLowerCase().includes(q) || 
      p.description.toLowerCase().includes(q) || 
      p.brand.toLowerCase().includes(q) ||
      (p.tags && p.tags.some(t => t.toLowerCase().includes(q)))
    );
  }

  // Brand filter
  if (brand && brand !== 'All') {
    filtered = filtered.filter(p => p.brand === brand);
  }

  // Size filter
  if (size && size !== 'All') {
    filtered = filtered.filter(p => p.sizes.includes(size as string));
  }

  // Color filter
  if (color && color !== 'All') {
    filtered = filtered.filter(p => p.colors.includes(color as string));
  }

  // Price filters
  if (minPrice) {
    filtered = filtered.filter(p => p.price >= parseFloat(minPrice as string));
  }
  if (maxPrice) {
    filtered = filtered.filter(p => p.price <= parseFloat(maxPrice as string));
  }

  // Sort
  if (sort) {
    switch (sort) {
      case 'price-asc':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      case 'newest':
      default:
        // simple simulation: newer products have prod-id with higher indices or specifically marked
        filtered.sort((a, b) => (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0));
        break;
    }
  }

  res.json(filtered);
});

// Get a single product and detail
app.get('/api/products/:id', (req, res) => {
  const database = readDB();
  const product = database.products.find(p => p.id === req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.json(product);
});

// Post a review
app.post('/api/products/:id/reviews', (req, res) => {
  const { userId, userName, rating, comment } = req.body;
  if (!userId || !userName || !rating || !comment) {
    return res.status(400).json({ error: 'Missing review parameters' });
  }

  const database = readDB();
  const productIndex = database.products.findIndex(p => p.id === req.params.id);
  if (productIndex === -1) {
    return res.status(404).json({ error: 'Product not found' });
  }

  const newReview: Review = {
    id: 'rev-' + Math.random().toString(36).substr(2, 9),
    userId,
    userName,
    rating: parseInt(rating),
    comment,
    date: new Date().toISOString().split('T')[0]
  };

  database.products[productIndex].reviews.push(newReview);

  // Recalculate average rating
  const totalRating = database.products[productIndex].reviews.reduce((acc, r) => acc + r.rating, 0);
  database.products[productIndex].rating = parseFloat((totalRating / database.products[productIndex].reviews.length).toFixed(1));

  writeDB(database);
  res.status(201).json(database.products[productIndex]);
});

// ================= SHOPPING & CHECKOUT =================

// Validate Coupon
app.post('/api/coupons/validate', (req, res) => {
  const { code, subtotal } = req.body;
  if (!code) return res.status(400).json({ error: 'Coupon code is required' });

  const database = readDB();
  const coupon = database.coupons.find(c => c.code.toUpperCase() === code.toUpperCase() && c.isActive);

  if (!coupon) {
    return res.status(400).json({ error: 'Invalid or expired coupon code' });
  }

  if (coupon.minOrder && subtotal < coupon.minOrder) {
    return res.status(400).json({ error: `Coupon requires a minimum order of Rs. ${coupon.minOrder}` });
  }

  let discount = 0;
  if (coupon.discountType === 'percentage') {
    discount = parseFloat(((subtotal * coupon.value) / 100).toFixed(2));
  } else {
    discount = Math.min(coupon.value, subtotal);
  }

  res.json({ code: coupon.code, discountType: coupon.discountType, value: coupon.value, discount });
});

// Create Order
app.post('/api/orders', (req, res) => {
  const { userId, userEmail, items, subtotal, discount, total, paymentMethod, paymentDetails, shippingAddress } = req.body;
  if (!items || items.length === 0 || !shippingAddress || !paymentMethod) {
    return res.status(400).json({ error: 'Incomplete order information' });
  }

  const database = readDB();

  // Validate stock levels before processing
  for (const item of items) {
    const prod = database.products.find(p => p.id === item.productId);
    if (!prod) return res.status(400).json({ error: `Product ${item.name} not found` });
    if (prod.stock < item.quantity) {
      return res.status(400).json({ error: `Insufficient stock for ${item.name}. Only ${prod.stock} left.` });
    }
  }

  // Deduct stocks
  for (const item of items) {
    const prodIndex = database.products.findIndex(p => p.id === item.productId);
    if (prodIndex > -1) {
      database.products[prodIndex].stock -= item.quantity;
    }
  }

  const newOrder: Order = {
    id: 'ord-' + (1000 + database.orders.length + 1),
    userId: userId || 'guest',
    userEmail: userEmail || 'guest@urbancloset.com',
    items,
    subtotal,
    discount,
    total,
    paymentMethod,
    paymentDetails,
    status: 'Pending',
    shippingAddress,
    date: new Date().toISOString()
  };

  database.orders.push(newOrder);
  writeDB(database);

  res.status(201).json({ order: newOrder, message: 'Order placed successfully' });
});

// Get user orders
app.get('/api/orders/user/:userId', (req, res) => {
  const database = readDB();
  const userOrders = database.orders.filter(o => o.userId === req.params.userId);
  res.json(userOrders);
});

// Track Order
app.get('/api/orders/:id/track', (req, res) => {
  const database = readDB();
  const order = database.orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });

  // Generate deterministic shipping updates based on date & status
  const updates = [
    { status: 'Order Placed', desc: 'Your order has been received.', date: order.date },
  ];

  if (order.status !== 'Pending') {
    const d = new Date(order.date);
    d.setHours(d.getHours() + 4);
    updates.push({ status: 'Processing', desc: 'Your order is being picked and packed.', date: d.toISOString() });
  }

  if (order.status === 'Shipped' || order.status === 'Delivered') {
    const d = new Date(order.date);
    d.setDate(d.getDate() + 1);
    updates.push({ status: 'Shipped', desc: `Shipped via BlueDart Courier. Tracking: ${order.trackingNumber || 'BD559812'}`, date: d.toISOString() });
  }

  if (order.status === 'Delivered') {
    const d = new Date(order.date);
    d.setDate(d.getDate() + 3);
    updates.push({ status: 'Delivered', desc: 'Parcel was handed over to the consignee.', date: d.toISOString() });
  }

  res.json({ order, updates });
});

// Request Return / Refund
app.post('/api/orders/:id/return', (req, res) => {
  const { reason } = req.body;
  if (!reason) return res.status(400).json({ error: 'Reason is required' });

  const database = readDB();
  const orderIndex = database.orders.findIndex(o => o.id === req.params.id);
  if (orderIndex === -1) return res.status(404).json({ error: 'Order not found' });

  database.orders[orderIndex].returnRequest = {
    status: 'Pending',
    reason,
    date: new Date().toISOString()
  };

  writeDB(database);
  res.json(database.orders[orderIndex]);
});


// ================= ADMIN MANAGEMENT ENDPOINTS =================

// Admin authentication middleware simulator
function verifyAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  // Simplification for capstone demo: allow simulated admin calls
  // In real app, check session token.
  next();
}

// Analytics and Dashboard statistics
app.get('/api/admin/dashboard', verifyAdmin, (req, res) => {
  const database = readDB();
  const orders = database.orders;
  const products = database.products;
  const users = database.users;

  // Revenue computations
  const totalRevenue = orders.reduce((sum, o) => o.status !== 'Pending' ? sum + o.total : sum, 0);
  const totalSalesCount = orders.length;
  const totalCustomers = users.filter(u => u.role === 'user').length;
  const totalProducts = products.length;

  // Revenue over time (simulation grouped by month/date of orders)
  const revenueByDate: Record<string, number> = {};
  orders.forEach(o => {
    const d = o.date.split('T')[0];
    revenueByDate[d] = (revenueByDate[d] || 0) + o.total;
  });

  const salesTrend = Object.keys(revenueByDate).map(date => ({
    date,
    revenue: parseFloat(revenueByDate[date].toFixed(2))
  })).sort((a,b) => a.date.localeCompare(b.date));

  // Category shares
  const categories: Record<string, number> = {};
  products.forEach(p => {
    categories[p.category] = (categories[p.category] || 0) + 1;
  });
  const categoryShare = Object.keys(categories).map(cat => ({
    name: cat,
    value: categories[cat]
  }));

  // Low stock inventory warning
  const lowStock = products.filter(p => p.stock <= 15).map(p => ({
    id: p.id,
    name: p.name,
    stock: p.stock,
    brand: p.brand
  }));

  res.json({
    totalRevenue: parseFloat(totalRevenue.toFixed(2)),
    totalSalesCount,
    totalCustomers,
    totalProducts,
    salesTrend,
    categoryShare,
    lowStock
  });
});

// Admin product list and adjustments
app.post('/api/admin/products', verifyAdmin, (req, res) => {
  const productData = req.body;
  if (!productData.name || !productData.price || !productData.category) {
    return res.status(400).json({ error: 'Name, price, and category are required' });
  }

  const database = readDB();
  const newProduct: Product = {
    id: 'prod-' + (database.products.length + 1),
    name: productData.name,
    description: productData.description || '',
    price: parseFloat(productData.price),
    originalPrice: parseFloat(productData.originalPrice || productData.price),
    brand: productData.brand || 'Urban Cart',
    category: productData.category,
    images: productData.images && productData.images.length > 0 ? productData.images : ['https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=600'],
    sizes: productData.sizes || ['S', 'M', 'L', 'XL'],
    colors: productData.colors || ['Black'],
    stock: parseInt(productData.stock || 0),
    rating: 5.0,
    reviews: [],
    isNewArrival: productData.isNewArrival || false,
    isBestSeller: productData.isBestSeller || false,
    tags: productData.tags || []
  };

  database.products.push(newProduct);
  writeDB(database);
  res.status(201).json(newProduct);
});

app.put('/api/admin/products/:id', verifyAdmin, (req, res) => {
  const database = readDB();
  const idx = database.products.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Product not found' });

  const updated = {
    ...database.products[idx],
    ...req.body,
    price: parseFloat(req.body.price),
    originalPrice: parseFloat(req.body.originalPrice || req.body.price),
    stock: parseInt(req.body.stock)
  };

  database.products[idx] = updated;
  writeDB(database);
  res.json(updated);
});

app.delete('/api/admin/products/:id', verifyAdmin, (req, res) => {
  const database = readDB();
  database.products = database.products.filter(p => p.id !== req.params.id);
  writeDB(database);
  res.json({ success: true, message: 'Product deleted successfully' });
});

// Admin order statuses updates
app.get('/api/admin/orders', verifyAdmin, (req, res) => {
  const database = readDB();
  res.json(database.orders);
});

app.put('/api/admin/orders/:id', verifyAdmin, (req, res) => {
  const { status, trackingNumber, returnRequestStatus } = req.body;
  const database = readDB();
  const idx = database.orders.findIndex(o => o.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Order not found' });

  if (status) {
    database.orders[idx].status = status;
  }
  if (trackingNumber) {
    database.orders[idx].trackingNumber = trackingNumber;
  }
  if (returnRequestStatus && database.orders[idx].returnRequest) {
    database.orders[idx].returnRequest!.status = returnRequestStatus;
  }

  writeDB(database);
  res.json(database.orders[idx]);
});

// Admin customer listings
app.get('/api/admin/customers', verifyAdmin, (req, res) => {
  const database = readDB();
  const cleanUsers = database.users.map(({ passwordHash, ...u }) => u);
  res.json(cleanUsers);
});

// Admin coupon listings
app.get('/api/admin/coupons', verifyAdmin, (req, res) => {
  const database = readDB();
  res.json(database.coupons);
});

app.post('/api/admin/coupons', verifyAdmin, (req, res) => {
  const { code, discountType, value, minOrder } = req.body;
  if (!code || !discountType || !value) {
    return res.status(400).json({ error: 'Coupon code, type, and value are required' });
  }

  const database = readDB();
  const exists = database.coupons.some(c => c.code.toUpperCase() === code.toUpperCase());
  if (exists) {
    return res.status(400).json({ error: 'Coupon code already exists' });
  }

  const newCoupon: Coupon = {
    code: code.toUpperCase(),
    discountType,
    value: parseFloat(value),
    minOrder: minOrder ? parseFloat(minOrder) : undefined,
    isActive: true
  };

  database.coupons.push(newCoupon);
  writeDB(database);
  res.status(201).json(newCoupon);
});

app.put('/api/admin/coupons/:code/toggle', verifyAdmin, (req, res) => {
  const database = readDB();
  const idx = database.coupons.findIndex(c => c.code.toUpperCase() === req.params.code.toUpperCase());
  if (idx === -1) return res.status(404).json({ error: 'Coupon not found' });

  database.coupons[idx].isActive = !database.coupons[idx].isActive;
  writeDB(database);
  res.json(database.coupons[idx]);
});


// ================= AI CUSTOMER STYLIST BOT =================

// Endpoint for Gemini Personal Stylist
app.post('/api/stylist', async (req, res) => {
  const { messages } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Messages history is required' });
  }

  try {
    const ai = getGeminiClient();
    const database = readDB();

    // Map database product data as context so the model can give REAL suggestions
    const productCatalogContext = database.products.map(p => ({
      id: p.id,
      name: p.name,
      brand: p.brand,
      category: p.category,
      price: p.price,
      colors: p.colors,
      sizes: p.sizes,
      stock: p.stock,
      description: p.description
    }));

    // Build standard system prompt that makes Gemini act as an elite clothing stylist for Urban Cart
    const systemPrompt = `You are the elite AI Personal Stylist & Customer Support representative for 'Urban Cart', an elegant modern boutique.
    Your tone must be warm, fashionable, sophisticated, and professional.

    Here is our REAL available product catalog in stock:
    ${JSON.stringify(productCatalogContext)}

    Rules:
    1. ALWAYS recommend products that are actually in the catalog above. Reference them by name.
    2. Give precise style, sizing (we support sizes like XS, S, M, L, XL, 3T, etc. depending on the item), or color recommendations based on customer questions.
    3. If they ask about policies:
       - Returns: Customers can submit a Return/Refund request directly on their Order History page. 30-day hassle-free returns are supported.
       - Sizing: We have a size guide available on every product page.
       - Shipping: Standard delivery takes 3-5 business days. Free shipping on orders over Rs. 999.
    4. Keep your responses structured and scannable. Use bullet points or numbered lists where appropriate.
    5. Always be polite and fashion-forward. Format with clean text and keep recommendations concise.`;

    // Map conversation messages into Gemini-compatible structures
    // The @google/genai chats or content structure accepts 'user' and 'model'
    // Let's use simple prompt construction with chat history for robust behavior
    const contents: any[] = [];
    
    // Add custom helper context & instructions to first turn
    contents.push({
      role: 'user',
      parts: [{ text: `${systemPrompt}\n\nHere is the conversation so far. Respond to the latest message as the Stylist.` }]
    });

    messages.forEach((m: any) => {
      contents.push({
        role: m.sender === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }]
      });
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: contents,
    });

    const reply = response.text || "I apologize, darling. I am feeling a bit out of breath today. How else can I elevate your style?";
    res.json({ text: reply });

  } catch (err: any) {
    console.error('Gemini personal stylist error:', err);
    // Graceful fallback if API key is missing or invalid
    let userMsg = "Our stylist is currently attending other premium clients. ";
    if (err.message && err.message.includes('GEMINI_API_KEY')) {
      userMsg += " (Note: The stylist requires GEMINI_API_KEY configured in Secrets to give smart recommendations.)";
    } else {
      userMsg += "Please check back in a moment!";
    }
    res.json({ 
      text: `${userMsg}\n\nFallback Stylist Tip: Our Classic Trench Coat in Khaki paired with Vintage Tan Leather Backpack creates an effortless, luxurious urban aesthetic. Both are in stock!` 
    });
  }
});


// ================= VITE OR STATIC STATIC SERVING =================

async function startServer() {
  // Sync products from Fake Store API on start
  await syncProductsFromFakeStore();

  if (process.env.NODE_ENV !== 'production') {
    // Development Mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production Mode
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Urban Cart Server listening on http://localhost:${PORT} in ${process.env.NODE_ENV || 'development'} mode.`);
  });
}

startServer();
