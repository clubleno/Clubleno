import React from 'react';
import { Palette, Upload, Truck, ShieldCheck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export default function CustomStudioBanner() {
  const { store, setSelectedProduct } = useStore();

  const handleOpenCustomTee = () => {
    const customTee = store.products.find((p) => p.customizable) || store.products[0];
    if (customTee) setSelectedProduct(customTee);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="rounded-3xl bg-leno-black text-white p-6 sm:p-10 lg:p-14 relative overflow-hidden">
        <div className="absolute -right-24 -top-24 w-80 h-80 rounded-full bg-leno-red/20 blur-3xl pointer-events-none" />
        <div className="grid lg:grid-cols-12 gap-8 items-center relative z-10">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-leno-red">
              <Palette className="w-4 h-4" />
              Club Leno Custom Print Studio
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
              PRINT YOUR NAME, BRAND LOGO, OR TEAM GRAPHIC IN 60 SECONDS.
            </h2>
            <p className="text-sm sm:text-base text-neutral-300 max-w-xl leading-relaxed">
              No minimum order quantity. Choose any customizable Club Leno blank, type your custom
              text or upload your artwork PNG, select chest or back placement, and preview it live
              before checkout.
            </p>
            <div className="pt-2">
              <button
                onClick={handleOpenCustomTee}
                className="inline-flex items-center gap-2 bg-leno-red hover:bg-leno-redDark text-white px-6 py-3.5 rounded-xl font-semibold text-sm transition shadow-lg"
              >
                Launch Custom Tee Studio
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3">
            {[
              {
                icon: Upload,
                title: 'Text or Artwork Upload',
                desc: 'Add custom typography or upload high-res PNG logos directly on the product page.',
              },
              {
                icon: Truck,
                title: '48-Hour Pan-India Dispatch',
                desc: 'Tracked shipping via Shiprocket & Delhivery with live WhatsApp updates.',
              },
              {
                icon: ShieldCheck,
                title: 'Wash-Proof HD DTF Prints',
                desc: 'Vibrant, stretchable prints rated for 50+ machine washes without cracking.',
              },
            ].map((feat) => (
              <div
                key={feat.title}
                className="flex items-start gap-3.5 p-4 rounded-2xl bg-white/5 border border-white/10"
              >
                <div className="w-9 h-9 rounded-xl bg-leno-red/20 text-leno-red flex items-center justify-center shrink-0">
                  <feat.icon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">{feat.title}</h3>
                  <p className="text-xs text-neutral-400 mt-0.5 leading-relaxed">{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
