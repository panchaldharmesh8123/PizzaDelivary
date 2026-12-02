const BASE_URL = '/api';

/**
 * Common request helper with JWT header attachment
 */
async function apiRequest(endpoint, method = 'GET', body = null, isAdmin = false) {
  const token = isAdmin 
    ? (localStorage.getItem('slicehaven_admin_token') || localStorage.getItem('slicehaven_token'))
    : localStorage.getItem('slicehaven_token');

  const headers = {
    'Content-Type': 'application/json'
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const options = {
    method,
    headers
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, options);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }

  return data;
}

export const api = {
  // Public & User Auth
  auth: {
    register: (userData) => apiRequest('/auth/register', 'POST', userData),
    verifyEmail: (token) => apiRequest(`/auth/verify-email?token=${token}`, 'GET'),
    resendVerification: (email) => apiRequest('/auth/resend-verification', 'POST', { email }),
    login: (credentials) => apiRequest('/auth/login', 'POST', credentials),
    forgotPassword: (email) => apiRequest('/auth/forgot-password', 'POST', { email }),
    resetPassword: (payload) => apiRequest('/auth/reset-password', 'POST', payload),
    me: () => apiRequest('/auth/me', 'GET')
  },

  // Dedicated Admin Auth
  adminAuth: {
    login: (credentials) => apiRequest('/admin/auth/login', 'POST', credentials)
  },

  // Pizzas
  pizzas: {
    getAll: () => apiRequest('/pizzas', 'GET'),
    getById: (id) => apiRequest(`/pizzas/${id}`, 'GET')
  },

  // Inventory
  inventory: {
    getAll: (category) => apiRequest(category ? `/inventory?category=${category}` : '/inventory', 'GET'),
    getAdminAll: () => apiRequest('/inventory/admin', 'GET', null, true),
    updateItem: (id, payload) => apiRequest(`/inventory/${id}`, 'PUT', payload, true),
    triggerAudit: () => apiRequest('/inventory/audit', 'POST', null, true),
    getAlerts: () => apiRequest('/inventory/alerts', 'GET', null, true)
  },

  // Orders & Payments
  orders: {
    createRazorpayOrder: (orderPayload) => apiRequest('/orders/razorpay/create-order', 'POST', orderPayload),
    verifyRazorpayPayment: (paymentPayload) => apiRequest('/orders/razorpay/verify-payment', 'POST', paymentPayload),
    getMyOrders: () => apiRequest('/orders/my-orders', 'GET'),
    getById: (id) => apiRequest(`/orders/${id}`, 'GET')
  },

  // Admin Order Management
  adminOrders: {
    getAll: (status) => apiRequest(status ? `/admin/orders?status=${status}` : '/admin/orders', 'GET', null, true),
    updateStatus: (id, status, note) => apiRequest(`/admin/orders/${id}/status`, 'PATCH', { status, note }, true),
    getMetrics: () => apiRequest('/admin/orders/metrics', 'GET', null, true)
  }
};

export default api;
