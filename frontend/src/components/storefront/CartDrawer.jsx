import React, { useState } from 'react';
import { X, Trash2, Tag, ShoppingBag, ArrowRight, Truck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatPrice, calculateGstBreakdown } from '../../utils/formatters';

export default function CartDrawer() {
  const {
    store,
    currency,
    cart,
    cartOpen,
    setCartOpen,
    setCheckoutOpen,
    updateCartQty,
    removeFromCart,
    cartSummary,
    appliedCouponCode,
    setAppliedCouponCode,
  } = useStore();

  const [couponInput, setCouponInput] = useState(appliedCouponCode || '');

  if (!cartOpen) return null;

  const gst = calculateGstBreakdown(cart);
  const freeThreshold = Number(store.settings.freeShippingThreshold || 999);
  const progress = Math.min(100, (cartSummary.subtotal / freeThreshold) * 100);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    setAppliedCouponCode(couponInput.trim().toUpperCase());
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/55 backdrop-blur-xs"
        onClick={() => setCartOpen(false)}
      />

      <aside className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-leno-red" />
            <h2 className="font-bold text-base">Your Cart ({cartSummary.itemCount})</h2>
          </div>
          <button
            onClick={() => setCartOpen(false)}
            className="p-1.5 rounded-lg hover:bg-neutral-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        {cart.length > 0 && (
          <div className="px-5 py-3 bg-neutral-50 border-b border-neutral-200">
            <div className="flex items-center gap-2 text-xs font-medium text-neutral-700 mb-1.5">
              <Truck className="w-4 h-4 text-leno-red shrink-0" />
              {cartSummary.freeShippingRemaining > 0 ? (
                <span>
                  Add <strong>{formatPrice(cartSummary.freeShippingRemaining, currency)}</strong>{' '}
                  more for FREE Pan-India Shipping!
                </span>
              ) : (
                <span className="text-emerald-700 font-semibold">
                  You unlocked FREE Pan-India Shipping!
                </span>
              )}
            </div>
            <div className="w-full h-1.5 bg-neutral-200 rounded-full overflow-hidden">
              <div
                style={{ width: `${progress}%` }}
                className="h-full bg-leno-red transition-all duration-300"
              />
            </div>
          </div>
        )}

        {/* Items List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-12 h-12 text-neutral-300 mb-3" />
              <p className="font-semibold text-neutral-800">Your cart is empty</p>
              <p className="text-xs text-neutral-500 mt-1 max-w-xs">
                Explore Club Leno 240 GSM oversized tees and custom print studio blanks.
              </p>
              <button
                onClick={() => setCartOpen(false)}
                className="mt-5 px-5 py-2.5 rounded-xl bg-leno-black text-white text-xs font-semibold"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.lineKey}
                className="flex gap-3.5 pb-4 border-b border-neutral-100 last:border-0"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-20 rounded-xl object-cover bg-neutral-100 border border-neutral-200 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-neutral-900 truncate">{item.name}</h3>
                    <button
                      onClick={() => removeFromCart(item.lineKey)}
                      className="text-neutral-400 hover:text-leno-red p-0.5"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Size: {item.size} • {item.color}
                  </p>
                  {item.customization && (
                    <p className="mt-1 text-[11px] font-semibold text-leno-red bg-red-50 px-2 py-0.5 rounded inline-block">
                      Custom ({item.customization.placement}): "{item.customization.text}"
                    </p>
                  )}

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-neutral-200 rounded-lg">
                      <button
                        onClick={() => updateCartQty(item.lineKey, -1)}
                        className="px-2.5 py-1 text-xs font-bold hover:bg-neutral-100"
                      >
                        −
                      </button>
                      <span className="px-2.5 text-xs font-semibold">{item.quantity}</span>
                      <button
                        onClick={() => updateCartQty(item.lineKey, 1)}
                        className="px-2.5 py-1 text-xs font-bold hover:bg-neutral-100"
                      >
                        +
                      </button>
                    </div>
                    <span className="text-sm font-bold text-neutral-950">
                      {formatPrice(item.price * item.quantity, currency)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Totals & Checkout */}
        {cart.length > 0 && (
          <div className="border-t border-neutral-200 p-5 bg-neutral-50 space-y-4">
            {/* Coupon Input */}
            <form onSubmit={handleApplyCoupon} className="space-y-1.5">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Coupon code (try LENO15 or DROP200)"
                    className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-neutral-200 rounded-xl uppercase focus:outline-none focus:border-leno-red"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold"
                >
                  Apply
                </button>
              </div>
              {cartSummary.couponError && (
                <p className="text-[11px] text-leno-red font-medium">{cartSummary.couponError}</p>
              )}
              {cartSummary.activeCoupon && (
                <p className="text-[11px] text-emerald-700 font-semibold">
                  Applied {cartSummary.activeCoupon.code}: −
                  {formatPrice(cartSummary.discount, currency)}
                </p>
              )}
            </form>

            {/* Summary Lines */}
            <div className="space-y-1.5 text-xs text-neutral-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-neutral-900">
                  {formatPrice(cartSummary.subtotal, currency)}
                </span>
              </div>
              {cartSummary.discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Discount ({cartSummary.activeCoupon?.code})</span>
                  <span>−{formatPrice(cartSummary.discount, currency)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="font-semibold text-neutral-900">
                  {cartSummary.shipping === 0
                    ? 'FREE'
                    : formatPrice(cartSummary.shipping, currency)}
                </span>
              </div>
              <div className="flex justify-between text-[11px] text-neutral-400">
                <span>Included GST (CGST + SGST)</span>
                <span>{formatPrice(gst.gstTotal, currency)}</span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-neutral-950 pt-2 border-t border-neutral-200">
                <span>Total</span>
                <span>{formatPrice(cartSummary.total, currency)}</span>
              </div>
            </div>

            <button
              onClick={() => {
                setCartOpen(false);
                setCheckoutOpen(true);
              }}
              className="w-full py-3.5 px-5 rounded-xl bg-leno-red hover:bg-leno-redDark text-white font-bold text-sm flex items-center justify-center gap-2 transition shadow-lg shadow-red-900/20"
            >
              Proceed to Checkout
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
