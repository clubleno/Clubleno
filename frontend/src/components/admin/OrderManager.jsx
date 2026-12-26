import React, { useState } from 'react';
import { FileText, Truck, Search } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatPrice } from '../../utils/formatters';
import { GstInvoiceModal, ShippingLabelModal } from './PrintModals';

const ORDER_STATUSES = [
  'All',
  'Paid',
  'COD Pending',
  'Packed',
  'Shipped',
  'Delivered',
  'RTO',
  'Cancelled',
];

const STATUS_BADGE = {
  Paid: 'bg-emerald-50 text-emerald-700',
  'COD Pending': 'bg-amber-50 text-amber-800',
  Packed: 'bg-blue-50 text-blue-700',
  Shipped: 'bg-indigo-50 text-indigo-700',
  Delivered: 'bg-green-100 text-green-800',
  RTO: 'bg-red-100 text-leno-red',
  Cancelled: 'bg-neutral-200 text-neutral-600',
};

export default function OrderManager() {
  const { store, updateOrder } = useStore();
  const [statusFilter, setStatusFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [invoiceOrder, setInvoiceOrder] = useState(null);
  const [labelOrder, setLabelOrder] = useState(null);

  const filtered = store.orders.filter((o) => {
    const matchStatus = statusFilter === 'All' || o.status === statusFilter;
    const q = query.toLowerCase();
    const matchQ =
      !q ||
      o.id.toLowerCase().includes(q) ||
      o.customer.name.toLowerCase().includes(q) ||
      o.customer.city.toLowerCase().includes(q) ||
      (o.awb || '').toLowerCase().includes(q);
    return matchStatus && matchQ;
  });

  const handleAssignCourier = (order) => {
    const awb = order.awb || `SR${Math.floor(100000000 + Math.random() * 900000000)}IN`;
    updateOrder(order.id, {
      courier: 'Shiprocket (Delhivery)',
      awb,
      status: order.status === 'Paid' || order.status === 'COD Pending' ? 'Packed' : order.status,
    });
  };

  return (
    <div className="space-y-5">
      {/* Status Filter Pills & Search */}
      <div className="bg-white rounded-2xl border border-neutral-200 p-4 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by Order ID, customer name, city, or AWB..."
            className="w-full pl-10 pr-4 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:border-leno-red"
          />
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {ORDER_STATUSES.map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                statusFilter === st
                  ? 'bg-leno-black text-white'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-neutral-200 p-10 text-center text-sm text-neutral-500">
            No orders match this filter.
          </div>
        ) : (
          filtered.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-neutral-100">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono font-extrabold text-sm text-neutral-950">
                      {order.id}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        STATUS_BADGE[order.status] || 'bg-neutral-100 text-neutral-700'
                      }`}
                    >
                      {order.status}
                    </span>
                    <span className="text-xs text-neutral-500">
                      {new Date(order.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-600 mt-1">
                    <strong>{order.customer.name}</strong> • {order.customer.phone} •{' '}
                    {order.customer.city}, {order.customer.state} ({order.customer.pincode})
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-lg font-extrabold text-neutral-950">
                    {formatPrice(order.total, 'INR')}
                  </p>
                  <p className="text-[11px] text-neutral-500">{order.paymentMethod}</p>
                </div>
              </div>

              {/* Line Items */}
              <div className="space-y-1.5 text-xs">
                {order.items.map((item, i) => (
                  <div
                    key={i}
                    className="flex flex-wrap items-center justify-between gap-2 bg-neutral-50 rounded-xl px-3 py-2"
                  >
                    <div>
                      <span className="font-semibold text-neutral-900">
                        {item.quantity}× {item.name}
                      </span>{' '}
                      <span className="text-neutral-500">
                        ({item.size} / {item.color} • HSN {item.hsnCode})
                      </span>
                      {item.customization && (
                        <span className="ml-2 inline-flex items-center gap-1.5 flex-wrap">
                          <span className="px-2 py-0.5 rounded bg-red-50 text-leno-red font-bold text-[10px]">
                            Custom {item.customization.placement}: "{item.customization.text}"
                          </span>
                          {item.customization.artworkDriveLink && (
                            <a
                              href={item.customization.artworkDriveLink}
                              target="_blank"
                              rel="noreferrer"
                              className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 hover:underline font-bold text-[10px]"
                            >
                              View Artwork in Drive ↗
                            </a>
                          )}
                        </span>
                      )}
                    </div>
                    <span className="font-bold">
                      {formatPrice(item.price * item.quantity, 'INR')}
                    </span>
                  </div>
                ))}
              </div>

              {/* Fulfillment Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-neutral-100">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <select
                    value={order.status}
                    onChange={(e) => updateOrder(order.id, { status: e.target.value })}
                    className="px-3 py-1.5 rounded-xl border border-neutral-200 bg-white font-semibold"
                  >
                    {ORDER_STATUSES.filter((s) => s !== 'All').map((st) => (
                      <option key={st} value={st}>
                        Status: {st}
                      </option>
                    ))}
                  </select>

                  <span className="text-neutral-500">
                    Courier: <strong className="text-neutral-800">{order.courier}</strong>
                    {order.awb && <span className="font-mono ml-1">({order.awb})</span>}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {!order.awb && (
                    <button
                      onClick={() => handleAssignCourier(order)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-900 text-white text-xs font-semibold hover:bg-neutral-800"
                    >
                      <Truck className="w-3.5 h-3.5" /> Generate AWB
                    </button>
                  )}
                  <button
                    onClick={() => setLabelOrder(order)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-neutral-200 hover:bg-neutral-50 text-xs font-semibold"
                  >
                    <Truck className="w-3.5 h-3.5 text-leno-red" /> Shipping Label
                  </button>
                  <button
                    onClick={() => setInvoiceOrder(order)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-leno-red hover:bg-leno-redDark text-white text-xs font-bold"
                  >
                    <FileText className="w-3.5 h-3.5" /> GST Invoice
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {invoiceOrder && (
        <GstInvoiceModal
          order={invoiceOrder}
          settings={store.settings}
          onClose={() => setInvoiceOrder(null)}
        />
      )}
      {labelOrder && (
        <ShippingLabelModal
          order={labelOrder}
          settings={store.settings}
          onClose={() => setLabelOrder(null)}
        />
      )}
    </div>
  );
}
