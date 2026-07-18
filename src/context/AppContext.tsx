import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, CartItem, Product, Address } from '../types';

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface AppContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  cart: CartItem[];
  addToCart: (product: Product, size: string, color: string, quantity: number) => void;
  removeFromCart: (cartItemId: string) => void;
  updateCartQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  wishlist: string[];
  toggleWishlist: (productId: string) => Promise<void>;
  recentlyViewed: Product[];
  addToRecentlyViewed: (product: Product) => void;
  toasts: Toast[];
  addToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
  refreshUserData: () => Promise<void>;
  categories: string[];
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const categories = ['All', 'Men', 'Women', 'Kids', 'Accessories', 'Electronics'];

  // Initialize from LocalStorage
  useEffect(() => {
    const savedUser = localStorage.getItem('uc_user');
    if (savedUser) {
      try {
        const u = JSON.parse(savedUser);
        setCurrentUser(u);
        setWishlist(u.wishlist || []);
      } catch (e) {
        localStorage.removeItem('uc_user');
      }
    }

    const savedCart = localStorage.getItem('uc_cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        localStorage.removeItem('uc_cart');
      }
    }

    const savedRecent = localStorage.getItem('uc_recent');
    if (savedRecent) {
      try {
        setRecentlyViewed(JSON.parse(savedRecent));
      } catch (e) {
        localStorage.removeItem('uc_recent');
      }
    }
  }, []);

  // Sync states to local storage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('uc_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('uc_user');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('uc_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('uc_recent', JSON.stringify(recentlyViewed));
  }, [recentlyViewed]);

  // Toast System
  const addToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // User details sync helper
  const refreshUserData = async () => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/admin/customers`);
      if (res.ok) {
        const usersList: User[] = await res.json();
        const me = usersList.find(u => u.id === currentUser.id);
        if (me) {
          setCurrentUser(me);
          setWishlist(me.wishlist || []);
        }
      }
    } catch (err) {
      console.error('Error refreshing user details', err);
    }
  };

  // Cart operations
  const addToCart = (product: Product, size: string, color: string, quantity: number) => {
    if (product.stock <= 0) {
      addToast('Sorry, this product is out of stock.', 'error');
      return;
    }

    const cartItemId = `${product.id}-${size}-${color}`;

    setCart(prevCart => {
      const existingIdx = prevCart.findIndex(item => item.id === cartItemId);
      if (existingIdx > -1) {
        const currentQty = prevCart[existingIdx].quantity;
        const newQty = currentQty + quantity;
        
        if (newQty > product.stock) {
          addToast(`Cannot add more. Stock limit is ${product.stock}.`, 'error');
          return prevCart;
        }

        const updated = [...prevCart];
        updated[existingIdx].quantity = newQty;
        addToast(`Updated quantity of ${product.name} in cart!`, 'success');
        return updated;
      } else {
        if (quantity > product.stock) {
          addToast(`Cannot add that much. Stock limit is ${product.stock}.`, 'error');
          return prevCart;
        }

        addToast(`Added ${product.name} to cart!`, 'success');
        return [...prevCart, {
          id: cartItemId,
          productId: product.id,
          name: product.name,
          price: product.price,
          image: product.images[0],
          quantity,
          size,
          color,
          stock: product.stock
        }];
      }
    });
  };

  const removeFromCart = (cartItemId: string) => {
    setCart(prev => prev.filter(item => item.id !== cartItemId));
    addToast('Item removed from cart.', 'info');
  };

  const updateCartQuantity = (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }

    setCart(prev => prev.map(item => {
      if (item.id === cartItemId) {
        if (quantity > item.stock) {
          addToast(`Maximum available stock is ${item.stock}.`, 'error');
          return item;
        }
        return { ...item, quantity };
      }
      return item;
    }));
  };

  const clearCart = () => {
    setCart([]);
  };

  // Wishlist
  const toggleWishlist = async (productId: string) => {
    if (!currentUser) {
      addToast('Please login to manage your wishlist.', 'info');
      return;
    }

    try {
      const res = await fetch('/api/auth/wishlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id, productId })
      });

      if (res.ok) {
        const data = await res.json();
        setWishlist(data.wishlist);
        
        const updatedUser = { ...currentUser, wishlist: data.wishlist };
        setCurrentUser(updatedUser);

        const isAdded = data.wishlist.includes(productId);
        addToast(isAdded ? 'Added to wishlist!' : 'Removed from wishlist.', 'success');
      } else {
        addToast('Failed to update wishlist.', 'error');
      }
    } catch (e) {
      addToast('Connection error. Wishlist not updated.', 'error');
    }
  };

  // Recently Viewed
  const addToRecentlyViewed = (product: Product) => {
    setRecentlyViewed(prev => {
      const filtered = prev.filter(p => p.id !== product.id);
      // Keep only up to 5 recently viewed items
      return [product, ...filtered].slice(0, 5);
    });
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      setCurrentUser,
      cart,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      wishlist,
      toggleWishlist,
      recentlyViewed,
      addToRecentlyViewed,
      toasts,
      addToast,
      removeToast,
      refreshUserData,
      categories
    }}>
      {children}
      {/* Dynamic Toast Portal */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none max-w-sm w-full">
        {toasts.map(t => (
          <div
            key={t.id}
            className={`pointer-events-auto p-4 rounded-lg shadow-lg border flex items-center justify-between text-white transition-all duration-300 transform translate-y-0 ${
              t.type === 'success' ? 'bg-neutral-900 border-neutral-800' :
              t.type === 'error' ? 'bg-rose-900 border-rose-800' : 'bg-neutral-800 border-neutral-700'
            }`}
          >
            <span className="text-sm font-medium">{t.message}</span>
            <button
              onClick={() => removeToast(t.id)}
              className="ml-3 text-neutral-400 hover:text-white transition-colors cursor-pointer text-xs uppercase tracking-wider font-semibold"
            >
              Close
            </button>
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
};
