import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Download, Upload, X, AlertTriangle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { uploadImageFile } from '../../services/apiAdapter';
import { formatPrice, productsToCsv, parseProductsCsv } from '../../utils/formatters';

const EMPTY_FORM = {
  id: '',
  sku: '',
  name: '',
  category: 'Oversized Tees',
  price: 899,
  compareAtPrice: 1299,
  stock: 25,
  hsnCode: '61091000',
  gstRate: 5,
  weightGrams: 280,
  sizesText: 'S, M, L, XL, XXL',
  colorsText: 'Jet Black:#141417, Leno Red:#E60000',
  customizable: true,
  featured: false,
  badge: 'New',
  images: ['/images/prod-oversized-black.svg'],
  description: '',
};

export default function CatalogManager() {
  const { store, saveProduct, deleteProduct, bulkImportProducts, showToast } = useStore();
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');

  const openNew = () => setEditing({ ...EMPTY_FORM, sku: `CL-SKU-${Math.floor(100 + Math.random() * 900)}` });

  const openEdit = (p) =>
    setEditing({
      ...p,
      sizesText: (p.sizes || []).join(', '),
      colorsText: (p.colors || []).map((c) => `${c.name}:${c.hex}`).join(', '),
      images: p.images?.length ? p.images : [p.image].filter(Boolean),
    });

  const handleImagesUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const entityId = editing.sku || editing.id || 'new-product';
    const uploadedUrls = await Promise.all(
      files.map((file) => uploadImageFile(file, { folderType: 'product', entityId }))
    );
    setEditing((prev) => {
      const nextImages = [...(prev.images || []), ...uploadedUrls];
      return { ...prev, images: nextImages, image: nextImages[0] };
    });
    e.target.value = '';
  };
  const removeProductImage = (idx) => {
    setEditing((prev) => {
      const nextImages = (prev.images || []).filter((_, i) => i !== idx);
      return { ...prev, images: nextImages, image: nextImages[0] || '/images/prod-oversized-black.svg' };
    });
  };

  const setPrimaryImage = (idx) => {
    setEditing((prev) => {
      const list = [...(prev.images || [])];
      const [picked] = list.splice(idx, 1);
      const nextImages = [picked, ...list];
      return { ...prev, images: nextImages, image: nextImages[0] };
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    const sizes = editing.sizesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const colors = editing.colorsText
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean)
      .map((pair) => {
        const [name, hex] = pair.split(':');
        return { name: (name || 'Black').trim(), hex: (hex || '#141417').trim() };
      });

    saveProduct({
      id: editing.id || `prod-${Date.now()}`,
      sku: editing.sku.trim(),
      name: editing.name.trim(),
      category: editing.category,
      price: Number(editing.price),
      compareAtPrice: Number(editing.compareAtPrice) || 0,
      stock: Number(editing.stock),
      hsnCode: editing.hsnCode.trim(),
      gstRate: Number(editing.gstRate),
      weightGrams: Number(editing.weightGrams),
      sizes: sizes.length ? sizes : ['M', 'L'],
      colors: colors.length ? colors : [{ name: 'Jet Black', hex: '#141417' }],
      customizable: Boolean(editing.customizable),
      featured: Boolean(editing.featured),
      badge: editing.badge.trim(),
      image: (editing.images && editing.images[0]) || editing.image || '/images/prod-oversized-black.svg',
      images: editing.images?.length ? editing.images : [editing.image || '/images/prod-oversized-black.svg'],
      description: editing.description.trim(),
    });
    setEditing(null);
  };

  const handleExportCsv = () => {
    const csv = productsToCsv(store.products);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'club-leno-catalog.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported catalog CSV');
  };

  const handleImportCsv = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseProductsCsv(String(reader.result));
      if (parsed.length > 0) {
        bulkImportProducts(parsed);
      } else {
        showToast('No valid rows found in CSV', 'info');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const filtered = store.products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white rounded-2xl border border-neutral-200 p-4 flex flex-wrap items-center justify-between gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter by product name, SKU, or category..."
          className="flex-1 min-w-[220px] px-3.5 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:border-leno-red"
        />
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-neutral-200 hover:bg-neutral-50 text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
          <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-neutral-200 hover:bg-neutral-50 text-xs font-semibold cursor-pointer">
            <Upload className="w-3.5 h-3.5" /> Import CSV
            <input type="file" accept=".csv" onChange={handleImportCsv} className="hidden" />
          </label>
          <button
            onClick={openNew}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-leno-red hover:bg-leno-redDark text-white text-xs font-bold"
          >
            <Plus className="w-3.5 h-3.5" /> Add Product
          </button>
        </div>
      </div>

      {/* Product Table */}
      <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">SKU & HSN</th>
                <th className="py-3 px-4">Price / GST</th>
                <th className="py-3 px-4">Stock</th>
                <th className="py-3 px-4">Weight</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filtered.map((p) => {
                const isLow = p.stock <= Number(store.settings.lowStockThreshold || 10);
                return (
                  <tr key={p.id} className="hover:bg-neutral-50/70">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-11 h-11 rounded-xl object-cover bg-neutral-100 border border-neutral-200 shrink-0"
                        />
                        <div>
                          <p className="font-bold text-neutral-900">{p.name}</p>
                          <p className="text-[11px] text-neutral-500">
                            {p.category} {p.customizable && '• Customizable'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono">
                      <p className="font-semibold text-neutral-800">{p.sku}</p>
                      <p className="text-[11px] text-neutral-400">HSN {p.hsnCode}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-neutral-900">{formatPrice(p.price, 'INR')}</p>
                      <p className="text-[11px] text-neutral-500">{p.gstRate}% GST</p>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-bold ${
                          isLow ? 'bg-red-50 text-leno-red' : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {isLow && <AlertTriangle className="w-3 h-3" />}
                        {p.stock} units
                      </span>
                    </td>
                    <td className="py-3 px-4 text-neutral-600">{p.weightGrams}g</td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => openEdit(p)}
                          className="p-2 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-neutral-700"
                          title="Edit Product"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => deleteProduct(p.id)}
                          className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-leno-red"
                          title="Delete Product"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60" onClick={() => setEditing(null)} />
          <form
            onSubmit={handleSave}
            className="relative z-10 bg-white w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
              <h3 className="font-bold text-lg">
                {editing.id ? 'Edit Product' : 'Add New Club Leno Product'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 rounded-lg hover:bg-neutral-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-semibold mb-1">Product Name *</label>
                <input
                  required
                  type="text"
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">SKU Code *</label>
                <input
                  required
                  type="text"
                  value={editing.sku}
                  onChange={(e) => setEditing({ ...editing, sku: e.target.value })}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Category</label>
                <select
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white"
                >
                  <option>Oversized Tees</option>
                  <option>Custom Tees</option>
                  <option>Hoodies</option>
                  <option>Crop Tops</option>
                  <option>Accessories</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Selling Price (₹ INR) *</label>
                <input
                  required
                  type="number"
                  min={1}
                  value={editing.price}
                  onChange={(e) => setEditing({ ...editing, price: e.target.value })}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">MRP / Compare-At Price (₹)</label>
                <input
                  type="number"
                  value={editing.compareAtPrice}
                  onChange={(e) => setEditing({ ...editing, compareAtPrice: e.target.value })}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Stock Count *</label>
                <input
                  required
                  type="number"
                  min={0}
                  value={editing.stock}
                  onChange={(e) => setEditing({ ...editing, stock: e.target.value })}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Weight (grams — for courier)</label>
                <input
                  type="number"
                  value={editing.weightGrams}
                  onChange={(e) => setEditing({ ...editing, weightGrams: e.target.value })}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">HSN Code (GST Compliance)</label>
                <input
                  type="text"
                  value={editing.hsnCode}
                  onChange={(e) => setEditing({ ...editing, hsnCode: e.target.value })}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">GST Tax Rate (%)</label>
                <select
                  value={editing.gstRate}
                  onChange={(e) => setEditing({ ...editing, gstRate: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white"
                >
                  <option value={5}>5% (Apparel ≤ ₹1,000)</option>
                  <option value={12}>12% (Apparel &gt; ₹1,000)</option>
                  <option value={18}>18% (Accessories / Other)</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Sizes (comma-separated)</label>
                <input
                  type="text"
                  value={editing.sizesText}
                  onChange={(e) => setEditing({ ...editing, sizesText: e.target.value })}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Colors (Name:#HEX, ...)</label>
                <input
                  type="text"
                  value={editing.colorsText}
                  onChange={(e) => setEditing({ ...editing, colorsText: e.target.value })}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl"
                />
              </div>

              {/* Image Upload or URL */}
              <div className="sm:col-span-2 p-3 rounded-xl bg-neutral-50 border border-neutral-200 flex flex-wrap items-center gap-3">
                <img
                  src={editing.image}
                  alt="Preview"
                  className="w-14 h-14 rounded-xl object-cover bg-white border border-neutral-200"
                />
                <div className="sm:col-span-2 p-3.5 rounded-xl bg-neutral-50 border border-neutral-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">Product Gallery ({editing.images?.length || 0} images)</span>
                  <label className="px-3 py-1.5 rounded-xl bg-leno-black text-white font-semibold cursor-pointer inline-flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" /> Add Photos
                    <input type="file" multiple accept="image/*" onChange={handleImagesUpload} className="hidden" />
                  </label>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
                  {(editing.images || []).map((url, idx) => (
                    <div key={`${url}-${idx}`} className="relative group rounded-xl overflow-hidden border border-neutral-200 bg-white aspect-square">
                      <img src={url} alt={`Product ${idx + 1}`} className="w-full h-full object-cover" />
                      {idx === 0 && (
                        <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-leno-red text-white text-[9px] font-bold">
                          MAIN
                        </span>
                      )}
                      <div className="absolute inset-x-0 bottom-0 bg-black/70 p-1 flex justify-between opacity-0 group-hover:opacity-100 transition">
                        {idx !== 0 && (
                          <button type="button" onClick={() => setPrimaryImage(idx)} className="text-[9px] text-white font-bold px-1">
                            Set Main
                          </button>
                        )}
                        <button type="button" onClick={() => removeProductImage(idx)} className="text-[9px] text-red-400 font-bold ml-auto px-1">
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl"
                />
              </div>

              <div className="sm:col-span-2 flex flex-wrap items-center gap-5 pt-1">
                <label className="inline-flex items-center gap-2 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.customizable}
                    onChange={(e) => setEditing({ ...editing, customizable: e.target.checked })}
                    className="accent-leno-red w-4 h-4"
                  />
                  Enable Custom Print Studio on PDP
                </label>
                <label className="inline-flex items-center gap-2 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.featured}
                    onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                    className="accent-leno-red w-4 h-4"
                  />
                  Mark as Featured / Bestseller
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-neutral-200">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-xl border border-neutral-200 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-leno-red hover:bg-leno-redDark text-white text-xs font-bold"
              >
                Save Product Live
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
