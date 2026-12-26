import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export default function CollectionsGrid() {
  const { store, setActiveCategory } = useStore();
  const collections = store.collections || [];

  const handleSelect = (category) => {
    setActiveCategory(category);
    const el = document.getElementById('catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="flex items-end justify-between mb-6 sm:mb-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-leno-red mb-1">
            Curated Drops
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900">
            SHOP BY COLLECTION
          </h2>
        </div>
        <button
          onClick={() => handleSelect('All')}
          className="text-xs sm:text-sm font-semibold text-neutral-700 hover:text-leno-red transition"
        >
          View All Products →
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        {collections.map((col) => (
          <button
            key={col.id}
            onClick={() => handleSelect(col.category)}
            className="group relative rounded-2xl overflow-hidden bg-neutral-100 text-left aspect-[4/5] border border-neutral-200/80 hover:border-leno-red/50 transition shadow-sm hover:shadow-md"
          >
            <img
              src={col.image}
              alt={col.title}
              className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-4 pt-12">
              <div className="flex items-end justify-between gap-2">
                <div>
                  <h3 className="text-white font-bold text-sm sm:text-base leading-tight">
                    {col.title}
                  </h3>
                  <p className="text-neutral-300 text-[11px] sm:text-xs mt-0.5">
                    {col.subtitle}
                  </p>
                </div>
                <span className="w-7 h-7 rounded-full bg-white/15 group-hover:bg-leno-red text-white flex items-center justify-center shrink-0 transition">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
