/**
 * FuloMa 供应商主数据注册表 FSR（平台端 / 供应商端 / 消费端 / 通知中台共用，2026-11-09 供应商编号统一）
 * ------------------------------------------------------------------
 * 为什么有这一层：
 *   平台端多个页面（履约监控、结算、分配、熔断、商品审核、供货映射、供货目录…）各自维护「供应商名称 → SUP ID」映射，
 *   同一供应商存在多种写法（如「G2A 全球数字商品」/「G2A Global Digital Marketplace」/「G2A 全球数字商品平台」），
 *   结算页还把 NetEase / Tencent Games 等主数据中没有的供应商硬凑到 SUP015 / SUP012 上，通知定向因此错投。
 *   现统一为：SUP001~SUP014 = data/tenant-db.js 的 TDB.suppliers（权威源）；SUP015~ = 本文件 EXTENDED（页面中出现但主数据缺失的供应商）。
 *
 * 依赖：data/tenant-db.js 先加载（window.TDB）；未加载时只有 EXTENDED 可解析（通知中台等纯脚本场景仍可用 currentId）。
 *
 * 口径：
 *   · 供应商 ID    ：SUPxxx；页面只存/传 ID，展示名一律 FSR.name(id)
 *   · 名称解析     ：FSR.idByName(name) —— 主名 / 编码 / 别名表（ALIASES）均可，忽略大小写、空白与常见标点；解析不到返回 ''
 *                    （调用方据此「取不到 ID 不定向发送」，避免广播给全部供应商）
 *   · 档案覆盖     ：localStorage['fuloma_supplier_overrides'][id]（平台端独立编辑表单 / 供应商端基本信息页写入）叠加在主数据之上
 *   · 启停状态     ：status ∈ normal | disabled | terminated，覆盖层优先；熔断状态仍由 admin/supplier-circuit-breaker.html 自管（不合并存储）
 *   · 结算币种     ：currency（= 供应商档案 settlementCurrency 缺省值）；海外直连大渠道 USD，其余 HKD，本地结算的扩展供应商按合同币种
 *   · 当前供应商   ：FSR.currentId() = sessionStorage.mockSupplierId → localStorage['fuloma:supplier:id'] → DEFAULT_ID(SUP015)；
 *                    FN.identity('supplier') 与 SupplierRequests.supplierId() 均委托此处
 */
(function (root) {
  'use strict';

  var DEFAULT_ID = 'SUP015';
  var OVERRIDE_KEY = 'fuloma_supplier_overrides';

  /* 结算币种（TDB 供应商缺省 HKD；海外直连渠道按合同 USD）——与 admin/suppliers.html 原 SETTLE_CUR_DEFAULTS 一致 */
  var CURRENCY = { SUP003: 'USD', SUP004: 'USD', SUP006: 'USD', SUP007: 'USD', SUP008: 'USD', SUP013: 'USD' };

  /* 平台端档案邮箱（TDB 无此字段，原内联在 suppliers.html / supplier-detail.html） */
  var EMAIL = {
    SUP001: 'ahmad.razak@molaccess.com', SUP002: 'jennifer.lee@razeronline.sg', SUP003: 'michal.nowak@g2a.com',
    SUP004: 'j.kowalski@kinguin.net', SUP005: 'thomas.berg@playvault.io', SUP006: 'p.wisniewski@codeswholesale.com',
    SUP007: 'emily.clark@giftaway.com', SUP008: 'daniel.tan@razer.com', SUP009: 'marco.rossi@example.com',
    SUP010: 'kenji.nakamura@seadigitalhub.sg', SUP011: '', SUP012: 'ahmed.alfarsi@gdd-fze.ae',
    SUP013: 'kenji.sato@animate-digital.jp', SUP014: 'william.huang@apexvg.com'
  };

  /* SUP015~：页面中出现但 TDB 主数据缺失的供应商（TDB 同构字段 + currency/email） */
  var EXTENDED = [
    /* 供应商端登录主体（原只在 admin/suppliers.html / supplier/profile-settings.html 内联） */
    { id: 'SUP015', name: '星辰科技有限公司', code: 'XINGCHEN_TECH', contact: '李星辰', phone: '13800138000', email: 'lichengchen@xingchen-tech.com', source: 'real', entityType: 'Enterprise', supplyMode: 'PIN Pool', status: 'normal', health: 87, rating: 4.5, displayStrategy: 'real', currency: 'HKD', createdAt: '2026-03-02 09:12', description: '供应商端演示登录主体，自建卡密池供货，覆盖视频会员、游戏点券与订阅类卡密。' },
    /* admin/settlements.html 结算单供应商（原按演示口径硬对到 SUP015/SUP012/SUP013/SUP010/SUP007/SUP009，收款户名与被对到的供应商主体不符） */
    { id: 'SUP016', name: 'NetEase Game Top-up Center', code: 'NETEASE_GAME', contact: 'Zhou Wei', phone: '+86-571-8985-3378', email: 'settle@netease-topup.com', source: 'real', entityType: 'Enterprise', supplyMode: 'Direct API', status: 'normal', health: 90, rating: 4.6, displayStrategy: 'real', currency: 'CNY', createdAt: '2025-12-08 10:20', description: '网易游戏官方充值中心，点券/月卡直充，人民币结算。' },
    { id: 'SUP017', name: 'Tencent Games', code: 'TENCENT_GAMES', contact: 'Liu Yang', phone: '+86-755-8601-3388', email: 'partner@tencent-games.com', source: 'real', entityType: 'Enterprise', supplyMode: 'Direct API', status: 'normal', health: 93, rating: 4.7, displayStrategy: 'real', currency: 'CNY', createdAt: '2025-11-26 14:05', description: '腾讯游戏官方直充渠道，王者荣耀/和平精英点券直充，人民币结算。' },
    { id: 'SUP018', name: 'miHoYo', code: 'MIHOYO', contact: 'Chen Si', phone: '+86-21-6422-1100', email: 'b2b@mihoyo-partner.com', source: 'real', entityType: 'Enterprise', supplyMode: 'Direct API', status: 'normal', health: 89, rating: 4.6, displayStrategy: 'real', currency: 'CNY', createdAt: '2026-01-12 09:30', description: '米哈游官方渠道，原神/星穹铁道创世结晶与月卡直充，人民币结算。' },
    { id: 'SUP019', name: 'MoMo (Vietnam)', code: 'MOMO_VN', contact: 'Nguyen Van An', phone: '+84-28-3930-0099', email: 'partner@momo.vn', source: 'real', entityType: 'Enterprise', supplyMode: 'Direct API', status: 'normal', health: 84, rating: 4.3, displayStrategy: 'real', currency: 'VND', createdAt: '2026-02-20 11:00', description: '越南电子钱包 MoMo 数字商品渠道，本地游戏点卡与话费，越南盾结算。' },
    { id: 'SUP020', name: 'GCash Partner', code: 'GCASH_PH', contact: 'Maria Santos', phone: '+63-2-8888-4274', email: 'partners@gcash.com', source: 'real', entityType: 'Enterprise', supplyMode: 'Direct API', status: 'normal', health: 81, rating: 4.2, displayStrategy: 'real', currency: 'PHP', createdAt: '2026-03-15 16:40', description: '菲律宾 GCash 数字商品合作渠道，游戏点卡与充值，比索结算。' },
    { id: 'SUP021', name: 'Small Supplier Ltd', code: 'SMALL_SUPPLIER', contact: 'Wong Ka Ho', phone: '+852-2388-1122', email: 'ops@small-supplier.hk', source: 'real', entityType: 'Enterprise', supplyMode: 'PIN Pool', status: 'normal', health: 74, rating: 4.0, displayStrategy: 'real', currency: 'HKD', createdAt: '2026-04-08 10:15', description: '香港小型卡密供应商（收款户名 小型供应商有限公司），港币结算。' },
    /* 履约监控 / 分配 / 熔断页的长名称供应商（单点供应商，演示超长名省略） */
    { id: 'SUP022', name: '海南自贸港跨境数字娱乐科技发展有限公司', code: 'HAINAN_XDE', contact: '王海', phone: '+86-898-6532-1188', email: 'ops@hn-xde.cn', source: 'real', entityType: 'Enterprise', supplyMode: 'Direct API', status: 'normal', health: 100, rating: 4.1, displayStrategy: 'real', currency: 'HKD', createdAt: '2026-05-06 13:20', description: '海南自贸港跨境数字娱乐供应商，专属充值礼包单点供货。' },
    /* 分配规则 / 分配日志 / 工作台 / 订单管理中的分配候选供应商 */
    { id: 'SUP023', name: 'KasaTech', code: 'KASATECH', contact: 'Kasa Lam', phone: '+852-3188-2201', email: 'ops@kasatech.hk', source: 'real', entityType: 'Enterprise', supplyMode: 'PIN Pool', status: 'normal', health: 92, rating: 4.4, displayStrategy: 'real', currency: 'HKD', createdAt: '2025-09-18 09:00', description: '香港区域就近分配首选供应商，礼品卡卡密池。' },
    { id: 'SUP024', name: 'Hengseng Digital', code: 'HENGSENG_DIGITAL', contact: 'Henry Ho', phone: '+852-3188-3302', email: 'ops@hengseng-digital.com', source: 'real', entityType: 'Enterprise', supplyMode: 'PIN Pool', status: 'normal', health: 88, rating: 4.3, displayStrategy: 'real', currency: 'HKD', createdAt: '2025-10-02 10:30', description: '价格优先分配候选供应商，iTunes/Steam 卡密。' },
    { id: 'SUP025', name: 'ChinaDataCom', code: 'CHINADATACOM', contact: 'Zhang Lei', phone: '+852-3188-4403', email: 'ops@chinadatacom.hk', source: 'real', entityType: 'Enterprise', supplyMode: 'Direct API', status: 'normal', health: 70, rating: 3.9, displayStrategy: 'real', currency: 'HKD', createdAt: '2025-10-20 15:10', description: '区域就近分配候选供应商，Google Play / 话费直连。' },
    { id: 'SUP026', name: 'JD Digits', code: 'JD_DIGITS', contact: 'Li Ming', phone: '+86-10-8911-6600', email: 'ops@jddigits.com', source: 'real', entityType: 'Enterprise', supplyMode: 'Direct API', status: 'normal', health: 96, rating: 4.5, displayStrategy: 'real', currency: 'HKD', createdAt: '2025-11-03 11:45', description: '京东数科数字权益渠道（熔断页曾写作「京东云数字权益」）。' },
    { id: 'SUP027', name: '阿里云通信', code: 'ALIYUN_COMM', contact: '陈立', phone: '+86-571-8502-2088', email: 'ops@aliyun-comm.com', source: 'real', entityType: 'Enterprise', supplyMode: 'Direct API', status: 'normal', health: 90, rating: 4.2, displayStrategy: 'real', currency: 'CNY', createdAt: '2026-01-28 09:40', description: '话费/流量直充供应商。' },
    { id: 'SUP028', name: '华为云数字商品', code: 'HWCLOUD_DIGITAL', contact: '赵晨', phone: '+86-755-2878-0808', email: 'ops@hwcloud-digital.com', source: 'real', entityType: 'Enterprise', supplyMode: 'PIN Pool', status: 'disabled', health: 64, rating: 3.8, displayStrategy: 'real', currency: 'CNY', createdAt: '2024-06-11 14:00', description: '视频会员卡密供应商，心跳自 2024-12 起中断，已停用待复核。' },
    /* admin/product-form.html 供货渠道候选（原挂错到 SUP011 Carlos Mendez） */
    { id: 'SUP029', name: 'OffGamblers Pte Ltd', code: 'OFFGAMBLERS_SG', contact: 'Ryan Lim', phone: '+65-6100-2288', email: 'b2b@offgamblers.com', source: 'real', entityType: 'Enterprise', supplyMode: 'PIN Pool', status: 'normal', health: 80, rating: 4.1, displayStrategy: 'real', currency: 'USD', createdAt: '2026-06-18 10:00', description: '新加坡游戏点卡批发渠道，MLBB 钻石卡密批量供货。' }
  ];

  /* 别名表：历史写法 / 中文名 / 带状态后缀写法 → ID（主名、编码无需列出，自动参与解析） */
  var ALIASES = {
    SUP001: ['MOL Accessportal', 'MOL Accessportal 直供', 'China Mobile Group', '中国移动通信集团', '中国移动通信集团有限公司', 'China Mobile Official Store'], // 编码 CMCC_OFFICIAL：原「中国移动」档案改名
    SUP002: ['Razer Online', 'Razer Online 备用渠道', 'Tencent Video Tech', '腾讯视频科技有限公司'],                                           // 编码 TENCENT_VIDEO：原「腾讯视频」档案改名
    SUP003: ['G2A', 'G2A 全球数字商品', 'G2A 全球数字商品平台', 'G2A Global', 'G2A 直供通道', 'G2A (Unavailable)'],
    SUP004: ['Kinguin', 'Kinguin 游戏分发', 'Kinguin 全球游戏分发', 'Kinguin Global'],
    SUP006: ['CodesWholesale', 'CodesWholesale 数字分销', 'CodesWholesale Digital Distribution', 'CodesWholesale (API Timeout)'],
    SUP007: ['Giftaway'],
    SUP008: ['Razer Gold'],
    SUP010: ['SEA Digital Hub'],
    SUP015: ['星辰科技', 'Xingchen Tech'],
    SUP016: ['NetEase', '网易', '网易游戏充值中心', '网易数字商品'],
    SUP017: ['腾讯游戏'],
    SUP018: ['米哈游'],
    SUP019: ['MoMo'],
    SUP020: ['GCash'],
    SUP021: ['Small Supplier', '小型供应商有限公司'],
    SUP026: ['京东云数字权益', 'JD Digital'],
    SUP029: ['OffGamblers', 'OffGamblers 批发渠道']
  };

  /* 中文展示口径（平台端档案页沿用中文枚举） */
  var ZH = {
    source: { real: '自建' },
    entityType: { Enterprise: '企业', Individual: '个人' },
    supplyMode: { 'PIN Pool': '卡密池', 'No PIN Pool': '无卡密池', 'Direct API': '直连API' }
  };

  function ls() { try { return root.localStorage || null; } catch (e) { return null; } }
  function ssGet(k) { try { return root.sessionStorage ? root.sessionStorage.getItem(k) : null; } catch (e) { return null; } }
  function lsGet(k) { var s = ls(); try { return s ? s.getItem(k) : null; } catch (e) { return null; } }
  function tdbSuppliers() { return (root.TDB && root.TDB.suppliers) || []; }
  function overrides() {
    try { var o = JSON.parse(lsGet(OVERRIDE_KEY) || '{}'); return (o && typeof o === 'object') ? o : {}; } catch (e) { return {}; }
  }
  function copy(o) { var c = {}; for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) c[k] = o[k]; return c; }
  /* 名称规整：小写、去空白与常见中英文标点（「G2A 全球数字商品」≡「g2a全球数字商品」） */
  function key(s) { return String(s == null ? '' : s).toLowerCase().replace(/[\s　·.,，、。'"()（）\[\]【】\-_\/]+/g, ''); }

  function base() {
    return tdbSuppliers().map(function (s) {
      var c = copy(s);
      if (!c.currency) c.currency = CURRENCY[s.id] || 'HKD';
      if (c.email === undefined) c.email = EMAIL[s.id] || '';
      return c;
    }).concat(EXTENDED.map(copy));
  }
  /* 全量供应商（TDB 在前 + 扩展），叠加档案覆盖层；返回副本 */
  function list() {
    var o = overrides();
    return base().map(function (s) {
      var ov = o[s.id];
      if (ov && typeof ov === 'object') for (var k in ov) if (Object.prototype.hasOwnProperty.call(ov, k) && ov[k] !== undefined && ov[k] !== '') s[k] = ov[k];
      if (ov && ov.settlementCurrency) s.currency = ov.settlementCurrency;
      if (s.status !== 'normal' && s.status !== 'disabled' && s.status !== 'terminated') s.status = 'normal';
      return s;
    });
  }
  function isId(v) { return /^SUP\d{3,}$/.test(String(v || '')); }
  function get(id) {
    if (!id) return null;
    var all = list(), i;
    for (i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    var nid = isId(id) ? '' : idByName(id);
    if (nid) for (i = 0; i < all.length; i++) if (all[i].id === nid) return all[i];
    return null;
  }
  var _idx = null, _idxSig = '';
  function index() {
    var all = list(), sig = all.length + '|' + all.map(function (s) { return s.name; }).join('|');
    if (_idx && _idxSig === sig) return _idx;
    var m = {};
    all.forEach(function (s) { m[key(s.id)] = s.id; if (s.code) m[key(s.code)] = s.id; });
    Object.keys(ALIASES).forEach(function (id) { ALIASES[id].forEach(function (a) { m[key(a)] = id; }); });
    base().forEach(function (s) { m[key(s.name)] = s.id; });      // 主数据原名（档案改名后旧名仍可解析）
    all.forEach(function (s) { m[key(s.name)] = s.id; });         // 当前名（覆盖层改名）优先
    _idx = m; _idxSig = sig; return m;
  }
  /* 名称 / 编码 / 别名 / ID → ID；解析不到返回 ''（调用方不得据此广播） */
  function idByName(name) {
    if (name == null || name === '' || name === '—') return '';
    var s = String(name).trim();
    if (isId(s)) { return base().some(function (x) { return x.id === s; }) ? s : ''; }
    var m = index(), k = key(s);
    if (m[k]) return m[k];
    /* 「名称 (状态说明)」写法：去掉末尾括注再试一次 */
    var stripped = s.replace(/\s*[（(][^()（）]*[)）]\s*$/, '');
    return stripped !== s ? (m[key(stripped)] || '') : '';
  }
  function name(id) {
    var s = get(id);
    return s ? s.name : (id || '');
  }
  function status(id) { var s = get(id); return s ? s.status : ''; }
  function currency(id) { var s = get(id); return s ? s.currency : ''; }
  function has(id) { return !!get(id); }
  /* 平台端档案中文枚举行（suppliers.html / supplier-detail.html 用） */
  function zhRow(s) {
    var c = copy(s);
    c.source = ZH.source[s.source] || s.source;
    c.entityType = ZH.entityType[s.entityType] || s.entityType;
    c.supplyMode = ZH.supplyMode[s.supplyMode] || s.supplyMode;
    if (!c.settlementCurrency) c.settlementCurrency = s.currency || 'HKD';
    return c;
  }
  function listZh() { return list().map(zhRow); }

  /* 供应商端当前身份：演示覆盖 → 本地记忆 → DEFAULT_ID；记忆值若是名称则按别名解析为 ID */
  function currentId() {
    var v = ssGet('mockSupplierId') || lsGet('fuloma:supplier:id') || DEFAULT_ID;
    if (!isId(v)) v = idByName(v) || DEFAULT_ID;
    return v;
  }
  function current() {
    var id = currentId(), s = get(id);
    return s ? { id: s.id, name: s.name, currency: s.currency, status: s.status } : { id: id, name: id, currency: '', status: '' };
  }

  /* 供应商端列表按身份取数：assign 为种子补 supplierId（byKey[记录 id/no] 指定，其余归 DEFAULT_ID），mine 过滤出当前身份的记录 */
  function assign(rows, byKey, field) {
    field = field || 'supplierId'; byKey = byKey || {};
    (rows || []).forEach(function (r) { if (r && !r[field]) r[field] = byKey[r.id] || byKey[r.no] || DEFAULT_ID; });
    return rows;
  }
  function mine(rows, field, sid) {
    field = field || 'supplierId'; sid = sid || currentId();
    return (rows || []).filter(function (r) { return r && (r[field] || DEFAULT_ID) === sid; });
  }

  /* 单条记录规范化：按 idField 取 ID（缺失时由 nameField 名称解析补齐），再以注册表名称覆盖 nameField。
     幂等；名称解析不到时保持原样（不丢数据）。返回是否有改动 */
  function normalizeRecord(r, nameField, idField) {
    if (!r || typeof r !== 'object') return false;
    nameField = nameField || 'supplierName'; idField = idField || 'supplierId';
    var changed = false, id = r[idField];
    if (id && !isId(id)) { var fix = idByName(id); if (fix) { r[idField] = id = fix; changed = true; } }
    if (!id && r[nameField]) { id = idByName(r[nameField]); if (id) { r[idField] = id; changed = true; } }
    if (id && nameField in r) {
      var s = get(id);
      if (s && r[nameField] !== s.name) {
        /* 保留「(状态说明)」后缀，如 G2A (Unavailable) → G2A Global Digital Marketplace (Unavailable) */
        var suf = String(r[nameField] || '').match(/\s*[（(](Unavailable|API Timeout|[^()（）]*异常[^()（）]*)[)）]\s*$/);
        var nn = s.name + (suf ? ' ' + suf[0].trim() : '');
        if (r[nameField] !== nn) { r[nameField] = nn; changed = true; }
      }
    }
    return changed;
  }
  function normalizeRows(rows, nameField, idField) {
    (rows || []).forEach(function (r) { normalizeRecord(r, nameField, idField); });
    return rows;
  }
  /* 迁移 localStorage 数组中的旧写法（幂等；无改动不写回） */
  function migrateKey(k, nameField, idField) {
    var s = ls(); if (!s) return 0;
    try {
      var raw = s.getItem(k); if (!raw) return 0;
      var arr = JSON.parse(raw); if (!Array.isArray(arr)) return 0;
      var n = 0; arr.forEach(function (r) { if (normalizeRecord(r, nameField, idField)) n++; });
      if (n) s.setItem(k, JSON.stringify(arr));
      return n;
    } catch (e) { return 0; }
  }
  /* 已知持久化集合：供应商申请（延期 / 供货审核 / 争议）、熔断恢复申请 */
  var STORES = [
    ['fuloma:sr:extend:v1', 'supplierName', 'supplierId'],
    ['fuloma:sr:supply-audit:v1', 'supplier', 'supplierId'],
    ['fuloma:sr:disputes:v1', 'supplierName', 'supplierId'],
    ['fuloma:breaker:recoverRequests', 'supplierName', 'supplierId']
  ];
  function migrateAll() { var n = 0; STORES.forEach(function (x) { n += migrateKey(x[0], x[1], x[2]); }); return n; }

  var FSR = {
    DEFAULT_ID: DEFAULT_ID, OVERRIDE_KEY: OVERRIDE_KEY, EXTENDED: EXTENDED, ALIASES: ALIASES, CURRENCY: CURRENCY, STORES: STORES,
    key: key, isId: isId, list: list, listZh: listZh, zhRow: zhRow, get: get, has: has,
    name: name, idByName: idByName, status: status, currency: currency,
    currentId: currentId, current: current, assign: assign, mine: mine,
    normalizeRecord: normalizeRecord, normalizeRows: normalizeRows, migrateKey: migrateKey, migrateAll: migrateAll
  };
  root.FSR = FSR;

  /* 加载即迁移（读取前完成，页面无需各自处理） */
  migrateAll();

  if (typeof module !== 'undefined' && module.exports) module.exports = FSR;
})(typeof window !== 'undefined' ? window : globalThis);
