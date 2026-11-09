/**
 * 充值审核流程 · 单元测试
 * ------------------------------------------------------------------
 * 纯静态原型无构建系统，本文件用 Node 原生 assert 实现零依赖单测。
 * 被测逻辑来自：
 *   - merchant/account-overview.html   （商户端：提交/取消/线上秒到/syncCredits）
 *   - admin/recharge-management.html   （平台端：确认到账/驳回）
 * 状态机：pending ──confirm──► success ──syncCredits──► 余额入账
 *            │
 *            ├─reject──► failed（带 rejectReason）
 *            └─cancel──► cancelled
 *
 * 运行：node recharge-flow.test.js
 */
'use strict';

const assert = require('assert');

// ════════════════════════════════════════════════════════════════
// 1. Mock FuloMaStore（忠实还原 fuloma-design.js 的静态 API）
// ════════════════════════════════════════════════════════════════
function makeStore() {
  const FuloMaStore = {
    _data: {},
    _persist: {},
    init(key, seedData) {
      if (!this._data[key] || (Array.isArray(this._data[key]) && this._data[key].length === 0)) {
        this._data[key] = seedData;
      }
    },
    list(key, filterFn) {
      const data = this._data[key] || [];
      if (!Array.isArray(data)) return data;
      return filterFn ? data.filter(filterFn) : data;
    },
    get(key, id) {
      const data = this._data[key];
      if (data === undefined) return undefined;
      if (!Array.isArray(data)) return data; // 单例对象（如 balance）
      return data.find(item => item.id === id);
    },
    add(key, item) {
      if (!this._data[key]) this._data[key] = [];
      if (!item.id) item.id = 'id_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
      this._data[key].unshift(item);
      return item;
    },
    update(key, id, updates) {
      const data = this._data[key];
      if (data === undefined) return null;
      // 数组型数据：按 id 查改
      if (Array.isArray(data)) {
        const idx = data.findIndex(item => item.id === id);
        if (idx === -1) return null;
        data[idx] = Object.assign({}, data[idx], updates);
        return data[idx];
      }
      // 单例对象型数据（如 balance）：直接合并
      this._data[key] = Object.assign({}, data, updates);
      return this._data[key];
    }
  };
  return FuloMaStore;
}

// ════════════════════════════════════════════════════════════════
// 2. 复现业务逻辑（与 HTML 中的实现逐行对齐）
// ════════════════════════════════════════════════════════════════
// 当前商户：商户端按登录账号映射（FMR.current → FuloMaTenant.merchantId；api@fuloma.demo → m001 RapidGame Recharge）
const CURRENT_MERCHANT = { id: 'm001', name: 'RapidGame Recharge' };
// 预付余额按商户拆分：FuloMaStore:balance:<商户ID>（FMR.balanceKey）
const BAL_KEY = 'balance:' + CURRENT_MERCHANT.id;

function nowTs() {
  const d = new Date();
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ` +
         `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}
function genOrderNo() {
  const d = new Date();
  const pad = n => String(n).padStart(2, '0');
  return 'RC' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) +
         String(Math.floor(Math.random() * 9000) + 1000);
}

/** 商户端：对公转账充值 → pending，不实时入账 */
function submitBankRecharge(Store, amt, methodName, voucher) {
  const ts = nowTs();
  const orderNo = genOrderNo();
  Store.add('recharges', {
    id: orderNo, merchantId: CURRENT_MERCHANT.id, merchant: CURRENT_MERCHANT.name,
    amount: amt, currency: 'USD', method: methodName, voucher: voucher || '', status: 'pending',
    remark: '等待平台审核确认到账', createTime: ts, arriveTime: '-'
  });
  return { orderNo };
}

/** 商户端：线上支付（PayPal/Stripe/第三方） → success，实时入账 */
function applyRecharge(Store, amt, methodName) {
  const ts = nowTs();
  const orderNo = genOrderNo();
  Store.add('recharges', {
    id: orderNo, merchantId: CURRENT_MERCHANT.id, merchant: CURRENT_MERCHANT.name,
    amount: amt, currency: 'USD', method: methodName, status: 'success',
    remark: '线上支付自动到账', createTime: ts, arriveTime: ts, _credited: true
  });
  const b = Store.get(BAL_KEY, 'default');
  if (b) {
    b.available = Number(b.available) + amt;
    b.totalIn = Number(b.totalIn) + amt;
  }
  return { orderNo, balance: b ? b.available : 0 };
}

/** 商户端：取消待审核充值 → cancelled */
function cancelRecharge(Store, id) {
  const r = Store.get('recharges', id);
  if (!r) return false;
  if (r.status !== 'pending') return false; // 仅 pending 可取消
  Store.update('recharges', id, { status: 'cancelled', remark: '用户主动取消' });
  return true;
}

/** 平台端：确认到账 → success（设置 arriveTime / successAt） */
function confirmRecharge(Store, id) {
  const r = Store.get('recharges', id);
  if (!r || r.status !== 'pending') return false;
  const now = nowTs();
  Store.update('recharges', id, {
    status: 'success', successAt: now, arriveTime: now, remark: '平台审核确认到账'
  });
  return true;
}

/** 平台端：驳回 → failed（带 rejectReason） */
function rejectRecharge(Store, id, reason, remark) {
  const r = Store.get('recharges', id);
  if (!r || r.status !== 'pending') return false;
  if (!reason) return false; // 驳回原因为必填
  const rejectReason = reason + (remark ? '（' + remark + '）' : '');
  Store.update('recharges', id, { status: 'failed', rejectReason });
  return true;
}

/** 商户端：同步入账 —— 扫描 success 且未入账的充值单，累加到余额 */
function syncCredits(Store) {
  const list = Store.list('recharges');
  const b = Store.get(BAL_KEY, 'default');
  if (!b) return 0;
  const toCredit = list.filter(r => r.merchantId === CURRENT_MERCHANT.id && r.status === 'success' && !r._credited);
  if (toCredit.length === 0) return 0;
  let total = 0;
  toCredit.forEach(r => { total += Number(r.amount); });
  b.available = Number(b.available) + total;
  b.totalIn = Number(b.totalIn) + total;
  Store.update(BAL_KEY, 'default', b);
  toCredit.forEach(r => {
    const arriveTime = (r.arriveTime && r.arriveTime !== '-') ? r.arriveTime : nowTs();
    Store.update('recharges', r.id, { _credited: true, arriveTime });
  });
  return toCredit.length;
}

// ════════════════════════════════════════════════════════════════
// 3. 极简测试运行器
// ════════════════════════════════════════════════════════════════
let passed = 0, failed = 0;
const failures = [];
function test(name, fn) {
  try { fn(); passed++; console.log('  ✓ ' + name); }
  catch (e) { failed++; failures.push({ name, error: e }); console.log('  ✗ ' + name); }
}
function suite(name, fn) { console.log('\n' + name); fn(); }

// 每个用例前重置 Store
function freshStore() {
  const Store = makeStore();
  Store.init(BAL_KEY, { available: 32580.50, frozen: 1280.00, totalIn: 86000.00, totalOut: 53419.50 });
  Store.init('recharges', []);
  return Store;
}

// ════════════════════════════════════════════════════════════════
// 4. 用例
// ════════════════════════════════════════════════════════════════

suite('【商户端】对公充值提交（审核制）', () => {
  test('提交后状态为 pending，余额不变', () => {
    const Store = freshStore();
    const before = Store.get(BAL_KEY, 'default').available;
    const { orderNo } = submitBankRecharge(Store, 10000, '对公转账');
    const r = Store.get('recharges', orderNo);
    assert.strictEqual(r.status, 'pending');
    assert.strictEqual(r.method, '对公转账');
    assert.strictEqual(r.amount, 10000);
    assert.strictEqual(r.arriveTime, '-');
    assert.strictEqual(Store.get(BAL_KEY, 'default').available, before);
  });

  test('对公提交记录转账凭证文件名与 USD 币种（2026-11-09 D-06）', () => {
    const Store = freshStore();
    const { orderNo } = submitBankRecharge(Store, 2000, '对公转账', 'receipt-20261109.pdf');
    const r = Store.get('recharges', orderNo);
    assert.strictEqual(r.voucher, 'receipt-20261109.pdf');
    assert.strictEqual(r.currency, 'USD');
    // 平台确认/驳回不清除凭证字段
    confirmRecharge(Store, orderNo);
    assert.strictEqual(Store.get('recharges', orderNo).voucher, 'receipt-20261109.pdf');
  });

  test('商户端充值订单页：仅展示当前商户单据（商户隔离）', () => {
    const Store = freshStore();
    Store.add('recharges', { id: 'RC_OTHER', merchantId: 'm009', amount: 1, status: 'pending', createTime: nowTs() });
    submitBankRecharge(Store, 300, '对公转账', 'a.png');
    const mine = Store.list('recharges').filter(x => x.merchantId === CURRENT_MERCHANT.id);
    assert.ok(mine.length >= 1);
    assert.ok(mine.every(x => x.merchantId === 'm001'));
  });

  test('pending 记录不被 syncCredits 入账', () => {
    const Store = freshStore();
    submitBankRecharge(Store, 5000, '对公转账');
    const before = Store.get(BAL_KEY, 'default').available;
    const n = syncCredits(Store);
    assert.strictEqual(n, 0);
    assert.strictEqual(Store.get(BAL_KEY, 'default').available, before);
  });
});

suite('【平台端】确认到账', () => {
  test('pending → success，arriveTime 被设置', () => {
    const Store = freshStore();
    const { orderNo } = submitBankRecharge(Store, 8000, '对公转账');
    const ok = confirmRecharge(Store, orderNo);
    const r = Store.get('recharges', orderNo);
    assert.strictEqual(ok, true);
    assert.strictEqual(r.status, 'success');
    assert.ok(r.arriveTime && r.arriveTime !== '-');
    assert.strictEqual(r.remark, '平台审核确认到账');
  });

  test('确认后商户端 syncCredits 自动入账余额', () => {
    const Store = freshStore();
    const before = { ...Store.get(BAL_KEY, 'default') }; // 快照，避免引用被 mutate
    const { orderNo } = submitBankRecharge(Store, 8000, '对公转账');
    confirmRecharge(Store, orderNo);
    const n = syncCredits(Store);
    const after = Store.get(BAL_KEY, 'default');
    assert.strictEqual(n, 1);
    assert.strictEqual(after.available, before.available + 8000);
    assert.strictEqual(after.totalIn, before.totalIn + 8000);
    const r = Store.get('recharges', orderNo);
    assert.strictEqual(r._credited, true);
  });
});

suite('【平台端】驳回', () => {
  test('pending → failed，记录驳回原因，余额不变', () => {
    const Store = freshStore();
    const before = Store.get(BAL_KEY, 'default').available;
    const { orderNo } = submitBankRecharge(Store, 6000, '对公转账');
    const ok = rejectRecharge(Store, orderNo, '金额不符', '实际到账 5000');
    const r = Store.get('recharges', orderNo);
    assert.strictEqual(ok, true);
    assert.strictEqual(r.status, 'failed');
    assert.strictEqual(r.rejectReason, '金额不符（实际到账 5000）');
    assert.strictEqual(Store.get(BAL_KEY, 'default').available, before);
  });

  test('驳回原因为空时拒绝操作', () => {
    const Store = freshStore();
    const { orderNo } = submitBankRecharge(Store, 6000, '对公转账');
    const ok = rejectRecharge(Store, orderNo, '', '');
    const r = Store.get('recharges', orderNo);
    assert.strictEqual(ok, false);
    assert.strictEqual(r.status, 'pending'); // 状态未变
  });
});

suite('【商户端】取消充值', () => {
  test('pending → cancelled，余额不变', () => {
    const Store = freshStore();
    const before = Store.get(BAL_KEY, 'default').available;
    const { orderNo } = submitBankRecharge(Store, 3000, '对公转账');
    const ok = cancelRecharge(Store, orderNo);
    const r = Store.get('recharges', orderNo);
    assert.strictEqual(ok, true);
    assert.strictEqual(r.status, 'cancelled');
    assert.strictEqual(Store.get(BAL_KEY, 'default').available, before);
  });
});

suite('【商户端】线上支付（秒到）', () => {
  test('线上支付直接 success + 实时入账', () => {
    const Store = freshStore();
    const before = { ...Store.get(BAL_KEY, 'default') };
    const { orderNo, balance } = applyRecharge(Store, 1200, 'PayPal');
    const r = Store.get('recharges', orderNo);
    assert.strictEqual(r.status, 'success');
    assert.strictEqual(r._credited, true);
    assert.strictEqual(balance, before.available + 1200);
    assert.strictEqual(Store.get(BAL_KEY, 'default').available, before.available + 1200);
  });

  test('线上支付已入账，syncCredits 不会重复入账（幂等）', () => {
    const Store = freshStore();
    applyRecharge(Store, 1200, 'Stripe');
    const after = Store.get(BAL_KEY, 'default').available;
    const n = syncCredits(Store);
    assert.strictEqual(n, 0);
    assert.strictEqual(Store.get(BAL_KEY, 'default').available, after);
  });
});

suite('【同步入账 syncCredits 幂等性】', () => {
  test('多次调用 syncCredits 不重复入账', () => {
    const Store = freshStore();
    const before = { ...Store.get(BAL_KEY, 'default') };
    const { orderNo } = submitBankRecharge(Store, 9999, '对公转账');
    confirmRecharge(Store, orderNo);
    syncCredits(Store);
    const first = Store.get(BAL_KEY, 'default').available;
    assert.strictEqual(first, before.available + 9999);
    const n = syncCredits(Store); // 第二次
    assert.strictEqual(n, 0);
    assert.strictEqual(Store.get(BAL_KEY, 'default').available, first);
  });

  test('多笔 success 一次性合并入账', () => {
    const Store = freshStore();
    const before = { ...Store.get(BAL_KEY, 'default') };
    const a = submitBankRecharge(Store, 1000, '对公转账').orderNo;
    const b = submitBankRecharge(Store, 2000, '对公转账').orderNo;
    confirmRecharge(Store, a);
    confirmRecharge(Store, b);
    const n = syncCredits(Store);
    assert.strictEqual(n, 2);
    assert.strictEqual(Store.get(BAL_KEY, 'default').available, before.available + 3000);
    assert.strictEqual(Store.get('recharges', a)._credited, true);
    assert.strictEqual(Store.get('recharges', b)._credited, true);
  });
});

suite('【状态守卫】非 pending 单据不可确认/驳回/取消', () => {
  test('已取消的单据不能再确认', () => {
    const Store = freshStore();
    const { orderNo } = submitBankRecharge(Store, 1000, '对公转账');
    cancelRecharge(Store, orderNo);
    const ok = confirmRecharge(Store, orderNo);
    assert.strictEqual(ok, false);
    assert.strictEqual(Store.get('recharges', orderNo).status, 'cancelled');
  });

  test('已驳回的单据不能再确认', () => {
    const Store = freshStore();
    const { orderNo } = submitBankRecharge(Store, 1000, '对公转账');
    rejectRecharge(Store, orderNo, '金额不符');
    const ok = confirmRecharge(Store, orderNo);
    assert.strictEqual(ok, false);
    assert.strictEqual(Store.get('recharges', orderNo).status, 'failed');
  });

  test('已到账的单据不能驳回', () => {
    const Store = freshStore();
    const { orderNo } = submitBankRecharge(Store, 1000, '对公转账');
    confirmRecharge(Store, orderNo);
    const ok = rejectRecharge(Store, orderNo, '未到账');
    assert.strictEqual(ok, false);
    assert.strictEqual(Store.get('recharges', orderNo).status, 'success');
  });

  test('已取消的单据不能再取消（幂等）', () => {
    const Store = freshStore();
    const { orderNo } = submitBankRecharge(Store, 1000, '对公转账');
    cancelRecharge(Store, orderNo);
    const ok = cancelRecharge(Store, orderNo);
    assert.strictEqual(ok, false);
  });

  test('不存在的单据操作返回 false', () => {
    const Store = freshStore();
    assert.strictEqual(confirmRecharge(Store, 'RC_NOT_EXIST'), false);
    assert.strictEqual(rejectRecharge(Store, 'RC_NOT_EXIST', 'x'), false);
    assert.strictEqual(cancelRecharge(Store, 'RC_NOT_EXIST'), false);
  });
});

suite('【端到端】完整审核链路', () => {
  test('提交 → 平台确认 → 商户入账', () => {
    const Store = freshStore();
    const before = Store.get(BAL_KEY, 'default').available;
    const { orderNo } = submitBankRecharge(Store, 20000, '对公转账');
    assert.strictEqual(Store.get('recharges', orderNo).status, 'pending');
    confirmRecharge(Store, orderNo);
    assert.strictEqual(Store.get('recharges', orderNo).status, 'success');
    syncCredits(Store);
    assert.strictEqual(Store.get(BAL_KEY, 'default').available, before + 20000);
  });

  test('提交 → 平台驳回 → 不入账', () => {
    const Store = freshStore();
    const before = Store.get(BAL_KEY, 'default').available;
    const { orderNo } = submitBankRecharge(Store, 20000, '对公转账');
    rejectRecharge(Store, orderNo, '凭证无效');
    syncCredits(Store);
    assert.strictEqual(Store.get('recharges', orderNo).status, 'failed');
    assert.strictEqual(Store.get(BAL_KEY, 'default').available, before);
  });

  test('提交 → 商户取消 → 不入账', () => {
    const Store = freshStore();
    const before = Store.get(BAL_KEY, 'default').available;
    const { orderNo } = submitBankRecharge(Store, 20000, '对公转账');
    cancelRecharge(Store, orderNo);
    syncCredits(Store);
    assert.strictEqual(Store.get('recharges', orderNo).status, 'cancelled');
    assert.strictEqual(Store.get(BAL_KEY, 'default').available, before);
  });
});

// ════════════════════════════════════════════════════════════════
// 4b. 商户编号统一（2026-11-09）：data/tenant-db.js + data/merchant-registry.js 真实加载
// ════════════════════════════════════════════════════════════════
const vm = require('vm');
const fs = require('fs');
const path = require('path');
function loadRegistry(lsSeed) {
  const mem = Object.assign({}, lsSeed || {});
  const localStorage = {
    getItem: k => (Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null),
    setItem: (k, v) => { mem[k] = String(v); },
    removeItem: k => { delete mem[k]; }
  };
  const win = { localStorage };
  win.window = win;
  const ctx = vm.createContext(win);
  ['data/tenant-db.js', 'data/merchant-registry.js'].forEach(f => {
    vm.runInContext(fs.readFileSync(path.join(__dirname, f), 'utf8'), ctx, { filename: f });
  });
  return { FMR: win.FMR, TDB: win.TDB, mem };
}

suite('【商户编号统一】m0xx 体系 / 旧编号兼容 / 跨端口径', () => {
  test('syncCredits 只入账当前商户：其他商户被平台确认的单据不计入、不被标记', () => {
    const Store = freshStore();
    const before = Store.get(BAL_KEY, 'default').available;
    Store.add('recharges', { id: 'RC_M006', merchantId: 'm006', amount: 7000, status: 'success', createTime: nowTs() });
    const n = syncCredits(Store);
    assert.strictEqual(n, 0);
    assert.strictEqual(Store.get(BAL_KEY, 'default').available, before);
    assert.ok(!Store.get('recharges', 'RC_M006')._credited);
  });

  test('localStorage 旧编号 M1001/M1005 加载即迁移为 m001/m006，商户名以注册表为准，幂等', () => {
    const legacy = [
      { id: 'RC_OLD1', merchantId: 'M1001', merchant: 'Shanghai Youyu Tech', amount: 100, status: 'pending' },
      { id: 'RC_OLD2', merchantId: 'M1005', merchant: 'Chengdu AggrePay', amount: 200, status: 'success' },
      { id: 'RC_NEW', merchantId: 'm002', merchant: 'Global Arcade', amount: 300, status: 'pending' }
    ];
    const { FMR, mem } = loadRegistry({ 'FuloMaStore:recharges': JSON.stringify(legacy) });
    const after = JSON.parse(mem['FuloMaStore:recharges']);
    assert.strictEqual(after.length, 3); // 老数据不丢
    assert.deepStrictEqual(after.map(r => r.merchantId), ['m001', 'm006', 'm002']);
    assert.strictEqual(after[0].merchant, 'RapidGame Recharge');
    assert.strictEqual(FMR.migrateStore('recharges'), 0);
    assert.strictEqual(FMR.normalizeId('M1004'), 'm002');
  });

  test('平台端禁用 m001（fuloma:merchant:status）→ api@ 演示账号映射的商户状态为 disabled', () => {
    const { FMR, TDB } = loadRegistry({ 'fuloma:merchant:status': JSON.stringify({ m001: 'disabled' }) });
    const m = TDB.merchants.find(x => x.demoLoginAccount === 'api@fuloma.demo');
    assert.strictEqual(m.id, 'm001');
    assert.strictEqual(FMR.status(m.id), 'disabled');
    assert.strictEqual(FMR.status('m002'), 'active');
  });

  test('商户端 m001 提交预充值 → 平台端按 FMR 显示同一商户名', () => {
    const { FMR } = loadRegistry();
    const Store = freshStore();
    const { orderNo } = submitBankRecharge(Store, 1000, '对公转账', 'v.png');
    const r = Store.get('recharges', orderNo);
    assert.strictEqual(r.merchantId, 'm001');
    assert.strictEqual(FMR.name(r.merchantId), r.merchant);
    assert.ok(FMR.list().some(m => m.id === r.merchantId)); // 平台端商户筛选下拉含该商户
  });

  test('旧全局余额 FuloMaStore:balance 迁移归属 m001（balance:m001），旧 key 删除', () => {
    const old = { available: 12345.6, frozen: 0, totalIn: 20000, totalOut: 7654.4 };
    const { FMR, mem } = loadRegistry({ 'FuloMaStore:balance': JSON.stringify(old) });
    assert.strictEqual(FMR.balanceKey('m001'), 'balance:m001');
    assert.deepStrictEqual(JSON.parse(mem['FuloMaStore:balance:m001']), old);
    assert.ok(!('FuloMaStore:balance' in mem));
    assert.strictEqual(FMR.migrateLegacyBalance(), false); // 幂等
  });

  test('m001 已有新余额 key 时，旧全局余额不覆盖、不叠加', () => {
    const mine = { available: 1, frozen: 0, totalIn: 1, totalOut: 0 };
    const { mem } = loadRegistry({ 'FuloMaStore:balance': JSON.stringify({ available: 999 }), 'FuloMaStore:balance:m001': JSON.stringify(mine) });
    assert.deepStrictEqual(JSON.parse(mem['FuloMaStore:balance:m001']), mine);
    assert.ok(!('FuloMaStore:balance' in mem));
  });

  test('余额按商户隔离：m001 入账不影响 m002；非 m001 种子按其已入账充值单推算', () => {
    const { FMR } = loadRegistry();
    const Store = freshStore();
    const recs = [
      { id: 'a', merchantId: 'm002', amount: 300, status: 'success', _credited: true },
      { id: 'b', merchantId: 'm002', amount: 50, status: 'success' },
      { id: 'c', merchantId: 'm002', amount: 70, status: 'pending' },
      { id: 'd', merchantId: 'M1005', amount: 80, status: 'success', _credited: true }
    ];
    Store.init(FMR.balanceKey('m002'), FMR.seedBalance('m002', recs, null));
    applyRecharge(Store, 500, 'PayPal');
    assert.strictEqual(Store.get(FMR.balanceKey('m002'), 'default').available, 300);
    assert.strictEqual(FMR.seedBalance('m006', recs, null).available, 80); // 旧编号单据亦计入
    const seed = { available: 1 };
    assert.strictEqual(FMR.seedBalance('m001', recs, seed), seed);
  });

  test('结算周期口径：prepaid / monthly / quarterly，quarterly 不再显示为 T+30', () => {
    const { FMR } = loadRegistry();
    assert.strictEqual(FMR.get('m001').settlementCycle, 'prepaid');
    assert.strictEqual(FMR.cycleType('m002'), '月结');
    assert.strictEqual(FMR.cycleType('m003'), '季结');
    assert.strictEqual(FMR.cycleLabel('quarterly'), '季结');
    assert.strictEqual(FMR.normalizeCycle('T+30', 'mall'), 'monthly');
    assert.strictEqual(FMR.list().length, 13);
  });
});

// ════════════════════════════════════════════════════════════════
// 5. 输出结果
// ════════════════════════════════════════════════════════════════
console.log('\n────────────────────────────────────');
console.log(`通过: ${passed}  失败: ${failed}`);
if (failed > 0) {
  console.log('\n失败详情:');
  failures.forEach((f, i) => {
    console.log(`\n${i + 1}) ${f.name}`);
    console.log('   ' + (f.error && f.error.stack ? f.error.stack.split('\n').slice(0, 3).join('\n   ') : f.error));
  });
  process.exit(1);
} else {
  console.log('全部通过 ✓');
}
