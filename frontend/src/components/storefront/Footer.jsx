import React from 'react';
import { Mail, Phone, MapPin, LayoutDashboard } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export default function Footer() {
  const { store, setActiveCategory, setViewMode } = useStore();

  const jumpToCategory = (cat) => {
    setActiveCategory(cat);
    const el = document.getElementById('catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="bg-leno-black text-neutral-300 border-t border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <img
              src="/logos/logo-white.png"
              alt="CLUB LENO — The Customized Tees Shop"
              className="h-9 w-auto object-contain"
            />
            <p className="text-xs leading-relaxed text-neutral-400">
              Heavyweight 240–400 GSM streetwear blanks and studio-grade custom printed tees,
              dispatched pan-India with automated GST invoicing.
            </p>
            <p className="text-[11px] font-mono text-neutral-500">
              GSTIN: {store.settings.gstin}
            </p>
          </div>

          {/* Shop Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-white mb-4">
              Shop Apparel
            </h4>
            <ul className="space-y-2.5 text-sm">
              {['All', 'Oversized Tees', 'Custom Tees', 'Hoodies', 'Crop Tops', 'Accessories'].map(
                (cat) => (
                  <li key={cat}>
                    <button
                      onClick={() => jumpToCategory(cat)}
                      className="text-neutral-400 hover:text-white transition"
                    >
                      {cat === 'All' ? 'All Products' : cat}
                    </button>
                  </li>
                )
              )}
            </ul>
          </div>

          {/* Policies & Support */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-white mb-4">
              Customer Care
            </h4>
            <ul className="space-y-2.5 text-sm text-neutral-400">
              <li>Track Your Order (Shiprocket)</li>
              <li>7-Day Returns & Exchanges</li>
              <li>Bulk / Corporate Custom Orders</li>
              <li>Privacy Policy & Terms of Service</li>
            </ul>
          </div>

          {/* Contact & Admin Shortcut */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-white mb-4">
              Reach Club Leno
            </h4>
            <p className="flex items-center gap-2 text-xs text-neutral-400">
              <Mail className="w-4 h-4 text-leno-red shrink-0" />
              {store.settings.supportEmail}
            </p>
            <p className="flex items-center gap-2 text-xs text-neutral-400">
              <Phone className="w-4 h-4 text-leno-red shrink-0" />
              {store.settings.supportPhone}
            </p>
            <p className="flex items-start gap-2 text-xs text-neutral-400">
              <MapPin className="w-4 h-4 text-leno-red shrink-0 mt-0.5" />
              <span>{store.settings.businessAddress}</span>
            </p>
            <div className="pt-2">
              <button
                onClick={() => setViewMode('admin')}
                className="inline-flex items-center gap-2 text-xs font-semibold bg-white/10 hover:bg-leno-red text-white px-4 py-2 rounded-xl transition"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                Open Store Admin CMS
              </button>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-neutral-500">
          <p>© {new Date().getFullYear()} {store.settings.brandName}. All rights reserved.</p>
          <p>Payments secured via Razorpay • UPI • Cards • COD</p>
        </div>
      </div>
    </footer>
  );
}
