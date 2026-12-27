/**
 * Club Leno Full-Stack API Adapter
 * Connects to the Node.js + Express + Prisma backend when VITE_API_BASE_URL is running,
 * and gracefully falls back to browser localStorage if running frontend-only.
 */

const STORAGE_KEY = 'club_leno_store_v1';
const AUTH_KEY = 'club_leno_auth_v1';
export const API_BASE = import.meta.env.VITE_API_BASE_URL || 'https://clubleno-backend.onrender.com/api';

export function getStoredAuth() {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredAuth(auth) {
  if (!auth) {
    localStorage.removeItem(AUTH_KEY);
  } else {
    localStorage.setItem(AUTH_KEY, JSON.stringify(auth));
  }
}

function authHeaders() {
  const auth = getStoredAuth();
  return auth?.token ? { Authorization: `Bearer ${auth.token}` } : {};
}

export async function checkBackendHealth() {
  try {
    const res = await fetch(`${API_BASE}/health`);
    return res.ok;
  } catch {
    return false;
  }
}

export async function loginAdmin(email, password) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Login failed');
  setStoredAuth(data);
  return data;
}

export async function loadStoreState(fallbackData) {
  try {
    const res = await fetch(`${API_BASE}/store/bootstrap`);
    if (res.ok) {
      const remote = await res.json();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(remote));
      return { ...fallbackData, ...remote };
    }
  } catch {
    // Backend not running — use localStorage fallback cleanly
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return { ...fallbackData, ...JSON.parse(raw) };
    }
  } catch (err) {
    console.warn('Could not read localStorage state:', err);
  }
  return fallbackData;
}

export async function persistStoreState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('LocalStorage quota warning:', err);
  }

  const auth = getStoredAuth();
  if (auth?.token) {
    try {
      await fetch(`${API_BASE}/store/sync`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(),
        },
        body: JSON.stringify(state),
      });
    } catch {
      // Silently stay resilient if offline
    }
  }
}

export async function uploadImageFile(file, { folderType = 'product', entityId = 'general' } = {}) {
  try {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('folderType', folderType);
    formData.append('entityId', entityId);
    const res = await fetch(`${API_BASE}/store/upload`, {
      method: 'POST',
      body: formData,
    });
    if (res.ok) {
      const data = await res.json();
      return data.url;
    }
  } catch {
    // Fallback to inline DataURL when backend is offline
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export async function submitOrderToBackend(order) {
  try {
    const res = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order),
    });
    if (res.ok) return await res.json();
  } catch {
    // Handled locally in StoreContext when backend is offline
  }
  return order;
}

export async function createRazorpayOrder(amountInINR, receipt) {
  try {
    const res = await fetch(`${API_BASE}/integrations/razorpay/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amountInINR, receipt }),
    });
    if (res.ok) return await res.json();
  } catch {
    return { mode: 'sandbox', orderId: `order_local_${Date.now()}` };
  }
  return { mode: 'sandbox', orderId: `order_local_${Date.now()}` };
}

export function clearStoreState() {
  localStorage.removeItem(STORAGE_KEY);
}

// Append to frontend/src/services/apiAdapter.js
const CUSTOMER_AUTH_KEY = 'club_leno_customer_auth_v1';

export function getCustomerAuth() {
  try {
    const raw = localStorage.getItem(CUSTOMER_AUTH_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setCustomerAuth(data) {
  if (!data) localStorage.removeItem(CUSTOMER_AUTH_KEY);
  else localStorage.setItem(CUSTOMER_AUTH_KEY, JSON.stringify(data));
}

function customerHeaders() {
  const auth = getCustomerAuth();
  return auth?.token
    ? { 'Content-Type': 'application/json', Authorization: `Bearer ${auth.token}` }
    : { 'Content-Type': 'application/json' };
}

export async function customerRegister(payload) {
  const res = await fetch(`${API_BASE}/customer/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Registration failed');
  setCustomerAuth(data);
  return data;
}

export async function customerLogin(email, password) {
  const res = await fetch(`${API_BASE}/customer/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Login failed');
  setCustomerAuth(data);
  return data;
}

export async function fetchCustomerProfile() {
  const res = await fetch(`${API_BASE}/customer/profile`, { headers: customerHeaders() });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load profile');
  return data; // { customer, orders }
}

export async function saveCustomerAddress(address) {
  const res = await fetch(`${API_BASE}/customer/addresses`, {
    method: 'POST',
    headers: customerHeaders(),
    body: JSON.stringify(address),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Could not save address');
  return data.addresses;
}

export async function deleteCustomerAddress(addressId) {
  const res = await fetch(`${API_BASE}/customer/addresses/${addressId}`, {
    method: 'DELETE',
    headers: customerHeaders(),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Could not delete address');
  return data.addresses;
}
