/* ═══════════════════════════════════════════════════════════════
   FuloMa Design System — Shared JS
   Tab management system + common interactions
   ═══════════════════════════════════════════════════════════════ */

// ── Tab State Manager (localStorage persisted, per-portal isolated) ──
// 自动识别端口：URL 路径中的目录名（admin/supplier/merchant/enterprise/consumer）
  var _portal = (function() {
    var m = (location.pathname || '').match(/\/(admin|supplier|merchant|enterprise|consumer)(?:\/|$)/);
    return m ? m[1] : 'default';
  })();

var FuloMaTabs = {
  STORAGE_KEY: 'fuloma:open-tabs:' + _portal,

  // Page registry: key → { title, module, href, icon }
  PAGES: {},

  // Detail/form/edit page → parent list menu key (fallback when body[data-parent-key] absent)
  PAGE_PARENT: {
    'supplier-detail': 'suppliers',
    'supplier-form': 'suppliers',
    'mall-product-edit': 'products',
    'supply-category': 'supply-category',
    'product-form': 'product-list',
    'mall-order-detail': 'mall-orders',
    'aftersale-order-detail': 'dispute-orders',
    'merchant-order-detail': 'merchant-orders',
    'enterprise-user-form': 'enterprise-user-management',
    'enterprise-user-detail': 'enterprise-user-management',
    'payment-channel-detail': 'payment-channels',
    'order-detail': 'orders',
    'product-detail': 'products',
    'processing-orders': 'fulfillment',
    'completed-orders': 'fulfillment',
    'auto-fulfillment-rules': 'fulfillment',
    'performance-evaluation': 'settlements',
    'dispute-list': 'after-sales',
    'api-callback-config': 'profile-settings'
  },

  // Register current page info (called by each page)
  register: function(key, title, module, href) {
    FuloMaTabs.PAGES[key] = { title: title, module: module, href: href };
  },

  // Get all open tabs from localStorage
  getOpenTabs: function() {
    try {
      var raw = localStorage.getItem(FuloMaTabs.STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch(e) { return []; }
  },

  // Save open tabs to localStorage
  saveOpenTabs: function(tabs) {
    try { localStorage.setItem(FuloMaTabs.STORAGE_KEY, JSON.stringify(tabs)); } catch(e) {}
  },

  // Open a tab (add if not exists, activate it)
  openTab: function(key) {
    var info = FuloMaTabs.PAGES[key];
    if (!info) return;
    var tabs = FuloMaTabs.getOpenTabs();
    var existing = tabs.find(function(t) { return t.key === key; });
    if (!existing) {
      tabs.push({ key: key, title: info.title, module: info.module, href: info.href });
      FuloMaTabs.saveOpenTabs(tabs);
    }
  },

  // Close a tab and navigate if it's active
  closeTab: function(key, currentKey) {
    var tabs = FuloMaTabs.getOpenTabs();
    var idx = tabs.findIndex(function(t) { return t.key === key; });
    if (idx === -1) return;
    tabs.splice(idx, 1);
    FuloMaTabs.saveOpenTabs(tabs);

    // If closing the current page, navigate to adjacent tab
    if (key === currentKey && tabs.length > 0) {
      var newIdx = Math.max(0, idx - 1);
      window.location.href = tabs[newIdx].href;
    } else if (tabs.length === 0) {
      window.location.href = 'dashboard.html';
    }
  },

  // Close all tabs except the specified one
  closeOthers: function(keepKey) {
    var tabs = FuloMaTabs.getOpenTabs();
    var kept = tabs.filter(function(t) { return t.key === keepKey; });
    if (kept.length === 0) {
      var info = FuloMaTabs.PAGES[keepKey];
      if (info) kept = [{ key: keepKey, title: info.title, module: info.module, href: info.href }];
    }
    FuloMaTabs.saveOpenTabs(kept);
  },

  // Render tabs into the nav-bar container
  renderTabs: function(containerSelector, currentKey) {
    var container = document.querySelector(containerSelector);
    if (!container) return;
    var tabs = FuloMaTabs.getOpenTabs();

    // Ensure current page is in the list
    var hasCurrent = tabs.some(function(t) { return t.key === currentKey; });
    if (!hasCurrent && FuloMaTabs.PAGES[currentKey]) {
      var info = FuloMaTabs.PAGES[currentKey];
      tabs.push({ key: currentKey, title: info.title, module: info.module, href: info.href });
      FuloMaTabs.saveOpenTabs(tabs);
    }

    container.innerHTML = '';
    tabs.forEach(function(tab) {
      var el = document.createElement('div');
      el.className = 'tab-item' + (tab.key === currentKey ? ' active' : '');
      el.setAttribute('data-tab-key', tab.key);
      el.innerHTML = '<span>' + tab.title + '</span><span class="tab-close" data-close-key="' + tab.key + '" title="关闭">×</span>';
      // Click tab to navigate or toggle (close if active)
      el.addEventListener('click', function(e) {
        if (e.target.closest('.tab-close')) return;
        if (tab.key === currentKey) {
          // Toggle: close active tab
          FuloMaTabs.closeTab(tab.key, currentKey);
        } else {
          window.location.href = tab.href;
        }
      });
      container.appendChild(el);
    });
  }
};

// ── 退出登录：清除当前端口标签并跳转 ──────────────────────
function FuloMaLogout(loginUrl) {
  try {
    var m = (location.pathname || '').match(/\/(admin|supplier|merchant|enterprise|consumer)(?:\/|$)/);
    var portal = m ? m[1] : 'default';
    localStorage.removeItem('fuloma:open-tabs:' + portal);
  } catch(e) {}
  window.location.href = loginUrl || 'login.html';
}

// ── Card Tab close handler (delegated) ──────────────────────
document.addEventListener('click', function(e) {
  var closeBtn = e.target.closest('.tab-close[data-close-key]');
  if (!closeBtn) return;
  e.stopPropagation();
  e.preventDefault();
  var closeKey = closeBtn.getAttribute('data-close-key');
  var currentKey = document.body.getAttribute('data-page') || '';
  FuloMaTabs.closeTab(closeKey, currentKey);
  // Re-render tabs immediately so closed tab disappears from UI
  FuloMaTabs.renderTabs('.nav-bar__tabs', currentKey);
});

// ── Nav bar actions ─────────────────────────────────────────
document.addEventListener('click', function(e) {
  // Close others
  var closeOthersBtn = e.target.closest('.nav-bar__action--close-others');
  if (closeOthersBtn) {
    var currentKey = document.body.getAttribute('data-page') || '';
    FuloMaTabs.closeOthers(currentKey);
    FuloMaTabs.renderTabs('.nav-bar__tabs', currentKey);
    return;
  }
  // Refresh
  var refreshBtn = e.target.closest('.nav-bar__action--refresh');
  if (refreshBtn) {
    location.reload();
    return;
  }
});

// ── Section-level tab switching (tabs-line, tabs-small) ────
document.addEventListener('click', function(e) {
  var tabItem = e.target.closest('.tabs-line .tab-item, .tabs-small .tab-item');
  if (!tabItem) return;
  var tabContainer = tabItem.closest('.tabs-line, .tabs-small');
  if (!tabContainer) return;
  tabContainer.querySelectorAll('.tab-item').forEach(function(t) { t.classList.remove('active'); });
  tabItem.classList.add('active');
  var targetPanel = tabItem.getAttribute('data-tab-target');
  if (targetPanel) {
    var panelContainer = tabContainer.nextElementSibling;
    if (panelContainer) {
      panelContainer.querySelectorAll('.tab-panel').forEach(function(p) { p.style.display = 'none'; });
      var panel = panelContainer.querySelector('[data-tab-panel="' + targetPanel + '"]');
      if (panel) panel.style.display = 'block';
    }
  }
});

// ── Modal toggle ────────────────────────────────────────────
document.addEventListener('click', function(e) {
  var trigger = e.target.closest('[data-modal-open]');
  if (trigger) {
    e.preventDefault();
    var modalId = trigger.getAttribute('data-modal-open');
    var modal = document.getElementById(modalId);
    if (modal) modal.style.display = 'flex';
  }
  var closeBtn = e.target.closest('[data-modal-close]');
  if (closeBtn) {
    var modal = closeBtn.closest('.modal-backdrop');
    if (modal) modal.style.display = 'none';
  }
  if (e.target.classList && e.target.classList.contains('modal-backdrop')) {
    e.target.style.display = 'none';
  }
});

// ── Sidebar menu config（多租户双模式：API 预付 / 商城周期，2026-10 W0）──
// 两种模式独立账号分开登录，模式创建后锁定，不做模式切换器。
// 以下页面在后续波次交付，菜单先占位但点击给建设中反馈，不产生死链：
var FULOMA_PENDING_PAGES = {};

var _ICON = {
  dashboard: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="2" y="2" width="5" height="5" rx="1" fill="currentColor"/><rect x="9" y="2" width="5" height="3" rx="1" fill="currentColor" opacity=".5"/><rect x="9" y="7" width="5" height="7" rx="1" fill="currentColor" opacity=".5"/><rect x="2" y="9" width="5" height="5" rx="1" fill="currentColor" opacity=".5"/></svg>',
  authProducts: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M20 7l-8-4-8 4 8 4 8-4zM4 7v10l8 4 8-4V7"/><path d="M9 12.5l2 2 4-4"/></svg>',
  products: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M20 7l-8-4-8 4 8 4 8-4zM4 7v10l8 4 8-4V7" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  mallTpl: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
  siteMall: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01M16 6h.01M8 10h.01M16 10h.01M8 14h.01M16 14h.01"/></svg>',
  homepage: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9.5L12 3l9 6.5V21H3z"/><path d="M9 21V12h6v9"/></svg>',
  pageConfig: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>',
  decoration: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><circle cx="6" cy="6" r="2"/></svg>',
  orders: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>',
  verify: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>',
  afterSale: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
  dispute: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5"/></svg>',
  distribution: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>',
  enterprise: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18M5 21V5l7-3v19M14 21V9l5 2v10"/><path d="M8 8h.01M8 12h.01M8 16h.01"/></svg>',
  userMgmt: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>',
  guest: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21v-2a4 4 0 0 1 4-4H5a4 4 0 0 1-4 4v2"/><circle cx="4" cy="7" r="3"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  member: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82M4.6 15a1.65 1.65 0 0 1-.33 1.82"/></svg>',
  level: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1 3-6z"/></svg>',
  tags: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>',
  coupon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12V8H4v4a2 2 0 0 1 0 4v4h16v-4a2 2 0 0 1 0-4z"/></svg>',
  invite: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 12 20 22 8 22 8 12"/><rect x="5" y="3" width="13" height="5"/><line x1="14" y1="12" x2="14" y2="18"/></svg>',
  mallDist: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="7" r="4"/><path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>',
  agentList: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  agentLevel: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5"/></svg>',
  agentReview: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M16 11l2 2 4-4"/></svg>',
  agentOrders: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M8 11h8M8 15h5"/></svg>',
  commission: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/><path d="M7 6h1v4"/><path d="M16.71 13.88l.7.71-2.82 2.82"/></svg>',
  ads: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l14-7v16L3 13z"/><path d="M3 19h18"/></svg>',
  overview: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>',
  business: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>',
  service: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>',
  tg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
  acctOverview: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><line x1="12" y1="1" x2="12" y2="23" stroke="currentColor" stroke-width="1.8"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" stroke="currentColor" stroke-width="1.8"/></svg>',
  reconciliation: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="16" rx="2" stroke="currentColor" stroke-width="1.8"/><path d="M3 10h18M8 4v4M16 4v4" stroke="currentColor" stroke-width="1.8"/></svg>',
  fund: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5"/><path d="M16 12h5"/><circle cx="16" cy="12" r="1" fill="currentColor" stroke="none"/></svg>',
  payment: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>',
  accountInfo: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="7" r="4" stroke="currentColor" stroke-width="1.8"/></svg>',
  opLog: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 8v4l3 2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/></svg>',
  bell: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
  help: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
  mallList: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M3 7v1a4 4 0 0 0 8 0V7"/><path d="M13 7v1a4 4 0 0 0 8 0V7"/><path d="M5 21V9h14v12"/><path d="M9 14h2v2H9z"/><path d="M13 14h2v2h-2z"/></svg>',
  // ── 系统管理 · 系统配置（2026-10-13 新增）──
  settings: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6h.09A1.65 1.65 0 0 0 10 3.09V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9v.09a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>'
};

// ═══════════════════════════════════════════════════════════════
// 商户端统一菜单 FULOMA_MENU（API / 商城双模式共用，按 menus[] 权限码过滤）
// 使用 menus[] 权限码（localStorage）控制可见项
// modes: ['api'] = 仅 API 模式, ['mall'] = 仅商城模式, 不设 = 双模式共用
// ═══════════════════════════════════════════════════════════════
var FULOMA_MENU = [
  // ── 工作台（mall=工作台 / api=经营总览，同页双口径）──
  { group: '工作台', items: [
    { key: 'dashboard', href: 'dashboard.html', label: '工作台', svg: _ICON.dashboard, modes: ['mall'] },
    { key: 'dashboard-api', href: 'dashboard.html', label: '经营总览', svg: _ICON.dashboard, modes: ['api'] }
  ]},
  // ── 商品管理 ──
  { group: '商品管理', items: [
    { key: 'products', href: 'products.html', label: '商品管理', svg: _ICON.products, modes: ['mall'] },
    { key: 'auth-products', href: 'auth-products.html', label: '授权商品', svg: _ICON.authProducts, modes: ['api'] }
  ]},
  // ── 商城管理 ──
  { group: '商城管理', items: [
    { key: 'mall-list', href: 'mall-list.html', label: '商城列表', svg: _ICON.mallList, modes: ['mall'] },
    { key: 'mall-templates', href: 'mall-templates.html', label: '商城模版', svg: _ICON.mallList, modes: ['mall'] },
    { key: 'mall-custom-pages', href: 'mall-custom-pages.html', label: '自定义列表', svg: _ICON.pageConfig, modes: ['mall'] },
    { key: 'site-mall', href: 'site-mall.html', label: '站点管理', svg: _ICON.mallList, modes: ['mall'] },
    { key: 'business-list', href: 'business-list.html', label: '商务列表', svg: _ICON.business, modes: ['mall'] }
  ]},
  // ── 企业管理 ──
  { group: '企业管理', items: [
    { key: 'enterprise-customers', href: 'enterprise-customers.html', label: '企业列表', svg: _ICON.enterprise, modes: ['mall'] },
    { key: 'enterprise-product-auth', href: 'enterprise-product-auth.html', label: '商品采购授权', svg: _ICON.authProducts, modes: ['mall'] },
    { key: 'enterprise-purchase-orders', href: 'enterprise-purchase-orders.html', label: '企业采购订单', svg: _ICON.orders, modes: ['mall'] },
    { key: 'enterprise-verify-orders', href: 'enterprise-verify-orders.html', label: '核销订单', svg: _ICON.verify, modes: ['mall'] },
    { key: 'enterprise-recharge', href: 'enterprise-recharge.html', label: '充值管理', svg: _ICON.fund, modes: ['mall'] },
    { key: 'customer-management', href: 'customer-management.html', label: '客户管理', svg: _ICON.enterprise, modes: ['mall'] }
  ]},
  // ── 订单中心 ──
  { group: '订单中心', items: [
    { key: 'mall-orders', href: 'mall-orders.html', label: '商城订单', svg: _ICON.orders, modes: ['mall'] },
    { key: 'mall-recharge-orders', href: 'mall-recharge-orders.html', label: '充值订单', svg: _ICON.fund, modes: ['mall', 'api'] },
    { key: 'after-sales-review', href: 'after-sales-review.html', label: '售后审核', svg: _ICON.afterSale, modes: ['mall'] },
    { key: 'withdraw-review', href: 'withdraw-review.html', label: '提现审核', svg: _ICON.commission, modes: ['mall'] },
    { key: 'distribution-orders', href: 'distribution-orders.html', label: '分销订单', svg: _ICON.distribution, modes: ['mall'] },
    { key: 'api-orders', href: 'api-orders.html', label: '订单列表', svg: _ICON.orders, modes: ['api'] }
  ]},
  // ── 用户中心 ──
  { group: '用户中心', items: [
    { key: 'user-management', href: 'user-management.html', label: '用户管理', svg: _ICON.userMgmt, modes: ['mall'] },
    { key: 'guest-management', href: 'guest-management.html', label: '游客管理', svg: _ICON.guest, modes: ['mall'] },
    { key: 'member-management', href: 'member-management.html', label: '会员管理', svg: _ICON.member, modes: ['mall'] },
    { key: 'user-tags', href: 'user-tags.html', label: '用户标签', svg: _ICON.tags, modes: ['mall'] }
  ]},
  // ── 投放管理 ──
  { group: '投放管理', items: [
    { key: 'ads-channels', href: 'ads-channels.html', label: '渠道接入', svg: _ICON.ads, modes: ['mall'] },
    { key: 'ads-links', href: 'ads-links.html', label: '投放链接', svg: _ICON.ads, modes: ['mall'] },
    { key: 'ads-conversion', href: 'ads-conversion.html', label: '投放概览', svg: _ICON.ads, modes: ['mall'] }
  ]},
  // ── 数据中心 ──
  { group: '数据中心', items: [
    { key: 'website-overview', href: 'website-overview.html', label: '站点统计', svg: _ICON.overview, modes: ['mall'] },
    { key: 'digital-report', href: 'digital-report.html', label: '经营报表', svg: _ICON.overview, modes: ['mall'] }
  ]},
  // ── 营销中心 ──
  { group: '营销中心', items: [
    { key: 'mall-promotion', href: 'mall-promotion.html', label: '优惠券', svg: _ICON.coupon, modes: ['mall'] },
    { key: 'mall-invite', href: 'mall-invite.html', label: '邀请有礼', svg: _ICON.invite, modes: ['mall'] },
    { key: 'mall-distribution', href: 'mall-distribution.html', label: '分销活动', svg: _ICON.mallDist, modes: ['mall'] }
  ]},
  // ── 代理管理 ──
  { group: '代理管理', items: [
    { key: 'agent-list', href: 'agent-list.html', label: '代理列表', svg: _ICON.agentList, modes: ['mall'] },
    { key: 'agent-level', href: 'agent-level.html', label: '代理配置', svg: _ICON.agentLevel, modes: ['mall'] },
    { key: 'agent-review', href: 'agent-review.html', label: '代理审核', svg: _ICON.agentReview, modes: ['mall'] },
    { key: 'agent-orders', href: 'agent-orders.html', label: '代理订单', svg: _ICON.agentOrders, modes: ['mall'] },
    { key: 'agent-commission', href: 'agent-commission.html', label: '代理佣金结算', svg: _ICON.commission, modes: ['mall'] }
  ]},
  // ── TG BOT ──
  { group: 'TG BOT', items: [
    { key: 'tg-bot-list', href: 'tg-bot-list.html', label: 'TG BOT列表', svg: _ICON.tg, modes: ['mall'] }
  ]},
  // ── 账号管理 ──
  { group: '账号管理', items: [
    { key: 'account-overview', href: 'account-overview.html', label: '账户总览', svg: _ICON.acctOverview, modes: ['mall', 'api'] },
    { key: 'account-info', href: 'account-info.html', label: '账号信息', svg: _ICON.accountInfo }
  ]},
  // ── 财务管理 ──
  { group: '财务管理', items: [
    { key: 'reconciliation', href: 'reconciliation.html', label: '结算管理', svg: _ICON.reconciliation, modes: ['mall'] },
    { key: 'fund-account', href: 'fund-account.html', label: '资金账户', svg: _ICON.fund, modes: ['mall'] }
  ]},
  // ── 系统管理 ──
  { group: '系统管理', items: [
    { key: 'payment-settings', href: 'payment-settings.html', label: '支付配置', svg: _ICON.payment, modes: ['mall'] },
    // 2026-10-13 新增：商户级阈值与时限的集中配置（API / 商城双模式共用）
    { key: 'system-config', href: 'system-config.html', label: '系统配置', svg: _ICON.settings },
    // 2026-11-06 通知域改造：消息中心注册进侧边栏（此前仅铃铛可达）
    { key: 'notification', href: 'notification.html', label: '消息通知', svg: _ICON.settings }
  ]},
  // ── 权限管理 ──
  { group: '权限管理', items: [
    { key: 'roles', href: 'roles.html', label: '角色管理', svg: _ICON.userMgmt },
    { key: 'operators', href: 'operators.html', label: '操作员列表', svg: _ICON.accountInfo },
    { key: 'operation-log', href: 'operation-log.html', label: '操作日志', svg: _ICON.opLog }
  ]}
];

// ── 经营模式解析（api / mall；仅用于菜单权限码默认模板） ──
function fulomaMerchantMode() {
  try {
    var v = localStorage.getItem('fuloma:merchant-mode');
    return v === 'api' ? 'api' : 'mall';
  } catch (e) { return 'mall'; }
}

/* ══════════════════════════════════════════════════════════════════════
   多租户上下文 FuloMaTenant（商户端统一口径，2026-10-10 W2）
   ── 为什么要有这一层 ──
   此前各页自造 localStorage key（fuloma:current-site-id / fuloma:tenant-site /
   fuloma:current-site 等），口径不一致且无法与数据底座 tenant-db.js 对齐。
   所有商城级页面统一走本模块解析「当前商户 + 当前商城（站点）」，再由站点维度过滤数据。

   ── 口径（对应「多租户改造-原型修改计划-商户端」§0 三条铁律第 3 条）──
   · 经营模式：登录账号决定，localStorage('fuloma:merchant-mode') = 'api' | 'mall'，无运行时切换器
   · 商户 ID  ：api → m001 / mall → m002（可由 sessionStorage('mockMerchantId') 覆盖）
   · 站点 ID  ：localStorage('fuloma:current-site') → sessionStorage('mockSiteId')
                → 当前商户首个「启用」站点；取值后会校验站点是否仍属于当前商户
   · 商城级数据一律按 siteId 过滤；API 级数据只按 merchantId 过滤，无站点维度
   ══════════════════════════════════════════════════════════════════════ */
var FuloMaTenant = (function () {
  var KEY = {
    merchant: 'fuloma:current-merchant-id',
    site: 'fuloma:current-site',
    siteName: 'fuloma:current-site-name'
  };
  function _ls(k, d) { try { var v = localStorage.getItem(k); return (v === null || v === undefined) ? d : v; } catch (e) { return d; } }
  function _ss(k, d) { try { var v = sessionStorage.getItem(k); return (v === null || v === undefined) ? d : v; } catch (e) { return d; } }

  /* 经营模式：'api' = API 预付钱包 | 'mall' = 商城账期结算 */
  function mode() { return fulomaMerchantMode(); }
  function isMall() { return mode() === 'mall'; }
  function isApi() { return mode() === 'api'; }

  /* 当前商户 ID（商户端唯一来源；TDBH.merchantId / FMR.current 均委托此处）
     顺序：登录写入的 sessionStorage('mockMerchantId') → localStorage('fuloma:current-merchant-id')
           → 当前经营模式下首个 active 商户（api → m001 / mall → m002）
     候选值须存在于 TDB 且经营模式与当前登录模式一致，避免页面残留的演示覆盖值串号 */
  function _validMerchant(id) {
    var list = (window.TDB && window.TDB.merchants) || [];
    if (!list.length) return true; /* TDB 未加载时不校验 */
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].mode === mode();
    return false;
  }
  function _defaultMerchant() {
    var list = (window.TDB && window.TDB.merchants) || [];
    for (var i = 0; i < list.length; i++) if (list[i].mode === mode() && list[i].status === 'active') return list[i].id;
    return mode() === 'api' ? 'm001' : 'm002';
  }
  function merchantId() {
    var s = _ss('mockMerchantId', '') || _ls(KEY.merchant, '');
    var id = (s && _validMerchant(s)) ? s : _defaultMerchant();
    try { localStorage.setItem(KEY.merchant, id); } catch (e) {}
    return id;
  }

  /* 当前商户对象（需已加载 data/tenant-db.js） */
  function merchant() {
    var mid = merchantId();
    var list = (window.TDB && window.TDB.merchants) || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === mid) return list[i];
    return null;
  }

  /* 当前商户的全部商城站点 */
  function sites() {
    var mid = merchantId();
    var all = (window.TDB && window.TDB.sites) || [];
    return all.filter(function (s) { return s.merchantId === mid; });
  }

  /* 默认站点：当前商户首个 active 站点 */
  function defaultSiteId() {
    var list = sites();
    if (!list.length) return '';
    for (var i = 0; i < list.length; i++) if (list[i].status === 'active') return list[i].id;
    return list[0].id;
  }

  /* 当前站点 ID（带归属校验，避免切换商户后残留旧站点） */
  function siteId() {
    var candidate = _ls(KEY.site, '') || _ss('mockSiteId', '');
    if (candidate) {
      var list = sites();
      for (var i = 0; i < list.length; i++) if (list[i].id === candidate) return candidate;
      /* TDB 未加载时不校验，避免误判 */
      if (!window.TDB) return candidate;
    }
    return defaultSiteId();
  }

  /* 当前站点对象 / 名称 / 币种 */
  function currentSite() {
    var id = siteId(), list = sites();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function siteName() {
    var n = _ls(KEY.siteName, '');
    if (n) { var cur = currentSite(); if (cur && cur.name === n) return n; }
    var s = currentSite();
    return s ? s.name : '未创建商城';
  }
  function currency() {
    var s = currentSite();
    return s ? s.currency : 'USD';
  }

  /* 切换当前商城（商城列表「选择」动作使用） */
  function setSite(id, name) {
    try {
      localStorage.setItem(KEY.site, id || '');
      if (name) localStorage.setItem(KEY.siteName, name); else localStorage.removeItem(KEY.siteName);
      sessionStorage.setItem('mockSiteId', id || '');
    } catch (e) {}
    sync();
  }

  /* 把解析结果回写 sessionStorage，使 tdb-helpers.js（TDBH.merchantId/siteId）生效
     依赖 tenant-db.js 的页面须在该脚本之后调用一次 */
  function sync() {
    try {
      sessionStorage.setItem('mockMerchantId', merchantId());
      var sid = siteId();
      if (sid) sessionStorage.setItem('mockSiteId', sid); else sessionStorage.removeItem('mockSiteId');
    } catch (e) {}
  }

  /* ── 商城专属页模式守卫 ──
     返回 true = 放行；false = 已渲染「当前账号不支持」占位。
     注意：按 Q3/Q4 决策，页内不得出现模式切换器，引导回到登录页换账号。 */
  function guardMall(pageLabel) {
    if (isMall()) return true;
    var mc = document.querySelector('.main-content');
    if (!mc) return false;
    mc.innerHTML = ''
      + '<div style="text-align:center;padding:80px 40px;">'
      + '<div style="font-size:56px;margin-bottom:16px;">🔒</div>'
      + '<h2 style="margin-bottom:8px;">当前账号无此模块权限</h2>'
      + '<p style="color:var(--text-secondary);margin-bottom:24px;">「' + (pageLabel || '该页面') + '」仅「商城结算」模式的商户可用，'
      + '当前登录账号为「API 预付」模式（模式在创建商户时确定，不做切换）。</p>'
      + '<a class="btn btn-primary" href="login.html">返回登录，换用商城模式账号</a>'
      + '</div>';
    return false;
  }

  /* ── API 专属页模式守卫（与 guardMall 对称，2026-10-12）──
     返回 true = 放行；false = 已渲染「当前账号不支持」占位。 */
  function guardApi(pageLabel) {
    if (isApi()) return true;
    var mc = document.querySelector('.main-content');
    if (!mc) return false;
    mc.innerHTML = ''
      + '<div style="text-align:center;padding:80px 40px;">'
      + '<div style="font-size:56px;margin-bottom:16px;">🔒</div>'
      + '<h2 style="margin-bottom:8px;">当前账号无此模块权限</h2>'
      + '<p style="color:var(--text-secondary);margin-bottom:24px;">「' + (pageLabel || '该页面') + '」仅「API 预付」模式的商户可用，'
      + '当前登录账号为「商城结算」模式（模式在创建商户时确定，不做切换）。</p>'
      + '<a class="btn btn-primary" href="login.html">返回登录，换用 API 模式账号</a>'
      + '</div>';
    return false;
  }

  /* ── 商城级 mock 数据挂载站点维度并按当前商城过滤 ──
     用法：var rows = FuloMaTenant.scopeSeed([...原始行...]);
     行为：缺失 siteId 的行按当前商户站点列表轮询补齐；随后只返回当前商城的数据。
           无站点上下文（未创建商城 / TDB 未加载）时原样返回，不裁剪。 */
  function scopeSeed(rows) {
    if (!Array.isArray(rows) || !rows.length) return rows;
    var list = sites(), sid = siteId();
    if (!list.length || !sid) return rows;
    rows.forEach(function (r, i) {
      if (!r.siteId) {
        var s = list[i % list.length];
        r.siteId = s.id;
        if (!r.siteName) r.siteName = s.name;
      }
    });
    return rows.filter(function (r) { return !r.siteId || r.siteId === sid; });
  }

  /* ── 站点标签 HTML（面包屑 / 筛选栏复用）── */
  function siteTagHtml() {
    if (isApi()) return '';
    var s = currentSite();
    if (!s) return '<span class="tag tag--warning" style="margin-left:8px;font-size:11px;">⚠️ 尚未创建商城</span>';
    return '<span class="tag tag--info" style="margin-left:8px;font-size:11px;">🏪 ' + s.name + '（' + s.currency + '）</span>';
  }

  /* ── 向面包屑注入当前商城标签：容器元素 id 默认 mallNameTag ── */
  function mountSiteTag(elId) {
    var el = document.getElementById(elId || 'mallNameTag');
    if (el) el.innerHTML = siteTagHtml();
  }

  return {
    KEY: KEY,
    mode: mode, isMall: isMall, isApi: isApi,
    merchantId: merchantId, merchant: merchant,
    sites: sites, defaultSiteId: defaultSiteId,
    siteId: siteId, currentSite: currentSite, siteName: siteName, currency: currency,
    setSite: setSite, sync: sync,
    guardMall: guardMall, guardApi: guardApi, scopeSeed: scopeSeed,
    siteTagHtml: siteTagHtml, mountSiteTag: mountSiteTag
  };
})();

/* 兼容旧引用（各页早期写法）：统一走 FuloMaTenant */
function fulomaCurrentSiteId() { return FuloMaTenant.siteId(); }
function fulomaCurrentSiteName() { return FuloMaTenant.siteName(); }
function fulomaCurrentMerchantId() { return FuloMaTenant.merchantId(); }

// ── 侧栏样式（自包含注入，不改 CSS 文件） ──
(function fulomaInjectSidebarChromeStyle() {
  if (document.getElementById('fulomaSidebarChromeStyle')) return;
  var css = ''
    + '.menu-item.is-pending{opacity:.75;}';
  var st = document.createElement('style');
  st.id = 'fulomaSidebarChromeStyle';
  st.textContent = css;
  document.head.appendChild(st);
})();

// ── 菜单结构版本：新增 / 删除菜单项时必须 +1 ──
// 旧登录会话的权限码快照（localStorage）不含新菜单 key，会被过滤导致新菜单不显示；
// 版本不一致时自动补齐新增项，避免必须重新登录才能看到新菜单。
var FULOMA_MENU_REV = 8;

// ── 模式默认权限码全集（登录写入、无权限码数据时兜底）──
function fulomaDefaultCodes(mode) {
  var codes = [];
  FULOMA_MENU.forEach(function (g) {
    g.items.forEach(function (it) {
      if (!it.modes || it.modes.indexOf(mode) !== -1) codes.push(it.key);
    });
  });
  return codes;
}

/* 统一读取登录态（mode + codes），并做菜单结构升级自愈 */
function fulomaReadMenuCtx() {
  var mode = fulomaMerchantMode();
  var codes = null, stored = null;
  try {
    var parsed = JSON.parse(localStorage.getItem('fuloma:merchant-menus') || 'null');
    if (Array.isArray(parsed)) codes = parsed;
    else if (parsed && Array.isArray(parsed.codes)) {
      codes = parsed.codes; stored = parsed;
      if (parsed.mode === 'api' || parsed.mode === 'mall') mode = parsed.mode;
    }
  } catch (e) {}
  var defaults = fulomaDefaultCodes(mode);
  if (!codes || !codes.length) {
    codes = defaults;
  } else {
    /* 快照版本号缺失（早期登录 / roles.html 旧写法）或与当前菜单结构不一致时，
       自动补齐新增菜单 key，避免新页面（如核销订单）在侧边栏被权限码过滤掉 */
    var rev = (stored && typeof stored.menuRev === 'number') ? stored.menuRev : -1;
    if (rev !== FULOMA_MENU_REV) {
      codes = codes.slice();
      defaults.forEach(function (k) { if (codes.indexOf(k) === -1) codes.push(k); });
      try {
        localStorage.setItem('fuloma:merchant-menus', JSON.stringify({ mode: mode, codes: codes, menuRev: FULOMA_MENU_REV }));
      } catch (e) {}
    }
  }
  return { mode: mode, codes: codes };
}

/* ── 权限码上下文 FuloMaAuth（2026-10-12）
   localStorage['fuloma:merchant-menus'] = {mode:'mall'|'api', codes:[菜单 key...]}
   无该 key 时按当前模式回落默认全集。 */
var FuloMaAuth = {
  KEY: 'fuloma:merchant-menus',
  context: function () {
    return fulomaReadMenuCtx();
  },
  defaultCodes: fulomaDefaultCodes,
  can: function (key) {
    return this.context().codes.indexOf(key) !== -1;
  },
  save: function (mode, codes) {
    try {
      localStorage.setItem(this.KEY, JSON.stringify({ mode: mode, codes: codes, menuRev: FULOMA_MENU_REV }));
      localStorage.setItem('fuloma:merchant-mode', mode);
    } catch (e) {}
  }
};

// ── Render sidebar into placeholder .sidebar elements ───────
function fulomaRenderSidebar() {
  var side = document.querySelector('.sidebar');
  if (!side) return;
  if (side.querySelector('nav.sidebar-menu')) return;
  var page = document.body.getAttribute('data-page') || '';
  var activeKey = document.body.getAttribute('data-parent-key')
    || (window.FuloMaTabs && FuloMaTabs.PAGE_PARENT[page])
    || side.getAttribute('data-active')
    || page;

  // 读取登录态（mode + codes），菜单结构升级时自动补齐新增项
  var ctx = fulomaReadMenuCtx();
  var mode = ctx.mode;
  var menus = ctx.codes;

  var html = '<div class="sidebar-logo"><div class="sidebar-logo-icon">F</div><span class="sidebar-logo-text">FuloMa 商户端</span></div>';

  html += '<nav class="sidebar-menu">';
  FULOMA_MENU.forEach(function (g) {
    var visibleItems = [];
    g.items.forEach(function (it) {
      var allowed = menus.indexOf(it.key) !== -1;
      if (!allowed) return;
      if (it.modes && it.modes.indexOf(mode) === -1) return;
      visibleItems.push(it);
    });
    if (!visibleItems.length) return;
    html += '<div class="menu-group-title">' + g.group + '</div>';
    visibleItems.forEach(function (it) {
      var pending = !!FULOMA_PENDING_PAGES[it.href];
      var cls = (it.key === activeKey ? 'menu-item active' : 'menu-item') + (pending ? ' is-pending' : '');
      html += '<a class="' + cls + '" data-nav-key="' + it.key + '" href="' + it.href + '">' + it.svg + it.label + '</a>';
    });
  });
  html += '</nav>';
  side.innerHTML = html;
}
fulomaRenderSidebar();

// 待交付页面菜单点击：给明确反馈，不产生死链/404
document.addEventListener('click', function (e) {
  var item = e.target.closest('.menu-item.is-pending');
  if (!item) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  var name = FULOMA_PENDING_PAGES[item.getAttribute('href')] || '该页面';
  FuloMaToast.info('「' + name + '」将在后续迭代中开放，当前为双模式改造 W0 地基版本');
});

// ── Sidebar menu: open tab on click (collapse/intercept) ─────
(function() {

  // ── Group collapse/expand ──
  document.querySelectorAll('.menu-group-title').forEach(function(title) {
    title.addEventListener('click', function() {
      this.classList.toggle('collapsed');
      var collapsed = this.classList.contains('collapsed');
      var sibling = this.nextElementSibling;
      while (sibling && !sibling.classList.contains('menu-group-title')) {
        if (collapsed) {
          sibling.style.display = 'none';
        } else {
          sibling.style.display = '';
        }
        sibling = sibling.nextElementSibling;
      }
    });
  });

  // Intercept menu clicks to register tab before navigating
  document.querySelectorAll('.menu-item[data-nav-key]').forEach(function(item) {
    item.addEventListener('click', function(e) {
      var key = this.getAttribute('data-nav-key');
      var href = this.getAttribute('href');
      var title = this.textContent.trim();
      var module = '';
      var prev = this.previousElementSibling;
      while (prev) {
        if (prev.classList && prev.classList.contains('menu-group-title')) {
          module = prev.textContent.trim();
          break;
        }
        prev = prev.previousElementSibling;
      }
      FuloMaTabs.register(key, title, module, href);
      FuloMaTabs.openTab(key);
      // Let default navigation proceed
    });
  });
})();

// ── Pagination click (visual only) ──────────────────────────
document.addEventListener('click', function(e) {
  var pageItem = e.target.closest('.pagination .page-item');
  if (!pageItem || pageItem.classList.contains('disabled')) return;
  var pagination = pageItem.closest('.pagination');
  if (!pagination) return;
  if (pageItem.textContent === '‹' || pageItem.textContent === '›') return;
  pagination.querySelectorAll('.page-item').forEach(function(p) { p.classList.remove('active'); });
  pageItem.classList.add('active');
});

// ── Select all checkbox in tables ───────────────────────────
document.addEventListener('click', function(e) {
  if (e.target.classList && e.target.classList.contains('select-all')) {
    var checked = e.target.checked;
    var table = e.target.closest('table');
    if (table) {
      table.querySelectorAll('.row-checkbox').forEach(function(cb) { cb.checked = checked; });
    }
  }
});

// ═══════════════════════════════════════════════════════════════
// FuloMa UI Toolkit — Toast, Confirm, Drawer, Dropdown, Validation
// ═══════════════════════════════════════════════════════════════

// ── Toast Notification System ───────────────────────────────
var FuloMaToast = {
  show: function(message, type, duration) {
    type = type || 'info';
    duration = duration || 3000;
    var container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    var icons = {
      success: '<svg class="toast__icon" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="8" stroke="currentColor" stroke-width="1.5"/><path d="M6 10l3 3 5-6" stroke="var(--color-success)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      error: '<svg class="toast__icon" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="8" stroke="currentColor" stroke-width="1.5"/><path d="M7 7l6 6M13 7l-6 6" stroke="var(--color-error)" stroke-width="2" stroke-linecap="round"/></svg>',
      warning: '<svg class="toast__icon" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="8" stroke="currentColor" stroke-width="1.5"/><path d="M10 6v4M10 13v.5" stroke="var(--color-warning)" stroke-width="2" stroke-linecap="round"/></svg>',
      info: '<svg class="toast__icon" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="8" stroke="currentColor" stroke-width="1.5"/><path d="M10 9v4M10 7v.5" stroke="var(--color-info)" stroke-width="2" stroke-linecap="round"/></svg>'
    };
    var toast = document.createElement('div');
    toast.className = 'toast toast--' + type;
    toast.innerHTML = (icons[type] || icons.info) + '<span class="toast__text">' + message + '</span><span class="toast__close">×</span>';
    container.appendChild(toast);
    var removeFn = function() {
      toast.style.animation = 'toastOut 0.3s ease forwards';
      setTimeout(function() { toast.remove(); }, 300);
    };
    toast.querySelector('.toast__close').addEventListener('click', removeFn);
    if (duration > 0) setTimeout(removeFn, duration);
    return toast;
  },
  success: function(msg, dur) { return this.show(msg, 'success', dur); },
  error: function(msg, dur) { return this.show(msg, 'error', dur); },
  warning: function(msg, dur) { return this.show(msg, 'warning', dur); },
  info: function(msg, dur) { return this.show(msg, 'info', dur); }
};

// ── Global showToast alias (delegates to FuloMaToast) ──────
// Provides a short, inline-friendly global so that
// `onclick="showToast('...', 'success')"` works in both static
// HTML and JS-generated template strings.
function showToast(message, type, duration) {
  return FuloMaToast.show(message, type || 'info', duration);
}

// ── Confirm Dialog ──────────────────────────────────────────
var FuloMaConfirm = {
  show: function(opts) {
    opts = opts || {};
    var title = opts.title || '确认操作';
    var content = opts.content || '确定要执行此操作吗？';
    var okText = opts.okText || '确定';
    var cancelText = opts.cancelText || '取消';
    var danger = opts.danger || false;
    var onOk = opts.onOk || function() {};
    var onCancel = opts.onCancel || function() {};

    var backdrop = document.createElement('div');
    backdrop.className = 'confirm-backdrop';
    var iconSvg = danger
      ? '<svg class="confirm-dialog__icon confirm-dialog__icon--danger" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.5"/><path d="M12 7v6M12 16v.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
      : '<svg class="confirm-dialog__icon" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.5"/><path d="M12 8v5M12 16v.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
    backdrop.innerHTML =
      '<div class="confirm-dialog">' +
        '<div class="confirm-dialog__header">' + iconSvg + '<span>' + title + '</span></div>' +
        '<div class="confirm-dialog__body">' + content + '</div>' +
        '<div class="confirm-dialog__footer">' +
          '<button class="btn" data-confirm-cancel>' + cancelText + '</button>' +
          '<button class="btn ' + (danger ? 'btn-danger' : 'btn-primary') + '" data-confirm-ok>' + okText + '</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(backdrop);
    var close = function() { backdrop.remove(); };
    backdrop.querySelector('[data-confirm-ok]').addEventListener('click', function() { close(); onOk(); });
    backdrop.querySelector('[data-confirm-cancel]').addEventListener('click', function() { close(); onCancel(); });
    backdrop.addEventListener('click', function(e) { if (e.target === backdrop) { close(); onCancel(); } });
    return backdrop;
  }
};

// ── Drawer (slide panel) ────────────────────────────────────
var FuloMaDrawer = {
  open: function(opts) {
    opts = opts || {};
    var title = opts.title || '详情';
    var bodyHtml = opts.body || '';
    var footerHtml = opts.footer || '';
    var onClose = opts.onClose || function() {};

    // Close existing
    var existing = document.querySelector('.drawer-backdrop');
    if (existing) existing.remove();

    var backdrop = document.createElement('div');
    backdrop.className = 'drawer-backdrop';
    var drawer = document.createElement('div');
    drawer.className = 'drawer';
    drawer.innerHTML =
      '<div class="drawer__header"><span>' + title + '</span><span class="drawer__close">×</span></div>' +
      '<div class="drawer__body">' + bodyHtml + '</div>' +
      (footerHtml ? '<div class="drawer__footer">' + footerHtml + '</div>' : '');
    backdrop.appendChild(drawer);
    document.body.appendChild(backdrop);
    var close = function() { backdrop.remove(); onClose(); };
    drawer.querySelector('.drawer__close').addEventListener('click', close);
    backdrop.addEventListener('click', function(e) { if (e.target === backdrop) close(); });
    return { backdrop: backdrop, drawer: drawer, close: close };
  }
};

// ── Dropdown Menu ───────────────────────────────────────────
document.addEventListener('click', function(e) {
  // Toggle dropdown
  var trigger = e.target.closest('[data-dropdown-trigger]');
  if (trigger) {
    e.stopPropagation();
    var dropdown = trigger.closest('.dropdown');
    // Close all other dropdowns
    document.querySelectorAll('.dropdown--open').forEach(function(d) {
      if (d !== dropdown) d.classList.remove('dropdown--open');
    });
    dropdown.classList.toggle('dropdown--open');
    return;
  }
  // Click dropdown item
  var item = e.target.closest('.dropdown__item');
  if (item) {
    var dd = item.closest('.dropdown');
    if (dd) dd.classList.remove('dropdown--open');
    // Let the item's own click handler run
    return;
  }
  // Close all dropdowns on outside click
  document.querySelectorAll('.dropdown--open').forEach(function(d) {
    d.classList.remove('dropdown--open');
  });
});

// ── 顶部「消息通知」下拉（商户端统一实现，样式见 fuloma-design.css）──
/* 2026-11-06：顶栏铃铛与消息中心落地页同源，统一读取通知中台集合 */
function fyNotifyDb() {
  try { return JSON.parse(localStorage.getItem('fuloma:notify:v1') || '{}'); } catch (e) { return {}; }
}
function fyNotifyWrite(db) {
  try { localStorage.setItem('fuloma:notify:v1', JSON.stringify(db)); } catch (e) { }
  try { window.dispatchEvent(new CustomEvent('fuloma:notify:change')); } catch (e) { }
}
/* 2026-11-09：全体消息按当前商户记状态（m.states），定向消息只处理发给当前商户的 */
function fyNotifySet(m, st, onlyUnread) {
  var me = null; try { me = window.FuloMaTenant ? FuloMaTenant.merchantId() : null; } catch (e) { }
  var all = !m.receiverId || m.receiverId === '*';
  if (me && !all && String(m.receiverId) !== String(me)) return;
  var cur = (all && me && m.states && m.states[me]) || m.readState;
  if (onlyUnread && cur !== 'unread') return;
  if (all && me) { m.states = m.states || {}; m.states[me] = st; } else m.readState = st;
}
function fyNotifyMarkRead(id) {
  if (window.FN) { FN.markRead(id); return; }
  var db = fyNotifyDb();
  (db.messages || []).forEach(function (m) { if (String(m.id) === String(id)) fyNotifySet(m, 'read'); });
  fyNotifyWrite(db);
}
function fyNotifyMarkAll(scope) {
  if (window.FN) { FN.markAllRead(scope); return; }
  var db = fyNotifyDb();
  (db.messages || []).forEach(function (m) { if (m.scope === scope) fyNotifySet(m, 'read', true); });
  fyNotifyWrite(db);
}
function syncNotifyBadge(dropdown) {
  var db = fyNotifyDb();
  var scope = 'merchant';
  /* 2026-11-09：只显示「本端 + 发给当前商户或全体」；全体消息按商户记已读（m.states） */
  var me = null;
  try { me = (window.FN && FN.identity) ? FN.identity(scope) : (window.FuloMaTenant ? FuloMaTenant.merchantId() : null); } catch (e) { }
  var msgs = (db.messages || []).filter(function (m) {
    var all = !m.receiverId || m.receiverId === '*';
    if (me && !all && String(m.receiverId) !== String(me)) return false;
    if (all && me && m.states && m.states[me]) m = Object.assign({}, m, { readState: m.states[me] });
    return m.scope === scope && m.readState !== 'deleted' && !m.deferred;
  }).map(function (m) {
    var all = !m.receiverId || m.receiverId === '*';
    return (all && me && m.states && m.states[me]) ? Object.assign({}, m, { readState: m.states[me] }) : m;
  }).sort(function (a, b) { return (b.time || '') > (a.time || '') ? 1 : -1; });
  var unread = msgs.filter(function (m) { return m.readState === 'unread'; }).length;
  if (dropdown) {
    var badge = dropdown.querySelector('.admin-header__icon-btn .badge');
    if (badge) { badge.textContent = unread > 99 ? '99+' : unread; badge.style.display = unread ? '' : 'none'; }
    var menu = dropdown.querySelector('.notify-menu');
    if (menu) {
      var html = '<div class="notify-menu__head"><span>消息通知</span><a href="javascript:void(0)" data-notify-read-all>全部已读</a></div>';
      var rows = msgs.slice(0, 3);
      html += rows.length ? rows.map(function (m) {
        return '<div class="notify-item' + (m.readState === 'read' ? ' is-read' : '') + '" data-notify data-id="' + m.id + '">' +
          (m.readState === 'unread' ? '<span class="notify-item__dot"></span>' : '') +
          '<div><div class="notify-item__text">' + String(m.title || '').replace(/</g, '&lt;') + '</div>' +
          '<div class="notify-item__time">' + String(m.time || '').slice(5, 16) + '</div></div></div>';
      }).join('') : '<div class="dropdown__item" style="color:var(--text-tertiary);">暂无通知</div>';
      html += '<div class="dropdown__divider" style="margin:0;"></div><div class="dropdown__item" style="justify-content:center;color:var(--primary-color);" data-notify-more>查看全部通知</div>';
      menu.innerHTML = html;
    }
  }
  return unread;
}
(function () {
  function init() {
    document.querySelectorAll('.dropdown').forEach(function (d) {
      if (d.querySelector('.notify-menu')) syncNotifyBadge(d);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.addEventListener('fuloma:notify:change', init);
  window.addEventListener('storage', function (e) { if (e.key === 'fuloma:notify:v1') init(); });
})();
document.addEventListener('click', function(e) {
  // 全部已读
  var readAll = e.target.closest('[data-notify-read-all]');
  if (readAll) {
    e.stopPropagation();
    var d1 = readAll.closest('.dropdown');
    if (d1) {
      d1.querySelectorAll('.notify-item[data-notify]').forEach(function(el) { el.classList.add('is-read'); });
      fyNotifyMarkAll('merchant');
      syncNotifyBadge(d1);
    }
    FuloMaToast.success('全部通知已标记为已读');
    return;
  }
  // 查看全部通知
  var more = e.target.closest('[data-notify-more]');
  if (more) {
    e.stopPropagation();
    location.href = 'notification.html';
    return;
  }
  // 单条通知标记已读
  var notify = e.target.closest('.notify-item[data-notify]');
  if (notify) {
    e.stopPropagation();
    notify.classList.add('is-read');
    if (notify.getAttribute('data-id')) fyNotifyMarkRead(notify.getAttribute('data-id'));
    syncNotifyBadge(notify.closest('.dropdown'));
    var textEl = notify.querySelector('.notify-item__text');
    FuloMaToast.success('已标记已读：' + (textEl ? textEl.textContent : ''));
  }
});

// ── Switch / Toggle ─────────────────────────────────────────
document.addEventListener('click', function(e) {
  var sw = e.target.closest('.switch');
  if (!sw) return;
  sw.classList.toggle('switch--checked');
  var checked = sw.classList.contains('switch--checked');
  sw.dispatchEvent(new CustomEvent('change', { detail: { checked: checked } }));
});

// ── Form Validation Helper ──────────────────────────────────
var FuloMaForm = {
  validate: function(form) {
    var valid = true;
    var fields = form.querySelectorAll('[data-rule]');
    fields.forEach(function(field) {
      var rules = field.getAttribute('data-rule').split('|');
      var value = (field.value || '').trim();
      var formItem = field.closest('.form-item');
      var errorEl = formItem ? formItem.querySelector('.form-item__error') : null;
      var errorMsg = '';

      rules.forEach(function(rule) {
        if (errorMsg) return;
        if (rule === 'required' && !value) {
          errorMsg = '此字段为必填项';
        } else if (rule.indexOf('min:') === 0) {
          var min = parseInt(rule.split(':')[1]);
          if (value && value.length < min) errorMsg = '至少输入' + min + '个字符';
        } else if (rule.indexOf('max:') === 0) {
          var max = parseInt(rule.split(':')[1]);
          if (value && value.length > max) errorMsg = '最多输入' + max + '个字符';
        } else if (rule === 'phone' && value) {
          if (!/^1[3-9]\d{9}$/.test(value)) errorMsg = '请输入正确的手机号';
        } else if (rule === 'email' && value) {
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) errorMsg = '请输入正确的邮箱地址';
        } else if (rule === 'number' && value) {
          if (isNaN(Number(value))) errorMsg = '请输入数字';
        }
      });

      if (errorMsg) {
        valid = false;
        field.classList.add('is-error');
        if (formItem) formItem.classList.add('form-item--error');
        if (errorEl) errorEl.textContent = errorMsg;
      } else {
        field.classList.remove('is-error');
        field.classList.add('is-success');
        if (formItem) formItem.classList.remove('form-item--error');
        if (errorEl) errorEl.textContent = '';
      }
    });
    return valid;
  },
  reset: function(form) {
    form.querySelectorAll('.is-error, .is-success').forEach(function(el) {
      el.classList.remove('is-error', 'is-success');
    });
    form.querySelectorAll('.form-item--error').forEach(function(el) {
      el.classList.remove('form-item--error');
    });
  }
};

// ── Mock Data Store (in-memory CRUD) ────────────────────────
// Dual API:
//   Static  : FuloMaStore.init('key', seed) / list / get / add / update / remove
//   Instance: var s = new FuloMaStore('key'); s.init(seed) / getAll / getById / add / update / delete
function FuloMaStore(key) {
  this._key = key;
  if (!FuloMaStore._data[key]) FuloMaStore._data[key] = [];
}
FuloMaStore._data = {};
// 持久化（2026-11-09 D-06）：仅白名单集合 + 调用方显式 {persist:true} 时生效，其余集合保持纯内存（零回归）。
//   recharges：商户预充值单，与平台端 admin/recharge-management 共用 localStorage key「FuloMaStore:recharges」
//   balance  ：预付余额（与 recharges._credited 成对持久化，避免刷新后已入账金额丢失）
FuloMaStore._persist = {};
FuloMaStore._LS_PREFIX = 'FuloMaStore:';
FuloMaStore._PERSIST_KEYS = { recharges: true, balance: true };
FuloMaStore.init = function(key, seedData, opts) {
  // balance 按商户拆分为 'balance:<商户ID>'（data/merchant-registry.js FMR.balanceKey），同属白名单
  var persist = !!(opts && opts.persist && (FuloMaStore._PERSIST_KEYS[key] || /^balance:[\w-]+$/.test(key)));
  FuloMaStore._persist[key] = persist;
  if (persist) {
    try {
      var stored = localStorage.getItem(FuloMaStore._LS_PREFIX + key);
      if (stored) {
        var parsed = JSON.parse(stored);
        // 数组集合：补入存储中缺失的种子记录（按 id），使商户端与平台端种子并存
        if (Array.isArray(parsed) && Array.isArray(seedData)) {
          var ids = {};
          parsed.forEach(function(it) { if (it && it.id) ids[it.id] = true; });
          seedData.forEach(function(it) { if (it && it.id && !ids[it.id]) parsed.push(it); });
        }
        this._data[key] = parsed;
        FuloMaStore._sync(key);
        return;
      }
    } catch (e) { /* 解析失败回落种子 */ }
  }
  if (!this._data[key] || !this._data[key].length) this._data[key] = seedData || [];
};
FuloMaStore._sync = function(key) {
  if (!FuloMaStore._persist[key]) return;
  try { localStorage.setItem(FuloMaStore._LS_PREFIX + key, JSON.stringify(FuloMaStore._data[key])); } catch (e) {}
};
FuloMaStore.list = function(key, filterFn) {
  var data = this._data[key] || [];
  if (!Array.isArray(data)) return data;
  if (filterFn) return data.filter(filterFn);
  return data;
};
FuloMaStore.get = function(key, id) {
  var data = this._data[key] || [];
  if (!Array.isArray(data)) return data; // non-array payload (e.g. balance object)
  return data.find(function(item) { return item.id === id; });
};
FuloMaStore.add = function(key, item) {
  if (!this._data[key]) this._data[key] = [];
  item.id = item.id || ('id_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5));
  this._data[key].unshift(item);
  FuloMaStore._sync(key);
  return item;
};
FuloMaStore.update = function(key, id, updates) {
  var data = this._data[key] || [];
  // 单例对象集合（如 balance）：直接合并（原实现对对象调用 findIndex 会抛错）
  if (!Array.isArray(data)) {
    this._data[key] = Object.assign(data, updates);
    FuloMaStore._sync(key);
    return this._data[key];
  }
  var idx = data.findIndex(function(item) { return item.id === id; });
  if (idx !== -1) {
    data[idx] = Object.assign({}, data[idx], updates);
    FuloMaStore._sync(key);
    return data[idx];
  }
  return null;
};
FuloMaStore.remove = function(key, id) {
  var data = this._data[key] || [];
  var idx = data.findIndex(function(item) { return item.id === id; });
  if (idx !== -1) {
    return data.splice(idx, 1)[0];
  }
  return null;
};
FuloMaStore.prototype.init = function(seed) { FuloMaStore._data[this._key] = seed || []; return this; };
FuloMaStore.prototype.getAll = function(filterFn) { return FuloMaStore.list(this._key, filterFn); };
FuloMaStore.prototype.getById = function(id) { return FuloMaStore.get(this._key, id); };
FuloMaStore.prototype.add = function(item) { return FuloMaStore.add(this._key, item); };
FuloMaStore.prototype.update = function(id, updates) { return FuloMaStore.update(this._key, id, updates); };
FuloMaStore.prototype.remove = function(id) { return FuloMaStore.remove(this._key, id); };
FuloMaStore.prototype['delete'] = function(id) { return FuloMaStore.remove(this._key, id); };

// ── Mini SVG Chart (no external dependency) ─────────────────
var FuloMaChart = {
  // Simple bar chart using SVG
  barChart: function(container, data, opts) {
    opts = opts || {};
    var w = opts.width || 600, h = opts.height || 200;
    var pad = { top: 20, right: 20, bottom: 30, left: 40 };
    var max = Math.max.apply(null, data.map(function(d) { return d.value; })) * 1.1;
    var barW = (w - pad.left - pad.right) / data.length * 0.6;
    var gap = (w - pad.left - pad.right) / data.length * 0.4;
    var svg = '<svg width="' + w + '" height="' + h + '" xmlns="http://www.w3.org/2000/svg" style="overflow:visible;">';
    // Y axis grid
    for (var i = 0; i <= 4; i++) {
      var y = pad.top + (h - pad.top - pad.bottom) * i / 4;
      var val = Math.round(max * (4 - i) / 4);
      svg += '<line x1="' + pad.left + '" y1="' + y + '" x2="' + (w - pad.right) + '" y2="' + y + '" stroke="var(--border-color-split)" stroke-width="1"/>';
      svg += '<text x="' + (pad.left - 6) + '" y="' + (y + 4) + '" text-anchor="end" font-size="11" fill="var(--text-tertiary)">' + val + '</text>';
    }
    data.forEach(function(d, i) {
      var x = pad.left + i * (barW + gap) + gap / 2;
      var barH = (h - pad.top - pad.bottom) * d.value / max;
      var y = h - pad.bottom - barH;
      svg += '<rect x="' + x + '" y="' + y + '" width="' + barW + '" height="' + barH + '" rx="3" fill="var(--primary-color)" opacity="0.8" class="chart-bar" data-label="' + d.label + '" data-value="' + d.value + '"><title>' + d.label + ': ' + d.value + '</title></rect>';
      svg += '<text x="' + (x + barW / 2) + '" y="' + (h - pad.bottom + 16) + '" text-anchor="middle" font-size="11" fill="var(--text-tertiary)">' + d.label + '</text>';
    });
    svg += '</svg>';
    container.innerHTML = svg;
  },
  // Simple line chart using SVG
  lineChart: function(container, data, opts) {
    opts = opts || {};
    var w = opts.width || 600, h = opts.height || 200;
    var pad = { top: 20, right: 20, bottom: 30, left: 40 };
    var max = Math.max.apply(null, data.map(function(d) { return d.value; })) * 1.15;
    var min = Math.min.apply(null, data.map(function(d) { return d.value; })) * 0.85;
    var range = max - min || 1;
    var stepX = (w - pad.left - pad.right) / (data.length - 1 || 1);
    var points = data.map(function(d, i) {
      var x = pad.left + i * stepX;
      var y = pad.top + (h - pad.top - pad.bottom) * (1 - (d.value - min) / range);
      return { x: x, y: y, label: d.label, value: d.value };
    });
    var svg = '<svg width="' + w + '" height="' + h + '" xmlns="http://www.w3.org/2000/svg" style="overflow:visible;">';
    // Grid
    for (var i = 0; i <= 4; i++) {
      var y = pad.top + (h - pad.top - pad.bottom) * i / 4;
      svg += '<line x1="' + pad.left + '" y1="' + y + '" x2="' + (w - pad.right) + '" y2="' + y + '" stroke="var(--border-color-split)" stroke-width="1"/>';
    }
    // Area fill
    var pathD = 'M ' + points[0].x + ' ' + (h - pad.bottom);
    points.forEach(function(p) { pathD += ' L ' + p.x + ' ' + p.y; });
    pathD += ' L ' + points[points.length - 1].x + ' ' + (h - pad.bottom) + ' Z';
    svg += '<path d="' + pathD + '" fill="var(--primary-color)" opacity="0.08"/>';
    // Line
    var lineD = points.map(function(p, i) { return (i === 0 ? 'M' : 'L') + ' ' + p.x + ' ' + p.y; }).join(' ');
    svg += '<path d="' + lineD + '" stroke="var(--primary-color)" stroke-width="2" fill="none" stroke-linejoin="round"/>';
    // Dots
    points.forEach(function(p) {
      svg += '<circle cx="' + p.x + '" cy="' + p.y + '" r="3" fill="var(--primary-color)"><title>' + p.label + ': ' + p.value + '</title></circle>';
    });
    // X labels
    points.forEach(function(p, i) {
      if (i % Math.ceil(data.length / 8) === 0 || i === data.length - 1) {
        svg += '<text x="' + p.x + '" y="' + (h - pad.bottom + 16) + '" text-anchor="middle" font-size="11" fill="var(--text-tertiary)">' + p.label + '</text>';
      }
    });
    svg += '</svg>';
    container.innerHTML = svg;
  },
  // Donut chart using SVG
  donutChart: function(container, data, opts) {
    opts = opts || {};
    var size = opts.size || 160, r = size / 2 - 10, cx = size / 2, cy = size / 2;
    var total = data.reduce(function(s, d) { return s + d.value; }, 0) || 1;
    var colors = ['var(--primary-color)', 'var(--color-success)', 'var(--color-warning)', 'var(--color-error)', 'var(--neutral-6)', 'var(--color-info)'];
    var svg = '<svg width="' + size + '" height="' + size + '" xmlns="http://www.w3.org/2000/svg">';
    var angle = -90;
    data.forEach(function(d, i) {
      var pct = d.value / total;
      var endAngle = angle + pct * 360;
      var x1 = cx + r * Math.cos(angle * Math.PI / 180);
      var y1 = cy + r * Math.sin(angle * Math.PI / 180);
      var x2 = cx + r * Math.cos(endAngle * Math.PI / 180);
      var y2 = cy + r * Math.sin(endAngle * Math.PI / 180);
      var large = pct > 0.5 ? 1 : 0;
      svg += '<path d="M ' + cx + ' ' + cy + ' L ' + x1 + ' ' + y1 + ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x2 + ' ' + y2 + ' Z" fill="' + (colors[i % colors.length]) + '" opacity="0.85"><title>' + d.label + ': ' + d.value + ' (' + Math.round(pct * 100) + '%)</title></path>';
      angle = endAngle;
    });
    // Inner circle for donut hole
    svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.55) + '" fill="var(--bg-container)"/>';
    svg += '<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" font-size="22" font-weight="600" fill="var(--text-primary)">' + total + '</text>';
    svg += '<text x="' + cx + '" y="' + (cy + 14) + '" text-anchor="middle" font-size="12" fill="var(--text-tertiary)">' + (opts.centerLabel || '总计') + '</text>';
    svg += '</svg>';
    container.innerHTML = svg;
  }
};

// ═══════════════════════════════════════════════════════════════
// FuloMa I18n — Simplified Multi-Language Support
// ═══════════════════════════════════════════════════════════════
var FuloMaI18n = {
  LANGUAGES: {
    'zh-CN': { name: '简体中文', flag: '🇨🇳', master: true },
    'en-US': { name: 'English', flag: '🇺🇸', master: false },
    'zh-TW': { name: '繁體中文', flag: '🇹🇼', master: false },
    'ja-JP': { name: '日本語', flag: '🇯🇵', master: false }
  },

  _data: {},

  _currentLang: 'zh-CN',

  init: function(baseData) {
    this._data = {};
    var self = this;
    Object.keys(this.LANGUAGES).forEach(function(lang) {
      self._data[lang] = {};
      if (baseData) {
        Object.keys(baseData).forEach(function(key) {
          self._data[lang][key] = baseData[key] || '';
        });
      }
    });
  },

  get: function(lang, key) {
    lang = lang || this._currentLang;
    return (this._data[lang] && this._data[lang][key]) || '';
  },

  set: function(lang, key, value) {
    lang = lang || this._currentLang;
    if (!this._data[lang]) this._data[lang] = {};
    this._data[lang][key] = value;
  },

  getCurrentLang: function() {
    return this._currentLang;
  },

  setCurrentLang: function(lang) {
    if (this.LANGUAGES[lang]) {
      this._currentLang = lang;
    }
  },

  getData: function(lang) {
    lang = lang || this._currentLang;
    return this._data[lang] || {};
  },

  getAllData: function() {
    return this._data;
  },

  renderLangTabs: function(containerSelector, activeLang) {
    var container = typeof containerSelector === 'string' ? document.querySelector(containerSelector) : containerSelector;
    if (!container) return;
    var self = this;
    container.innerHTML = '';
    Object.keys(this.LANGUAGES).forEach(function(code) {
      var lang = self.LANGUAGES[code];
      var tab = document.createElement('button');
      tab.className = 'lang-tab' + (code === (activeLang || self._currentLang) ? ' active' : '');
      tab.setAttribute('data-lang', code);
      tab.innerHTML = '<span class="lang-tab__flag">' + lang.flag + '</span>' +
        '<span class="lang-tab__text"><span class="lang-tab__name">' + lang.name + '</span>' +
        '<span class="lang-tab__code">' + code + (lang.master ? ' · 母版' : '') + '</span></span>';
      tab.addEventListener('click', function() {
        self.setCurrentLang(code);
        self.switchLang(code);
      });
      container.appendChild(tab);
    });
  },

  switchLang: function(lang) {
    var self = this;
    this.setCurrentLang(lang);
    document.querySelectorAll('.lang-tab').forEach(function(t) {
      t.classList.toggle('active', t.getAttribute('data-lang') === lang);
    });
    document.querySelectorAll('.i18n-field').forEach(function(field) {
      field.classList.toggle('active', field.getAttribute('data-lang') === lang);
    });
    document.querySelectorAll('[data-i18n-text]').forEach(function(el) {
      var key = el.getAttribute('data-i18n-text');
      var val = self.get(lang, key);
      if (val !== undefined) el.textContent = val;
    });
    document.querySelectorAll('[data-i18n-value]').forEach(function(el) {
      var key = el.getAttribute('data-i18n-value');
      var val = self.get(lang, key);
      if (val !== undefined) el.setAttribute('value', val);
    });
  }
};

// ── Dead action-link safety net ─────────────────────────────
// Any visible <a class="action-link"> / <a class="btn"> that has no href,
// no data-* hook and no handler (which would call preventDefault) still
// gives user feedback instead of appearing clickable but dead.
document.addEventListener('click', function(e) {
  var link = e.target.closest('a.action-link, a.btn');
  if (!link) return;
  if (e.defaultPrevented) return;
  var href = link.getAttribute('href');
  if (href && href !== '#') return;
  if (link.hasAttribute('onclick')) return;
  for (var i = 0; i < link.attributes.length; i++) {
    if (link.attributes[i].name.indexOf('data-') === 0) return;
  }
  e.preventDefault();
  FuloMaToast.info('「' + (link.textContent.trim() || '该操作') + '」为示意交互');
});

// ── Table Scroll Helper ─────────────────────────────────────
FuloMaTableScroll = {
  wrap: function(container) {
    var el = typeof container === 'string' ? document.querySelector(container) : container;
    if (!el) return;
    if (el.closest('.table-scroll')) return;
    var wrapper = document.createElement('div');
    wrapper.className = 'table-scroll';
    el.parentNode.insertBefore(wrapper, el);
    wrapper.appendChild(el);
  },
  wrapAll: function(selector) {
    document.querySelectorAll(selector).forEach(function(t) {
      FuloMaTableScroll.wrap(t);
    });
  }
};

// ═══════════════════════════════════════════════════════════════
// Header Dropdown: 个人中心 / 账户设置 全局治理
// ─────────────────────────────────────────────────────────────
// 需求：
//   1. 去掉「个人中心」入口（管理后台无此场景）
//   2. 「账户设置」不再跳转到 operators.html，改为打开「修改密码」弹窗
// 所有 admin 页面的 dropdown 结构一致，统一在全局处理，避免逐页改动。
// ═══════════════════════════════════════════════════════════════
(function() {
  function normalize(str) { return (str || '').replace(/\s/g, '').trim(); }

  function cleanupHeaderDropdown() {
    document.querySelectorAll('.dropdown__item').forEach(function(item) {
      var text = normalize(item.textContent);
      // 1. 移除「个人中心」入口
      if (text === '个人中心') {
        item.remove();
        return;
      }
      // 2. 「账户设置」改为打开修改密码弹窗（标记 + 拦截跳转）
      if (text === '账户设置' && !item.hasAttribute('data-act')) {
        item.setAttribute('data-act', 'account-settings');
        item.setAttribute('href', '#');
        // 移除原有 onclick 以免双重触发
        item.removeAttribute('onclick');
      }
      // 3. 「账户总览」两种模式均指向 account-overview.html（D-06，2026-11-09：账户总览 mall/api 均可用，OQ-5 改指资金账户的旧逻辑作废）
      if (text === '账户总览') {
        item.setAttribute('href', 'account-overview.html');
      }
    });
  }

  // DOM 就绪后清理（兼容已渲染与后续动态插入）
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', cleanupHeaderDropdown);
  } else {
    cleanupHeaderDropdown();
  }

  // 修改密码弹窗
  function openPasswordModal() {
    // 避免重复弹出
    var existing = document.getElementById('accountSettingsModal');
    if (existing) { existing.style.display = 'flex'; return; }

    var backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.id = 'accountSettingsModal';
    backdrop.style.display = 'flex';
    backdrop.innerHTML =
      '<div class="modal" style="max-width:440px;">' +
        '<div class="modal__header">' +
          '<span>账户设置 · 修改密码</span>' +
          '<span class="drawer__close" data-modal-close>×</span>' +
        '</div>' +
        '<div class="modal__body">' +
          '<div class="form-item">' +
            '<label class="form-item__label">当前账号</label>' +
            '<div style="padding:8px 0;color:var(--text-secondary);font-size:13px;">张经理（admin@fuloma）</div>' +
          '</div>' +
          '<div class="form-item">' +
            '<label class="form-item__label">原密码 <span style="color:var(--color-error);">*</span></label>' +
            '<input type="password" class="fl-input" id="acctOldPwd" placeholder="请输入原密码" data-rule="required|min:6" style="width:100%;">' +
            '<div class="form-item__error"></div>' +
          '</div>' +
          '<div class="form-item">' +
            '<label class="form-item__label">新密码 <span style="color:var(--color-error);">*</span></label>' +
            '<input type="password" class="fl-input" id="acctNewPwd" placeholder="至少6位，含字母与数字" data-rule="required|min:6" style="width:100%;">' +
            '<div class="form-item__error"></div>' +
          '</div>' +
          '<div class="form-item">' +
            '<label class="form-item__label">确认新密码 <span style="color:var(--color-error);">*</span></label>' +
            '<input type="password" class="fl-input" id="acctConfirmPwd" placeholder="请再次输入新密码" data-rule="required|min:6" style="width:100%;">' +
            '<div class="form-item__error"></div>' +
          '</div>' +
          '<div style="font-size:12px;color:var(--text-tertiary);margin-top:4px;">提示：新密码需至少 6 位，建议包含字母与数字组合。</div>' +
        '</div>' +
        '<div class="modal__footer">' +
          '<button class="btn" data-modal-close>取消</button>' +
          '<button class="btn btn-primary" id="acctSavePwd">确认修改</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(backdrop);

    // 关闭逻辑
    backdrop.addEventListener('click', function(e) {
      if (e.target === backdrop || e.target.closest('[data-modal-close]')) {
        backdrop.style.display = 'none';
      }
    });

    // 提交逻辑
    backdrop.querySelector('#acctSavePwd').addEventListener('click', function() {
      var oldEl = backdrop.querySelector('#acctOldPwd');
      var newEl = backdrop.querySelector('#acctNewPwd');
      var confirmEl = backdrop.querySelector('#acctConfirmPwd');
      // 清除上次错误
      [oldEl, newEl, confirmEl].forEach(function(el) {
        el.classList.remove('is-error');
        var err = el.closest('.form-item').querySelector('.form-item__error');
        if (err) err.textContent = '';
      });

      var oldPwd = oldEl.value.trim();
      var newPwd = newEl.value.trim();
      var confirmPwd = confirmEl.value.trim();
      var hasError = false;

      if (!oldPwd) {
        oldEl.classList.add('is-error');
        oldEl.closest('.form-item').querySelector('.form-item__error').textContent = '请输入原密码';
        hasError = true;
      }
      if (!newPwd || newPwd.length < 6) {
        newEl.classList.add('is-error');
        newEl.closest('.form-item').querySelector('.form-item__error').textContent = '新密码至少 6 位';
        hasError = true;
      }
      if (confirmPwd !== newPwd) {
        confirmEl.classList.add('is-error');
        confirmEl.closest('.form-item').querySelector('.form-item__error').textContent = '两次输入的新密码不一致';
        hasError = true;
      }
      if (hasError) { FuloMaToast.error('请检查表单'); return; }

      // 模拟提交（固定原密码 admin123）
      if (oldPwd !== 'admin123' && oldPwd !== '123456') {
        oldEl.classList.add('is-error');
        oldEl.closest('.form-item').querySelector('.form-item__error').textContent = '原密码不正确（默认密码：admin123）';
        FuloMaToast.error('原密码不正确');
        return;
      }

      backdrop.style.display = 'none';
      FuloMaToast.success('密码修改成功，下次登录请使用新密码');
      // 清空表单
      oldEl.value = ''; newEl.value = ''; confirmEl.value = '';
    });
  }

  // 拦截「账户设置」点击
  document.addEventListener('click', function(e) {
    var item = e.target.closest('[data-act="account-settings"]');
    if (!item) return;
    e.preventDefault();
    e.stopPropagation();
    // 关闭 dropdown
    var dd = item.closest('.dropdown');
    if (dd) dd.classList.remove('dropdown--open');
    openPasswordModal();
  });
})();

// ═══════════════════════════════════════════════════════════════
// Header Language Toggle（中 / EN 切换开关）
// 需求：除消费端外，各端顶部导航的「帮助(?)」按钮替换为「中 / EN」切换开关；
//       若某端无帮助按钮，则新增中英文切换开关按钮。
//       消费端使用独立的 .header 布局，且 _portal === 'consumer'，统一跳过。
// ═══════════════════════════════════════════════════════════════
(function () {
  if (_portal === 'consumer') return; // 消费端除外

  var LANG_KEY = 'fuloma:lang:' + _portal;

  function getLang() {
    try { return localStorage.getItem(LANG_KEY) || 'zh-CN'; } catch (e) { return 'zh-CN'; }
  }

  function setLang(lang) {
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
    document.documentElement.setAttribute('lang', lang === 'en-US' ? 'en' : 'zh');
    if (window.FuloMaI18n && typeof window.FuloMaI18n.switchLang === 'function') {
      try { window.FuloMaI18n.switchLang(lang); } catch (e) {}
    }
    document.dispatchEvent(new CustomEvent('fuloma:langchange', { detail: { lang: lang } }));
  }

  function buildToggle() {
    var lang = getLang();
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'lang-toggle';
    btn.setAttribute('data-lang-toggle', '');
    btn.setAttribute('title', '切换语言 / Switch language');
    btn.setAttribute('aria-label', '切换语言');
    btn.setAttribute('data-lang', lang);
    btn.innerHTML =
      '<span class="lang-toggle__slider"></span>' +
      '<span class="lang-toggle__option lang-toggle__option--zh">中</span>' +
      '<span class="lang-toggle__option lang-toggle__option--en">EN</span>';
    btn.addEventListener('click', function () {
      var next = getLang() === 'zh-CN' ? 'en-US' : 'zh-CN';
      setLang(next);
      btn.setAttribute('data-lang', next);
    });
    return btn;
  }

  function initLangToggle() {
    var rights = document.querySelectorAll('.admin-header__right');
    for (var i = 0; i < rights.length; i++) {
      var right = rights[i];
      if (right.querySelector('[data-lang-toggle]')) continue; // 幂等，避免重复插入

      var toggle = buildToggle();
      var helpBtn = right.querySelector('[title="帮助"]');
      if (helpBtn) {
        // 用切换开关替换「帮助(?)」按钮
        if (helpBtn.parentNode) helpBtn.parentNode.replaceChild(toggle, helpBtn);
        else right.insertBefore(toggle, right.firstChild);
      } else {
        // 无帮助按钮则新增切换开关（置于账户下拉前）
        var dropdown = right.querySelector('.dropdown');
        if (dropdown) right.insertBefore(toggle, dropdown);
        else right.appendChild(toggle);
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLangToggle);
  } else {
    initLangToggle();
  }
  // SPA tab 切换复用同一 header 时再次执行
  document.addEventListener('fuloma:tabs:rendered', initLangToggle);
})();

/* ── 页内整合 Tab（多页面整合为单页多 Tab，2026-10-06）────────────
   用法：FuloMaMergeTabs.mount([
     { label:'当前页' },                                    // 第 1 项 = 当前页原生内容
     { label:'其它页', src:'<页面>.html' }                   // 其余项以嵌入方式加载
   ])
   说明：被嵌入的源页检测到自身处于 iframe 时，自动添加 html.fuloma-embedded
        并隐藏侧边栏、面包屑与归档提示条，使视觉上等同于页内 Tab。
        2026-10-12：争议处置已并入售后审核页内原生 Tab，不再使用 iframe 整合。 */
var FuloMaMergeTabs = (function () {
  function mount(cfg) {
    if (!cfg || !cfg.length) return;
    var mc = document.querySelector('.main-content');
    if (!mc || document.getElementById('flMergeTabs')) return;
    var bar = document.createElement('div');
    bar.id = 'flMergeTabs';
    bar.style.cssText = 'display:flex;gap:4px;margin:0 0 16px;border-bottom:1px solid #f0f0f0';
    var frame = document.createElement('iframe');
    frame.id = 'flMergeFrame';
    frame.title = '整合面板';
    frame.style.cssText = 'display:none;width:100%;min-height:1600px;border:0;background:#fff';
    /* 原生内容 = .main-content 子元素中除「页头」以外的部分（切 Tab 时保留面包屑栏） */
    var nodes = Array.prototype.filter.call(mc.children, function (n) {
      return !n.classList.contains('admin-header');
    });
    var btns = [];
    cfg.forEach(function (c, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = c.label;
      b.style.cssText = 'padding:8px 18px;border:0;border-bottom:2px solid transparent;background:transparent;font-size:14px;color:#666;cursor:pointer';
      b.addEventListener('click', function () { show(i); });
      bar.appendChild(b);
      btns.push(b);
    });
    /* Tab 栏插入到面包屑栏（admin-header）之后，与全站导航范式一致 */
    var hd = mc.querySelector('.admin-header');
    if (hd) { hd.insertAdjacentElement('afterend', bar); } else { mc.insertBefore(bar, mc.firstChild); }
    mc.appendChild(frame);
    function show(idx) {
      btns.forEach(function (b, i) {
        var on = i === idx;
        b.style.color = on ? '#1677ff' : '#666';
        b.style.borderBottomColor = on ? '#1677ff' : 'transparent';
        b.style.fontWeight = on ? '600' : '400';
      });
      if (idx === 0) {
        nodes.forEach(function (n) { n.style.display = ''; });
        frame.style.display = 'none';
        return;
      }
      nodes.forEach(function (n) { n.style.display = 'none'; });
      frame.style.display = 'block';
      var src = cfg[idx].src;
      if (frame.getAttribute('data-src') !== src) {
        frame.setAttribute('data-src', src);
        frame.src = src;
      }
    }
    frame.addEventListener('load', function () {
      try {
        var d = frame.contentDocument;
        if (d && d.body) frame.style.height = (d.body.scrollHeight + 80) + 'px';
      } catch (e) { /* 受限环境保留 min-height */ }
    });
    show(0);
  }
  return { mount: mount };
})();

/* ── 表格空态兜底（2026-10-06）────────────────────────────────
   作用：为未自带空态的列表页统一补齐「空态」，满足「四态齐备」要求。
   规则：当 table.fl-table 的 tbody 为空（无行，或仅有一个 colspan 占位行）
        且该行内未包含 .empty-state 时，在表格容器内插入通用空态并隐藏表格；
        页面自身已实现空态（行内含 .empty-state）时不干预。
   文案：取 document.title 的首段，生成「暂无 XX 数据」。 */
/* ── 全局增强开关（2026-10-07）────────────────────────────────
   「自动空态」「加载骨架屏」属于全站增强，默认关闭，以免影响原型原本的观感与交互。
   需要测试四态时再开启，两种方式：
     ① 页面：<html data-fl-enhance="empty,load">（或 data-fl-enhance="all"）
     ② URL：任意页面后加 ?flEnhance=1
   目的：把「我的改造」与「原型原有状态」解耦，便于定位问题归属。 */
function flEnhanceEnabled(name) {
  var attr = document.documentElement.getAttribute('data-fl-enhance') || '';
  if (/(^|[, ])all([, ]|$)/.test(attr)) return true;
  if (new RegExp('(^|[, ])' + name + '([, ]|$)').test(attr)) return true;
  try { return /[?&]flEnhance=1/.test(location.search); } catch (e) { return false; }
}

var FuloMaAutoEmpty = (function () {
  function pageLabel() {
    var t = (document.title || '').split('-')[0].split('·')[0].split('|')[0].trim();
    return t || '数据';
  }
  function scan() {
    var tables = document.querySelectorAll('table.fl-table');
    Array.prototype.forEach.call(tables, function (tb) {
      var body = tb.querySelector('tbody');
      if (!body) return;
      var wrap = tb.closest('.table-wrap') || tb.parentNode;
      if (!wrap) return;
      var rows = body.querySelectorAll('tr');
      var onlyPlaceholder = rows.length === 0 || (rows.length === 1 && rows[0].querySelector('td[colspan]'));
      var hasOwnEmpty = rows.length === 1 && !!rows[0].querySelector('.empty-state');
      var box = wrap.querySelector('.fl-auto-empty');
      if (onlyPlaceholder && !hasOwnEmpty) {
        if (!box) {
          box = document.createElement('div');
          box.className = 'fl-auto-empty';
          box.style.cssText = 'padding:48px 16px;text-align:center;color:var(--text-tertiary);font-size:13px;line-height:22px';
          box.innerHTML = '<div style="font-size:26px;line-height:1;margin-bottom:10px;opacity:.45">▢</div><div>暂无' + pageLabel() + '数据</div><div style="margin-top:6px;font-size:12px">可调整筛选条件后重试</div>';
          wrap.appendChild(box);
        }
        tb.style.display = 'none';
        box.style.display = '';
      } else {
        tb.style.display = '';
        if (box) box.style.display = 'none';
      }
    });
  }
  var pending = false;
  function schedule() {
    if (pending) return;
    pending = true;
    var raf = window.requestAnimationFrame || function (fn) { return setTimeout(fn, 16); };
    raf(function () { pending = false; scan(); });
  }
  function start() {
    if (!flEnhanceEnabled('empty')) return;
    scan();
    try {
      new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    } catch (e) { /* 不支持时仅执行首屏扫描 */ }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
  return { scan: scan };
})();

/* ── 加载态（骨架屏，2026-10-06）────────────────────────────────
   作用：补齐「四态」中的加载态。默认对全部页面的 .main-content 自动挂载一次
        骨架屏，首屏完成后淡出，指针事件穿透（不阻塞交互）。
   关闭：在 <html> 上加 data-no-loading 属性即可；指定高度可传 opts。 */
var FuloMaLoad = (function () {
  var STYLE_ID = 'flLoadingStyle';
  function ensureStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = '@keyframes flShimmer{0%{background-position:100% 50%}100%{background-position:0 50%}}';
    document.head.appendChild(st);
  }
  function mount(host, opts) {
    opts = opts || {};
    if (typeof host === 'string') host = document.querySelector(host);
    if (!host || host.querySelector('.fl-loading-layer')) return;
    ensureStyle();
    var rows = opts.rows || 6;
    var h = opts.height || 20;
    var layer = document.createElement('div');
    layer.className = 'fl-loading-layer';
    layer.setAttribute('aria-busy', 'true');
    layer.style.cssText = 'position:absolute;inset:0;background:var(--bg-container,#fff);z-index:9;padding:18px;box-sizing:border-box;pointer-events:none';
    var bars = '';
    for (var i = 0; i < rows; i++) {
      bars += '<div style="height:' + h + 'px;margin-bottom:12px;border-radius:4px;width:' + (100 - (i % 3) * 12) + '%;background:linear-gradient(90deg,#f2f3f5 25%,#e9ebee 37%,#f2f3f5 63%);background-size:400% 100%;animation:flShimmer 1.2s ease-in-out infinite"></div>';
    }
    layer.innerHTML = bars;
    if (window.getComputedStyle(host).position === 'static') host.style.position = 'relative';
    host.appendChild(layer);
    setTimeout(function () { if (layer.parentNode) layer.parentNode.removeChild(layer); }, 1500);
    var done = function () {
      layer.style.transition = 'opacity .18s';
      layer.style.opacity = '0';
      setTimeout(function () { if (layer.parentNode) layer.parentNode.removeChild(layer); }, 220);
    };
    if (document.readyState === 'complete') setTimeout(done, 260);
    else window.addEventListener('load', function () { setTimeout(done, 200); });
  }
  function auto() {
    if (document.documentElement.hasAttribute('data-no-loading')) return;
    mount('.main-content', { rows: 6, height: 20 });
  }
  if (flEnhanceEnabled('load')) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
  }
  return { mount: mount, auto: auto };
})();

/* ── 顶部说明条归位（2026-10-06）────────────────────────────────
   页面顶部用于标注「已整合 / 已归档 / 已归属」的说明条原为 position:sticky，
   会遮挡 position:fixed 的侧边栏顶部，并影响首屏布局。此处在渲染后将其移动到
   页面末尾并改为低调的静态说明样式，彻底消除布局副作用（内容不变）。 */
(function reflowNoteBar() {
  function run() {
    /* 只识别本轮加的「整合 / 归档 / 归属」说明条，按文案特征精确匹配，
       避免误伤业务中同样是 body 直接子级且 position:sticky 的功能条（工具栏、筛选栏等）。 */
    var bar = null;
    Array.prototype.forEach.call(document.querySelectorAll('body > div[style*="position:sticky"]'), function (el) {
      if (bar) return;
      var t = (el.textContent || '').replace(/\s+/g, '');
      if (/已并入|待并入|本页整合|本页新增|本页归属|本页暂无对应|仅作归档参考/.test(t)) bar = el;
    });
    if (!bar) return;
    bar.style.position = 'static';
    bar.style.top = 'auto';
    bar.style.zIndex = 'auto';
    bar.style.marginTop = '16px';
    bar.style.background = 'transparent';
    bar.style.borderTop = '1px solid var(--border-color-secondary, #eee)';
    bar.style.borderBottom = 'none';
    bar.style.fontSize = '12px';
    bar.style.color = 'var(--text-tertiary, #8c8c8c)';
    document.body.appendChild(bar);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
