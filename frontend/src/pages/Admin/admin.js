/* =====================================================
   SmartCart Admin — admin.js  (B.Tech project edition)
   Minimal, realistic demo data only
   ===================================================== */

// ── Page navigation ──────────────────────────────────
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
  document.getElementById(id).classList.remove('hidden');
  if (id === 'page-admin') initDashboard();
}
function goUser() { window.location.href = '../User/index.html'; }

// ── Login ─────────────────────────────────────────────
function switchTab(t) {
  ['pw','otp'].forEach(k => {
    document.getElementById('tab-'+k).classList.toggle('active', k===t);
    const g = document.getElementById(k==='pw'?'pwGroup':'otpGroup');
    if (g) g.classList.toggle('hidden', k!==t);
  });
}
function togglePw() {
  const el = document.getElementById('loginPw');
  el.type = el.type === 'password' ? 'text' : 'password';
}

const ADMIN_API_BASE = (typeof window !== 'undefined' && window.SmartCartAPI && window.SmartCartAPI.API_BASE_URL)
  ? window.SmartCartAPI.API_BASE_URL
  : 'http://127.0.0.1:8000';

function setAdminLoginError(msg) {
  const el = document.getElementById('admin-login-error');
  if (!el) return;
  el.textContent = msg;
  el.style.display = msg ? 'block' : 'none';
}

async function doLogin(e) {
  e.preventDefault();
  const email = (document.getElementById('loginEmail') || {}).value || '';
  const password = (document.getElementById('loginPw') || {}).value || '';
  const btn = document.getElementById('loginBtn');

  if (!email.trim()) {
    setAdminLoginError('Please enter your email.');
    return;
  }
  if (!password) {
    setAdminLoginError('Please enter your password.');
    return;
  }

  setAdminLoginError('');
  if (btn) {
    btn.querySelector('span').textContent = 'Logging in...';
    btn.disabled = true;
  }

  try {
    const formBody = new URLSearchParams();
    formBody.append('username', email.trim());
    formBody.append('password', password);

    const resp = await fetch(ADMIN_API_BASE + '/api/auth/admin-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formBody.toString()
    });

    if (!resp.ok) {
      let detail = 'Login failed. Please check your credentials.';
      try {
        const data = await resp.json();
        if (data && data.detail) detail = data.detail;
      } catch (_) {}

      if (resp.status === 403 || detail.toLowerCase().includes('admin access required')) {
        detail = 'Admin access required.';
      } else if (resp.status === 401 || detail.toLowerCase().includes('incorrect')) {
        detail = 'Incorrect email or password.';
      } else if (detail.toLowerCase().includes('deactivated')) {
        detail = 'This account has been deactivated.';
      }

      setAdminLoginError(detail);
      return;
    }

    const data = await resp.json();
    if (data.user && data.user.role !== 'ADMIN') {
      setAdminLoginError('Admin access required.');
      return;
    }

    localStorage.setItem('sc_admin_token', data.access_token);
    localStorage.setItem('sc_admin_name', data.user.name);
    localStorage.setItem('sc_admin_email', data.user.email);
    localStorage.setItem('sc_admin_role', data.user.role);

    setAdminLoginError('');
    showPage('page-admin');
    showSection('dashboard');
    showToast('Welcome back, ' + data.user.name + '! 👋', 'success');

  } catch (err) {
    console.error('Admin login error:', err);
    setAdminLoginError('Cannot connect to server. Please ensure FastAPI backend is running.');
  } finally {
    if (btn) {
      btn.querySelector('span').textContent = 'Login to Dashboard';
      btn.disabled = false;
    }
  }
}
function doLogout() {
  if (!confirm('Are you sure you want to logout?')) return;
  Object.values(chartStore).forEach(c => c && c.destroy && c.destroy());
  Object.keys(chartStore).forEach(k => chartStore[k] = null);
  chartsReady = false; payChartsReady = false; rptChartsReady = false; analChartsReady = false;
  localStorage.removeItem('sc_admin_token');
  localStorage.removeItem('sc_admin_name');
  localStorage.removeItem('sc_admin_email');
  localStorage.removeItem('sc_admin_role');
  showPage('page-role');
}

// OTP auto-advance
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.otp-box').forEach((box, i, all) => {
    box.addEventListener('input', () => { if (box.value && i < all.length-1) all[i+1].focus(); });
  });
  initTables();
  renderTrolleys();
  renderAlerts();
  renderLoginHist();
  renderActLogs();
  startLiveSim();
});

// ── Sidebar ───────────────────────────────────────────
function toggleSidebar() {
  const sb = document.getElementById('sidebar');
  const mw = document.getElementById('mainWrapper');
  const btn = document.getElementById('collapseBtn');
  if (window.innerWidth <= 960) {
    sb.classList.toggle('mob-open');
  } else {
    sb.classList.toggle('collapsed');
    mw.classList.toggle('expanded');
    btn.textContent = sb.classList.contains('collapsed') ? '▶' : '◀';
  }
}

// ── Section navigation ────────────────────────────────
const TITLES = {
  dashboard:'Dashboard', products:'Products', inventory:'Inventory',
  orders:'Orders', customers:'Customers', coupons:'Coupons & Offers',
  payments:'Payments', reports:'Reports', trolleys:'Smart Trolleys',
  alerts:'Alerts', analytics:'Analytics', settings:'Settings', profile:'Admin Profile',
};
function showSection(id) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.getElementById('section-'+id).classList.add('active');
  document.querySelectorAll('.sb-item').forEach(it => it.classList.remove('active'));
  const itm = document.querySelector(`.sb-item[data-sec="${id}"]`);
  if (itm) itm.classList.add('active');
  document.getElementById('pageTitle').textContent = TITLES[id] || id;
  if (id==='payments' && !payChartsReady) initPayCharts();
  if (id==='reports'  && !rptChartsReady)  initRptCharts();
  if (id==='analytics'&& !analChartsReady) initAnalCharts();
}

// ── Chart helpers ─────────────────────────────────────
const chartStore = {};
let chartsReady=false, payChartsReady=false, rptChartsReady=false, analChartsReady=false;
const BLUE='#1565C0', GREEN='#2E7D32', ORANGE='#F57C00', RED='#C62828', PURPLE='#6A1B9A';

function mkChart(id, cfg) {
  const ctx = document.getElementById(id);
  if (!ctx) return null;
  if (chartStore[id]) chartStore[id].destroy();
  chartStore[id] = new Chart(ctx, cfg);
  return chartStore[id];
}
const gridOpts = { grid:{ color:'#F4F6FB' } };

// ── Dashboard — 1 revenue line chart ─────────────────
function initDashboard() {
  if (chartsReady) return;
  chartsReady = true;
  setTimeout(() => {
    mkChart('revenueChart', {
      type: 'line',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: 'Revenue (₹)',
          data: [2800, 3400, 2100, 4500, 4280, 5100, 3900],
          borderColor: BLUE,
          backgroundColor: 'rgba(21,101,192,0.10)',
          borderWidth: 2.5, pointRadius: 5, pointBackgroundColor: BLUE,
          fill: true, tension: 0.4,
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, ...gridOpts }, x: { ...gridOpts } }
      }
    });
  }, 120);
}

// ── Payments — payment method pie ────────────────────
function initPayCharts() {
  payChartsReady = true;
  setTimeout(() => {
    mkChart('payMethodChart', {
      type: 'doughnut',
      data: {
        labels: ['UPI', 'Card', 'Cash'],
        datasets: [{ data: [52, 31, 17], backgroundColor: [BLUE, GREEN, ORANGE], borderWidth: 0 }]
      },
      options: { responsive: true, plugins: { legend: { position: 'right' } } }
    });
  }, 120);
}

// ── Reports — 1 bar chart ─────────────────────────────
function initRptCharts() {
  rptChartsReady = true;
  setTimeout(() => {
    mkChart('rptBarChart', {
      type: 'bar',
      data: {
        labels: ['Milk', 'Bread', 'Eggs', 'Rice', 'Biscuits'],
        datasets: [{
          label: 'Units Sold',
          data: [42, 36, 28, 21, 18],
          backgroundColor: [BLUE, GREEN, ORANGE, RED, PURPLE],
          borderRadius: 8,
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, ...gridOpts }, x: { ...gridOpts } }
      }
    });
  }, 120);
}

// ── Analytics — 2 simple charts ──────────────────────
function initAnalCharts() {
  analChartsReady = true;
  setTimeout(() => {
    mkChart('peakHoursChart', {
      type: 'bar',
      data: {
        labels: ['9 AM', '11 AM', '1 PM', '3 PM', '5 PM', '7 PM'],
        datasets: [{ label: 'Customers', data: [8, 22, 35, 28, 42, 31], backgroundColor: BLUE, borderRadius: 6 }]
      },
      options: { responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ...gridOpts } } }
    });
    mkChart('catChart', {
      type: 'doughnut',
      data: {
        labels: ['Dairy', 'Bakery', 'Staples', 'Beverages', 'Snacks'],
        datasets: [{ data: [28, 22, 20, 18, 12], backgroundColor: [BLUE, GREEN, ORANGE, RED, PURPLE], borderWidth: 0 }]
      },
      options: { responsive: true, plugins: { legend: { position: 'right' } } }
    });
  }, 120);
}

/* ═══════════════════════════════════════════════════════
   SAMPLE DATA  — minimal & realistic for a B.Tech demo
   ═══════════════════════════════════════════════════════ */

// ── 5 Products ────────────────────────────────────────
const PRODUCTS = [
  { n:'Amul Full Cream Milk 500ml',  c:'Dairy',    p:'₹28',  q:48, st:'active' },
  { n:'Britannia Brown Bread',        c:'Bakery',   p:'₹45',  q:32, st:'active' },
  { n:'Farm Fresh Eggs (6 pcs)',      c:'Poultry',  p:'₹72',  q:12, st:'low'    },
  { n:'India Gate Basmati Rice 1 kg', c:'Staples',  p:'₹95',  q:0,  st:'out'    },
  { n:'Parle-G Biscuits 200g',        c:'Snacks',   p:'₹20',  q:60, st:'active' },
];
const stLabel = { active:'In Stock', low:'Low Stock', out:'Out of Stock' };
function prodRow(p) {
  return `<tr>
    <td><div class="prod-name">${p.n}</div></td>
    <td>${p.c}</td>
    <td style="font-weight:700">${p.p}</td>
    <td>${p.q}</td>
    <td><span class="sb ${p.st}">${stLabel[p.st]}</span></td>
    <td><div style="display:flex;gap:4px">
      <button class="btn-sm gr" onclick="showToast('Editing product','info')">Edit</button>
      <button class="btn-sm rd" onclick="if(confirm('Delete product?'))showToast('Deleted','error')">Delete</button>
    </div></td>
  </tr>`;
}
function filterProds(q) {
  const f = q ? PRODUCTS.filter(p => p.n.toLowerCase().includes(q.toLowerCase())) : PRODUCTS;
  document.getElementById('prodsBody').innerHTML = f.map(prodRow).join('');
}

// ── 5 Inventory items ─────────────────────────────────
const INVENTORY = [
  { n:'Amul Full Cream Milk 500ml',  q:48, st:'active' },
  { n:'Britannia Brown Bread',        q:32, st:'active' },
  { n:'Farm Fresh Eggs (6 pcs)',      q:12, st:'low'    },
  { n:'India Gate Basmati Rice 1 kg', q:0,  st:'out'    },
  { n:'Parle-G Biscuits 200g',        q:60, st:'active' },
];
function invRow(i) {
  return `<tr>
    <td>${i.n}</td>
    <td style="font-weight:700">${i.q}</td>
    <td><span class="sb ${i.st}">${stLabel[i.st]}</span></td>
    <td><button class="btn-sm bl" onclick="showToast('Stock updated','success')">Update</button></td>
  </tr>`;
}

// ── 5 Orders ──────────────────────────────────────────
const ORDERS = [
  { id:'ORD-001', cu:'Rahul Sharma', am:'₹145', pm:'UPI',  st:'completed' },
  { id:'ORD-002', cu:'Priya Verma',  am:'₹280', pm:'Card', st:'pending'   },
  { id:'ORD-003', cu:'Amit Kumar',   am:'₹72',  pm:'Cash', st:'completed' },
  { id:'ORD-004', cu:'Sunita Patel', am:'₹420', pm:'UPI',  st:'completed' },
  { id:'ORD-005', cu:'Vikram Singh', am:'₹95',  pm:'Card', st:'cancelled' },
];
function orderRow(o) {
  return `<tr>
    <td style="font-family:monospace;color:var(--primary);font-weight:700">${o.id}</td>
    <td>${o.cu}</td>
    <td style="font-weight:700">${o.am}</td>
    <td><span class="badge bl">${o.pm}</span></td>
    <td><span class="sb ${o.st}">${o.st.charAt(0).toUpperCase()+o.st.slice(1)}</span></td>
    <td><div style="display:flex;gap:4px">
      <button class="btn-sm bl" onclick="showToast('Viewing order','info')">View</button>
      <button class="btn-sm rd" onclick="showToast('Order cancelled','error')">Cancel</button>
    </div></td>
  </tr>`;
}

// ── 5 Customers ───────────────────────────────────────
const CUSTOMERS = [
  { n:'Rahul Sharma', p:'98765 43210', o:4, s:'active'  },
  { n:'Priya Verma',  p:'87654 32109', o:2, s:'active'  },
  { n:'Amit Kumar',   p:'76543 21098', o:1, s:'active'  },
  { n:'Sunita Patel', p:'65432 10987', o:7, s:'active'  },
  { n:'Anita Joshi',  p:'43210 98765', o:1, s:'blocked' },
];
function custRow(c) {
  const bl = c.s === 'blocked';
  return `<tr>
    <td><div style="display:flex;align-items:center;gap:.5rem">
      <div style="width:30px;height:30px;border-radius:50%;background:linear-gradient(135deg,var(--primary),var(--secondary));color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:.78rem">${c.n[0]}</div>
      ${c.n}</div></td>
    <td>${c.p}</td>
    <td style="font-weight:700">${c.o}</td>
    <td><span class="sb ${c.s}">${c.s.charAt(0).toUpperCase()+c.s.slice(1)}</span></td>
    <td><button class="btn-sm ${bl?'gr':'rd'}" onclick="showToast('${bl?'User unblocked':'User blocked'}','${bl?'success':'error'}')">${bl?'Unblock':'Block'}</button></td>
  </tr>`;
}

// ── 3 Coupons ─────────────────────────────────────────
const COUPONS = [
  { c:'SAVE10',   d:'10% off',  v:'31 Mar 2024', s:'active'   },
  { c:'FLAT50',   d:'₹50 flat', v:'28 Feb 2024', s:'active'   },
  { c:'NEWUSER20',d:'20% off',  v:'15 Jan 2024', s:'inactive' },
];
function couponRow(c) {
  const act = c.s === 'active';
  return `<tr>
    <td><span class="badge bl" style="font-family:monospace;font-size:.82rem">${c.c}</span></td>
    <td style="font-weight:700;color:var(--secondary-lt)">${c.d}</td>
    <td style="color:var(--text-muted);font-size:.82rem">${c.v}</td>
    <td><span class="sb ${c.s}">${c.s.charAt(0).toUpperCase()+c.s.slice(1)}</span></td>
    <td><div style="display:flex;gap:4px">
      <button class="btn-sm bl">Edit</button>
      <button class="btn-sm ${act?'or':'gr'}" onclick="showToast('${act?'Deactivated':'Activated'}','${act?'info':'success'}')">${act?'Deactivate':'Activate'}</button>
    </div></td>
  </tr>`;
}

// ── 5 Transactions ────────────────────────────────────
const TXNS = [
  { id:'TXN-001', cu:'Rahul Sharma', am:'₹145', mt:'UPI',  st:'success' },
  { id:'TXN-002', cu:'Priya Verma',  am:'₹280', mt:'Card', st:'success' },
  { id:'TXN-003', cu:'Mohan Das',    am:'₹95',  mt:'UPI',  st:'failed'  },
  { id:'TXN-004', cu:'Sunita Patel', am:'₹420', mt:'Cash', st:'success' },
  { id:'TXN-005', cu:'Anita Joshi',  am:'₹72',  mt:'Card', st:'refund'  },
];
function txnRow(t) {
  return `<tr>
    <td style="font-family:monospace;font-size:.8rem;color:var(--primary)">${t.id}</td>
    <td>${t.cu}</td>
    <td style="font-weight:700">${t.am}</td>
    <td><span class="badge bl">${t.mt}</span></td>
    <td><span class="sb ${t.st}">${t.st.charAt(0).toUpperCase()+t.st.slice(1)}</span></td>
    <td><div style="display:flex;gap:4px">
      <button class="btn-sm bl" onclick="showToast('Viewing transaction','info')">View</button>
      ${t.st==='failed'?'<button class="btn-sm or" onclick="showToast(\'Retrying...\',\'info\')">Retry</button>':''}
      ${t.st==='success'?'<button class="btn-sm rd" onclick="showToast(\'Refund initiated\',\'info\')">Refund</button>':''}
    </div></td>
  </tr>`;
}

function initTables() {
  document.getElementById('prodsBody').innerHTML = PRODUCTS.map(prodRow).join('');
  document.getElementById('invBody').innerHTML   = INVENTORY.map(invRow).join('');
  document.getElementById('ordersBody').innerHTML = ORDERS.map(orderRow).join('');
  document.getElementById('custsBody').innerHTML  = CUSTOMERS.map(custRow).join('');
  document.getElementById('couponsBody').innerHTML = COUPONS.map(couponRow).join('');
  document.getElementById('txnBody').innerHTML    = TXNS.map(txnRow).join('');
}
function selAll(el, cls) { document.querySelectorAll('.'+cls).forEach(c => c.checked = el.checked); }

// ── 4 Trolleys ───────────────────────────────────────
const TROLLEYS = [
  { id:'TRL-001', s:'online',  u:'Rahul Sharma', bat:87 },
  { id:'TRL-002', s:'online',  u:'Priya Verma',  bat:62 },
  { id:'TRL-003', s:'offline', u:'—',            bat:18 },
  { id:'TRL-004', s:'online',  u:'Amit Kumar',   bat:45 },
];
function renderTrolleys() {
  const grid = document.getElementById('trolleyGrid');
  if (!grid) return;
  grid.innerHTML = TROLLEYS.map(t => {
    const bc = t.bat > 60 ? 'hi' : t.bat > 30 ? 'md' : 'lo';
    const online = t.s === 'online';
    return `<div class="trolley-card ${t.s}">
      <div class="trl-head">
        <div class="trl-id">🛒 ${t.id}</div>
        <span class="trl-status ${t.s}">${online ? '● Online' : '○ Offline'}</span>
      </div>
      <div class="trl-info">
        <div class="ti-item"><div class="ti-lbl">Current User</div><div class="ti-val">${t.u}</div></div>
        <div class="ti-item"><div class="ti-lbl">Status</div><div class="ti-val">${online ? 'Shopping' : 'Idle'}</div></div>
      </div>
      <div class="trl-battery">
        <div class="bat-lbl"><span>🔍‹ Battery</span><span style="font-weight:700">${t.bat}%</span></div>
        <div class="bat-bar"><div class="bat-fill ${bc}" style="width:${t.bat}%"></div></div>
      </div>
      <div class="trl-actions">
        <button class="btn-sm bl" onclick="showToast('Viewing ${t.id}','info')">View</button>
        ${online
          ? `<button class="btn-sm rd" onclick="showToast('Disconnecting ${t.id}','info')">Disconnect</button>`
          : `<button class="btn-sm gr" onclick="showToast('Reconnecting...','info')">Reconnect</button>`}
      </div>
    </div>`;
  }).join('');
}

// Live battery simulation
function startLiveSim() {
  setInterval(() => {
    TROLLEYS.forEach(t => {
      if (t.s === 'online') t.bat = Math.max(10, Math.min(100, t.bat + (Math.random() > .7 ? -1 : 0)));
    });
    renderTrolleys();
  }, 6000);
}

// ── 4 Alerts ─────────────────────────────────────────
let ALERTS = [
  { t:'low-stock', i:'⚠️',  ti:'Low Stock Alert',       m:'Farm Fresh Eggs is running low — only 12 units left.',         dt:'15 min ago', u:true  },
  { t:'trl-disc',  i:'🛒', ti:'Trolley Offline',        m:'TRL-003 went offline unexpectedly. Check and reconnect.',      dt:'1 hr ago',   u:true  },
  { t:'pay-fail',  i:'❌', ti:'Payment Failed',          m:'Transaction TXN-003 for Mohan Das failed via UPI (₹95).',     dt:'2 hrs ago',  u:false },
  { t:'system',    i:'🔍”', ti:'System Update Available', m:'Admin portal v2.1 is ready. Restart to apply the update.',    dt:'Today',      u:false },
];
function renderAlerts() {
  const list = document.getElementById('alertsList');
  if (!list) return;
  list.innerHTML = ALERTS.map((a, i) => `
    <div class="alert-item ${a.t} ${a.u ? 'unread' : ''}">
      <div class="al-icon">${a.i}</div>
      <div class="al-content">
        <div class="al-title">${a.ti} ${a.u ? '<span class="badge bl" style="font-size:.62rem">NEW</span>' : ''}</div>
        <div class="al-msg">${a.m}</div>
        <div class="al-time">${a.dt}</div>
      </div>
      <div class="al-actions">
        <button class="btn-sm gr" onclick="markRead(${i})">✓ Read</button>
        <button class="btn-sm rd" onclick="delAlert(${i})">🗑</button>
      </div>
    </div>`).join('');
}
function markRead(i)  { ALERTS[i].u = false; renderAlerts(); showToast('Marked as read','success'); }
function delAlert(i)  { ALERTS.splice(i,1);  renderAlerts(); showToast('Alert deleted','info'); }
function markAllRead(){ ALERTS.forEach(a => a.u = false); renderAlerts(); showToast('All alerts marked as read','success'); }

// ── Login history ─────────────────────────────────────
function renderLoginHist() {
  const tb = document.getElementById('loginHistBody');
  if (!tb) return;
  tb.innerHTML = [
    { dt:'Today, 6:12 AM',      ip:'192.168.1.105', dv:'Chrome / Windows', s:'success' },
    { dt:'Yesterday, 8:45 PM',  ip:'192.168.1.105', dv:'Chrome / Windows', s:'success' },
    { dt:'Yesterday, 9:20 AM',  ip:'10.0.0.42',     dv:'Mobile / Android', s:'failed'  },
  ].map(h => `<tr>
    <td style="font-size:.8rem">${h.dt}</td>
    <td style="font-family:monospace;font-size:.8rem">${h.ip}</td>
    <td style="font-size:.8rem">${h.dv}</td>
    <td><span class="sb ${h.s}">${h.s.charAt(0).toUpperCase()+h.s.slice(1)}</span></td>
  </tr>`).join('');
}

// ── Activity logs ─────────────────────────────────────
function renderActLogs() {
  const list = document.getElementById('actLogList');
  if (!list) return;
  list.innerHTML = [
    { i:'📍¦', d:'Updated stock for Farm Fresh Eggs',     t:'30 min ago' },
    { i:'🏷', d:'Created coupon SAVE10 (10% off)',        t:'2 hrs ago'  },
    { i:'📍Š', d:'Viewed daily sales report',             t:'3 hrs ago'  },
    { i:'⚙️',  d:'Updated store contact details',        t:'Yesterday'  },
  ].map(l => `<div class="act-item">
    <div class="act-icon">${l.i}</div>
    <div class="act-desc">${l.d}</div>
    <div class="act-time">${l.t}</div>
  </div>`).join('');
}

// ── Reports helper ────────────────────────────────────
function genReport(type) {
  showToast(`Generating ${type} report...`, 'info');
  setTimeout(() => showToast(`${type} report ready! ✓`, 'success'), 1400);
}

// ── Modal & Toast ─────────────────────────────────────
function openModal(id)  { document.getElementById(id).classList.remove('hidden'); }
function closeModal(id) { document.getElementById(id).classList.add('hidden'); }

let _toastTmr;
function showToast(msg, type='info') {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.className = `toast ${type}`;
  clearTimeout(_toastTmr);
  _toastTmr = setTimeout(() => t.classList.add('hidden'), 3200);
}

// ========== ADMIN REGISTER + PAGE HELPERS ==========

function showAdminRegisterPage() {
  showPage('page-admin-register');
  const errEl = document.getElementById('admin-reg-error');
  const sucEl = document.getElementById('admin-reg-success');
  if (errEl) { errEl.textContent=''; errEl.style.display='none'; }
  if (sucEl) { sucEl.textContent=''; sucEl.style.display='none'; }
}

function setAdminRegError(msg) {
  const el = document.getElementById('admin-reg-error');
  if (!el) return;
  el.textContent = msg;
  el.style.display = msg ? 'block' : 'none';
}

function setAdminRegSuccess(msg) {
  const el = document.getElementById('admin-reg-success');
  if (!el) return;
  el.textContent = msg;
  el.style.display = msg ? 'block' : 'none';
}

async function doAdminRegister(e) {
  e.preventDefault();
  const name  = (document.getElementById('adminRegName')  || {}).value || '';
  const email = (document.getElementById('adminRegEmail') || {}).value || '';
  const phone = (document.getElementById('adminRegPhone') || {}).value || '';
  const pass  = (document.getElementById('adminRegPw')    || {}).value || '';

  if (!name.trim())              { setAdminRegError('Please enter your full name.');         return; }
  if (!email.trim())             { setAdminRegError('Please enter your email address.');      return; }
  if (!pass || pass.length < 6) { setAdminRegError('Password must be at least 6 characters.'); return; }

  const btn = document.getElementById('adminRegBtn');
  if (btn) { btn.disabled = true; btn.querySelector('span').textContent = 'Creating account...'; }
  setAdminRegError('');
  setAdminRegSuccess('');

  try {
    const body = { name: name.trim(), email: email.trim(), password: pass };
    if (phone.trim()) body.phone = phone.trim();

    const resp = await fetch(ADMIN_API_BASE + '/api/auth/register-admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    if (!resp.ok) {
      let detail = 'Registration failed. Please try again.';
      try { const err = await resp.json(); if (err && err.detail) detail = err.detail; } catch(_) {}
      if (detail.toLowerCase().includes('already exists') || detail.toLowerCase().includes('already registered')) {
        detail = 'An account with this email already exists.';
      }
      setAdminRegError(detail);
      return;
    }

    const user = await resp.json();
    setAdminRegSuccess('Admin account created! You can now log in.');
    setTimeout(() => {
      const emailEl = document.getElementById('loginEmail');
      if (emailEl) emailEl.value = email.trim();
      showPage('page-login');
      showToast('\u2705 Admin account created! Please log in.', 'success');
    }, 1500);

  } catch (networkErr) {
    setAdminRegError('Cannot connect to server. Make sure FastAPI backend is running.');
  } finally {
    if (btn) { btn.disabled = false; btn.querySelector('span').textContent = 'Create Admin Account'; }
  }
}
