/**
 * FuloMa 供应商订单共享数据（supplier/orders.html 列表 与 supplier/order-detail.html 详情共用）
 *
 * - 状态口径：12 态 STATUS_MAP（裁决 D-02，以列表页为准）
 * - 持久化：localStorage['fuloma:supplier:orders:v1']，读写均 try/catch，失败时退回内存种子
 * - 拒单原因：列表页与详情页共用 REJECT_REASONS（2026-11-09 统一）
 *
 * Usage:
 *   <script src="../data/supplier-orders.js"></script>
 *   SupplierOrders.list() / get(id) / update(id, patch) / reset()
 */
(function () {
  var LS_KEY = 'fuloma:supplier:orders:v1';

  var STATUS_MAP = {
    unassigned:           { label: '未分配',       cls: 'default' },
    pending_confirmation: { label: '待确认',       cls: 'warning' },
    assigned:             { label: '待履约',       cls: 'info' },
    shipped:              { label: '已履约',       cls: 'success' },
    pending_complete:     { label: '待完成',       cls: 'info' },
    completed:            { label: '已完成',       cls: 'success' },
    reallocate_pending:   { label: '待重新分配',   cls: 'warning' },
    fulfill_failed:       { label: '履约失败',     cls: 'error' },
    completed_abnormal:   { label: '已完成(异常)', cls: 'warning' },
    cancelled:            { label: '已取消',       cls: 'default' },
    refunding:            { label: '退款中',       cls: 'warning' },
    refunded:             { label: '已退款',       cls: 'error' }
  };

  var PRIORITY_MAP = {
    urgent: { label: '紧急', cls: 'urgent' },
    high:   { label: '紧急', cls: 'urgent' },   // 兼容旧值
    normal: { label: '普通', cls: 'normal' },
    low:    { label: '低',   cls: 'low' }
  };

  // 拒单原因（列表 6 项 ∪ 详情 5 项，去重合并为 8 项）；选「其他原因」时详细说明必填 ≥10 字
  var REJECT_REASONS = [
    { value: 'supply_paused',   label: '暂停供货（暂不可售）' },
    { value: 'price_error',     label: '价格异常（定价错误）' },
    { value: 'region_limit',    label: '地区限制' },
    { value: 'product_offline', label: '商品已下架' },
    { value: 'cannot_fulfill',  label: '无法履约（库存/渠道不足）' },
    { value: 'account_error',   label: '账号异常（充值账号无效）' },
    { value: 'system_error',    label: '系统故障' },
    { value: 'other',           label: '其他原因' }
  ];

  // SLA（与 PRD BR-01/02 一致）
  var SLA = { confirmMin: 30, fulfillMin: 24 * 60 };

  function tl(created, confirmed, delivered, done) {
    return [
      { step: 1, name: '订单创建', time: created, status: 'done', desc: '平台分配订单至供应商' },
      confirmed || { step: 2, name: '订单确认', time: '—', status: 'pending', desc: '等待供应商确认接单' },
      delivered || { step: 3, name: '交付', time: '—', status: 'pending', desc: '等待供应商交付' },
      done || { step: 4, name: '订单完成', time: '—', status: 'pending', desc: '等待采购方确认收货' }
    ];
  }
  function ok(step, name, time, desc) { return { step: step, name: name, time: time, status: 'done', desc: desc }; }
  function err(step, name, time, desc) { return { step: step, name: name, time: time, status: 'error', desc: desc }; }

  /* 订单来源寻址（2026-11-09 数据打通）：与 TDB 主数据一致，供通知定向（order.fulfilled / order.fulfill_failed 的 opts.to）
   *   merchantId = TDB.merchants（m0xx）；siteId = TDB.sites（API 商户单为 null）；
   *   accountId  = 消费者账号 TDB.accounts（企业采购单为 null，改由 enterpriseId 接收）；
   *   enterpriseId = TDB.enterprises（仅 type='企业采购'）；supplierId = 承接供应商（供应商端登录主体 SUP015） */
  var ROUTE = {
    PO20261109001: { merchantId: 'm002', siteId: 's001', accountId: 'acc001' },
    PO20261109002: { merchantId: 'm002', siteId: 's001', accountId: 'acc002' },
    PO20261108003: { merchantId: 'm002', siteId: 's001', accountId: 'acc009' },
    PO20261109004: { merchantId: 'm002', siteId: 's001', accountId: null, enterpriseId: 'e001' },
    PO20261107005: { merchantId: 'm001', siteId: null,   accountId: 'acc005' },
    PO20261106006: { merchantId: 'm002', siteId: 's002', accountId: 'acc003' },
    PO20261105007: { merchantId: 'm002', siteId: 's001', accountId: 'acc006' },
    PO20261105008: { merchantId: 'm002', siteId: 's001', accountId: 'acc007' },
    PO20261104009: { merchantId: 'm001', siteId: null,   accountId: 'acc005' },
    PO20261103010: { merchantId: 'm002', siteId: 's002', accountId: 'acc001' },
    PO20261102011: { merchantId: 'm002', siteId: 's002', accountId: null, enterpriseId: 'e002' },
    PO20261101012: { merchantId: 'm002', siteId: 's001', accountId: 'acc009' },
    PO20261031013: { merchantId: 'm002', siteId: 's001', accountId: 'acc002' },
    PO20261109014: { merchantId: 'm002', siteId: 's001', accountId: 'acc003' },
    /* 2026-11-09 其他供应商承接的订单（供应商端按当前身份 FSR.currentId() 过滤，切换 mockSupplierId 后列表随之变化） */
    PO20261109015: { merchantId: 'm002', siteId: 's001', accountId: 'acc006', supplierId: 'SUP003' },
    PO20261108016: { merchantId: 'm001', siteId: null,   accountId: 'acc005', supplierId: 'SUP003' },
    PO20261109017: { merchantId: 'm002', siteId: 's002', accountId: 'acc007', supplierId: 'SUP010' },
    PO20261107018: { merchantId: 'm002', siteId: 's001', accountId: null, enterpriseId: 'e001', supplierId: 'SUP010' }
  };
  function applyRoute(o) {
    var r = ROUTE[o.id];
    if (r) for (var k in r) if (o[k] === undefined) o[k] = r[k];
    if (o.enterpriseId === undefined) o.enterpriseId = null;
    if (!o.supplierId) o.supplierId = (window.FSR && FSR.DEFAULT_ID) || 'SUP015';
    return o;
  }

  function base(o) {
    applyRoute(o);
    o.customerType = o.customerType || '企业用户';
    o.type = o.type || '商户分销';
    o.paymentMethod = o.paymentMethod || 'PayPal';
    o.elementValues = o.elementValues || [];
    o.deliveryTime = o.deliveryTime || '—';
    o.amount = Math.round(o.productUnit * o.qty * 100) / 100;
    return o;
  }

  var SEED = [
    base({ id: 'PO20261109001', customer: '北京优选科技', contact: '王总监', phone: '139****2233', productName: '视频VIP年卡', productCode: 'VIP-Y-01', productUnit: 168.00, qty: 50, currency: 'HKD', status: 'pending_confirmation', deliveryForm: '发码到邮箱', time: '2026-11-09 09:30', priority: 'urgent', deliveryStatus: '待确认', timeline: tl('2026-11-09 09:30') }),
    base({ id: 'PO20261109002', customer: '南京新媒体', contact: '孙经理', phone: '135****1234', productName: 'Spotify Premium 3个月', productCode: 'SP-3M-US', productUnit: 29.99, qty: 5, currency: 'USD', status: 'pending_confirmation', deliveryForm: '发码到邮箱', time: '2026-11-09 10:05', priority: 'normal', deliveryStatus: '待确认', timeline: tl('2026-11-09 10:05') }),
    base({ id: 'PO20261108003', customer: '北京云上生活', contact: '王总监', phone: '139****2233', productName: '《原神》$60创世结晶', productCode: 'GNSH-60-CN', productUnit: 60.00, qty: 10, currency: 'USD', status: 'assigned', deliveryForm: '直充类', type: '平台商城', paymentMethod: 'Stripe', time: '2026-11-08 11:18', priority: 'normal', deliveryStatus: '待履约',
      elementValues: [
        { label: '充值账号', value: 'player_bj2024@163.com' },
        { label: '区服', value: '国服官服 (CN-Official)', mappedValue: 'CN-01', hasMapping: true },
        { label: '角色名', value: '云上旅人' },
        { label: '角色ID', value: '2001845927' }
      ],
      timeline: tl('2026-11-08 11:18', ok(2, '订单确认', '2026-11-08 11:20', '供应商确认接单'), { step: 3, name: '交付', time: '—', status: 'pending', desc: '等待供应商完成充值并回填结果' }) }),
    base({ id: 'PO20261109004', customer: '上海惠民商贸', contact: '李经理', phone: '138****8888', productName: '音乐会员季卡', productCode: 'MUS-Q-01', productUnit: 68.00, qty: 100, currency: 'HKD', status: 'assigned', deliveryForm: '发码到邮箱', type: '企业采购', time: '2026-11-09 08:22', priority: 'normal', deliveryStatus: '待履约',
      timeline: tl('2026-11-09 08:22', ok(2, '订单确认', '2026-11-09 08:25', '供应商确认接单'), { step: 3, name: '交付', time: '—', status: 'pending', desc: '等待上传卡密' }) }),
    base({ id: 'PO20261107005', customer: '广州文创联盟', customerType: '商户', contact: '陈主管', phone: '137****6677', productName: 'Google Play礼品卡 $5 (US)', productCode: 'GP-US-5', productUnit: 4.80, qty: 8, currency: 'USD', status: 'shipped', deliveryForm: '直充类', paymentMethod: 'Visa', time: '2026-11-07 10:02', priority: 'urgent', deliveryTime: '2026-11-07 10:12', deliveryStatus: '已履约（待回调确认）',
      elementValues: [
        { label: '充值账号', value: 'gzwenchuang@gmail.com' },
        { label: '区服', value: '美服 (US)', mappedValue: 'NA-01', hasMapping: true }
      ],
      timeline: tl('2026-11-07 10:02', ok(2, '订单确认', '2026-11-07 10:05', '供应商确认接单'), ok(3, '交付', '2026-11-07 10:12', '履约管理已完成充值，等待上游回调确认')) }),
    base({ id: 'PO20261106006', customer: '杭州云创科技', contact: '吴经理', phone: '138****5566', productName: 'WPS超级会员年卡', productCode: 'WPS-Y-01', productUnit: 99.00, qty: 30, currency: 'HKD', status: 'pending_complete', deliveryForm: '发码到邮箱', time: '2026-11-06 10:15', priority: 'normal', deliveryTime: '2026-11-06 10:40', deliveryStatus: '已交付',
      timeline: tl('2026-11-06 10:15', ok(2, '订单确认', '2026-11-06 10:18', '供应商确认接单'), ok(3, '交付', '2026-11-06 10:40', '卡密已上传并发送至采购方邮箱')) }),
    base({ id: 'PO20261105007', customer: '深圳优品科技', contact: '李经理', phone: '138****8888', productName: 'Steam礼品卡 $10 (US)', productCode: 'STM-US-10', productUnit: 9.50, qty: 5, currency: 'USD', status: 'completed', deliveryForm: '发码到邮箱', time: '2026-11-05 13:45', priority: 'low', deliveryTime: '2026-11-05 13:48', deliveryStatus: '已交付',
      timeline: tl('2026-11-05 13:45', ok(2, '订单确认', '2026-11-05 13:46', '供应商确认接单'), ok(3, '交付', '2026-11-05 13:48', '卡密已上传并发送至采购方邮箱'), ok(4, '订单完成', '2026-11-05 14:02', '采购方确认收货')) }),
    base({ id: 'PO20261105008', customer: '成都文创', contact: '赵总', phone: '136****4567', productName: '游戏点卡包', productCode: 'GAME-PK-01', productUnit: 42.00, qty: 60, currency: 'HKD', status: 'reallocate_pending', deliveryForm: '发码到邮箱', time: '2026-11-05 16:45', priority: 'normal', deliveryStatus: '已拒单',
      rejectReason: 'supply_paused', rejectDetail: '该面值暂停供货，预计下周恢复', refundResp: 'supplier',
      timeline: tl('2026-11-05 16:45', err(2, '订单确认', '2026-11-05 16:50', '供应商拒单（暂停供货（暂不可售））：该面值暂停供货，预计下周恢复，已退回平台重新分配')) }),
    base({ id: 'PO20261104009', customer: '天津极速电商', customerType: '商户', contact: '周老板', phone: '133****8989', productName: 'iTunes礼品卡 $10 (US)', productCode: 'IT-US-10', productUnit: 9.60, qty: 12, currency: 'USD', status: 'fulfill_failed', deliveryForm: '发码到邮箱', time: '2026-11-04 08:50', priority: 'normal', deliveryTime: '2026-11-04 08:55', deliveryStatus: '已交付（异常）',
      timeline: tl('2026-11-04 08:50', ok(2, '订单确认', '2026-11-04 08:52', '供应商确认接单'), err(3, '交付', '2026-11-04 08:55', '卡密已发送，但采购方反馈无法兑换，进入售后处理'), { step: 4, name: '订单完成', time: '—', status: 'pending', desc: '等待售后处理结果' }) }),
    base({ id: 'PO20261103010', customer: '武汉科技', contact: '钱经理', phone: '131****2468', productName: '加油充值券', productCode: 'FUEL-100', productUnit: 92.00, qty: 100, currency: 'HKD', status: 'completed_abnormal', deliveryForm: '发码到邮箱', time: '2026-11-03 11:00', priority: 'low', deliveryTime: '2026-11-03 11:20', deliveryStatus: '已交付（异常）',
      timeline: tl('2026-11-03 11:00', ok(2, '订单确认', '2026-11-03 11:02', '供应商确认接单'), err(3, '交付', '2026-11-03 11:20', '部分卡密无法兑换，已补发'), ok(4, '订单完成', '2026-11-04 15:00', '售后处理完结（异常完成）')) }),
    base({ id: 'PO20261102011', customer: '重庆电商', contact: '冯主管', phone: '132****1357', productName: 'PSN充值卡 $20 (US)', productCode: 'PSN-US-20', productUnit: 19.20, qty: 3, currency: 'USD', status: 'cancelled', deliveryForm: '发码到邮箱', type: '企业采购', paymentMethod: '—', time: '2026-11-02 09:36', priority: 'low', deliveryStatus: '已取消',
      timeline: tl('2026-11-02 09:36', { step: 2, name: '订单确认', time: '—', status: 'pending', desc: '订单已取消，未执行确认' }, { step: 3, name: '交付', time: '—', status: 'pending', desc: '订单已取消' }, ok(4, '订单完成', '2026-11-02 09:40', '采购方取消订单，已退款')) }),
    base({ id: 'PO20261101012', customer: '苏州网络', contact: '何经理', phone: '134****9753', productName: 'WPS超级会员年卡', productCode: 'WPS-Y-01', productUnit: 99.00, qty: 15, currency: 'HKD', status: 'refunding', deliveryForm: '发码到邮箱', time: '2026-11-01 10:22', priority: 'normal', deliveryTime: '2026-11-01 10:30', deliveryStatus: '已交付（异常）',
      timeline: tl('2026-11-01 10:22', ok(2, '订单确认', '2026-11-01 10:24', '供应商确认接单'), err(3, '交付', '2026-11-01 10:30', '卡密无效，采购方申请退款'), { step: 4, name: '订单完成', time: '—', status: 'pending', desc: '退款处理中' }) }),
    base({ id: 'PO20261031013', customer: '厦门海豚数码', contact: '林经理', phone: '137****8642', productName: 'Razer Gold 60点券', productCode: 'RZ-60', productUnit: 6.00, qty: 30, currency: 'USD', status: 'refunded', deliveryForm: '直充类', time: '2026-10-31 08:45', priority: 'normal', deliveryTime: '2026-10-31 09:00', deliveryStatus: '充值失败',
      elementValues: [{ label: '充值账号', value: 'xm_dolphin@qq.com' }],
      timeline: tl('2026-10-31 08:45', ok(2, '订单确认', '2026-10-31 08:47', '供应商确认接单'), err(3, '交付', '2026-10-31 09:00', '充值失败'), ok(4, '订单完成', '2026-11-01 10:00', '已全额退款')) }),
    base({ id: 'PO20261109014', customer: '西安云帆', contact: '黄经理', phone: '135****3579', productName: '视频VIP年卡', productCode: 'VIP-Y-01', productUnit: 168.00, qty: 20, currency: 'HKD', status: 'unassigned', deliveryForm: '发码到邮箱', time: '2026-11-09 11:00', priority: 'normal', deliveryStatus: '待分配',
      timeline: tl('2026-11-09 11:00') }),
    /* —— SUP003 G2A Global Digital Marketplace —— */
    base({ id: 'PO20261109015', customer: '深圳前海科技', contact: '许经理', phone: '139****4411', productName: 'Steam Wallet Code 100 USD', productCode: 'RG-GFT-STEAM-US-100', productUnit: 96.00, qty: 4, currency: 'USD', status: 'pending_confirmation', deliveryForm: '发码到邮箱', type: '平台商城', paymentMethod: 'Stripe', time: '2026-11-09 10:40', priority: 'urgent', deliveryStatus: '待确认', timeline: tl('2026-11-09 10:40') }),
    base({ id: 'PO20261108016', customer: '上海盛飞科技', customerType: '商户', contact: '葛主管', phone: '136****7700', productName: 'Google Play Gift Code 100 USD', productCode: 'RG-GFT-GOOGLE-US-100', productUnit: 92.00, qty: 2, currency: 'USD', status: 'completed', deliveryForm: '发码到邮箱', paymentMethod: 'Visa', time: '2026-11-08 09:12', priority: 'normal', deliveryTime: '2026-11-08 09:15', deliveryStatus: '已交付',
      timeline: tl('2026-11-08 09:12', ok(2, '订单确认', '2026-11-08 09:13', '供应商确认接单'), ok(3, '交付', '2026-11-08 09:15', '卡密已上传并发送至采购方邮箱'), ok(4, '订单完成', '2026-11-08 10:00', '采购方确认收货')) }),
    /* —— SUP010 SEA Digital Hub Pte Ltd —— */
    base({ id: 'PO20261109017', customer: '新加坡乐玩工作室', contact: 'Tan Wei', phone: '+65 9123 ****', productName: 'Garena Shells 330 (SG)', productCode: 'SEA-DTU-GS-SG-330', productUnit: 8.60, qty: 20, currency: 'SGD', status: 'pending_confirmation', deliveryForm: '发码到邮箱', type: '平台商城', paymentMethod: 'PayPal', time: '2026-11-09 09:05', priority: 'normal', deliveryStatus: '待确认', timeline: tl('2026-11-09 09:05') }),
    base({ id: 'PO20261107018', customer: 'NovaTech Solutions', contact: 'Ryan Cooper', phone: '138****0008', productName: 'PUBG UC 600 (MY)', productCode: 'SEA-DTU-PUBG-MY-600', productUnit: 19.80, qty: 50, currency: 'MYR', status: 'assigned', deliveryForm: '发码到邮箱', type: '企业采购', time: '2026-11-07 14:30', priority: 'normal', deliveryStatus: '待履约',
      timeline: tl('2026-11-07 14:30', ok(2, '订单确认', '2026-11-07 14:35', '供应商确认接单'), { step: 3, name: '交付', time: '—', status: 'pending', desc: '等待上传卡密' }) })
  ];
  SEED.filter(function (o) { return o.id === 'PO20261109014'; })[0].timeline[0].desc = '订单已生成，等待平台分配';

  function clone(x) { return JSON.parse(JSON.stringify(x)); }

  var cache = null;
  function load() {
    if (cache) return cache;
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) {
          // 旧缓存兼容迁移：补齐寻址字段（不覆盖已有值）
          var miss = parsed.some(function (o) { return o && (o.merchantId === undefined || !o.supplierId); });
          parsed.forEach(applyRoute);
          /* 新增种子（如其他供应商的订单）并入旧缓存：按 id 追加，不覆盖已有记录 */
          var have = {}; parsed.forEach(function (o) { if (o) have[o.id] = 1; });
          SEED.forEach(function (o) { if (!have[o.id]) { parsed.push(clone(o)); miss = true; } });
          cache = parsed;
          if (miss) save();
          return cache;
        }
      }
    } catch (e) { /* 存储不可用或数据损坏：退回种子 */ }
    cache = clone(SEED);
    return cache;
  }
  function save() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(cache)); } catch (e) { /* 忽略：仅内存生效 */ }
  }

  function curSym(c) { return c === 'HKD' ? 'HK$' : (c === 'USD' ? '$' : (c === 'EUR' ? '€' : (c ? c + ' ' : ''))); }
  function parseTime(s) {
    var t = new Date(String(s || '').replace(/-/g, '/'));
    return isNaN(t.getTime()) ? null : t;
  }
  // 超时判定：待确认超 30 分钟；待履约自确认接单起超 24 小时（确认时间缺失按下单时间）
  function isOvertime(o, now) {
    if (!o) return false;
    now = now || Date.now();
    // 履约时限 = 24h + 平台批准的延期小时数（D-11：admin/fulfillment-monitor.html?tab=extend 通过后回写 extendedHours）
    var limit = o.status === 'pending_confirmation' ? SLA.confirmMin : (o.status === 'assigned' ? SLA.fulfillMin + (Number(o.extendedHours) || 0) * 60 : 0);
    if (!limit) return false;
    var baseTime = o.time;
    if (o.status === 'assigned' && o.timeline && o.timeline[1] && o.timeline[1].status === 'done') baseTime = o.timeline[1].time;
    var t = parseTime(baseTime);
    return !!t && (now - t.getTime()) / 60000 > limit;
  }
  // 履约截止时间（待履约起算：确认接单时间，缺失按下单时间；含已批准延期）
  function fulfillDeadline(o) {
    if (!o) return '';
    var baseTime = (o.timeline && o.timeline[1] && o.timeline[1].status === 'done') ? o.timeline[1].time : o.time;
    var t = parseTime(baseTime);
    if (!t) return '';
    var d = new Date(t.getTime() + (SLA.fulfillMin + (Number(o.extendedHours) || 0) * 60) * 60000);
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function reasonLabel(v) {
    for (var i = 0; i < REJECT_REASONS.length; i++) if (REJECT_REASONS[i].value === v) return REJECT_REASONS[i].label;
    return v || '';
  }

  window.SupplierOrders = {
    STATUS_MAP: STATUS_MAP,
    PRIORITY_MAP: PRIORITY_MAP,
    REJECT_REASONS: REJECT_REASONS,
    SLA: SLA,
    list: function () { return load(); },
    /* 当前供应商身份的订单（供应商端列表用）：sid 缺省取注册表 FSR.currentId()，未加载注册表时为 SUP015 */
    mine: function (sid) {
      sid = sid || (window.FSR ? FSR.currentId() : 'SUP015');
      return load().filter(function (o) { return o.supplierId === sid; });
    },
    /* 订单是否属于当前供应商（详情页越权防护） */
    isMine: function (o, sid) { sid = sid || (window.FSR ? FSR.currentId() : 'SUP015'); return !!o && o.supplierId === sid; },
    get: function (id) {
      var l = load();
      for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i];
      return null;
    },
    update: function (id, patch) {
      var o = this.get(id);
      if (!o) return null;
      for (var k in patch) if (Object.prototype.hasOwnProperty.call(patch, k)) o[k] = patch[k];
      save();
      return o;
    },
    reset: function () { cache = clone(SEED); save(); return cache; },
    /* 其他标签页（平台端审批延期 / 重新分配）写入后重新读取 */
    reload: function () { cache = null; return load(); },
    curSym: curSym,
    isOvertime: isOvertime,
    fulfillDeadline: fulfillDeadline,
    reasonLabel: reasonLabel,
    statusLabel: function (code) { return (STATUS_MAP[code] || { label: code }).label; }
  };
})();
