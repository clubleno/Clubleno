import React, { useEffect, useState } from 'react';
import { X, CheckCircle2, CreditCard, Smartphone, Banknote, ShieldCheck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatPrice } from '../../utils/formatters';
import { fetchCustomerProfile, getCustomerAuth } from '../../services/apiAdapter';

const INDIAN_STATES = [
  'Rajasthan',
  'Maharashtra',
  'Delhi',
  'Karnataka',
  'Gujarat',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'West Bengal',
  'Punjab',
  'Haryana',
  'Kerala',
  'Madhya Pradesh',
];

export default function CheckoutModal() {
  const {
    store,
    currency,
    cart,
    checkoutOpen,
    setCheckoutOpen,
    cartSummary,
    placeOrder,
    setViewMode,
  } = useStore();

  const [paymentMethod, setPaymentMethod] = useState('UPI / Razorpay');
  const [savedAddresses, setSavedAddresses] = useState([]);
  useEffect(() => {
    if (checkoutOpen && getCustomerAuth()?.token) {
      fetchCustomerProfile()
        .then(({ customer }) => {
          setSavedAddresses(customer.addresses || []);
          setForm((prev) => ({
            ...prev,
            name: prev.name || customer.name,
            email: prev.email || customer.email,
            phone: prev.phone || customer.phone,
          }));
        })
        .catch(() => {});
    }
  }, [checkoutOpen]);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: 'Jaipur',
    state: 'Rajasthan',
    pincode: '',
    gstin: '',
  });

  if (!checkoutOpen) return null;

  const codFee = paymentMethod === 'COD' ? Number(store.settings.codFee || 49) : 0;
  const grandTotal = cartSummary.total + codFee;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const order = await placeOrder(form, paymentMethod);
      setConfirmedOrder(order);
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setConfirmedOrder(null);
    setCheckoutOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
      <div className="fixed inset-0 bg-black/65 backdrop-blur-xs" onClick={handleClose} />

      <div className="relative z-10 bg-white w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl shadow-2xl p-6 sm:p-8">
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-neutral-100"
        >
          <X className="w-5 h-5" />
        </button>

        {confirmedOrder ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h2 className="font-display text-3xl font-bold text-neutral-950">
              ORDER CONFIRMED!
            </h2>
            <p className="text-sm text-neutral-600 max-w-md mx-auto">
              Thank you, <strong>{confirmedOrder.customer.name}</strong>! Your order{' '}
              <span className="font-mono font-bold text-neutral-900">{confirmedOrder.id}</span> has
              been synced to the Club Leno Admin Dashboard for fulfillment & GST invoicing.
            </p>
            <div className="bg-neutral-50 border border-neutral-200 rounded-2xl p-4 max-w-sm mx-auto text-left text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-neutral-500">Order ID</span>
                <span className="font-mono font-bold">{confirmedOrder.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Payment</span>
                <span className="font-semibold">{confirmedOrder.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Status</span>
                <span className="font-semibold text-emerald-700">{confirmedOrder.status}</span>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-neutral-200 text-sm font-bold">
                <span>Total Paid / Payable</span>
                <span>{formatPrice(confirmedOrder.total, currency)}</span>
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                onClick={handleClose}
                className="px-5 py-2.5 rounded-xl border border-neutral-300 text-sm font-semibold hover:bg-neutral-50"
              >
                Continue Shopping
              </button>
              <button
                onClick={() => {
                  handleClose();
                  setViewMode('admin');
                }}
                className="px-5 py-2.5 rounded-xl bg-leno-black text-white text-sm font-semibold hover:bg-neutral-800"
              >
                View Order & GST Invoice in Admin →
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-leno-red">
                India-Ready Secure Checkout
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold mt-0.5">
                SHIPPING & PAYMENT
              </h2>
            </div>
            {savedAddresses.length > 0 && (
              <div className="space-y-1.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                    Saved Addresses (1-Click Fill)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {savedAddresses.map((addr) => (
                      <button
                        type="button"
                        key={addr.id}
                        onClick={() => setForm((prev) => ({ ...prev, ...addr }))}
                        className="px-3 py-2 rounded-xl border border-neutral-200 hover:border-leno-red text-left text-xs bg-neutral-50"
                      >
                        <span className="font-bold text-leno-red">{addr.label}</span> — {addr.city} ({addr.pincode})
                      </button>
                    ))}
                  </div>
                </div>
              )}
            {/* Shipping Details */}
            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Full Name *
                </label>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Aarav Sharma"
                  className="w-full px-3.5 py-2.5 text-sm border border-neutral-200 rounded-xl focus:outline-none focus:border-leno-red"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Phone (WhatsApp Updates) *
                </label>
                <input
                  required
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="w-full px-3.5 py-2.5 text-sm border border-neutral-200 rounded-xl focus:outline-none focus:border-leno-red"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Email Address (For GST Invoice) *
                </label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 text-sm border border-neutral-200 rounded-xl focus:outline-none focus:border-leno-red"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Street Address & Landmark *
                </label>
                <input
                  required
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="House/Flat No., Street, Area"
                  className="w-full px-3.5 py-2.5 text-sm border border-neutral-200 rounded-xl focus:outline-none focus:border-leno-red"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">City *</label>
                <input
                  required
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-neutral-200 rounded-xl focus:outline-none focus:border-leno-red"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    State *
                  </label>
                  <select
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    className="w-full px-2.5 py-2.5 text-sm border border-neutral-200 rounded-xl bg-white"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st}>{st}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    Pincode *
                  </label>
                  <input
                    required
                    pattern="[1-9][0-9]{5}"
                    maxLength={6}
                    value={form.pincode}
                    onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                    placeholder="302001"
                    className="w-full px-3 py-2.5 text-sm border border-neutral-200 rounded-xl focus:outline-none focus:border-leno-red"
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Company GSTIN (Optional — for B2B Tax Credit)
                </label>
                <input
                  type="text"
                  maxLength={15}
                  value={form.gstin}
                  onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })}
                  placeholder="e.g. 08AABCC1234D1Z5"
                  className="w-full px-3.5 py-2 text-sm border border-neutral-200 rounded-xl uppercase"
                />
              </div>
            </div>

            {/* Payment Method */}
            <div className="space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                Select Payment Method
              </p>
              <div className="grid sm:grid-cols-3 gap-2.5">
                {[
                  {
                    id: 'UPI / Razorpay',
                    label: 'UPI / GPay / PhonePe',
                    sub: 'Instant via Razorpay',
                    icon: Smartphone,
                  },
                  {
                    id: 'Card / Razorpay',
                    label: 'Credit / Debit Card',
                    sub: 'Visa, Mastercard, RuPay',
                    icon: CreditCard,
                  },
                  {
                    id: 'COD',
                    label: 'Cash on Delivery',
                    sub: `+₹${store.settings.codFee} COD handling`,
                    icon: Banknote,
                  },
                ].map((pm) => (
                  <button
                    type="button"
                    key={pm.id}
                    onClick={() => setPaymentMethod(pm.id)}
                    className={`p-3.5 rounded-2xl border text-left transition ${
                      paymentMethod === pm.id
                        ? 'border-leno-red bg-red-50/60 ring-1 ring-leno-red'
                        : 'border-neutral-200 hover:border-neutral-400'
                    }`}
                  >
                    <pm.icon className="w-4 h-4 text-leno-red mb-1.5" />
                    <p className="text-xs font-bold text-neutral-900">{pm.label}</p>
                    <p className="text-[11px] text-neutral-500 mt-0.5">{pm.sub}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Order Summary Bar */}
            <div className="bg-neutral-50 rounded-2xl p-4 border border-neutral-200 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-neutral-600">
                <p>
                  <strong>{cart.length}</strong> line item(s) • Shipping:{' '}
                  <strong>
                    {cartSummary.shipping === 0
                      ? 'FREE'
                      : formatPrice(cartSummary.shipping, currency)}
                  </strong>
                  {codFee > 0 && ` • COD Fee: ${formatPrice(codFee, currency)}`}
                </p>
                <p className="inline-flex items-center gap-1 text-[11px] text-emerald-700 mt-0.5">
                  <ShieldCheck className="w-3.5 h-3.5" /> 256-bit Encrypted • Dual Gateway Ready
                </p>
              </div>
              <div className="text-right">
                <p className="text-[11px] text-neutral-500 uppercase font-semibold">Grand Total</p>
                <p className="text-xl font-extrabold text-neutral-950">
                  {formatPrice(grandTotal, currency)}
                </p>
              </div>
            </div>

            <button
              type="submit"
              disabled={cart.length === 0 || submitting}
              className="w-full py-3.5 rounded-xl bg-leno-red hover:bg-leno-redDark text-white font-bold text-sm transition shadow-lg"
            >
              {submitting
                ? 'Saving Order & Uploading Custom Artwork...'
                : paymentMethod === 'COD'
                  ? `Place COD Order (${formatPrice(grandTotal, currency)})`
                  : `Pay ${formatPrice(grandTotal, currency)} & Place Order`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
