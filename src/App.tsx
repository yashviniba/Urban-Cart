import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { PromoBanner } from './components/PromoBanner';
import { ProductCard } from './components/ProductCard';
import { SizeGuideModal } from './components/SizeGuideModal';
import { CustomerSupport } from './components/CustomerSupport';
import { ProfileView } from './components/ProfileView';
import { AdminPanel } from './components/AdminPanel';
import { Product, CartItem, Address, Order, Review } from './types';
import { Star, ArrowRight, Sparkles, Filter, ChevronDown, Check, Trash2, Heart, HeartOff, HelpCircle, Truck, ShoppingBag, Eye, Tag, AlertCircle } from 'lucide-react';

const COLOR_OVERLAYS: Record<string, { bg: string; mixBlend: string; filter?: string; opacity?: string }> = {
  'olive green': { bg: '#4e5d3c', mixBlend: 'multiply', filter: 'sepia(0.2) saturate(1.2)', opacity: '0.45' },
  'oatmeal': { bg: '#ebd9c3', mixBlend: 'multiply', filter: 'sepia(0.1) brightness(1.05)', opacity: '0.35' },
  'crimson red': { bg: '#a31d1d', mixBlend: 'multiply', filter: 'saturate(1.5)', opacity: '0.45' },
  'navy blue': { bg: '#10223e', mixBlend: 'multiply', filter: 'contrast(1.1)', opacity: '0.5' },
  'royal blue': { bg: '#1d4ed8', mixBlend: 'color', filter: 'brightness(0.95)', opacity: '0.55' },
  'classic white': { bg: '#ffffff', mixBlend: 'overlay', filter: 'brightness(1.2) contrast(0.9)', opacity: '0.4' },
  'tan leather': { bg: '#b3743d', mixBlend: 'multiply', filter: 'sepia(0.3) saturate(1.1)', opacity: '0.45' },
  'chestnut brown': { bg: '#5c3116', mixBlend: 'multiply', filter: 'sepia(0.4)', opacity: '0.5' },
  'champagne gold': { bg: '#e0c885', mixBlend: 'color', filter: 'brightness(1.02) saturate(1.1)', opacity: '0.45' },
  'rose gold': { bg: '#c98a96', mixBlend: 'color', filter: 'saturate(1.2)', opacity: '0.5' },
  'midnight black': { bg: '#080808', mixBlend: 'multiply', filter: 'grayscale(0.9) brightness(0.65) contrast(1.1)', opacity: '0.65' },
  'slate grey': { bg: '#4e5a65', mixBlend: 'multiply', filter: 'grayscale(0.6) brightness(0.95)', opacity: '0.45' }
};

const getOverlayForColor = (colorName: string) => {
  const norm = colorName.toLowerCase().trim();
  if (COLOR_OVERLAYS[norm]) {
    return COLOR_OVERLAYS[norm];
  }
  if (norm.includes('black') || norm.includes('charcoal') || norm.includes('dark')) {
    return { bg: '#121212', mixBlend: 'multiply', filter: 'grayscale(0.8) brightness(0.7)', opacity: '0.6' };
  }
  if (norm.includes('white') || norm.includes('light') || norm.includes('cream')) {
    return { bg: '#ffffff', mixBlend: 'overlay', filter: 'brightness(1.1) contrast(0.95)', opacity: '0.4' };
  }
  if (norm.includes('red') || norm.includes('maroon') || norm.includes('burgundy')) {
    return { bg: '#b22222', mixBlend: 'multiply', filter: 'saturate(1.3)', opacity: '0.45' };
  }
  if (norm.includes('blue') || norm.includes('denim') || norm.includes('indigo')) {
    return { bg: '#1e40af', mixBlend: 'color', opacity: '0.5' };
  }
  if (norm.includes('green') || norm.includes('emerald') || norm.includes('mint')) {
    return { bg: '#15803d', mixBlend: 'multiply', opacity: '0.45' };
  }
  if (norm.includes('yellow') || norm.includes('mustard') || norm.includes('lemon')) {
    return { bg: '#eab308', mixBlend: 'multiply', opacity: '0.4' };
  }
  if (norm.includes('pink') || norm.includes('rose') || norm.includes('coral')) {
    return { bg: '#db2777', mixBlend: 'color', opacity: '0.5' };
  }
  if (norm.includes('brown') || norm.includes('tan') || norm.includes('beige')) {
    return { bg: '#78350f', mixBlend: 'multiply', opacity: '0.45' };
  }
  if (norm.includes('purple') || norm.includes('violet') || norm.includes('lavender')) {
    return { bg: '#7e22ce', mixBlend: 'color', opacity: '0.45' };
  }
  if (norm.includes('grey') || norm.includes('gray') || norm.includes('silver')) {
    return { bg: '#6b7280', mixBlend: 'multiply', filter: 'grayscale(0.5)', opacity: '0.45' };
  }
  if (norm.includes('gold')) {
    return { bg: '#ca8a04', mixBlend: 'color', opacity: '0.45' };
  }
  return null;
};

function AppContent() {
  const { 
    currentUser, setCurrentUser, cart, addToCart, removeFromCart, updateCartQuantity, clearCart,
    wishlist, toggleWishlist, recentlyViewed, addToRecentlyViewed, addToast, categories
  } = useApp();

  // Navigation Routing States
  const [currentView, setViewName] = useState<string>('home');
  const [viewParams, setViewParams] = useState<any>({});

  const setView = (view: string, params: any = {}) => {
    setViewName(view);
    setViewParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // State
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  
  // Search query
  const [searchQuery, setSearchQuery] = useState('');

  // Sizing drawer state
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  // Authentication forms states
  const [isRegister, setIsRegister] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: '', password: '', name: '' });
  const [forgotEmail, setForgotEmail] = useState('');

  // Shop filter state
  const [shopFilters, setShopFilters] = useState({
    category: 'All', size: 'All', color: 'All', brand: 'All', sort: 'newest', minPrice: '', maxPrice: ''
  });

  // Product Detail dynamic state
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [detailSize, setDetailSize] = useState('');
  const [detailColor, setDetailColor] = useState('');
  const [detailQty, setDetailQty] = useState(1);
  const [detailImageIdx, setDetailImageIdx] = useState(0);
  
  // Write Review State
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });

  // Checkout State
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [paymentMethod, setPaymentMethod] = useState('Credit Card');
  const [paymentFields, setPaymentFields] = useState({
    cardNumber: '', cardExpiry: '', cardCvc: '', cardName: '',
    upiId: '', walletName: 'GPay'
  });
  const [orderComplete, setOrderComplete] = useState<Order | null>(null);

  // Load products on mount or filter changes
  useEffect(() => {
    fetchProducts();
  }, [shopFilters, currentView, searchQuery]);

  const fetchProducts = async () => {
    setLoadingProducts(true);
    try {
      let url = '/api/products?';
      
      // Map view category shortcut
      const activeCategory = viewParams.category || shopFilters.category;
      if (activeCategory && activeCategory !== 'All') {
        url += `category=${activeCategory}&`;
      }
      
      if (searchQuery) {
        url += `search=${encodeURIComponent(searchQuery)}&`;
      }
      
      if (shopFilters.brand && shopFilters.brand !== 'All') {
        url += `brand=${shopFilters.brand}&`;
      }
      if (shopFilters.size && shopFilters.size !== 'All') {
        url += `size=${shopFilters.size}&`;
      }
      if (shopFilters.color && shopFilters.color !== 'All') {
        url += `color=${shopFilters.color}&`;
      }
      if (shopFilters.minPrice) {
        url += `minPrice=${shopFilters.minPrice}&`;
      }
      if (shopFilters.maxPrice) {
        url += `maxPrice=${shopFilters.maxPrice}&`;
      }
      if (shopFilters.sort) {
        url += `sort=${shopFilters.sort}&`;
      }

      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
        if (currentView === 'shop') {
          setFilteredProducts(data);
        }
      }
    } catch (err) {
      addToast('Error loading products from inventory database.', 'error');
    } finally {
      setLoadingProducts(false);
    }
  };

  // Handle Login / Register Submit
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // registration input validations
    if (isRegister) {
      if (!loginForm.name.trim() || !loginForm.email.trim() || !loginForm.password.trim()) {
        addToast('Please complete all register fields.', 'error');
        return;
      }
      if (loginForm.password.length < 6) {
        addToast('Password must be at least 6 characters.', 'error');
        return;
      }

      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: loginForm.name, email: loginForm.email, password: loginForm.password })
        });

        if (res.ok) {
          const data = await res.json();
          setCurrentUser(data.user);
          addToast('Account created! Welcome to Urban Cart.', 'success');
          setView('home');
        } else {
          const data = await res.json();
          addToast(data.error || 'Registration failed.', 'error');
        }
      } catch (err) {
        addToast('Could not reach servers.', 'error');
      }
    } else {
      // login submit
      if (!loginForm.email || !loginForm.password) {
        addToast('Please enter your email and password.', 'error');
        return;
      }

      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: loginForm.email, password: loginForm.password })
        });

        if (res.ok) {
          const data = await res.json();
          setCurrentUser(data.user);
          addToast(`Welcome back, ${data.user.name}!`, 'success');
          
          if (data.user.role === 'admin') {
            setView('admin');
          } else {
            setView('home');
          }
        } else {
          const data = await res.json();
          addToast(data.error || 'Incorrect email or password.', 'error');
        }
      } catch (err) {
        addToast('Server connection failed.', 'error');
      }
    }
  };

  // Forgot Password simulated recovery
  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail || !forgotEmail.includes('@')) {
      addToast('Please enter a valid email.', 'error');
      return;
    }
    addToast(`A password recovery token has been securely dispatched to ${forgotEmail}.`, 'success');
    setShowForgot(false);
    setForgotEmail('');
  };

  // Handle Viewing Product Detail
  const selectProductDetail = async (prod: Product) => {
    try {
      const res = await fetch(`/api/products/${prod.id}`);
      if (res.ok) {
        const fullProd = await res.json();
        setSelectedProduct(fullProd);
        setDetailSize(fullProd.sizes[0] || '');
        setDetailColor(fullProd.colors[0] || '');
        setDetailQty(1);
        setDetailImageIdx(0);
        addToRecentlyViewed(fullProd);
        setView('product-detail');
      }
    } catch (e) {
      addToast('Error loading product details.', 'error');
    }
  };

  // Write Review
  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      addToast('Please login to submit product reviews.', 'info');
      return;
    }
    if (!newReview.comment.trim()) {
      addToast('Please write a review comment.', 'error');
      return;
    }

    try {
      const res = await fetch(`/api/products/${selectedProduct?.id}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          userName: currentUser.name,
          rating: newReview.rating,
          comment: newReview.comment
        })
      });

      if (res.ok) {
        const updatedProd = await res.json();
        setSelectedProduct(updatedProd);
        setNewReview({ rating: 5, comment: '' });
        addToast('Thank you! Your product review has been cataloged.', 'success');
      }
    } catch (err) {
      addToast('Could not post review.', 'error');
    }
  };

  // Apply Coupon code
  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponCode, subtotal })
      });

      if (res.ok) {
        const data = await res.json();
        setAppliedCoupon(data);
        addToast(`Coupon "${data.code}" applied! Discount: Rs. ${data.discount.toFixed(2)}`, 'success');
        setCouponCode('');
      } else {
        const data = await res.json();
        addToast(data.error || 'Invalid coupon.', 'error');
        setAppliedCoupon(null);
      }
    } catch (err) {
      addToast('Coupon validation failed.', 'error');
    }
  };

  // Initiate checkout
  const startCheckout = () => {
    if (cart.length === 0) {
      addToast('Your cart is empty.', 'info');
      return;
    }
    if (!currentUser) {
      addToast('Please login to continue checkout.', 'info');
      setView('login');
      return;
    }

    // Set default address if exists
    const defAddr = currentUser.addresses?.find(a => a.isDefault) || currentUser.addresses?.[0] || null;
    setSelectedAddress(defAddr);
    setOrderComplete(null);
    setView('checkout');
  };

  // Place final Order
  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAddress) {
      addToast('Please configure a shipping address.', 'error');
      return;
    }

    // payment validation
    if (paymentMethod === 'Credit Card') {
      if (!paymentFields.cardNumber || !paymentFields.cardExpiry || !paymentFields.cardCvc || !paymentFields.cardName) {
        addToast('Please complete all Credit Card fields.', 'error');
        return;
      }
    } else if (paymentMethod === 'UPI') {
      if (!paymentFields.upiId || !paymentFields.upiId.includes('@')) {
        addToast('Please enter a valid UPI ID.', 'error');
        return;
      }
    }

    const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const discount = appliedCoupon ? appliedCoupon.discount : 0;
    const total = subtotal - discount;

    const orderPayload = {
      userId: currentUser.id,
      userEmail: currentUser.email,
      items: cart.map(item => ({
        productId: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        size: item.size,
        color: item.color,
        image: item.image
      })),
      subtotal,
      discount,
      total,
      paymentMethod,
      paymentDetails: paymentMethod === 'Credit Card' ? {
        cardType: 'Visa',
        lastFour: paymentFields.cardNumber.slice(-4)
      } : paymentMethod === 'UPI' ? {
        upiId: paymentFields.upiId
      } : paymentMethod === 'Wallets' ? {
        walletName: paymentFields.walletName
      } : undefined,
      shippingAddress: selectedAddress
    };

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      });

      if (res.ok) {
        const data = await res.json();
        setOrderComplete(data.order);
        clearCart();
        setAppliedCoupon(null);
        addToast('Order placed successfully! Confirm email received.', 'success');
      } else {
        const data = await res.json();
        addToast(data.error || 'Failed to place order.', 'error');
      }
    } catch (err) {
      addToast('Order failed. Please check connection.', 'error');
    }
  };

  return (
    <div className="bg-neutral-50/50 min-h-screen flex flex-col font-sans">
      
      {/* Global Navbar */}
      <Navbar 
        currentView={currentView} 
        setView={setView} 
        onSearch={(q) => { setSearchQuery(q); setShopFilters(f => ({ ...f, category: 'All' })); }} 
      />

      {/* Primary Layout Views */}
      <main className="flex-grow">
        
        {/* VIEW 1: HOMEPAGE */}
        {currentView === 'home' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-16">
            
            {/* Dynamic Marketing & Flash Sales */}
            <PromoBanner />

            {/* NEW ARRIVALS CAROUSEL */}
            <section className="space-y-6">
              <div className="flex items-end justify-between border-b border-neutral-100 pb-3">
                <div>
                  <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest font-semibold block">Curated Just For You</span>
                  <h2 className="text-xl font-bold text-neutral-900 tracking-tight uppercase mt-0.5">The New Arrivals</h2>
                </div>
                <button 
                  onClick={() => setView('shop', { category: 'All' })}
                  className="text-xs font-semibold uppercase tracking-wider text-neutral-900 hover:underline underline-offset-4 cursor-pointer"
                >
                  View All Collection →
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {products.filter(p => p.isNewArrival).slice(0, 4).map(p => (
                  <ProductCard key={p.id} product={p} onClick={() => selectProductDetail(p)} />
                ))}
              </div>
            </section>

            {/* GENDER / CATEGORIES BENTO GRID */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div 
                onClick={() => setView('shop', { category: 'Women' })}
                className="group relative h-96 rounded-lg overflow-hidden cursor-pointer bg-neutral-200 border border-neutral-100/50"
              >
                <img 
                  src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=600" 
                  alt="Women's Collection" 
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500" 
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors flex flex-col justify-end p-6">
                  <h3 className="text-white font-bold text-xl uppercase tracking-wide">Women's Collection</h3>
                  <p className="text-neutral-200 text-xs font-light mt-1 flex items-center gap-1">Shop Summer Dresses & Turtlenecks <ArrowRight className="h-3 w-3" /></p>
                </div>
              </div>

              <div 
                onClick={() => setView('shop', { category: 'Men' })}
                className="group relative h-96 rounded-lg overflow-hidden cursor-pointer bg-neutral-200 border border-neutral-100/50"
              >
                <img 
                  src="https://images.unsplash.com/photo-1488161628813-04466f872be2?q=80&w=600" 
                  alt="Men's Collection" 
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500" 
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors flex flex-col justify-end p-6">
                  <h3 className="text-white font-bold text-xl uppercase tracking-wide">Men's Apparel</h3>
                  <p className="text-neutral-200 text-xs font-light mt-1 flex items-center gap-1">Explore Trench Coats & Boots <ArrowRight className="h-3 w-3" /></p>
                </div>
              </div>

              <div 
                onClick={() => setView('shop', { category: 'Accessories' })}
                className="group relative h-96 rounded-lg overflow-hidden cursor-pointer bg-neutral-200 border border-neutral-100/50"
              >
                <img 
                  src="https://images.unsplash.com/photo-1509319117193-57bab727e09d?q=80&w=600" 
                  alt="Kids Collection" 
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500" 
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors flex flex-col justify-end p-6">
                  <h3 className="text-white font-bold text-xl uppercase tracking-wide">Accessories & Essentials</h3>
                  <p className="text-neutral-200 text-xs font-light mt-1 flex items-center gap-1">Browse leather backpacks & watches <ArrowRight className="h-3 w-3" /></p>
                </div>
              </div>
            </section>

            {/* BEST SELLERS */}
            <section className="space-y-6">
              <div className="flex items-end justify-between border-b border-neutral-100 pb-3">
                <div>
                  <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest font-semibold block">In-Demand Wardrobe Staples</span>
                  <h2 className="text-xl font-bold text-neutral-900 tracking-tight uppercase mt-0.5">Most Wanted Best Sellers</h2>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {products.filter(p => p.isBestSeller).slice(0, 4).map(p => (
                  <ProductCard key={p.id} product={p} onClick={() => selectProductDetail(p)} />
                ))}
              </div>
            </section>

            {/* RECENTLY VIEWED PRODUCTS */}
            {recentlyViewed.length > 0 && (
              <section className="space-y-6 pt-6 border-t border-neutral-100">
                <div className="flex items-end justify-between border-b border-neutral-100 pb-3">
                  <div>
                    <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest font-semibold block">Pick Up Where You Left Off</span>
                    <h2 className="text-sm font-bold text-neutral-900 tracking-tight uppercase mt-0.5">Recently Viewed Apparel</h2>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                  {recentlyViewed.map(p => (
                    <ProductCard key={p.id} product={p} onClick={() => selectProductDetail(p)} />
                  ))}
                </div>
              </section>
            )}

          </div>
        )}

        {/* VIEW 2: SHOP ALL */}
        {currentView === 'shop' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex flex-col gap-8">
              
              {/* Products output grid */}
              <section className="w-full space-y-6">
                
                {/* Top Sorting bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-neutral-100 pb-3 gap-3">
                  <div className="text-xs text-neutral-500 font-light">
                    Showing <span className="font-semibold text-neutral-800">{products.length}</span> premium garments available
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono uppercase text-neutral-400">Sort By:</span>
                    <select
                      value={shopFilters.sort}
                      onChange={(e) => setShopFilters({ ...shopFilters, sort: e.target.value })}
                      className="bg-white border border-neutral-300 text-xs p-1.5 rounded focus:outline-none focus:ring-1 focus:ring-neutral-900"
                    >
                      <option value="newest">New Arrivals</option>
                      <option value="price-asc">Price: Low to High</option>
                      <option value="price-desc">Price: High to Low</option>
                      <option value="rating">Top Rated</option>
                    </select>
                  </div>
                </div>

                {/* Loading state / Grid list */}
                {loadingProducts ? (
                  <div className="py-16 text-center text-xs text-neutral-400 font-light">Loading premium garments...</div>
                ) : products.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {products.map(p => (
                      <ProductCard key={p.id} product={p} onClick={() => selectProductDetail(p)} />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-16 border-2 border-dashed border-neutral-200 rounded-lg">
                    <p className="text-xs text-neutral-400 font-light">No garments match your active filters. Try clearing them!</p>
                  </div>
                )}

              </section>

            </div>
          </div>
        )}

        {/* VIEW 3: PRODUCT DETAIL VIEW */}
        {currentView === 'product-detail' && selectedProduct && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
              
              {/* Product Gallery (Multiple product images) */}
              <div className="space-y-4">
                <div className="bg-neutral-100 aspect-[3/4] rounded-lg overflow-hidden border border-neutral-100 relative">
                  <img
                    src={selectedProduct.images[detailImageIdx] || selectedProduct.images[0]}
                    alt={selectedProduct.name}
                    className="w-full h-full object-cover object-center transition-all duration-300"
                    style={{
                      filter: detailColor ? getOverlayForColor(detailColor)?.filter : undefined
                    }}
                    referrerPolicy="no-referrer"
                  />
                  {/* Dynamic Color overlay depending on selected color */}
                  {detailColor && (() => {
                    const overlay = getOverlayForColor(detailColor);
                    if (!overlay) return null;
                    return (
                      <div 
                        className="absolute inset-0 pointer-events-none transition-all duration-300"
                        style={{
                          backgroundColor: overlay.bg,
                          mixBlendMode: overlay.mixBlend as any,
                          opacity: overlay.opacity || '0.4'
                        }}
                      />
                    );
                  })()}
                </div>
                {/* Thumbnails row */}
                {selectedProduct.images.length > 1 && (
                  <div className="flex gap-2">
                    {selectedProduct.images.map((img, i) => (
                      <button
                        key={i}
                        onClick={() => setDetailImageIdx(i)}
                        className={`h-16 w-12 rounded overflow-hidden border-2 cursor-pointer ${detailImageIdx === i ? 'border-neutral-900' : 'border-transparent opacity-60 hover:opacity-100'}`}
                      >
                        <img src={img} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Product Details & Configuration */}
              <div className="space-y-6">
                
                {/* Header info */}
                <div className="space-y-2 border-b border-neutral-150 pb-4">
                  <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest font-semibold">{selectedProduct.brand}</span>
                  <h1 className="text-2xl font-bold text-neutral-900 uppercase leading-tight">{selectedProduct.name}</h1>
                  
                  <div className="flex items-center gap-3 pt-1">
                    <div className="flex items-center gap-1 bg-neutral-900 text-white text-[10px] font-bold px-2 py-0.5 rounded">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400 shrink-0" />
                      <span>{selectedProduct.rating}</span>
                    </div>
                    <span className="text-xs text-neutral-500 font-light">Based on {selectedProduct.reviews.length} customer reviews</span>
                  </div>
                </div>

                {/* Price Display */}
                <div className="flex items-baseline gap-2.5">
                  <span className="text-2xl font-bold text-neutral-900 font-mono">Rs. {selectedProduct.price.toFixed(2)}</span>
                  {selectedProduct.originalPrice > selectedProduct.price && (
                    <span className="text-sm text-neutral-400 line-through font-mono">Rs. {selectedProduct.originalPrice.toFixed(2)}</span>
                  )}
                </div>

                {/* Description */}
                <p className="text-xs text-neutral-600 leading-relaxed font-light">{selectedProduct.description}</p>

                {/* Variants Configuration */}
                <div className="space-y-4 pt-4 border-t border-neutral-100">
                  
                  {/* Colors selector */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono uppercase text-neutral-500 tracking-wider font-semibold block">Select Colorway</span>
                    <div className="flex gap-2">
                      {selectedProduct.colors.map(col => (
                        <button
                          key={col}
                          onClick={() => setDetailColor(col)}
                          className={`text-xs px-3.5 py-1.5 border rounded-sm cursor-pointer transition-colors ${detailColor === col ? 'bg-neutral-950 border-neutral-950 text-white font-bold' : 'bg-white border-neutral-250 text-neutral-600 hover:border-neutral-900'}`}
                        >
                          {col}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Sizes selector + Size Guide trigger */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-mono uppercase text-neutral-500 tracking-wider font-semibold">Select Size</span>
                      <button 
                        onClick={() => setSizeGuideOpen(true)}
                        className="text-[10px] text-neutral-400 hover:text-neutral-950 underline font-mono flex items-center gap-1 cursor-pointer"
                      >
                        <HelpCircle className="h-3.5 w-3.5 shrink-0" /> Size Guide
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {selectedProduct.sizes.map(sz => (
                        <button
                          key={sz}
                          onClick={() => setDetailSize(sz)}
                          className={`text-xs px-3.5 py-1.5 border rounded-sm cursor-pointer transition-all ${detailSize === sz ? 'bg-neutral-950 border-neutral-950 text-white font-bold scale-102' : 'bg-white border-neutral-250 text-neutral-600 hover:border-neutral-900'}`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Quantity selector & Stock indicators */}
                  <div className="space-y-2 pt-2">
                    <span className="text-[10px] font-mono uppercase text-neutral-500 tracking-wider font-semibold block">Quantity</span>
                    <div className="flex items-center gap-4">
                      <div className="flex border border-neutral-300 rounded overflow-hidden bg-white">
                        <button 
                          onClick={() => setDetailQty(q => Math.max(1, q - 1))}
                          className="px-3.5 py-2 hover:bg-neutral-100 text-sm font-semibold cursor-pointer"
                        >
                          −
                        </button>
                        <span className="px-5 py-2 text-xs font-mono font-bold flex items-center justify-center min-w-[40px] text-neutral-800">
                          {detailQty}
                        </span>
                        <button 
                          onClick={() => setDetailQty(q => q + 1)}
                          className="px-3.5 py-2 hover:bg-neutral-100 text-sm font-semibold cursor-pointer"
                        >
                          +
                        </button>
                      </div>

                      <div className="text-xs">
                        {selectedProduct.stock <= 0 ? (
                          <span className="text-rose-600 font-semibold font-mono">Out of Stock</span>
                        ) : selectedProduct.stock <= 10 ? (
                          <span className="text-amber-600 font-semibold font-mono">Low Stock (Only {selectedProduct.stock} left)</span>
                        ) : (
                          <span className="text-neutral-400 font-light font-mono">In Stock ({selectedProduct.stock} available)</span>
                        )}
                      </div>
                    </div>
                  </div>

                </div>

                {/* Add To Cart Button / Wishlist toggle */}
                <div className="flex gap-3 pt-4">
                  <button
                    disabled={selectedProduct.stock <= 0}
                    onClick={() => addToCart(selectedProduct, detailSize, detailColor, detailQty)}
                    className="flex-1 bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold uppercase tracking-wider py-3.5 rounded-sm cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Add To Cart
                  </button>

                  <button
                    onClick={() => toggleWishlist(selectedProduct.id)}
                    className={`p-3.5 border rounded-sm transition-colors cursor-pointer ${wishlist.includes(selectedProduct.id) ? 'bg-rose-50 border-rose-100 text-rose-600' : 'bg-white border-neutral-300 text-neutral-500 hover:text-neutral-950'}`}
                    title="Toggle Wishlist"
                  >
                    <Heart className={`h-5 w-5 ${wishlist.includes(selectedProduct.id) ? 'fill-rose-600' : ''}`} />
                  </button>
                </div>

              </div>

            </div>

            {/* PRODUCT REVIEWS BOARD */}
            <section className="pt-12 border-t border-neutral-100 grid grid-cols-1 md:grid-cols-3 gap-8">
              
              {/* Write review form */}
              <div className="md:col-span-1 space-y-4">
                <h3 className="text-sm font-bold text-neutral-950 uppercase tracking-wide">Customer Reviews</h3>
                
                {currentUser ? (
                  <form onSubmit={handleSubmitReview} className="bg-neutral-50 border border-neutral-200/80 p-5 rounded-md space-y-4">
                    <h4 className="text-xs font-bold text-neutral-800 uppercase">Write a Review</h4>
                    
                    <div>
                      <label className="block text-[10px] font-mono uppercase text-neutral-500 mb-1">Your rating *</label>
                      <select
                        value={newReview.rating}
                        onChange={(e) => setNewReview({ ...newReview, rating: parseInt(e.target.value) })}
                        className="bg-white border border-neutral-300 text-xs p-2 rounded focus:outline-none focus:ring-1 focus:ring-neutral-900"
                      >
                        <option value="5">5 Stars (Excellent)</option>
                        <option value="4">4 Stars (Good)</option>
                        <option value="3">3 Stars (Average)</option>
                        <option value="2">2 Stars (Fair)</option>
                        <option value="1">1 Star (Poor)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono uppercase text-neutral-500 mb-1">Comment *</label>
                      <textarea
                        rows={3} required placeholder="Share your experience with fit, comfort, or material quality..."
                        value={newReview.comment}
                        onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                        className="w-full bg-white border border-neutral-300 text-neutral-800 text-xs p-2 rounded focus:outline-none focus:ring-1 focus:ring-neutral-900"
                      ></textarea>
                    </div>

                    <button
                      type="submit"
                      className="bg-neutral-950 hover:bg-neutral-850 text-white text-[10px] font-semibold uppercase tracking-wider px-4 py-2 rounded-sm cursor-pointer"
                    >
                      Post Review
                    </button>
                  </form>
                ) : (
                  <div className="bg-neutral-50 p-4 border border-dashed rounded text-center">
                    <p className="text-xs text-neutral-500 font-light">Please log in to leave a review of this garment.</p>
                  </div>
                )}
              </div>

              {/* Reviews listing */}
              <div className="md:col-span-2 space-y-4">
                <h3 className="text-xs font-mono uppercase text-neutral-400 tracking-wider font-bold">Feedback history ({selectedProduct.reviews.length})</h3>
                {selectedProduct.reviews.length > 0 ? (
                  <div className="space-y-4">
                    {selectedProduct.reviews.map(r => (
                      <div key={r.id} className="p-4 border border-neutral-100 rounded-lg space-y-2">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold text-neutral-900">{r.userName}</h4>
                          <span className="text-[10px] font-mono text-neutral-400">{r.date}</span>
                        </div>
                        <div className="flex gap-1">
                          {Array.from({ length: r.rating }).map((_, i) => (
                            <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          ))}
                        </div>
                        <p className="text-xs text-neutral-600 leading-relaxed font-light">"{r.comment}"</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-neutral-400 font-light py-8">Be the first to review this garment!</p>
                )}
              </div>

            </section>

          </div>
        )}

        {/* VIEW 4: SHOPPING CART */}
        {currentView === 'cart' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
            <h1 className="text-xl font-bold text-neutral-950 uppercase tracking-wide border-b border-neutral-100 pb-3">Your Shopping Bag</h1>
            
            {cart.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Cart Items listing */}
                <div className="lg:col-span-2 space-y-4">
                  {cart.map(item => (
                    <div key={item.id} className="border border-neutral-200 rounded-lg p-4 bg-white flex gap-4 items-center justify-between">
                      <div className="flex gap-4 items-center">
                        <img src={item.image} alt={item.name} className="h-16 w-12 object-cover rounded border" referrerPolicy="no-referrer" />
                        <div>
                          <h3 className="text-sm font-bold text-neutral-900">{item.name}</h3>
                          <p className="text-[10px] text-neutral-400 font-mono uppercase mt-0.5">Size: {item.size} | Color: {item.color}</p>
                          <span className="text-xs font-mono font-bold text-neutral-900 block mt-1">Rs. {item.price.toFixed(2)}</span>
                        </div>
                      </div>

                      {/* Quantity edit controls */}
                      <div className="flex items-center gap-4">
                        <div className="flex border border-neutral-200 rounded overflow-hidden">
                          <button 
                            onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                            className="px-2.5 py-1 hover:bg-neutral-100 text-xs font-semibold cursor-pointer"
                          >
                            −
                          </button>
                          <span className="px-3.5 py-1 text-xs font-mono font-bold">{item.quantity}</span>
                          <button 
                            onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                            className="px-2.5 py-1 hover:bg-neutral-100 text-xs font-semibold cursor-pointer"
                          >
                            +
                          </button>
                        </div>

                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-neutral-400 hover:text-rose-600 transition-colors p-1.5 cursor-pointer"
                          title="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Bill Summary Column */}
                <div className="bg-white border border-neutral-100 p-6 rounded-lg h-fit space-y-6 shadow-xs">
                  <h3 className="text-xs font-bold text-neutral-900 uppercase tracking-wide border-b border-neutral-100 pb-3">Bill Summary</h3>
                  
                  {/* Calculations */}
                  {(() => {
                    const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
                    const shipping = subtotal > 150 ? 0 : 15.00;
                    const discount = appliedCoupon ? appliedCoupon.discount : 0;
                    const total = subtotal + shipping - discount;

                    return (
                      <div className="space-y-4">
                        <div className="space-y-2 text-xs font-light text-neutral-600 border-b border-neutral-100 pb-4">
                          <div className="flex justify-between">
                            <span>Subtotal</span>
                            <span className="font-mono font-bold text-neutral-950">Rs. {subtotal.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Shipping</span>
                            <span className="font-mono font-bold text-neutral-950">{shipping === 0 ? 'FREE' : `Rs. ${shipping.toFixed(2)}`}</span>
                          </div>
                          {appliedCoupon && (
                            <div className="flex justify-between text-emerald-700 font-medium">
                              <span>Coupon applied ({appliedCoupon.code})</span>
                              <span className="font-mono font-bold">-Rs. {discount.toFixed(2)}</span>
                            </div>
                          )}
                        </div>

                        <div className="flex justify-between text-sm font-bold text-neutral-950">
                          <span>Grand Total</span>
                          <span className="font-mono">Rs. {total.toFixed(2)}</span>
                        </div>

                        {/* Coupon submission Form */}
                        <form onSubmit={handleApplyCoupon} className="flex gap-2 pt-2">
                          <input
                            type="text" placeholder="Promo code" value={couponCode}
                            onChange={(e) => setCouponCode(e.target.value)}
                            className="flex-1 bg-neutral-50 border border-neutral-250 text-xs px-2.5 py-2 rounded focus:outline-none"
                          />
                          <button
                            type="submit"
                            className="bg-neutral-950 hover:bg-neutral-850 text-white text-[10px] font-bold uppercase px-3 rounded cursor-pointer"
                          >
                            Apply
                          </button>
                        </form>

                        {/* Action buttons */}
                        <button
                          onClick={startCheckout}
                          className="w-full bg-neutral-950 hover:bg-neutral-850 text-white text-xs font-semibold uppercase tracking-wider py-3.5 rounded-sm cursor-pointer transition-colors text-center block"
                        >
                          Proceed to Checkout
                        </button>
                      </div>
                    );
                  })()}
                </div>

              </div>
            ) : (
              <div className="text-center py-16 bg-white border border-neutral-100 rounded-lg shadow-xs max-w-md mx-auto">
                <ShoppingBag className="h-10 w-10 text-neutral-300 mx-auto" />
                <h2 className="text-sm font-bold text-neutral-900 uppercase mt-4">Your bag is empty</h2>
                <p className="text-xs text-neutral-400 font-light mt-1.5">Go filter and select premium fits from our shop page!</p>
                <button
                  onClick={() => setView('shop')}
                  className="bg-neutral-950 text-white text-[10px] font-semibold uppercase tracking-wider px-5 py-2.5 mt-5 rounded-sm cursor-pointer hover:bg-neutral-850"
                >
                  Continue Shopping
                </button>
              </div>
            )}
          </div>
        )}

        {/* VIEW 5: SECURE CHECKOUT */}
        {currentView === 'checkout' && currentUser && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
            
            {orderComplete ? (
              // Order confirmation card
              <div className="max-w-md mx-auto text-center bg-white border border-neutral-200 p-8 rounded-lg shadow-lg space-y-6">
                <div className="h-12 w-12 rounded-full bg-emerald-50 text-emerald-800 flex items-center justify-center mx-auto">
                  <Check className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-neutral-900 uppercase tracking-wide">Order Placed Successfully!</h2>
                  <p className="text-xs text-neutral-500 font-light mt-1">Order receipt dispatched to your registered email address.</p>
                </div>

                <div className="bg-neutral-50 p-4 rounded border border-neutral-150 space-y-2 text-xs text-left">
                  <p className="flex justify-between"><span>Order ID:</span> <span className="font-mono font-bold">#{orderComplete.id}</span></p>
                  <p className="flex justify-between"><span>Total amount charged:</span> <span className="font-mono font-bold">Rs. {orderComplete.total.toFixed(2)}</span></p>
                  <p className="flex justify-between"><span>Payment method:</span> <span className="font-bold text-neutral-700">{orderComplete.paymentMethod}</span></p>
                  <p className="flex justify-between"><span>Shipment courier:</span> <span className="font-bold text-neutral-700">BlueDart Logistics</span></p>
                </div>

                <div className="flex gap-2.5">
                  <button
                    onClick={() => setView('orders')}
                    className="flex-1 bg-neutral-950 text-white text-[10px] font-bold uppercase tracking-wider py-3 rounded hover:bg-neutral-850 cursor-pointer text-center block"
                  >
                    Track Shipment Status
                  </button>
                  <button
                    onClick={() => setView('home')}
                    className="flex-1 border border-neutral-300 text-neutral-700 text-[10px] font-bold uppercase tracking-wider py-3 rounded hover:bg-neutral-100 cursor-pointer"
                  >
                    Back to Home
                  </button>
                </div>
              </div>
            ) : (
              // Standard Checkout Stage
              <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Inputs Columns */}
                <div className="lg:col-span-2 space-y-6 bg-white border border-neutral-100 p-6 md:p-8 rounded-lg shadow-xs">
                  <h2 className="text-base font-bold text-neutral-950 uppercase tracking-wide border-b border-neutral-100 pb-3">Billing & Dispatch Details</h2>
                  
                  {/* Address Selection */}
                  <div className="space-y-3">
                    <span className="text-[10px] font-mono uppercase text-neutral-500 tracking-wider font-semibold block">Select Shipping Address</span>
                    {currentUser.addresses && currentUser.addresses.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        {currentUser.addresses.map(a => (
                          <div 
                            key={a.id}
                            onClick={() => setSelectedAddress(a)}
                            className={`p-4 border rounded-md cursor-pointer transition-all ${selectedAddress?.id === a.id ? 'border-neutral-900 bg-neutral-50' : 'border-neutral-200 hover:border-neutral-400 bg-white'}`}
                          >
                            <h4 className="text-xs font-bold text-neutral-900">{a.name}</h4>
                            <p className="text-xs text-neutral-500 mt-1.5 leading-tight font-light">{a.street}, {a.city}, {a.state} {a.zip}</p>
                            <span className="text-[10px] text-neutral-400 font-mono mt-2 block">Phone: {a.phone}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-4 border border-dashed border-neutral-200 rounded text-center">
                        <p className="text-xs text-neutral-400">Please first add a delivery address in your profile portal.</p>
                        <button 
                          type="button" onClick={() => setView('profile', { tab: 'address' })}
                          className="text-xs font-bold text-neutral-900 underline mt-1 cursor-pointer"
                        >
                          Configure Profile Address Book
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Payment selection */}
                  <div className="space-y-4 pt-6 border-t border-neutral-100">
                    <span className="text-[10px] font-mono uppercase text-neutral-500 tracking-wider font-semibold block">Payment Options</span>
                    
                    <div className="flex flex-wrap gap-2.5">
                      {['Credit Card', 'UPI', 'Net Banking', 'Wallets', 'Cash on Delivery'].map(pm => (
                        <button
                          key={pm} type="button"
                          onClick={() => setPaymentMethod(pm)}
                          className={`text-xs px-4 py-2 border rounded-sm cursor-pointer transition-all ${paymentMethod === pm ? 'bg-neutral-950 border-neutral-950 text-white font-bold' : 'bg-white border-neutral-200 hover:border-neutral-900'}`}
                        >
                          {pm}
                        </button>
                      ))}
                    </div>

                    {/* Specific payment options fields */}
                    {paymentMethod === 'Credit Card' && (
                      <div className="space-y-3 p-4 bg-neutral-50 rounded border border-neutral-150">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[9px] font-mono uppercase text-neutral-500 mb-1">Cardholder Name</label>
                            <input
                              type="text" placeholder="e.g. Jane Doe" value={paymentFields.cardName}
                              onChange={(e) => setPaymentFields({ ...paymentFields, cardName: e.target.value })}
                              className="w-full bg-white border border-neutral-350 text-xs p-2 rounded"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-mono uppercase text-neutral-500 mb-1">Card Number</label>
                            <input
                              type="text" placeholder="xxxx xxxx xxxx xxxx" value={paymentFields.cardNumber}
                              onChange={(e) => setPaymentFields({ ...paymentFields, cardNumber: e.target.value })}
                              className="w-full bg-white border border-neutral-355 text-xs p-2 rounded"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[9px] font-mono uppercase text-neutral-500 mb-1">Expiry Date</label>
                            <input
                              type="text" placeholder="MM/YY" value={paymentFields.cardExpiry}
                              onChange={(e) => setPaymentFields({ ...paymentFields, cardExpiry: e.target.value })}
                              className="w-full bg-white border border-neutral-360 text-xs p-2 rounded"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-mono uppercase text-neutral-500 mb-1">CVC Code</label>
                            <input
                              type="password" placeholder="xxx" value={paymentFields.cardCvc}
                              onChange={(e) => setPaymentFields({ ...paymentFields, cardCvc: e.target.value })}
                              className="w-full bg-white border border-neutral-365 text-xs p-2 rounded"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {paymentMethod === 'UPI' && (
                      <div className="p-4 bg-neutral-50 rounded border border-neutral-150">
                        <label className="block text-[9px] font-mono uppercase text-neutral-500 mb-1">UPI Address *</label>
                        <input
                          type="text" placeholder="e.g. janedoe@okaxis" value={paymentFields.upiId}
                          onChange={(e) => setPaymentFields({ ...paymentFields, upiId: e.target.value })}
                          className="w-full bg-white border border-neutral-370 text-xs p-2 rounded max-w-sm"
                        />
                      </div>
                    )}

                    {paymentMethod === 'Wallets' && (
                      <div className="p-4 bg-neutral-50 rounded border border-neutral-150">
                        <label className="block text-[9px] font-mono uppercase text-neutral-500 mb-1">Select Active Wallet</label>
                        <select
                          value={paymentFields.walletName}
                          onChange={(e) => setPaymentFields({ ...paymentFields, walletName: e.target.value })}
                          className="bg-white border border-neutral-375 text-xs p-2 rounded"
                        >
                          <option value="GPay">Google Pay (GPay)</option>
                          <option value="PhonePe">PhonePe</option>
                          <option value="Paytm">Paytm Wallet</option>
                        </select>
                      </div>
                    )}

                    {paymentMethod === 'Net Banking' && (
                      <div className="p-4 bg-neutral-50 rounded border border-neutral-150 text-xs text-neutral-500">
                        Net Banking authorization screen will load upon placing order. Perfect and secure.
                      </div>
                    )}

                    {paymentMethod === 'Cash on Delivery' && (
                      <div className="p-4 bg-neutral-50 rounded border border-neutral-150 text-xs text-neutral-500">
                        Pay by Cash, UPI, or Cards to courier agent upon door delivery. Free processing.
                      </div>
                    )}

                  </div>
                </div>

                {/* Summaries Column */}
                <div className="bg-white border border-neutral-100 p-6 rounded-lg h-fit space-y-6 shadow-xs">
                  <h3 className="text-xs font-bold text-neutral-900 uppercase tracking-wide border-b border-neutral-100 pb-3">Order Invoice</h3>
                  
                  {(() => {
                    const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
                    const shipping = subtotal > 150 ? 0 : 15.00;
                    const discount = appliedCoupon ? appliedCoupon.discount : 0;
                    const total = subtotal + shipping - discount;

                    return (
                      <div className="space-y-4">
                        
                        {/* Items thumbnail list */}
                        <div className="space-y-2 max-h-32 overflow-y-auto border-b border-neutral-100 pb-3">
                          {cart.map((item, idx) => (
                            <div key={idx} className="flex justify-between text-xs text-neutral-600">
                              <span className="truncate max-w-[150px] font-light">{item.name} (x{item.quantity})</span>
                              <span className="font-mono font-semibold">Rs. {(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                          ))}
                        </div>

                        <div className="space-y-2 text-xs text-neutral-600 border-b border-neutral-100 pb-3">
                          <div className="flex justify-between">
                            <span>Subtotal</span>
                            <span className="font-mono font-bold text-neutral-950">Rs. {subtotal.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Shipping</span>
                            <span className="font-mono font-bold text-neutral-950">{shipping === 0 ? 'FREE' : `Rs. ${shipping.toFixed(2)}`}</span>
                          </div>
                          {appliedCoupon && (
                            <div className="flex justify-between text-emerald-700 font-medium">
                              <span>Promo ({appliedCoupon.code})</span>
                              <span className="font-mono font-bold">-Rs. {discount.toFixed(2)}</span>
                            </div>
                          )}
                        </div>

                        <div className="flex justify-between text-sm font-bold text-neutral-950">
                          <span>Total to Pay</span>
                          <span className="font-mono">Rs. {total.toFixed(2)}</span>
                        </div>

                        <button
                          type="submit"
                          className="w-full bg-neutral-950 hover:bg-neutral-850 text-white text-xs font-semibold uppercase tracking-wider py-4 rounded-sm cursor-pointer transition-colors text-center block font-mono"
                        >
                          CONFIRM SECURE TRANSACTION
                        </button>
                      </div>
                    );
                  })()}
                </div>

              </form>
            )}

          </div>
        )}

        {/* VIEW 6: WISHLIST PORTAL */}
        {currentView === 'wishlist' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
            <h1 className="text-xl font-bold text-neutral-950 uppercase tracking-wide border-b border-neutral-100 pb-3">Your Fashion Wishlist</h1>
            
            {wishlist.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {products.filter(p => wishlist.includes(p.id)).map(p => (
                  <ProductCard key={p.id} product={p} onClick={() => selectProductDetail(p)} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16 bg-white border border-neutral-100 rounded-lg max-w-md mx-auto shadow-xs">
                <Heart className="h-10 w-10 text-neutral-300 mx-auto" />
                <h2 className="text-sm font-bold text-neutral-900 uppercase mt-4">Your wishlist is empty</h2>
                <p className="text-xs text-neutral-400 font-light mt-1.5">Tap the heart on any product card while browsing to save them here!</p>
                <button
                  onClick={() => setView('shop')}
                  className="bg-neutral-950 text-white text-[10px] font-semibold uppercase tracking-wider px-5 py-2.5 mt-5 rounded-sm cursor-pointer hover:bg-neutral-850"
                >
                  Browse Shop
                </button>
              </div>
            )}
          </div>
        )}

        {/* VIEW 7: PROFILE VIEW DISPATCH */}
        {currentView === 'profile' && <ProfileView initialTab={viewParams.tab || 'info'} />}
        {currentView === 'orders' && <ProfileView initialTab="orders" />}

        {/* VIEW 8: ADMIN DESK DISPATCH */}
        {currentView === 'admin' && <AdminPanel />}

        {/* VIEW 9: CUSTOMER SERVICE FAQ / CHAT DISPATCH */}
        {currentView === 'support' && <CustomerSupport initialTab={viewParams.tab || 'faq'} />}

        {/* VIEW 10: USER REGISTRATION / LOGIN SCREEN */}
        {currentView === 'login' && (
          <div className="max-w-md mx-auto py-16 px-4">
            <div className="bg-white border border-neutral-200 p-6 sm:p-8 rounded-lg shadow-xl space-y-6">
              
              <div className="text-center">
                <span className="bg-neutral-900 text-white px-3 py-1 text-xs font-mono tracking-wider font-bold rounded-sm">UC</span>
                <h2 className="text-base font-bold text-neutral-950 uppercase tracking-wide mt-4">
                  {showForgot ? 'Reset Your Password' : isRegister ? 'Register customer' : 'Secure Account Login'}
                </h2>
                <p className="text-xs text-neutral-400 font-light mt-1">
                  {showForgot ? 'Enter email to receive security key.' : isRegister ? 'Join our elite circle of wardrobe fashion.' : 'Explore tailored suggestions and order statuses.'}
                </p>
              </div>

              {showForgot ? (
                // Forgot password
                <form onSubmit={handleForgotSubmit} className="space-y-4">
                  <div>
                    <label className="block text-[9px] font-mono uppercase text-neutral-500 mb-1">Your email address</label>
                    <input
                      type="email" required placeholder="e.g. janedoe@gmail.com" value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      className="w-full bg-neutral-50 border border-neutral-300 text-xs p-2.5 rounded focus:outline-none focus:ring-1 focus:ring-neutral-900"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold uppercase tracking-wider py-2.5 rounded transition-all cursor-pointer font-mono"
                  >
                    DISPATCH DISCOVERY CODE
                  </button>

                  <button
                    type="button" onClick={() => setShowForgot(false)}
                    className="w-full text-center text-xs text-neutral-500 hover:text-neutral-900 cursor-pointer underline block mt-2"
                  >
                    Back to login
                  </button>
                </form>
              ) : (
                // Login or Register
                <form onSubmit={handleAuthSubmit} className="space-y-4">
                  {isRegister && (
                    <div>
                      <label className="block text-[9px] font-mono uppercase text-neutral-500 mb-1">Full Name</label>
                      <input
                        type="text" required placeholder="e.g. Jane Doe" value={loginForm.name}
                        onChange={(e) => setLoginForm({ ...loginForm, name: e.target.value })}
                        className="w-full bg-neutral-50 border border-neutral-300 text-xs p-2.5 rounded focus:outline-none focus:ring-1 focus:ring-neutral-900"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-[9px] font-mono uppercase text-neutral-500 mb-1">Email Address</label>
                    <input
                      type="email" required placeholder="e.g. customer@urbancart.com" value={loginForm.email}
                      onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                      className="w-full bg-neutral-50 border border-neutral-300 text-xs p-2.5 rounded focus:outline-none focus:ring-1 focus:ring-neutral-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[9px] font-mono uppercase text-neutral-500 mb-1">Secure Password</label>
                    <input
                      type="password" required placeholder="••••••••" value={loginForm.password}
                      onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                      className="w-full bg-neutral-50 border border-neutral-300 text-xs p-2.5 rounded focus:outline-none focus:ring-1 focus:ring-neutral-900"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold uppercase tracking-wider py-2.5 rounded transition-all cursor-pointer font-mono"
                  >
                    {isRegister ? 'CREATE ACCOUNT' : 'SECURE SIGN IN'}
                  </button>

                  <div className="flex justify-between pt-2 text-[11px] text-neutral-500">
                    <button
                      type="button" onClick={() => setIsRegister(!isRegister)}
                      className="hover:text-neutral-900 underline cursor-pointer"
                    >
                      {isRegister ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
                    </button>
                    
                    {!isRegister && (
                      <button
                        type="button" onClick={() => setShowForgot(true)}
                        className="hover:text-neutral-900 underline cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                </form>
              )}

              {/* Demo accounts credentials info panel */}
              <div className="bg-neutral-50 border border-neutral-200 p-4 rounded text-[10px] text-neutral-500 font-mono space-y-1">
                <p className="font-bold text-neutral-700 uppercase">🛠️ Demo Testing Accounts:</p>
                <p>• Admin: <span className="font-bold">admin@urbancart.com</span> / <span className="font-bold">admin123</span></p>
                <p>• Customer: <span className="font-bold">user@urbancart.com</span> / <span className="font-bold">user123</span></p>
              </div>

            </div>
          </div>
        )}

      </main>

      {/* Global Sizing Guide Modal overlay */}
      {sizeGuideOpen && <SizeGuideModal onClose={() => setSizeGuideOpen(false)} />}

      {/* Global Footer */}
      <footer className="bg-neutral-900 text-neutral-400 text-xs font-sans mt-16 border-t border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          
          <div className="space-y-4">
            <span className="font-bold text-white text-base tracking-tight font-mono">UC URBAN CART</span>
            <p className="font-light leading-relaxed text-[11px]">
              Premium tailoring and luxury fashion curation since 2026. Handcrafted lines designed to transition effortlessly between urban workspaces and creative studios.
            </p>
            <div className="flex gap-4">
              <button onClick={() => addToast('Twitter linked!', 'info')} className="hover:text-white transition-colors cursor-pointer text-[10px] uppercase font-mono">Twitter</button>
              <button onClick={() => addToast('Instagram linked!', 'info')} className="hover:text-white transition-colors cursor-pointer text-[10px] uppercase font-mono">Instagram</button>
              <button onClick={() => addToast('Pinterest linked!', 'info')} className="hover:text-white transition-colors cursor-pointer text-[10px] uppercase font-mono">Pinterest</button>
            </div>
          </div>

          <div>
            <h4 className="text-white font-bold uppercase tracking-wide text-xs mb-4">Quick Shop</h4>
            <div className="flex flex-col gap-2.5 text-[11px]">
              <button onClick={() => setView('shop', { category: 'Men' })} className="text-left hover:text-white transition-colors">Men's Wardrobe</button>
              <button onClick={() => setView('shop', { category: 'Women' })} className="text-left hover:text-white transition-colors">Women's Gowns & Dresses</button>
              <button onClick={() => setView('shop', { category: 'Kids' })} className="text-left hover:text-white transition-colors">Kids' Organic Fabrics</button>
              <button onClick={() => setView('shop', { category: 'Accessories' })} className="text-left hover:text-white transition-colors">Bags & Watches Accessories</button>
              <button onClick={() => setView('shop', { category: 'Electronics' })} className="text-left hover:text-white transition-colors">Premium Electronics</button>
            </div>
          </div>

          <div>
            <h4 className="text-white font-bold uppercase tracking-wide text-xs mb-4">Help & Rules</h4>
            <div className="flex flex-col gap-2.5 text-[11px]">
              <button onClick={() => setView('support', { tab: 'faq' })} className="text-left hover:text-white transition-colors">Help Desk & FAQs</button>
              <button onClick={() => setView('support', { tab: 'contact' })} className="text-left hover:text-white transition-colors">Office & Support Contacts</button>
              <button onClick={() => setView('support', { tab: 'stylist' })} className="text-left text-amber-500 hover:text-amber-400 transition-colors font-semibold flex items-center gap-1"><Sparkles className="h-3 w-3 fill-amber-500" /> AI Style Consultation</button>
              <button onClick={() => addToast('T&C Policy document loaded offline.', 'info')} className="text-left hover:text-white transition-colors">Terms of Service</button>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-white font-bold uppercase tracking-wide text-xs">Flagship Showroom</h4>
            <p className="font-light leading-relaxed text-[11px]">
              Visit our Flagship boutique at 45 Fifth Avenue, New York, NY for bespoke fittings and early collection showings.
            </p>
            <p className="text-[10px] font-mono">
              © 2026 Urban Cart Inc. All Rights Reserved.
            </p>
          </div>

        </div>
      </footer>

    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
