// ============================================================
// NEXCART – APP.JS
// ============================================================

// ---------- CATEGORY PRODUCTS CATALOG ----------
const CATEGORY_PRODUCTS = {
  'Fruits': [
    { pid:'fr1', icon:'🍎', name:'Fresh Red Apple', weight:'500g', price:60 },
    { pid:'fr2', icon:'🍌', name:'Banana (Dozen)', weight:'12 pcs', price:45 },
    { pid:'fr3', icon:'🥭', name:'Alphonso Mango', weight:'1 kg', price:120 },
    { pid:'fr4', icon:'🍇', name:'Black Grapes', weight:'500g', price:80 },
    { pid:'fr5', icon:'🍉', name:'Watermelon', weight:'~2 kg', price:55 }
  ],
  'Vegetables': [
    { pid:'vg1', icon:'🍅', name:'Fresh Tomato', weight:'500g', price:25 },
    { pid:'vg2', icon:'🧅', name:'Onion', weight:'1 kg', price:30 },
    { pid:'vg3', icon:'🥔', name:'Potato', weight:'1 kg', price:35 },
    { pid:'vg4', icon:'🥕', name:'Carrot', weight:'500g', price:28 },
    { pid:'vg5', icon:'🥬', name:'Spinach', weight:'250g', price:20 }
  ],
  'Dairy': [
    { pid:'dy1', icon:'🥛', name:'Amul Full Cream Milk', weight:'1 Litre', price:60 },
    { pid:'dy2', icon:'🧈', name:'Amul Butter', weight:'100g', price:55 },
    { pid:'dy3', icon:'🧀', name:'Amul Cheese Slices', weight:'200g', price:80 },
    { pid:'dy4', icon:'🍶', name:'Amul Curd', weight:'400g', price:40 },
    { pid:'dy5', icon:'🥞', name:'Fresh Paneer', weight:'200g', price:75 }
  ],
  'Snacks': [
    { pid:'sn1', icon:'🥔', name:"Lay's Classic Salted", weight:'70g', price:20 },
    { pid:'sn2', icon:'🍿', name:'Kurkure Masala', weight:'90g', price:20 },
    { pid:'sn3', icon:'🍪', name:'Oreo Biscuits', weight:'120g', price:35 },
    { pid:'sn4', icon:'🌰', name:'Haldirams Namkeen', weight:'200g', price:50 },
    { pid:'sn5', icon:'🍜', name:'Maggi 2-Minute Noodles', weight:'70g', price:14 }
  ],
  'Meat': [
    { pid:'mt1', icon:'🍗', name:'Chicken Breast', weight:'500g', price:150 },
    { pid:'mt2', icon:'🥩', name:'Mutton Curry Cut', weight:'500g', price:280 },
    { pid:'mt3', icon:'🐟', name:'Fresh Fish Fillet', weight:'500g', price:180 },
    { pid:'mt4', icon:'🦐', name:'Tiger Prawns', weight:'250g', price:220 },
    { pid:'mt5', icon:'🥚', name:'Farm Fresh Eggs', weight:'6 pcs', price:55 }
  ],
  'Personal Care': [
    { pid:'pc1', icon:'🧴', name:"Head & Shoulders Shampoo", weight:'180ml', price:120 },
    { pid:'pc2', icon:'🧼', name:'Dove Beauty Soap', weight:'100g', price:45 },
    { pid:'pc3', icon:'🦷', name:'Colgate Total Toothpaste', weight:'150g', price:85 },
    { pid:'pc4', icon:'💆', name:'Garnier Face Wash', weight:'100ml', price:99 },
    { pid:'pc5', icon:'🧻', name:'Vaseline Body Lotion', weight:'200ml', price:135 }
  ],
  'Beverages': [
    { pid:'bv1', icon:'🥤', name:'Coca-Cola 750ml', weight:'750ml', price:40 },
    { pid:'bv2', icon:'🧃', name:'Tropicana Orange Juice', weight:'1 Litre', price:95 },
    { pid:'bv3', icon:'🫖', name:'Tata Tea Gold', weight:'250g', price:115 },
    { pid:'bv4', icon:'💧', name:'Bisleri Water', weight:'1 Litre', price:20 },
    { pid:'bv5', icon:'⚡', name:'Red Bull Energy Drink', weight:'250ml', price:125 }
  ],
  'Bakery': [
    { pid:'bk1', icon:'🍞', name:'Britannia Atta Bread', weight:'400g', price:40 },
    { pid:'bk2', icon:'🎂', name:'Chocolate Fudge Cake', weight:'300g', price:180 },
    { pid:'bk3', icon:'🧁', name:'Blueberry Muffin', weight:'80g', price:55 },
    { pid:'bk4', icon:'🍩', name:'Assorted Cookie Box', weight:'200g', price:90 },
    { pid:'bk5', icon:'🥐', name:'Butter Croissant', weight:'2 pcs', price:70 }
  ]
};

// ---------- STATE ----------
const state = {
  scanQty: 1,
  budget: 600,
  cart: [
    { id: 1, icon: '🥛', name: 'Amul Full Cream Milk', qty: 2, unit: 30 },
    { id: 2, icon: '🍞', name: 'Britannia Bread', qty: 1, unit: 40 },
    { id: 3, icon: '🍎', name: 'Fresh Apple', qty: 3, unit: 20 },
    { id: 4, icon: '🥚', name: 'Farm Eggs (6pk)', qty: 1, unit: 55 },
    { id: 5, icon: '🧀', name: 'Amul Cheese Slices', qty: 1, unit: 80 }
  ],
  shoppingList: [
    { id: 1, name: 'Milk', done: true },
    { id: 2, name: 'Bread', done: true },
    { id: 3, name: 'Rice', done: false },
    { id: 4, name: 'Eggs', done: false },
    { id: 5, name: 'Butter', done: false }
  ],
  appliedCoupons: [],
  selectedPayment: 'upi'
};

const coupons = [
  { code: 'SAVE20', discount: '20% OFF', desc: 'Flat 20% on all items', exp: '31 May 2026', color: 'var(--primary)' },
  { code: 'DAIRY20', discount: '₹30 OFF', desc: 'On dairy products above ₹100', exp: '20 May 2026', color: 'var(--accent)' },
  { code: 'FRESH50', discount: '₹50 OFF', desc: 'Fresh fruits & vegetables', exp: '25 May 2026', color: 'var(--warn)' },
  { code: 'MUNCH15', discount: '15% OFF', desc: 'All snacks & beverages', exp: '30 May 2026', color: '#ff4f6d' }
];

const recommendations = [
  { icon: '🧈', pair: 'Bread →', name: 'Amul Butter', price: '₹55' },
  { icon: '🥣', pair: 'Milk →', name: 'Kellogg\'s Corn Flakes', price: '₹120' },
  { icon: '🥤', pair: 'Chips →', name: 'Thums Up 750ml', price: '₹40' },
  { icon: '🍯', pair: 'Bread →', name: 'Dabur Honey 250g', price: '₹95' }
];

const freqItems = [
  { icon: '🫙', name: 'Tata Salt 1kg', price: '₹25' },
  { icon: '🛢️', name: 'Fortune Sunflower Oil', price: '₹145' },
  { icon: '🍅', name: 'Tomato Ketchup 500g', price: '₹72' }
];

const rewards = [
  { title: '₹50 Cashback', pts: '200 pts', icon: '💰' },
  { title: 'Free Product', pts: '350 pts', icon: '🎁' },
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
function loginAndGo(screenId) {
  document.getElementById('screen-login').classList.remove('active');
  document.getElementById('app-shell').classList.add('active');
  goTo(screenId);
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
  if (screenId === 'screen-receipt') renderReceipt();
  if (screenId === 'screen-analytics') renderAnalytics();
}

// ---------- SCANNER ----------
let scanQtyEl;
let appReady = false;
window.addEventListener('DOMContentLoaded', () => {
  scanQtyEl = document.getElementById('scan-qty');
  renderCart();
  renderList();
  renderRecommendations();
  renderCoupons();
  renderLoyalty();
  setTimeout(() => { appReady = true; updateSidebarStats(); }, 500);
});

function changeQty(delta) {
  state.scanQty = Math.max(1, state.scanQty + delta);
  document.getElementById('scan-qty').textContent = state.scanQty;
}

function addToCartFromScan() {
  const existing = state.cart.find(c => c.id === 1);
  if (existing) existing.qty += state.scanQty;
  else state.cart.unshift({ id: Date.now(), icon: '🥛', name: 'Amul Full Cream Milk', qty: state.scanQty, unit: 30 });
  showToast('✅ Added to cart!');
  state.scanQty = 1;
  document.getElementById('scan-qty').textContent = 1;
  updateSidebarStats();
  showToast('✅ Added to cart!');
}

// ---------- CART ----------
function updateSidebarStats() {
  let total = 0, count = 0;
  state.cart.forEach(i => { total += i.qty * i.unit; count += i.qty; });
  const pct = Math.min(100, (total / state.budget) * 100);
  const el = document.getElementById('sb-total');
  const fill = document.getElementById('sb-budget-fill-bar');
  const label = document.getElementById('sb-budget-label');
  const badge = document.getElementById('cart-badge');
  if (el) el.textContent = '₹' + total;
  if (fill) fill.style.width = pct.toFixed(0) + '%';
  if (fill) fill.style.background = pct > 90 ? 'linear-gradient(90deg,var(--warn),var(--danger))' : 'linear-gradient(90deg,var(--accent),var(--warn))';
  if (label) label.textContent = `${pct.toFixed(0)}% of ₹${state.budget} budget used`;
  if (badge) { badge.textContent = count; badge.style.display = count > 0 ? 'flex' : 'none'; }
  const checkoutBtn = document.querySelector('.checkout-btn');
  if (checkoutBtn) checkoutBtn.textContent = `💳 Checkout · ₹${total}`;
}

function renderCart() {
  const list = document.getElementById('cart-items-list');
  list.innerHTML = '';
  let subtotal = 0;
  state.cart.forEach(item => {
    subtotal += item.qty * item.unit;
    const div = document.createElement('div');
    div.className = 'cart-item';
    div.setAttribute('data-id', item.id);
    div.innerHTML = `
      <span class="ci-icon">${item.icon}</span>
      <div class="ci-info">
        <div class="ci-name">${item.name}</div>
        <div class="ci-unit">₹${item.unit} / unit</div>
      </div>
      <div class="ci-qty-ctrl">
        <button class="ci-qty-btn" onclick="changeCartQty('${item.id}',-1)">−</button>
        <span class="ci-qty-num">${item.qty}</span>
        <button class="ci-qty-btn" onclick="changeCartQty('${item.id}',1)">+</button>
      </div>
      <div class="ci-price">₹${item.qty * item.unit}</div>
      <button class="ci-remove" onclick="removeCartItem('${item.id}')">&#128465;</button>
    `;
    list.appendChild(div);
  });
  document.getElementById('cart-subtotal').textContent = '₹' + subtotal;
  const disc = Math.round(subtotal * 0.2);
  const tax = Math.round((subtotal - disc) * 0.05);
  document.getElementById('cart-total-display').textContent = '₹' + (subtotal - disc + tax);
  updateSidebarStats();
  renderNutrition();
  checkBudgetAlert();
}

function changeCartQty(id, delta) {
  const item = state.cart.find(c => String(c.id) === String(id));
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  renderCart();
  pulseCartItem(id);
}

function pulseCartItem(id) {
  const el = document.querySelector(`[data-id="${id}"]`);
  if (!el) return;
  el.classList.add('cart-item-pulse');
  setTimeout(() => el.classList.remove('cart-item-pulse'), 400);
}

function removeCartItem(id) {
  state.cart = state.cart.filter(c => String(c.id) !== String(id));
  renderCart();
  showToast('🗑 Item removed');
}

// ---------- SHOPPING LIST ----------
let listIdCounter = 10;
function renderList() {
  const ul = document.getElementById('shopping-list');
  ul.innerHTML = '';
  state.shoppingList.forEach(item => {
    const li = document.createElement('li');
    li.className = 'list-item' + (item.done ? ' done' : '');
    li.innerHTML = `
      <input type="checkbox" class="list-check" ${item.done ? 'checked' : ''} onchange="toggleListItem(${item.id}, this.checked)" />
      <span class="list-item-text">${item.name}</span>
      <button class="list-del" onclick="deleteListItem(${item.id})">✕</button>
    `;
    ul.appendChild(li);
  });
}

function toggleListItem(id, done) {
  const item = state.shoppingList.find(i => i.id === id);
  if (item) { item.done = done; renderList(); }
}

function deleteListItem(id) {
  state.shoppingList = state.shoppingList.filter(i => i.id !== id);
  renderList();
  showToast('Removed from list');
}

function addListItem() {
  const input = document.getElementById('new-item-input');
  const name = (input ? input.value.trim() : '') || 'New Item';
  state.shoppingList.push({ id: ++listIdCounter, name, done: false });
  if (input) input.value = '';
  renderList();
  showToast('✅ Added: ' + name);
}

function startVoice() { showToast('🎤 Voice input coming soon!'); }
function importList() { showToast('📲 Imported from mobile app!'); }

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
  state.cart.push({ id: Date.now(), icon: '🛍️', name, qty: 1, unit: unitVal });
  showToast('✅ Added: ' + name);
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
    renderCoupons();
    showToast('🎉 Coupon ' + code + ' applied!');
  }
}

function applyCoupon() {
  const input = document.getElementById('coupon-code-input');
  const code = input.value.trim().toUpperCase();
  const found = coupons.find(c => c.code === code);
  if (!found) { showToast('❌ Invalid coupon code'); return; }
  applySpecificCoupon(code);
  input.value = '';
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

function redeemReward(title) { showToast('🎁 ' + title + ' redeemed!'); }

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

function processPayment() {
  showToast('⏳ Processing payment...');
  setTimeout(() => goTo('screen-receipt'), 1800);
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

function shareReceipt(type) { showToast(type === 'email' ? '📧 Receipt sent to email!' : '💬 Receipt sent via SMS!'); }
function downloadPDF() { showToast('⬇ Downloading receipt PDF...'); }

// ---------- CATEGORY BROWSER ----------
function showCategory(name) {
  const products = CATEGORY_PRODUCTS[name] || [];
  const icons = { Fruits:'🍎', Vegetables:'🥦', Dairy:'🥛', Snacks:'🍿', Meat:'🥩', 'Personal Care':'🧴', Beverages:'🥤', Bakery:'🧁' };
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
let budgetAlerted = false;
function checkBudgetAlert() {
  if (!appReady) return;
  let total = 0;
  state.cart.forEach(i => total += i.qty * i.unit);
  const budget = state.budget, pct = (total / budget) * 100;
  if (pct >= 85 && !budgetAlerted) {
    budgetAlerted = true;
    const remaining = budget - total;
    document.getElementById('modal-title').textContent = pct >= 100 ? '🚨 Budget Exceeded!' : '⚠️ Budget Alert!';
    document.getElementById('modal-msg').textContent = pct >= 100
      ? `You've exceeded your ₹${budget} budget by ₹${Math.abs(remaining)}. Consider removing some items.`
      : `You've used ${Math.round(pct)}% of your ₹${budget} budget. Only ₹${remaining} remaining.`;
    document.getElementById('modal-bar-fill').style.width = Math.min(100, pct).toFixed(0) + '%';
    setTimeout(() => document.getElementById('budget-modal').classList.add('show'), 400);
  }
  if (pct < 85) budgetAlerted = false;
}
function closeModal() { document.getElementById('budget-modal').classList.remove('show'); }

// ---------- BUDGET EDITOR ----------
function toggleBudgetEdit() {
  const row = document.getElementById('budget-input-row');
  const input = document.getElementById('budget-input');
  const isVisible = row.style.display !== 'none';
  row.style.display = isVisible ? 'none' : 'flex';
  if (!isVisible) { input.value = state.budget; input.focus(); }
}

function saveBudget() {
  const val = parseInt(document.getElementById('budget-input').value);
  if (!val || val < 100) { showToast('❌ Enter a valid budget (min ₹100)'); return; }
  state.budget = val;
  budgetAlerted = false;
  document.getElementById('budget-input-row').style.display = 'none';
  updateSidebarStats();
  showToast('✅ Budget set to ₹' + val);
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


