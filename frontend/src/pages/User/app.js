// ============================================================
// NEXCART – APP.JS
// ============================================================

// ---------- CATEGORY PRODUCTS CATALOG ----------
const CATEGORY_PRODUCTS = {
  'Fruits': [
    { pid:'fr1', icon:'🍎', name:'Fresh Red Apple', weight:'500g', price:60 },
    { pid:'fr2', icon:'🍌', name:'Banana (Dozen)', weight:'12 pcs', price:45 },
    { pid:'fr3', icon:'🍞­', name:'Alphonso Mango', weight:'1 kg', price:120 },
    { pid:'fr4', icon:'🍇', name:'Black Grapes', weight:'500g', price:80 },
    { pid:'fr5', icon:'🍉', name:'Watermelon', weight:'~2 kg', price:55 }
  ],
  'Vegetables': [
    { pid:'vg1', icon:'🍅', name:'Fresh Tomato', weight:'500g', price:25 },
    { pid:'vg2', icon:'🧅', name:'Onion', weight:'1 kg', price:30 },
    { pid:'vg3', icon:'🍞”', name:'Potato', weight:'1 kg', price:35 },
    { pid:'vg4', icon:'🍞•', name:'Carrot', weight:'500g', price:28 },
    { pid:'vg5', icon:'🍞¬', name:'Spinach', weight:'250g', price:20 }
  ],
  'Dairy': [
    { pid:'dy1', icon:'🍞›', name:'Amul Full Cream Milk', weight:'1 Litre', price:60 },
    { pid:'dy2', icon:'🧈', name:'Amul Butter', weight:'100g', price:55 },
    { pid:'dy3', icon:'🧀', name:'Amul Cheese Slices', weight:'200g', price:80 },
    { pid:'dy4', icon:'🍶', name:'Amul Curd', weight:'400g', price:40 },
    { pid:'dy5', icon:'🍞ž', name:'Fresh Paneer', weight:'200g', price:75 }
  ],
  'Snacks': [
    { pid:'sn1', icon:'🍞”', name:"Lay's Classic Salted", weight:'70g', price:20 },
    { pid:'sn2', icon:'🍿', name:'Kurkure Masala', weight:'90g', price:20 },
    { pid:'sn3', icon:'🍪', name:'Oreo Biscuits', weight:'120g', price:35 },
    { pid:'sn4', icon:'🌰', name:'Haldirams Namkeen', weight:'200g', price:50 },
    { pid:'sn5', icon:'🍜', name:'Maggi 2-Minute Noodles', weight:'70g', price:14 }
  ],
  'Meat': [
    { pid:'mt1', icon:'🍗', name:'Chicken Breast', weight:'500g', price:150 },
    { pid:'mt2', icon:'🍞©', name:'Mutton Curry Cut', weight:'500g', price:280 },
    { pid:'mt3', icon:'🐟', name:'Fresh Fish Fillet', weight:'500g', price:180 },
    { pid:'mt4', icon:'🦐', name:'Tiger Prawns', weight:'250g', price:220 },
    { pid:'mt5', icon:'🍞š', name:'Farm Fresh Eggs', weight:'6 pcs', price:55 }
  ],
  'Personal Care': [
    { pid:'pc1', icon:'🧴', name:"Head & Shoulders Shampoo", weight:'180ml', price:120 },
    { pid:'pc2', icon:'🧼', name:'Dove Beauty Soap', weight:'100g', price:45 },
    { pid:'pc3', icon:'🦷', name:'Colgate Total Toothpaste', weight:'150g', price:85 },
    { pid:'pc4', icon:'💆', name:'Garnier Face Wash', weight:'100ml', price:99 },
    { pid:'pc5', icon:'🧻', name:'Vaseline Body Lotion', weight:'200ml', price:135 }
  ],
  'Beverages': [
    { pid:'bv1', icon:'🍞¤', name:'Coca-Cola 750ml', weight:'750ml', price:40 },
    { pid:'bv2', icon:'🧃', name:'Tropicana Orange Juice', weight:'1 Litre', price:95 },
    { pid:'bv3', icon:'🫖', name:'Tata Tea Gold', weight:'250g', price:115 },
    { pid:'bv4', icon:'💧', name:'Bisleri Water', weight:'1 Litre', price:20 },
    { pid:'bv5', icon:'⚡', name:'Red Bull Energy Drink', weight:'250ml', price:125 }
  ],
  'Bakery': [
    { pid:'bk1', icon:'🍞', name:'Britannia Atta Bread', weight:'400g', price:40 },
    { pid:'bk2', icon:'🎁‚', name:'Chocolate Fudge Cake', weight:'300g', price:180 },
    { pid:'bk3', icon:'🧁', name:'Blueberry Muffin', weight:'80g', price:55 },
    { pid:'bk4', icon:'🍩', name:'Assorted Cookie Box', weight:'200g', price:90 },
    { pid:'bk5', icon:'🍞', name:'Butter Croissant', weight:'2 pcs', price:70 }
  ]
};

// ---------- STATE + PERSISTENCE ----------
const DEFAULT_CART = [
  { id: 'dy1', icon: '🍞›', name: 'Amul Full Cream Milk', qty: 2, unit: 60 },
  { id: 'bk1', icon: '🍞', name: 'Britannia Atta Bread', qty: 1, unit: 40 },
  { id: 'fr1', icon: '🍎', name: 'Fresh Red Apple', qty: 3, unit: 60 },
  { id: 'mt5', icon: '🍞š', name: 'Farm Fresh Eggs', qty: 1, unit: 55 },
  { id: 'dy3', icon: '🧀', name: 'Amul Cheese Slices', qty: 1, unit: 80 }
];
const DEFAULT_LIST = [
  { id: 1, name: 'Milk', done: true }, { id: 2, name: 'Bread', done: true },
  { id: 3, name: 'Rice', done: false }, { id: 4, name: 'Eggs', done: false }, { id: 5, name: 'Butter', done: false }
];
function loadState() {
  try { const s = localStorage.getItem('nx_state'); if (s) return JSON.parse(s); } catch(e) {}
  return null;
}
function saveState() {
  try { localStorage.setItem('nx_state', JSON.stringify(state)); } catch(e) {}
}
const _saved = loadState();
const state = {
  scanQty: 1,
  budget: _saved ? _saved.budget : 600,
  cart: _saved ? _saved.cart : DEFAULT_CART,
  shoppingList: _saved ? _saved.shoppingList : DEFAULT_LIST,
  appliedCoupons: _saved ? _saved.appliedCoupons : [],
  selectedPayment: _saved ? _saved.selectedPayment : 'upi',
  user: _saved ? _saved.user : { name:'Vikas Kumar', phone:'+91 98765 43210', email:'vikas.kumar@nexcart.in', address:'B-42, Sector 18, Noida – 201301' },
  loggedIn: false
};
// ---------- CART TOTALS (coupon-aware) ----------
function getCartTotals() {
  let sub = 0; state.cart.forEach(i => sub += i.qty * i.unit);
  let disc = 0;
  state.appliedCoupons.forEach(code => {
    const c = coupons.find(x => x.code === code); if (!c) return;
    if (c.type === 'pct') disc += sub * (c.value / 100);
    else if (!c.minCart || sub >= c.minCart) disc += c.value;
  });
  disc = Math.round(disc);
  const tax = Math.round((sub - disc) * 0.05);
  return { subtotal: sub, discount: disc, tax, total: sub - disc + tax };
}

const coupons = [
  { code: 'SAVE20', discount: '20% OFF', desc: 'Flat 20% on all items', exp: '31 May 2026', color: 'var(--primary)', type:'pct', value:20 },
  { code: 'DAIRY20', discount: '₹30 OFF', desc: 'On dairy products above ₹100', exp: '20 May 2026', color: 'var(--accent)', type:'flat', value:30, minCart:100 },
  { code: 'FRESH50', discount: '₹50 OFF', desc: 'Fresh fruits & vegetables', exp: '25 May 2026', color: 'var(--warn)', type:'flat', value:50 },
  { code: 'MUNCH15', discount: '15% OFF', desc: 'All snacks & beverages', exp: '30 May 2026', color: '#e53935', type:'pct', value:15 }
];

const recommendations = [
  { icon: '🧈', pair: 'Bread →', name: 'Amul Butter', price: '₹55' },
  { icon: '🍞£', pair: 'Milk →', name: 'Kellogg\'s Corn Flakes', price: '₹120' },
  { icon: '🍞¤', pair: 'Chips →', name: 'Thums Up 750ml', price: '₹40' },
  { icon: '🍯', pair: 'Bread →', name: 'Dabur Honey 250g', price: '₹95' }
];

const freqItems = [
  { icon: '🫙', name: 'Tata Salt 1kg', price: '₹25' },
  { icon: '🛢️', name: 'Fortune Sunflower Oil', price: '₹145' },
  { icon: '🍅', name: 'Tomato Ketchup 500g', price: '₹72' }
];

const rewards = [
  { title: '₹50 Cashback', pts: '200 pts', icon: '💰' },
  { title: 'Free Product', pts: '350 pts', icon: '🎁' },
  { title: '10% Extra Discount', pts: '150 pts', icon: '🏷️' },
  { title: 'Priority Billing', pts: '100 pts', icon: '⚡' }
];

const pointsHistory = [
  { desc: 'Purchase on 10 May', pts: '+45', type: 'earn' },
  { desc: 'Redeemed Cashback', pts: '-50', type: 'spend' },
  { desc: 'Purchase on 5 May', pts: '+30', type: 'earn' },
  { desc: 'Birthday Bonus', pts: '+100', type: 'earn' }
];

// ---------- NAVIGATION ----------

// Helper: show or hide the login error message div
function setLoginError(msg) {
  const errEl = document.getElementById('login-error-msg');
  if (!errEl) return;
  if (msg) {
    errEl.textContent = msg;
    errEl.style.display = 'block';
  } else {
    errEl.textContent = '';
    errEl.style.display = 'none';
  }
}

// Real login using FastAPI  POST /api/auth/login
// For guest button (screenId='screen-dashboard', no email), bypass auth.
async function loginAndGo(screenId) {
  const emailEl = document.getElementById('login-email');
  const passEl  = document.getElementById('login-pass');
  const email   = emailEl ? emailEl.value.trim() : '';
  const pass    = passEl  ? passEl.value : '';

  // ---------- GUEST / BYPASS ----------
  // "Continue as Guest" sends screenId='screen-dashboard' with empty email
  if (!email && screenId === 'screen-dashboard') {
    state.loggedIn = true;
    state.user = { name: 'Guest', phone: '', email: '', address: '' };
    saveState();
    setLoginError('');
    document.getElementById('screen-login').classList.remove('active');
    document.getElementById('app-shell').classList.add('active');
    goTo(screenId);
    return;
  }

  // ---------- VALIDATION ----------
  if (!email) {
    setLoginError('Please enter your email address.');
    if (emailEl) { emailEl.style.borderColor = 'var(--danger)'; setTimeout(() => emailEl.style.borderColor = '', 2000); }
    return;
  }
  if (!pass) {
    setLoginError('Please enter your password.');
    if (passEl) { passEl.style.borderColor = 'var(--danger)'; setTimeout(() => passEl.style.borderColor = '', 2000); }
    return;
  }

  // ---------- REAL FASTAPI LOGIN ----------
  // Disable the button to prevent double-click
  const btnEl = document.getElementById('btn-login');
  if (btnEl) { btnEl.disabled = true; btnEl.textContent = 'Signing in...'; }
  setLoginError('');

  try {
    // Try to get loginUser from the API service module
    let loginFn;
    try {
      const mod = await import('../../services/api.js');
      loginFn = mod.loginUser;
    } catch (_) {
      // Fallback: use globally exposed function
      if (window.SmartCartAPI && window.SmartCartAPI.loginUser) {
        loginFn = window.SmartCartAPI.loginUser;
      }
    }

    if (!loginFn) {
      throw new Error('API service not available. Please refresh and try again.');
    }

    const result = await loginFn(email, pass);
    // result = { access_token, token_type, user }

    // Store JWT token in localStorage for later authenticated requests
    localStorage.setItem('sc_access_token', result.access_token);
    localStorage.setItem('sc_token_type', result.token_type || 'bearer');

    // Update app state with real user info from backend
    state.loggedIn = true;
    state.user = {
      name:    result.user.name    || 'Customer',
      email:   result.user.email   || email,
      phone:   result.user.phone   || '',
      address: state.user ? (state.user.address || '') : ''
    };
    saveState();
    setLoginError('');

    console.log('[NexCart] Login successful. User:', result.user.name, '| Role:', result.user.role);
    showToast('\u2705 Welcome back, ' + result.user.name + '!');

    // Start backend cart session (non-blocking; UI proceeds immediately)
    (async () => {
      try {
        const mod = await import('../../services/api.js');
        const sessionData = await mod.startCartSession('TROLLEY-001', result.user.id || null);
        state.sessionId = sessionData.session_id;
        state.backendItemIds = {};
        console.log('[NexCart] Cart session started:', sessionData.session_id, '| Code:', sessionData.session_code);
      } catch (sessErr) {
        console.warn('[NexCart] Could not start backend cart session (continuing in local mode):', sessErr.message);
      }
    })();

    document.getElementById('screen-login').classList.remove('active');
    document.getElementById('app-shell').classList.add('active');
    goTo(screenId);

  } catch (err) {
    // Show user-friendly error; reset button
    const msg = err.message || 'Login failed. Please try again.';
    setLoginError(msg);
    if (emailEl) { emailEl.style.borderColor = 'var(--danger)'; setTimeout(() => emailEl.style.borderColor = '', 3000); }
    if (passEl)  { passEl.style.borderColor  = 'var(--danger)'; setTimeout(() => passEl.style.borderColor  = '', 3000); }
    console.error('[NexCart] Login error:', err);
  } finally {
    // Re-enable button
    if (btnEl) { btnEl.disabled = false; btnEl.textContent = 'Sign In \u2192'; }
  }
}

function goTo(screenId) {
  // Handle login screen separately
  if (screenId === 'screen-login') {
    document.getElementById('app-shell').classList.remove('active');
    document.getElementById('screen-login').classList.add('active');
    return;
  }
  // Update sidebar active button
  document.querySelectorAll('.sb-btn').forEach(b => b.classList.remove('active'));
  const navBtn = document.getElementById('snav-' + screenId);
  if (navBtn) navBtn.classList.add('active');
  // Switch content screen
  document.querySelectorAll('#content-area .screen').forEach(s => s.classList.remove('active'));
  const target = document.getElementById(screenId);
  if (target) target.classList.add('active');
  // Render screen data
  if (screenId === 'screen-cart') renderCart();
  if (screenId === 'screen-list') renderList();
  if (screenId === 'screen-recommendations') renderRecommendations();
  if (screenId === 'screen-coupons') renderCoupons();
  if (screenId === 'screen-loyalty') renderLoyalty();
  if (screenId === 'screen-analytics') renderAnalytics();
  if (screenId === 'screen-profile') renderProfile();
}

// ---------- FASTAPI BACKEND API INTEGRATION ----------
async function getApiService() {
  try {
    const mod = await import('../../services/api.js');
    return mod;
  } catch (err) {
    if (typeof window !== 'undefined' && window.SmartCartAPI) {
      return window.SmartCartAPI;
    }
    return {
      fetchProducts: async () => {
        const res = await fetch('http://127.0.0.1:8000/api/products');
        if (!res.ok) throw new Error('API request failed');
        return await res.json();
      },
      searchProducts: async (q) => {
        const res = await fetch(`http://127.0.0.1:8000/api/products/search?q=${encodeURIComponent(q)}`);
        if (!res.ok) throw new Error('Search request failed');
        return await res.json();
      }
    };
  }
}

async function loadBackendProducts() {
  try {
    const api = await getApiService();
    const products = await api.fetchProducts();
    if (products && Array.isArray(products) && products.length > 0) {
      console.log(`[NexCart] Loaded ${products.length} products from FastAPI backend:`, products);
      window.__backendProducts = products;
      
      const catMap = { 1: 'Dairy', 2: 'Snacks', 3: 'Staples', 4: 'Personal Care', 5: 'Beverages' };
      const iconMap = {
        'Amul Full Cream Milk 500ml': '🍞›',
        'Bingo Chips 25g': '🍞”',
        'Aashirvaad Atta 1kg': '🌾',
        'Dettol Soap 125g': '🧼',
        'Parle-G Biscuits 200g': '🍪'
      };

      Object.values(catMap).forEach(cname => {
        if (!CATEGORY_PRODUCTS[cname]) CATEGORY_PRODUCTS[cname] = [];
      });

      for (const cname in CATEGORY_PRODUCTS) {
        CATEGORY_PRODUCTS[cname] = CATEGORY_PRODUCTS[cname].filter(p => !p.fromApi);
      }

      products.forEach(p => {
        const cat = catMap[p.category_id] || 'Snacks';
        const weight = p.expected_weight ? (p.expected_weight >= 1.0 ? `${p.expected_weight} kg` : `${Math.round(p.expected_weight * 1000)}g`) : '';
        const icon = iconMap[p.name] || '📍¦';
        CATEGORY_PRODUCTS[cat].unshift({
          pid: `api_${p.id}`,
          apiId: p.id,
          icon: icon,
          name: p.name,
          weight: weight,
          price: p.price,
          fromApi: true
        });
      });
      console.log('[NexCart] Category products populated from MySQL.');
    }
  } catch (err) {
    console.warn('[NexCart] Could not load products from backend, falling back to mock catalog:', err);
  }
}

// ---------- SCANNER ----------
let appReady = false;
window.addEventListener('DOMContentLoaded', async () => {
  if (state.loggedIn) {
    document.getElementById('screen-login').classList.remove('active');
    document.getElementById('app-shell').classList.add('active');
    goTo('screen-dashboard');
  }
  renderCart(); renderList(); renderRecommendations(); renderCoupons(); renderLoyalty();
  setupSearch();
  await loadBackendProducts();
  setTimeout(() => { appReady = true; updateSidebarStats(); }, 400);
});

// ---------- SEARCH (FASTAPI POWERED) ----------
function setupSearch() {
  const input = document.querySelector('#screen-dashboard .search-input');
  if (!input) return;
  const wrap = input.closest('.card'); if (!wrap) return;
  wrap.style.position = 'relative';
  const dd = document.createElement('div');
  dd.id = 'srch-dd';
  dd.style.cssText = 'position:absolute;top:100%;left:0;right:0;z-index:999;background:var(--surface);border:1px solid var(--border);border-radius:var(--radius-sm);box-shadow:var(--shadow);max-height:300px;overflow-y:auto;display:none';
  wrap.appendChild(dd);

  let searchTimeout = null;
  input.addEventListener('input', () => {
    clearTimeout(searchTimeout);
    const q = input.value.trim();
    if (q.length < 2) { dd.style.display = 'none'; return; }

    searchTimeout = setTimeout(async () => {
      let results = [];
      try {
        const api = await getApiService();
        const apiRes = await api.searchProducts(q);
        if (apiRes && Array.isArray(apiRes) && apiRes.length > 0) {
          const iconMap = {
            'Amul Full Cream Milk 500ml': '🍞›',
            'Bingo Chips 25g': '🍞”',
            'Aashirvaad Atta 1kg': '🌾',
            'Dettol Soap 125g': '🧼',
            'Parle-G Biscuits 200g': '🍪'
          };
          results = apiRes.map(p => ({
            pid: `api_${p.id}`,
            icon: iconMap[p.name] || '📍¦',
            name: p.name,
            weight: p.expected_weight ? (p.expected_weight >= 1.0 ? `${p.expected_weight} kg` : `${Math.round(p.expected_weight * 1000)}g`) : '',
            price: p.price,
            fromApi: true
          }));
        }
      } catch (err) {
        console.warn('[Search] Backend search error, falling back to local search:', err);
      }

      if (!results.length) {
        const ALL = Object.values(CATEGORY_PRODUCTS).flat();
        const qLow = q.toLowerCase();
        results = ALL.filter(p => p.name.toLowerCase().includes(qLow) || (p.cat||'').toLowerCase().includes(qLow)).slice(0, 8);
      }

      if (!results.length) {
        dd.innerHTML = '<div style="padding:1rem;color:var(--text-muted);text-align:center">No results</div>';
      } else {
        dd.innerHTML = results.map(p => `
          <div onclick="quickAdd('${p.pid}', '${p.icon}', '${p.name.replace(/'/g, "\\'")}', ${p.price})" style="display:flex;align-items:center;gap:.75rem;padding:.7rem 1rem;cursor:pointer;border-bottom:1px solid var(--border)" onmouseover="this.style.background='var(--surface2)'" onmouseout="this.style.background=''">
            <span style="font-size:1.4rem">${p.icon}</span>
            <div style="flex:1">
              <b style="font-size:.9rem">${p.name}</b>
              ${p.fromApi ? '<span style="font-size:.65rem;background:#1565C0;color:#fff;padding:1px 5px;border-radius:4px;margin-left:6px;font-weight:600">MySQL</span>' : ''}
              <br><span style="font-size:.75rem;color:var(--text-muted)">${p.weight||''}</span>
            </div>
            <b style="color:var(--primary)">₹${p.price}</b>
          </div>
        `).join('');
      }
      dd.style.display = 'block';
    }, 150);
  });
  document.addEventListener('click', e => { if (!wrap.contains(e.target)) dd.style.display = 'none'; });
}
function quickAdd(pid, icon, name, price) {
  const ex = state.cart.find(c => String(c.id)===String(pid));
  if (ex) ex.qty++; else state.cart.push({ id:pid, icon, name, qty:1, unit:price });
  saveState(); renderCart(); updateSidebarStats();
  showToast('✅ '+name+' added!');
  const dd = document.getElementById('srch-dd'); if (dd) dd.style.display='none';
  const inp = document.querySelector('#screen-dashboard .search-input'); if (inp) inp.value='';
  // Sync to backend if session is active and pid is a real product id (small integer)
  if (state.sessionId && !isNaN(pid) && parseInt(pid) < 10000) {
    (async () => {
      try {
        const mod = await import('../../services/api.js');
        const res = await mod.addCartItem(state.sessionId, parseInt(pid), 1);
        if (!state.backendItemIds) state.backendItemIds = {};
        state.backendItemIds[pid] = res.item_id;
        console.log('[NexCart] Item synced to backend cart. item_id:', res.item_id);
      } catch (e) {
        console.warn('[NexCart] Could not sync item to backend cart (local only):', e.message);
      }
    })();
  }
}

function changeQty(delta) {
  state.scanQty = Math.max(1, state.scanQty + delta);
  document.getElementById('scan-qty').textContent = state.scanQty;
}

function addToCartFromScan() {
  const existing = state.cart.find(c => c.id === 1);
  if (existing) existing.qty += state.scanQty;
  else state.cart.unshift({ id: Date.now(), icon: '🍞›', name: 'Amul Full Cream Milk', qty: state.scanQty, unit: 30 });
  showToast('✅ Added to cart!');
  state.scanQty = 1;
  document.getElementById('scan-qty').textContent = 1;
  updateSidebarStats();
  showToast('✅ Added to cart!');
}

// ---------- CART ----------
function updateSidebarStats() {
  const { total } = getCartTotals();
  let count = 0; state.cart.forEach(i => count += i.qty);
  const pct = Math.min(100, (total / state.budget) * 100);
  const el    = document.getElementById('sb-total');
  const fill  = document.getElementById('sb-budget-fill-bar');
  const label = document.getElementById('sb-budget-label');
  const badge = document.getElementById('cart-badge');
  const sbCnt = document.getElementById('sb-item-count');
  if (el)    el.textContent = '₹' + total;
  if (sbCnt) sbCnt.textContent = count + ' item' + (count!==1?'s':'');
  if (fill)  { fill.style.width = pct.toFixed(0)+'%'; fill.style.background = pct>90?'linear-gradient(90deg,var(--warn),var(--danger))':'linear-gradient(90deg,var(--primary),var(--accent))'; }
  if (label) label.textContent = `${pct.toFixed(0)}% of ₹${state.budget} budget used`;
  if (badge) { badge.textContent = count; badge.style.display = count>0?'flex':'none'; }
  const cb = document.querySelector('.checkout-btn');
  if (cb) cb.textContent = `💳 Checkout · ₹${total}`;
  if (appReady) checkBudgetAlert(total);
}

function renderCart() {
  const list = document.getElementById('cart-items-list');
  if (!list) return;
  if (!state.cart.length) {
    list.innerHTML = '<div style="text-align:center;padding:2rem;color:var(--text-muted)"><div style="font-size:3rem">🛒</div><p style="margin-top:.5rem">Your cart is empty</p><button class="btn btn-primary" style="margin-top:1rem" onclick="goTo(\'screen-dashboard\')">Start Shopping</button></div>';
  } else {
    list.innerHTML = '';
    state.cart.forEach(item => {
      const div = document.createElement('div');
      div.className = 'cart-item'; div.setAttribute('data-id', item.id);
      div.innerHTML = `<span class="ci-icon">${item.icon}</span><div class="ci-info"><div class="ci-name">${item.name}</div><div class="ci-unit">₹${item.unit} / unit</div></div><div class="ci-qty-ctrl"><button class="ci-qty-btn" onclick="changeCartQty('${item.id}',-1)">−</button><span class="ci-qty-num">${item.qty}</span><button class="ci-qty-btn" onclick="changeCartQty('${item.id}',1)">+</button></div><div class="ci-price">₹${item.qty * item.unit}</div><button class="ci-remove" onclick="removeCartItem('${item.id}')">🗑</button>`;
      list.appendChild(div);
    });
  }
  const { subtotal, discount, tax, total } = getCartTotals();
  const set = (id, v) => { const el = document.getElementById(id); if(el) el.textContent = v; };
  set('cart-subtotal', '₹' + subtotal);
  set('cart-discount', '−₹' + discount);
  set('cart-gst',      '₹' + tax);
  set('cart-total-display', '₹' + total);
  updateSidebarStats(); checkBudgetAlert(total);
}

function changeCartQty(id, delta) {
  const item = state.cart.find(c => String(c.id) === String(id));
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  saveState(); renderCart(); pulseCartItem(id);
}
function pulseCartItem(id) {
  const el = document.querySelector('[data-id="' + id + '"]');
  if (!el) return;
  el.classList.add('cart-item-pulse');
  setTimeout(() => el.classList.remove('cart-item-pulse'), 400);
}
function removeCartItem(id) {
  // If we have a backend item_id for this item, delete it from backend too
  const backendItemId = state.backendItemIds ? state.backendItemIds[id] : null;
  if (state.sessionId && backendItemId) {
    (async () => {
      try {
        const mod = await import('../../services/api.js');
        await mod.removeCartItemFromSession(state.sessionId, backendItemId);
        delete state.backendItemIds[id];
        console.log('[NexCart] Item removed from backend cart. item_id:', backendItemId);
      } catch (e) {
        console.warn('[NexCart] Could not remove item from backend cart (local only):', e.message);
      }
    })();
  }
  state.cart = state.cart.filter(c => String(c.id) !== String(id));
  saveState(); renderCart(); showToast('🗑 Item removed');
}
let budgetAlerted = false;

function renderList() {
  const ul = document.getElementById('shopping-list');
  if (!ul) return;
  ul.innerHTML = '';
  state.shoppingList.forEach(item => {
    const li = document.createElement('li');
    li.className = 'list-item' + (item.done ? ' done' : '');
    li.innerHTML = `<input type="checkbox" class="list-check" ${item.done?'checked':''} onchange="toggleListItem(${item.id},this.checked)" /><span class="list-item-text">${item.name}</span><button class="list-del" onclick="deleteListItem(${item.id})">&#x2715;</button>`;
    ul.appendChild(li);
  });
}

function toggleListItem(id, done) {
  const item = state.shoppingList.find(i => i.id === id);
  if (item) { item.done = done; saveState(); renderList(); }
}
function deleteListItem(id) {
  state.shoppingList = state.shoppingList.filter(i => i.id !== id);
  saveState(); renderList(); showToast('Removed from list');
}
function addListItem() {
  const input = document.getElementById('new-item-input');
  const name = (input ? input.value.trim() : '') || 'New Item';
  state.shoppingList.push({ id: Date.now(), name, done: false });
  if (input) input.value = '';
  saveState(); renderList(); showToast('\u2705 Added: ' + name);
}
function startVoice() { showToast('\ud83c\udfa4 Voice input coming soon!'); }
function importList() { showToast('\ud83d\udcf2 Imported from mobile app!'); }

// ---------- RECOMMENDATIONS ----------
function renderRecommendations() {
  const grid = document.getElementById('rec-grid');
  grid.innerHTML = '';
  recommendations.forEach(r => {
    const div = document.createElement('div');
    div.className = 'rec-card';
    div.innerHTML = `
      <div class="rec-icon">${r.icon}</div>
      <div class="rec-pair">${r.pair}</div>
      <div class="rec-name">${r.name}</div>
      <div style="display:flex;justify-content:space-between;align-items:center">
        <span class="rec-price">${r.price}</span>
        <button class="btn btn-primary" style="padding:0.35rem 0.75rem;font-size:0.78rem" onclick="addRec('${r.name}','${r.price}')">+ Add</button>
      </div>
    `;
    grid.appendChild(div);
  });

  const fl = document.getElementById('freq-list');
  fl.innerHTML = '';
  freqItems.forEach(f => {
    const div = document.createElement('div');
    div.className = 'freq-item';
    div.innerHTML = `
      <div class="freq-info"><span class="freq-icon">${f.icon}</span><span class="freq-name">${f.name}</span></div>
      <div style="display:flex;align-items:center;gap:0.75rem">
        <span style="color:var(--accent);font-weight:700">${f.price}</span>
        <button class="btn btn-outline" style="padding:0.3rem 0.7rem;font-size:0.78rem" onclick="addRec('${f.name}','${f.price}')">Add</button>
      </div>
    `;
    fl.appendChild(div);
  });
}

function addRec(name, price) {
  const unitVal = parseInt(price.replace('₹',''));
  const ex = state.cart.find(c => c.name === name);
  if (ex) ex.qty++; else state.cart.push({ id: Date.now(), icon: '\ud83d\uded2', name, qty: 1, unit: unitVal });
  saveState(); renderCart(); updateSidebarStats(); showToast('\u2705 Added: ' + name);
}

// ---------- COUPONS ----------
function renderCoupons() {
  const list = document.getElementById('coupons-list');
  list.innerHTML = '';
  coupons.forEach(c => {
    const applied = state.appliedCoupons.includes(c.code);
    const div = document.createElement('div');
    div.className = 'coupon-card' + (applied ? ' applied' : '');
    div.innerHTML = `
      <div class="coupon-top">
        <div>
          <div class="coupon-code" style="color:${c.color}">${c.code}</div>
          <div class="coupon-desc">${c.desc}</div>
        </div>
        <div class="coupon-disc">${c.discount}</div>
      </div>
      <div class="coupon-bottom">
        <div class="coupon-exp">Expires: ${c.exp}</div>
        ${applied
          ? '<span class="coupon-applied-badge">✓ Applied</span>'
          : `<button class="btn btn-outline" style="padding:0.3rem 0.9rem;font-size:0.82rem" onclick="applySpecificCoupon('${c.code}')">Apply</button>`
        }
      </div>
    `;
    list.appendChild(div);
  });
}

function applySpecificCoupon(code) {
  if (!state.appliedCoupons.includes(code)) {
    state.appliedCoupons.push(code);
    saveState(); renderCoupons(); renderCart(); updateSidebarStats();
    const c = coupons.find(x=>x.code===code);
    showToast('\ud83c\udf89 '+code+' applied! You save '+c.discount);
  } else { showToast('Coupon already applied'); }
}
function applyCoupon() {
  const input = document.getElementById('coupon-code-input');
  const code = input.value.trim().toUpperCase();
  const found = coupons.find(c => c.code === code);
  if (!found) { showToast('\u274c Invalid coupon code'); return; }
  applySpecificCoupon(code); input.value = '';
}

// ---------- LOYALTY ----------
function renderLoyalty() {
  const rl = document.getElementById('rewards-list');
  rl.innerHTML = '';
  rewards.forEach(r => {
    const div = document.createElement('div');
    div.className = 'reward-item';
    div.innerHTML = `
      <div>
        <div class="reward-title">${r.icon} ${r.title}</div>
        <div class="reward-pts">${r.pts} required</div>
      </div>
      <button class="btn btn-primary" style="padding:0.4rem 1rem;font-size:0.82rem" onclick="redeemReward('${r.title}')">Redeem</button>
    `;
    rl.appendChild(div);
  });

  const ph = document.getElementById('points-history');
  ph.innerHTML = '';
  pointsHistory.forEach(h => {
    const div = document.createElement('div');
    div.className = 'hist-item';
    div.innerHTML = `<span>${h.desc}</span><span class="hist-pts ${h.type}">${h.pts} pts</span>`;
    ph.appendChild(div);
  });
}

function redeemReward(title) { showToast('🎁 ' + title + ' redeemed!'); }

// ---------- PAYMENT ----------
function selectPayment(type) {
  state.selectedPayment = type;
  document.querySelectorAll('.pay-method').forEach(el => {
    el.classList.remove('selected');
    el.querySelector('.pm-check').textContent = '';
  });
  const el = document.getElementById('pm-' + type);
  el.classList.add('selected');
  el.querySelector('.pm-check').textContent = '✓';
  const upiPanel = document.getElementById('upi-panel');
  upiPanel.style.display = type === 'upi' ? 'block' : 'none';
}

async function processPayment() {
  if (!state.cart.length) { showToast('\ud83d\uded2 Your cart is empty!'); return; }

  const checkoutBtn = document.querySelector('.checkout-btn');
  if (checkoutBtn) { checkoutBtn.disabled = true; checkoutBtn.textContent = '\u23f3 Processing...'; }

  try {
    if (state.sessionId) {
      showToast('\u23f3 Connecting to payment system...');
      const mod = await import('../../services/api.js');

      // Step 1: Checkout cart -> creates order in MySQL
      const checkoutResult = await mod.checkoutCart(state.sessionId);
      console.log('[NexCart] Checkout complete. Order:', checkoutResult.order_number, '| Total: \u20b9' + checkoutResult.total_amount);

      // Step 2: Create payment record
      const payMethodMap = { upi: 'UPI', cash: 'CASH', card: 'CARD' };
      const payMethod = payMethodMap[state.selectedPayment] || 'mock';
      const payment = await mod.createPayment(checkoutResult.order_id, payMethod);
      console.log('[NexCart] Payment created. payment_id:', payment.id, '| qr_ref:', payment.qr_reference);

      // Step 3: Simulate payment success (mock for demo)
      await mod.simulatePaymentSuccess(payment.id);
      console.log('[NexCart] Payment simulated as SUCCESS for payment_id:', payment.id);

      // Step 4: Save order to local history
      const orders = JSON.parse(localStorage.getItem('nx_orders') || '[]');
      orders.unshift({
        id: checkoutResult.order_number,
        date: new Date().toLocaleDateString('en-IN', {day:'2-digit', month:'short', year:'numeric'}),
        items: state.cart.length,
        status: 'paid',
        amount: checkoutResult.total_amount
      });
      localStorage.setItem('nx_orders', JSON.stringify(orders.slice(0, 10)));

      // Reset backend cart session
      state.sessionId = null;
      state.backendItemIds = {};

    } else {
      console.warn('[NexCart] No backend session active. Using local-only payment simulation.');
      showToast('\u23f3 Processing payment (offline mode)...');
      await new Promise(r => setTimeout(r, 1200));
      const orders = JSON.parse(localStorage.getItem('nx_orders') || '[]');
      const { total } = getCartTotals();
      orders.unshift({
        id: 'NX-' + Math.floor(Math.random() * 9000 + 1000),
        date: new Date().toLocaleDateString('en-IN', {day:'2-digit', month:'short', year:'numeric'}),
        items: state.cart.length,
        status: 'delivered',
        amount: total
      });
      localStorage.setItem('nx_orders', JSON.stringify(orders.slice(0, 10)));
    }

    state.cart = [];
    saveState();
    updateSidebarStats();
    showToast('\u2705 Payment successful! Thank you for shopping.');
    goTo('screen-receipt');

  } catch (err) {
    console.error('[NexCart] Payment/checkout error:', err);
    showToast('\u274c Payment failed: ' + (err.message || 'Please try again.'));
  } finally {
    if (checkoutBtn) { checkoutBtn.disabled = false; checkoutBtn.textContent = '\ud83d\udecb\ufe0f Checkout'; }
  }
}

// ---------- RECEIPT ----------
function renderReceipt() {
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' });
  const timeStr = now.toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' });
  const orderId = 'CC' + Math.floor(Math.random() * 900000 + 100000);

  let subtotal = 0;
  state.cart.forEach(i => subtotal += i.qty * i.unit);
  const disc = Math.round(subtotal * 0.2);
  const tax = Math.round((subtotal - disc) * 0.05);
  const total = subtotal - disc + tax;

  const card = document.getElementById('receipt-card');
  card.innerHTML = `
    <div class="receipt-header">
      <span>Order #${orderId}</span>
      <span>${dateStr}, ${timeStr}</span>
    </div>
    ${state.cart.map(item => `
      <div class="receipt-item">
        <span>${item.icon} ${item.name} ×${item.qty}</span>
        <span>₹${item.qty * item.unit}</span>
      </div>
    `).join('')}
    <div class="receipt-totals">
      <div class="summary-row"><span>Subtotal</span><span>₹${subtotal}</span></div>
      <div class="summary-row discount"><span>Discount</span><span>−₹${disc}</span></div>
      <div class="summary-row"><span>GST</span><span>₹${tax}</span></div>
      <div class="summary-row total"><span>TOTAL PAID</span><span style="color:var(--accent)">₹${total}</span></div>
    </div>
    <p style="text-align:center;font-size:0.78rem;color:var(--text-muted);margin-top:0.75rem">Thank you for shopping with NexCart 🛒</p>
  `;
}

function shareReceipt(type) { showToast(type === 'email' ? '📍§ Receipt sent to email!' : '💬 Receipt sent via SMS!'); }
function downloadPDF() { showToast('⬇ Downloading receipt PDF...'); }

// ---------- CATEGORY BROWSER ----------
function showCategory(name) {
  const products = CATEGORY_PRODUCTS[name] || [];
  const icons = { Fruits:'🍎', Vegetables:'🍞¦', Dairy:'🍞›', Snacks:'🍿', Meat:'🍞©', 'Personal Care':'🧴', Beverages:'🍞¤', Bakery:'🧁' };
  document.getElementById('cat-screen-title').textContent = (icons[name] || '🛍️') + ' ' + name;
  document.getElementById('cat-screen-sub').textContent = products.length + ' products available · Auto-detected by AI camera in cart';
  const grid = document.getElementById('cat-products-grid');
  grid.innerHTML = products.map(p => `
    <div class="cat-product-card" id="card-${p.pid}">
      <div class="cp-icon">${p.icon}</div>
      <div class="cp-name">${p.name}</div>
      <div class="cp-weight">${p.weight}</div>
      <div class="cp-price">₹${p.price}</div>
    </div>
  `).join('');
  goTo('screen-category');
}

function addCatProduct(pid, icon, name, price) {
  const existing = state.cart.find(c => c.id === pid);
  if (existing) {
    existing.qty++;
  } else {
    state.cart.push({ id: pid, icon, name, qty: 1, unit: price });
  }
  showToast('✅ ' + name + ' added to cart!');
  updateSidebarStats();
}


// ---------- SPEND ANALYTICS ----------
const CAT_MAP = { 1:'Dairy', 2:'Bakery', 3:'Fruits', 4:'Protein', 5:'Dairy' };
const CAT_COLORS = { Dairy:'#7c5cfc', Bakery:'#00d9a3', Fruits:'#ffb02e', Protein:'#ff4f6d', Other:'#8892a8' };

function renderAnalytics() {
  const catSpend = {};
  let total = 0;
  state.cart.forEach(item => {
    const cat = CAT_MAP[item.id] || 'Other';
    catSpend[cat] = (catSpend[cat] || 0) + item.qty * item.unit;
    total += item.qty * item.unit;
  });
  document.getElementById('donut-total').textContent = '₹' + total;
  const entries = Object.entries(catSpend);
  let pct = 0, gradient = '';
  entries.forEach(([cat, amt]) => {
    const share = (amt / total) * 100;
    gradient += `${CAT_COLORS[cat]||'#8892a8'} ${pct.toFixed(1)}% ${(pct+share).toFixed(1)}%,`;
    pct += share;
  });
  const donut = document.getElementById('donut-chart');
  donut.style.background = `conic-gradient(${gradient.slice(0,-1)})`;
  document.getElementById('chart-legend').innerHTML = entries.map(([cat, amt]) =>
    `<div class="legend-item"><div class="legend-dot" style="background:${CAT_COLORS[cat]||'#8892a8'}"></div><span class="legend-name">${cat}</span><span class="legend-val">₹${amt}</span><span class="legend-pct">${((amt/total)*100).toFixed(1)}%</span></div>`
  ).join('');
  document.getElementById('cat-table').innerHTML = '<tr><th>Category</th><th>Qty</th><th>Spent</th><th>Share</th></tr>' +
    entries.map(([cat, amt]) => {
      const qty = state.cart.filter(i=>(CAT_MAP[i.id]||'Other')===cat).reduce((a,b)=>a+b.qty,0);
      return `<tr><td><span style="color:${CAT_COLORS[cat]||'#8892a8'}">●</span> ${cat}</td><td>${qty}</td><td>₹${amt}</td><td>${((amt/total)*100).toFixed(0)}%</td></tr>`;
    }).join('');
}

// ---------- NUTRITION SUMMARY ----------
const NUT = {
  1:{ cal:62, protein:3.2, fat:3.5, carbs:4.8 },
  2:{ cal:265, protein:9.0, fat:3.2, carbs:49.0 },
  3:{ cal:52,  protein:0.3, fat:0.2, carbs:14.0 },
  4:{ cal:155, protein:13.0, fat:11.0, carbs:1.1 },
  5:{ cal:315, protein:19.0, fat:26.0, carbs:0 }
};
function renderNutrition() {
  const grid = document.getElementById('nut-grid');
  const bars = document.getElementById('nut-bars');
  if (!grid) return;
  let cal=0, pro=0, fat=0, carb=0;
  state.cart.forEach(i => {
    const n = NUT[i.id] || { cal:80, protein:2, fat:2, carbs:10 };
    cal+=n.cal*i.qty; pro+=n.protein*i.qty; fat+=n.fat*i.qty; carb+=n.carbs*i.qty;
  });
  grid.innerHTML = `
    <div class="nut-item"><div class="nut-val" style="color:var(--warn)">${Math.round(cal)}</div><div class="nut-label">Calories (kcal)</div></div>
    <div class="nut-item"><div class="nut-val" style="color:var(--primary)">${pro.toFixed(1)}g</div><div class="nut-label">Protein</div></div>
    <div class="nut-item"><div class="nut-val" style="color:var(--danger)">${fat.toFixed(1)}g</div><div class="nut-label">Total Fat</div></div>
    <div class="nut-item"><div class="nut-val" style="color:var(--accent)">${carb.toFixed(1)}g</div><div class="nut-label">Carbohydrates</div></div>`;
  const defs = [{l:'Calories',v:cal,max:2000,c:'var(--warn)'},{l:'Protein',v:pro,max:50,c:'var(--primary)'},{l:'Fat',v:fat,max:65,c:'var(--danger)'},{l:'Carbs',v:carb,max:300,c:'var(--accent)'}];
  bars.innerHTML = defs.map(d => {
    const p = Math.min(100,(d.v/d.max)*100).toFixed(0);
    return `<div class="nut-bar-row"><div class="nut-bar-label"><span>${d.l}</span><span style="color:${d.c}">${Math.round(d.v)} / ${d.max}</span></div><div class="nut-bar"><div class="nut-fill" style="width:${p}%;background:${d.c}"></div></div></div>`;
  }).join('');
}

// ---------- BUDGET ALERT ----------
function checkBudgetAlert(total) {
  if (!appReady) return;
  if (total === undefined) total = getCartTotals().total;
  const pct = (total / state.budget) * 100;
  if (pct >= 85 && !budgetAlerted) {
    budgetAlerted = true;
    const rem = state.budget - total;
    document.getElementById('modal-title').textContent = pct>=100 ? '\ud83d\udea8 Budget Exceeded!' : '\u26a0\ufe0f Budget Alert!';
    document.getElementById('modal-msg').textContent = pct>=100
      ? `You've exceeded your \u20b9${state.budget} budget by \u20b9${Math.abs(rem)}. Consider removing some items.`
      : `You've used ${Math.round(pct)}% of your \u20b9${state.budget} budget. Only \u20b9${Math.max(0,rem)} remaining.`;
    document.getElementById('modal-bar-fill').style.width = Math.min(100,pct).toFixed(0)+'%';
    setTimeout(() => document.getElementById('budget-modal').classList.add('show'), 400);
  }
  if (pct < 85) budgetAlerted = false;
}
function closeModal() { document.getElementById('budget-modal').classList.remove('show'); }
function toggleBudgetEdit() {
  const row = document.getElementById('budget-input-row');
  const input = document.getElementById('budget-input');
  const vis = row.style.display !== 'none' && row.style.display !== '';
  row.style.display = vis ? 'none' : 'flex';
  if (!vis) { input.value = state.budget; input.focus(); }
}
function saveBudget() {
  const val = parseInt(document.getElementById('budget-input').value);
  if (!val || val < 100) { showToast('\u274c Enter a valid budget (min \u20b9100)'); return; }
  state.budget = val; budgetAlerted = false;
  document.getElementById('budget-input-row').style.display = 'none';
  saveState(); updateSidebarStats(); showToast('\u2705 Budget set to \u20b9' + val);
}
// ---------- BILLING RENDER ----------
function renderBilling() {
  const { subtotal, discount, tax, total } = getCartTotals();
  const amtEl = document.getElementById('billing-amount');
  if (amtEl) amtEl.textContent = '\u20b9' + total;
  const bd = document.getElementById('billing-breakdown');
  if (bd) bd.innerHTML = `<div class="summary-row"><span>Subtotal</span><span>\u20b9${subtotal}</span></div><div class="summary-row discount"><span>Discount</span><span>\u2212\u20b9${discount}</span></div><div class="summary-row"><span>GST (5%)</span><span>\u20b9${tax}</span></div><div class="summary-row total"><span>Total Payable</span><span style="color:var(--accent)">\u20b9${total}</span></div>`;
}
// ---------- PROFILE ----------
function renderProfile() {
  const u = state.user || {};
  ['profile-name','profile-name-val'].forEach(id => { const el=document.getElementById(id); if(el) el.textContent=u.name||'Vikas Kumar'; });
  ['profile-phone-val'].forEach(id => { const el=document.getElementById(id); if(el) el.textContent=u.phone||''; });
  ['profile-email-val'].forEach(id => { const el=document.getElementById(id); if(el) el.textContent=u.email||''; });
  ['profile-addr-val'].forEach(id => { const el=document.getElementById(id); if(el) el.textContent=u.address||''; });
}

// ---------- TOAST ----------
function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 2500);
}

// ========== CUSTOMER REGISTRATION FUNCTIONS ==========

/**
 * Show the registration panel, hide the login screen.
 */
function showRegisterPanel() {
  const loginScreen = document.getElementById('screen-login');
  const regScreen   = document.getElementById('screen-register');
  if (loginScreen) loginScreen.classList.remove('active');
  if (loginScreen) loginScreen.style.display = 'none';
  if (regScreen)   { regScreen.style.display = 'flex'; regScreen.classList.add('active'); }
  // Clear any previous messages
  setRegError('');
  setRegSuccess('');
}

/**
 * Go back to the login panel from the register panel.
 */
function showLoginPanel() {
  const loginScreen = document.getElementById('screen-login');
  const regScreen   = document.getElementById('screen-register');
  if (regScreen)   { regScreen.style.display = 'none'; regScreen.classList.remove('active'); }
  if (loginScreen) { loginScreen.style.display = ''; loginScreen.classList.add('active'); }
}

function setRegError(msg) {
  const el = document.getElementById('reg-error-msg');
  if (!el) return;
  el.textContent = msg;
  el.style.display = msg ? 'block' : 'none';
}

function setRegSuccess(msg) {
  const el = document.getElementById('reg-success-msg');
  if (!el) return;
  el.textContent = msg;
  el.style.display = msg ? 'block' : 'none';
}

/**
 * Handle the "Create Account" button click in the User portal.
 * Calls POST /api/auth/register-customer via api.js registerCustomer().
 */
async function doRegisterCustomer() {
  const name  = (document.getElementById('reg-name')  || {}).value  || '';
  const email = (document.getElementById('reg-email') || {}).value  || '';
  const phone = (document.getElementById('reg-phone') || {}).value  || '';
  const pass  = (document.getElementById('reg-pass')  || {}).value  || '';

  // Basic frontend validation
  if (!name.trim()) { setRegError('Please enter your full name.'); return; }
  if (!email.trim()) { setRegError('Please enter your email address.'); return; }
  if (!pass || pass.length < 6) { setRegError('Password must be at least 6 characters.'); return; }

  const btn = document.getElementById('btn-register');
  if (btn) { btn.disabled = true; btn.textContent = 'Creating account...'; }
  setRegError('');
  setRegSuccess('');

  try {
    // Get registerCustomer function from api.js
    let registerFn;
    try {
      const mod = await import('../../services/api.js');
      registerFn = mod.registerCustomer;
    } catch (_) {
      if (window.SmartCartAPI && window.SmartCartAPI.registerCustomer) {
        registerFn = window.SmartCartAPI.registerCustomer;
      }
    }

    if (!registerFn) {
      setRegError('Registration service unavailable. Please try again later.');
      return;
    }

    const user = await registerFn(name.trim(), email.trim(), pass, phone.trim() || undefined);
    // Success!
    setRegSuccess('Account created successfully! You can now log in.');

    // Pre-fill the login email field and switch back to login after 1.5s
    setTimeout(() => {
      const loginEmailEl = document.getElementById('login-email');
      if (loginEmailEl) loginEmailEl.value = email.trim();
      showLoginPanel();
      showToast('\u2705 Account created! Please log in.');
    }, 1500);

  } catch (err) {
    setRegError(err.message || 'Registration failed. Please try again.');
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Create Account \u2192'; }
  }
}
