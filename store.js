/* Rap Scene data layer: browser UI -> secure same-origin Node API -> Supabase PostgreSQL. */
(() => {
  'use strict';
  const TOKEN_KEY = 'rs_auth_token', USER_KEY = 'rs_auth_user';
  let products = [], settings = { payments: [{ id: 'cod', label: 'Cash on Delivery', enabled: true }] };
  let user = null, role = null;
  const token = () => localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY) || '';
  const request = async (path, options = {}) => {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    if (token()) headers.Authorization = `Bearer ${token()}`;
    const response = await fetch(path, { ...options, headers });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `Request failed (${response.status}).`);
    return data;
  };
  const saveAuth = (data, remember = true) => {
    localStorage.removeItem(TOKEN_KEY); sessionStorage.removeItem(TOKEN_KEY);
    (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, data.token);
    (remember ? localStorage : sessionStorage).setItem(USER_KEY, JSON.stringify(data.user)); user = data.user; role = data.user.role || (data.user.id === 'rap-scene-admin' ? 'admin' : 'customer');
  };
  const DB = {
    uid: p => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    async init(seed = []) {
      try {
        const [remoteProducts, remoteSettings] = await Promise.all([request('/api/products'), request('/api/settings')]);
        products = remoteProducts;
        settings = remoteSettings;
        if (!products.length && seed.length) { await request('/api/seed', { method: 'POST', body: JSON.stringify({ products: seed }) }); products = seed; }
      } catch (error) { console.error('Rap Scene API:', error); throw error; }
      const saved = sessionStorage.getItem(USER_KEY) || localStorage.getItem(USER_KEY); try { user = saved ? JSON.parse(saved) : null; } catch { user = null; }
      if (token()) { try { user = await request('/api/auth/me'); (sessionStorage.getItem(TOKEN_KEY) ? sessionStorage : localStorage).setItem(USER_KEY, JSON.stringify(user)); role = user.role || 'customer'; } catch { DB.logout(); } }
      return true;
    },
    getProducts() { return products.slice(); },
    async saveProducts(list) { await request('/api/admin/products', { method: 'PUT', body: JSON.stringify({ products: list }) }); products = list.slice(); return true; },
    getSettings() { return settings; },
    async saveSettings(value) { await request('/api/admin/settings', { method: 'PUT', body: JSON.stringify(value) }); settings = value; return true; },
    currentUser() { return user; },
    isAdmin() { return role === 'admin' || user?.role === 'admin'; },
    async register(payload) { const data = await request('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }); saveAuth(data, true); return data.user; },
    async login(identifier, password, remember = true) { const data = await request('/api/auth/login', { method: 'POST', body: JSON.stringify({ identifier, password }) }); saveAuth(data, remember); return data.user; },
    async adminLogin(identifier, password) { const data = await request('/api/auth/admin-login', { method: 'POST', body: JSON.stringify({ email: identifier, password }) }); saveAuth(data, false); return true; },
    logout() { localStorage.removeItem(TOKEN_KEY); sessionStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); sessionStorage.removeItem(USER_KEY); user = null; role = null; },
    adminLogout() { DB.logout(); },
    async addOrder(order) { return request('/api/orders', { method: 'POST', body: JSON.stringify(order) }); },
    async updateUser(_id, _patch) { return true; },
    async getAdminData() { const [orders, users, allProducts] = await Promise.all([request('/api/admin/orders'), request('/api/admin/customers'), request('/api/admin/products')]); products = allProducts; return { orders, users, products: allProducts }; },
    async updateOrder(code, patch) { return request(`/api/admin/orders/${encodeURIComponent(code)}`, { method: 'PATCH', body: JSON.stringify(patch) }); },
    async deleteOrder(code) { return request(`/api/admin/orders/${encodeURIComponent(code)}`, { method: 'DELETE' }); },
    async exportAll() { return JSON.stringify(await request('/api/admin/export'), null, 2); }
  };
  window.RS_DB = DB;
})();
