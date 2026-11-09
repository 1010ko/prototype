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

// ── Sidebar menu config ──
// 菜单版本号：菜单结构变更时递增，供引用页 ?v= 缓存同步（对齐商户端 FULOMA_MENU_REV 口径）
var FULOMA_MENU_REV = 1;
var FULOMA_SIDEBAR_MENU = [
  { group: '工作台', items: [
    { key:'dashboard', href:'dashboard.html', label:'工作台', svg:'<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="2" y="2" width="5" height="5" rx="1" fill="currentColor"/><rect x="9" y="2" width="5" height="3" rx="1" fill="currentColor" opacity=".5"/><rect x="9" y="7" width="5" height="7" rx="1" fill="currentColor" opacity=".5"/><rect x="2" y="9" width="5" height="5" rx="1" fill="currentColor" opacity=".5"/></svg>' },
  ]},
  { group: '采购管理', items: [
    { key:'purchase-center', href:'purchase-center.html', label:'采购中心', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M3 3h18v4H3zM3 10h18v11H3zM8 15h8" stroke="currentColor" stroke-width="1.8"/></svg>' },
    { key:'purchase-order', href:'purchase-order.html', label:'采购订单', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" stroke="currentColor" stroke-width="1.8"/><rect x="9" y="3" width="6" height="4" rx="1" stroke="currentColor" stroke-width="1.8"/></svg>' },
    { key:'procurement', href:'procurement.html', label:'已采购份额', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="7" height="7" rx="1" fill="currentColor"/><rect x="14" y="3" width="7" height="7" rx="1" fill="currentColor" opacity=".5"/><rect x="3" y="14" width="7" height="7" rx="1" fill="currentColor" opacity=".5"/><path d="M14 17.5h7M17.5 14v7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>' },
  ]},
  { group: '客户管理', items: [
    { key:'customers', href:'customers.html', label:'客户管理', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="currentColor" stroke-width="1.8"/><circle cx="9" cy="7" r="4" stroke="currentColor" stroke-width="1.8"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" stroke="currentColor" stroke-width="1.8"/></svg>' },
  ]},
  { group: '发放工具', items: [
    { key:'balance-gift', href:'balance-gift.html', label:'余额发放', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="2" y="5" width="20" height="14" rx="2" stroke="currentColor" stroke-width="1.8"/><path d="M2 10h20" stroke="currentColor" stroke-width="1.8"/></svg>' },
    { key:'product-distribution', href:'product-distribution.html', label:'商品发放', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M20 7l-8-4-8 4 8 4 8-4zM4 7v10l8 4 8-4V7" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>' },
    { key:'email-distribution', href:'email-distribution.html', label:'邮箱发放', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="2" y="4" width="20" height="16" rx="2" stroke="currentColor" stroke-width="1.8"/><path d="M2 6l10 7L22 6" stroke="currentColor" stroke-width="1.8"/></svg>' },
    { key:'lottery-blindbox', href:'lottery-blindbox.html', label:'盲盒抽奖', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M3 7l9-4 9 4-9 4-9-4zM3 7v10l9 4 9-4V7" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 11v10" stroke="currentColor" stroke-width="1.8"/></svg>' },
    { key:'lottery-wheel', href:'lottery-wheel.html', label:'大转盘抽奖', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path d="M12 3v9l6 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>' },
    { key:'lottery-egg', href:'lottery-egg.html', label:'砸金蛋抽奖', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 2C8 6 6 10 6 14a6 6 0 0 0 12 0c0-4-2-8-6-12z" stroke="currentColor" stroke-width="1.8"/></svg>' },
    { key:'lottery-grid', href:'lottery-grid.html', label:'九宫格抽奖', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" stroke-width="1.8"/><rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" stroke-width="1.8"/><rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" stroke-width="1.8"/><rect x="14" y="14" width="7" height="7" rx="1" stroke="currentColor" stroke-width="1.8"/></svg>' },
  ]},
  { group: '财务管理', items: [
    { key:'wallet-recharge', href:'wallet-recharge.html', label:'充值订单', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><line x1="12" y1="1" x2="12" y2="23" stroke="currentColor" stroke-width="1.8"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" stroke="currentColor" stroke-width="1.8"/></svg>' },
  ]},
  { group: '通知管理', items: [
    { key:'notification', href:'notification.html', label:'通知列表', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" stroke="currentColor" stroke-width="1.8"/><path d="M13.7 21a2 2 0 0 1-3.4 0" stroke="currentColor" stroke-width="1.8"/></svg>' },
  ]},
  { group: '账号管理', items: [
    { key:'profile', href:'profile.html', label:'企业信息', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="7" r="4" stroke="currentColor" stroke-width="1.8"/></svg>' },
  ]},
  { group: '权限管理', items: [
    { key:'operators', href:'operators.html', label:'操作员管理', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" stroke="currentColor" stroke-width="1.8"/><circle cx="9" cy="7" r="4" stroke="currentColor" stroke-width="1.8"/><path d="M19 8v6M22 11h-6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>' },
    { key:'roles', href:'roles.html', label:'角色管理', svg:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1 3-6z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>' },
  ]},
];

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
  var html = '<div class="sidebar-logo"><div class="sidebar-logo-icon">F</div><span class="sidebar-logo-text">FuloMa 企业端</span></div><nav class="sidebar-menu">';
  FULOMA_SIDEBAR_MENU.forEach(function(g) {
    html += '<div class="menu-group-title">' + g.group + '</div>';
    g.items.forEach(function(it) {
      var cls = (it.key === activeKey) ? 'menu-item active' : 'menu-item';
      html += '<a class="' + cls + '" data-nav-key="' + it.key + '" href="' + it.href + '">' + it.svg + it.label + '</a>';
    });
  });
  html += '</nav>';
  side.innerHTML = html;
}
fulomaRenderSidebar();

// ── Sidebar menu: open tab on click ─────────────────────────
(function() {
  var currentPage = document.body.getAttribute('data-page') || '';
  // Detail/form/edit pages highlight their parent list menu:
  // priority: body[data-parent-key] → PAGE_PARENT map → data-page itself
  var activeMenuKey = document.body.getAttribute('data-parent-key')
    || FuloMaTabs.PAGE_PARENT[currentPage]
    || currentPage;

  // Activate current menu item
  document.querySelectorAll('.menu-item[data-nav-key]').forEach(function(item) {
    if (item.getAttribute('data-nav-key') === activeMenuKey) {
      item.classList.add('active');
    }
  });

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

// ── Mock Data Store (in-memory CRUD) ────────────────────────
// Dual API:
//   Static  : FuloMaStore.init('key', seed) / list / get / add / update / remove
//   Instance: var s = new FuloMaStore('key'); s.init(seed) / getAll / getById / add / update / delete
function FuloMaStore(key) {
  this._key = key;
  if (!FuloMaStore._data[key]) FuloMaStore._data[key] = [];
}
FuloMaStore._data = {};
FuloMaStore.init = function(key, seedData) {
  if (!this._data[key] || !this._data[key].length) this._data[key] = seedData || [];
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
  return item;
};
FuloMaStore.update = function(key, id, updates) {
  var data = this._data[key] || [];
  var idx = data.findIndex(function(item) { return item.id === id; });
  if (idx !== -1) {
    data[idx] = Object.assign({}, data[idx], updates);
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
// FuloMaEnt — 企业端多租户上下文层（2026-10-11 W4 企业端）
// 与商户端 FuloMaTenant、消费端 FY.tenant 同构：
//   企业端 = 某个企业账号，归属于某个商户（BR-25）；企业只看到「所属商户」的站点与商品。
//   站点切换只列「所属商户」的站点（BR-15）；企业采购价由 enterprisePriceRules 决定（BR-67，留空回退站点售价）。
// 数据来源：window.TDB（enterprises/merchants/sites/enterprisePriceRules/...）
// ═══════════════════════════════════════════════════════════════
var FuloMaEnt = {
  ENT_KEY: 'fuloma:ent-enterprise',
  SITE_KEY: 'fuloma:tenant-site',
  _ss: function (k, d) { try { var v = sessionStorage.getItem(k); return (v === null || v === undefined) ? d : v; } catch (e) { return d; } },
  _ls: function (k, d) { try { var v = localStorage.getItem(k); return (v === null || v === undefined) ? d : v; } catch (e) { return d; } },
  TDB: function () { return window.TDB || {}; },

  /* 当前企业 ID：sessionStorage 覆盖 → 本地记忆 → 首个企业 */
  enterpriseId: function () {
    /* 2026-11-09：统一委托企业注册表 FER（同一来源顺序；旧 EU0xx 编号自动换算为 e0xx） */
    if (window.FER && typeof FER.currentId === 'function') return FER.currentId();
    var s = this._ss('mockEnterpriseId', '') || this._ls(this.ENT_KEY, '');
    if (s) return s;
    var list = this.TDB().enterprises || [];
    return list.length ? list[0].id : 'e001';
  },
  enterprise: function () {
    if (window.FER && typeof FER.get === 'function') return FER.get(this.enterpriseId());
    var id = this.enterpriseId(), list = this.TDB().enterprises || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  },
  enterpriseName: function () { var e = this.enterprise(); return e ? e.name : 'FuloMax 企业'; },
  /* 国家/地区列表（发放工具统一使用，memory 已确定 9 个地区） */
  COUNTRIES: [
    { code: '',   label: '不限' },
    { code: 'SG', label: '新加坡' },
    { code: 'MY', label: '马来西亚' },
    { code: 'TH', label: '泰国' },
    { code: 'VN', label: '越南' },
    { code: 'ID', label: '印尼' },
    { code: 'PH', label: '菲律宾' },
    { code: 'JP', label: '日本' },
    { code: 'KR', label: '韩国' },
    { code: 'MO', label: '中国澳门' }
  ],
  countries: function () { return this.COUNTRIES; },
  countryLabel: function (code) {
    if (!code) return '不限';
    var list = this.COUNTRIES;
    for (var i = 0; i < list.length; i++) if (list[i].code === code) return list[i].label;
    return code;
  },
  /* 所属商户（企业归属，BR-25） */
  merchantId: function () { var e = this.enterprise(); return e ? e.merchantId : null; },
  merchant: function () {
    var mid = this.merchantId(), list = this.TDB().merchants || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === mid) return list[i];
    return null;
  },
  merchantName: function () { var m = this.merchant(); return m ? m.name : '—'; },
  /* 所属商户下全部站点 */
  sites: function () {
    var mid = this.merchantId(), list = this.TDB().sites || [];
    return list.filter(function (s) { return s.merchantId === mid; });
  },
  defaultSiteId: function () {
    var list = this.sites();
    if (!list.length) return '';
    /* 2026-11-09：优先企业钱包所在站点（如 e002 钱包在 s002，原默认取商户首个站点 s001，余额显示为 0、到账增量不可见） */
    var eid = this.enterpriseId(), ws = (this.TDB().enterpriseWallet) || [];
    for (var w = 0; w < ws.length; w++) if (ws[w].enterpriseId === eid) for (var k = 0; k < list.length; k++) if (list[k].id === ws[w].siteId && list[k].status === 'active') return list[k].id;
    for (var i = 0; i < list.length; i++) if (list[i].status === 'active') return list[i].id;
    return list[0].id;
  },
  siteId: function () {
    var cand = this._ls(this.SITE_KEY, '') || this._ss('mockSiteId', '');
    if (cand) {
      var list = this.sites();
      for (var i = 0; i < list.length; i++) if (list[i].id === cand) return cand;
      if (!window.TDB) return cand;
    }
    return this.defaultSiteId();
  },
  currentSite: function () {
    var id = this.siteId(), list = this.sites();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  },
  siteName: function () { var s = this.currentSite(); return s ? s.name : '—'; },
  currency: function () { var s = this.currentSite(); return s ? s.currency : 'USD'; },
  symbol: function () {
    var c = this.currency();
    return c === 'USD' ? '$' : c === 'EUR' ? '€' : c === 'GBP' ? '£'
      : c === 'HKD' ? 'HK$' : c === 'JPY' ? '¥' : c === 'KRW' ? '₩' : '$';
  },
  money: function (n) {
    var amt = Number(n) || 0, parts = amt.toFixed(2).split('.');
    var ip = parts[0], sign = '';
    if (ip.charAt(0) === '-') { sign = '-'; ip = ip.slice(1); }
    var out = '';
    for (var i = 0; i < ip.length; i++) { if (i > 0 && (ip.length - i) % 3 === 0) out += ','; out += ip.charAt(i); }
    return sign + this.symbol() + out + '.' + parts[1];
  },
  /* 企业状态：封禁/停用需拦截登录（BR-57） */
  isBlocked: function () { var e = this.enterprise(); return !!e && e.status && e.status !== 'active'; },
  blockReason: function () { var e = this.enterprise(); return e ? (e.blockReason || '企业账号已被停用，请联系所属商户') : '企业账号不可用'; },
  /* 企业采购价：命中 enterprisePriceRules 则用之，否则回退站点售价（BR-67） */
  priceFor: function (productId) {
    var e = this.enterpriseId(), sid = this.siteId();
    var rules = (this.TDB().enterprisePriceRules) || [];
    for (var i = 0; i < rules.length; i++) {
      if (rules[i].enterpriseId === e && rules[i].siteId === sid && rules[i].productId === productId
        && rules[i].price !== null && rules[i].price !== undefined && rules[i].price !== '') {
        return { price: rules[i].price, isCustom: true };
      }
    }
    var sps = (this.TDB().siteProducts) || [];
    for (var j = 0; j < sps.length; j++) {
      if (sps[j].productId === productId && sps[j].siteId === sid) return { price: sps[j].sitePrice, isCustom: false };
    }
    return { price: null, isCustom: false };
  },
  /* 站点级 + 企业级过滤 */
  scoped: function (rows) {
    if (!Array.isArray(rows)) return [];
    var sid = this.siteId(), eid = this.enterpriseId();
    return rows.filter(function (r) {
      return (!r.siteId || r.siteId === sid) && (!r.enterpriseId || r.enterpriseId === eid);
    });
  },
  scopeSeed: function (rows) { return this.scoped(rows); },
  /* 站点商品（本站点） */
  siteProducts: function () {
    var sid = this.siteId();
    return ((this.TDB().siteProducts) || []).filter(function (p) { return p.siteId === sid; });
  },
  /* 企业站点钱包（BR-68） */
  wallet: function () {
    var eid = this.enterpriseId(), sid = this.siteId();
    var list = (this.TDB().enterpriseWallet) || [];
    for (var i = 0; i < list.length; i++) if (list[i].enterpriseId === eid && list[i].siteId === sid) return list[i];
    return null;
  },
  balance: function () { var w = this.wallet(); return w ? w.balance : 0; },
  /* 发放活动（本站点 + 本企业） */
  benefitGrants: function () {
    var eid = this.enterpriseId(), sid = this.siteId();
    return ((this.TDB().benefitGrants) || []).filter(function (g) {
      return g.siteId === sid && (!g.enterpriseId || g.enterpriseId === eid);
    });
  },
  /* 企业采购单 */
  purchaseOrders: function () {
    var eid = this.enterpriseId();
    return ((this.TDB().enterprisePurchaseOrders) || []).filter(function (o) { return o.enterpriseId === eid; });
  },
  /* 切换站点 */
  setSite: function (id) {
    try { localStorage.setItem(this.SITE_KEY, id || ''); } catch (e) { /* ignore */ }
    this.sync();
    if (window.showToast) showToast('已切换至站点：' + this.siteName(), 'success');
    document.dispatchEvent(new CustomEvent('fuloma:sitechange', { detail: { siteId: id } }));
  },
  /* 回写 sessionStorage，使 TDBH 一致 */
  sync: function () {
    try {
      sessionStorage.setItem('mockEnterpriseId', this.enterpriseId());
      if (this.merchantId()) sessionStorage.setItem('mockMerchantId', this.merchantId());
      var sid = this.siteId();
      if (sid) sessionStorage.setItem('mockSiteId', sid); else sessionStorage.removeItem('mockSiteId');
    } catch (e) { /* ignore */ }
  },
  /* 页头挂载：用户下拉企业名替换为 TDB 企业名 */
  mountHeader: function () {
    var entNameEl = document.querySelector('.admin-header__right .dropdown [data-dropdown-trigger] span');
    if (entNameEl) entNameEl.textContent = this.enterpriseName();
  },
  /* 封禁拦截：整页覆盖遮罩 */
  guardBlocked: function () {
    if (!this.isBlocked()) return false;
    var ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,.55);z-index:9999;display:flex;align-items:center;justify-content:center;';
    ov.innerHTML = '<div style="background:#fff;border-radius:12px;padding:32px 40px;max-width:420px;text-align:center;box-shadow:0 12px 40px rgba(0,0,0,.2);">'
      + '<div style="font-size:36px;">🔒</div>'
      + '<h3 style="margin:12px 0 8px;font-size:18px;color:#1f2937;">企业账号不可用</h3>'
      + '<p style="margin:0 0 20px;font-size:14px;color:#6b7280;line-height:1.6;">' + this.blockReason() + '</p>'
      + '<a href="login.html" style="display:inline-block;padding:8px 20px;border-radius:8px;background:#0068e0;color:#fff;text-decoration:none;font-size:14px;">返回登录</a></div>';
    document.body.appendChild(ov);
    return true;
  }
};

(function initFuloMaEnt() {
  function boot() {
    FuloMaEnt.sync();
    FuloMaEnt.mountHeader();
    FuloMaEnt.guardBlocked();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  document.addEventListener('fuloma:tabs:rendered', function () { FuloMaEnt.mountHeader(); });
})();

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
