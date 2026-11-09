/**
 * FuloMa 供应商申请共享存储 SupplierRequests（产品裁决 D-11：供应商发起 → 平台在现有页面处理，2026-11-09）
 * ------------------------------------------------------------------
 * 供应商端与平台端读写同一份 localStorage，申请状态、处理结果两端同步：
 *
 *   kind      localStorage key                    供应商端（发起）                    平台端（处理）
 *   extend    fuloma:sr:extend:v1                 supplier/order-detail.html          admin/fulfillment-monitor.html?tab=extend
 *   audit     fuloma:sr:supply-audit:v1           supplier/products.html / product-detail.html   admin/product-audit.html（按 type 区分）
 *   dispute   fuloma:sr:disputes:v1               supplier/dispute-list.html / after-sales.html   admin/refund-monitor.html?tab=dispute|appeal
 *
 * 记录口径
 *   extend : { id:'EXT…', orderNo, supplierId, supplierName, productName, hours, oldDeadline, newDeadline, reason, appliedAt,
 *              status: pending|approved|rejected, reviewer, reviewedAt, rejectReason }
 *            通过后平台回写 SupplierOrders 订单 { fulfillDeadline:newDeadline, extendedHours, extendStatus:'approved' }
 *   audit  : 平台端 product-audit 字段 { id:'AUD…', skuCode, skuName, type: 价格变更|供货模式变更|下架|恢复供货, changeOld, changeNew,
 *              changeNewValue(价格数值/模式编码), amplitude, dir, reason, supplier, supplierId, source, productId(供应商端商品 id),
 *              submittedAt, status: 待审核|审核通过|审核驳回, rejectReason, reviewedAt }
 *   dispute: { id, origin: dispute-list|after-sales, supplierId, orderNo, goods, type, typeText, amount, createdAt,
 *              status: pending|reviewing|cleared|confirmed|closed, stage: dispute|appeal,
 *              responseType: verify|counter|negotiate|resend|refund|support|other, responseNote, respondedAt,
 *              appealReason, appealAt, decision:{ result:'supplier'|'not_supplier', note, at, by },
 *              appealDecision:{ result:'uphold'|'overturn', note, at, by }, settleDeduct:bool, deductAmount, canAppeal, platformNote, ticketNo }
 *
 * 防重：transition(kind, id, fromStatuses, patch) 只在当前状态 ∈ fromStatuses 时写入并返回新记录，否则返回 null。
 */
(function (root) {
  'use strict';
  var KEYS = { extend: 'fuloma:sr:extend:v1', audit: 'fuloma:sr:supply-audit:v1', dispute: 'fuloma:sr:disputes:v1' };
  /* 供应商名称/身份统一取供应商注册表 FSR（data/supplier-registry.js）；未加载时仅兜底登录主体 */
  var SUPPLIER_NAMES = { SUP015: '星辰科技有限公司' };

  function rd(k) { try { var v = root.localStorage.getItem(k); var a = v ? JSON.parse(v) : null; return Array.isArray(a) ? a : null; } catch (e) { return null; } }
  function wr(k, v) { try { root.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 仅内存 */ } }
  function clone(x) { return JSON.parse(JSON.stringify(x)); }
  var mem = {};
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  var SR = {
    KEYS: KEYS,
    now: function () { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); },
    /* 当前供应商身份：与通知中台 FN.identity('supplier') 同源 */
    supplierId: function () {
      if (root.FSR && typeof root.FSR.currentId === 'function') return root.FSR.currentId();
      try { var s = root.sessionStorage && root.sessionStorage.getItem('mockSupplierId'); if (s) return s; } catch (e) {}
      try { var l = root.localStorage.getItem('fuloma:supplier:id'); if (l) return l; } catch (e) {}
      return 'SUP015';
    },
    supplierName: function (id) { id = id || this.supplierId(); if (root.FSR) return root.FSR.name(id); return SUPPLIER_NAMES[id] || id; },

    list: function (kind) { var a = rd(KEYS[kind]); if (!a) a = mem[kind] || []; return a; },
    saveAll: function (kind, list) { mem[kind] = list; wr(KEYS[kind], list); },
    get: function (kind, id) { var l = this.list(kind); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; },
    mine: function (kind, sid) { sid = sid || this.supplierId(); return this.list(kind).filter(function (r) { return r.supplierId === sid; }); },
    /* 合并种子（按 id 去重，不覆盖已有记录） */
    mergeSeed: function (kind, seed) {
      var l = this.list(kind).slice(), ids = {}, added = false;
      l.forEach(function (r) { ids[r.id] = true; });
      (seed || []).forEach(function (r) { if (r && !ids[r.id]) { l.push(clone(r)); ids[r.id] = true; added = true; } });
      if (added || rd(KEYS[kind]) === null) this.saveAll(kind, l);
      return l;
    },
    add: function (kind, rec) { var l = this.list(kind).slice(); l.unshift(rec); this.saveAll(kind, l); return rec; },
    update: function (kind, id, patch) {
      var l = this.list(kind).slice(), hit = null;
      for (var i = 0; i < l.length; i++) if (l[i].id === id) { l[i] = Object.assign({}, l[i], patch); hit = l[i]; }
      if (hit) this.saveAll(kind, l);
      return hit;
    },
    /* 状态守卫写入：当前状态不在 from 中则拒绝（防重复处理 / 两端并发） */
    transition: function (kind, id, from, patch) {
      var cur = this.get(kind, id);
      if (!cur || from.indexOf(cur.status) < 0) return null;
      return this.update(kind, id, patch);
    },
    /* 某对象是否已有待处理申请（防重复提交） */
    hasPending: function (kind, pred) {
      var pend = { extend: ['pending'], audit: ['待审核'], dispute: ['reviewing'] }[kind];
      return this.list(kind).some(function (r) { return pend.indexOf(r.status) > -1 && pred(r); });
    },
    nextId: function (prefix) { return prefix + Date.now().toString().slice(-9) + Math.floor(Math.random() * 90 + 10); }
  };
  root.SupplierRequests = SR;
})(window);
