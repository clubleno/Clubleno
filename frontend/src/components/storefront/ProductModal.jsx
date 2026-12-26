import React, { useState, useEffect } from 'react';
import {
  X,
  Check,
  Sparkles,
  Upload,
  Truck,
  ShieldCheck,
  ShoppingBag,
  Ruler,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatPrice } from '../../utils/formatters';

export default function ProductModal() {
  const { selectedProduct, setSelectedProduct, currency, addToCart, setCheckoutOpen, setCartOpen } =
    useStore();

  const [size, setSize] = useState('M');
  const [color, setColor] = useState('');
  const [qty, setQty] = useState(1);
  const [customText, setCustomText] = useState('');
  const [printPlacement, setPrintPlacement] = useState('Front Chest');
  const [artworkPreview, setArtworkPreview] = useState('');
  const [artworkFileName, setArtworkFileName] = useState('');
  const [pincode, setPincode] = useState('');
  const [pincodeMsg, setPincodeMsg] = useState('');
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const gallery = selectedProduct?.images?.length
    ? selectedProduct.images
    : [selectedProduct?.image].filter(Boolean);

  useEffect(() => {
    if (selectedProduct) {
      setActiveImageIdx(0);
      setSize(selectedProduct.sizes?.[1] || selectedProduct.sizes?.[0] || 'M');
      setColor(selectedProduct.colors?.[0]?.name || 'Default');
      setQty(1);
      setCustomText('');
      setPrintPlacement('Front Chest');
      setArtworkPreview('');
      setArtworkFileName('');
      setPincodeMsg('');
      setShowSizeGuide(false);
    }
  }, [selectedProduct]);

  if (!selectedProduct) return null;

  const handleArtworkUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    setArtworkFileName(file.name);
    reader.onload = () => setArtworkPreview(String(reader.result));
    reader.readAsDataURL(file);
  };

  const checkPincode = () => {
    if (/^[1-9][0-9]{5}$/.test(pincode.trim())) {
      setPincodeMsg('Delivery available in 3–5 business days • UPI & COD eligible');
    } else {
      setPincodeMsg('Please enter a valid 6-digit Indian pincode');
    }
  };

  const buildOptions = () => ({
    size,
    color,
    quantity: qty,
    customization:
      selectedProduct.customizable && (customText.trim() || artworkPreview)
        ? {
            text: customText.trim() || 'Custom Artwork Upload',
            placement: printPlacement,
            hasArtwork: Boolean(artworkPreview),
            artworkDataUrl: artworkPreview || '',
            artworkFileName: artworkFileName || 'customer-artwork.png',
          }
        : null,
  });

  const handleAdd = () => {
    addToCart(selectedProduct, buildOptions());
    setSelectedProduct(null);
  };

  const handleBuyNow = () => {
    addToCart(selectedProduct, buildOptions());
    setSelectedProduct(null);
    setCartOpen(false);
    setCheckoutOpen(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
      <div
        className="fixed inset-0 bg-black/65 backdrop-blur-xs"
        onClick={() => setSelectedProduct(null)}
      />
      <div className="relative z-10 bg-white w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl shadow-2xl grid md:grid-cols-2">
        <button
          onClick={() => setSelectedProduct(null)}
          aria-label="Close product modal"
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/90 hover:bg-neutral-100 shadow flex items-center justify-center"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left: Product Image + Live Custom Preview Overlay */}
        <div className="relative bg-neutral-100 min-h-[340px] flex flex-col justify-between p-4 gap-3">
          <div className="relative flex-1 flex items-center justify-center">
            <img
              src={gallery[activeImageIdx] || selectedProduct.image}
              alt={selectedProduct.name}
              className="w-full max-h-[420px] object-contain rounded-2xl"
            />
          </div>

          {gallery.length > 1 && (
            <div className="flex items-center justify-center gap-2 overflow-x-auto pb-1">
              {gallery.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`w-14 h-14 rounded-xl overflow-hidden border-2 shrink-0 transition ${
                    idx === activeImageIdx ? 'border-leno-red scale-105' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={imgUrl} alt={`View ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Details & Customizer */}
        <div className="p-5 sm:p-7 space-y-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-neutral-500">
              <span>{selectedProduct.category}</span>
              <span>•</span>
              <span className="font-mono">{selectedProduct.sku}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-neutral-950 mt-1">
              {selectedProduct.name}
            </h2>
            <div className="flex items-baseline gap-2.5 mt-2">
              <span className="text-2xl font-extrabold text-neutral-950">
                {formatPrice(selectedProduct.price, currency)}
              </span>
              {selectedProduct.compareAtPrice > selectedProduct.price && (
                <span className="text-sm text-neutral-400 line-through">
                  {formatPrice(selectedProduct.compareAtPrice, currency)}
                </span>
              )}
              <span className="text-[11px] text-neutral-500">
                Inclusive of {selectedProduct.gstRate}% GST (HSN {selectedProduct.hsnCode})
              </span>
            </div>
          </div>

          <p className="text-sm text-neutral-600 leading-relaxed">{selectedProduct.description}</p>

          {/* Color Selector */}
          {selectedProduct.colors?.length > 0 && (
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
                Color: <span className="text-neutral-900">{color}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {selectedProduct.colors.map((c) => (
                  <button
                    key={c.name}
                    onClick={() => setColor(c.name)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition ${
                      color === c.name
                        ? 'border-leno-black bg-neutral-900 text-white'
                        : 'border-neutral-200 hover:border-neutral-400 text-neutral-700'
                    }`}
                  >
                    <span
                      style={{ backgroundColor: c.hex }}
                      className="w-3.5 h-3.5 rounded-full border border-neutral-300"
                    />
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Size Selector */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                Select Size
              </p>
              <button
                onClick={() => setShowSizeGuide((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-leno-red hover:underline"
              >
                <Ruler className="w-3.5 h-3.5" />
                Size Guide
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {(selectedProduct.sizes || ['M']).map((s) => (
                <button
                  key={s}
                  onClick={() => setSize(s)}
                  className={`min-w-[44px] h-10 px-3 rounded-xl text-xs font-bold border transition ${
                    size === s
                      ? 'bg-leno-black text-white border-leno-black'
                      : 'bg-white text-neutral-800 border-neutral-200 hover:border-neutral-900'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
            {showSizeGuide && (
              <div className="mt-3 p-3 rounded-xl bg-neutral-50 border border-neutral-200 text-xs">
                <p className="font-bold mb-1.5">Oversized Fit Chart (Inches)</p>
                <div className="grid grid-cols-4 gap-1 text-neutral-600">
                  <span className="font-semibold">Size</span>
                  <span className="font-semibold">Chest</span>
                  <span className="font-semibold">Length</span>
                  <span className="font-semibold">Shoulder</span>
                  <span>S</span><span>42"</span><span>27.5"</span><span>20"</span>
                  <span>M</span><span>44"</span><span>28.5"</span><span>21"</span>
                  <span>L</span><span>46"</span><span>29.5"</span><span>22"</span>
                  <span>XL</span><span>48"</span><span>30.5"</span><span>23"</span>
                </div>
              </div>
            )}
          </div>

          {/* Custom Tee Personalization Box */}
          {selectedProduct.customizable && (
            <div className="p-4 rounded-2xl bg-red-50/60 border border-red-200/80 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-leno-red">
                <Sparkles className="w-3.5 h-3.5" />
                Customize This Piece (Optional • Free Preview)
              </div>
              <input
                type="text"
                maxLength={32}
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="Type custom text (e.g. CLUB LENO 26 or Your Name)"
                className="w-full px-3 py-2 text-sm bg-white border border-neutral-200 rounded-xl focus:outline-none focus:border-leno-red"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={printPlacement}
                  onChange={(e) => setPrintPlacement(e.target.value)}
                  className="px-3 py-2 text-xs font-medium bg-white border border-neutral-200 rounded-xl"
                >
                  <option>Front Chest</option>
                  <option>Full Back Print</option>
                  <option>Left Pocket Logo</option>
                  <option>Sleeve Text</option>
                </select>
                <label className="flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white border border-dashed border-neutral-300 rounded-xl cursor-pointer hover:border-leno-red">
                  <Upload className="w-3.5 h-3.5 text-leno-red" />
                  <span>{artworkPreview ? 'Change Artwork' : 'Upload PNG'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleArtworkUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          )}

          {/* Pincode Delivery Checker */}
          <div className="space-y-1.5">
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="Enter 6-digit pincode to check delivery"
                className="flex-1 px-3 py-2 text-xs border border-neutral-200 rounded-xl focus:outline-none focus:border-neutral-900"
              />
              <button
                onClick={checkPincode}
                className="px-4 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-xs font-semibold text-neutral-900"
              >
                Check
              </button>
            </div>
            {pincodeMsg && (
              <p className="text-xs font-medium text-emerald-700 flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                {pincodeMsg}
              </p>
            )}
          </div>

          {/* Quantity & Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <div className="inline-flex items-center justify-between border border-neutral-200 rounded-xl px-2 h-12 sm:w-28">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="w-8 h-8 font-bold text-lg"
              >
                −
              </button>
              <span className="font-bold text-sm">{qty}</span>
              <button
                onClick={() => setQty((q) => Math.min(selectedProduct.stock || 10, q + 1))}
                className="w-8 h-8 font-bold text-lg"
              >
                +
              </button>
            </div>
            <button
              disabled={selectedProduct.stock <= 0}
              onClick={handleAdd}
              className="flex-1 h-12 rounded-xl bg-leno-black hover:bg-neutral-800 disabled:bg-neutral-300 text-white font-semibold text-sm flex items-center justify-center gap-2 transition"
            >
              <ShoppingBag className="w-4 h-4" />
              {selectedProduct.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
            <button
              disabled={selectedProduct.stock <= 0}
              onClick={handleBuyNow}
              className="flex-1 h-12 rounded-xl bg-leno-red hover:bg-leno-redDark disabled:bg-neutral-300 text-white font-semibold text-sm transition"
            >
              Buy Now
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px] text-neutral-500">
            <span className="inline-flex items-center gap-1">
              <Truck className="w-3.5 h-3.5 text-neutral-700" /> Free shipping ₹999+
            </span>
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-neutral-700" /> 100% Secure UPI / COD
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
