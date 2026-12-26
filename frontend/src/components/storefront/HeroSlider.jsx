import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight, Sparkles } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export default function HeroSlider() {
  const { store, setActiveCategory } = useStore();
  const banners = store.heroBanners || [];
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % banners.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [banners.length]);

  if (banners.length === 0) return null;
  const active = banners[index % banners.length];

  const handleCta = (target) => {
    if (target && target !== 'catalog') {
      setActiveCategory(target);
    } else {
      setActiveCategory('All');
    }
    const el = document.getElementById('catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="top" className="relative bg-leno-black text-white overflow-hidden">
      {/* Desktop Banner Image */}
      <img
        src={active.desktopImage}
        alt={active.title}
        className="hidden md:block w-full h-[520px] lg:h-[580px] object-cover opacity-90 transition-all duration-700"
      />
      {/* Mobile Banner Image */}
      <img
        src={active.mobileImage || active.desktopImage}
        alt={active.title}
        className="md:hidden w-full h-[500px] object-cover opacity-80 transition-all duration-700"
      />

      {/* Gradient Overlay for Crisp Text Readability */}
      <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-black/85 via-black/55 to-transparent" />

      {/* Content Overlay */}
      <div className="absolute inset-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-end md:justify-center pb-14 md:pb-0">
        <div className="max-w-xl space-y-4 sm:space-y-5">
          {active.badge && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-leno-red/90 text-white text-[11px] font-bold tracking-widest uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              {active.badge}
            </span>
          )}
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.05]">
            {active.title}
          </h1>
          <p className="text-sm sm:text-base text-neutral-200 leading-relaxed max-w-lg">
            {active.subtitle}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => handleCta(active.ctaTarget)}
              className="inline-flex items-center gap-2 bg-leno-red hover:bg-leno-redDark text-white px-6 py-3.5 rounded-xl font-semibold text-sm transition shadow-lg shadow-red-900/30"
            >
              {active.ctaText || 'Shop Now'}
              <ArrowRight className="w-4 h-4" />
            </button>
            {active.secondaryCtaText && (
              <button
                onClick={() => handleCta('Custom Tees')}
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/25 text-white px-6 py-3.5 rounded-xl font-semibold text-sm transition"
              >
                {active.secondaryCtaText}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Slider Controls */}
      {banners.length > 1 && (
        <>
          <button
            onClick={() => setIndex((prev) => (prev - 1 + banners.length) % banners.length)}
            aria-label="Previous slide"
            className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 hover:bg-black/70 border border-white/15 items-center justify-center text-white transition"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => setIndex((prev) => (prev + 1) % banners.length)}
            aria-label="Next slide"
            className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 hover:bg-black/70 border border-white/15 items-center justify-center text-white transition"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-2">
            {banners.map((b, i) => (
              <button
                key={b.id}
                onClick={() => setIndex(i)}
                aria-label={`Slide ${i + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  i === index % banners.length ? 'w-8 bg-leno-red' : 'w-2.5 bg-white/40'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
