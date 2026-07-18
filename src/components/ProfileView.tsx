import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { User, Order, Address } from '../types';
import { User as UserIcon, MapPin, ShoppingBag, Truck, Check, ChevronRight, Plus, Trash2, ShieldAlert } from 'lucide-react';

interface ProfileViewProps {
  initialTab?: 'info' | 'address' | 'orders';
  onTrackOrder?: (orderId: string) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ initialTab = 'info', onTrackOrder }) => {
  const { currentUser, setCurrentUser, addToast, refreshUserData } = useApp();
  
  const [activeTab, setActiveTab] = useState<'info' | 'address' | 'orders'>(initialTab);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Profile fields state
  const [profileName, setProfileName] = useState(currentUser?.name || '');
  const [profileEmail, setProfileEmail] = useState(currentUser?.email || '');

  // Address fields state
  const [showAddAddrForm, setShowAddAddrForm] = useState(false);
  const [newAddr, setNewAddr] = useState({
    name: '', street: '', city: '', state: '', zip: '', phone: '', isDefault: false
  });

  // Track state
  const [selectedTrackOrder, setSelectedTrackOrder] = useState<Order | null>(null);
  const [trackingDetails, setTrackingDetails] = useState<any[]>([]);

  // Return request state
  const [showReturnModal, setShowReturnModal] = useState<string | null>(null); // orderId
  const [returnReason, setReturnReason] = useState('');

  // Fetch orders on mount
  useEffect(() => {
    if (currentUser) {
      fetchOrders();
    }
  }, [currentUser]);

  const fetchOrders = async () => {
    if (!currentUser) return;
    setLoadingOrders(true);
    try {
      const res = await fetch(`/api/orders/user/${currentUser.id}`);
      if (res.ok) {
        const data = await res.json();
        // Sort newest first
        data.sort((a: Order, b: Order) => new Date(b.date).getTime() - new Date(a.date).getTime());
        setOrders(data);
      }
    } catch (e) {
      addToast('Error loading order history.', 'error');
    } finally {
      setLoadingOrders(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id, name: profileName, email: profileEmail })
      });

      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.user);
        addToast('Profile updated successfully!', 'success');
      } else {
        const data = await res.json();
        addToast(data.error || 'Failed to update profile.', 'error');
      }
    } catch (err) {
      addToast('Connection error.', 'error');
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    
    // validation
    if (!newAddr.name || !newAddr.street || !newAddr.city || !newAddr.state || !newAddr.zip || !newAddr.phone) {
      addToast('All address fields are required.', 'error');
      return;
    }

    try {
      const res = await fetch('/api/auth/address', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id, address: newAddr })
      });

      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.user);
        addToast('New address saved!', 'success');
        setShowAddAddrForm(false);
        setNewAddr({ name: '', street: '', city: '', state: '', zip: '', phone: '', isDefault: false });
      }
    } catch (err) {
      addToast('Error saving address.', 'error');
    }
  };

  const handleDeleteAddress = async (addressId: string) => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/auth/address?userId=${currentUser.id}&addressId=${addressId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.user);
        addToast('Address deleted.', 'success');
      }
    } catch (e) {
      addToast('Could not delete address.', 'error');
    }
  };

  const triggerTracking = async (order: Order) => {
    try {
      const res = await fetch(`/api/orders/${order.id}/track`);
      if (res.ok) {
        const data = await res.json();
        setSelectedTrackOrder(data.order);
        setTrackingDetails(data.updates);
      }
    } catch (err) {
      addToast('Could not retrieve tracking details.', 'error');
    }
  };

  const handleReturnRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showReturnModal || !returnReason.trim()) return;

    try {
      const res = await fetch(`/api/orders/${showReturnModal}/return`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: returnReason })
      });

      if (res.ok) {
        addToast('Return & refund request submitted successfully!', 'success');
        setShowReturnModal(null);
        setReturnReason('');
        fetchOrders(); // reload
      } else {
        addToast('Failed to submit return request.', 'error');
      }
    } catch (err) {
      addToast('Connection error.', 'error');
    }
  };

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto text-center py-16 px-4">
        <ShieldAlert className="h-12 w-12 text-neutral-400 mx-auto" />
        <h2 className="text-base font-bold text-neutral-900 uppercase mt-4">Access Denied</h2>
        <p className="text-xs text-neutral-500 mt-1">Please log in to access your profile account dashboard.</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* Navigation Sidebar */}
        <div className="md:col-span-1 bg-neutral-50 border border-neutral-200/80 p-5 rounded-lg h-fit space-y-4">
          <div className="flex items-center gap-2.5 pb-4 border-b border-neutral-200">
            <div className="h-10 w-10 rounded-full bg-neutral-950 text-white flex items-center justify-center font-bold text-sm">
              {currentUser.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-sm font-bold text-neutral-900 truncate max-w-[140px]">{currentUser.name}</h2>
              <p className="text-[10px] text-neutral-400 font-mono mt-0.5 capitalize">{currentUser.role} Account</p>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <button
              onClick={() => { setActiveTab('info'); setSelectedTrackOrder(null); }}
              className={`w-full text-left p-2.5 rounded text-xs font-semibold uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-colors ${activeTab === 'info' && !selectedTrackOrder ? 'bg-neutral-900 text-white' : 'text-neutral-600 hover:bg-neutral-150/60'}`}
            >
              <UserIcon className="h-4 w-4" />
              <span>Personal Details</span>
            </button>

            <button
              onClick={() => { setActiveTab('address'); setSelectedTrackOrder(null); }}
              className={`w-full text-left p-2.5 rounded text-xs font-semibold uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-colors ${activeTab === 'address' && !selectedTrackOrder ? 'bg-neutral-900 text-white' : 'text-neutral-600 hover:bg-neutral-150/60'}`}
            >
              <MapPin className="h-4 w-4" />
              <span>Address Ledger</span>
            </button>

            <button
              onClick={() => { setActiveTab('orders'); setSelectedTrackOrder(null); }}
              className={`w-full text-left p-2.5 rounded text-xs font-semibold uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-colors ${activeTab === 'orders' || selectedTrackOrder ? 'bg-neutral-900 text-white' : 'text-neutral-600 hover:bg-neutral-150/60'}`}
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Order History</span>
            </button>
          </div>
        </div>

        {/* Dynamic Display Area */}
        <div className="md:col-span-3 bg-white border border-neutral-100 rounded-lg p-6 md:p-8 min-h-[400px]">
          
          {/* TRACK ORDER OVERLAY VIEW */}
          {selectedTrackOrder ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-neutral-150 pb-4">
                <div>
                  <button 
                    onClick={() => setSelectedTrackOrder(null)}
                    className="text-xs text-neutral-400 hover:text-neutral-950 underline mb-2 cursor-pointer inline-block"
                  >
                    ← Back to Orders
                  </button>
                  <h2 className="text-base font-bold text-neutral-900 uppercase tracking-wide">Tracking Order #{selectedTrackOrder.id}</h2>
                  <p className="text-xs text-neutral-400 font-light mt-0.5">Estimated delivery: 3-5 Business Days</p>
                </div>
                <div className="text-right">
                  <span className="bg-neutral-900 text-white text-[10px] font-mono px-2.5 py-1 uppercase font-semibold">
                    {selectedTrackOrder.status}
                  </span>
                </div>
              </div>

              {/* Progress timeline */}
              <div className="space-y-6 max-w-xl pl-4 py-4 relative border-l border-neutral-200">
                {trackingDetails.map((upd, idx) => (
                  <div key={idx} className="relative">
                    {/* Circle icon marker */}
                    <div className="absolute -left-[25px] top-1 h-4 w-4 rounded-full border-2 border-white flex items-center justify-center shadow bg-neutral-900">
                      <Check className="h-2.5 w-2.5 text-white" />
                    </div>
                    <div className="pl-4">
                      <h3 className="text-xs font-bold text-neutral-900">{upd.status}</h3>
                      <p className="text-xs text-neutral-500 font-light mt-0.5">{upd.desc}</p>
                      <span className="text-[10px] font-mono text-neutral-400 block mt-1">
                        {new Date(upd.date).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <>
              {/* TAB 1: INFO EDITING */}
              {activeTab === 'info' && (
                <div className="max-w-lg space-y-6">
                  <div>
                    <h2 className="text-base font-bold text-neutral-900 uppercase tracking-wide pb-2 border-b border-neutral-100">Profile Details</h2>
                    <p className="text-xs text-neutral-400 font-light mt-1">Update your name or credentials at any time.</p>
                  </div>

                  <form onSubmit={handleUpdateProfile} className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-mono uppercase text-neutral-500 tracking-wider mb-1 font-semibold">Full Name</label>
                      <input
                        type="text"
                        required
                        value={profileName}
                        onChange={(e) => setProfileName(e.target.value)}
                        className="w-full bg-neutral-50 border border-neutral-250 text-neutral-800 text-xs px-3.5 py-2.5 rounded focus:outline-none focus:ring-1 focus:ring-neutral-900"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono uppercase text-neutral-500 tracking-wider mb-1 font-semibold">Email Address</label>
                      <input
                        type="email"
                        required
                        value={profileEmail}
                        onChange={(e) => setProfileEmail(e.target.value)}
                        className="w-full bg-neutral-50 border border-neutral-250 text-neutral-800 text-xs px-3.5 py-2.5 rounded focus:outline-none focus:ring-1 focus:ring-neutral-900"
                      />
                    </div>

                    <button
                      type="submit"
                      className="bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold uppercase tracking-wider px-6 py-2.5 rounded transition-all cursor-pointer"
                    >
                      Save Changes
                    </button>
                  </form>
                </div>
              )}

              {/* TAB 2: ADDRESS MANAGEMENT */}
              {activeTab === 'address' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b border-neutral-100 pb-2">
                    <div>
                      <h2 className="text-base font-bold text-neutral-900 uppercase tracking-wide">Saved Addresses</h2>
                      <p className="text-xs text-neutral-400 font-light mt-1">Manage delivery locations for quick checkout.</p>
                    </div>
                    {!showAddAddrForm && (
                      <button
                        onClick={() => setShowAddAddrForm(true)}
                        className="bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold uppercase tracking-wider px-3.5 py-2 rounded flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add New</span>
                      </button>
                    )}
                  </div>

                  {showAddAddrForm ? (
                    <form onSubmit={handleAddAddress} className="space-y-4 max-w-xl bg-neutral-550 border border-neutral-100/80 p-5 rounded-md">
                      <h3 className="text-xs font-bold text-neutral-850 uppercase tracking-wide mb-3">Address Form</h3>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[9px] font-mono uppercase text-neutral-500 tracking-wider mb-1">Receiver Name</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Jane Doe"
                            value={newAddr.name}
                            onChange={(e) => setNewAddr({ ...newAddr, name: e.target.value })}
                            className="w-full bg-white border border-neutral-300 text-neutral-800 text-xs px-3 py-2 rounded focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-mono uppercase text-neutral-500 tracking-wider mb-1">Phone Number</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. 555-0199"
                            value={newAddr.phone}
                            onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                            className="w-full bg-white border border-neutral-300 text-neutral-800 text-xs px-3 py-2 rounded focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[9px] font-mono uppercase text-neutral-500 tracking-wider mb-1">Street Address</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. 742 Evergreen Terrace"
                          value={newAddr.street}
                          onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })}
                          className="w-full bg-white border border-neutral-300 text-neutral-800 text-xs px-3 py-2 rounded focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-[9px] font-mono uppercase text-neutral-500 tracking-wider mb-1">City</label>
                          <input
                            type="text"
                            required
                            placeholder="Springfield"
                            value={newAddr.city}
                            onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                            className="w-full bg-white border border-neutral-300 text-neutral-800 text-xs px-3 py-2 rounded focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-mono uppercase text-neutral-500 tracking-wider mb-1">State</label>
                          <input
                            type="text"
                            required
                            placeholder="IL"
                            value={newAddr.state}
                            onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                            className="w-full bg-white border border-neutral-300 text-neutral-800 text-xs px-3 py-2 rounded focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-mono uppercase text-neutral-500 tracking-wider mb-1">ZIP Code</label>
                          <input
                            type="text"
                            required
                            placeholder="62704"
                            value={newAddr.zip}
                            onChange={(e) => setNewAddr({ ...newAddr, zip: e.target.value })}
                            className="w-full bg-white border border-neutral-300 text-neutral-800 text-xs px-3 py-2 rounded focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-1.5">
                        <input
                          type="checkbox"
                          id="isDefault"
                          checked={newAddr.isDefault}
                          onChange={(e) => setNewAddr({ ...newAddr, isDefault: e.target.checked })}
                          className="h-3.5 w-3.5 text-neutral-900 border-neutral-300 rounded"
                        />
                        <label htmlFor="isDefault" className="text-xs text-neutral-600 font-light">Set as default shipping address</label>
                      </div>

                      <div className="flex gap-2.5 pt-2">
                        <button
                          type="submit"
                          className="bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold uppercase tracking-wider px-5 py-2 rounded cursor-pointer"
                        >
                          Save Address
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowAddAddrForm(false)}
                          className="bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-xs font-semibold uppercase tracking-wider px-5 py-2 rounded cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {currentUser.addresses && currentUser.addresses.length > 0 ? (
                        currentUser.addresses.map(a => (
                          <div key={a.id} className={`p-4 border rounded-lg flex flex-col justify-between ${a.isDefault ? 'border-neutral-900 bg-neutral-50/40' : 'border-neutral-200 bg-white'}`}>
                            <div>
                              <div className="flex items-center gap-1.5">
                                <h3 className="text-sm font-bold text-neutral-900">{a.name}</h3>
                                {a.isDefault && <span className="bg-neutral-900 text-white text-[8px] font-mono uppercase px-1.5 py-0.5 rounded-sm">Default</span>}
                              </div>
                              <p className="text-xs text-neutral-500 font-light mt-2">{a.street}</p>
                              <p className="text-xs text-neutral-500 font-light">{a.city}, {a.state} {a.zip}</p>
                              <p className="text-[10px] text-neutral-400 font-mono mt-1.5">Phone: {a.phone}</p>
                            </div>
                            
                            <div className="pt-4 border-t border-neutral-100/80 mt-4 flex justify-end">
                              <button
                                onClick={() => handleDeleteAddress(a.id)}
                                className="text-rose-600 hover:text-rose-800 text-xs font-medium cursor-pointer flex items-center gap-1"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>Delete</span>
                              </button>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="sm:col-span-2 text-center py-8 border-2 border-dashed border-neutral-200 rounded-lg">
                          <p className="text-xs text-neutral-400 font-light">No saved addresses found. Add one to expedite checkouts!</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: ORDER HISTORY */}
              {activeTab === 'orders' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-base font-bold text-neutral-900 uppercase tracking-wide pb-2 border-b border-neutral-100">Order Logs</h2>
                    <p className="text-xs text-neutral-400 font-light mt-1">Review historic or active invoices and shipping states.</p>
                  </div>

                  {loadingOrders ? (
                    <div className="py-12 text-center text-xs text-neutral-400 font-light">Loading orders...</div>
                  ) : orders.length > 0 ? (
                    <div className="space-y-4">
                      {orders.map(o => (
                        <div key={o.id} className="border border-neutral-200 rounded-lg overflow-hidden bg-white">
                          
                          {/* Invoice top summary bar */}
                          <div className="bg-neutral-50 px-4 py-3 border-b border-neutral-200 flex flex-wrap justify-between items-center gap-2">
                            <div className="flex gap-4">
                              <div>
                                <span className="text-[10px] text-neutral-400 font-mono block">ORDER DATE</span>
                                <span className="text-xs font-semibold text-neutral-700">
                                  {new Date(o.date).toLocaleDateString([], { dateStyle: 'medium' })}
                                </span>
                              </div>
                              <div>
                                <span className="text-[10px] text-neutral-400 font-mono block">ORDER ID</span>
                                <span className="text-xs font-mono font-bold text-neutral-950">#{o.id}</span>
                              </div>
                              <div>
                                <span className="text-[10px] text-neutral-400 font-mono block">TOTAL AMOUNT</span>
                                <span className="text-xs font-mono font-bold text-neutral-900">Rs. {o.total.toFixed(2)}</span>
                              </div>
                            </div>
                            <div>
                              <span className={`text-[10px] uppercase font-mono px-2.5 py-1 font-semibold rounded-full ${
                                o.status === 'Delivered' ? 'bg-emerald-50 text-emerald-800 border border-emerald-100' :
                                o.status === 'Shipped' ? 'bg-indigo-50 text-indigo-800 border border-indigo-100' :
                                'bg-amber-50 text-amber-800 border border-amber-100'
                              }`}>
                                {o.status}
                              </span>
                            </div>
                          </div>

                          {/* Items listing */}
                          <div className="p-4 divide-y divide-neutral-100">
                            {o.items.map((item, idx) => (
                              <div key={idx} className="py-3 flex gap-4 items-center justify-between first:pt-0 last:pb-0">
                                <div className="flex gap-3 items-center">
                                  <img
                                    src={item.image}
                                    alt={item.name}
                                    className="h-12 w-9 object-cover rounded border border-neutral-150"
                                    referrerPolicy="no-referrer"
                                  />
                                  <div>
                                    <h4 className="text-xs font-bold text-neutral-900 leading-tight">{item.name}</h4>
                                    <p className="text-[10px] text-neutral-500 font-light mt-0.5">
                                      Size: {item.size} | Color: {item.color} | Qty: {item.quantity}
                                    </p>
                                  </div>
                                </div>
                                <span className="text-xs font-mono font-semibold text-neutral-800">Rs. {item.price.toFixed(2)}</span>
                              </div>
                            ))}
                          </div>

                          {/* Action footer */}
                          <div className="bg-neutral-50/50 px-4 py-3 border-t border-neutral-100 flex justify-between items-center flex-wrap gap-2">
                            <p className="text-[10px] text-neutral-400">Paid via {o.paymentMethod}</p>
                            <div className="flex gap-3">
                              {o.status !== 'Delivered' && (
                                <button
                                  onClick={() => triggerTracking(o)}
                                  className="bg-neutral-900 hover:bg-neutral-800 text-white text-[10px] font-semibold uppercase tracking-wider px-3.5 py-2 rounded-sm cursor-pointer flex items-center gap-1.5"
                                >
                                  <Truck className="h-3.5 w-3.5" />
                                  <span>Track Package</span>
                                </button>
                              )}

                              {o.status === 'Delivered' && (
                                <>
                                  {o.returnRequest ? (
                                    <span className="text-xs font-semibold text-neutral-500 border border-neutral-200 bg-neutral-100 px-3.5 py-2 rounded-sm">
                                      Return request: <span className="capitalize text-neutral-800">{o.returnRequest.status}</span>
                                    </span>
                                  ) : (
                                    <button
                                      onClick={() => setShowReturnModal(o.id)}
                                      className="border border-neutral-300 text-neutral-700 hover:bg-neutral-100 text-[10px] font-semibold uppercase tracking-wider px-3.5 py-2 rounded-sm cursor-pointer"
                                    >
                                      Return/Refund
                                    </button>
                                  )}
                                </>
                              )}
                            </div>
                          </div>

                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 border-2 border-dashed border-neutral-150 rounded-lg">
                      <p className="text-xs text-neutral-400 font-light">You haven't placed any orders yet.</p>
                    </div>
                  )}
                </div>
              )}
            </>
          )}

        </div>

      </div>

      {/* RETURN MODAL OVERLAY */}
      {showReturnModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <form onSubmit={handleReturnRequest} className="bg-white rounded-lg shadow-2xl max-w-md w-full border border-neutral-100 p-6 space-y-4">
            <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wide">Request Order Return</h3>
            <p className="text-xs text-neutral-500 font-light">
              You are requesting a return for Order #{showReturnModal}. Please state the reason for our audit team. Returns require 24-48 hours to inspect.
            </p>

            <div>
              <label className="block text-[10px] font-mono uppercase text-neutral-500 tracking-wider mb-1">Reason for Return *</label>
              <textarea
                required
                rows={3}
                placeholder="e.g. Size runs slightly larger than expected, would like a replacement."
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-300 text-neutral-800 text-xs px-3 py-2 rounded focus:outline-none focus:ring-1 focus:ring-neutral-900"
              ></textarea>
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <button
                type="submit"
                className="bg-neutral-950 text-white text-xs font-semibold px-4 py-2 rounded hover:bg-neutral-800 cursor-pointer"
              >
                Submit Request
              </button>
              <button
                type="button"
                onClick={() => { setShowReturnModal(null); setReturnReason(''); }}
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
