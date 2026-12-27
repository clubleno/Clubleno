import React, { useState } from 'react';
import {
  Search,
  ShoppingBag,
  Heart,
  Menu,
  X,
  LayoutDashboard,
  Globe,
  User,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { CURRENCIES } from '../../utils/formatters';
import { getCustomerAuth } from '../../services/apiAdapter';
import CustomerAccountModal from './CustomerAccountModal';

const NAV_CATEGORIES = [
  'All',
  'Oversized Tees',
  'Custom Tees',
  'Hoodies',
  'Crop Tops',
  'Accessories',
];

export default function Navbar() {
  const {
    currency,
    setCurrency,
    cartSummary,
    wishlist,
    setCartOpen,
    setViewMode,
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const customerAuth = getCustomerAuth();

  const handleNavClick = (cat) => {
    setActiveCategory(cat);
    setMobileMenuOpen(false);
    const el = document.getElementById('catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-neutral-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="h-14 sm:h-20 flex items-center justify-between gap-2">
          {/* Left: Mobile Menu + Brand Logo */}
          <div className="flex items-center gap-2 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 -ml-1 rounded-lg text-neutral-700 hover:bg-neutral-100 shrink-0"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center min-w-0"
            >
              <img
                src="/logos/logo-red.png"
                alt="CLUB LENO — The Customized Tees Shop"
                className="h-6 max-w-[135px] sm:h-9 sm:max-w-none w-auto object-contain"
              />
            </a>
          </div>

          {/* Center: Desktop Category Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV_CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => handleNavClick(cat)}
                  className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                    isActive
                      ? 'text-leno-red bg-red-50'
                      : 'text-neutral-700 hover:text-neutral-950 hover:bg-neutral-100'
                  }`}
                >
                  {cat === 'All' ? 'Shop All' : cat}
                </button>
              );
            })}
          </nav>

          {/* Right: Compact Mobile Actions */}
          <div className="flex items-center gap-0.5 sm:gap-2 shrink-0">
            {/* Multi-Currency Selector (Desktop/Tablet) */}
            <div className="hidden sm:flex items-center gap-1 bg-neutral-100 rounded-lg px-2 py-1.5 text-xs font-semibold text-neutral-700">
              <Globe className="w-3.5 h-3.5 text-neutral-500" />
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                aria-label="Select currency"
                className="bg-transparent focus:outline-none cursor-pointer"
              >
                {Object.keys(CURRENCIES).map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </div>

            {/* Search Toggle */}
            <button
              onClick={() => setSearchOpen((v) => !v)}
              className={`p-2 rounded-lg transition ${
                searchOpen ? 'bg-red-50 text-leno-red' : 'text-neutral-700 hover:bg-neutral-100'
              }`}
              aria-label="Search products"
            >
              {searchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
            </button>

            {/* Wishlist (Tablet/Desktop) */}
            <button
              onClick={() => handleNavClick('All')}
              className="relative hidden sm:inline-flex p-2 rounded-lg text-neutral-700 hover:bg-neutral-100 transition"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-leno-black text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Customer Account */}
            <button
              onClick={() => setAccountOpen(true)}
              className="relative p-2 rounded-lg text-neutral-700 hover:bg-neutral-100 transition"
              aria-label="Customer account"
            >
              <User className="w-5 h-5" />
              {customerAuth && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500" />
              )}
            </button>

            {/* Cart */}
            <button
              onClick={() => setCartOpen(true)}
              className="relative p-2 rounded-lg text-neutral-900 hover:bg-neutral-100 transition"
              aria-label="Open shopping cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartSummary.itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-leno-red text-white text-[10px] font-bold flex items-center justify-center">
                  {cartSummary.itemCount}
                </span>
              )}
            </button>

            {/* Admin CMS (hidden on narrow mobile; accessible inside mobile menu drawer) */}
            <button
              onClick={() => setViewMode('admin')}
              className="hidden sm:inline-flex items-center gap-1.5 bg-leno-black hover:bg-neutral-800 text-white text-xs font-semibold px-3 py-2 rounded-lg transition shadow-sm"
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-leno-red" />
              <span>Admin CMS</span>
            </button>
          </div>
        </div>

        {/* Responsive Expandable Search Bar */}
        {searchOpen && (
          <div className="pb-3 pt-2 border-t border-neutral-100">
            <div className="relative w-full max-w-xl mx-auto">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  const el = document.getElementById('catalog');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                placeholder="Search tees, hoodies, custom prints..."
                className="w-full pl-10 pr-10 py-2.5 text-base sm:text-sm bg-neutral-100 rounded-xl focus:bg-white focus:ring-2 focus:ring-leno-red/30 focus:outline-none border border-transparent focus:border-leno-red"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-neutral-400 hover:text-neutral-700"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col p-5 z-10">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-200">
              <img src="/logos/logo-red.png" alt="Club Leno" className="h-7 w-auto" />
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg hover:bg-neutral-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 flex-1 space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 px-3 mb-2">
                Shop Categories
              </p>
              {NAV_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => handleNavClick(cat)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                    activeCategory === cat
                      ? 'bg-red-50 text-leno-red font-semibold'
                      : 'text-neutral-800 hover:bg-neutral-100'
                  }`}
                >
                  {cat === 'All' ? 'Shop All Apparel' : cat}
                </button>
              ))}
            </div>

            <div className="pt-4 border-t border-neutral-200 space-y-3">
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-medium text-neutral-500">Currency</span>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="text-xs font-semibold bg-neutral-100 rounded-md px-2 py-1"
                >
                  {Object.entries(CURRENCIES).map(([code, c]) => (
                    <option key={code} value={code}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setAccountOpen(true);
                }}
                className="w-full py-2.5 px-4 rounded-xl border border-neutral-200 hover:bg-neutral-50 text-neutral-900 text-sm font-semibold flex items-center justify-center gap-2"
              >
                <User className="w-4 h-4 text-leno-red" />
                {customerAuth ? `${customerAuth.customer.name} (Orders)` : 'Sign In / My Orders'}
              </button>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setViewMode('admin');
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-leno-black text-white text-sm font-semibold flex items-center justify-center gap-2"
              >
                <LayoutDashboard className="w-4 h-4 text-leno-red" />
                Open Admin Dashboard
              </button>
            </div>
          </div>
        </div>
      )}
      <CustomerAccountModal
        open={accountOpen}
        onClose={() => setAccountOpen(false)}
        currency={currency}
      />
    </header>
  );
}
