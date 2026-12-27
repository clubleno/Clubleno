import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Palette,
  Package,
  ShoppingCart,
  Tag,
  Settings,
  ExternalLink,
  AlertTriangle,
  IndianRupee,
  Clock,
  Shield,
  Menu,
  X,
  LogOut,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { RBAC_ROLES } from '../../data/initialData';
import { formatPrice } from '../../utils/formatters';
import {
  checkBackendHealth,
  getStoredAuth,
  setStoredAuth,
} from '../../services/apiAdapter';
import AdminLogin from './AdminLogin';
import ContentManager from './ContentManager';
import CatalogManager from './CatalogManager';
import OrderManager from './OrderManager';
import PromotionsAndSettings from './PromotionsAndSettings';

const NAV_TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'content', label: 'Visual Page & CMS', icon: Palette },
  { id: 'catalog', label: 'Catalog & Inventory', icon: Package },
  { id: 'orders', label: 'Orders & Fulfillment', icon: ShoppingCart },
  { id: 'promotions', label: 'Coupons & Flash Sales', icon: Tag },
  { id: 'settings', label: 'Store Settings & RBAC', icon: Settings },
];

export default function AdminDashboard() {
  const { store, setViewMode, adminRole, setAdminRole, showToast } = useStore();
  const [backendOnline, setBackendOnline] = useState(false);
  const [checkingApi, setCheckingApi] = useState(true);
  const [auth, setAuth] = useState(() => getStoredAuth());
  const [localBypass, setLocalBypass] = useState(false);

  useEffect(() => {
    let active = true;
    checkBackendHealth().then((ok) => {
      if (!active) return;
      setBackendOnline(ok);
      setCheckingApi(false);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    checkBackendHealth().then((ok) => {
      setBackendOnline(ok);
      if (!ok) setLocalBypass(true);
    });
  }, []);

  useEffect(() => {
    if (auth?.user?.role) {
      setAdminRole(auth.user.role);
    }
  }, [auth, setAdminRole]);

  const roleInfo = RBAC_ROLES[adminRole] || RBAC_ROLES.super_admin;
  const allowedTabs = NAV_TABS.filter((t) => roleInfo.permissions.includes(t.id));

  const [activeTab, setActiveTab] = useState(allowedTabs[0]?.id || 'overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!roleInfo.permissions.includes(activeTab)) {
      setActiveTab(roleInfo.permissions[0]);
    }
  }, [adminRole, activeTab, roleInfo.permissions]);

  if (checkingApi) {
    return (
      <div className="min-h-screen bg-leno-black text-white flex items-center justify-center p-6">
        <p className="text-sm font-semibold animate-pulse">
          Connecting to Club Leno API...
        </p>
      </div>
    );
  }

  // Require JWT sign-in when backend is live and user hasn't signed in or bypassed
  if (backendOnline && !auth && !localBypass) {
    return (
      <AdminLogin
        backendOnline={backendOnline}
        onSuccess={(data) => {
          setAuth(data);
          setAdminRole(data.user.role);
          showToast(`Signed in as ${data.user.name} (${data.user.role})`);
        }}
        onOfflineBypass={() => setLocalBypass(true)}
        onBackToStore={() => setViewMode('storefront')}
      />
    );
  }

  const handleLogout = () => {
    setStoredAuth(null);
    setAuth(null);
    setLocalBypass(false);
    showToast('Signed out of Admin CMS', 'info');
  };

  const totalRevenue = store.orders
    .filter((o) => o.status !== 'Cancelled' && o.status !== 'RTO')
    .reduce((sum, o) => sum + Number(o.total || 0), 0);
  const lowStockItems = store.products.filter(
    (p) => p.stock <= Number(store.settings.lowStockThreshold || 10)
  );
  const pendingCod = store.orders.filter((o) => o.status === 'COD Pending').length;

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-leno-black text-white">
      <div className="p-5 border-b border-neutral-800 flex items-center justify-between">
        <div>
          <img src="/logos/logo-white.png" alt="Club Leno Admin" className="h-7 w-auto" />
          <div className="flex items-center gap-1.5 mt-2">
            {backendOnline && auth ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400">
                <Wifi className="w-3 h-3" /> API Synced ({auth.user.email})
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-400">
                <WifiOff className="w-3 h-3" /> Local CMS Mode
              </span>
            )}
          </div>
        </div>
        <button
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg hover:bg-white/10"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Role Switcher (locked to JWT role when signed into live API) */}
      <div className="p-4 border-b border-neutral-800">
        <label className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1.5">
          <Shield className="w-3.5 h-3.5 text-leno-red" />
          Active Role (RBAC)
        </label>
        <select
          value={adminRole}
          disabled={Boolean(backendOnline && auth)}
          onChange={(e) => setAdminRole(e.target.value)}
          className="w-full bg-neutral-900 border border-neutral-700 disabled:opacity-75 text-xs font-semibold rounded-xl px-3 py-2 text-white focus:outline-none focus:border-leno-red"
        >
          {Object.entries(RBAC_ROLES).map(([key, r]) => (
            <option key={key} value={key}>
              {r.label}
            </option>
          ))}
        </select>
        <p className="text-[11px] text-neutral-400 mt-1.5 leading-snug">{roleInfo.description}</p>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {allowedTabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                isActive
                  ? 'bg-leno-red text-white shadow'
                  : 'text-neutral-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <tab.icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-neutral-800 space-y-2">
        <button
          onClick={() => setViewMode('storefront')}
          className="w-full py-2.5 px-4 rounded-xl bg-white text-neutral-950 hover:bg-neutral-100 text-xs font-bold flex items-center justify-center gap-2 transition"
        >
          <ExternalLink className="w-3.5 h-3.5 text-leno-red" />
          Live Storefront Preview
        </button>
        {auth && (
          <button
            onClick={handleLogout}
            className="w-full py-2 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-neutral-300 text-xs font-semibold flex items-center justify-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-neutral-100">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10 w-72 max-w-[85vw] h-full">
            <SidebarContent />
          </div>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white border-b border-neutral-200 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg hover:bg-neutral-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-neutral-950">
                {NAV_TABS.find((t) => t.id === activeTab)?.label}
              </h1>
              <p className="text-[11px] text-neutral-500 hidden sm:block">
                All edits sync live to your Club Leno storefront & database without touching code
              </p>
            </div>
          </div>

          <button
            onClick={() => setViewMode('storefront')}
            className="inline-flex items-center gap-1.5 bg-leno-red hover:bg-leno-redDark text-white text-xs font-bold px-3.5 py-2 rounded-xl transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            View Live Store
          </button>
        </header>

        <main className="p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-6">
          {activeTab === 'overview' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    label: 'Gross Revenue (INR)',
                    value: formatPrice(totalRevenue, 'INR'),
                    sub: `${store.orders.length} total orders`,
                    icon: IndianRupee,
                    accent: 'text-emerald-700 bg-emerald-50',
                  },
                  {
                    label: 'Active Catalog SKUs',
                    value: store.products.length,
                    sub: `${store.products.filter((p) => p.customizable).length} customizable`,
                    icon: Package,
                    accent: 'text-blue-700 bg-blue-50',
                  },
                  {
                    label: 'COD Pending Orders',
                    value: pendingCod,
                    sub: 'Verify before dispatch',
                    icon: Clock,
                    accent: 'text-amber-700 bg-amber-50',
                  },
                  {
                    label: 'Low-Stock Alerts',
                    value: lowStockItems.length,
                    sub: `Threshold ≤ ${store.settings.lowStockThreshold} units`,
                    icon: AlertTriangle,
                    accent: 'text-leno-red bg-red-50',
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="bg-white rounded-2xl border border-neutral-200 p-5 flex items-start justify-between"
                  >
                    <div>
                      <p className="text-xs font-semibold text-neutral-500">{kpi.label}</p>
                      <p className="text-2xl font-extrabold text-neutral-950 mt-1">{kpi.value}</p>
                      <p className="text-[11px] text-neutral-500 mt-1">{kpi.sub}</p>
                    </div>
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${kpi.accent}`}>
                      <kpi.icon className="w-5 h-5" />
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid lg:grid-cols-2 gap-5">
                <div className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-3">
                  <h2 className="font-bold text-sm text-neutral-900">Recent Orders</h2>
                  <div className="divide-y divide-neutral-100">
                    {store.orders.slice(0, 4).map((o) => (
                      <div key={o.id} className="py-2.5 flex items-center justify-between text-xs">
                        <div>
                          <p className="font-bold text-neutral-900">
                            {o.id} • {o.customer.name}
                          </p>
                          <p className="text-neutral-500">
                            {o.customer.city} • {o.paymentMethod}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">{formatPrice(o.total, 'INR')}</p>
                          <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-neutral-100 text-neutral-700">
                            {o.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-bold text-leno-red hover:underline"
                  >
                    Manage all orders & GST invoices →
                  </button>
                </div>

                <div className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-3">
                  <h2 className="font-bold text-sm text-neutral-900">Low-Stock Inventory Watch</h2>
                  {lowStockItems.length === 0 ? (
                    <p className="text-xs text-emerald-700 font-medium">
                      All SKUs are comfortably above your low-stock threshold.
                    </p>
                  ) : (
                    <div className="divide-y divide-neutral-100">
                      {lowStockItems.map((p) => (
                        <div key={p.id} className="py-2.5 flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={p.image}
                              alt={p.name}
                              className="w-9 h-9 rounded-lg object-cover bg-neutral-100"
                            />
                            <div>
                              <p className="font-semibold text-neutral-900">{p.name}</p>
                              <p className="text-neutral-500 font-mono">{p.sku}</p>
                            </div>
                          </div>
                          <span className="px-2.5 py-1 rounded-full bg-red-50 text-leno-red font-bold">
                            {p.stock} left
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                  <button
                    onClick={() => setActiveTab('catalog')}
                    className="text-xs font-bold text-leno-red hover:underline"
                  >
                    Restock or import CSV in Catalog →
                  </button>
                </div>
              </div>
            </>
          )}

          {activeTab === 'content' && <ContentManager />}
          {activeTab === 'catalog' && <CatalogManager />}
          {activeTab === 'orders' && <OrderManager />}
          {(activeTab === 'promotions' || activeTab === 'settings') && (
            <PromotionsAndSettings mode={activeTab} />
          )}
        </main>
      </div>
    </div>
  );
}
