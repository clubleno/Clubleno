import React from 'react';
import { X, Printer } from 'lucide-react';
import { formatPrice, calculateGstBreakdown } from '../../utils/formatters';

export function GstInvoiceModal({ order, settings, onClose }) {
  const gst = calculateGstBreakdown(order.items);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/65" onClick={onClose} />
      <div className="relative z-10 bg-white w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl shadow-2xl p-6 sm:p-8">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-neutral-200 print:hidden">
          <h3 className="font-bold text-base">GST Tax Invoice — {order.id}</h3>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-leno-black text-white text-xs font-bold"
            >
              <Printer className="w-3.5 h-3.5" /> Print / Save PDF
            </button>
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-neutral-100">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div id="printable-area" className="space-y-5 text-xs text-neutral-800">
          <div className="flex items-start justify-between gap-4 border-b border-neutral-200 pb-4">
            <div>
              <img src="/logos/logo-black.png" alt="Club Leno" className="h-8 w-auto mb-2" />
              <p className="font-semibold">{settings.brandName}</p>
              <p className="text-neutral-600 max-w-xs">{settings.businessAddress}</p>
              <p className="font-mono mt-1">Seller GSTIN: {settings.gstin}</p>
            </div>
            <div className="text-right">
              <p className="text-base font-extrabold uppercase tracking-wider">TAX INVOICE</p>
              <p className="font-mono font-bold mt-1">Invoice #: INV-{order.id}</p>
              <p>Date: {new Date(order.createdAt).toLocaleDateString('en-IN')}</p>
              <p>Payment: {order.paymentMethod}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 bg-neutral-50 p-3.5 rounded-xl">
            <div>
              <p className="font-bold uppercase text-[10px] text-neutral-500">Bill To / Ship To</p>
              <p className="font-bold text-sm mt-0.5">{order.customer.name}</p>
              <p>{order.customer.address}</p>
              <p>
                {order.customer.city}, {order.customer.state} - {order.customer.pincode}
              </p>
              <p>Phone: {order.customer.phone}</p>
              {order.customer.gstin && (
                <p className="font-mono mt-1">Buyer GSTIN: {order.customer.gstin}</p>
              )}
            </div>
            <div className="text-right">
              <p className="font-bold uppercase text-[10px] text-neutral-500">Dispatch Details</p>
              <p className="mt-0.5">Courier: {order.courier}</p>
              <p className="font-mono">AWB: {order.awb || 'Pending Assignment'}</p>
              <p>Order Status: {order.status}</p>
            </div>
          </div>

          <table className="w-full border border-neutral-200">
            <thead className="bg-neutral-100 text-[11px]">
              <tr>
                <th className="p-2 text-left border-b">Item Description</th>
                <th className="p-2 text-center border-b">HSN</th>
                <th className="p-2 text-center border-b">Qty</th>
                <th className="p-2 text-center border-b">GST %</th>
                <th className="p-2 text-right border-b">Amount (₹)</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, idx) => (
                <tr key={idx} className="border-b border-neutral-100">
                  <td className="p-2">
                    <p className="font-semibold">{item.name}</p>
                    <p className="text-[10px] text-neutral-500">
                      SKU: {item.sku} • {item.size} / {item.color}
                    </p>
                  </td>
                  <td className="p-2 text-center font-mono">{item.hsnCode}</td>
                  <td className="p-2 text-center">{item.quantity}</td>
                  <td className="p-2 text-center">{item.gstRate}%</td>
                  <td className="p-2 text-right font-semibold">
                    {formatPrice(item.price * item.quantity, 'INR')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex justify-end">
            <div className="w-64 space-y-1">
              <div className="flex justify-between">
                <span>Taxable Value</span>
                <span>₹{gst.taxableTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>CGST</span>
                <span>₹{gst.cgst.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>SGST</span>
                <span>₹{gst.sgst.toFixed(2)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount ({order.couponCode})</span>
                  <span>−{formatPrice(order.discount, 'INR')}</span>
                </div>
              )}
              {order.codFee > 0 && (
                <div className="flex justify-between">
                  <span>COD Handling Fee</span>
                  <span>{formatPrice(order.codFee, 'INR')}</span>
                </div>
              )}
              <div className="flex justify-between font-extrabold text-sm pt-2 border-t border-neutral-300">
                <span>Grand Total</span>
                <span>{formatPrice(order.total, 'INR')}</span>
              </div>
            </div>
          </div>

          <p className="text-[10px] text-neutral-500 pt-4 border-t border-neutral-200 text-center">
            This is a computer-generated GST tax invoice for {settings.brandName} and does not
            require a physical signature.
          </p>
        </div>
      </div>
    </div>
  );
}

export function ShippingLabelModal({ order, settings, onClose }) {
  const totalWeight = order.items.reduce(
    (sum, i) => sum + Number(i.weightGrams || 250) * i.quantity,
    0
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/65" onClick={onClose} />
      <div className="relative z-10 bg-white w-full max-w-md rounded-2xl shadow-2xl p-6">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-neutral-200 print:hidden">
          <h3 className="font-bold text-sm">4×6 Thermal Shipping Label</h3>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-leno-black text-white text-xs font-bold"
            >
              <Printer className="w-3.5 h-3.5" /> Print Label
            </button>
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-neutral-100">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          id="printable-area"
          className="border-2 border-neutral-900 rounded-xl p-4 text-xs space-y-3 font-mono"
        >
          <div className="flex items-center justify-between border-b-2 border-neutral-900 pb-2.5">
            <img src="/logos/logo-black.png" alt="Club Leno" className="h-6 w-auto" />
            <span className="px-2 py-1 bg-neutral-900 text-white font-bold text-xs">
              {order.paymentMethod === 'COD' ? `COD: ₹${order.total}` : 'PREPAID'}
            </span>
          </div>

          <div>
            <p className="text-[10px] font-bold uppercase text-neutral-500">Deliver To:</p>
            <p className="font-bold text-sm">{order.customer.name}</p>
            <p>{order.customer.address}</p>
            <p className="font-bold">
              {order.customer.city}, {order.customer.state} - {order.customer.pincode}
            </p>
            <p>Ph: {order.customer.phone}</p>
          </div>

          <div className="border-y-2 border-dashed border-neutral-400 py-2.5 text-center space-y-1">
            <p className="text-[10px] uppercase">{order.courier}</p>
            <div className="h-10 bg-[repeating-linear-gradient(90deg,#111_0px,#111_2px,#fff_2px,#fff_4px,#111_4px,#111_7px,#fff_7px,#fff_9px)] mx-4" />
            <p className="font-extrabold tracking-widest text-sm">
              {order.awb || `AWB-${order.id}`}
            </p>
          </div>

          <div className="flex justify-between text-[11px]">
            <span>Order: {order.id}</span>
            <span>Weight: {(totalWeight / 1000).toFixed(2)} kg</span>
          </div>

          <div className="text-[10px] text-neutral-600 pt-2 border-t border-neutral-300">
            <p className="font-bold">Return Address (RTO):</p>
            <p>{settings.businessAddress}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
