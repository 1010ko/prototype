/**
 * FuloMa 企业主数据注册表 FER（平台端 / 商户端 / 企业端 / 通知中台共用，2026-11-09 企业编号统一）
 * ------------------------------------------------------------------
 * 为什么有这一层：
 *   平台端企业用户页用 EU001~EU014、平台企业充值页混用 EU1002/EU1004/EU1006，TDB 用 e001~e003；
 *   商户端企业采购 / 企业充值页把 e001/e002 写成 Tencent Interactive Entertainment / ByteDance（TDB 为 NovaTech Solutions / Pacific Digital Group），
 *   同一企业在平台端、商户端、企业端、通知收件人中对不上。
 *   现统一为：e001~e003 = data/tenant-db.js 的 TDB.enterprises（权威源）；e004~e019 = 本文件 EXTENDED（平台端 / 商户端出现但 TDB 缺失的企业）。
 *
 * 依赖：data/tenant-db.js 先加载（window.TDB）；未加载时只有 EXTENDED 可解析。
 *
 * 口径：
 *   · 企业 ID     ：e0xx；旧编号 EU0xx / EU10xx / e101~e104 只在读取历史数据时经 LEGACY_ID_MAP 兼容（本文件加载即迁移 localStorage 一次，幂等）
 *   · 名称解析    ：FER.idByName(name) —— 主名 / 别名（历史写法）/ 旧 ID / 新 ID，忽略大小写、空白与标点；解析不到返回 ''
 *   · 当前企业    ：FER.currentId() = sessionStorage.mockEnterpriseId → localStorage['fuloma:ent-enterprise'] → 首个企业（与 FuloMaEnt.enterpriseId() 原来源一致；
 *                   FuloMaEnt.enterpriseId() 已委托此处，记忆值为旧 EU 编号时自动换算）
 *   · 归属商户    ：merchantId（m0xx，与 data/merchant-registry.js FMR 一致）。扩展企业原只有站点标签（FuloMax深圳站 等），按演示口径分配到商城商户
 *                   m006 Chengdu AggrePay（深圳/成都）/ m010 Xiamen Dolphin Digital（广州/北京/香港）/ m012 Chongqing SpeedEx（上海/武汉/新加坡/日本），
 *                   不并入 m002（Global Arcade）以免改变商户端主演示数据
 */
(function (root) {
  'use strict';

  /* 旧编号 → 新编号（唯一一处）。EU001~EU003 与 TDB e001~e003 为同一企业（平台端旧演示名作为别名保留） */
  var LEGACY_ID_MAP = {
    EU001: 'e001', EU002: 'e002', EU003: 'e003', EU004: 'e004', EU005: 'e005', EU006: 'e006', EU007: 'e007',
    EU008: 'e008', EU009: 'e009', EU010: 'e010', EU011: 'e011', EU012: 'e012', EU013: 'e013', EU014: 'e014',
    EU1002: 'e015', EU1004: 'e016', EU1006: 'e017',
    /* 商户端 enterprise-product-auth.html 页内补充企业 e101~e104（与扩展企业重复或与商户同名） */
    e101: 'e016', e102: 'e018', e103: 'e017', e104: 'e019'
  };

  /* e004~e017：平台端演示扩展企业（TDB 同构字段） */
  var EXTENDED = [
    { id: 'e004', name: 'Guangzhou NewEdge Media',              type: 'E-Commerce',   merchantId: 'm010', contactName: 'Mr. Zhang',        contactEmail: 'zhang@xinrui.com',      status: 'inactive', createdAt: '2025-09-05' },
    { id: 'e005', name: 'Hangzhou CloudNet',                    type: 'Technology',   merchantId: 'm012', contactName: 'Director Li',      contactEmail: 'li@yunduan.com',        status: 'active',   createdAt: '2025-10-12' },
    { id: 'e006', name: 'Chengdu Rongcheng Trading',            type: 'Trading',      merchantId: 'm006', contactName: 'Manager Zhao',     contactEmail: 'zhao@rongcheng.com',    status: 'active',   createdAt: '2026-01-08' },
    { id: 'e007', name: 'Wuhan Jiuzhou Tech',                   type: 'Fintech',      merchantId: 'm012', contactName: 'Supervisor Sun',   contactEmail: 'sun@jiuzhou.com',       status: 'active',   createdAt: '2026-03-22' },
    { id: 'e008', name: 'Global Digital Entertainment Group Ltd', type: 'E-Commerce', merchantId: 'm010', contactName: 'Manager Lin',      contactEmail: 'finance-reconciliation@global-digital-entertainment-group.com', status: 'active', createdAt: '2026-05-06' },
    { id: 'e009', name: 'XiAn StarLink Networks',               type: 'Technology',   merchantId: 'm006', contactName: 'Supervisor Zheng', contactEmail: 'zheng@xinglian.cn',     status: 'active',   createdAt: '2026-06-11' },
    { id: 'e010', name: 'Nanjing CloudShadow Culture',          type: 'E-Commerce',   merchantId: 'm012', contactName: 'Manager Wu',       contactEmail: 'wu@yunying.com',        status: 'inactive', createdAt: '2026-07-02' },
    { id: 'e011', name: 'Qingdao SeaBreeze Interactive',        type: 'General Trade', merchantId: 'm006', contactName: 'Mr. Ma',          contactEmail: 'ma@haifeng.com',        status: 'active',   createdAt: '2026-07-25' },
    { id: 'e012', name: 'Chongqing Aurora Digital Entertainment', type: 'Fintech',    merchantId: 'm006', contactName: 'Manager He',       contactEmail: 'he@jiguang.com',        status: 'active',   createdAt: '2026-08-19' },
    { id: 'e013', name: 'Tianjin Binhai SmartLink InfoTech Ltd', type: 'Technology',  merchantId: 'm010', contactName: 'Supervisor Xu',    contactEmail: 'xu@binhai-info.cn',     status: 'inactive', createdAt: '2026-08-30' },
    { id: 'e014', name: 'Suzhou Haoyuan E-Commerce Ltd',        type: 'E-Commerce',   merchantId: 'm012', contactName: 'Manager Cao',      contactEmail: 'cao@haoyuan-ecommerce.com', status: 'active', createdAt: '2026-09-15' },
    /* 原平台企业充值页 EU10xx（编号沿用旧商户 M10xx 体系，易与商户混淆）；充值站点为 Global Arcade 东南亚站，归属 m002。
       e016/e017 即商户端采购授权页的「广州视界传媒」「杭州畅购电商」（e101/e103） */
    { id: 'e015', name: 'Shenzhen SpeedCharge Network Tech',    type: 'Technology',   merchantId: 'm002', contactName: 'Ops Desk',         contactEmail: 'ops@suchong.cn',        status: 'active',   createdAt: '2026-04-11' },
    { id: 'e016', name: 'Guangzhou Shijie Media Group',         type: 'Entertainment', merchantId: 'm002', contactName: 'Biz Desk',        contactEmail: 'biz@shijie.media',      status: 'active',   createdAt: '2026-05-20' },
    { id: 'e017', name: 'Hangzhou Changgou E-Commerce',         type: 'E-Commerce',   merchantId: 'm002', contactName: 'Support Desk',     contactEmail: 'support@changgou.com',  status: 'active',   createdAt: '2026-06-02' },
    /* 商户端采购授权页 e102「成都聚合支付」与商户 m006 Chengdu AggrePay 同名，更名；e104「上海游猴科技」 */
    { id: 'e018', name: 'Chengdu Juhe Employee Benefits',       type: 'Fintech',      merchantId: 'm002', contactName: '赵敏',              contactEmail: 'zhaomin@juhe-benefits.com', status: 'active', createdAt: '2026-06-20' },
    { id: 'e019', name: 'Shanghai Youhou Tech',                 type: 'Technology',   merchantId: 'm002', contactName: '王经纬',            contactEmail: 'wangjw@youhou-tech.com', status: 'active', createdAt: '2026-07-01' }
  ];

  /* 别名：历史写法 / 旧演示名 → ID（主名、旧 ID 自动参与解析） */
  var ALIASES = {
    e001: ['Tencent Interactive Entertainment', 'Beijing Huaxia Benefits Tech', 'Beijing Huaxia Welfare Tech', 'NovaTech'],   // 商户端旧写法 / 平台端 EU001 旧演示名
    e002: ['ByteDance', 'Shanghai Juli Group', 'Shanghai Julli Group', 'Pacific Digital'],                                  // 商户端旧写法 / 平台端 EU002 旧演示名（含拼写错误 Julli）
    e003: ['Shenzhen Pengcheng Electronics', 'Atlas Media'],
    e004: ['Guangzhou Xinrui Media'],
    e005: ['Hangzhou Yunduan Network'],
    e008: ['SEA Digital Hub Pte Ltd'],   // EU008 原名，与供应商 SUP010 重名已更名（仅用于解析历史数据）
    e009: ['XiAn StarLink Networks Ltd'],
    e016: ['广州视界传媒'],
    e017: ['杭州畅购电商'],
    e018: ['成都聚合支付'],
    e019: ['上海游猴科技']
  };

  var ENT_KEY = 'fuloma:ent-enterprise';

  function store() { try { return root.localStorage || null; } catch (e) { return null; } }
  function ssGet(k) { try { return root.sessionStorage ? root.sessionStorage.getItem(k) : null; } catch (e) { return null; } }
  function ssSet(k, v) { try { if (root.sessionStorage) root.sessionStorage.setItem(k, v); } catch (e) {} }
  function lsGet(k) { var s = store(); try { return s ? s.getItem(k) : null; } catch (e) { return null; } }
  function lsSet(k, v) { var s = store(); try { if (s) s.setItem(k, v); } catch (e) {} }
  function tdb() { return (root.TDB && root.TDB.enterprises) || []; }
  function copy(o) { var c = {}; for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) c[k] = o[k]; return c; }
  function key(s) { return String(s == null ? '' : s).toLowerCase().replace(/[\s　·.,，、。'"()（）\[\]【】\-_\/]+/g, ''); }

  /* 返回主数据对象引用（页面内的启停 / 重置密码等内存修改对同页其他读取可见；不持久化） */
  function list() { return tdb().concat(EXTENDED); }
  function isId(v) { return /^e\d{3,}$/.test(String(v || '')); }
  function normalizeId(id) { return (id && LEGACY_ID_MAP[id]) || id; }
  var _idx = null, _n = -1;
  function index() {
    var all = list();
    if (_idx && _n === all.length) return _idx;
    var m = {};
    Object.keys(ALIASES).forEach(function (id) { ALIASES[id].forEach(function (a) { m[key(a)] = id; }); });
    Object.keys(LEGACY_ID_MAP).forEach(function (o) { m[key(o)] = LEGACY_ID_MAP[o]; });
    all.forEach(function (e) { m[key(e.id)] = e.id; m[key(e.name)] = e.id; });
    _idx = m; _n = all.length; return m;
  }
  function get(id) {
    if (!id) return null;
    var nid = normalizeId(id), all = list(), i;
    for (i = 0; i < all.length; i++) if (all[i].id === nid) return all[i];
    var x = index()[key(id)];
    if (x) for (i = 0; i < all.length; i++) if (all[i].id === x) return all[i];
    return null;
  }
  /* 名称 / 别名 / 旧 ID / 新 ID → e0xx；解析不到返回 '' */
  function idByName(name) {
    if (name == null || name === '' || name === '—') return '';
    var e = get(String(name).trim());
    return e ? e.id : '';
  }
  function name(id) { var e = get(id); return e ? e.name : (id || ''); }
  function has(id) { return !!get(id); }
  function byMerchant(mid) { return list().filter(function (e) { return e.merchantId === mid; }); }

  /* 企业端当前身份：与 FuloMaEnt.enterpriseId() 原来源一致（演示覆盖 → 本地记忆 → 首个企业）；旧 EU 编号换算为 e0xx */
  function currentId() {
    var v = ssGet('mockEnterpriseId') || lsGet(ENT_KEY) || '';
    if (v) { var n = idByName(v); return n || v; }
    var l = tdb(); return l.length ? l[0].id : 'e001';
  }
  function current() { var e = get(currentId()); return e ? { id: e.id, name: e.name, merchantId: e.merchantId } : { id: currentId(), name: currentId(), merchantId: '' }; }

  /* 单条记录规范化：idField 旧编号 → 新编号，缺失时由名称解析；名称字段以注册表为准。幂等，解析不到保持原样 */
  function normalizeRecord(r, nameField, idField) {
    if (!r || typeof r !== 'object') return false;
    nameField = nameField || 'enterprise'; idField = idField || 'enterpriseId';
    var changed = false, id = r[idField];
    if (id && normalizeId(id) !== id) { r[idField] = id = normalizeId(id); changed = true; }
    else if (id && !isId(id)) { var n = idByName(id); if (n) { r[idField] = id = n; changed = true; } }
    if (!id && r[nameField]) { id = idByName(r[nameField]); if (id) { r[idField] = id; changed = true; } }
    if (id && nameField in r) { var e = get(id); if (e && r[nameField] !== e.name) { r[nameField] = e.name; changed = true; } }
    return changed;
  }
  function normalizeRows(rows, nameField, idField) { (rows || []).forEach(function (r) { normalizeRecord(r, nameField, idField); }); return rows; }

  /* ── 加载即迁移（幂等；无改动不写回）── */
  function readJSON(k) { try { var v = lsGet(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function migrateArray(k, nameField, idField) {
    var a = readJSON(k); if (!Array.isArray(a)) return 0;
    var n = 0; a.forEach(function (r) { if (normalizeRecord(r, nameField, idField)) n++; });
    if (n) lsSet(k, JSON.stringify(a));
    return n;
  }
  function migrateAll() {
    var n = 0;
    /* 1) 企业充值单（平台端 / 企业端共用） */
    n += migrateArray('FuloMaStore:eu-recharges', 'enterprise', 'enterpriseId');
    /* 2) 企业采购单覆盖层 { list, patch } */
    var po = readJSON('fuloma:ent-purchase-orders');
    if (po && Array.isArray(po.list)) {
      var c = 0; po.list.forEach(function (o) { if (normalizeRecord(o, 'enterprise', 'enterpriseId')) c++; });
      if (c) { lsSet('fuloma:ent-purchase-orders', JSON.stringify(po)); n += c; }
    }
    /* 3) 企业钱包增量 { 'EU001@s001': 100 } → { 'e001@s001': 100 }（同键合并求和） */
    var d = readJSON('fuloma:ent-wallet-delta');
    if (d && typeof d === 'object' && !Array.isArray(d)) {
      var out = {}, moved = false;
      Object.keys(d).forEach(function (k2) {
        var p = k2.split('@'), nid = normalizeId(p[0]); if (!isId(nid)) nid = idByName(nid) || nid;
        if (nid !== p[0]) moved = true;
        var nk = nid + (p.length > 1 ? '@' + p.slice(1).join('@') : '');
        out[nk] = Math.round(((out[nk] || 0) + Number(d[k2] || 0)) * 100) / 100;
      });
      if (moved) { lsSet('fuloma:ent-wallet-delta', JSON.stringify(out)); n++; }
    }
    /* 4) 通知消息：企业端 receiverId 与按身份已读状态 states 的键 */
    var nt = readJSON('fuloma:notify:v1');
    if (nt && Array.isArray(nt.messages)) {
      var cm = 0;
      nt.messages.forEach(function (m) {
        if (!m || m.scope !== 'enterprise') return;
        if (m.receiverId && m.receiverId !== '*' && (normalizeId(m.receiverId) !== m.receiverId || !isId(m.receiverId))) { var r2 = idByName(m.receiverId); if (r2 && r2 !== m.receiverId) { m.receiverId = r2; cm++; } }
        if (m.states && typeof m.states === 'object') Object.keys(m.states).forEach(function (sk) {
          if ((isId(sk) && normalizeId(sk) === sk) || sk === '*') return; var s2 = idByName(sk); if (s2 && !m.states[s2]) { m.states[s2] = m.states[sk]; delete m.states[sk]; cm++; }
        });
      });
      if (cm) { lsSet('fuloma:notify:v1', JSON.stringify(nt)); n += cm; }
    }
    /* 5) 企业端身份记忆 */
    var mem = lsGet(ENT_KEY), mn = mem && idByName(mem); if (mn && mn !== mem) { lsSet(ENT_KEY, mn); n++; }
    var ses = ssGet('mockEnterpriseId'), sn = ses && idByName(ses); if (sn && sn !== ses) { ssSet('mockEnterpriseId', sn); n++; }
    return n;
  }

  var FER = {
    LEGACY_ID_MAP: LEGACY_ID_MAP, EXTENDED: EXTENDED, ALIASES: ALIASES, ENT_KEY: ENT_KEY,
    key: key, isId: isId, normalizeId: normalizeId, list: list, get: get, has: has, name: name, idByName: idByName, byMerchant: byMerchant,
    currentId: currentId, current: current, normalizeRecord: normalizeRecord, normalizeRows: normalizeRows, migrateAll: migrateAll
  };
  root.FER = FER;
  migrateAll();
  if (typeof module !== 'undefined' && module.exports) module.exports = FER;
})(typeof window !== 'undefined' ? window : globalThis);
