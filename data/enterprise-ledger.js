/**
 * FuloMa 企业资金/采购共享存储 EntLedger（企业端 ↔ 平台端 ↔ 商户端，2026-11-09 数据打通）
 * ------------------------------------------------------------------
 * 为什么有这一层：各端 FuloMaStore 默认只在内存，企业端写的充值单/采购单在平台端、商户端看不到。
 *
 * 1) 企业充值单：唯一存储 localStorage['FuloMaStore:eu-recharges']
 *    = 平台端 admin/enterprise-user-recharge.html 以 FuloMaStore.init('eu-recharges', seed, { persist:true }) 读写的同一 key。
 *    记录口径（平台端字段）：{ id, merchant, enterpriseId, enterprise, account, siteId?, amount, method: paypal|stripe|bank_transfer|manual,
 *      settlement: online|bank_transfer, status: pending|processing|success|failed|refunded, operator, rechargeTime, arrivalTime,
 *      remark, failReason, timeline:[{t,text}] }
 *    旧数据迁移：企业端原 rechargeOrders@站点（内存种子）经 mergeRecharges() 按 id 去重并入。
 * 2) 企业钱包余额：TDB.enterpriseWallet 为静态基数，变动以增量记账 localStorage['fuloma:ent-wallet-delta']
 *    { 'e001@s001': +500, 'e002@*': -20 }（'*' = 平台端未知站点时记到企业级）。patchBalance(FuloMaEnt) 后 balance() = 基数 + 增量。
 * 3) 企业采购单：TDB.enterprisePurchaseOrders 为种子，新增单与状态变更持久化在 localStorage['fuloma:ent-purchase-orders']
 *    { list:[新增单], patch:{ id: {status…} } }；本文件加载时即把覆盖层合并进 window.TDB（需在 tenant-db.js 之后加载），
 *    因此 FuloMaEnt.purchaseOrders()（企业端）与 merchant/enterprise-purchase-orders.html（商户端）读到同一份。
 *    状态口径沿用 TDB：pending_pay | paid | fulfilling | completed | fulfilled | failed | cancelled
 *
 * Usage: <script src="../data/tenant-db.js"></script> <script src="../data/enterprise-ledger.js"></script>
 */
(function (root) {
  'use strict';
  var RC_KEY = 'FuloMaStore:eu-recharges';
  var DELTA_KEY = 'fuloma:ent-wallet-delta';
  var PO_KEY = 'fuloma:ent-purchase-orders';

  function rd(k, d) { try { var v = root.localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function wr(k, v) { try { root.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 隐私模式：仅内存 */ } }
  function clone(x) { return JSON.parse(JSON.stringify(x)); }
  function T() { return root.TDB || {}; }
  /* 2026-11-09：企业 ID 经企业注册表 FER 规范（旧 EU0xx → e0xx），未加载时原样 */
  function nid(eid) { return (root.FER && typeof root.FER.normalizeId === 'function') ? root.FER.normalizeId(eid) : eid; }
  function walletSite(eid) {
    var l = T().enterpriseWallet || [];
    for (var i = 0; i < l.length; i++) if (l[i].enterpriseId === eid) return l[i].siteId;
    return null;
  }

  var L = {
    RC_KEY: RC_KEY, DELTA_KEY: DELTA_KEY, PO_KEY: PO_KEY,

    /* ── 充值单 ── */
    recharges: function () { var l = rd(RC_KEY, []); return Array.isArray(l) ? l : []; },
    saveRecharges: function (l) { wr(RC_KEY, l); },
    /* 合并种子（按 id 去重，不覆盖已有记录），返回合并后的全量 */
    mergeRecharges: function (seed) {
      var l = this.recharges(), ids = {}, added = false;
      l.forEach(function (r) { ids[r.id] = true; });
      (seed || []).forEach(function (r) { if (r && !ids[r.id]) { l.push(clone(r)); ids[r.id] = true; added = true; } });
      if (added || rd(RC_KEY, null) === null) {
        l.sort(function (a, b) { return String(b.rechargeTime || '').localeCompare(String(a.rechargeTime || '')); });
        this.saveRecharges(l);
      }
      return l;
    },
    addRecharge: function (r) { var l = this.recharges(); l.unshift(r); this.saveRecharges(l); return r; },
    updateRecharge: function (id, patch) {
      var l = this.recharges(), hit = null;
      l.forEach(function (r) { if (r.id === id) { for (var k in patch) r[k] = patch[k]; hit = r; } });
      if (hit) this.saveRecharges(l);
      return hit;
    },

    /* ── 钱包增量 ── */
    deltaKey: function (eid, sid) { eid = nid(eid); return eid + '@' + (sid || walletSite(eid) || '*'); },
    delta: function (eid, sid) {
      eid = nid(eid);
      var m = rd(DELTA_KEY, {}) || {};
      var site = sid || walletSite(eid);
      return Number(m[eid + '@' + site] || 0) + (site !== '*' ? Number(m[eid + '@*'] || 0) : 0);
    },
    addDelta: function (eid, sid, amt) {
      if (!eid || !amt) return;
      var m = rd(DELTA_KEY, {}) || {}, k = this.deltaKey(eid, sid);
      m[k] = Math.round((Number(m[k] || 0) + Number(amt)) * 100) / 100;
      wr(DELTA_KEY, m);
    },
    /* 企业端：让 FuloMaEnt.balance() = TDB 基数 + 增量（幂等） */
    patchBalance: function (ent) {
      if (!ent || ent.__ledgerPatched || typeof ent.balance !== 'function') return;
      var base = ent.balance;
      ent.balance = function () { return Math.round((Number(base.call(ent) || 0) + L.delta(ent.enterpriseId(), ent.siteId && ent.siteId())) * 100) / 100; };
      ent.__ledgerPatched = true;
    },

    /* ── 采购单 ── */
    overlay: function () { var o = rd(PO_KEY, null); return (o && Array.isArray(o.list) && o.patch) ? o : { list: [], patch: {} }; },
    applyPurchases: function () {
      var t = root.TDB; if (!t) return;
      t.enterprisePurchaseOrders = t.enterprisePurchaseOrders || [];
      var ov = this.overlay(), arr = t.enterprisePurchaseOrders;
      Object.keys(ov.patch).forEach(function (id) {
        for (var i = 0; i < arr.length; i++) if (arr[i].id === id) { for (var k in ov.patch[id]) arr[i][k] = ov.patch[id][k]; }
      });
      ov.list.slice().reverse().forEach(function (o) {
        for (var i = 0; i < arr.length; i++) if (arr[i].id === o.id) { arr[i] = o; return; }
        arr.unshift(o);
      });
    },
    addPurchase: function (o) {
      var ov = this.overlay(); ov.list.unshift(o); wr(PO_KEY, ov);
      var t = root.TDB; if (t) { t.enterprisePurchaseOrders = t.enterprisePurchaseOrders || []; t.enterprisePurchaseOrders.unshift(o); }
      return o;
    },
    patchPurchase: function (id, patch) {
      var ov = this.overlay(), inList = false;
      ov.list.forEach(function (o) { if (o.id === id) { for (var k in patch) o[k] = patch[k]; inList = true; } });
      if (!inList) { ov.patch[id] = ov.patch[id] || {}; for (var k in patch) ov.patch[id][k] = patch[k]; }
      wr(PO_KEY, ov);
      var arr = (root.TDB && root.TDB.enterprisePurchaseOrders) || [];
      for (var i = 0; i < arr.length; i++) if (arr[i].id === id) { for (var k2 in patch) arr[i][k2] = patch[k2]; }
    }
  };

  root.EntLedger = L;
  L.applyPurchases();
})(window);
