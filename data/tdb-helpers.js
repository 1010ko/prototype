/**
 * FuloMa 多租户数据底座 — 只读助手函数
 *
 * 挂载到 window.TDBH，提供纯函数工具集，不修改 TDB 数据。
 * 依赖 tenant-db.js 先加载（提供 window.TDB）。
 *
 * 使用方式：
 *   var mode = TDBH.mode();                        // 当前角色
 *   var mid  = TDBH.merchantId();                  // 当前商户 ID
 *   var sid  = TDBH.siteId();                      // 当前站点 ID
 *   var curr = TDBH.currentMerchant();             // 当前商户对象
 *   var prods = TDBH.byMerchant(mid)(TDB.products); // 过滤
 *   TDBH.money(1234.56, 'USD');                    // '$1,234.56'
 */
window.TDBH = {

  /* ---- 模拟模式（从 URL 路径推断） ---- */
  mode: function () {
    var path = window.location.pathname;
    /* 路径前缀 → 角色映射 */
    if (/\/admin/.test(path))    return 'admin';
    if (/\/merchant/.test(path)) return 'merchant';
    if (/\/enterprise/.test(path)) return 'enterprise';
    if (/\/consumer/.test(path))  return 'consumer';
    /* 默认：管理后台 */
    return 'admin';
  },

  /* ---- 当前商户 ID ---- */
  merchantId: function () {
    /* 0. 商户端：统一委托 FuloMaTenant（登录账号映射 + 经营模式校验），与 FMR.current() 同源 */
    try {
      if (this.mode() === 'merchant' && window.FuloMaTenant && typeof window.FuloMaTenant.merchantId === 'function') return window.FuloMaTenant.merchantId();
    } catch (e) { /* ignore */ }
    /* 1. sessionStorage 手动指定 */
    var stored;
    try { stored = sessionStorage.getItem('mockMerchantId'); } catch (e) { /* ignore */ }
    if (stored) return stored;

    /* 2. 取第一个 active 商户 */
    var merchants = (window.TDB && window.TDB.merchants) || [];
    for (var i = 0; i < merchants.length; i++) {
      if (merchants[i].status === 'active') return merchants[i].id;
    }
    /* 兜底 */
    return merchants.length > 0 ? merchants[0].id : null;
  },

  /* ---- 当前站点 ID ---- */
  siteId: function () {
    try { return sessionStorage.getItem('mockSiteId') || null; } catch (e) { return null; }
  },

  /* ---- 当前商户对象 ---- */
  currentMerchant: function () {
    var mid = this.merchantId();
    if (!mid) return null;
    var merchants = (window.TDB && window.TDB.merchants) || [];
    for (var i = 0; i < merchants.length; i++) {
      if (merchants[i].id === mid) return merchants[i];
    }
    return null;
  },

  /* ---- 当前商户的所有站点 ---- */
  currentSites: function () {
    var mid = this.merchantId();
    if (!mid) return [];
    return this.byMerchant(mid)((window.TDB && window.TDB.sites) || []);
  },

  /* ---- 条件过滤（高阶函数） ---- */

  /** 按商户 ID 过滤 */
  byMerchant: function (id) {
    return function (arr) {
      if (!arr) return [];
      return arr.filter(function (item) {
        return item.merchantId === id;
      });
    };
  },

  /** 按站点 ID 过滤 */
  bySite: function (id) {
    return function (arr) {
      if (!arr) return [];
      return arr.filter(function (item) {
        return item.siteId === id;
      });
    };
  },

  /** 按状态过滤 */
  byStatus: function (status) {
    return function (arr) {
      if (!arr) return [];
      return arr.filter(function (item) {
        return item.status === status;
      });
    };
  },

  /* ---- 货币格式化 ---- */
  money: function (amount, currency) {
    if (typeof amount !== 'number') amount = parseFloat(amount) || 0;
    var symbol = currency === 'USD' ? '$'
      : currency === 'USD' ? '$'
        : currency === 'EUR' ? '€'
          : currency === 'GBP' ? '£'
            : currency + ' ';
    /* 千分位格式化 */
    var parts = amount.toFixed(2).split('.');
    var intPart = parts[0];
    var decPart = parts[1];
    var withCommas = '';
    var len = intPart.length;
    for (var i = 0; i < len; i++) {
      if (i > 0 && (len - i) % 3 === 0) withCommas += ',';
      withCommas += intPart.charAt(i);
    }
    return symbol + withCommas + '.' + decPart;
  },

  /* ---- 格式化工具集 fx ---- */
  fx: {

    /** 日期格式化：ISO → 'YYYY-MM-DD' */
    date: function (iso) {
      if (!iso) return '';
      var d = new Date(iso);
      if (isNaN(d.getTime())) {
        /* 尝试直接截取 */
        if (typeof iso === 'string' && iso.length >= 10) return iso.substring(0, 10);
        return String(iso);
      }
      var y = d.getFullYear();
      var m = ('0' + (d.getMonth() + 1)).slice(-2);
      var day = ('0' + d.getDate()).slice(-2);
      return y + '-' + m + '-' + day;
    },

    /** 日期时间格式化：ISO → 'YYYY-MM-DD HH:mm' */
    datetime: function (iso) {
      if (!iso) return '';
      var d = new Date(iso);
      if (isNaN(d.getTime())) return String(iso);
      var y = d.getFullYear();
      var m = ('0' + (d.getMonth() + 1)).slice(-2);
      var day = ('0' + d.getDate()).slice(-2);
      var h = ('0' + d.getHours()).slice(-2);
      var min = ('0' + d.getMinutes()).slice(-2);
      return y + '-' + m + '-' + day + ' ' + h + ':' + min;
    },

    /** 状态码 → 显示文本 */
    status: function (code, map) {
      if (!map) return code;
      return map[code] || code;
    },

    /** 小数 → 百分比 */
    percent: function (n) {
      if (typeof n !== 'number') return '';
      return (n * 100).toFixed(0) + '%';
    }
  },

  /* ================================================================
   * 实体只读查询助手（纯函数，不修改 TDB）
   * 多租户改造 · 本轮新增实体统一取数入口
   * ================================================================ */

  /* ---- 汇率折算（BR-64 / BR-46）：返回 from→to 的倍数 ---- */
  exchangeRate: function (from, to) {
    var list = (window.TDB && window.TDB.exchangeRates) || [];
    if (!list.length) return null;
    var rates = list[0].rates || {};
    if (!rates[from] || !rates[to]) return null;
    return rates[to] / rates[from];
  },

  /* ---- 按商户模式过滤 merchants（BR-01/BR-03/BR-04） ---- */
  byMode: function (mode) {
    var ms = (window.TDB && window.TDB.merchants) || [];
    return ms.filter(function (m) { return m.mode === mode; });
  },

  /* ---- 站点商品副本（按 siteId）BR-20/BR-22 ---- */
  siteProductsOf: function (siteId) {
    return ((window.TDB && window.TDB.siteProducts) || []).filter(function (p) { return p.siteId === siteId; });
  },

  /* ---- 供应商主数据（按 id；无则 null）W0/D-6 ---- */
  supplier: function (id) {
    /* 2026-11-09：已加载供应商注册表时以 FSR 为准（含扩展供应商、档案覆盖层与启停状态） */
    if (window.FSR && typeof window.FSR.get === 'function') return window.FSR.get(id);
    var list = (window.TDB && window.TDB.suppliers) || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  },

  /* ---- 供应商商品（W0/D-6 供应商店铺页取数）----
   * 优先 siteProducts 站点副本：supplierId 过滤 + 可选 siteId 过滤（siteId 缺省不过滤站点）；
   * 站点副本无命中时回退平台 products[]（API 模式/无站点数据场景）。
   * 始终返回数组。 */
  productsBySupplier: function (id, siteId) {
    var sp = ((window.TDB && window.TDB.siteProducts) || []).filter(function (p) {
      return p.supplierId === id && (siteId ? p.siteId === siteId : true);
    });
    if (sp.length) return sp;
    return ((window.TDB && window.TDB.products) || []).filter(function (p) {
      return p.supplierId === id;
    });
  },

  /* ---- 消费者账号（按 merchantId）BR-10/BR-13 ---- */
  accountsOf: function (merchantId) {
    return ((window.TDB && window.TDB.accounts) || []).filter(function (a) { return a.merchantId === merchantId; });
  },

  /* ---- 站点会员关系（按 siteId）BR-71 ---- */
  siteMembersOf: function (siteId) {
    return ((window.TDB && window.TDB.siteMembers) || []).filter(function (m) { return m.siteId === siteId; });
  },

  /* ---- 站点优惠券（按 siteId）BR-54 ---- */
  couponsOf: function (siteId) {
    return ((window.TDB && window.TDB.coupons) || []).filter(function (c) { return c.siteId === siteId; });
  },

  /* ---- 站点钱包余额（按 accountId + siteId）BR-68/BR-63 ---- */
  balancesOf: function (accountId, siteId) {
    return ((window.TDB && window.TDB.balances) || []).filter(function (b) {
      return b.accountId === accountId && (siteId ? b.siteId === siteId : true);
    });
  },

  /* ---- 权益核销单（按 siteId）BR-29/BR-38 ---- */
  entitlementsOf: function (siteId) {
    return ((window.TDB && window.TDB.entitlements) || []).filter(function (e) { return e.siteId === siteId; });
  },

  /* ---- 代理订单（按 siteId）BR-53/BR-26 ---- */
  agentOrdersOf: function (siteId) {
    return ((window.TDB && window.TDB.agentOrders) || []).filter(function (o) { return o.siteId === siteId; });
  },

  /* ---- 代理佣金（按 siteId）BR-69 ---- */
  agentCommissionsOf: function (siteId) {
    return ((window.TDB && window.TDB.agentCommissions) || []).filter(function (c) { return c.siteId === siteId; });
  },

  /* ---- 代理申请（按 siteId）BR-53 ---- */
  agentApplicationsOf: function (siteId) {
    return ((window.TDB && window.TDB.agentApplications) || []).filter(function (a) { return a.siteId === siteId; });
  },

  /* ---- 企业发放活动（按 siteId / enterpriseId）BR-35/BR-36 ---- */
  benefitGrantsOf: function (siteId, enterpriseId) {
    return ((window.TDB && window.TDB.benefitGrants) || []).filter(function (g) {
      return (siteId ? g.siteId === siteId : true) && (enterpriseId ? g.enterpriseId === enterpriseId : true);
    });
  },

  /* ---- 企业采购价规则（按 enterpriseId + siteId）BR-67 ---- */
  enterprisePriceRulesOf: function (enterpriseId, siteId) {
    return ((window.TDB && window.TDB.enterprisePriceRules) || []).filter(function (r) {
      return r.enterpriseId === enterpriseId && (siteId ? r.siteId === siteId : true);
    });
  },

  /* ---- 企业采购单（按 enterpriseId）BR-28/BR-72 ---- */
  enterprisePurchaseOrdersOf: function (enterpriseId) {
    return ((window.TDB && window.TDB.enterprisePurchaseOrders) || []).filter(function (o) { return o.enterpriseId === enterpriseId; });
  },

  /* ---- 企业站点钱包（按 enterpriseId + siteId）BR-68 ---- */
  enterpriseWalletOf: function (enterpriseId, siteId) {
    return ((window.TDB && window.TDB.enterpriseWallet) || []).filter(function (w) {
      return w.enterpriseId === enterpriseId && (siteId ? w.siteId === siteId : true);
    });
  },

  /* ---- 会员等级（商户级统一 + siteScope 归属站点）BR-12/BR-63 ----
   * 等级为商户级配置：siteScope 含 'ALL' 表示该等级全站点通用，
   * 否则仅对 siteScope 内站点生效。传 siteId 时按归属过滤；不传返回商户全部等级。 */
  memberLevelsOf: function (siteId, merchantId) {
    var mid = merchantId || this.merchantId();
    return ((window.TDB && window.TDB.memberLevels) || []).filter(function (l) {
      if (l.merchantId !== mid) return false;
      if (!siteId) return true;
      var scope = l.siteScope || ['ALL'];
      return scope.indexOf('ALL') >= 0 || scope.indexOf(siteId) >= 0;
    }).sort(function (a, b) { return (a.level || 0) - (b.level || 0); });
  },

  /* ---- 会员档案（按 siteId，不传=商户全部）---- */
  membersOf: function (siteId, merchantId) {
    var mid = merchantId || this.merchantId();
    return ((window.TDB && window.TDB.members) || []).filter(function (m) {
      return m.merchantId === mid && (!siteId || m.siteId === siteId);
    });
  },

  /* ---- 代理（不限级层级树，按 siteId，不传=商户全部）---- */
  agentsOf: function (siteId, merchantId) {
    var mid = merchantId || this.merchantId();
    return ((window.TDB && window.TDB.agents) || []).filter(function (a) {
      return a.merchantId === mid && (!siteId || a.siteId === siteId);
    });
  },

  /* ---- 代理层级链（根 → 本人），用于详情展示 A→B→C ---- */
  agentChainOf: function (agentId) {
    var all = ((window.TDB && window.TDB.agents) || []);
    var chain = [], cur = null, guard = 0;
    for (var i = 0; i < all.length; i++) { if (all[i].id === agentId) { cur = all[i]; break; } }
    while (cur && guard < 20) {
      chain.unshift(cur);
      if (!cur.parentId) break;
      var next = null;
      for (var j = 0; j < all.length; j++) { if (all[j].id === cur.parentId) { next = all[j]; break; } }
      cur = next; guard++;
    }
    return chain;
  },

  /* ---- 站点级佣金配置（不传 siteId = 商户全部）---- */
  agentCommissionConfigsOf: function (siteId, merchantId) {
    var mid = merchantId || this.merchantId();
    return ((window.TDB && window.TDB.agentCommissionConfigs) || []).filter(function (c) {
      return c.merchantId === mid && (!siteId || c.siteId === siteId);
    });
  },

  /* ---- 用户标签（按 accountId + siteId） ---- */
  userTagsOf: function (accountId, siteId) {
    return ((window.TDB && window.TDB.userTags) || []).filter(function (t) {
      return t.accountId === accountId && (siteId ? t.siteId === siteId : true);
    });
  },

  /* ---- 收藏（按 accountId + siteId） ---- */
  favoritesOf: function (accountId, siteId) {
    return ((window.TDB && window.TDB.favorites) || []).filter(function (f) {
      return f.accountId === accountId && (siteId ? f.siteId === siteId : true);
    });
  },

  /* ---- 足迹（按 accountId + siteId） ---- */
  footprintOf: function (accountId, siteId) {
    return ((window.TDB && window.TDB.footprint) || []).filter(function (f) {
      return f.accountId === accountId && (siteId ? f.siteId === siteId : true);
    });
  },

  /* ---- 游客（按 siteId） ---- */
  guestOf: function (siteId) {
    return ((window.TDB && window.TDB.guest) || []).filter(function (g) { return g.siteId === siteId; });
  },

  /* ---- 权限检查（演示用，始终返回 true） ---- */
  can: function (action) {
    /* 演示环境不做真实权限校验，始终通过 */
    return true;
  },

  /* ---- 断言（控制台 warn） ---- */
  assert: function (condition, msg) {
    if (!condition) {
      console.warn('[TDBH]', msg || 'Assertion failed');
    }
  },

  /* ---- 数据完整性断言（键唯一性 + 外键存在性；干净时静默） ----
   * 为什么要有它：企业钱包曾出现 (enterpriseId, siteId) 重复键，
   * 导致取数只命中首条、后一条永久不可达且难以察觉。 */
  verifyIntegrity: function (opts) {
    var T = window.TDB || {};
    var issues = [];

    function uniq(name, keyFn) {
      var seen = {};
      (T[name] || []).forEach(function (r) {
        var k = keyFn(r);
        if (k === undefined || k === null || k === '') return;
        if (seen[k]) issues.push(name + ' 重复键：' + k);
        seen[k] = true;
      });
    }
    uniq('merchants', function (r) { return r.id; });
    uniq('sites', function (r) { return r.id; });
    uniq('accounts', function (r) { return r.id; });
    uniq('products', function (r) { return r.id; });
    uniq('suppliers', function (r) { return r.id; });
    uniq('orders', function (r) { return r.id; });
    uniq('entitlements', function (r) { return r.id; });
    uniq('balances', function (r) { return r.accountId + '@' + r.siteId; });
    uniq('enterpriseWallet', function (r) { return r.enterpriseId + '@' + r.siteId; });
    uniq('siteMembers', function (r) { return r.accountId + '@' + r.siteId; });

    var dicts = {};
    ['sites', 'merchants', 'accounts', 'enterprises', 'suppliers'].forEach(function (n) {
      dicts[n] = {};
      (T[n] || []).forEach(function (r) { dicts[n][r.id] = true; });
    });
    function fk(name, field, dict) {
      (T[name] || []).forEach(function (r) {
        var v = r[field];
        if (v === undefined || v === null || v === '') return;
        if (!dict[v]) issues.push(name + '.' + field + ' 外键不存在：' + v);
      });
    }
    fk('sites', 'merchantId', dicts.merchants);
    fk('orders', 'merchantId', dicts.merchants);
    fk('orders', 'siteId', dicts.sites);
    fk('products', 'supplierId', dicts.suppliers);
    fk('siteProducts', 'siteId', dicts.sites);
    fk('siteProducts', 'supplierId', dicts.suppliers);
    fk('balances', 'siteId', dicts.sites);
    fk('balances', 'accountId', dicts.accounts);
    fk('entitlements', 'siteId', dicts.sites);
    fk('enterpriseWallet', 'siteId', dicts.sites);
    fk('enterprisePriceRules', 'siteId', dicts.sites);
    fk('enterprises', 'merchantId', dicts.merchants);

    if (issues.length) {
      console.warn('[TDBH] 数据完整性检查发现 ' + issues.length + ' 个问题：');
      issues.forEach(function (m) { console.warn('  · ' + m); });
    } else if (opts && opts.verbose) {
      console.log('[TDBH] 数据完整性检查通过');
    }
    return { ok: issues.length === 0, issues: issues };
  }

};

/* 加载即自检：数据底座干净时完全静默，出现问题才在控制台告警 */
(function () {
  try {
    if (window.TDBH && window.TDBH.verifyIntegrity) window.TDBH.verifyIntegrity();
  } catch (e) { /* ignore */ }
})();