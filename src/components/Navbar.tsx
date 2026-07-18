import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ShoppingCart, Heart, User, Sparkles, HelpCircle, LayoutDashboard, Search, Menu, X, LogOut, ChevronDown } from 'lucide-react';

interface NavbarProps {
  currentView: string;
  setView: (view: string, params?: any) => void;
  onSearch: (query: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, setView, onSearch }) => {
  const { currentUser, setCurrentUser, cart, wishlist, addToast } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [searchVal, setSearchVal] = useState('');

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('uc_user');
    setUserDropdownOpen(false);
    setView('home');
    addToast('Logged out successfully.', 'info');
  };

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchVal);
    setView('shop');
    setMobileMenuOpen(false);
  };

  return (
    <nav id="navbar" className="sticky top-0 z-40 bg-white border-b border-neutral-100 backdrop-blur-md bg-opacity-90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          {/* Logo */}
          <div className="flex items-center gap-8">
            <button 
              onClick={() => { setView('home'); setSearchVal(''); }} 
              className="flex items-center gap-2 font-sans font-bold text-xl tracking-tight text-neutral-900 focus:outline-none cursor-pointer"
            >
              <span className="bg-neutral-900 text-white px-2.5 py-1 rounded-sm text-sm tracking-wider font-mono">UC</span>
              <span>URBAN CART</span>
            </button>
          </div>

          {/* Search bar & Icons */}
          <div className="hidden md:flex items-center gap-6 flex-1 max-w-md mx-8">
            <form onSubmit={submitSearch} className="relative w-full">
              <input
                type="text"
                placeholder="Search premium apparel..."
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-200 text-neutral-800 text-xs px-3.5 py-2 pl-9 rounded-md focus:outline-none focus:ring-1 focus:ring-neutral-900 focus:border-neutral-900 transition-all font-sans"
              />
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-neutral-400" />
            </form>
          </div>

          <div className="hidden md:flex items-center gap-5">
            {/* AI Personal Stylist Launcher */}
            <button 
              onClick={() => setView('support', { tab: 'stylist' })}
              className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200/60 px-3 py-1.5 rounded-full hover:bg-amber-100/80 transition-all cursor-pointer animate-pulse"
            >
              <Sparkles className="h-3 w-3 fill-amber-600 text-amber-600" />
              <span>AI Stylist</span>
            </button>

            {/* Help / FAQ */}
            <button 
              onClick={() => setView('support', { tab: 'faq' })}
              className="text-neutral-500 hover:text-neutral-900 transition-colors relative cursor-pointer"
              title="FAQ & Help Center"
            >
              <HelpCircle className="h-5 w-5" />
            </button>

            {/* Wishlist */}
            <button 
              onClick={() => setView('wishlist')}
              className="text-neutral-500 hover:text-neutral-900 transition-colors relative cursor-pointer"
              title="Wishlist"
            >
              <Heart className="h-5 w-5" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-neutral-900 text-white font-mono text-[9px] h-4 w-4 rounded-full flex items-center justify-center font-bold">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Cart */}
            <button 
              onClick={() => setView('cart')}
              className="text-neutral-500 hover:text-neutral-900 transition-colors relative cursor-pointer"
              title="Shopping Cart"
            >
              <ShoppingCart className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-neutral-900 text-white font-mono text-[9px] h-4 w-4 rounded-full flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </button>

            {/* User Dropdown */}
            <div className="relative">
              {currentUser ? (
                <div>
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-1.5 text-neutral-700 hover:text-neutral-900 font-medium text-sm transition-colors focus:outline-none cursor-pointer"
                  >
                    <div className="h-7 w-7 rounded-full bg-neutral-950 text-white font-mono font-bold text-xs flex items-center justify-center border border-neutral-800">
                      {currentUser.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="max-w-[80px] truncate">{currentUser.name.split(' ')[0]}</span>
                    <ChevronDown className={`h-3 w-3 text-neutral-400 transition-transform ${userDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-52 bg-white rounded-md shadow-xl border border-neutral-100 py-1.5 z-50">
                      <div className="px-4 py-2 border-b border-neutral-100">
                        <p className="text-xs text-neutral-400 font-mono">Signed in as</p>
                        <p className="text-sm font-medium text-neutral-800 truncate">{currentUser.email}</p>
                      </div>
                      
                      <button 
                        onClick={() => { setView('profile'); setUserDropdownOpen(false); }}
                        className="w-full text-left px-4 py-2 text-sm text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900 cursor-pointer flex items-center gap-2"
                      >
                        <User className="h-4 w-4" /> My Profile
                      </button>

                      <button 
                        onClick={() => { setView('orders'); setUserDropdownOpen(false); }}
                        className="w-full text-left px-4 py-2 text-sm text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900 cursor-pointer flex items-center gap-2"
                      >
                        <ShoppingCart className="h-4 w-4" /> My Orders
                      </button>

                      {currentUser.role === 'admin' && (
                        <button 
                          onClick={() => { setView('admin'); setUserDropdownOpen(false); }}
                          className="w-full text-left px-4 py-2 text-sm text-amber-700 hover:bg-amber-50 hover:text-amber-800 font-medium cursor-pointer flex items-center gap-2 border-t border-b border-amber-100/50 my-1"
                        >
                          <LayoutDashboard className="h-4 w-4" /> Admin Dashboard
                        </button>
                      )}

                      <button 
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 cursor-pointer flex items-center gap-2"
                      >
                        <LogOut className="h-4 w-4" /> Log Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button 
                  onClick={() => setView('login')}
                  className="flex items-center gap-1 text-xs font-semibold tracking-wider uppercase bg-neutral-950 text-white px-4 py-2 rounded-sm hover:bg-neutral-800 transition-all cursor-pointer"
                >
                  <User className="h-3.5 w-3.5" />
                  <span>Login</span>
                </button>
              )}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center gap-3">
            {/* Wishlist */}
            <button onClick={() => setView('wishlist')} className="text-neutral-500 relative">
              <Heart className="h-5 w-5" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-neutral-900 text-white text-[8px] h-3.5 w-3.5 rounded-full flex items-center justify-center font-bold">
                  {wishlist.length}
                </span>
              )}
            </button>
            {/* Cart */}
            <button onClick={() => setView('cart')} className="text-neutral-500 relative">
              <ShoppingCart className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-neutral-900 text-white text-[8px] h-3.5 w-3.5 rounded-full flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-neutral-500 hover:text-neutral-900"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-neutral-100 px-4 pt-2 pb-4 space-y-4">
          <form onSubmit={submitSearch} className="relative w-full">
            <input
              type="text"
              placeholder="Search apparel..."
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              className="w-full bg-neutral-50 border border-neutral-200 text-neutral-800 text-xs px-3 py-2 pl-9 rounded-md focus:outline-none"
            />
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-neutral-400" />
          </form>

          <div className="flex flex-col gap-3.5 text-sm font-medium">
            <div className="pt-1 flex flex-col gap-3.5">
              <button 
                onClick={() => { setView('support', { tab: 'stylist' }); setMobileMenuOpen(false); }}
                className="text-left py-1 text-amber-700 flex items-center gap-1.5"
              >
                <Sparkles className="h-4 w-4 text-amber-500 fill-amber-500" /> AI Personal Stylist
              </button>
              <button 
                onClick={() => { setView('support', { tab: 'faq' }); setMobileMenuOpen(false); }}
                className="text-left py-1 hover:text-neutral-900"
              >
                Help & FAQs
              </button>
              
              {currentUser ? (
                <>
                  <button 
                    onClick={() => { setView('profile'); setMobileMenuOpen(false); }}
                    className="text-left py-1 hover:text-neutral-900"
                  >
                    My Profile
                  </button>
                  <button 
                    onClick={() => { setView('orders'); setMobileMenuOpen(false); }}
                    className="text-left py-1 hover:text-neutral-900"
                  >
                    My Orders
                  </button>
                  {currentUser.role === 'admin' && (
                    <button 
                      onClick={() => { setView('admin'); setMobileMenuOpen(false); }}
                      className="text-left py-1 text-amber-700 font-semibold"
                    >
                      Admin Cockpit
                    </button>
                  )}
                  <button 
                    onClick={handleLogout}
                    className="text-left py-1 text-rose-600 font-medium"
                  >
                    Logout ({currentUser.name})
                  </button>
                </>
              ) : (
                <button 
                  onClick={() => { setView('login'); setMobileMenuOpen(false); }}
                  className="w-full text-center bg-neutral-950 text-white py-2 rounded-sm text-xs font-semibold uppercase tracking-wider"
                >
                  Login / Register
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};
