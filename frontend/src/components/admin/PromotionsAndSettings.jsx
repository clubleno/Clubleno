import React, { useState } from 'react';
import { Plus, Trash2, Download, Upload, RotateCcw, ShieldCheck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { RBAC_ROLES } from '../../data/initialData';

export default function PromotionsAndSettings({ mode }) {
  const {
    store,
    saveCoupon,
    deleteCoupon,
    updateFlashSale,
    updateSettings,
    importFullStoreJson,
    resetDemoData,
    showToast,
  } = useStore();

  const [newCoupon, setNewCoupon] = useState({
    code: '',
    type: 'percentage',
    value: 10,
    minOrder: 999,
    expiry: '2027-03-31',
    description: '',
    active: true,
  });

  const handleAddCoupon = (e) => {
    e.preventDefault();
    if (!newCoupon.code.trim()) return;
    saveCoupon({
      ...newCoupon,
      code: newCoupon.code.trim().toUpperCase(),
      value: Number(newCoupon.value),
      minOrder: Number(newCoupon.minOrder),
      description:
        newCoupon.description.trim() ||
        `${newCoupon.type === 'flat' ? `₹${newCoupon.value}` : `${newCoupon.value}%`} off`,
    });
    setNewCoupon({
      code: '',
      type: 'percentage',
      value: 10,
      minOrder: 999,
      expiry: '2027-03-31',
      description: '',
      active: true,
    });
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'club-leno-store-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded full store JSON backup');
  };

  const handleImportJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        importFullStoreJson(JSON.parse(String(reader.result)));
      } catch {
        showToast('Invalid JSON backup file', 'info');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  if (mode === 'promotions') {
    return (
      <div className="space-y-6">
        {/* Flash Sale Scheduler */}
        <section className="bg-white rounded-2xl border border-neutral-200 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-base">Flash Sale Strip</h2>
              <p className="text-xs text-neutral-500">
                Highlight time-limited drops directly above your product catalog.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={store.flashSale.enabled}
                onChange={(e) => updateFlashSale({ enabled: e.target.checked })}
                className="accent-leno-red w-4 h-4"
              />
              Active
            </label>
          </div>
          <div className="grid sm:grid-cols-3 gap-3 text-xs">
            <div className="sm:col-span-2">
              <label className="block font-semibold mb-1">Sale Headline</label>
              <input
                type="text"
                value={store.flashSale.title}
                onChange={(e) => updateFlashSale({ title: e.target.value })}
                className="w-full px-3 py-2 border border-neutral-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Featured Coupon Code</label>
              <input
                type="text"
                value={store.flashSale.couponCode}
                onChange={(e) => updateFlashSale({ couponCode: e.target.value.toUpperCase() })}
                className="w-full px-3 py-2 border border-neutral-200 rounded-xl font-mono uppercase"
              />
            </div>
          </div>
        </section>

        {/* Create Coupon */}
        <section className="bg-white rounded-2xl border border-neutral-200 p-5 sm:p-6 space-y-4">
          <h2 className="font-bold text-base">Create Coupon Code (Percentage / Flat ₹ / BOGO)</h2>
          <form onSubmit={handleAddCoupon} className="grid sm:grid-cols-5 gap-3 text-xs">
            <input
              required
              type="text"
              value={newCoupon.code}
              onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value })}
              placeholder="Code (e.g. FESTIVE20)"
              className="px-3 py-2 border border-neutral-200 rounded-xl font-mono uppercase"
            />
            <select
              value={newCoupon.type}
              onChange={(e) => setNewCoupon({ ...newCoupon, type: e.target.value })}
              className="px-3 py-2 border border-neutral-200 rounded-xl bg-white"
            >
              <option value="percentage">Percentage (%)</option>
              <option value="flat">Flat Discount (₹)</option>
              <option value="bogo">BOGO (% off 2nd)</option>
            </select>
            <input
              type="number"
              min={1}
              value={newCoupon.value}
              onChange={(e) => setNewCoupon({ ...newCoupon, value: e.target.value })}
              placeholder="Value"
              className="px-3 py-2 border border-neutral-200 rounded-xl"
            />
            <input
              type="number"
              min={0}
              value={newCoupon.minOrder}
              onChange={(e) => setNewCoupon({ ...newCoupon, minOrder: e.target.value })}
              placeholder="Min Order (₹)"
              className="px-3 py-2 border border-neutral-200 rounded-xl"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 bg-leno-red hover:bg-leno-redDark text-white font-bold rounded-xl px-4 py-2"
            >
              <Plus className="w-3.5 h-3.5" /> Add Coupon
            </button>
          </form>

          <div className="divide-y divide-neutral-100 pt-2">
            {store.coupons.map((c) => (
              <div key={c.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <span className="font-mono font-extrabold text-sm bg-neutral-100 px-2.5 py-1 rounded-lg">
                    {c.code}
                  </span>
                  <span className="ml-2 text-neutral-600">{c.description}</span>
                  <span className="ml-2 text-neutral-400">Min ₹{c.minOrder}</span>
                </div>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={c.active}
                      onChange={(e) => saveCoupon({ ...c, active: e.target.checked })}
                      className="accent-leno-red"
                    />
                    Active
                  </label>
                  <button
                    onClick={() => deleteCoupon(c.id)}
                    className="p-1.5 text-neutral-400 hover:text-leno-red"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  // Settings & RBAC tab
  return (
    <div className="space-y-6">
      <section className="bg-white rounded-2xl border border-neutral-200 p-5 sm:p-6 space-y-4">
        <h2 className="font-bold text-base">Business, GST & Logistics Configuration</h2>
        <div className="grid sm:grid-cols-2 gap-3.5 text-xs">
          <div>
            <label className="block font-semibold mb-1">Brand Name</label>
            <input
              type="text"
              value={store.settings.brandName}
              onChange={(e) => updateSettings({ brandName: e.target.value })}
              className="w-full px-3 py-2 border border-neutral-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Seller GSTIN (Printed on Invoices)</label>
            <input
              type="text"
              value={store.settings.gstin}
              onChange={(e) => updateSettings({ gstin: e.target.value.toUpperCase() })}
              className="w-full px-3 py-2 border border-neutral-200 rounded-xl font-mono uppercase"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Support Email</label>
            <input
              type="email"
              value={store.settings.supportEmail}
              onChange={(e) => updateSettings({ supportEmail: e.target.value })}
              className="w-full px-3 py-2 border border-neutral-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Support Phone / WhatsApp</label>
            <input
              type="text"
              value={store.settings.supportPhone}
              onChange={(e) => updateSettings({ supportPhone: e.target.value })}
              className="w-full px-3 py-2 border border-neutral-200 rounded-xl"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-semibold mb-1">Warehouse / Return Address</label>
            <input
              type="text"
              value={store.settings.businessAddress}
              onChange={(e) => updateSettings({ businessAddress: e.target.value })}
              className="w-full px-3 py-2 border border-neutral-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Free Shipping Threshold (₹)</label>
            <input
              type="number"
              value={store.settings.freeShippingThreshold}
              onChange={(e) => updateSettings({ freeShippingThreshold: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-neutral-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">COD Handling Fee (₹)</label>
            <input
              type="number"
              value={store.settings.codFee}
              onChange={(e) => updateSettings({ codFee: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-neutral-200 rounded-xl"
            />
          </div>
        </div>
      </section>

      {/* RBAC Matrix */}
      <section className="bg-white rounded-2xl border border-neutral-200 p-5 sm:p-6 space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-leno-red" />
          <h2 className="font-bold text-base">Role-Based Access Control (RBAC) Matrix</h2>
        </div>
        <div className="grid sm:grid-cols-3 gap-3 text-xs">
          {Object.entries(RBAC_ROLES).map(([key, role]) => (
            <div key={key} className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 space-y-1.5">
              <p className="font-bold text-neutral-900">{role.label}</p>
              <p className="text-neutral-500">{role.description}</p>
              <div className="flex flex-wrap gap-1 pt-1">
                {role.permissions.map((perm) => (
                  <span
                    key={perm}
                    className="px-2 py-0.5 rounded bg-white border border-neutral-200 text-[10px] font-semibold uppercase"
                  >
                    {perm}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Backup & Reset */}
      <section className="bg-white rounded-2xl border border-neutral-200 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-base">Backup, Restore & Reset Store Data</h2>
          <p className="text-xs text-neutral-500">
            Export your entire CMS config, products, and orders as JSON or restore a backup anytime.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-neutral-200 hover:bg-neutral-50 text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5" /> Export JSON
          </button>
          <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-neutral-200 hover:bg-neutral-50 text-xs font-semibold cursor-pointer">
            <Upload className="w-3.5 h-3.5" /> Restore JSON
            <input type="file" accept=".json" onChange={handleImportJson} className="hidden" />
          </label>
          <button
            onClick={resetDemoData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-leno-red text-xs font-bold"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Demo Data
          </button>
        </div>
      </section>
    </div>
  );
}
