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
    'mall-product-edit': 'mall-list',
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

// ── Sidebar menu config (平台端 11 组 / 44 项, menu rebuild 2026-11) ──
// 深链约定：同一页面不同视图用 href 上的 ?tab=xxx 区分（通知模版 / 通知管理）。
// 菜单结构版本：菜单结构变更时递增（对齐商户端 FULOMA_MENU_REV 口径）
var FULOMA_MENU_REV = 2;
var FULOMA_SIDEBAR_MENU = [
  { group: '工作台', items: [
    { key:'dashboard', href:'dashboard.html', label:'工作台', svg:'<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="2" y="2" width="5" height="5" rx="1" fill="currentColor"/><rect x="9" y="2" width="5" height="3" rx="1" fill="currentColor" opacity=".5"/><rect x="9" y="7" width="5" height="7" rx="1" fill="currentColor" opacity=".5"/><rect x="2" y="9" width="5" height="5" rx="1" fill="currentColor" opacity=".5"/></svg>' }
  ]},
  { group: '商品管理', items: [
    { key:'product-list', href:'product-list.html', label:'商品列表', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.59 2.59A2 2 0 0 0 11.17 2H4a2 2 0 0 0-2 2v7.17a2 2 0 0 0 .59 1.42l8.41 8.41a2 2 0 0 0 2.83 0l7.17-7.17a2 2 0 0 0 0-2.83z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>' },
    { key:'product-review', href:'product-review.html', label:'商品审核', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/></svg>' },
    { key:'product-category', href:'product-category.html', label:'分类管理', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>' },
    { key:'product-sales', href:'product-sales.html', label:'商品销售', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>' },
    { key:'supply-mapping', href:'supply-mapping.html', label:'供货映射', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>' },
    { key:'games', href:'games.html', label:'下拉字典', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="6" y1="11" x2="10" y2="11"/><line x1="8" y1="9" x2="8" y2="13"/><line x1="15" y1="12" x2="15.01" y2="12"/><line x1="18" y1="10" x2="18.01" y2="10"/><rect x="2" y="6" width="20" height="12" rx="2"/></svg>' }
  ]},
  { group: '供应商管理', items: [
    { key:'suppliers', href:'suppliers.html', label:'供应商管理', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01M16 6h.01M8 10h.01M16 10h.01M8 14h.01M16 14h.01"/></svg>' },
    { key:'supply-catalog', href:'supply-catalog.html', label:'供货目录', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>' },
    { key:'product-audit', href:'product-audit.html', label:'供货变更审核', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/></svg>' },
    { key:'supplier-allocation', href:'supplier-allocation.html', label:'分配订单', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="12" r="3"/><path d="M18 9a2 2 0 0 0-2-2H8M18 15a2 2 0 0 1-2 2H8"/></svg>' },
    { key:'fulfillment-monitor', href:'fulfillment-monitor.html', label:'履约监控', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>' }
    // 供应商熔断：侧边栏隐藏（页面保留，可经工作台待办深链直达）
    // { key:'supplier-circuit-breaker', href:'supplier-circuit-breaker.html', label:'供应商熔断', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>' }
  ]},
  { group: '商户管理', items: [
    { key:'merchant-management', href:'merchant-management.html', label:'商户列表', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l1-5h16l1 5"/><path d="M5 9v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9"/><path d="M4 9h16"/><path d="M9 21V11h6v10"/></svg>' },
    { key:'merchant-plan', href:'merchant-plan.html', label:'商户版本', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>' },
    { key:'merchant-product-auth', href:'merchant-product-auth.html', label:'商品授权', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>' },
    { key:'merchant-orders', href:'merchant-orders.html', label:'商户订单', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>' },
    { key:'recharge-management', href:'recharge-management.html', label:'充值管理', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4z"/></svg>' },
    { key:'merchant-user-recharge-orders', href:'merchant-user-recharge-orders.html', label:'用户充值订单', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/></svg>' },
    { key:'mall-sites', href:'mall-sites.html', label:'商城站点', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>' },
    { key:'mall-templates', href:'mall-templates.html', label:'商城模版管理', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>' }
  ]},
  { group: '企业管理', items: [
    { key:'enterprise-user-management', href:'enterprise-user-management.html', label:'企业列表', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="M15 11h2M15 15h2M7 15h2"/></svg>' },
    { key:'enterprise-purchase-orders', href:'enterprise-purchase-orders.html', label:'企业订单', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>' },
    { key:'enterprise-user-recharge', href:'enterprise-user-recharge.html', label:'企业充值', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4z"/></svg>' }
  ]},
  { group: '用户管理', items: [
    { key:'user-management', href:'user-management.html', label:'用户列表', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>' },
    { key:'visitor-management', href:'visitor-management.html', label:'游客列表', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>' },
    { key:'agent-management', href:'agent-management.html', label:'代理列表', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>' }
  ]},
  { group: '支付管理', items: [
    { key:'payment-routing', href:'payment-routing.html', label:'路由总台', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="19" r="3"/><circle cx="18" cy="5" r="3"/><path d="M9 19h6a3 3 0 0 0 3-3V8M15 5H9a3 3 0 0 0-3 3v8"/></svg>' },
    { key:'routing-monitor', href:'routing-monitor.html', label:'路由监控', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>' },
    { key:'payment-methods', href:'payment-methods.html', label:'支付方式', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>' },
    { key:'payment-channels', href:'payment-channels.html', label:'支付渠道', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>' },
    { key:'payment-promotions', href:'payment-promotions.html', label:'支付活动', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>' },
    { key:'merchant-payment-auth', href:'merchant-payment-auth.html', label:'商户支付授权', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>' }
  ]},
  { group: '交易风控', items: [
    { key:'order-management', href:'order-management.html', label:'订单管理', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="9" y1="16" x2="15" y2="16"/></svg>' },
    { key:'withdraw-management', href:'withdraw-management.html', label:'提现管理', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/><path d="M6 15h4M14 15h4M6 15a2 2 0 0 1 0-4h4a2 2 0 0 1 0 4"/></svg>' },
    { key:'refund-monitor', href:'refund-monitor.html', label:'售后治理台', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>' },
    { key:'allocation-rule-list', href:'allocation-rule-list.html', label:'分配规则', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>' },
    { key:'allocation-log', href:'allocation-log.html', label:'分配日志', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1z"/><line x1="8" y1="7" x2="16" y2="7"/><line x1="8" y1="11" x2="16" y2="11"/><line x1="8" y1="15" x2="12" y2="15"/></svg>' },
    { key:'distribution-activities', href:'distribution-activities.html', label:'分销活动监控', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>' },
    { key:'distribution-orders', href:'distribution-orders.html', label:'分销订单', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>' },
    { key:'agent-orders', href:'agent-orders.html', label:'代理订单', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>' },
    { key:'verify-orders', href:'verify-orders.html', label:'核销订单', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>' }
  ]},
  { group: '财务结算', items: [
    { key:'settlements', href:'settlements.html', label:'供应商结算', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><line x1="12" y1="18" x2="12" y2="6"/></svg>' },
    { key:'merchant-settlements', href:'merchant-settlements.html', label:'商户结算', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h10M7 13h6"/><path d="m15 15 2 2 4-4"/></svg>' }
  ]},
  { group: '权限管理', items: [
    { key:'roles', href:'roles.html', label:'角色管理', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7v4a2 2 0 0 0 0 4v2a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-2a2 2 0 0 0 0-4V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2z"/><circle cx="12" cy="11" r="2"/></svg>' },
    { key:'operators', href:'operators.html', label:'操作员列表', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5h18v14H3z"/><circle cx="9" cy="10" r="2"/><path d="M6 16c0-2 6-2 6 0"/><path d="M15 9h4M15 13h4"/></svg>' }
  ]},
  { group: '系统管理', items: [
    { key:'globalization-config', href:'globalization-config.html', label:'全球化配置', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h7M9 3v2c0 4-3 6-7 6M5 9c0 2 1 3 3 3"/><path d="M12 20l4-9 4 9M14.5 16h5"/></svg>' },
    { key:'notification', href:'notification.html', label:'通知管理', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>' },
    { key:'notification-template', href:'notification-template.html', label:'通知模版', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="16" y2="17"/></svg>' },
    { key:'params', href:'params.html', label:'系统配置', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>' },
    { key:'operation-log', href:'operation-log.html', label:'操作日志', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-2"/><path d="M8 3v4h8V3"/><path d="M8 11h8M8 15h5"/></svg>' },
    { key:'platform-info-settings', href:'platform-info-settings.html', label:'基础配置', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 9v6M18 9v6"/></svg>' }
  ]}
];

// ── Sidebar 高亮：深链解析 helpers ──────────────────────────
// 菜单 href 可带 query 参数（如 'page.html?tab=x'）：拆出文件与参数；通知模版已独立成页 notification-template.html。
function fulomaParseHref(href) {
  var s = String(href || '');
  var qi = s.indexOf('?');
  if (qi === -1) return { file: s, params: null };
  var params = {};
  s.slice(qi + 1).split('&').forEach(function(pair) {
    if (!pair) return;
    var kv = pair.split('=');
    params[decodeURIComponent(kv[0])] = decodeURIComponent((kv[1] || '').replace(/\+/g, ' '));
  });
  return { file: s.slice(0, qi), params: params };
}

// 当前页面文件名（如 'user-management.html'）
function fulomaCurrentFile() {
  var p = location.pathname || '';
  return p.substring(p.lastIndexOf('/') + 1);
}

// 当前页面 query 参数（如 { tab: 'guest' }）
function fulomaCurrentParams() {
  var params = {};
  (location.search || '').replace(/^\?/, '').split('&').forEach(function(pair) {
    if (!pair) return;
    var kv = pair.split('=');
    params[decodeURIComponent(kv[0])] = decodeURIComponent((kv[1] || '').replace(/\+/g, ' '));
  });
  return params;
}

// ── Render sidebar into placeholder .sidebar elements ───────
// Pages contain <aside class="sidebar" data-active="KEY"></aside>; this fills it.
// 高亮匹配优先级：
//   1) 深链优先：菜单项 href 带 ?tab=xxx 时按「当前文件名 + query 参数」命中；命中后屏蔽
//      同文件下无 query 的菜单项，避免「通知模版/通知管理」双高亮。
//   2) key 匹配：data-parent-key → PAGE_PARENT[data-page] → aside[data-active] → data-page。
//   3) 兜底：key 无法命中任何菜单项时，按当前文件名匹配首个菜单项（补 data-active 缺失）。
function fulomaRenderSidebar() {
  var side = document.querySelector('.sidebar');
  if (!side) return;
  if (side.querySelector('nav.sidebar-menu')) return; // already inline-rendered (fallback)
  var page = document.body.getAttribute('data-page') || '';
  var activeKey = document.body.getAttribute('data-parent-key')
    || (window.FuloMaTabs && FuloMaTabs.PAGE_PARENT[page])
    || side.getAttribute('data-active')
    || page;

  var curFile = fulomaCurrentFile();
  var curParams = fulomaCurrentParams();
  var deepKeys = {};      // 深链命中的菜单项 key
  var keyMatched = false; // activeKey 是否为已知菜单 key
  var fallbackKey = '';   // 按文件名兜底的菜单项 key
  FULOMA_SIDEBAR_MENU.forEach(function(g) {
    g.items.forEach(function(it) {
      var parts = fulomaParseHref(it.href);
      if (it.key === activeKey) keyMatched = true;
      if (!fallbackKey && !parts.params && parts.file === curFile) fallbackKey = it.key;
      if (!parts.params || parts.file !== curFile) return;
      var hit = Object.keys(parts.params).every(function(k) {
        return curParams[k] !== undefined && curParams[k] === parts.params[k];
      });
      if (hit) deepKeys[it.key] = true;
    });
  });
  var hasDeep = Object.keys(deepKeys).length > 0;

  var html = '<div class="sidebar-logo"><div class="sidebar-logo-icon">F</div><span class="sidebar-logo-text">FuloMa 管理平台</span></div><nav class="sidebar-menu">';
  FULOMA_SIDEBAR_MENU.forEach(function(g) {
    html += '<div class="menu-group-title">' + g.group + '</div>';
    g.items.forEach(function(it) {
      var active = hasDeep
        ? !!deepKeys[it.key]
        : (it.key === activeKey) || (!keyMatched && it.key === fallbackKey);
      var cls = active ? 'menu-item active' : 'menu-item';
      html += '<a class="' + cls + '" data-nav-key="' + it.key + '" href="' + it.href + '">' + it.svg + it.label + '</a>';
    });
  });
  html += '</nav>';
  side.innerHTML = html;
}
fulomaRenderSidebar();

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

// ── Mock Data Store (in-memory CRUD, optional localStorage persist) ──────────
// Dual API:
//   Static  : FuloMaStore.init('key', seed, opts?) / list / get / add / update / remove
//   Instance: var s = new FuloMaStore('key'); s.init(seed, opts?) / getAll / getById / add / update / delete
// opts.persist (bool, default false): when true, data survives page refresh via localStorage.
//   Persisted keys use 'FuloMaStore:' prefix in localStorage. Only the 4 ads pages enable this.
//   All 86+ existing pages call init(key, seed) without opts → default persist=false → zero regression.
function FuloMaStore(key) {
  this._key = key;
  if (!FuloMaStore._data[key]) FuloMaStore._data[key] = [];
}
FuloMaStore._data = {};
FuloMaStore._persist = {}; // key → boolean
FuloMaStore._LS_PREFIX = 'FuloMaStore:';
FuloMaStore.init = function(key, seedData, opts) {
  opts = opts || {};
  var persist = !!opts.persist;
  FuloMaStore._persist[key] = persist;
  if (persist) {
    // Try restore from localStorage first
    try {
      var stored = localStorage.getItem(FuloMaStore._LS_PREFIX + key);
      if (stored) { this._data[key] = JSON.parse(stored); return; }
    } catch(e) { /* ignore parse error, fall through to seed */ }
  }
  if (!this._data[key] || !this._data[key].length) this._data[key] = seedData || [];
};
FuloMaStore._sync = function(key) {
  // Internal: write persisted data to localStorage after mutation
  if (FuloMaStore._persist[key]) {
    try { localStorage.setItem(FuloMaStore._LS_PREFIX + key, JSON.stringify(FuloMaStore._data[key])); } catch(e) {}
  }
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
    var removed = data.splice(idx, 1)[0];
    FuloMaStore._sync(key);
    return removed;
  }
  return null;
};
FuloMaStore.prototype.init = function(seed, opts) { FuloMaStore.init(this._key, seed, opts); return this; };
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
  FuloMaToast.info('演示环境：「' + (link.textContent.trim() || '该操作') + '」为示意交互');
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

      // 模拟提交（演示环境固定原密码 admin123）
      if (oldPwd !== 'admin123' && oldPwd !== '123456') {
        oldEl.classList.add('is-error');
        oldEl.closest('.form-item').querySelector('.form-item__error').textContent = '原密码不正确（演示密码：admin123）';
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

// ═══════════════════════════════════════════════════════════════
// Header Icon Buttons（顶栏图标按钮可感知反馈）
// ─────────────────────────────────────────────────────────────
// 「帮助」按钮在部分端会被上方「中/EN」切换开关替换；本委托作为兜底：
// 任何无真实 href 的 .admin-header__icon-btn（帮助等）点击均给出可感知反馈，
// 避免出现「可点但无响应」的元素。带真实 href 的图标按钮（如消息通知）保持默认跳转。
document.addEventListener('click', function (e) {
  var btn = e.target.closest('.admin-header__icon-btn');
  if (!btn) return;
  if (btn.hasAttribute('data-lang-toggle')) return; // 语言开关自管
  var href = btn.getAttribute('href');
  if (href && href !== '#') return;                // 真实链接放行
  e.preventDefault();
  var title = btn.getAttribute('title') || '';
  if (title.indexOf('帮助') !== -1) {
    FuloMaToast.info('帮助中心即将上线，敬请期待');
  } else if (title) {
    FuloMaToast.info('「' + title + '」功能即将上线');
  } else {
    FuloMaToast.info('该功能即将上线');
  }
});

/* ── 通知中台：页头铃铛角标同源（2026-11-06） ── */
(function () {
  function scope() {
    var p = location.pathname;
    if (p.indexOf('/admin/') > -1) return 'platform';
    if (p.indexOf('/enterprise/') > -1) return 'enterprise';
    if (p.indexOf('/supplier/') > -1) return 'supplier';
    if (p.indexOf('/consumer/') > -1) return 'consumer';
    return 'merchant';
  }
  /* 2026-11-09：只计「本端 + 发给当前身份或全体」的未读；中台已加载时直接用 FN.unread */
  function notifyMe(s) {
    if (window.FN && FN.identity) return FN.identity(s);
    try {
      if (s === 'merchant' && window.FuloMaTenant) return FuloMaTenant.merchantId();
      if (s === 'enterprise' && window.FuloMaEnt) return FuloMaEnt.enterpriseId();
      if (s === 'supplier' && window.FSR) return FSR.currentId();
      if (s === 'supplier') return sessionStorage.getItem('mockSupplierId') || localStorage.getItem('fuloma:supplier:id') || 'SUP015';
    } catch (e) { }
    return null;
  }
  function unreadCount(s) {
    if (window.FN && FN.unread) return FN.unread(s);
    try {
      var d = JSON.parse(localStorage.getItem('fuloma:notify:v1') || '{}'), me = notifyMe(s);
      return (d.messages || []).filter(function (m) {
        var all = !m.receiverId || m.receiverId === '*';
        if (m.scope !== s || m.deferred || (me && !all && String(m.receiverId) !== String(me))) return false;
        return ((all && me && m.states && m.states[me]) || m.readState) === 'unread';
      }).length;
    } catch (e) { return 0; }
  }
  function sync() {
    var b = document.querySelector('#headerBadge, #headerUnreadBadge, .admin-header__icon-btn[title="消息通知"] .badge, .admin-header__icon-btn .badge');
    if (b) {
      var n = unreadCount(scope());
      b.textContent = n > 99 ? '99+' : n;
      b.style.display = n ? '' : 'none';
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sync); else sync();
  window.addEventListener('fuloma:notify:change', sync);
  window.addEventListener('storage', function (e) { if (e.key === 'fuloma:notify:v1') sync(); });
})();
