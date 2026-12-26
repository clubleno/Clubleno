export const CURRENCIES = {
  INR: { symbol: '₹', rate: 1, label: 'INR (₹)' },
  USD: { symbol: '$', rate: 0.012, label: 'USD ($)' },
  EUR: { symbol: '€', rate: 0.011, label: 'EUR (€)' },
  GBP: { symbol: '£', rate: 0.0094, label: 'GBP (£)' },
  AUD: { symbol: 'A$', rate: 0.0185, label: 'AUD (A$)' },
};

export function formatPrice(amountInINR, currencyCode = 'INR') {
  const cur = CURRENCIES[currencyCode] || CURRENCIES.INR;
  const converted = Number(amountInINR || 0) * cur.rate;
  if (currencyCode === 'INR') {
    return `${cur.symbol}${Math.round(converted).toLocaleString('en-IN')}`;
  }
  return `${cur.symbol}${converted.toFixed(2)}`;
}

export function calculateGstBreakdown(items) {
  let taxableTotal = 0;
  let gstTotal = 0;

  items.forEach((item) => {
    const lineTotal = item.price * item.quantity;
    const rate = Number(item.gstRate ?? 5);
    // Prices are GST-inclusive (standard Indian D2C retail practice)
    const taxable = lineTotal / (1 + rate / 100);
    const gst = lineTotal - taxable;
    taxableTotal += taxable;
    gstTotal += gst;
  });

  return {
    taxableTotal: Math.round(taxableTotal * 100) / 100,
    gstTotal: Math.round(gstTotal * 100) / 100,
    cgst: Math.round((gstTotal / 2) * 100) / 100,
    sgst: Math.round((gstTotal / 2) * 100) / 100,
  };
}

export function generateOrderId() {
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `CL-2026-${rand}`;
}

export function productsToCsv(products) {
  const headers = [
    'id',
    'sku',
    'name',
    'category',
    'price',
    'compareAtPrice',
    'stock',
    'hsnCode',
    'gstRate',
    'weightGrams',
    'sizes',
    'colors',
    'customizable',
    'featured',
    'image',
    'description',
  ];
  const escape = (v) => {
    const s = String(v ?? '');
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const rows = products.map((p) =>
    [
      p.id,
      p.sku,
      p.name,
      p.category,
      p.price,
      p.compareAtPrice || '',
      p.stock,
      p.hsnCode,
      p.gstRate,
      p.weightGrams,
      (p.sizes || []).join('|'),
      (p.colors || []).map((c) => `${c.name}:${c.hex}`).join('|'),
      p.customizable ? 'true' : 'false',
      p.featured ? 'true' : 'false',
      p.image,
      p.description,
    ]
      .map(escape)
      .join(',')
  );
  return [headers.join(','), ...rows].join('\n');
}

export function parseProductsCsv(csvText) {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  const splitLine = (line) => {
    const out = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === ',' && !inQuotes) {
        out.push(cur);
        cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur);
    return out;
  };

  const headers = splitLine(lines[0]).map((h) => h.trim());
  return lines.slice(1).map((line, idx) => {
    const vals = splitLine(line);
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = vals[i] ?? '';
    });
    const colors = obj.colors
      ? obj.colors.split('|').map((pair) => {
          const [name, hex] = pair.split(':');
          return { name: name || 'Black', hex: hex || '#111111' };
        })
      : [{ name: 'Jet Black', hex: '#141417' }];

    return {
      id: obj.id || `prod-csv-${Date.now()}-${idx}`,
      sku: obj.sku || `CL-CSV-${idx + 1}`,
      name: obj.name || 'Imported Tee',
      category: obj.category || 'Oversized Tees',
      price: Number(obj.price) || 999,
      compareAtPrice: Number(obj.compareAtPrice) || 1299,
      stock: Number(obj.stock) || 25,
      hsnCode: obj.hsnCode || '61091000',
      gstRate: Number(obj.gstRate) || 5,
      weightGrams: Number(obj.weightGrams) || 280,
      sizes: obj.sizes ? obj.sizes.split('|').filter(Boolean) : ['S', 'M', 'L', 'XL'],
      colors,
      customizable: obj.customizable === 'true',
      featured: obj.featured === 'true',
      badge: obj.featured === 'true' ? 'Bestseller' : '',
      image: obj.image || '/images/prod-oversized-black.svg',
      description: obj.description || 'Premium Club Leno combed cotton apparel.',
    };
  });
}
