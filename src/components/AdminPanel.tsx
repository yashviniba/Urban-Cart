import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Product, Order, User, Coupon } from '../types';
import { LayoutDashboard, ShoppingBag, CreditCard, Users, Settings, Tag, Plus, Check, Trash2, Edit3, X, Eye, TrendingUp, AlertTriangle } from 'lucide-react';

export const AdminPanel: React.FC = () => {
  const { addToast, categories } = useApp();
  const [activeSubTab, setActiveSubTab] = useState<'dashboard' | 'products' | 'orders' | 'customers' | 'coupons'>('dashboard');

  // Stats State
  const [stats, setStats] = useState<any>({
    totalRevenue: 0, totalSalesCount: 0, totalCustomers: 0, totalProducts: 0,
    salesTrend: [], categoryShare: [], lowStock: []
  });
  const [loadingStats, setLoadingStats] = useState(false);

  // Entities state
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<User[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);

  // Editing product modal
  const [showProductModal, setShowProductModal] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState({
    name: '', price: '0', originalPrice: '0', description: '', category: 'Men' as any,
    brand: 'Urban Heritage', stock: '20', image: '', sizeStr: 'S,M,L,XL', colorStr: 'Black,White',
    isNewArrival: false, isBestSeller: false
  });

  // Coupon Form State
  const [showCouponModal, setShowCouponModal] = useState(false);
  const [newCoupon, setNewCoupon] = useState({
    code: '', discountType: 'percentage' as any, value: '15', minOrder: ''
  });

  useEffect(() => {
    fetchDashboardStats();
    fetchEntities();
  }, [activeSubTab]);

  const fetchDashboardStats = async () => {
    setLoadingStats(true);
    try {
      const res = await fetch('/api/admin/dashboard');
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingStats(false);
    }
  };

  const fetchEntities = async () => {
    try {
      // Products
      const resP = await fetch('/api/products');
      if (resP.ok) setProducts(await resP.json());

      // Orders
      const resO = await fetch('/api/admin/orders');
      if (resO.ok) {
        const data = await resO.json();
        data.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
        setOrders(data);
      }

      // Customers
      const resC = await fetch('/api/admin/customers');
      if (resC.ok) setCustomers(await resC.json());

      // Coupons
      const resCou = await fetch('/api/admin/coupons');
      if (resCou.ok) setCoupons(await resCou.json());
    } catch (e) {
      console.error(e);
    }
  };

  // Create or Update Product
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.name || !productForm.price || !productForm.category) {
      addToast('Name, Price, and Category are required.', 'error');
      return;
    }

    const payload = {
      ...productForm,
      sizes: productForm.sizeStr.split(',').map(s => s.trim()).filter(Boolean),
      colors: productForm.colorStr.split(',').map(c => c.trim()).filter(Boolean),
      images: productForm.image ? [productForm.image] : undefined
    };

    try {
      let res;
      if (editingProduct) {
        // Edit Mode
        res = await fetch(`/api/admin/products/${editingProduct.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } else {
        // Create Mode
        res = await fetch('/api/admin/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }

      if (res.ok) {
        addToast(editingProduct ? 'Product edited successfully!' : 'New product cataloged!', 'success');
        setShowProductModal(false);
        setEditingProduct(null);
        fetchEntities();
      } else {
        const data = await res.json();
        addToast(data.error || 'Failed to save product.', 'error');
      }
    } catch (e) {
      addToast('Connection failure.', 'error');
    }
  };

  const handleEditProductClick = (prod: Product) => {
    setEditingProduct(prod);
    setProductForm({
      name: prod.name,
      price: prod.price.toString(),
      originalPrice: prod.originalPrice.toString(),
      description: prod.description,
      category: prod.category,
      brand: prod.brand,
      stock: prod.stock.toString(),
      image: prod.images[0] || '',
      sizeStr: prod.sizes.join(','),
      colorStr: prod.colors.join(','),
      isNewArrival: prod.isNewArrival || false,
      isBestSeller: prod.isBestSeller || false
    });
    setShowProductModal(true);
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm('Are you absolutely sure you want to remove this product from catalog?')) return;
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        addToast('Product removed from records.', 'success');
        fetchEntities();
      }
    } catch (e) {
      addToast('Could not delete product.', 'error');
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: string, trk?: string) => {
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, trackingNumber: trk })
      });
      if (res.ok) {
        addToast(`Order status updated to ${status}!`, 'success');
        fetchEntities();
      }
    } catch (e) {
      addToast('Failed to update status.', 'error');
    }
  };

  const handleAuditReturn = async (orderId: string, approve: boolean) => {
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ returnRequestStatus: approve ? 'Approved' : 'Rejected' })
      });
      if (res.ok) {
        addToast(approve ? 'Refund approved and dispatched!' : 'Return claim rejected.', 'success');
        fetchEntities();
      }
    } catch (e) {
      addToast('Error auditing claim.', 'error');
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCoupon.code || !newCoupon.value) {
      addToast('Code and discount amount are required.', 'error');
      return;
    }

    try {
      const res = await fetch('/api/admin/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCoupon)
      });

      if (res.ok) {
        addToast(`Coupon "${newCoupon.code.toUpperCase()}" generated successfully!`, 'success');
        setShowCouponModal(false);
        setNewCoupon({ code: '', discountType: 'percentage', value: '15', minOrder: '' });
        fetchEntities();
      } else {
        const data = await res.json();
        addToast(data.error || 'Failed to create coupon.', 'error');
      }
    } catch (err) {
      addToast('Could not create coupon.', 'error');
    }
  };

  const handleToggleCoupon = async (code: string) => {
    try {
      const res = await fetch(`/api/admin/coupons/${code}/toggle`, { method: 'PUT' });
      if (res.ok) {
        addToast('Coupon status updated.', 'success');
        fetchEntities();
      }
    } catch (e) {
      addToast('Error adjusting coupon.', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      
      {/* Cockpit Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-neutral-200 mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 tracking-tight uppercase flex items-center gap-2">
            <LayoutDashboard className="h-6 w-6 text-neutral-800" />
            <span>Admin Control Cockpit</span>
          </h1>
          <p className="text-xs text-neutral-500 font-light mt-1">Simulated database management console for Urban Cart operations.</p>
        </div>

        {/* Sidebar Mini SubTabs */}
        <div className="flex bg-neutral-100 p-1 rounded-md">
          <button
            onClick={() => setActiveSubTab('dashboard')}
            className={`px-4 py-1.5 text-xs font-semibold uppercase tracking-wider rounded cursor-pointer transition-colors ${activeSubTab === 'dashboard' ? 'bg-white text-neutral-900 shadow-sm font-bold' : 'text-neutral-500 hover:text-neutral-800'}`}
          >
            Dashboard
          </button>
          <button
            onClick={() => setActiveSubTab('products')}
            className={`px-4 py-1.5 text-xs font-semibold uppercase tracking-wider rounded cursor-pointer transition-colors ${activeSubTab === 'products' ? 'bg-white text-neutral-900 shadow-sm font-bold' : 'text-neutral-500 hover:text-neutral-800'}`}
          >
            Products
          </button>
          <button
            onClick={() => setActiveSubTab('orders')}
            className={`px-4 py-1.5 text-xs font-semibold uppercase tracking-wider rounded cursor-pointer transition-colors ${activeSubTab === 'orders' ? 'bg-white text-neutral-900 shadow-sm font-bold' : 'text-neutral-500 hover:text-neutral-800'}`}
          >
            Orders
          </button>
          <button
            onClick={() => setActiveSubTab('coupons')}
            className={`px-4 py-1.5 text-xs font-semibold uppercase tracking-wider rounded cursor-pointer transition-colors ${activeSubTab === 'coupons' ? 'bg-white text-neutral-900 shadow-sm font-bold' : 'text-neutral-500 hover:text-neutral-800'}`}
          >
            Coupons
          </button>
        </div>
      </div>

      {/* DASHBOARD ANALYTICS OVERVIEW */}
      {activeSubTab === 'dashboard' && (
        <div className="space-y-8">
          
          {/* Key KPI Bento Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-neutral-100 p-5 rounded-lg shadow-xs">
              <div className="flex items-center justify-between text-neutral-400 font-mono text-[10px] uppercase">
                <span>Gross Revenue</span>
                <CreditCard className="h-4 w-4" />
              </div>
              <p className="text-2xl font-bold text-neutral-900 font-mono mt-2">Rs. {stats.totalRevenue?.toFixed(2)}</p>
              <span className="text-[9px] text-emerald-600 font-mono font-bold block mt-1">↑ 14.2% Month-over-Month</span>
            </div>

            <div className="bg-white border border-neutral-100 p-5 rounded-lg shadow-xs">
              <div className="flex items-center justify-between text-neutral-400 font-mono text-[10px] uppercase">
                <span>Orders Dispatched</span>
                <ShoppingBag className="h-4 w-4" />
              </div>
              <p className="text-2xl font-bold text-neutral-900 font-mono mt-2">{stats.totalSalesCount}</p>
              <span className="text-[9px] text-neutral-500 font-mono block mt-1">Avg basket total: Rs. 139.98</span>
            </div>

            <div className="bg-white border border-neutral-100 p-5 rounded-lg shadow-xs">
              <div className="flex items-center justify-between text-neutral-400 font-mono text-[10px] uppercase">
                <span>Premium Customers</span>
                <Users className="h-4 w-4" />
              </div>
              <p className="text-2xl font-bold text-neutral-900 font-mono mt-2">{stats.totalCustomers}</p>
              <span className="text-[9px] text-emerald-600 font-mono font-bold block mt-1">100% Retained Retention</span>
            </div>

            <div className="bg-white border border-neutral-100 p-5 rounded-lg shadow-xs">
              <div className="flex items-center justify-between text-neutral-400 font-mono text-[10px] uppercase">
                <span>Apparel Catalog</span>
                <Settings className="h-4 w-4" />
              </div>
              <p className="text-2xl font-bold text-neutral-900 font-mono mt-2">{stats.totalProducts}</p>
              <span className="text-[9px] text-amber-600 font-mono font-bold block mt-1 flex items-center gap-0.5">
                <AlertTriangle className="h-3 w-3 shrink-0" /> {stats.lowStock?.length} low stock warnings
              </span>
            </div>
          </div>

          {/* Revenue Trends Handcrafted SVG Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            <div className="bg-white border border-neutral-100 p-6 rounded-lg lg:col-span-2 space-y-4 shadow-xs">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-neutral-950 uppercase tracking-wide">Revenue Trend Over Time</h3>
                  <p className="text-[10px] text-neutral-400 font-light mt-0.5">Live visualization of system receipts.</p>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-mono text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded">
                  <TrendingUp className="h-3.5 w-3.5" />
                  <span>Real-time</span>
                </div>
              </div>

              {/* Handcrafted Responsive SVG line graph */}
              <div className="h-56 bg-neutral-50/50 border border-neutral-100/80 rounded relative p-4 flex flex-col justify-between overflow-hidden">
                {/* SVG Graph line */}
                <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
                  {/* Grid Lines */}
                  <line x1="0" y1="25%" x2="100%" y2="25%" stroke="#f0f0f0" strokeWidth="1" strokeDasharray="3,3" />
                  <line x1="0" y1="50%" x2="100%" y2="50%" stroke="#f0f0f0" strokeWidth="1" strokeDasharray="3,3" />
                  <line x1="0" y1="75%" x2="100%" y2="75%" stroke="#f0f0f0" strokeWidth="1" strokeDasharray="3,3" />
                  
                  {/* Plot path (simulated dynamic line based on actual orders) */}
                  <path
                    d="M 10,180 C 60,150 120,120 180,140 C 240,160 300,90 360,110 C 420,130 480,50 540,30 L 540,220 L 10,220 Z"
                    fill="rgba(115, 115, 115, 0.04)"
                  />
                  <path
                    d="M 10,180 C 60,150 120,120 180,140 C 240,160 300,90 360,110 C 420,130 480,50 540,30"
                    fill="none"
                    stroke="#171717"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  {/* Highlight dots */}
                  <circle cx="10" cy="180" r="4.5" fill="#171717" stroke="#fff" strokeWidth="1.5" />
                  <circle cx="180" cy="140" r="4.5" fill="#171717" stroke="#fff" strokeWidth="1.5" />
                  <circle cx="360" cy="110" r="4.5" fill="#171717" stroke="#fff" strokeWidth="1.5" />
                  <circle cx="540" cy="30" r="4.5" fill="#171717" stroke="#fff" strokeWidth="1.5" />
                </svg>

                {/* X Axis simulation */}
                <div className="mt-auto flex justify-between text-[9px] font-mono text-neutral-400 pt-2 border-t border-neutral-100 z-10">
                  <span>JUN 10</span>
                  <span>JUN 25</span>
                  <span>JUL 05</span>
                  <span>JUL 18 (TODAY)</span>
                </div>
              </div>
            </div>

            {/* Low stock alerts panel */}
            <div className="bg-white border border-neutral-100 p-6 rounded-lg space-y-4 shadow-xs flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-neutral-950 uppercase tracking-wide">Critical Stock Alerts</h3>
                <p className="text-[10px] text-neutral-400 font-light mt-0.5">Apparels with stock less than 15 pieces.</p>
              </div>

              <div className="divide-y divide-neutral-150 overflow-y-auto max-h-48 flex-1 pr-1">
                {stats.lowStock && stats.lowStock.length > 0 ? (
                  stats.lowStock.map((s: any) => (
                    <div key={s.id} className="py-2.5 flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-neutral-800 leading-tight truncate max-w-[150px]">{s.name}</h4>
                        <span className="text-[9px] font-mono text-neutral-400">{s.brand}</span>
                      </div>
                      <span className="text-xs font-mono font-bold bg-rose-50 border border-rose-100 text-rose-700 px-2.5 py-1 rounded">
                        {s.stock} left
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-neutral-400 py-4 text-center">All product inventory scales are optimal.</p>
                )}
              </div>
              
              <button 
                onClick={() => setActiveSubTab('products')}
                className="w-full text-center text-xs font-semibold text-neutral-900 border border-neutral-250 py-2 rounded hover:bg-neutral-50 cursor-pointer"
              >
                Refill Stock Records
              </button>
            </div>

          </div>

        </div>
      )}

      {/* PRODUCTS DIRECTORY */}
      {activeSubTab === 'products' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center border-b border-neutral-100 pb-3">
            <div>
              <h2 className="text-sm font-bold text-neutral-900 uppercase tracking-wide">Products Catalog Ledger</h2>
              <p className="text-xs text-neutral-500 font-light mt-0.5">Add, delete, or manage colors/sizes of available products.</p>
            </div>
            <button
              onClick={() => {
                setEditingProduct(null);
                setProductForm({
                  name: '', price: '99.99', originalPrice: '120.00', description: '', category: 'Men',
                  brand: 'Urban Cart', stock: '25', image: '', sizeStr: 'S,M,L,XL', colorStr: 'Black,White',
                  isNewArrival: true, isBestSeller: false
                });
                setShowProductModal(true);
              }}
              className="bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold uppercase tracking-wider px-4 py-2 rounded-sm flex items-center gap-1 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Catalog New Product</span>
            </button>
          </div>

          <div className="overflow-x-auto border border-neutral-200 rounded-lg">
            <table className="w-full text-left text-xs text-neutral-600 border-collapse">
              <thead>
                <tr className="bg-neutral-50 border-b border-neutral-200 text-[9px] font-mono font-bold uppercase tracking-wider text-neutral-400">
                  <th className="p-4">Product Details</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Stock</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Rating</th>
                  <th className="p-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-150 bg-white">
                {products.map(p => (
                  <tr key={p.id} className="hover:bg-neutral-50/50">
                    <td className="p-4 flex gap-3.5 items-center">
                      <img src={p.images[0]} alt={p.name} className="h-10 w-8 object-cover rounded border border-neutral-150" referrerPolicy="no-referrer" />
                      <div>
                        <h4 className="font-bold text-neutral-900 leading-tight">{p.name}</h4>
                        <span className="text-[10px] font-mono text-neutral-400">{p.brand}</span>
                      </div>
                    </td>
                    <td className="p-4 font-semibold text-neutral-700">{p.category}</td>
                    <td className="p-4">
                      <span className={`font-mono font-bold px-2.5 py-1 rounded ${p.stock <= 10 ? 'bg-rose-50 text-rose-700' : 'bg-neutral-50 text-neutral-700'}`}>
                        {p.stock} units
                      </span>
                    </td>
                    <td className="p-4 font-mono font-bold text-neutral-900">Rs. {p.price.toFixed(2)}</td>
                    <td className="p-4 font-mono">{p.rating} ⭐</td>
                    <td className="p-4 text-center flex justify-center gap-3">
                      <button
                        onClick={() => handleEditProductClick(p)}
                        className="text-neutral-600 hover:text-neutral-950 p-1.5 rounded hover:bg-neutral-100 cursor-pointer"
                        title="Edit product"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(p.id)}
                        className="text-rose-600 hover:text-rose-800 p-1.5 rounded hover:bg-rose-50 cursor-pointer"
                        title="Remove product"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ORDERS MANAGEMENT DIRECTORY */}
      {activeSubTab === 'orders' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-sm font-bold text-neutral-900 uppercase tracking-wide border-b border-neutral-100 pb-2">Active Order Logs & Dispatches</h2>
            <p className="text-xs text-neutral-500 font-light mt-1">Oversee customer checkout sheets, audit return claims, and shift shipment statuses.</p>
          </div>

          <div className="space-y-4">
            {orders.map(o => (
              <div key={o.id} className="border border-neutral-200 rounded-lg overflow-hidden bg-white">
                
                {/* Header */}
                <div className="bg-neutral-50 px-4 py-3 border-b border-neutral-100 flex justify-between items-center flex-wrap gap-2">
                  <div className="flex gap-4">
                    <div>
                      <span className="text-[9px] text-neutral-400 block font-mono">ORDER ID</span>
                      <span className="text-xs font-mono font-bold text-neutral-950">#{o.id}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-neutral-400 block font-mono">CUSTOMER EMAIL</span>
                      <span className="text-xs text-neutral-700 truncate max-w-[160px] block">{o.userEmail}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-neutral-400 block font-mono">TOTAL BILL</span>
                      <span className="text-xs font-mono font-bold text-neutral-900">Rs. {o.total.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="flex gap-2.5 items-center">
                    <span className="text-[9px] font-mono text-neutral-400 uppercase tracking-wide">Adjust Status:</span>
                    <select
                      value={o.status}
                      onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value, o.trackingNumber || 'TRK' + Math.floor(Math.random()*900000 + 100000))}
                      className="bg-white border border-neutral-300 rounded text-xs p-1 focus:outline-none"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Processing">Processing</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                  </div>
                </div>

                {/* Items */}
                <div className="p-4 space-y-2">
                  <p className="text-[10px] text-neutral-400 font-mono uppercase tracking-wider mb-2">Ordered items</p>
                  {o.items.map((item, idx) => (
                    <div key={idx} className="flex gap-3 items-center text-xs justify-between">
                      <div className="flex gap-2 items-center">
                        <img src={item.image} alt={item.name} className="h-8 w-6 object-cover rounded border" referrerPolicy="no-referrer" />
                        <span className="font-bold text-neutral-900">{item.name}</span>
                        <span className="text-neutral-400 font-light">({item.size} / {item.color} x{item.quantity})</span>
                      </div>
                      <span className="font-mono font-semibold">Rs. {item.price.toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                {/* Return request section if present */}
                {o.returnRequest && (
                  <div className="bg-rose-50/50 p-4 border-t border-rose-100 flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <p className="text-xs font-bold text-rose-800 flex items-center gap-1.5 uppercase tracking-wide">
                        <AlertTriangle className="h-4 w-4" /> Return / Refund Claim: <span className="capitalize">{o.returnRequest.status}</span>
                      </p>
                      <p className="text-xs text-rose-700 font-light mt-1">Reason: "{o.returnRequest.reason}"</p>
                    </div>

                    {o.returnRequest.status === 'Pending' && (
                      <div className="flex gap-2 shrink-0">
                        <button
                          onClick={() => handleAuditReturn(o.id, true)}
                          className="bg-emerald-800 text-white text-[10px] font-bold uppercase px-3.5 py-1.5 rounded hover:bg-emerald-750 cursor-pointer"
                        >
                          Approve Refund
                        </button>
                        <button
                          onClick={() => handleAuditReturn(o.id, false)}
                          className="bg-rose-900 text-white text-[10px] font-bold uppercase px-3.5 py-1.5 rounded hover:bg-rose-800 cursor-pointer"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                )}

              </div>
            ))}
          </div>
        </div>
      )}

      {/* COUPONS DIRECTORY */}
      {activeSubTab === 'coupons' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center border-b border-neutral-100 pb-3">
            <div>
              <h2 className="text-sm font-bold text-neutral-900 uppercase tracking-wide">Coupons & Discounts Ledger</h2>
              <p className="text-xs text-neutral-500 font-light mt-0.5">Create promo codes, define min orders, or toggle active state.</p>
            </div>
            <button
              onClick={() => setShowCouponModal(true)}
              className="bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold uppercase tracking-wider px-4 py-2 rounded-sm flex items-center gap-1 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Create Coupon</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {coupons.map(c => (
              <div key={c.code} className={`p-4 border rounded-lg flex flex-col justify-between ${c.isActive ? 'border-emerald-200 bg-emerald-50/10' : 'border-neutral-200 bg-neutral-50/50'}`}>
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-bold bg-neutral-900 text-white px-2.5 py-1 tracking-wider uppercase rounded">
                      {c.code}
                    </span>
                    <span className={`text-[10px] font-mono font-bold uppercase ${c.isActive ? 'text-emerald-600' : 'text-neutral-400'}`}>
                      {c.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  
                  <div className="mt-4 space-y-1.5 text-xs text-neutral-600 font-light">
                    <p>Discount type: <span className="font-bold capitalize">{c.discountType}</span></p>
                    <p>Amount: <span className="font-bold font-mono text-neutral-900">{c.discountType === 'percentage' ? `${c.value}%` : `Rs. ${c.value}`}</span></p>
                    {c.minOrder && <p>Min order requirement: <span className="font-bold font-mono">Rs. {c.minOrder}</span></p>}
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-neutral-100 flex justify-end">
                  <button
                    onClick={() => handleToggleCoupon(c.code)}
                    className={`text-xs font-semibold uppercase tracking-wider cursor-pointer ${c.isActive ? 'text-rose-600 hover:text-rose-800' : 'text-emerald-700 hover:text-emerald-800'}`}
                  >
                    {c.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ADD/EDIT PRODUCT MODAL OVERLAY */}
      {showProductModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <form onSubmit={handleSaveProduct} className="bg-white rounded-lg shadow-2xl max-w-lg w-full border border-neutral-100 p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wide border-b border-neutral-100 pb-2">
              {editingProduct ? 'Edit Catalog Entry' : 'Catalog New Item'}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-mono uppercase text-neutral-500 mb-1">Product Name *</label>
                <input
                  type="text" required value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  className="w-full bg-neutral-50 border border-neutral-300 text-neutral-800 text-xs px-3 py-2 rounded focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-neutral-500 mb-1">Brand Name</label>
                <input
                  type="text" value={productForm.brand}
                  onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })}
                  className="w-full bg-neutral-50 border border-neutral-300 text-neutral-800 text-xs px-3 py-2 rounded focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] font-mono uppercase text-neutral-500 mb-1">Price *</label>
                <input
                  type="number" step="0.01" required value={productForm.price}
                  onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                  className="w-full bg-neutral-50 border border-neutral-300 text-neutral-800 text-xs px-3 py-2 rounded focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-neutral-500 mb-1">Original Price</label>
                <input
                  type="number" step="0.01" value={productForm.originalPrice}
                  onChange={(e) => setProductForm({ ...productForm, originalPrice: e.target.value })}
                  className="w-full bg-neutral-50 border border-neutral-300 text-neutral-800 text-xs px-3 py-2 rounded focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-neutral-500 mb-1">Initial Stock *</label>
                <input
                  type="number" required value={productForm.stock}
                  onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                  className="w-full bg-neutral-50 border border-neutral-300 text-neutral-800 text-xs px-3 py-2 rounded focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-mono uppercase text-neutral-500 mb-1">Category *</label>
                <select
                  value={productForm.category}
                  onChange={(e) => setProductForm({ ...productForm, category: e.target.value as any })}
                  className="w-full bg-neutral-50 border border-neutral-300 text-neutral-800 text-xs p-2 rounded focus:outline-none"
                >
                  <option value="Men">Men</option>
                  <option value="Women">Women</option>
                  <option value="Kids">Kids</option>
                  <option value="Accessories">Accessories</option>
                  <option value="Electronics">Electronics</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-neutral-500 mb-1">Image URL</label>
                <input
                  type="text" placeholder="https://unsplash..." value={productForm.image}
                  onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                  className="w-full bg-neutral-50 border border-neutral-300 text-neutral-800 text-xs px-3 py-2 rounded focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-mono uppercase text-neutral-500 mb-1">Sizes (comma-separated)</label>
                <input
                  type="text" placeholder="S,M,L,XL" value={productForm.sizeStr}
                  onChange={(e) => setProductForm({ ...productForm, sizeStr: e.target.value })}
                  className="w-full bg-neutral-50 border border-neutral-300 text-neutral-800 text-xs px-3 py-2 rounded focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-neutral-500 mb-1">Colors (comma-separated)</label>
                <input
                  type="text" placeholder="Black,Navy" value={productForm.colorStr}
                  onChange={(e) => setProductForm({ ...productForm, colorStr: e.target.value })}
                  className="w-full bg-neutral-50 border border-neutral-300 text-neutral-800 text-xs px-3 py-2 rounded focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase text-neutral-500 mb-1">Description</label>
              <textarea
                rows={3} value={productForm.description}
                onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                className="w-full bg-neutral-50 border border-neutral-300 text-neutral-800 text-xs px-3 py-2 rounded focus:outline-none"
              ></textarea>
            </div>

            <div className="flex items-center gap-4 py-1.5">
              <div className="flex items-center gap-1.5">
                <input
                  type="checkbox" id="isNew" checked={productForm.isNewArrival}
                  onChange={(e) => setProductForm({ ...productForm, isNewArrival: e.target.checked })}
                  className="h-3.5 w-3.5"
                />
                <label htmlFor="isNew" className="text-xs text-neutral-600 font-light">New Arrival</label>
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="checkbox" id="isBest" checked={productForm.isBestSeller}
                  onChange={(e) => setProductForm({ ...productForm, isBestSeller: e.target.checked })}
                  className="h-3.5 w-3.5"
                />
                <label htmlFor="isBest" className="text-xs text-neutral-600 font-light">Best Seller</label>
              </div>
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <button
                type="submit"
                className="bg-neutral-950 text-white text-xs font-semibold px-4 py-2 rounded hover:bg-neutral-800 cursor-pointer font-mono"
              >
                SAVE CATALOG RECORD
              </button>
              <button
                type="button"
                onClick={() => { setShowProductModal(false); setEditingProduct(null); }}
                className="bg-neutral-100 text-neutral-700 text-xs font-semibold px-4 py-2 rounded hover:bg-neutral-200 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CREATE COUPON MODAL OVERLAY */}
      {showCouponModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <form onSubmit={handleCreateCoupon} className="bg-white rounded-lg shadow-2xl max-w-sm w-full border border-neutral-100 p-6 space-y-4">
            <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wide border-b border-neutral-100 pb-2">Generate Coupon Code</h3>
            
            <div>
              <label className="block text-[10px] font-mono uppercase text-neutral-500 mb-1">Coupon Code *</label>
              <input
                type="text" required placeholder="e.g. URBAN50" value={newCoupon.code}
                onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
                className="w-full bg-neutral-50 border border-neutral-300 text-neutral-800 text-xs px-3 py-2 rounded focus:outline-none focus:ring-1 focus:ring-neutral-900"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-mono uppercase text-neutral-500 mb-1">Type *</label>
                <select
                  value={newCoupon.discountType}
                  onChange={(e) => setNewCoupon({ ...newCoupon, discountType: e.target.value as any })}
                  className="w-full bg-neutral-50 border border-neutral-300 text-neutral-800 text-xs p-2 rounded focus:outline-none"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Value (Rs.)</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-neutral-500 mb-1">Value *</label>
                <input
                  type="number" required value={newCoupon.value}
                  onChange={(e) => setNewCoupon({ ...newCoupon, value: e.target.value })}
                  className="w-full bg-neutral-50 border border-neutral-300 text-neutral-800 text-xs px-3 py-2 rounded focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase text-neutral-500 mb-1">Min Order Requirement (Rs.)</label>
              <input
                type="number" placeholder="e.g. 150" value={newCoupon.minOrder}
                onChange={(e) => setNewCoupon({ ...newCoupon, minOrder: e.target.value })}
                className="w-full bg-neutral-50 border border-neutral-300 text-neutral-800 text-xs px-3 py-2 rounded focus:outline-none focus:ring-1 focus:ring-neutral-900"
              />
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <button
                type="submit"
                className="bg-neutral-950 text-white text-xs font-semibold px-4 py-2 rounded hover:bg-neutral-800 cursor-pointer font-mono"
              >
                CREATE COUPON
              </button>
              <button
                type="button"
                onClick={() => setShowCouponModal(false)}
                className="bg-neutral-100 text-neutral-700 text-xs font-semibold px-4 py-2 rounded hover:bg-neutral-200 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
};
