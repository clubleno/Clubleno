// frontend/src/components/storefront/CustomerAccountModal.jsx
import React, { useState, useEffect } from 'react';
import { X, User, Package, MapPin, Plus, Trash2, LogOut } from 'lucide-react';
import {
  getCustomerAuth,
  setCustomerAuth,
  customerLogin,
  customerRegister,
  fetchCustomerProfile,
  saveCustomerAddress,
  deleteCustomerAddress,
} from '../../services/apiAdapter';
import { formatPrice } from '../../utils/formatters';

export default function CustomerAccountModal({ open, onClose, currency = 'INR' }) {
  const [auth, setAuth] = useState(() => getCustomerAuth());
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [tab, setTab] = useState('orders');  // 'orders' | 'addresses'
  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    address: '',
    city: 'Jaipur',
    state: 'Rajasthan',
    pincode: '',
  });

  useEffect(() => {
    if (open && auth?.token) {
      fetchCustomerProfile()
        .then(({ customer, orders: pastOrders }) => {
          setOrders(pastOrders || []);
          setAddresses(customer.addresses || []);
        })
        .catch(() => {});
    }
  }, [open, auth?.token]);

  if (!open) return null;

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data =
        mode === 'login'
          ? await customerLogin(form.email, form.password)
          : await customerRegister(form);
      setAuth(data);
      setAddresses(data.customer.addresses || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    const updated = await saveCustomerAddress(addrForm);
    setAddresses(updated);
    setAddrForm({ label: 'Home', address: '', city: 'Jaipur', state: 'Rajasthan', pincode: '' });
  };

  const handleDeleteAddress = async (id) => {
    const updated = await deleteCustomerAddress(id);
    setAddresses(updated);
  };

  const handleLogout = () => {
    setCustomerAuth(null);
    setAuth(null);
    setOrders([]);
    setAddresses([]);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/65" onClick={onClose} />
      <div className="relative z-10 bg-white w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-leno-red" />
            <h2 className="font-bold text-lg">
              {auth ? `Hi, ${auth.customer.name}` : mode === 'login' ? 'Customer Sign In' : 'Create Account'}
            </h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-neutral-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {!auth ? (
          <form onSubmit={handleAuthSubmit} className="space-y-3.5 text-sm">
            {mode === 'register' && (
              <>
                <input
                  required
                  placeholder="Full Name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-neutral-200 rounded-xl"
                />
                <input
                  required
                  placeholder="Phone (+91 ...)"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-neutral-200 rounded-xl"
                />
              </>
            )}
            <input
              required
              type="email"
              placeholder="Email Address"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-neutral-200 rounded-xl"
            />
            <input
              required
              type="password"
              minLength={6}
              placeholder="Password (min 6 chars)"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-neutral-200 rounded-xl"
            />
            {error && <p className="text-xs font-semibold text-leno-red">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-leno-red hover:bg-leno-redDark text-white font-bold"
            >
              {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
            <p className="text-center text-xs text-neutral-500">
              {mode === 'login' ? 'New to Club Leno?' : 'Already have an account?'}{' '}
              <button
                type="button"
                onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
                className="font-bold text-leno-red hover:underline"
              >
                {mode === 'login' ? 'Create Account' : 'Sign In'}
              </button>
            </p>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex gap-2">
                <button
                  onClick={() => setTab('orders')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold ${
                    tab === 'orders' ? 'bg-leno-black text-white' : 'bg-neutral-100 text-neutral-700'
                  }`}
                >
                  <Package className="w-3.5 h-3.5" /> Past Orders ({orders.length})
                </button>
                <button
                  onClick={() => setTab('addresses')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold ${
                    tab === 'addresses' ? 'bg-leno-black text-white' : 'bg-neutral-100 text-neutral-700'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" /> Saved Addresses ({addresses.length})
                </button>
              </div>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-500 hover:text-leno-red"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            </div>

            {tab === 'orders' ? (
              <div className="space-y-3">
                {orders.length === 0 ? (
                  <p className="text-sm text-neutral-500 py-8 text-center">No past orders yet.</p>
                ) : (
                  orders.map((o) => (
                    <div key={o.id} className="p-4 rounded-2xl border border-neutral-200 bg-neutral-50 text-xs space-y-2">
                      <div className="flex justify-between font-bold">
                        <span className="font-mono">{o.id}</span>
                        <span className="px-2 py-0.5 rounded-full bg-white border border-neutral-200">{o.status}</span>
                      </div>
                      <p className="text-neutral-600">
                        {o.items.map((i) => `${i.quantity}× ${i.name} (${i.size})`).join(', ')}
                      </p>
                      <div className="flex justify-between text-neutral-500 pt-1 border-t border-neutral-200">
                        <span>{o.awb ? `AWB: ${o.awb}` : o.paymentMethod}</span>
                        <span className="font-bold text-neutral-900">{formatPrice(o.total, currency)}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <form onSubmit={handleAddAddress} className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 grid grid-cols-2 gap-2.5 text-xs">
                  <input
                    placeholder="Label (Home / Office)"
                    value={addrForm.label}
                    onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
                    className="px-3 py-2 bg-white border border-neutral-200 rounded-xl"
                  />
                  <input
                    required
                    maxLength={6}
                    placeholder="Pincode"
                    value={addrForm.pincode}
                    onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })}
                    className="px-3 py-2 bg-white border border-neutral-200 rounded-xl"
                  />
                  <input
                    required
                    placeholder="Street Address"
                    value={addrForm.address}
                    onChange={(e) => setAddrForm({ ...addrForm, address: e.target.value })}
                    className="col-span-2 px-3 py-2 bg-white border border-neutral-200 rounded-xl"
                  />
                  <input
                    required
                    placeholder="City"
                    value={addrForm.city}
                    onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                    className="px-3 py-2 bg-white border border-neutral-200 rounded-xl"
                  />
                  <input
                    required
                    placeholder="State"
                    value={addrForm.state}
                    onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                    className="px-3 py-2 bg-white border border-neutral-200 rounded-xl"
                  />
                  <button
                    type="submit"
                    className="col-span-2 py-2 rounded-xl bg-leno-black text-white font-bold inline-flex items-center justify-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Save Address
                  </button>
                </form>

                {addresses.map((a) => (
                  <div key={a.id} className="p-3.5 rounded-xl border border-neutral-200 flex items-start justify-between text-xs">
                    <div>
                      <span className="font-bold uppercase text-leno-red">{a.label}</span>
                      <p className="font-medium text-neutral-900 mt-0.5">{a.address}</p>
                      <p className="text-neutral-500">{a.city}, {a.state} - {a.pincode}</p>
                    </div>
                    <button onClick={() => handleDeleteAddress(a.id)} className="text-neutral-400 hover:text-leno-red p-1">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}