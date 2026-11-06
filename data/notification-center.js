/* ══════════════════════════════════════════════════════════════════════════
   FuloMa 通知中台（跨端统一触达）window.FuloMaNotify / window.FN
   ──────────────────────────────────────────────────────────────────────────
   唯一口径基准（2026-11-06）：见《通知域审查与改造规范》§3 与
   01-PRD/01-平台端/11-系统管理/07-通知中台与跨端触达契约.md

   · 5 端 scope：platform / merchant / enterprise / supplier / consumer
   · 5 用户渠道：inapp / email / sms / push / tg（webhook 为系统回调，已剔除）
   · 5 主类：order / fund / aftersale / system / risk（各端子类存 subType）
   · 两层状态机：发送态 scheduled→pending→sent / failed→retry(≤3)→dead_letter
                 接收态 unread ⇄ read → deleted
   · inapp 兜底必达；渠道降级、免打扰顺延、幂等、失败补偿、业务不阻塞
   ══════════════════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  var KEY = 'fuloma:notify:v1';
  var VERSION = 1;

  var SCOPES = [
    { k: 'platform', n: '平台端' },
    { k: 'merchant', n: '商户端' },
    { k: 'enterprise', n: '企业端' },
    { k: 'supplier', n: '供应商端' },
    { k: 'consumer', n: '消费端' }
  ];
  var CHANNELS = [
    { k: 'inapp', n: '站内信' }, { k: 'email', n: '邮件' }, { k: 'sms', n: '短信' },
    { k: 'push', n: 'APP 推送' }, { k: 'tg', n: 'Telegram' }
  ];
  var CATEGORIES = [
    { k: 'order', n: '订单与履约' }, { k: 'fund', n: '资金与结算' },
    { k: 'aftersale', n: '售后与工单' }, { k: 'system', n: '系统与公告' },
    { k: 'risk', n: '风控与预警' }
  ];
  /* 端内历史子类 → 统一主类 */
  var SUBTYPE_MAP = {
    platform: { '系统通知': 'system', '风控告警': 'risk', '订单通知': 'order', '营销通知': 'system', '结算通知': 'fund' },
    merchant: { order: 'order', fund: 'fund', aftersale: 'aftersale', system: 'system', balance_alert: 'risk' },
    enterprise: { system: 'system', business: 'order', finance: 'fund' },
    supplier: { order: 'order', inventory: 'order', payment: 'fund', alert: 'aftersale', system: 'system' },
    consumer: { order: 'order', pay: 'order', refund: 'order', reward: 'system', invite: 'system', system: 'system' }
  };
  var COMMON_VARS = [
    'order_no', 'amount', 'settlement_no', 'supplier_name', 'user_name', 'site_name',
    'link', 'refund_no', 'withdraw_no', 'balance', 'threshold', 'risk_type', 'reason',
    'member_level', 'ref_no', 'count', 'time', 'product_name', 'template_name'
  ];

  /* ── 22 个统一事件：c=编码 n=名称 src=触发源 targets=接收端 cat=主类
        ch=默认渠道 tpl=模版码 pri=优先级 jump=各端落地页 vars=变量白名单 ── */
  var EVENTS = [
    { c: 'order.paid', n: '订单支付成功', src: '订单中心', targets: ['consumer', 'merchant', 'supplier'], cat: 'order', ch: ['inapp', 'push'], tpl: 'order_paid', pri: 'normal', vars: ['order_no', 'amount'], jump: { consumer: 'orders.html', merchant: 'mall-orders.html', supplier: 'fulfillment.html' }, t: { zh: '订单 {{order_no}} 支付成功', en: 'Order {{order_no}} paid' }, b: { zh: '您的订单 {{order_no}} 已支付 {{amount}}，我们将尽快为您履约。', en: 'Your order {{order_no}} paid {{amount}}.' } },
    { c: 'order.fulfilled', n: '订单履约完成', src: '履约中心', targets: ['consumer', 'merchant'], cat: 'order', ch: ['inapp', 'push'], tpl: 'order_fulfilled', pri: 'normal', vars: ['order_no'], jump: { consumer: 'orders.html', merchant: 'mall-orders.html' }, t: { zh: '订单 {{order_no}} 已履约完成', en: 'Order {{order_no}} fulfilled' }, b: { zh: '订单 {{order_no}} 已完成履约，卡密/权益已发放，请查收。', en: 'Order {{order_no}} fulfilled.' } },
    { c: 'order.fulfill_failed', n: '履约/发放失败', src: '履约中心', targets: ['merchant', 'supplier', 'platform'], cat: 'risk', ch: ['inapp', 'email'], tpl: 'order_fulfill_failed', pri: 'urgent', vars: ['order_no', 'reason'], jump: { merchant: 'mall-orders.html', supplier: 'fulfillment.html', platform: 'dashboard.html' }, t: { zh: '订单 {{order_no}} 履约失败', en: 'Order {{order_no}} fulfillment failed' }, b: { zh: '订单 {{order_no}} 履约失败，原因：{{reason}}，已进入自动重试队列。', en: 'Order {{order_no}} failed: {{reason}}.' } },
    { c: 'order.pay_timeout', n: '待支付订单即将超时', src: '订单中心', targets: ['merchant', 'consumer'], cat: 'order', ch: ['inapp', 'push'], tpl: 'order_pay_timeout', pri: 'normal', vars: ['count', 'order_no'], jump: { merchant: 'mall-orders.html', consumer: 'orders.html' }, t: { zh: '{{count}} 笔待支付订单即将超时', en: '{{count}} unpaid orders expiring' }, b: { zh: '{{count}} 笔待支付订单即将超时关闭（含 {{order_no}}），可发送催付提醒。', en: '{{count}} unpaid orders will expire.' } },
    { c: 'order.refunded', n: '退款完成', src: '售后中心', targets: ['consumer', 'merchant'], cat: 'fund', ch: ['inapp', 'email'], tpl: 'order_refunded', pri: 'normal', vars: ['refund_no', 'amount'], jump: { consumer: 'orders.html', merchant: 'after-sales-review.html' }, t: { zh: '退款 {{refund_no}} 已完成', en: 'Refund {{refund_no}} completed' }, b: { zh: '退款单 {{refund_no}} 金额 {{amount}} 已原路退回，请查收。', en: 'Refund {{refund_no}} of {{amount}} returned.' } },
    { c: 'aftersale.apply', n: '售后申请待审核', src: '售后中心', targets: ['merchant', 'consumer'], cat: 'aftersale', ch: ['inapp'], tpl: 'aftersale_apply', pri: 'normal', vars: ['ref_no'], jump: { merchant: 'after-sales-review.html', consumer: 'aftersale.html' }, t: { zh: '售后工单 {{ref_no}} 待审核', en: 'After-sale ticket {{ref_no}} pending' }, b: { zh: '售后工单 {{ref_no}} 已提交，将在 24 小时内处理。', en: 'Ticket {{ref_no}} submitted.' } },
    { c: 'aftersale.rejected', n: '售后申请已驳回', src: '售后中心', targets: ['consumer', 'merchant'], cat: 'aftersale', ch: ['inapp', 'email'], tpl: 'aftersale_rejected', pri: 'normal', vars: ['ref_no', 'reason'], jump: { consumer: 'aftersale.html', merchant: 'after-sales-review.html' }, t: { zh: '售后工单 {{ref_no}} 已驳回', en: 'Ticket {{ref_no}} rejected' }, b: { zh: '工单 {{ref_no}} 驳回原因：{{reason}}，已通过站内信告知。', en: 'Ticket {{ref_no}} rejected: {{reason}}.' } },
    { c: 'aftersale.overdue', n: '售后工单积压预警', src: '售后中心', targets: ['merchant', 'platform'], cat: 'risk', ch: ['inapp', 'email'], tpl: 'aftersale_overdue', pri: 'urgent', vars: ['count'], jump: { merchant: 'after-sales-review.html', platform: 'dashboard.html' }, t: { zh: '{{count}} 笔售后工单超时未处理', en: '{{count}} overdue tickets' }, b: { zh: '待审核工单积压 {{count}} 笔，超时将影响店铺服务评分。', en: '{{count}} tickets overdue.' } },
    { c: 'settlement.bill_created', n: '结算账单待出账', src: '财务结算', targets: ['merchant', 'supplier', 'platform'], cat: 'fund', ch: ['inapp', 'email'], tpl: 'settlement_bill_created', pri: 'normal', vars: ['settlement_no', 'amount'], jump: { merchant: 'reconciliation.html', supplier: 'wallet.html', platform: 'dashboard.html' }, t: { zh: '结算单 {{settlement_no}} 待出账', en: 'Settlement {{settlement_no}} pending' }, b: { zh: '结算单 {{settlement_no}} 金额 {{amount}} 已生成，请核对；线上仅审核与标记，款项线下公对公结算。', en: 'Settlement {{settlement_no}} for {{amount}} created.' } },
    { c: 'settlement.paid', n: '结算已打款（标记）', src: '财务结算', targets: ['merchant', 'supplier', 'platform'], cat: 'fund', ch: ['inapp', 'email'], tpl: 'settlement_paid', pri: 'normal', vars: ['settlement_no', 'amount'], jump: { merchant: 'reconciliation.html', supplier: 'wallet.html', platform: 'dashboard.html' }, t: { zh: '结算单 {{settlement_no}} 已打款', en: 'Settlement {{settlement_no}} paid' }, b: { zh: '结算单 {{settlement_no}} 已完成线下打款并标记，金额 {{amount}}。', en: 'Settlement {{settlement_no}} paid {{amount}}.' } },
    { c: 'withdraw.submitted', n: '提现申请已提交', src: '提现业务', targets: ['merchant', 'platform'], cat: 'fund', ch: ['inapp'], tpl: 'withdraw_submitted', pri: 'normal', vars: ['withdraw_no', 'amount'], jump: { merchant: 'withdraw-review.html', platform: 'dashboard.html' }, t: { zh: '提现单 {{withdraw_no}} 待审核', en: 'Withdrawal {{withdraw_no}} pending' }, b: { zh: '提现单 {{withdraw_no}} 金额 {{amount}} 已提交，等待初审。', en: 'Withdrawal {{withdraw_no}} submitted.' } },
    { c: 'withdraw.approved', n: '提现审核通过', src: '提现业务', targets: ['consumer', 'merchant'], cat: 'fund', ch: ['inapp', 'push'], tpl: 'withdraw_approved', pri: 'normal', vars: ['withdraw_no', 'amount'], jump: { consumer: 'balance.html', merchant: 'withdraw-review.html' }, t: { zh: '提现 {{withdraw_no}} 已通过', en: 'Withdrawal {{withdraw_no}} approved' }, b: { zh: '提现单 {{withdraw_no}} 金额 {{amount}} 审核通过，待线下打款。', en: 'Withdrawal {{withdraw_no}} approved.' } },
    { c: 'withdraw.rejected', n: '提现申请被驳回', src: '提现业务', targets: ['consumer'], cat: 'fund', ch: ['inapp', 'email'], tpl: 'withdraw_rejected', pri: 'normal', vars: ['withdraw_no', 'reason'], jump: { consumer: 'balance.html' }, t: { zh: '提现 {{withdraw_no}} 被驳回', en: 'Withdrawal {{withdraw_no}} rejected' }, b: { zh: '提现单 {{withdraw_no}} 驳回原因：{{reason}}，金额已解冻。', en: 'Withdrawal {{withdraw_no}} rejected: {{reason}}.' } },
    { c: 'balance.alert', n: '余额低于预警阈值', src: '资金账户', targets: ['merchant', 'enterprise', 'platform'], cat: 'risk', ch: ['inapp', 'email'], tpl: 'balance_alert', pri: 'urgent', vars: ['balance', 'threshold'], jump: { merchant: 'fund-account.html', enterprise: 'wallet-recharge.html', platform: 'dashboard.html' }, t: { zh: '账户余额低于预警阈值', en: 'Low balance alert' }, b: { zh: '当前余额 {{balance}} 低于预警阈值 {{threshold}}，请及时充值。', en: 'Balance {{balance}} below {{threshold}}.' } },
    { c: 'risk.channel_degraded', n: '支付渠道降级/恢复', src: '支付路由', targets: ['merchant', 'platform'], cat: 'risk', ch: ['inapp', 'tg'], tpl: 'risk_channel_degraded', pri: 'urgent', vars: ['risk_type'], jump: { merchant: 'payment-settings.html', platform: 'dashboard.html' }, t: { zh: '支付渠道状态变更', en: 'Payment channel changed' }, b: { zh: '{{risk_type}}，已按路由矩阵自动切换，恢复后将通知。', en: '{{risk_type}}.' } },
    { c: 'supplier.circuit_break', n: '供应商熔断触发', src: '供应商管理', targets: ['supplier', 'platform'], cat: 'risk', ch: ['inapp', 'email'], tpl: 'supplier_circuit_break', pri: 'urgent', vars: ['supplier_name', 'reason'], jump: { supplier: 'dashboard.html', platform: 'dashboard.html' }, t: { zh: '{{supplier_name}} 已触发熔断', en: '{{supplier_name}} circuit-broken' }, b: { zh: '供应商 {{supplier_name}} 触发熔断：{{reason}}，订单分配已降权。', en: '{{supplier_name}} circuit-broken: {{reason}}.' } },
    { c: 'inventory.low', n: '库存预警', src: '库存管理', targets: ['supplier', 'platform'], cat: 'risk', ch: ['inapp', 'email'], tpl: 'inventory_low', pri: 'urgent', vars: ['product_name', 'count'], jump: { supplier: 'products.html', platform: 'dashboard.html' }, t: { zh: '{{product_name}} 库存不足', en: '{{product_name}} low stock' }, b: { zh: '商品 {{product_name}} 可用库存仅剩 {{count}}，请及时补货。', en: '{{product_name}} has only {{count}} left.' } },
    { c: 'distribution.delivered', n: '权益/卡密发放完成', src: '发放工具', targets: ['consumer', 'enterprise'], cat: 'order', ch: ['inapp', 'email', 'push'], tpl: 'distribution_delivered', pri: 'normal', vars: ['ref_no', 'product_name'], jump: { consumer: 'use-management.html', enterprise: 'email-distribution.html' }, t: { zh: '{{product_name}} 已发放', en: '{{product_name}} delivered' }, b: { zh: '发放批次 {{ref_no}} 的 {{product_name}} 已发放，请前往查看使用码。', en: '{{product_name}} delivered in {{ref_no}}.' } },
    { c: 'member.level_changed', n: '会员等级变更', src: '会员管理', targets: ['consumer', 'merchant'], cat: 'system', ch: ['inapp', 'push'], tpl: 'member_level_changed', pri: 'normal', vars: ['member_level'], jump: { consumer: 'profile.html', merchant: 'member-management.html' }, t: { zh: '会员等级已调整为 {{member_level}}', en: 'Member level: {{member_level}}' }, b: { zh: '您的会员等级已调整为 {{member_level}}，权益已同步生效。', en: 'Your level is now {{member_level}}.' } },
    { c: 'agent.applied', n: '代理申请待审核', src: '代理中心', targets: ['merchant', 'consumer'], cat: 'system', ch: ['inapp'], tpl: 'agent_applied', pri: 'normal', vars: ['ref_no'], jump: { merchant: 'agent-review.html', consumer: 'agent-center.html' }, t: { zh: '代理申请 {{ref_no}} 待审核', en: 'Agent application {{ref_no}} pending' }, b: { zh: '代理申请 {{ref_no}} 已提交，审核结果将通过站内信与邮件通知。', en: 'Application {{ref_no}} submitted.' } },
    { c: 'system.announcement', n: '平台公告/规则调整', src: '平台运营', targets: ['platform', 'merchant', 'enterprise', 'supplier', 'consumer'], cat: 'system', ch: ['inapp', 'email'], tpl: 'system_announcement', pri: 'normal', vars: ['ref_no'], jump: { platform: 'dashboard.html', merchant: 'dashboard.html', enterprise: 'dashboard.html', supplier: 'dashboard.html', consumer: 'index.html' }, t: { zh: '平台公告：{{ref_no}}', en: 'Announcement: {{ref_no}}' }, b: { zh: '平台公告 {{ref_no}} 已发布，请登录各端通知中心查看详情。', en: 'Announcement {{ref_no}} published.' } },
    { c: 'auth.result', n: '审核结果通知（授权/供货变更）', src: '审核中心', targets: ['merchant', 'supplier'], cat: 'system', ch: ['inapp', 'email'], tpl: 'auth_result', pri: 'normal', vars: ['ref_no', 'reason'], jump: { merchant: 'auth-products.html', supplier: 'products.html' }, t: { zh: '审核单 {{ref_no}} 已出结果', en: 'Review {{ref_no}} decided' }, b: { zh: '审核单 {{ref_no}} 结果已出：{{reason}}，请前往查看。', en: 'Review {{ref_no}}: {{reason}}.' } }
  ];

  var DEMO_VARS = {
    order_no: 'MO20261106001', amount: '$168.00', settlement_no: 'JS202611001',
    supplier_name: '星河数字', user_name: '张经理', site_name: '香港站', link: 'dashboard.html',
    refund_no: 'RF20261106001', withdraw_no: 'WD20261106001', balance: '$4,286.50',
    threshold: '$5,000.00', risk_type: '畅捷支付成功率下降，已切换备用路由', reason: '接口超时',
    member_level: '黄金会员', ref_no: 'NC20261106001', count: '5',
    time: '2026-11-06 10:00', product_name: 'Steam 礼品卡 $50 (US)', template_name: '节日营销模版'
  };

  /* ── 持久化 ── */
  var memory = null;
  function read() {
    try {
      var raw = global.localStorage && global.localStorage.getItem(KEY);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && o.version === VERSION && o.messages) return ensureShape(o);
      }
    } catch (e) { /* file:// 或隐私模式下退化为内存态 */ }
    return ensureShape(memory || (memory = blank()));
  }
  function write(db) {
    memory = db;
    try { if (global.localStorage) global.localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { }
    changed();
  }
  /* 6 个渠道（5 用户触达 + 1 系统对接）的默认配置档案 */
  function defaultChannelProfiles() {
    return {
      inapp: { provider: '平台内置', retentionDays: 90, unreadLimit: 500, collapseEnabled: '开启' },
      email: { provider: 'SMTP', host: 'smtp.fuloma.com', port: '465', user: 'noreply@fuloma.com',
        password: '', fromName: 'FuloMax 平台', secure: 'SSL', dailyQuota: 5000, timeout: 10, testTo: 'ops@fuloma.com' },
      sms: { provider: 'Twilio', apiKey: '', apiSecret: '', senderId: 'FULOMA', templateId: '',
        dailyQuota: 2000, sendWindow: '09:00-21:00', testTo: '' },
      push: { provider: 'FCM', appId: '', appKey: '', bundleId: 'com.fulomax.app',
        clickAction: 'dashboard.html', dailyQuota: 20000, testTo: '' },
      tg: { provider: 'Telegram Bot API', botToken: '', botUsername: '', chatId: '', proxyUrl: '',
        dailyQuota: 3000, testTo: '' },
      webhook: { provider: 'HTTPS 回调', endpoint: '', secret: '', signAlgo: 'HMAC-SHA256',
        timeout: 5, maxRetry: 3, ipWhitelist: '', subscribedEvents: 'order.paid,settlement.paid' }
    };
  }
  function defaultPolicy() {
    return { maxRetry: 3, fallback: 'inapp', deadLetterAlertTo: 'ops@fuloma.com', deadLetterSlaHours: 24 };
  }
  /* 老版本 localStorage 数据字段级迁移，避免升级后配置丢失 */
  function ensureShape(db) {
    var defs = defaultChannelProfiles();
    if (!db.channelProfiles) db.channelProfiles = defs;
    else Object.keys(defs).forEach(function (k) { if (!db.channelProfiles[k]) db.channelProfiles[k] = defs[k]; });
    if (!db.policy) db.policy = defaultPolicy();
    if (db.channelConfig.webhook === undefined) db.channelConfig.webhook = false;
    if (!db.channelConfig.smtp) db.channelConfig.smtp = {
      host: defs.email.host, port: defs.email.port, user: defs.email.user, secure: defs.email.secure
    };
    return db;
  }
  function blank() {
    var subs = {}, cfg = {};
    SCOPES.forEach(function (s) { subs[s.k] = {}; cfg[s.k] = { push: true }; });
    return {
      version: VERSION, seq: 1000, messages: [], outbox: [], templates: buildTemplates(),
      subscriptions: subs, scopeConfig: cfg,
      channelConfig: { inapp: true, email: true, sms: true, push: true, tg: true, webhook: false,
        smtp: { host: 'smtp.fuloma.com', port: '465', user: 'noreply@fuloma.com', secure: 'SSL' } },
      channelProfiles: defaultChannelProfiles(), policy: defaultPolicy(),
      dnd: { enabled: true, from: '22:00', to: '08:00' }, retentionDays: 90,
      manualSeq: 0
    };
  }
  function buildTemplates() {
    var arr = EVENTS.map(function (ev) {
      return {
        id: ev.tpl, code: ev.tpl, name: ev.n, channel: ev.ch[0], langKey: 'notify.' + ev.c,
        event: ev.c, status: '已发布', updated: '2026-11-06 09:00', vars: ev.vars.map(function (v) { return '{{' + v + '}}'; }),
        allowedVars: ev.vars.slice(),
        titles: { 'zh-CN': ev.t.zh, 'en-US': ev.t.en },
        contents: { 'zh-CN': ev.b.zh, 'en-US': ev.b.en }
      };
    });
    /* 两条无事件绑定的演示态模版，用于展示草稿/已停用状态机 */
    arr.push({ id: 'risk_alert', code: 'risk_alert', name: '风控告警（待定稿）', channel: '站内信', langKey: 'notify.risk.alert', event: '', status: '草稿', updated: '2026-11-05 14:00', vars: ['{{risk_type}}'], allowedVars: ['risk_type'], titles: { 'zh-CN': '风控告警', 'en-US': 'Risk Alert' }, contents: { 'zh-CN': '检测到 {{risk_type}} 风险，请及时处理。', 'en-US': 'Risk {{risk_type}} detected.' } });
    arr.push({ id: 'marketing_campaign', code: 'marketing_campaign', name: '营销活动通知（已停用）', channel: '站内信', langKey: 'notify.marketing.campaign', event: '', status: '已停用', updated: '2026-11-04 10:00', vars: [], allowedVars: [], titles: { 'zh-CN': '营销活动通知', 'en-US': 'Campaign' }, contents: { 'zh-CN': '新活动已上线。', 'en-US': 'New campaign launched.' } });
    return arr;
  }
  function changed() {
    try { global.dispatchEvent(new CustomEvent('fuloma:notify:change')); } catch (e) { }
  }

  /* ── 工具 ── */
  function now() {
    var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function stamp(s) { return String(s || '').slice(0, 16).replace('T', ' '); }
  function dayOf(s) { return String(s || '').slice(0, 10); }
  function nextId(db, prefix) { db.seq += 1; return prefix + db.seq; }
  function scopeName(k) { for (var i = 0; i < SCOPES.length; i++) if (SCOPES[i].k === k) return SCOPES[i].n; return k; }
  /* 系统对接渠道不计入 5 值用户渠道，但渠道清单第 6 行需要展示名 */
  var DOCKING_CHANNEL_NAMES = { webhook: 'Webhook（系统对接）' };
  function channelName(k) {
    for (var i = 0; i < CHANNELS.length; i++) if (CHANNELS[i].k === k) return CHANNELS[i].n;
    return DOCKING_CHANNEL_NAMES[k] || k;
  }
  function categoryOf(scope, sub) {
    var m = SUBTYPE_MAP[scope] || {};
    return m[sub] || (CATEGORIES.some(function (c) { return c.k === sub; }) ? sub : 'system');
  }
  /* 统一主类 → 各端历史子类（新事件投递到端收件箱时保持端内筛选可用） */
  var CATEGORY_TO_SUB = {
    platform:  { order: '订单通知', fund: '结算通知', aftersale: '系统通知', system: '系统通知', risk: '风控告警' },
    merchant:  { order: 'order', fund: 'fund', aftersale: 'aftersale', system: 'system', risk: 'system' },
    enterprise:{ order: 'business', fund: 'finance', aftersale: 'business', system: 'system', risk: 'system' },
    supplier:  { order: 'order', fund: 'payment', aftersale: 'alert', system: 'system', risk: 'alert' },
    consumer:  { order: 'order', fund: 'pay', aftersale: 'system', system: 'system', risk: 'system' }
  };
  function subTypeFor(scope, cat) {
    return (CATEGORY_TO_SUB[scope] || {})[cat] || 'system';
  }
  function eventOf(code) { for (var i = 0; i < EVENTS.length; i++) if (EVENTS[i].c === code) return EVENTS[i]; return null; }
  function templateOf(db, code) { for (var i = 0; i < db.templates.length; i++) if (db.templates[i].code === code) return db.templates[i]; return null; }
  function render(text, vars) {
    return String(text || '').replace(/\{\{([a-zA-Z_][a-zA-Z0-9_]*)\}\}/g, function (m, k) {
      return vars && vars[k] !== undefined && vars[k] !== null ? String(vars[k]) : m;
    });
  }
  /* 返回文本中未在白名单内登记的变量（含 {中文名} 单花括号旧写法） */
  function validateVars(text, allowed) {
    var bad = [], re = /\{\{\s*([^}]+?)\s*\}\}/g, m;
    while ((m = re.exec(String(text || '')))) { if (allowed.indexOf(m[1]) === -1) bad.push(m[1]); }
    var legacy = String(text || '').match(/\{[^{}]*[\u4e00-\u9fa5][^{}]*\}/g);
    if (legacy) bad = bad.concat(legacy);
    return bad;
  }
  function inDnd(db) {
    if (!db.dnd || !db.dnd.enabled) return false;
    var d = new Date(), cur = d.getHours() * 60 + d.getMinutes();
    var a = db.dnd.from.split(':'), b = db.dnd.to.split(':');
    var from = (+a[0]) * 60 + (+a[1]), to = (+b[0]) * 60 + (+b[1]);
    return from > to ? (cur >= from || cur < to) : (cur >= from && cur < to);
  }
  /* 视图别名：兼容各端页面原有的 read / cat / type / content / summary 字段 */
  function view(m) {
    return {
      id: m.id, eventCode: m.eventCode, templateCode: m.templateCode,
      category: m.category, subType: m.subType, cat: m.subType || m.category, type: m.subType || m.category,
      title: m.title, summary: m.summary, body: m.body, content: m.body,
      scope: m.scope, receiver: m.receiver, channels: m.channels || [], channelNames: (m.channels || []).map(channelName),
      sendStatus: m.sendStatus, status: m.sendStatus, readState: m.readState,
      read: m.readState === 'read', priority: m.priority, lang: m.lang,
      ref: m.ref || '', href: m.href || '', linkText: m.linkText || '',
      time: m.time, date: dayOf(m.time), sender: m.sender, failReason: m.failReason || '',
      retryCount: m.retryCount || 0, dedupKey: m.dedupKey, seed: !!m.seed,
      deferred: !!m.deferred, degraded: m.degraded || []
    };
  }
  function normalize(raw, scope) {
    var sub = raw.subType || raw.cat || raw.type || 'system';
    var cat = raw.category || categoryOf(scope, sub);
    var rs = raw.readState || (raw.read ? 'read' : 'unread');
    var t = stamp(raw.time || now());
    return {
      id: raw.id, eventCode: raw.eventCode || '', templateCode: raw.templateCode || '',
      category: cat, subType: sub, title: raw.title || '', summary: raw.summary || String(raw.body || raw.content || '').slice(0, 60),
      body: raw.body || raw.content || raw.summary || '', scope: scope,
      receiver: raw.receiver || scopeName(scope), channels: raw.channels || ['inapp'],
      sendStatus: raw.sendStatus || '已发送', readState: rs, priority: raw.priority || 'normal',
      lang: raw.lang || 'zh-CN', dedupKey: raw.dedupKey || '',
      ref: raw.ref || '', href: raw.href || '', linkText: raw.linkText || '',
      time: t, sender: raw.sender || '通知中台', failReason: raw.failReason || '',
      retryCount: raw.retryCount || 0, seed: !!raw.seed, deferred: !!raw.deferred,
      degraded: raw.degraded || []
    };
  }

  /* ── 发送台账（平台端通知管理列表直接消费） ── */
  function outboxView(o) {
    return {
      id: o.id, eventCode: o.eventCode, templateCode: o.templateCode,
      type: o.type, category: o.category, subtype: o.subtype,
      title: o.title, content: o.content, receiver: o.receiver, sender: o.sender,
      time: o.time, status: o.status, sendState: o.sendState,
      channels: o.channels || [], channelNames: (o.channels || []).map(channelName),
      read: o.read, failReason: o.failReason || '',
      retryCount: o.retryCount || 0, dedupKey: o.dedupKey, scopes: o.scopes || [],
      priority: o.priority, scheduledAt: o.scheduledAt || ''
    };
  }
  function pushOutbox(db, o) {
    db.outbox.unshift(o);
    if (db.outbox.length > 300) db.outbox.length = 300;
    return o;
  }
  function addOutbox(db, p) {
    var o = {
      id: nextId(db, 'OUT'), eventCode: p.eventCode || '', templateCode: p.templateCode || '',
      type: p.type || '系统通知', category: p.category || 'system', subtype: p.subtype || '',
      title: p.title, content: p.content, receiver: p.receiver || '全体', sender: p.sender || '通知中台',
      time: p.time || now(), status: p.status || '已发送', sendState: p.sendState || 'sent',
      channels: p.channels || ['inapp'], read: false, failReason: p.failReason || '',
      retryCount: 0, dedupKey: p.dedupKey || '', scopes: p.scopes || [],
      priority: p.priority || 'normal', scheduledAt: p.scheduledAt || ''
    };
    return pushOutbox(db, o);
  }

  /* ── 核心：事件触发（唯一写入链路） ── */
  function emit(eventCode, vars, opts) {
    var db = read(), ev = eventOf(eventCode), out = { ok: false, sent: [], failed: [], skipped: [], outbox: [] };
    if (!ev) { out.reason = '未知事件编码 ' + eventCode; return out; }
    opts = opts || {};
    vars = vars || {};
    var tpl = templateOf(db, ev.tpl);
    var missingVars = ev.vars.filter(function (v) { return vars[v] === undefined || vars[v] === null || vars[v] === ''; });
    var badVars = [];
    if (tpl) {
      badVars = validateVars(tpl.contents['zh-CN'], tpl.allowedVars)
        .concat(validateVars(tpl.contents['en-US'], tpl.allowedVars))
        .concat(validateVars(tpl.titles['zh-CN'], tpl.allowedVars));
    }
    var reject = '';
    if (tpl && tpl.status !== '已发布') reject = '模版 ' + ev.tpl + ' 未发布';
    else if (tpl && (!tpl.titles['zh-CN'] || !tpl.contents['zh-CN'] || !tpl.titles['en-US'] || !tpl.contents['en-US'])) reject = '模版缺少 zh-CN 或 en-US 版本';
    else if (badVars.length) reject = '变量未登记：' + badVars.join('、');
    else if (missingVars.length) reject = '缺少变量：' + missingVars.join('、');
    if (reject) {
      var fail = addOutbox(db, {
        eventCode: eventCode, templateCode: ev.tpl, title: ev.n, content: reject,
        type: '风控告警', category: 'risk', status: '发送失败', sendState: 'failed',
        failReason: '拒发 + 告警：' + reject, scopes: ev.targets, priority: ev.pri,
        receiver: ev.targets.map(scopeName).join('、')
      });
      write(db);
      out.reason = reject; out.outbox.push(outboxView(fail));
      return out;
    }
    var targets = opts.scopes || ev.targets;
    var ref = vars.ref_no || vars.order_no || vars.settlement_no || vars.refund_no || vars.withdraw_no || '';
    targets.forEach(function (scope) {
      var dedupKey = eventCode + '|' + ref + '|' + scope + '|' + (vars.user_name || 'all');
      var dup = db.messages.some(function (m) {
        return m.dedupKey === dedupKey && m.readState !== 'deleted' && dayOf(m.time) === dayOf(now());
      });
      if (dup) { out.skipped.push(scope); return; }

      var sub = (db.subscriptions[scope] || {})[eventCode] || ev.ch.slice();
      var allowed = ev.ch.filter(function (c) {
        return sub.indexOf(c) > -1 && db.channelConfig[c] !== false;
      });
      if (scope === 'consumer' && db.scopeConfig.consumer && !db.scopeConfig.consumer.push) {
        allowed = allowed.filter(function (c) { return c !== 'push'; });
      }
      /* inapp 兜底必达：任何事件必须投递站内信 */
      if (allowed.indexOf('inapp') === -1) {
        allowed.unshift('inapp');
      }
      var degraded = ev.ch.filter(function (c) { return sub.indexOf(c) > -1 && db.channelConfig[c] === false; });
      var dndDefer = scope === 'merchant' && ev.pri !== 'urgent' && inDnd(db);
      var jump = (ev.jump || {})[scope] || 'dashboard.html';
      var title = render(tpl ? tpl.titles['zh-CN'] : ev.t.zh, vars);
      var body = render(tpl ? tpl.contents['zh-CN'] : ev.b.zh, vars);
      var status = dndDefer ? '待发送' : (allowed.length ? '已发送' : '发送失败');
      var rec = addOutbox(db, {
        eventCode: eventCode, templateCode: tpl ? tpl.code : 'builtin',
        type: categoryLabel(ev.cat), category: ev.cat, subtype: eventCode,
        title: title, content: body, receiver: scopeName(scope),
        sender: ev.src, channels: allowed, scopes: [scope], priority: ev.pri,
        status: status, sendState: dndDefer ? 'pending' : (allowed.length ? 'sent' : 'failed'),
        failReason: allowed.length ? '' : '全部渠道不可用，滞留待发送待恢复补发',
        dedupKey: dedupKey, scheduledAt: dndDefer ? '免打扰时段结束后补发' : ''
      });
      out.outbox.push(outboxView(rec));
      if (dndDefer) { out.skipped.push(scope + '(免打扰顺延)'); return; }
      if (!allowed.length) { out.failed.push(scope); return; }
      var m = normalize({
        id: nextId(db, 'NC'), eventCode: eventCode, templateCode: tpl ? tpl.code : 'builtin',
        category: ev.cat, subType: subTypeFor(scope, ev.cat), title: title,
        summary: body.slice(0, 60), body: body, channels: allowed,
        sendStatus: status, readState: 'unread', priority: ev.pri,
        ref: ref, href: jump, linkText: '前往处理', dedupKey: dedupKey,
        receiver: scopeName(scope), sender: ev.src, degraded: degraded, time: now()
      }, scope);
      db.messages.unshift(m);
      out.sent.push(m.id);
    });
    write(db);
    out.ok = out.sent.length > 0;
    return out;
  }
  function categoryLabel(cat) {
    var map = { order: '订单通知', fund: '结算通知', aftersale: '售后通知', system: '系统通知', risk: '风控告警' };
    return map[cat] || '系统通知';
  }

  /* ── 人工新建通知（平台端） ── */
  function sendManual(p) {
    var db = read(), scopes = p.scopes && p.scopes.length ? p.scopes : SCOPES.map(function (s) { return s.k; });
    var CH_ALIAS = { '站内信': 'inapp', '邮件': 'email', '短信': 'sms', 'APP 推送': 'push', 'APP推送': 'push', '推送': 'push', 'Telegram': 'tg' };
    var ch = (p.channels && p.channels.length ? p.channels : ['inapp'])
      .map(function (c) { return CH_ALIAS[c] || c; })
      .filter(function (c) { return db.channelConfig[c] !== false; });
    if (ch.indexOf('inapp') === -1) ch.unshift('inapp');
    var scheduled = !!p.scheduledAt;
    var status = scheduled ? '待发送' : (ch.length ? '已发送' : '发送失败');
    var rec = addOutbox(db, {
      eventCode: 'manual.notice', templateCode: p.templateCode || '',
      type: p.type || '系统通知', category: p.category || 'system',
      title: p.title, content: p.content, receiver: p.receiver || scopes.map(scopeName).join('、'),
      sender: p.sender || '平台运营', channels: ch, scopes: scopes,
      status: status, sendState: scheduled ? 'scheduled' : (ch.length ? 'sent' : 'failed'),
      scheduledAt: p.scheduledAt || '', failReason: ch.length ? '' : '全部渠道不可用'
    });
    if (!scheduled && ch.length) {
      scopes.forEach(function (scope) {
        db.messages.unshift(normalize({
          id: nextId(db, 'NC'), eventCode: 'manual.notice', templateCode: p.templateCode || '',
          category: p.category || 'system', subType: subTypeFor(scope, p.category || 'system'), title: p.title,
          summary: String(p.content).slice(0, 60), body: p.content, channels: ch,
          sendStatus: status, readState: 'unread', priority: p.priority || 'normal',
          href: 'dashboard.html', linkText: '查看详情', receiver: scopeName(scope),
          sender: p.sender || '平台运营', time: now()
        }, scope));
      });
    }
    write(db);
    return outboxView(rec);
  }

  /* ── 失败补偿：补发待发送 / 重试失败 / 死信 ── */
  function deliverPending() {
    var db = read(), n = 0;
    db.outbox.forEach(function (o) {
      if (o.status !== '待发送' || !o.scopes || !o.scopes.length) return;
      var blocked = o.scopes.some(function (s) { return s === 'merchant' && inDnd(db) && o.priority !== 'urgent'; });
      if (blocked) return;
      var ch = (o.channels || []).filter(function (c) { return db.channelConfig[c] !== false; });
      if (ch.indexOf('inapp') === -1) ch.unshift('inapp');
      o.scopes.forEach(function (scope) {
        if (db.messages.some(function (m) { return m.dedupKey === o.dedupKey && m.scope === scope; })) return;
        db.messages.unshift(normalize({
          id: nextId(db, 'NC'), eventCode: o.eventCode, templateCode: o.templateCode,
          category: o.category, subType: subTypeFor(scope, o.category),
          title: o.title, summary: String(o.content).slice(0, 60), body: o.content,
          channels: ch, sendStatus: '已发送', readState: 'unread', priority: o.priority,
          href: 'dashboard.html', linkText: '查看详情', dedupKey: o.dedupKey,
          receiver: scopeName(scope), sender: o.sender, time: now()
        }, scope));
        n++;
      });
      o.status = '已发送'; o.sendState = 'sent'; o.scheduledAt = '';
    });
    if (n) write(db);
    return n;
  }
  function retry(id) {
    var db = read(), o = null;
    db.outbox.forEach(function (x) { if (x.id === id) o = x; });
    if (!o) return null;
    var ch = (o.channels || []).filter(function (c) { return db.channelConfig[c] !== false; });
    var maxRetry = (read().policy && +read().policy.maxRetry) || 3;
    o.retryCount = (o.retryCount || 0) + 1;
    if (!ch.length) {
      o.status = o.retryCount >= maxRetry ? '死信' : '发送失败';
      o.sendState = o.retryCount >= maxRetry ? 'dead_letter' : 'failed';
      o.failReason = o.retryCount >= maxRetry ? ('连续 ' + maxRetry + ' 次重试失败，转死信待人工处理') : '渠道仍不可用';
    } else {
      if (ch.indexOf('inapp') === -1) ch.unshift('inapp');
      (o.scopes || []).forEach(function (scope) {
        db.messages.unshift(normalize({
          id: nextId(db, 'NC'), eventCode: o.eventCode, templateCode: o.templateCode,
          category: o.category, subType: subTypeFor(scope, o.category), title: o.title, body: o.content,
          channels: ch, sendStatus: '已发送', readState: 'unread', priority: o.priority,
          href: 'dashboard.html', linkText: '查看详情', receiver: scopeName(scope),
          sender: o.sender, time: now()
        }, scope));
      });
      o.status = '已发送'; o.sendState = 'sent'; o.failReason = ''; o.channels = ch;
    }
    write(db);
    return outboxView(o);
  }

  /* ── 收件箱 CRUD ── */
  function findMessage(db, id) {
    for (var i = 0; i < db.messages.length; i++) if (String(db.messages[i].id) === String(id)) return db.messages[i];
    return null;
  }
  function list(scope, opts) {
    var db = read(); opts = opts || {};
    var arr = db.messages.filter(function (m) {
      if (m.scope !== scope || m.readState === 'deleted' || m.deferred) return false;
      if (opts.category && opts.category !== 'all' && m.category !== opts.category) return false;
      if (opts.subType && m.subType !== opts.subType) return false;
      if (opts.unreadOnly && m.readState !== 'unread') return false;
      if (opts.from && dayOf(m.time) < opts.from) return false;
      if (opts.to && dayOf(m.time) > opts.to) return false;
      if (opts.keyword) {
        var k = String(opts.keyword).toLowerCase();
        if ((m.title + ' ' + m.summary + ' ' + m.body + ' ' + m.ref).toLowerCase().indexOf(k) < 0) return false;
      }
      return true;
    });
    arr.sort(function (a, b) { return a.time < b.time ? 1 : (a.time > b.time ? -1 : 0); });
    return arr.map(view);
  }
  function get(id) { var m = findMessage(read(), id); return m ? view(m) : null; }
  function unread(scope, category) {
    return read().messages.filter(function (m) {
      return m.scope === scope && m.readState === 'unread' && !m.deferred &&
        (!category || category === 'all' || m.category === category);
    }).length;
  }
  function setReadState(id, state) {
    var db = read(), m = findMessage(db, id);
    if (!m) return false;
    m.readState = state; write(db); return true;
  }
  function markRead(id) { return setReadState(id, 'read'); }
  function markUnread(id) { return setReadState(id, 'unread'); }
  function remove(id) { return setReadState(id, 'deleted'); }
  function markAllRead(scope) {
    var db = read(), n = 0;
    db.messages.forEach(function (m) {
      if (m.scope === scope && m.readState === 'unread' && !m.deferred) { m.readState = 'read'; n++; }
    });
    if (n) write(db); return n;
  }
  function clearRead(scope) {
    var db = read(), n = 0;
    db.messages.forEach(function (m) {
      if (m.scope === scope && m.readState === 'read') { m.readState = 'deleted'; n++; }
    });
    if (n) write(db); return n;
  }
  function prune() {
    var db = read(), days = db.retentionDays || 90, cutoff = Date.now() - days * 86400000, n = 0;
    db.messages = db.messages.filter(function (m) {
      if (m.seed) return true; /* 演示基线种子不参与自动归档 */
      var t = new Date(String(m.time).replace(/-/g, '/')).getTime();
      if (m.readState === 'read' && t && t < cutoff) { n++; return false; }
      return true;
    });
    if (n) write(db); return n;
  }

  /* ── 种子导入（把各端原有演示数据迁入统一集合，幂等） ── */
  function importSeed(scope, arr, mapper) {
    var db = read(), n = 0;
    arr.forEach(function (raw) {
      var id = 'seed:' + scope + ':' + raw.id;
      if (findMessage(db, id)) return;
      var p = mapper ? mapper(raw) : raw;
      p.id = id; p.seed = true;
      db.messages.push(normalize(p, scope));
      n++;
    });
    if (n) write(db);
    return n;
  }
  function importOutboxSeed(arr) {
    var db = read(), n = 0;
    arr.forEach(function (raw) {
      if (db.outbox.some(function (o) { return o.id === 'seed:out:' + raw.id; })) return;
      var o = addOutbox(db, raw);
      ['subtype', 'scopes', 'priority', 'dedupKey', 'read', 'retryCount'].forEach(function (k) {
        if (raw[k] !== undefined) o[k] = raw[k];
      });
      o.id = 'seed:out:' + raw.id; n++;
    });
    if (n) write(db); return n;
  }

  /* ── 配置 / 订阅 / 模版 ── */
  function outbox(filter) {
    var db = read();
    return db.outbox.filter(filter || function () { return true; }).map(outboxView);
  }
  function removeOutbox(ids) {
    var db = read(), set = {};
    (ids || []).forEach(function (i) { set[String(i)] = true; });
    var before = db.outbox.length;
    db.outbox = db.outbox.filter(function (o) { return !set[String(o.id)]; });
    write(db); return before - db.outbox.length;
  }
  function sendNow(id) {
    var db = read(), o = null;
    db.outbox.forEach(function (x) { if (x.id === id) o = x; });
    if (!o) return null;
    o.status = '已发送'; o.sendState = 'sent'; o.scheduledAt = ''; o.failReason = '';
    (o.scopes || []).forEach(function (scope) {
      db.messages.unshift(normalize({
        id: nextId(db, 'NC'), eventCode: o.eventCode, templateCode: o.templateCode,
        category: o.category, subType: subTypeFor(scope, o.category), title: o.title, body: o.content,
        channels: o.channels, sendStatus: '已发送', readState: 'unread',
        href: 'dashboard.html', linkText: '查看详情', receiver: scopeName(scope),
        sender: o.sender, time: now()
      }, scope));
    });
    write(db); return outboxView(o);
  }
  function subscription(scope) {
    var db = read(), out = {};
    EVENTS.forEach(function (ev) {
      var s = db.subscriptions[scope] || {};
      out[ev.c] = s[ev.c] ? s[ev.c].slice() : ev.ch.slice();
    });
    return out;
  }
  function setSubscription(scope, eventCode, channels) {
    var db = read();
    if (!db.subscriptions[scope]) db.subscriptions[scope] = {};
    db.subscriptions[scope][eventCode] = (channels || []).slice();
    write(db); return db.subscriptions[scope][eventCode];
  }
  function replaceSubscriptions(scope, obj) {
    var db = read();
    db.subscriptions[scope] = obj || {}; write(db); return subscription(scope);
  }
  function channelConfig() { return JSON.parse(JSON.stringify(read().channelConfig)); }
  function setChannelConfig(cfg) {
    var db = read();
    Object.keys(cfg || {}).forEach(function (k) { db.channelConfig[k] = cfg[k]; });
    write(db); return channelConfig();
  }
  /* ── 渠道配置档案（平台端「通知渠道」列表页读写） ── */
  var CHANNEL_KEYS = ['inapp', 'email', 'sms', 'push', 'tg', 'webhook'];
  function channelProfiles() { return JSON.parse(JSON.stringify(read().channelProfiles)); }
  function setChannelProfile(k, patch) {
    var db = read();
    db.channelProfiles[k] = Object.assign({}, db.channelProfiles[k] || {}, patch || {});
    write(db); return channelProfiles()[k];
  }
  function setChannelEnabled(k, on) {
    if (k === 'inapp') return false; /* 兜底必达不可关闭 */
    var db = read(); db.channelConfig[k] = !!on; write(db); return true;
  }
  function policy() { return JSON.parse(JSON.stringify(read().policy)); }
  function setPolicy(patch) {
    var db = read();
    Object.assign(db.policy, patch || {});
    db.policy.maxRetry = Math.max(1, Math.min(10, +db.policy.maxRetry || 3));
    write(db); return policy();
  }
  function channelStats() {
    var db = read(), today = dayOf(now()), out = {};
    CHANNEL_KEYS.forEach(function (k) { out[k] = { sent: 0, failed: 0, pending: 0 }; });
    db.outbox.forEach(function (o) {
      if (dayOf(o.time) !== today) return;
      (o.channels || []).forEach(function (k) {
        if (!out[k]) return;
        if (o.status === '已发送') out[k].sent++;
        else if (o.status === '发送失败' || o.status === '死信') out[k].failed++;
        else if (o.status === '待发送') out[k].pending++;
      });
    });
    return out;
  }
  function testChannel(k) {
    var db = read();
    if (k === 'webhook') {
      var wp = db.channelProfiles.webhook;
      if (!wp.endpoint) return { ok: false, reason: '请先配置 Webhook 回调 URL' };
      if (db.channelConfig.webhook === false) return { ok: false, reason: 'Webhook 系统对接未启用' };
      var payload = { event: 'system.announcement', ref_no: 'TEST' + Date.now(), time: now(),
        scope: 'merchant', title: 'Webhook 连通性测试', signature: wp.signAlgo };
      addOutbox(db, { title: 'Webhook 连通性测试', content: JSON.stringify(payload), type: '系统对接',
        category: 'system', status: '已发送', sendState: 'sent', channels: ['webhook'],
        receiver: '商户端（系统对接）', sender: '平台运维' });
      write(db);
      return { ok: true, payload: payload, message: '已模拟回调 ' + wp.endpoint + '，签名 ' + wp.signAlgo };
    }
    if (db.channelConfig[k] === false) return { ok: false, reason: '该渠道未启用，请先启用再测试' };
    var rec = sendManual({ title: '渠道连通性测试 · ' + channelName(k),
      content: '这是一条来自通知中台的测试消息，用于验证 ' + channelName(k) + ' 渠道配置是否生效。',
      scopes: ['platform'], channels: [k], type: '系统通知', category: 'system', sender: '平台运维' });
    return { ok: true, outbox: rec, message: '测试消息已写入发送台账与平台端收件箱' };
  }
  function scopeConfig(scope) { return JSON.parse(JSON.stringify((read().scopeConfig || {})[scope] || {})); }
  function setScopeConfig(scope, cfg) {
    var db = read(); db.scopeConfig[scope] = db.scopeConfig[scope] || {};
    Object.keys(cfg || {}).forEach(function (k) { db.scopeConfig[scope][k] = cfg[k]; });
    write(db); return scopeConfig(scope);
  }
  function dnd() { return JSON.parse(JSON.stringify(read().dnd)); }
  function setDnd(cfg) {
    var db = read(); Object.keys(cfg || {}).forEach(function (k) { db.dnd[k] = cfg[k]; });
    write(db); return dnd();
  }
  function retention() { return read().retentionDays; }
  function setRetention(d) {
    var db = read();
    db.retentionDays = Math.max(7, Math.min(365, +d || 90));
    if (db.channelProfiles && db.channelProfiles.inapp) db.channelProfiles.inapp.retentionDays = db.retentionDays;
    write(db); return db.retentionDays;
  }
  function templates() { return read().templates.map(function (t) { return JSON.parse(JSON.stringify(t)); }); }
  function allowedVars(eventCode) {
    var ev = eventOf(eventCode); return ev ? ev.vars.slice() : [];
  }
  function saveTemplate(t) {
    var db = read();
    var bad = validateVars((t.contents || {})['zh-CN'], t.allowedVars || [])
      .concat(validateVars((t.contents || {})['en-US'], t.allowedVars || []));
    if (bad.length) return { ok: false, reason: '变量未登记或使用了 {中文名} 旧写法：' + bad.join('、') };
    if (!(t.titles || {})['zh-CN'] || !(t.contents || {})['zh-CN']) return { ok: false, reason: '缺少 zh-CN 标题或正文' };
    var old = templateOf(db, t.code);
    if (old) {
      Object.keys(t).forEach(function (k) { old[k] = t[k]; });
      old.updated = now();
    } else {
      t.id = t.code; t.updated = now(); t.status = t.status || '草稿';
      db.templates.push(t);
    }
    write(db); return { ok: true };
  }
  function setTemplateStatus(code, status) {
    var db = read(), t = templateOf(db, code);
    if (!t) return { ok: false, reason: '模版不存在' };
    if ((status === '已撤回' || status === '草稿') && t.event && t.status === '已发布') return { ok: false, reason: '该模版已被事件引用，不可撤回' };
    t.status = status; t.updated = now(); write(db); return { ok: true };
  }
  function demoVars(eventCode) {
    var ev = eventOf(eventCode), v = {};
    (ev ? ev.vars : []).forEach(function (k) { v[k] = DEMO_VARS[k] !== undefined ? DEMO_VARS[k] : '示例' + k; });
    return v;
  }

  /* ── 对外 API ── */
  var FN = {
    VERSION: VERSION, STORAGE_KEY: KEY,
    SCOPES: SCOPES, CHANNELS: CHANNELS, CATEGORIES: CATEGORIES,
    SUBTYPE_MAP: SUBTYPE_MAP, COMMON_VARS: COMMON_VARS, EVENTS: EVENTS,
    scopeName: scopeName, channelName: channelName, categoryOf: categoryOf, subTypeFor: subTypeFor, eventOf: eventOf,
    render: render, validateVars: validateVars, now: now, inDnd: inDnd,
    init: function () { var db = read(); if (!memory) memory = db; prune(); deliverPending(); return db; },
    peekUnread: function (scope) { return unread(scope); },
    emit: emit, sendManual: sendManual, deliverPending: deliverPending, retry: retry,
    list: list, get: get, unread: unread,
    markRead: markRead, markUnread: markUnread, remove: remove,
    markAllRead: markAllRead, clearRead: clearRead, prune: prune,
    importSeed: importSeed, importOutboxSeed: importOutboxSeed,
    outbox: outbox, removeOutbox: removeOutbox, sendNow: sendNow,
    subscription: subscription, setSubscription: setSubscription, replaceSubscriptions: replaceSubscriptions,
    CHANNEL_KEYS: CHANNEL_KEYS,
    channelConfig: channelConfig, setChannelConfig: setChannelConfig,
    channelProfiles: channelProfiles, setChannelProfile: setChannelProfile,
    setChannelEnabled: setChannelEnabled, channelStats: channelStats, testChannel: testChannel,
    policy: policy, setPolicy: setPolicy,
    scopeConfig: scopeConfig, setScopeConfig: setScopeConfig,
    dnd: dnd, setDnd: setDnd, retention: retention, setRetention: setRetention,
    templates: templates, allowedVars: allowedVars, saveTemplate: saveTemplate,
    setTemplateStatus: setTemplateStatus, demoVars: demoVars,
    reset: function () { memory = null; try { global.localStorage.removeItem(KEY); } catch (e) { } write(blank()); return true; }
  };

  global.FuloMaNotify = FN;
  global.FN = FN;
  FN.init();
  if (global.addEventListener) {
    global.addEventListener('storage', function (e) { if (e.key === KEY) changed(); });
  }
})(window);
