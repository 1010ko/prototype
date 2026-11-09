/**
 * FuloMa 商户主数据注册表 FMR（平台端 / 商户端共用，2026-11-09 商户编号统一）
 * ------------------------------------------------------------------
 * 为什么有这一层：
 *   各页面曾各自维护 M1001~M1011 旧编号与商户名，跨页（平台端审核 ↔ 商户端提交）对不上。
 *   现统一为 TDB 的 m0xx 体系：m001~m003 = data/tenant-db.js 的 TDB.merchants（权威源），
 *   m004~m013 = 平台端演示扩展商户（原在 admin/merchant-management.html 内联，迁至此处供各页复用）。
 *
 * 依赖：data/tenant-db.js 先加载（window.TDB）。商户端「当前商户」取 FuloMaTenant / TDBH（按登录账号映射）。
 *
 * 口径：
 *   · 商户 ID      ：m0xx；旧编号 M10xx 只在读取历史 localStorage 时经 LEGACY_ID_MAP 兼容映射（本文件加载即迁移一次）
 *   · 启用/禁用    ：localStorage['fuloma:merchant:status'] 覆盖值优先（平台端商户列表写入，商户端登录页读取）
 *   · 结算周期     ：settlementCycle ∈ prepaid（API 预付，实时扣余额，不出结算单）| monthly（月结）| quarterly（季结）
 *                    T+30 是「冻结池观察期」、T+5 工作日是「结算单待打款后的线下打款时效」，都不是出账周期，不得混用
 */
(function (root) {
  'use strict';

  /* 旧编号 → 新编号（唯一一处；与 PRD《01-商户列表》§ID 迁移一致：M1001→m001、M1004→m002，其余 M1002/M1003/M1005~M1012 依次为 m004~m013）
     注：旧充值页曾把 M1009/M1011 标成 Nanjing StarSpark / XiAn Dinli Cloud，与平台商户主数据（Xiamen Dolphin Digital / Chongqing SpeedEx）冲突，以主数据为准 */
  var LEGACY_ID_MAP = {
    M1001: 'm001', // 上海游娱科技 / Shanghai Youyu Tech → RapidGame Recharge（商户端原写死的当前商户）
    M1002: 'm004', // 深圳速充网络 → Shenzhen QuickTopUp
    M1003: 'm005', // 北京话费通 → Beijing TopUpNow
    M1004: 'm002', // 广州视界传媒 / Guangzhou Vision Media → Global Arcade（并入 TDB 商城商户）
    M1005: 'm006', // 成都聚合支付 / Chengdu AggrePay
    M1006: 'm007', // 杭州畅购电商 → Hangzhou ShopEZ
    M1007: 'm008', // Wuhan E-Link Tech（旧充值页名 Wuhan Aurora Digital）
    M1008: 'm009', // Nanjing StarSpark
    M1009: 'm010', // Xiamen Dolphin Digital
    M1010: 'm011', // XiAn CloudSail
    M1011: 'm012', // Chongqing SpeedEx
    M1012: 'm013'  // Hainan FinTech Global Pte Ltd（原名 SEA Digital Hub Pte Ltd 与供应商 SUP010 同名，已更名）
  };

  /* 结算周期字典（平台端/商户端统一展示口径） */
  var CYCLES = {
    prepaid:   { label: '预付扣款', type: '',   desc: 'API 预付：下单实时扣减预付余额，不出结算单' },
    monthly:   { label: '月结',     type: '月结', desc: '自然月出账：每月 1-5 日生成上月结算单' },
    quarterly: { label: '季结',     type: '季结', desc: '自然季度出账：季后首月 1-10 日生成上季结算单' }
  };
  /* 历史值兼容（原平台端 T+7/T+15/T+30 下拉、中文类型） */
  var LEGACY_CYCLE = { 'T+7': 'monthly', 'T+15': 'monthly', 'T+30': 'monthly', weekly: 'monthly', biweekly: 'monthly', '月结': 'monthly', '季结': 'quarterly' };

  /* m004~m013：平台端演示扩展商户（TDB 同构字段） */
  var EXTENDED = [
    { id: 'm004', name: 'Shenzhen QuickTopUp',     mode: 'api',  status: 'active',   contactName: 'Leo Li',       contactEmail: 'liqiang@sutong.com',   settlementCycle: 'prepaid', createdAt: '2026-04-02T14:20:00Z', remark: '' },
    { id: 'm005', name: 'Beijing TopUpNow',        mode: 'api',  status: 'active',   contactName: 'Fiona Wang',   contactEmail: 'wangfang@hft.com',     settlementCycle: 'prepaid', createdAt: '2026-04-18T09:15:00Z', remark: '高并发实时交易，已开通回调' },
    { id: 'm006', name: 'Chengdu AggrePay',        mode: 'mall', status: 'active',   contactName: 'Lily Sun',     contactEmail: 'sunli@juhe.com',       settlementCycle: 'monthly', createdAt: '2026-05-20T16:45:00Z', remark: '主营东南亚话费充值' },
    { id: 'm007', name: 'Hangzhou ShopEZ',         mode: 'api',  status: 'active',   contactName: 'Jay Zhou',     contactEmail: 'zhoujie@changgou.com', settlementCycle: 'prepaid', createdAt: '2026-06-01T08:30:00Z', remark: '' },
    { id: 'm008', name: 'Wuhan E-Link Tech',       mode: 'mall', status: 'disabled', contactName: 'Tina Wu',      contactEmail: 'wuting@yilian.com',    settlementCycle: 'monthly', createdAt: '2026-06-12T13:20:00Z', remark: '结算账户待复核，临时禁用' },
    { id: 'm009', name: 'Nanjing StarSpark',       mode: 'api',  status: 'active',   contactName: 'Howard Zheng', contactEmail: 'zhenghao@xinghui.com', settlementCycle: 'prepaid', createdAt: '2026-06-25T10:00:00Z', remark: '' },
    { id: 'm010', name: 'Xiamen Dolphin Digital',  mode: 'mall', status: 'active',   contactName: 'Nina Lin',     contactEmail: 'linna@haitun.com',     settlementCycle: 'monthly', createdAt: '2026-07-08T15:30:00Z', remark: '' },
    { id: 'm011', name: 'XiAn CloudSail',          mode: 'api',  status: 'disabled', contactName: 'Leo Huang',    contactEmail: 'huanglei@yunfan.com',  settlementCycle: 'prepaid', createdAt: '2026-07-15T09:50:00Z', remark: '商户主动申请暂停合作' },
    { id: 'm012', name: 'Chongqing SpeedEx',       mode: 'mall', status: 'active',   contactName: 'Chao Ma',      contactEmail: 'machao@jisuda.com',    settlementCycle: 'monthly', createdAt: '2026-07-22T14:10:00Z', remark: '' },
    /* m013 原名 SEA Digital Hub Pte Ltd 与供应商 SUP010 同名，易把商户与供应商混淆，更名（联系邮箱域 hainanft.com） */
    { id: 'm013', name: 'Hainan FinTech Global Pte Ltd', mode: 'api',  status: 'active',   contactName: 'Manager He',   contactEmail: 'he@hainanft.com',      settlementCycle: 'prepaid', createdAt: '2026-08-01T08:00:00Z', remark: '海外主体，对账单需英文版' }
  ];

  var STATUS_KEY = 'fuloma:merchant:status';

  function ls() { try { return root.localStorage || null; } catch (e) { return null; } }
  function tdbMerchants() { return (root.TDB && root.TDB.merchants) || []; }
  function overrides() {
    var s = ls(); if (!s) return {};
    try { var o = JSON.parse(s.getItem(STATUS_KEY) || '{}'); return (o && typeof o === 'object') ? o : {}; } catch (e) { return {}; }
  }

  function normalizeId(id) { return (id && LEGACY_ID_MAP[id]) || id; }
  function normalizeCycle(c, mode) {
    if (mode === 'api') return 'prepaid';
    var v = CYCLES[c] ? c : LEGACY_CYCLE[c];
    if (mode === 'mall' && (!v || v === 'prepaid')) return 'monthly';
    return v || '';
  }

  /* 全量商户（TDB 在前 + 扩展），状态已叠加平台端启用/禁用覆盖；返回副本，调用方可自由加字段 */
  function list() {
    var o = overrides();
    return tdbMerchants().concat(EXTENDED).map(function (m) {
      var c = {}; for (var k in m) if (Object.prototype.hasOwnProperty.call(m, k)) c[k] = m[k];
      c.status = (o[m.id] === 'active' || o[m.id] === 'disabled') ? o[m.id] : (m.status === 'active' ? 'active' : 'disabled');
      c.settlementCycle = normalizeCycle(m.settlementCycle, m.mode);
      return c;
    });
  }
  function get(id) {
    var nid = normalizeId(id), all = list();
    for (var i = 0; i < all.length; i++) if (all[i].id === nid) return all[i];
    return null;
  }
  function name(id) { var m = get(id); return m ? m.name : (id || ''); }
  function status(id) { var m = get(id); return m ? m.status : 'disabled'; }
  function byMode(mode) { return list().filter(function (m) { return m.mode === mode; }); }
  function cycleLabel(c, mode) { var v = normalizeCycle(c, mode); return v ? CYCLES[v].label : '—'; }
  function cycleType(id) { var m = get(id); return m && CYCLES[m.settlementCycle] ? CYCLES[m.settlementCycle].type : ''; }

  /* 商户端当前商户：唯一来源 = FuloMaTenant.merchantId()（登录账号 → sessionStorage/localStorage → 经营模式默认）；
     非商户端页面退回 TDBH.merchantId() */
  function currentId() {
    try { if (root.FuloMaTenant && typeof root.FuloMaTenant.merchantId === 'function') return root.FuloMaTenant.merchantId(); } catch (e) {}
    try { if (root.TDBH && typeof root.TDBH.merchantId === 'function') return root.TDBH.merchantId(); } catch (e) {}
    return 'm001';
  }
  function current() {
    var m = get(currentId());
    return m ? { id: m.id, name: m.name, mode: m.mode } : { id: currentId(), name: currentId(), mode: '' };
  }

  /* 单条记录兼容：旧编号 → 新编号，并以注册表商户名为准 */
  function normalizeRecord(r) {
    if (!r || typeof r !== 'object' || !r.merchantId) return false;
    var nid = normalizeId(r.merchantId);
    if (nid === r.merchantId) return false;
    r.merchantId = nid;
    if ('merchant' in r) r.merchant = name(nid);
    return true;
  }
  /* 迁移 localStorage['FuloMaStore:<key>'] 中的旧编号（幂等；无旧数据时不写入） */
  function migrateStore(key) {
    var s = ls(); if (!s) return 0;
    try {
      var raw = s.getItem('FuloMaStore:' + key); if (!raw) return 0;
      var arr = JSON.parse(raw); if (!Array.isArray(arr)) return 0;
      var n = 0; arr.forEach(function (r) { if (normalizeRecord(r)) n++; });
      if (n) s.setItem('FuloMaStore:' + key, JSON.stringify(arr));
      return n;
    } catch (e) { return 0; }
  }

  /* ── 商户预付余额：按商户拆分持久化 key（FuloMaStore:balance:<商户ID>）──
     旧全局 key「FuloMaStore:balance」只由旧 M1001（= m001）的种子与充值单累计而来（种子余额/消费明细均属 m001），
     故整体归属 m001；m001 已有新 key 时以新 key 为准，仅删除旧 key（不重复叠加） */
  var LEGACY_BALANCE_OWNER = 'm001';
  function balanceKey(mid) { return 'balance:' + normalizeId(mid || LEGACY_BALANCE_OWNER); }
  function migrateLegacyBalance() {
    var s = ls(); if (!s) return false;
    try {
      var raw = s.getItem('FuloMaStore:balance'); if (raw === null) return false;
      var target = 'FuloMaStore:' + balanceKey(LEGACY_BALANCE_OWNER);
      if (s.getItem(target) === null) s.setItem(target, raw);
      s.removeItem('FuloMaStore:balance');
      return true;
    } catch (e) { return false; }
  }
  /* 首次初始化余额种子：m001 用演示种子；其他商户按其「已到账且已入账」的充值单推算（未入账的由 syncCredits 再入账） */
  function seedBalance(mid, recharges, ownerSeed) {
    if (normalizeId(mid) === LEGACY_BALANCE_OWNER && ownerSeed) return ownerSeed;
    var total = 0;
    (recharges || []).forEach(function (r) {
      if (r && normalizeId(r.merchantId) === normalizeId(mid) && r.status === 'success' && r._credited) total += Number(r.amount) || 0;
    });
    return { available: total, frozen: 0, totalIn: total, totalOut: 0 };
  }

  var FMR = {
    LEGACY_ID_MAP: LEGACY_ID_MAP, CYCLES: CYCLES, EXTENDED: EXTENDED, STATUS_KEY: STATUS_KEY,
    normalizeId: normalizeId, normalizeCycle: normalizeCycle, normalizeRecord: normalizeRecord, migrateStore: migrateStore,
    list: list, get: get, name: name, status: status, byMode: byMode,
    cycleLabel: cycleLabel, cycleType: cycleType,
    currentId: currentId, current: current,
    LEGACY_BALANCE_OWNER: LEGACY_BALANCE_OWNER, balanceKey: balanceKey, migrateLegacyBalance: migrateLegacyBalance, seedBalance: seedBalance
  };
  root.FMR = FMR;

  /* 加载即迁移：平台端/商户端共用的持久化集合（读取前完成，页面无需各自处理） */
  migrateStore('recharges');
  migrateLegacyBalance();

  if (typeof module !== 'undefined' && module.exports) module.exports = FMR;
})(typeof window !== 'undefined' ? window : globalThis);
