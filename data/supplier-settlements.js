/**
 * FuloMa 供应商结算单共享存储 SupplierSettlements（平台端 admin/settlements.html ↔ 供应商端 supplier/settlements.html，2026-11-09 打通）
 * ------------------------------------------------------------------
 * 共享 key：localStorage['fuloma:settlements:v1']（平台端生成 / 受理 / 审核 / 标记打款 / 登记打款失败 / 关闭后写回；供应商端按身份只读投影）
 * 记录口径（平台端字段为准）：{ id, no, supplier, supplierId, cycle?, currency, period, orderCount, supplyAmount, deductAmount, amount,
 *   status: 待审核|审核中|待打款|已打款|已驳回|已关闭, auditOpinion, rejectReason, returnReason, payDate, payBank, payVoucher, payFailReason,
 *   bank, account, accountName, creator, createTime }
 * 供应商端：mine(sid) 按 FSR.currentId() 过滤，状态原样展示（两端一致）；页签「待结算」= 待审核，「审核中」= 审核中/待打款，「已结算」= 已打款。
 * 旧种子兼容：供应商端原 seedSet（ST2026…，字段 cycle/orders/income/refundOffset/actual/settleTime，状态 待结算/审核中/已结算）
 *   已并入 SEED（SUP015），本地若残留旧字段格式的记录，加载时按 fromLegacy 转换。
 */
(function (root) {
  'use strict';
  var KEY = 'fuloma:settlements:v1';
  var SEED = [
    { id:'s1', no:'JS202609001', supplier:'NetEase Game Top-up Center', currency:'CNY', period:'2026-09', orderCount:1256, supplyAmount:2412000, deductAmount:55200, amount:2356800, status:'待审核', bank:'ICBC Shenzhen Branch (HK)', account:'6222 **** **** 8821', accountName:'网易(杭州)网络有限公司', creator:'系统自动', createTime:'2026-09-05 09:00' },
    { id:'s2', no:'JS202609002', supplier:'Tencent Games', currency:'CNY', period:'2026-09', orderCount:568, supplyAmount:1240800, deductAmount:35200, amount:1205600, status:'审核中', bank:'China Merchants Bank Shenzhen Branch', account:'6225 **** **** 3344', accountName:'深圳市腾讯计算机系统有限公司', creator:'系统自动', createTime:'2026-09-05 09:00' },
    { id:'s3', no:'JS202609003', supplier:'miHoYo', currency:'CNY', period:'2026-09', orderCount:892, supplyAmount:1896500, deductAmount:40200, amount:1856300, status:'待打款', bank:'Bank of China Shanghai Branch', account:'6217 **** **** 5566', accountName:'上海米哈游网络科技股份有限公司', creator:'系统自动', createTime:'2026-09-05 09:02' },
    { id:'s4', no:'JS202609004', supplier:'MoMo (Vietnam)', currency:'VND', period:'2026-09', orderCount:120, supplyAmount:884500000, deductAmount:28300000, amount:856200000, status:'已打款', bank:'Vietcombank', account:'0071 **** **** 99', accountName:'MoMo JSC', creator:'系统自动', createTime:'2026-09-05 09:02', payBank:'HSBC Hong Kong', payVoucher:'HSBC2026091000881', payDate:'2026-09-10', payProof:'回单 HSBC-0910-01' },
    { id:'s5', no:'JS202609005', supplier:'GCash Partner', currency:'PHP', period:'2026-09', orderCount:456, supplyAmount:1058200, deductAmount:29700, amount:1028500, status:'已驳回', bank:'BPI', account:'1234 **** **** 00', accountName:'GCash Inc.', creator:'系统自动', createTime:'2026-09-05 09:03', rejectReason:'结算金额与订单汇总不符，请核对后重新提交' },
    { id:'s6', no:'JS202608006', supplier:'Small Supplier', currency:'HKD', period:'2026-08', orderCount:78, supplyAmount:468000, deductAmount:11200, amount:456800, status:'已关闭', bank:'Agricultural Bank of China Hong Kong', account:'6228 **** **** 1122', accountName:'小型供应商有限公司', creator:'系统自动', createTime:'2026-08-05 09:00', closedFrom:'已打款' },
    { id:'s7', no:'JS202608007', supplier:'NetEase Game Top-up Center', currency:'CNY', period:'2026-08', orderCount:1024, supplyAmount:1986000, deductAmount:48600, amount:1937400, status:'已打款', bank:'ICBC Shenzhen Branch (HK)', account:'6222 **** **** 8821', accountName:'网易(杭州)网络有限公司', creator:'系统自动', createTime:'2026-08-05 09:00', payBank:'Citibank N.A.', payVoucher:'CITI2026081100912', payDate:'2026-08-11' },
    { id:'s8', no:'JS202608008', supplier:'Tencent Games', currency:'CNY', period:'2026-08', orderCount:640, supplyAmount:1320000, deductAmount:32800, amount:1287200, status:'待打款', bank:'China Merchants Bank Shenzhen Branch', account:'6225 **** **** 3344', accountName:'深圳市腾讯计算机系统有限公司', creator:'系统自动', createTime:'2026-08-05 09:01' },
    { id:'s9', no:'JS202608009', supplier:'miHoYo', currency:'CNY', period:'2026-08', orderCount:733, supplyAmount:1472000, deductAmount:36400, amount:1435600, status:'审核中', bank:'Bank of China Shanghai Branch', account:'6217 **** **** 5566', accountName:'上海米哈游网络科技股份有限公司', creator:'系统自动', createTime:'2026-08-05 09:01' },
    { id:'s10', no:'JS202607010', supplier:'GCash Partner', currency:'PHP', period:'2026-07', orderCount:389, supplyAmount:912000, deductAmount:24800, amount:887200, status:'已打款', bank:'BPI', account:'1234 **** **** 00', accountName:'GCash Inc.', creator:'系统自动', createTime:'2026-07-05 09:00', payBank:'Standard Chartered', payVoucher:'SCB2026071000321', payDate:'2026-07-10' },
    { id:'s11', no:'JS202609011', supplier:'Small Supplier', currency:'HKD', period:'2026-09', orderCount:96, supplyAmount:523400, deductAmount:12600, amount:510800, status:'审核中', bank:'Agricultural Bank of China Hong Kong', account:'6228 **** **** 1122', accountName:'小型供应商有限公司', creator:'系统自动', createTime:'2026-09-05 09:04' },
    { id:'s12', no:'JS202609012', supplier:'MoMo (Vietnam)', currency:'VND', period:'2026-08', orderCount:108, supplyAmount:742000000, deductAmount:18400000, amount:723600000, status:'待打款', bank:'Vietcombank', account:'0071 **** **** 99', accountName:'MoMo JSC', creator:'系统自动', createTime:'2026-08-05 09:02', payFailReason:'收款行退回：账户名与银行预留信息不一致，请核对后重新登记打款' },
    { id:'ST20260728001', no:'ST20260728001', supplier:'星辰科技有限公司', supplierId:'SUP015', cycle:'日结', currency:'HKD', period:'2026-07-28', orderCount:128, supplyAmount:48720.00, deductAmount:0.00, amount:48720.00, status:'待审核', bank:'China Merchants Bank Hong Kong Branch', account:'招商银行 ****8862', accountName:'星辰科技有限公司', creator:'系统自动', createTime:'2026-07-29 09:00' },
    { id:'ST20260727001', no:'ST20260727001', supplier:'星辰科技有限公司', supplierId:'SUP015', cycle:'日结', currency:'HKD', period:'2026-07-27', orderCount:105, supplyAmount:41220.00, deductAmount:320.00, amount:40900.00, status:'待审核', bank:'China Merchants Bank Hong Kong Branch', account:'招商银行 ****8862', accountName:'星辰科技有限公司', creator:'系统自动', createTime:'2026-07-28 09:00' },
    { id:'ST20260726001', no:'ST20260726001', supplier:'星辰科技有限公司', supplierId:'SUP015', cycle:'日结', currency:'HKD', period:'2026-07-26', orderCount:92, supplyAmount:38600.00, deductAmount:0.00, amount:38600.00, status:'已打款', payDate:'2026-07-27 09:30', bank:'China Merchants Bank Hong Kong Branch', account:'招商银行 ****8862', accountName:'星辰科技有限公司', creator:'系统自动', createTime:'2026-07-27 09:00' },
    { id:'ST20260728002', no:'ST20260728002', supplier:'星辰科技有限公司', supplierId:'SUP015', cycle:'周结', currency:'HKD', period:'2026-07-22 至 2026-07-28', orderCount:842, supplyAmount:386420.00, deductAmount:1280.00, amount:385140.00, status:'待打款', auditOpinion:'财务复核通过', bank:'China Merchants Bank Hong Kong Branch', account:'招商银行 ****8862', accountName:'星辰科技有限公司', creator:'系统自动', createTime:'2026-07-29 09:05' },
    { id:'ST20260715001', no:'ST20260715001', supplier:'星辰科技有限公司', supplierId:'SUP015', cycle:'月结', currency:'HKD', period:'2026-06', orderCount:3280, supplyAmount:1248960.00, deductAmount:4980.00, amount:1243980.00, status:'已打款', payDate:'2026-07-05 10:00', bank:'China Merchants Bank Hong Kong Branch', account:'招商银行 ****8862', accountName:'星辰科技有限公司', creator:'系统自动', createTime:'2026-07-01 09:00' }
  ];
  var LEGACY_STATUS = { '待结算': '待审核', '已结算': '已打款' };
  function clone(x) { return JSON.parse(JSON.stringify(x)); }
  function fromLegacy(r) {
    if (!r || r.no || r.income === undefined) return r;   // 已是平台端格式
    return { id: r.id, no: r.id, supplier: '', supplierId: r.supplierId || 'SUP015', cycle: r.cycle, currency: r.currency || 'HKD', period: r.period,
      orderCount: r.orders, supplyAmount: r.income, deductAmount: r.refundOffset, amount: r.actual,
      status: LEGACY_STATUS[r.status] || r.status, payDate: r.settleTime && r.settleTime !== '—' ? r.settleTime : '', account: r.account || '', creator: '系统自动', createTime: '' };
  }
  function norm(r) {
    r = fromLegacy(r);
    if (root.FSR) root.FSR.normalizeRecord(r, 'supplier', 'supplierId');
    if (!r.cycle) r.cycle = /^\d{4}-\d{2}$/.test(String(r.period || '')) ? '月结' : '';
    return r;
  }
  var mem = null;
  function rd() { try { var v = root.localStorage.getItem(KEY); var a = v ? JSON.parse(v) : null; return Array.isArray(a) ? a : null; } catch (e) { return null; } }
  function wr(list) { mem = list; try { root.localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* 仅内存 */ } }
  function list() {
    var stored = rd(), l = stored || mem || clone(SEED), ids = {}, changed = !stored;
    l = l.map(function (r) { var before = JSON.stringify(r), n = norm(r); if (JSON.stringify(n) !== before) changed = true; ids[n.id] = 1; return n; });
    SEED.forEach(function (s) { if (!ids[s.id]) { l.push(norm(clone(s))); changed = true; } });   // 新增种子按 id 补入，不覆盖已有记录
    if (changed) wr(l);
    return l;
  }
  var SS = {
    KEY: KEY, SEED: SEED, fromLegacy: fromLegacy,
    list: list,
    saveAll: function (l) { wr((l || []).map(function (r) { return JSON.parse(JSON.stringify(r)); })); },
    get: function (id) { var l = list(); for (var i = 0; i < l.length; i++) if (l[i].id === id || l[i].no === id) return l[i]; return null; },
    mine: function (sid) {
      sid = sid || (root.FSR ? root.FSR.currentId() : 'SUP015');
      return list().filter(function (r) { return r.supplierId === sid; });
    },
    update: function (id, patch) { var l = list(), hit = null; l.forEach(function (r, i) { if (r.id === id) { l[i] = hit = Object.assign({}, r, patch); } }); if (hit) wr(l); return hit; }
  };
  root.SupplierSettlements = SS;
})(typeof window !== 'undefined' ? window : globalThis);
