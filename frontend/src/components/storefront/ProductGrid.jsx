import React, { useMemo, useState } from 'react';
import { Heart, SlidersHorizontal, Sparkles, ShoppingBag, Eye } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatPrice } from '../../utils/formatters';

export default function ProductGrid() {
  const {
    store,
    currency,
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
    wishlist,
    toggleWishlist,
    setSelectedProduct,
    addToCart,
  } = useStore();

  const [selectedSize, setSelectedSize] = useState('All');
  const [sortBy, setSortBy] = useState('featured');
  const [onlyCustomizable, setOnlyCustomizable] = useState(false);

  const categories = useMemo(() => {
    const set = new Set(store.products.map((p) => p.category));
    return ['All', ...Array.from(set)];
  }, [store.products]);

  const filteredProducts = useMemo(() => {
    let list = [...store.products];

    if (activeCategory !== 'All') {
      list = list.filter((p) => p.category === activeCategory);
    }
    if (selectedSize !== 'All') {
      list = list.filter((p) => p.sizes?.includes(selectedSize));
    }
    if (onlyCustomizable) {
      list = list.filter((p) => p.customizable);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    if (sortBy === 'price-asc') list.sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') list.sort((a, b) => b.price - a.price);
    if (sortBy === 'featured') list.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));

    return list;
  }, [store.products, activeCategory, selectedSize, onlyCustomizable, searchQuery, sortBy]);

  return (
    <section id="catalog" className="bg-neutral-50 border-y border-neutral-200/80 py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Flash Sale Strip (CMS Controlled) */}
        {store.flashSale?.enabled && (
          <div className="mb-8 rounded-2xl bg-leno-black text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 border border-neutral-800">
            <div className="flex items-center gap-2.5 text-sm font-semibold">
              <span className="px-2 py-0.5 rounded bg-leno-red text-[11px] font-bold uppercase tracking-wider">
                Live Drop
              </span>
              <span>{store.flashSale.title}</span>
            </div>
            <div className="text-xs font-mono bg-white/10 px-3 py-1 rounded-lg border border-white/15">
              CODE: <span className="font-bold text-red-400">{store.flashSale.couponCode}</span>
            </div>
          </div>
        )}

        {/* Header & Category Tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-leno-red mb-1">
              Club Leno Catalog
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900">
              {activeCategory === 'All' ? 'ALL APPAREL & CUSTOM TEES' : activeCategory.toUpperCase()}
            </h2>
          </div>

          {/* Sort & Filter Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-2 bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={onlyCustomizable}
                onChange={(e) => setOnlyCustomizable(e.target.checked)}
                className="accent-leno-red rounded"
              />
              <span>Custom Print Only</span>
            </label>

            <div className="inline-flex items-center gap-1.5 bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs">
              <SlidersHorizontal className="w-3.5 h-3.5 text-neutral-500" />
              <select
                value={selectedSize}
                onChange={(e) => setSelectedSize(e.target.value)}
                className="bg-transparent font-medium focus:outline-none"
              >
                <option value="All">Size: All</option>
                {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((s) => (
                  <option key={s} value={s}>
                    Size: {s}
                  </option>
                ))}
              </select>
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition ${
                activeCategory === cat
                  ? 'bg-leno-black text-white shadow-sm'
                  : 'bg-white text-neutral-700 border border-neutral-200 hover:border-neutral-400'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Product Cards Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-neutral-200 p-12 text-center">
            <p className="text-neutral-600 font-medium">No products match your current filters.</p>
            <button
              onClick={() => {
                setActiveCategory('All');
                setSelectedSize('All');
                setOnlyCustomizable(false);
                setSearchQuery('');
              }}
              className="mt-4 px-5 py-2.5 rounded-xl bg-leno-black text-white text-sm font-semibold"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredProducts.map((product) => {
              const isWished = wishlist.includes(product.id);
              const discountPct =
                product.compareAtPrice > product.price
                  ? Math.round(
                      ((product.compareAtPrice - product.price) / product.compareAtPrice) * 100
                    )
                  : 0;
              const outOfStock = product.stock <= 0;

              return (
                <article
                  key={product.id}
                  className="group bg-white rounded-2xl border border-neutral-200/90 overflow-hidden flex flex-col hover:shadow-lg transition duration-300"
                >
                  {/* Image Container */}
                  <div className="relative aspect-square bg-neutral-100 overflow-hidden">
                    <img
                      src={product.image}
                      alt={product.name}
                      onClick={() => setSelectedProduct(product)}
                      className="w-full h-full object-cover cursor-pointer group-hover:scale-105 transition duration-500"
                    />

                    {/* Badges */}
                    <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                      {product.badge && (
                        <span className="px-2.5 py-1 rounded-md bg-leno-black/90 text-white text-[10px] font-bold uppercase tracking-wider">
                          {product.badge}
                        </span>
                      )}
                      {product.customizable && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-leno-red text-white text-[10px] font-bold uppercase tracking-wider">
                          <Sparkles className="w-3 h-3" />
                          Customizable
                        </span>
                      )}
                    </div>

                    {/* Wishlist Toggle */}
                    <button
                      onClick={() => toggleWishlist(product.id)}
                      aria-label="Toggle wishlist"
                      className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 hover:bg-white shadow-sm flex items-center justify-center transition"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isWished ? 'fill-leno-red text-leno-red' : 'text-neutral-600'
                        }`}
                      />
                    </button>

                    {/* Quick View Hover Bar */}
                    <div className="absolute inset-x-3 bottom-3 flex gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition">
                      <button
                        onClick={() => setSelectedProduct(product)}
                        className="flex-1 py-2 px-3 rounded-xl bg-white/95 hover:bg-white text-neutral-900 text-xs font-semibold shadow flex items-center justify-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        {product.customizable ? 'Customize' : 'Quick View'}
                      </button>
                      {!outOfStock && (
                        <button
                          onClick={() => addToCart(product)}
                          className="py-2 px-3 rounded-xl bg-leno-black hover:bg-leno-red text-white text-xs font-semibold shadow flex items-center justify-center gap-1 transition"
                          title="Quick Add to Cart"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Card Details */}
                  <div className="p-4 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-neutral-500 font-medium">
                      <span>{product.category}</span>
                      <span className={product.stock <= store.settings.lowStockThreshold ? 'text-leno-red font-semibold' : ''}>
                        {outOfStock ? 'Out of Stock' : `${product.stock} in stock`}
                      </span>
                    </div>

                    <h3
                      onClick={() => setSelectedProduct(product)}
                      className="mt-1 font-semibold text-sm sm:text-base text-neutral-900 hover:text-leno-red cursor-pointer line-clamp-1"
                    >
                      {product.name}
                    </h3>

                    {/* Color Swatches */}
                    <div className="flex items-center gap-1.5 mt-2.5">
                      {(product.colors || []).map((c) => (
                        <span
                          key={c.name}
                          title={c.name}
                          style={{ backgroundColor: c.hex }}
                          className="w-4 h-4 rounded-full border border-neutral-300 shadow-inner"
                        />
                      ))}
                      <span className="text-[11px] text-neutral-400 ml-1">
                        {product.sizes?.join(' / ')}
                      </span>
                    </div>

                    {/* Price Row */}
                    <div className="mt-auto pt-3 flex items-baseline gap-2">
                      <span className="text-base sm:text-lg font-bold text-neutral-950">
                        {formatPrice(product.price, currency)}
                      </span>
                      {discountPct > 0 && (
                        <>
                          <span className="text-xs text-neutral-400 line-through">
                            {formatPrice(product.compareAtPrice, currency)}
                          </span>
                          <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                            {discountPct}% OFF
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
