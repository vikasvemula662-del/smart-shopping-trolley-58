// src/services/api.js - Frontend API client communicating with FastAPI backend
const API_BASE_URL = (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.VITE_API_URL)
  ? import.meta.env.VITE_API_URL
  : "http://127.0.0.1:8000";

/**
 * Fetch all products from FastAPI backend
 * GET /api/products
 */
export async function fetchProducts() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/products`);
    if (!response.ok) {
      throw new Error(`Failed to fetch products: ${response.status} ${response.statusText}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("[API] Error in fetchProducts():", error);
    throw error;
  }
}

/**
 * Search products by query term
 * GET /api/products/search?q={query}
 */
export async function searchProducts(query) {
  try {
    const encoded = encodeURIComponent(query || "");
    const response = await fetch(`${API_BASE_URL}/api/products/search?q=${encoded}`);
    if (!response.ok) {
      throw new Error(`Failed to search products: ${response.status} ${response.statusText}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error(`[API] Error in searchProducts("${query}"):`, error);
    throw error;
  }
}

/**
 * Authenticate a customer with email and password.
 * POST /api/auth/login  (OAuth2 form-encoded: username + password)
 *
 * Returns: { access_token, token_type, user }
 * Throws an Error with a user-friendly message on failure.
 */
export async function loginUser(email, password) {
  // FastAPI OAuth2PasswordRequestForm expects form-encoded body with
  // field names "username" and "password" (not JSON).
  const formBody = new URLSearchParams();
  formBody.append("username", email);
  formBody.append("password", password);

  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: formBody.toString()
  });

  if (!response.ok) {
    let detail = "Login failed. Please check your credentials.";
    try {
      const err = await response.json();
      if (err && err.detail) detail = err.detail;
    } catch (_) {}
    if (detail.toLowerCase().includes("incorrect")) {
      detail = "Incorrect email or password. Please try again.";
    } else if (detail.toLowerCase().includes("deactivated")) {
      detail = "Your account has been deactivated. Contact support.";
    }
    throw new Error(detail);
  }

  const data = await response.json();
  return data;
}

/**
 * Register a new CUSTOMER account.
 * POST /api/auth/register-customer
 * Role is always forced to CUSTOMER on the backend.
 *
 * @param {string} name
 * @param {string} email
 * @param {string} password
 * @param {string} [phone]
 * Returns: UserOut object { id, name, email, phone, role, is_active, created_at }
 */
export async function registerCustomer(name, email, password, phone) {
  const body = { name, email, password };
  if (phone) body.phone = phone;

  const response = await fetch(`${API_BASE_URL}/api/auth/register-customer`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    let detail = "Registration failed. Please try again.";
    try {
      const err = await response.json();
      if (err && err.detail) detail = err.detail;
    } catch (_) {}
    if (detail.toLowerCase().includes("already exists") || detail.toLowerCase().includes("already registered")) {
      detail = "An account with this email already exists.";
    }
    throw new Error(detail);
  }

  return await response.json();
}

/**
 * Register a new ADMIN account.
 * POST /api/auth/register-admin
 * Role is always forced to ADMIN on the backend.
 *
 * @param {string} name
 * @param {string} email
 * @param {string} password
 * @param {string} [phone]
 * Returns: UserOut object
 */
export async function registerAdmin(name, email, password, phone) {
  const body = { name, email, password };
  if (phone) body.phone = phone;

  const response = await fetch(`${API_BASE_URL}/api/auth/register-admin`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    let detail = "Admin registration failed. Please try again.";
    try {
      const err = await response.json();
      if (err && err.detail) detail = err.detail;
    } catch (_) {}
    if (detail.toLowerCase().includes("already exists") || detail.toLowerCase().includes("already registered")) {
      detail = "An account with this email already exists.";
    }
    throw new Error(detail);
  }

  return await response.json();
}

/**
 * Admin-only login. Backend rejects non-ADMIN accounts with 403.
 * POST /api/auth/admin-login  (OAuth2 form-encoded: username + password)
 *
 * Returns: { access_token, token_type, user }
 */
export async function loginAdmin(email, password) {
  const formBody = new URLSearchParams();
  formBody.append("username", email);
  formBody.append("password", password);

  const response = await fetch(`${API_BASE_URL}/api/auth/admin-login`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: formBody.toString()
  });

  if (!response.ok) {
    let detail = "Login failed. Please check your credentials.";
    try {
      const err = await response.json();
      if (err && err.detail) detail = err.detail;
    } catch (_) {}
    if (detail.toLowerCase().includes("incorrect")) {
      detail = "Incorrect email or password.";
    } else if (detail.toLowerCase().includes("admin access required")) {
      detail = "Admin access required. This is not an admin account.";
    } else if (detail.toLowerCase().includes("deactivated")) {
      detail = "This account has been deactivated.";
    }
    throw new Error(detail);
  }

  return await response.json();
}


// ---------- HELPER: get auth header ----------
function getAuthHeaders() {
  const token = typeof localStorage !== 'undefined' ? localStorage.getItem('sc_access_token') : null;
  const type  = typeof localStorage !== 'undefined' ? (localStorage.getItem('sc_token_type') || 'bearer') : 'bearer';
  return token ? { 'Authorization': `${type} ${token}` } : {};
}

// ---------- CART SESSION ----------

/**
 * Start a new cart session for a trolley.
 * POST /api/cart/start
 * Returns: { success, message, session_id, session_code }
 */
export async function startCartSession(trolleyNumber = 'TROLLEY-001', userId = null) {
  const body = { trolley_number: trolleyNumber };
  if (userId) body.user_id = userId;
  const response = await fetch(`${API_BASE_URL}/api/cart/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify(body)
  });
  if (!response.ok) {
    let detail = 'Failed to start cart session.';
    try { const err = await response.json(); if (err && err.detail) detail = err.detail; } catch (_) {}
    throw new Error(detail);
  }
  return await response.json();
}

/**
 * Get current cart session details (items, totals).
 * GET /api/cart/{session_id}
 */
export async function getCart(sessionId) {
  const response = await fetch(`${API_BASE_URL}/api/cart/${sessionId}`, {
    headers: { ...getAuthHeaders() }
  });
  if (!response.ok) {
    let detail = 'Failed to fetch cart.';
    try { const err = await response.json(); if (err && err.detail) detail = err.detail; } catch (_) {}
    throw new Error(detail);
  }
  return await response.json();
}

/**
 * Add a product to the cart session.
 * POST /api/cart/{session_id}/items
 * Returns: { success, message, item_id, subtotal }
 */
export async function addCartItem(sessionId, productId, quantity = 1) {
  const response = await fetch(`${API_BASE_URL}/api/cart/${sessionId}/items`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify({ product_id: productId, quantity, camera_verified: false, weight_verified: false })
  });
  if (!response.ok) {
    let detail = 'Failed to add item to cart.';
    try { const err = await response.json(); if (err && err.detail) detail = err.detail; } catch (_) {}
    throw new Error(detail);
  }
  return await response.json();
}

/**
 * Remove an item from the cart session.
 * DELETE /api/cart/{session_id}/items/{item_id}
 */
export async function removeCartItemFromSession(sessionId, itemId) {
  const response = await fetch(`${API_BASE_URL}/api/cart/${sessionId}/items/${itemId}`, {
    method: 'DELETE',
    headers: { ...getAuthHeaders() }
  });
  if (!response.ok) {
    let detail = 'Failed to remove cart item.';
    try { const err = await response.json(); if (err && err.detail) detail = err.detail; } catch (_) {}
    throw new Error(detail);
  }
  return await response.json();
}

/**
 * Checkout the cart and create an order.
 * POST /api/cart/{session_id}/checkout
 * Returns: { success, message, order_id, order_number, total_amount }
 */
export async function checkoutCart(sessionId) {
  const response = await fetch(`${API_BASE_URL}/api/cart/${sessionId}/checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() }
  });
  if (!response.ok) {
    let detail = 'Checkout failed.';
    try { const err = await response.json(); if (err && err.detail) detail = err.detail; } catch (_) {}
    throw new Error(detail);
  }
  return await response.json();
}

// ---------- PAYMENTS ----------

/**
 * Create a payment record for an order.
 * POST /api/payments/create
 * Returns: PaymentOut { id, order_id, amount, payment_method, qr_reference, status, ... }
 */
export async function createPayment(orderId, paymentMethod = 'mock') {
  const response = await fetch(`${API_BASE_URL}/api/payments/create`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify({ order_id: orderId, payment_method: (paymentMethod || 'MOCK').toUpperCase() })
  });
  if (!response.ok) {
    let detail = 'Failed to create payment.';
    try { const err = await response.json(); if (err && err.detail) detail = err.detail; } catch (_) {}
    throw new Error(detail);
  }
  return await response.json();
}

/**
 * Get payment status.
 * GET /api/payments/{payment_id}
 */
export async function getPayment(paymentId) {
  const response = await fetch(`${API_BASE_URL}/api/payments/${paymentId}`, {
    headers: { ...getAuthHeaders() }
  });
  if (!response.ok) {
    let detail = 'Failed to fetch payment status.';
    try { const err = await response.json(); if (err && err.detail) detail = err.detail; } catch (_) {}
    throw new Error(detail);
  }
  return await response.json();
}

/**
 * Simulate payment success (mock demo).
 * POST /api/payments/{payment_id}/simulate-success
 */
export async function simulatePaymentSuccess(paymentId) {
  const response = await fetch(`${API_BASE_URL}/api/payments/${paymentId}/simulate-success`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() }
  });
  if (!response.ok) {
    let detail = 'Failed to simulate payment success.';
    try { const err = await response.json(); if (err && err.detail) detail = err.detail; } catch (_) {}
    throw new Error(detail);
  }
  return await response.json();
}

// Global window exposure for universal accessibility across scripts
if (typeof window !== "undefined") {
  window.SmartCartAPI = {
    API_BASE_URL,
    fetchProducts,
    searchProducts,
    loginUser,
    loginAdmin,
    registerCustomer,
    registerAdmin,
    startCartSession,
    getCart,
    addCartItem,
    removeCartItemFromSession,
    checkoutCart,
    createPayment,
    getPayment,
    simulatePaymentSuccess
  };
}
