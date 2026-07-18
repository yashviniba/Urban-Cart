export interface Address {
  id: string;
  name: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
  isDefault?: boolean;
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice: number;
  brand: string;
  category: 'Men' | 'Women' | 'Kids' | 'Accessories' | 'Electronics';
  images: string[];
  sizes: string[];
  colors: string[];
  stock: number;
  rating: number;
  reviews: Review[];
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  tags?: string[];
}

export interface CartItem {
  id: string; // unique for the line item (productId + size + color)
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  size: string;
  color: string;
  stock: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  size: string;
  color: string;
  image: string;
}

export interface ReturnRequest {
  status: 'Pending' | 'Approved' | 'Rejected';
  reason: string;
  date: string;
  adminComment?: string;
}

export interface Order {
  id: string;
  userId: string;
  userEmail: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: string;
  paymentDetails?: {
    cardType?: string;
    lastFour?: string;
    upiId?: string;
    walletName?: string;
  };
  status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered';
  shippingAddress: Address;
  date: string;
  trackingNumber?: string;
  returnRequest?: ReturnRequest;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  addresses: Address[];
  wishlist: string[]; // productIds
  createdAt: string;
}

export interface Coupon {
  code: string;
  discountType: 'percentage' | 'fixed';
  value: number;
  minOrder?: number;
  isActive: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai' | 'support';
  text: string;
  timestamp: string;
}
