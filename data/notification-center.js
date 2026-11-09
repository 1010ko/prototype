/* ══════════════════════════════════════════════════════════════════════════
   FuloMa 通知中台（跨端统一触达）window.FuloMaNotify / window.FN
   ──────────────────────────────────────────────────────────────────────────
   唯一口径基准（2026-11-06；2026-11-09 事件目录扩充为 82 个）：见《通知域审查与改造规范》§3 与
   01-PRD/01-平台端/11-系统管理/07-通知中台与跨端触达契约.md

   · 5 端 scope：platform / merchant / enterprise / supplier / consumer
   · 5 用户渠道：inapp / email / sms / push / tg（webhook 为系统回调，已剔除）
   · 5 主类：order / fund / aftersale / system / risk（各端子类存 subType）
   · 事件目录封闭清单 82 个（EVENTS），模版由 buildTemplates() 自动生成 82+2 条
   · 按端渠道：push 仅消费端、tg 不用于消费端（SCOPE_CHANNELS，投递时过滤）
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
    'member_level', 'ref_no', 'count', 'time', 'product_name', 'template_name', 'status'
  ];
  /* 各端可用用户渠道（契约 §3.2）：push 仅消费端；tg 不用于消费端。事件 ch 为全端声明，投递时按端过滤 */
  var SCOPE_CHANNELS = {
    platform: ['inapp', 'email', 'sms', 'tg'], merchant: ['inapp', 'email', 'sms', 'tg'],
    enterprise: ['inapp', 'email', 'sms', 'tg'], supplier: ['inapp', 'email', 'sms', 'tg'],
    consumer: ['inapp', 'email', 'sms', 'push']
  };
  function scopeChannels(scope, ch) {
    var ok = SCOPE_CHANNELS[scope] || ['inapp'];
    return (ch || []).filter(function (c) { return ok.indexOf(c) > -1; });
  }

  /* ── 统一事件目录（封闭清单）：c=编码 n=名称 src=触发源 targets=接收端 cat=主类
        ch=默认渠道 tpl=模版码 pri=优先级 jump=各端落地页 vars=变量白名单
        sub=（可选）按端指定子类，未指定时按 CATEGORY_TO_SUB 由主类推导
        2026-11-06 首批 22 个；2026-11-09 按《08-各端通知模版清单》§4 扩充 60 个（共 82 个；含 D-11 供应商 → 平台申请类 7 个），
        并扩展 7 个旧事件的接收端/渠道（含 auth.result +enterprise） ── */
  var EVENTS = [
    /* ── 订单与履约 ── */
    { c: 'order.paid', n: '订单支付成功', src: '订单中心', targets: ['consumer', 'merchant', 'supplier'], cat: 'order', ch: ['inapp', 'push'], tpl: 'order_paid', pri: 'normal', vars: ['order_no', 'amount'], jump: { consumer: 'orders.html', merchant: 'mall-orders.html', supplier: 'fulfillment.html' }, t: { zh: '订单 {{order_no}} 支付成功', en: 'Order {{order_no}} paid' }, b: { zh: '您的订单 {{order_no}} 已支付 {{amount}}，我们将尽快为您履约。', en: 'Your order {{order_no}} paid {{amount}}.' } },
    { c: 'order.fulfilled', n: '订单履约完成', src: '履约中心', targets: ['consumer', 'merchant', 'supplier', 'enterprise'], cat: 'order', ch: ['inapp', 'email', 'push'], tpl: 'order_fulfilled', pri: 'normal', vars: ['order_no'], jump: { consumer: 'orders.html', merchant: 'mall-orders.html', supplier: 'completed-orders.html', enterprise: 'purchase-order.html' }, t: { zh: '订单 {{order_no}} 已履约完成', en: 'Order {{order_no}} fulfilled' }, b: { zh: '订单 {{order_no}} 已完成履约，卡密/权益已发放，请查收。', en: 'Order {{order_no}} fulfilled.' } },
    { c: 'order.fulfill_failed', n: '履约/发放失败', src: '履约中心', targets: ['merchant', 'supplier', 'platform', 'consumer'], cat: 'risk', ch: ['inapp', 'email'], tpl: 'order_fulfill_failed', pri: 'urgent', vars: ['order_no', 'reason'], jump: { merchant: 'mall-orders.html', supplier: 'fulfillment.html', platform: 'fulfillment-monitor.html', consumer: 'order-detail.html' }, t: { zh: '订单 {{order_no}} 履约失败', en: 'Order {{order_no}} fulfillment failed' }, b: { zh: '订单 {{order_no}} 履约失败，原因：{{reason}}，已进入自动重试队列；重试仍失败可申请退款。', en: 'Order {{order_no}} failed: {{reason}}.' } },
    { c: 'order.pay_timeout', n: '待支付订单即将超时', src: '订单中心', targets: ['merchant', 'consumer'], cat: 'order', ch: ['inapp', 'push'], tpl: 'order_pay_timeout', pri: 'normal', vars: ['count', 'order_no'], jump: { merchant: 'mall-orders.html', consumer: 'orders.html' }, t: { zh: '{{count}} 笔待支付订单即将超时', en: '{{count}} unpaid orders expiring' }, b: { zh: '{{count}} 笔待支付订单即将超时关闭（含 {{order_no}}），可发送催付提醒。', en: '{{count}} unpaid orders will expire.' } },
    { c: 'order.pay_failed', n: '订单支付失败', src: '支付中心', targets: ['consumer'], cat: 'order', ch: ['inapp', 'push'], tpl: 'order_pay_failed', pri: 'normal', vars: ['order_no', 'reason'], jump: { consumer: 'orders.html' }, t: { zh: '订单 {{order_no}} 支付失败', en: 'Payment failed for {{order_no}}' }, b: { zh: '订单 {{order_no}} 支付未成功，原因：{{reason}}；订单保留至超时关闭，可更换支付方式重新支付。', en: 'Payment for {{order_no}} failed: {{reason}}.' } },
    { c: 'order.cancelled', n: '订单已取消', src: '订单中心', targets: ['consumer', 'merchant'], cat: 'order', ch: ['inapp', 'push'], tpl: 'order_cancelled', pri: 'normal', vars: ['order_no', 'reason'], jump: { consumer: 'orders.html', merchant: 'mall-orders.html' }, t: { zh: '订单 {{order_no}} 已取消', en: 'Order {{order_no}} cancelled' }, b: { zh: '订单 {{order_no}} 已取消，原因：{{reason}}；如已扣款将原路退回。', en: 'Order {{order_no}} cancelled: {{reason}}.' } },
    { c: 'order.assigned', n: '新订单待接单', src: '订单分配', targets: ['supplier'], cat: 'order', ch: ['inapp', 'email', 'tg'], tpl: 'order_assigned', pri: 'normal', vars: ['order_no', 'time'], jump: { supplier: 'orders.html' }, t: { zh: '新订单 {{order_no}} 待接单', en: 'New order {{order_no}} assigned' }, b: { zh: '订单 {{order_no}} 已分配给您，请在 {{time}} 前确认接单，超时将重新分配。', en: 'Order {{order_no}} assigned to you; accept before {{time}}.' } },
    { c: 'order.accepted', n: '供应商已接单', src: '供应商履约', targets: ['platform'], cat: 'order', ch: ['inapp'], tpl: 'order_accepted', pri: 'normal', vars: ['order_no', 'supplier_name'], jump: { platform: 'fulfillment-monitor.html' }, t: { zh: '订单 {{order_no}} 已被接单', en: 'Order {{order_no}} accepted' }, b: { zh: '供应商 {{supplier_name}} 已确认接单订单 {{order_no}}，进入履约。', en: '{{supplier_name}} accepted order {{order_no}}.' } },
    { c: 'order.rejected', n: '供应商拒单待重新分配', src: '供应商履约', targets: ['platform'], cat: 'risk', ch: ['inapp', 'email', 'tg'], tpl: 'order_rejected', pri: 'urgent', vars: ['order_no', 'supplier_name', 'reason'], jump: { platform: 'supplier-allocation.html' }, t: { zh: '订单 {{order_no}} 被拒单，待重新分配', en: 'Order {{order_no}} rejected; reassign' }, b: { zh: '供应商 {{supplier_name}} 拒绝订单 {{order_no}}，原因：{{reason}}，请尽快重新分配，避免超出履约时效。', en: '{{supplier_name}} rejected {{order_no}}: {{reason}}.' } },
    { c: 'order.sla_warning', n: '履约时效预警', src: '履约中心', targets: ['supplier', 'merchant'], cat: 'risk', ch: ['inapp', 'email', 'tg'], tpl: 'order_sla_warning', pri: 'urgent', vars: ['order_no', 'reason'], jump: { supplier: 'processing-orders.html', merchant: 'mall-orders.html' }, t: { zh: '订单 {{order_no}} 履约即将超时', en: 'Order {{order_no}} SLA warning' }, b: { zh: '订单 {{order_no}} {{reason}}，请尽快处理，逾期将计入履约考核并可能重新分配。', en: 'Order {{order_no}}: {{reason}}.' } },
    { c: 'order.urged', n: '订单催单', src: '平台运营', targets: ['supplier'], cat: 'order', ch: ['inapp', 'email', 'tg'], tpl: 'order_urged', pri: 'normal', vars: ['order_no', 'reason'], jump: { supplier: 'processing-orders.html' }, t: { zh: '订单 {{order_no}} 被催单', en: 'Order {{order_no}} urged' }, b: { zh: '平台已对订单 {{order_no}} 发起催单：{{reason}}，请优先履约并回传结果。', en: 'Order {{order_no}} urged: {{reason}}.' } },
    { c: 'order.completed', n: '订单已完成', src: '订单中心', targets: ['consumer', 'supplier'], cat: 'order', ch: ['inapp'], tpl: 'order_completed', pri: 'normal', vars: ['order_no'], jump: { consumer: 'order-detail.html', supplier: 'completed-orders.html' }, t: { zh: '订单 {{order_no}} 已完成', en: 'Order {{order_no}} completed' }, b: { zh: '订单 {{order_no}} 已确认完成，供货款进入结算队列；如有问题可在售后时限内申请售后。', en: 'Order {{order_no}} completed.' } },
    { c: 'order.manual_review', n: '大额订单待人工审核', src: '订单风控', targets: ['platform'], cat: 'risk', ch: ['inapp', 'email', 'tg'], tpl: 'order_manual_review', pri: 'urgent', vars: ['order_no', 'amount'], jump: { platform: 'order-management.html' }, t: { zh: '大额订单 {{order_no}} 待人工审核', en: 'Large order {{order_no}} needs review' }, b: { zh: '订单 {{order_no}} 金额 {{amount}} 命中大额风控规则，已暂停分配，请人工放行或拦截。', en: 'Order {{order_no}} ({{amount}}) held for manual review.' } },
    { c: 'fulfill.extend_request', n: '履约延期申请待审核', src: '供应商履约', targets: ['platform'], cat: 'order', ch: ['inapp', 'email'], tpl: 'fulfill_extend_request', pri: 'normal', vars: ['order_no', 'supplier_name', 'time', 'reason'], jump: { platform: 'fulfillment-monitor.html?tab=extend' }, t: { zh: '订单 {{order_no}} 申请履约延期', en: 'Extension requested for {{order_no}}' }, b: { zh: '供应商 {{supplier_name}} 申请将订单 {{order_no}} 的履约时限延至 {{time}}，原因：{{reason}}，请在「履约监控 · 延期申请」中审核。', en: '{{supplier_name}} requests extending {{order_no}} to {{time}}: {{reason}}.' } },
    { c: 'fulfill.extend_result', n: '履约延期审核结果', src: '平台运营', targets: ['supplier'], cat: 'order', ch: ['inapp', 'email'], tpl: 'fulfill_extend_result', pri: 'normal', vars: ['order_no', 'status', 'reason'], jump: { supplier: 'order-detail.html' }, t: { zh: '订单 {{order_no}} 延期申请{{status}}', en: 'Extension for {{order_no}}: {{status}}' }, b: { zh: '订单 {{order_no}} 的履约延期申请{{status}}，说明：{{reason}}。', en: 'Extension request for {{order_no}} {{status}}: {{reason}}.' } },
    { c: 'purchase.status_changed', n: '采购订单状态变更', src: '企业采购', targets: ['enterprise'], cat: 'order', ch: ['inapp', 'email'], tpl: 'purchase_status_changed', pri: 'normal', vars: ['order_no', 'status'], jump: { enterprise: 'purchase-order.html' }, t: { zh: '采购订单 {{order_no}} {{status}}', en: 'Purchase order {{order_no}}: {{status}}' }, b: { zh: '采购订单 {{order_no}} 状态已变更为「{{status}}」，完成履约时将另行通知。', en: 'Purchase order {{order_no}} is now {{status}}.' } },
    { c: 'purchase.payment_reminder', n: '采购单付款提醒', src: '企业采购', targets: ['enterprise'], cat: 'fund', ch: ['inapp', 'email'], tpl: 'purchase_payment_reminder', pri: 'normal', vars: ['order_no', 'amount', 'time'], jump: { enterprise: 'purchase-order.html' }, t: { zh: '采购单 {{order_no}} 待付款', en: 'Purchase order {{order_no}} awaiting payment' }, b: { zh: '采购单 {{order_no}} 应付金额 {{amount}}，请于 {{time}} 前完成付款，逾期可能影响后续采购与发放。', en: 'Purchase order {{order_no}}: {{amount}} due by {{time}}.' } },

    /* ── 售后与争议 ── */
    { c: 'aftersale.apply', n: '售后申请待审核', src: '售后中心', targets: ['merchant', 'consumer', 'supplier'], cat: 'aftersale', ch: ['inapp'], tpl: 'aftersale_apply', pri: 'normal', vars: ['ref_no'], jump: { merchant: 'after-sales-review.html', consumer: 'aftersale.html', supplier: 'after-sales.html' }, t: { zh: '售后工单 {{ref_no}} 待审核', en: 'After-sale ticket {{ref_no}} pending' }, b: { zh: '售后工单 {{ref_no}} 已提交，将在 24 小时内处理。', en: 'Ticket {{ref_no}} submitted.' } },
    { c: 'aftersale.approved', n: '售后审核通过', src: '售后中心', targets: ['consumer'], cat: 'aftersale', ch: ['inapp', 'push'], tpl: 'aftersale_approved', pri: 'normal', vars: ['ref_no'], jump: { consumer: 'aftersale.html' }, t: { zh: '售后工单 {{ref_no}} 已通过', en: 'Ticket {{ref_no}} approved' }, b: { zh: '售后工单 {{ref_no}} 已由商户审核通过并上报平台，平台退款完成后将再次通知。', en: 'Ticket {{ref_no}} approved and reported for refund.' } },
    { c: 'aftersale.rejected', n: '售后申请已驳回', src: '售后中心', targets: ['consumer', 'merchant'], cat: 'aftersale', ch: ['inapp', 'email'], tpl: 'aftersale_rejected', pri: 'normal', vars: ['ref_no', 'reason'], jump: { consumer: 'aftersale.html', merchant: 'after-sales-review.html' }, t: { zh: '售后工单 {{ref_no}} 已驳回', en: 'Ticket {{ref_no}} rejected' }, b: { zh: '工单 {{ref_no}} 驳回原因：{{reason}}；同一订单可补充材料后重新申请（最多 3 次）。', en: 'Ticket {{ref_no}} rejected: {{reason}}.' } },
    { c: 'aftersale.reported', n: '售后已上报平台退款', src: '售后中心', targets: ['platform', 'merchant', 'consumer'], cat: 'aftersale', ch: ['inapp', 'email', 'push'], tpl: 'aftersale_reported', pri: 'normal', vars: ['ref_no', 'amount'], jump: { platform: 'refund-monitor.html', merchant: 'after-sales-review.html', consumer: 'aftersale.html' }, t: { zh: '售后工单 {{ref_no}} 已上报平台退款', en: 'Ticket {{ref_no}} reported for refund' }, b: { zh: '售后工单 {{ref_no}} 已由商户审核通过并上报平台，退款金额 {{amount}}，平台退款完成后将通知申请人。', en: 'Ticket {{ref_no}} reported to the platform for a refund of {{amount}}.' } },
    { c: 'aftersale.refund_failed', n: '售后退款失败', src: '售后中心', targets: ['platform', 'merchant', 'consumer'], cat: 'fund', ch: ['inapp', 'email'], tpl: 'aftersale_refund_failed', pri: 'urgent', vars: ['refund_no', 'reason'], jump: { platform: 'refund-monitor.html', merchant: 'after-sales-review.html', consumer: 'aftersale.html' }, t: { zh: '退款 {{refund_no}} 失败', en: 'Refund {{refund_no}} failed' }, b: { zh: '退款单 {{refund_no}} 处理失败，原因：{{reason}}，平台将重新发起退款。', en: 'Refund {{refund_no}} failed: {{reason}}.' } },
    { c: 'aftersale.withdrawn', n: '售后申请已撤销', src: '售后中心', targets: ['merchant'], cat: 'aftersale', ch: ['inapp'], tpl: 'aftersale_withdrawn', pri: 'normal', vars: ['ref_no'], jump: { merchant: 'after-sales-review.html' }, t: { zh: '售后工单 {{ref_no}} 已撤销', en: 'Ticket {{ref_no}} withdrawn' }, b: { zh: '买家已撤销售后工单 {{ref_no}}，无需继续处理。', en: 'Ticket {{ref_no}} withdrawn by buyer.' } },
    { c: 'aftersale.overdue', n: '售后工单积压预警', src: '售后中心', targets: ['merchant', 'platform'], cat: 'risk', ch: ['inapp', 'email'], tpl: 'aftersale_overdue', pri: 'urgent', vars: ['count'], jump: { merchant: 'after-sales-review.html', platform: 'refund-monitor.html' }, t: { zh: '{{count}} 笔售后工单超时未处理', en: '{{count}} overdue tickets' }, b: { zh: '待审核工单积压 {{count}} 笔，超时将影响店铺服务评分。', en: '{{count}} tickets overdue.' } },
    { c: 'order.refunded', n: '退款完成', src: '售后中心', targets: ['consumer', 'merchant', 'supplier'], cat: 'fund', ch: ['inapp', 'email'], tpl: 'order_refunded', pri: 'normal', vars: ['refund_no', 'amount'], jump: { consumer: 'orders.html', merchant: 'after-sales-review.html', supplier: 'refund-management.html' }, t: { zh: '退款 {{refund_no}} 已完成', en: 'Refund {{refund_no}} completed' }, b: { zh: '退款单 {{refund_no}} 金额 {{amount}} 已原路退回，相关结算款同步扣减。', en: 'Refund {{refund_no}} of {{amount}} returned.' } },
    { c: 'dispute.created', n: '争议待供应商响应', src: '售后中心', targets: ['supplier'], cat: 'aftersale', ch: ['inapp', 'email', 'tg'], tpl: 'dispute_created', pri: 'normal', vars: ['ref_no', 'order_no', 'time'], jump: { supplier: 'dispute-list.html' }, t: { zh: '争议 {{ref_no}} 待响应', en: 'Dispute {{ref_no}} awaiting response' }, b: { zh: '订单 {{order_no}} 发起争议核实 {{ref_no}}，请在 {{time}} 前提交交付证明，逾期默认确认供应商责任。', en: 'Dispute {{ref_no}} on {{order_no}}; respond before {{time}}.' } },
    { c: 'dispute.responded', n: '争议已举证待裁决', src: '供应商售后', targets: ['platform'], cat: 'aftersale', ch: ['inapp', 'email'], tpl: 'dispute_responded', pri: 'normal', vars: ['ref_no', 'order_no', 'supplier_name'], jump: { platform: 'refund-monitor.html?tab=dispute' }, t: { zh: '争议 {{ref_no}} 已举证，待裁决', en: 'Dispute {{ref_no}} responded' }, b: { zh: '供应商 {{supplier_name}} 已就订单 {{order_no}} 的争议 {{ref_no}} 提交核实说明与交付证明，请在「售后治理台 · 争议裁决」中裁决。', en: '{{supplier_name}} responded to dispute {{ref_no}} on {{order_no}}.' } },
    { c: 'dispute.decided', n: '争议已裁决', src: '售后中心', targets: ['supplier'], cat: 'aftersale', ch: ['inapp', 'email'], tpl: 'dispute_decided', pri: 'normal', vars: ['ref_no', 'status', 'reason'], jump: { supplier: 'dispute-list.html' }, t: { zh: '争议 {{ref_no}} 已裁决', en: 'Dispute {{ref_no}} decided' }, b: { zh: '争议 {{ref_no}} 裁决结果：{{status}}，说明：{{reason}}；如有异议可在时限内发起申诉。', en: 'Dispute {{ref_no}}: {{status}} ({{reason}}).' } },
    { c: 'appeal.submitted', n: '申诉待复核', src: '供应商售后', targets: ['platform'], cat: 'aftersale', ch: ['inapp', 'email'], tpl: 'appeal_submitted', pri: 'normal', vars: ['ref_no', 'supplier_name', 'reason'], jump: { platform: 'refund-monitor.html?tab=appeal' }, t: { zh: '争议 {{ref_no}} 收到申诉', en: 'Appeal on dispute {{ref_no}}' }, b: { zh: '供应商 {{supplier_name}} 对争议 {{ref_no}} 的裁决提起申诉：{{reason}}，请在「售后治理台 · 申诉复核」中复核。', en: '{{supplier_name}} appealed dispute {{ref_no}}: {{reason}}.' } },
    { c: 'appeal.decided', n: '申诉复核结果', src: '售后中心', targets: ['supplier'], cat: 'aftersale', ch: ['inapp', 'email'], tpl: 'appeal_decided', pri: 'normal', vars: ['ref_no', 'status', 'reason'], jump: { supplier: 'dispute-list.html' }, t: { zh: '申诉 {{ref_no}} 复核{{status}}', en: 'Appeal {{ref_no}}: {{status}}' }, b: { zh: '争议 {{ref_no}} 的申诉复核结果：{{status}}，说明：{{reason}}；复核结果为终审。', en: 'Appeal on {{ref_no}} {{status}}: {{reason}}.' } },

    /* ── 资金、结算、充值与提现 ── */
    { c: 'settlement.bill_created', n: '结算账单待出账', src: '财务结算', targets: ['merchant', 'supplier', 'platform'], cat: 'fund', ch: ['inapp', 'email'], tpl: 'settlement_bill_created', pri: 'normal', vars: ['settlement_no', 'amount'], jump: { merchant: 'reconciliation.html', supplier: 'settlements.html', platform: 'dashboard.html' }, t: { zh: '结算单 {{settlement_no}} 待出账', en: 'Settlement {{settlement_no}} pending' }, b: { zh: '结算单 {{settlement_no}} 金额 {{amount}} 已生成，请核对；线上仅审核与标记，款项线下公对公结算。', en: 'Settlement {{settlement_no}} for {{amount}} created.' } },
    { c: 'settlement.paid', n: '结算已打款（标记）', src: '财务结算', targets: ['merchant', 'supplier', 'platform'], cat: 'fund', ch: ['inapp', 'email'], tpl: 'settlement_paid', pri: 'normal', vars: ['settlement_no', 'amount'], jump: { merchant: 'reconciliation.html', supplier: 'settlements.html', platform: 'dashboard.html' }, t: { zh: '结算单 {{settlement_no}} 已打款', en: 'Settlement {{settlement_no}} paid' }, b: { zh: '结算单 {{settlement_no}} 已完成线下打款并标记，金额 {{amount}}。', en: 'Settlement {{settlement_no}} paid {{amount}}.' } },
    { c: 'settlement.pay_failed', n: '结算打款失败', src: '财务结算', targets: ['merchant', 'supplier'], cat: 'fund', ch: ['inapp', 'email'], tpl: 'settlement_pay_failed', pri: 'urgent', vars: ['settlement_no', 'reason'], jump: { merchant: 'reconciliation.html', supplier: 'settlements.html' }, t: { zh: '结算单 {{settlement_no}} 打款失败', en: 'Settlement {{settlement_no}} payout failed' }, b: { zh: '结算单 {{settlement_no}} 打款失败，原因：{{reason}}，已回滚为待打款，请核对收款账户信息。', en: 'Payout for {{settlement_no}} failed: {{reason}}.' } },
    { c: 'chargeback.created', n: '拒付扣减', src: '支付风控', targets: ['merchant'], cat: 'risk', ch: ['inapp', 'email', 'tg'], tpl: 'chargeback_created', pri: 'urgent', vars: ['order_no', 'amount', 'reason'], jump: { merchant: 'reconciliation.html' }, t: { zh: '订单 {{order_no}} 发生拒付', en: 'Chargeback on {{order_no}}' }, b: { zh: '订单 {{order_no}} 被持卡人拒付，金额 {{amount}} 将从结算款中扣减，原因：{{reason}}。', en: 'Chargeback of {{amount}} on {{order_no}}: {{reason}}.' } },
    { c: 'recharge.submitted', n: '充值待审核', src: '充值业务', targets: ['platform', 'merchant', 'enterprise'], cat: 'fund', ch: ['inapp', 'email'], tpl: 'recharge_submitted', pri: 'normal', vars: ['ref_no', 'amount'], jump: { platform: 'recharge-management.html', merchant: 'mall-recharge-orders.html', enterprise: 'wallet-recharge.html' }, t: { zh: '充值单 {{ref_no}} 待审核', en: 'Top-up {{ref_no}} pending review' }, b: { zh: '充值单 {{ref_no}} 金额 {{amount}} 已提交对公转账凭证，等待平台财务审核到账。', en: 'Top-up {{ref_no}} of {{amount}} submitted with transfer proof; pending finance review.' } },
    { c: 'recharge.credited', n: '充值到账', src: '充值业务', targets: ['merchant', 'enterprise', 'consumer'], cat: 'fund', ch: ['inapp', 'email', 'push'], tpl: 'recharge_credited', pri: 'normal', vars: ['ref_no', 'amount'], jump: { merchant: 'mall-recharge-orders.html', enterprise: 'wallet-recharge.html', consumer: 'balance.html' }, t: { zh: '充值 {{ref_no}} 已到账', en: 'Top-up {{ref_no}} credited' }, b: { zh: '充值单 {{ref_no}} 金额 {{amount}} 已到账，余额已更新。', en: 'Top-up {{ref_no}} of {{amount}} credited.' } },
    { c: 'recharge.rejected', n: '充值审核驳回', src: '充值业务', targets: ['merchant', 'enterprise'], cat: 'fund', ch: ['inapp', 'email'], tpl: 'recharge_rejected', pri: 'normal', vars: ['ref_no', 'reason'], jump: { merchant: 'mall-recharge-orders.html', enterprise: 'wallet-recharge.html' }, t: { zh: '充值 {{ref_no}} 被驳回', en: 'Top-up {{ref_no}} rejected' }, b: { zh: '充值单 {{ref_no}} 未通过平台财务审核，原因：{{reason}}，请核对转账凭证后重新提交。', en: 'Top-up {{ref_no}} rejected: {{reason}}.' } },
    { c: 'recharge.refunded', n: '充值已退款', src: '充值业务', targets: ['merchant', 'enterprise', 'consumer'], cat: 'fund', ch: ['inapp', 'email'], tpl: 'recharge_refunded', pri: 'normal', vars: ['ref_no', 'amount'], jump: { merchant: 'mall-recharge-orders.html', enterprise: 'wallet-recharge.html', consumer: 'balance.html' }, t: { zh: '充值 {{ref_no}} 已退款', en: 'Top-up {{ref_no}} refunded' }, b: { zh: '充值单 {{ref_no}} 金额 {{amount}} 已原路退回，账户余额已同步扣减。', en: 'Top-up {{ref_no}} of {{amount}} refunded.' } },
    { c: 'withdraw.submitted', n: '提现申请已提交', src: '提现业务', targets: ['merchant', 'consumer'], cat: 'fund', ch: ['inapp'], tpl: 'withdraw_submitted', pri: 'normal', vars: ['withdraw_no', 'amount'], jump: { merchant: 'withdraw-review.html', consumer: 'agent-commission.html' }, t: { zh: '提现单 {{withdraw_no}} 待审核', en: 'Withdrawal {{withdraw_no}} pending' }, b: { zh: '提现单 {{withdraw_no}} 金额 {{amount}} 已提交，佣金已冻结，等待商户审核。', en: 'Withdrawal {{withdraw_no}} of {{amount}} submitted.' } },
    { c: 'withdraw.approved', n: '提现审核通过', src: '提现业务', targets: ['consumer', 'merchant'], cat: 'fund', ch: ['inapp', 'push'], tpl: 'withdraw_approved', pri: 'normal', vars: ['withdraw_no', 'amount'], jump: { consumer: 'agent-commission.html', merchant: 'withdraw-review.html' }, t: { zh: '提现 {{withdraw_no}} 已通过', en: 'Withdrawal {{withdraw_no}} approved' }, b: { zh: '提现单 {{withdraw_no}} 金额 {{amount}} 审核通过，等待商户打款。', en: 'Withdrawal {{withdraw_no}} approved.' } },
    { c: 'withdraw.rejected', n: '提现申请被驳回', src: '提现业务', targets: ['consumer', 'merchant'], cat: 'fund', ch: ['inapp', 'email'], tpl: 'withdraw_rejected', pri: 'normal', vars: ['withdraw_no', 'reason'], jump: { consumer: 'agent-commission.html', merchant: 'withdraw-review.html' }, t: { zh: '提现 {{withdraw_no}} 被驳回', en: 'Withdrawal {{withdraw_no}} rejected' }, b: { zh: '提现单 {{withdraw_no}} 驳回原因：{{reason}}，金额已解冻。', en: 'Withdrawal {{withdraw_no}} rejected: {{reason}}.' } },
    { c: 'withdraw.paid', n: '提现已打款', src: '提现业务', targets: ['consumer'], cat: 'fund', ch: ['inapp', 'email', 'push'], tpl: 'withdraw_paid', pri: 'normal', vars: ['withdraw_no', 'amount'], jump: { consumer: 'agent-commission.html' }, t: { zh: '提现 {{withdraw_no}} 已打款', en: 'Withdrawal {{withdraw_no}} paid' }, b: { zh: '提现单 {{withdraw_no}} 金额 {{amount}} 已由商户打款，请留意收款账户到账。', en: 'Withdrawal {{withdraw_no}} of {{amount}} paid out.' } },
    { c: 'withdraw.pay_failed', n: '提现打款失败', src: '提现业务', targets: ['consumer', 'merchant'], cat: 'fund', ch: ['inapp', 'email'], tpl: 'withdraw_pay_failed', pri: 'urgent', vars: ['withdraw_no', 'reason'], jump: { consumer: 'agent-commission.html', merchant: 'withdraw-review.html' }, t: { zh: '提现 {{withdraw_no}} 打款失败', en: 'Withdrawal {{withdraw_no}} payout failed' }, b: { zh: '提现单 {{withdraw_no}} 打款失败，原因：{{reason}}，商户将核对收款信息后重新打款。', en: 'Payout for {{withdraw_no}} failed: {{reason}}.' } },
    { c: 'balance.alert', n: '余额低于预警阈值', src: '资金账户', targets: ['merchant', 'enterprise', 'platform'], cat: 'risk', ch: ['inapp', 'email'], tpl: 'balance_alert', pri: 'urgent', vars: ['balance', 'threshold'], jump: { merchant: 'fund-account.html', enterprise: 'wallet-recharge.html', platform: 'dashboard.html' }, t: { zh: '账户余额低于预警阈值', en: 'Low balance alert' }, b: { zh: '当前余额 {{balance}} 低于预警阈值 {{threshold}}，请及时充值。', en: 'Balance {{balance}} below {{threshold}}.' } },

    /* ── 风控、供应与审核 ── */
    { c: 'risk.channel_degraded', n: '支付渠道降级/恢复', src: '支付路由', targets: ['merchant', 'platform'], cat: 'risk', ch: ['inapp', 'tg'], tpl: 'risk_channel_degraded', pri: 'urgent', vars: ['risk_type'], jump: { merchant: 'payment-settings.html', platform: 'routing-monitor.html' }, t: { zh: '支付渠道状态变更', en: 'Payment channel changed' }, b: { zh: '{{risk_type}}，已按路由矩阵自动切换，恢复后将通知。', en: '{{risk_type}}.' } },
    { c: 'supplier.circuit_break', n: '供应商熔断触发', src: '供应商管理', targets: ['supplier', 'platform'], cat: 'risk', ch: ['inapp', 'email'], tpl: 'supplier_circuit_break', pri: 'urgent', vars: ['supplier_name', 'reason'], jump: { supplier: 'circuit-breaker.html', platform: 'supplier-circuit-breaker.html' }, t: { zh: '{{supplier_name}} 已触发熔断', en: '{{supplier_name}} circuit-broken' }, b: { zh: '供应商 {{supplier_name}} 触发熔断：{{reason}}，订单分配已降权。', en: '{{supplier_name}} circuit-broken: {{reason}}.' } },
    { c: 'supplier.circuit_recover_request', n: '熔断恢复申请待确认', src: '供应商管理', targets: ['platform'], cat: 'risk', ch: ['inapp', 'email'], tpl: 'supplier_circuit_recover_request', pri: 'urgent', vars: ['supplier_name', 'reason'], jump: { platform: 'supplier-circuit-breaker.html' }, t: { zh: '{{supplier_name}} 申请熔断恢复', en: '{{supplier_name}} requests recovery' }, b: { zh: '供应商 {{supplier_name}} 提交熔断恢复申请：{{reason}}，请在「恢复申请」中确认或驳回。', en: '{{supplier_name}} requested recovery: {{reason}}.' } },
    { c: 'supplier.circuit_recover_result', n: '熔断恢复申请结果', src: '供应商管理', targets: ['supplier'], cat: 'risk', ch: ['inapp', 'email'], tpl: 'supplier_circuit_recover_result', pri: 'urgent', vars: ['status', 'reason'], jump: { supplier: 'circuit-breaker.html' }, t: { zh: '熔断恢复申请{{status}}', en: 'Recovery request {{status}}' }, b: { zh: '您的熔断恢复申请{{status}}，说明：{{reason}}；确认后将进入半开探测，探测失败可再次申请。', en: 'Your recovery request was {{status}}: {{reason}}.' } },
    { c: 'supplier.circuit_recovered', n: '熔断已恢复', src: '供应商管理', targets: ['supplier', 'platform'], cat: 'risk', ch: ['inapp', 'email'], tpl: 'supplier_circuit_recovered', pri: 'urgent', vars: ['supplier_name'], jump: { supplier: 'circuit-breaker.html', platform: 'supplier-circuit-breaker.html' }, t: { zh: '{{supplier_name}} 熔断已恢复', en: '{{supplier_name}} recovered' }, b: { zh: '供应商 {{supplier_name}} 半开探测通过，已恢复正常订单分配。', en: '{{supplier_name}} passed probing and is back to normal.' } },
    { c: 'inventory.low', n: '库存预警', src: '库存管理', targets: ['supplier', 'platform'], cat: 'risk', ch: ['inapp', 'email'], tpl: 'inventory_low', pri: 'urgent', vars: ['product_name', 'count'], sub: { supplier: 'inventory' }, jump: { supplier: 'inventory.html', platform: 'supply-catalog.html' }, t: { zh: '{{product_name}} 库存不足', en: '{{product_name}} low stock' }, b: { zh: '商品 {{product_name}} 可用库存仅剩 {{count}}，请及时补货。', en: '{{product_name}} has only {{count}} left.' } },
    { c: 'supply.paused', n: '供货已暂停', src: '库存管理', targets: ['supplier', 'platform'], cat: 'risk', ch: ['inapp', 'email'], tpl: 'supply_paused', pri: 'urgent', vars: ['product_name', 'reason'], sub: { supplier: 'inventory' }, jump: { supplier: 'products.html', platform: 'supply-catalog.html' }, t: { zh: '{{product_name}} 已暂停供货', en: '{{product_name}} supply paused' }, b: { zh: '供货项 {{product_name}} 已暂停供货，原因：{{reason}}，请尽快处理并申请恢复供货。', en: 'Supply of {{product_name}} paused: {{reason}}.' } },
    { c: 'supply_item.added', n: '新增供货项', src: '供货目录', targets: ['supplier'], cat: 'system', ch: ['inapp', 'email'], tpl: 'supply_item_added', pri: 'normal', vars: ['product_name'], sub: { supplier: 'inventory' }, jump: { supplier: 'products.html' }, t: { zh: '新增供货项 {{product_name}}', en: 'New supply item {{product_name}}' }, b: { zh: '平台已为您新增供货项 {{product_name}}，请完善供货价与库存后开始供货。', en: 'Supply item {{product_name}} added for you.' } },
    { c: 'product.offline', n: '商品已下架', src: '商品中心', targets: ['merchant', 'supplier'], cat: 'system', ch: ['inapp', 'email'], tpl: 'product_offline', pri: 'normal', vars: ['product_name', 'reason'], sub: { supplier: 'inventory' }, jump: { merchant: 'auth-products.html', supplier: 'products.html' }, t: { zh: '{{product_name}} 已下架', en: '{{product_name}} taken offline' }, b: { zh: '商品 {{product_name}} 已被平台下架，原因：{{reason}}；已授权商户的该商品同步锁定，不可继续售卖。', en: '{{product_name}} taken offline: {{reason}}.' } },
    { c: 'supply.change_request', n: '供货变更申请待审核', src: '供应商供货', targets: ['platform'], cat: 'system', ch: ['inapp', 'email'], tpl: 'supply_change_request', pri: 'normal', vars: ['ref_no', 'supplier_name', 'product_name'], jump: { platform: 'product-audit.html' }, t: { zh: '供货变更申请 {{ref_no}} 待审核', en: 'Supply change {{ref_no}} pending' }, b: { zh: '供应商 {{supplier_name}} 提交 {{product_name}} 的供货变更申请 {{ref_no}}，请在「供货变更审核」中处理。', en: '{{supplier_name}} submitted supply change {{ref_no}} for {{product_name}}.' } },
    { c: 'auth.result', n: '审核结果通知（授权/供货变更）', src: '审核中心', targets: ['merchant', 'supplier', 'enterprise'], cat: 'system', ch: ['inapp', 'email'], tpl: 'auth_result', pri: 'normal', vars: ['ref_no', 'reason'], jump: { merchant: 'auth-products.html', supplier: 'products.html', enterprise: 'purchase-center.html' }, t: { zh: '审核单 {{ref_no}} 已出结果', en: 'Review {{ref_no}} decided' }, b: { zh: '审核单 {{ref_no}} 结果已出：{{reason}}，请前往查看。', en: 'Review {{ref_no}}: {{reason}}.' } },
    { c: 'product.review_result', n: '商品审核结果', src: '审核中心', targets: ['merchant'], cat: 'system', ch: ['inapp', 'email'], tpl: 'product_review_result', pri: 'normal', vars: ['product_name', 'status', 'reason'], jump: { merchant: 'products.html' }, t: { zh: '商品 {{product_name}} 审核{{status}}', en: 'Product {{product_name}}: {{status}}' }, b: { zh: '商品 {{product_name}} 审核{{status}}，说明：{{reason}}；驳回后可修改并重新提交。', en: 'Review of {{product_name}} {{status}}: {{reason}}.' } },
    { c: 'supply_mapping.result', n: '供货映射审核结果', src: '审核中心', targets: ['supplier'], cat: 'system', ch: ['inapp', 'email'], tpl: 'supply_mapping_result', pri: 'normal', vars: ['product_name', 'status', 'reason'], sub: { supplier: 'inventory' }, jump: { supplier: 'products.html' }, t: { zh: '供货映射 {{product_name}} {{status}}', en: 'Supply mapping {{product_name}}: {{status}}' }, b: { zh: '供货项 {{product_name}} 的映射审核{{status}}，说明：{{reason}}。', en: 'Mapping of {{product_name}} {{status}}: {{reason}}.' } },
    { c: 'supply.restore_request', n: '恢复供货申请待审核', src: '供应商供货', targets: ['platform'], cat: 'system', ch: ['inapp', 'email'], tpl: 'supply_restore_request', pri: 'normal', vars: ['supplier_name', 'product_name', 'reason'], jump: { platform: 'product-audit.html' }, t: { zh: '{{product_name}} 申请恢复供货', en: '{{product_name}} restore requested' }, b: { zh: '供应商 {{supplier_name}} 申请恢复 {{product_name}} 的供货，说明：{{reason}}，请在「供货变更审核」中审核。', en: '{{supplier_name}} requested restoring {{product_name}}: {{reason}}.' } },
    { c: 'supply.restore_result', n: '恢复供货审核结果', src: '审核中心', targets: ['supplier'], cat: 'system', ch: ['inapp', 'email'], tpl: 'supply_restore_result', pri: 'normal', vars: ['product_name', 'status', 'reason'], sub: { supplier: 'inventory' }, jump: { supplier: 'products.html' }, t: { zh: '{{product_name}} 恢复供货{{status}}', en: '{{product_name}} restore: {{status}}' }, b: { zh: '供货项 {{product_name}} 的恢复供货申请{{status}}，说明：{{reason}}。', en: 'Restore request for {{product_name}} {{status}}: {{reason}}.' } },
    { c: 'payment_auth.result', n: '支付授权/收款账户审核结果', src: '审核中心', targets: ['merchant'], cat: 'system', ch: ['inapp', 'email'], tpl: 'payment_auth_result', pri: 'normal', vars: ['ref_no', 'status', 'reason'], jump: { merchant: 'payment-settings.html' }, t: { zh: '支付授权申请 {{ref_no}} {{status}}', en: 'Payment authorization {{ref_no}}: {{status}}' }, b: { zh: '支付授权/收款账户变更申请 {{ref_no}} {{status}}，说明：{{reason}}。', en: 'Payment authorization {{ref_no}} {{status}}: {{reason}}.' } },

    /* ── 发放、会员、代理与营销 ── */
    { c: 'distribution.delivered', n: '权益/卡密发放完成', src: '发放工具', targets: ['consumer', 'enterprise'], cat: 'order', ch: ['inapp', 'email', 'push'], tpl: 'distribution_delivered', pri: 'normal', vars: ['ref_no', 'product_name'], jump: { consumer: 'use-management.html', enterprise: 'email-distribution.html' }, t: { zh: '{{product_name}} 已发放', en: '{{product_name}} delivered' }, b: { zh: '发放批次 {{ref_no}} 的 {{product_name}} 已发放，请前往查看使用码。', en: '{{product_name}} delivered in {{ref_no}}.' } },
    { c: 'distribution.failed', n: '权益/卡密发放失败', src: '发放工具', targets: ['enterprise'], cat: 'risk', ch: ['inapp', 'email'], tpl: 'distribution_failed', pri: 'urgent', vars: ['ref_no', 'reason'], jump: { enterprise: 'product-distribution.html' }, t: { zh: '发放批次 {{ref_no}} 发放失败', en: 'Distribution {{ref_no}} failed' }, b: { zh: '发放批次 {{ref_no}} 部分或全部发放失败，原因：{{reason}}，未发出的额度已退回，可重新发起。', en: 'Distribution {{ref_no}} failed: {{reason}}.' } },
    { c: 'lottery.won', n: '抽奖中奖', src: '抽奖活动', targets: ['consumer'], cat: 'system', ch: ['inapp', 'email', 'push'], tpl: 'lottery_won', pri: 'normal', vars: ['product_name', 'ref_no'], sub: { consumer: 'reward' }, jump: { consumer: 'use-management.html' }, t: { zh: '恭喜中奖：{{product_name}}', en: 'You won {{product_name}}' }, b: { zh: '您在活动 {{ref_no}} 中抽中 {{product_name}}，奖品已发放至「使用管理」。', en: 'You won {{product_name}} in {{ref_no}}.' } },
    { c: 'member.level_changed', n: '会员等级变更', src: '会员管理', targets: ['consumer', 'merchant'], cat: 'system', ch: ['inapp', 'push'], tpl: 'member_level_changed', pri: 'normal', vars: ['member_level'], jump: { consumer: 'profile.html', merchant: 'member-management.html' }, t: { zh: '会员等级已调整为 {{member_level}}', en: 'Member level: {{member_level}}' }, b: { zh: '您的会员等级已调整为 {{member_level}}，权益已同步生效。', en: 'Your level is now {{member_level}}.' } },
    { c: 'agent.applied', n: '代理申请待审核', src: '代理中心', targets: ['merchant', 'consumer'], cat: 'system', ch: ['inapp'], tpl: 'agent_applied', pri: 'normal', vars: ['ref_no'], jump: { merchant: 'agent-review.html', consumer: 'agent-center.html' }, t: { zh: '代理申请 {{ref_no}} 待审核', en: 'Agent application {{ref_no}} pending' }, b: { zh: '代理申请 {{ref_no}} 已提交，审核结果将通过站内信与邮件通知。', en: 'Application {{ref_no}} submitted.' } },
    { c: 'agent.approved', n: '代理申请已通过', src: '代理中心', targets: ['consumer'], cat: 'system', ch: ['inapp', 'email', 'push'], tpl: 'agent_approved', pri: 'normal', vars: ['ref_no'], jump: { consumer: 'agent-center.html' }, t: { zh: '代理申请 {{ref_no}} 已通过', en: 'Agent application {{ref_no}} approved' }, b: { zh: '恭喜，代理申请 {{ref_no}} 已通过，可前往代理中心获取推广链接。', en: 'Application {{ref_no}} approved.' } },
    { c: 'agent.rejected', n: '代理申请被驳回', src: '代理中心', targets: ['consumer'], cat: 'system', ch: ['inapp', 'email'], tpl: 'agent_rejected', pri: 'normal', vars: ['ref_no', 'reason'], jump: { consumer: 'agent-apply.html' }, t: { zh: '代理申请 {{ref_no}} 未通过', en: 'Agent application {{ref_no}} rejected' }, b: { zh: '代理申请 {{ref_no}} 未通过，原因：{{reason}}，可修改资料后重新申请。', en: 'Application {{ref_no}} rejected: {{reason}}.' } },
    { c: 'agent.expired', n: '代理申请已过期', src: '代理中心', targets: ['consumer', 'merchant'], cat: 'system', ch: ['inapp', 'email'], tpl: 'agent_expired', pri: 'normal', vars: ['ref_no'], jump: { consumer: 'agent-apply.html', merchant: 'agent-review.html' }, t: { zh: '代理申请 {{ref_no}} 已过期', en: 'Agent application {{ref_no}} expired' }, b: { zh: '代理申请 {{ref_no}} 超过 7 天未审核，已自动过期，申请人可重新提交。', en: 'Application {{ref_no}} expired after 7 days.' } },
    { c: 'agent.status_changed', n: '代理状态变更', src: '代理中心', targets: ['consumer'], cat: 'system', ch: ['inapp', 'email'], tpl: 'agent_status_changed', pri: 'normal', vars: ['status', 'reason'], jump: { consumer: 'agent-center.html' }, t: { zh: '代理资格已{{status}}', en: 'Agent status: {{status}}' }, b: { zh: '您的代理资格已{{status}}，说明：{{reason}}；禁用期间不产生新佣金，已结算佣金不受影响。', en: 'Your agent status is now {{status}}: {{reason}}.' } },
    { c: 'agent.referral_reward', n: '推荐代理发展奖励', src: '代理中心', targets: ['consumer'], cat: 'fund', ch: ['inapp', 'push'], tpl: 'agent_referral_reward', pri: 'normal', vars: ['user_name', 'amount'], sub: { consumer: 'reward' }, jump: { consumer: 'agent-referral.html' }, t: { zh: '获得发展奖励 {{amount}}', en: 'Referral reward {{amount}}' }, b: { zh: '您推荐的 {{user_name}} 已通过代理审核，发展奖励 {{amount}} 已计入佣金。', en: '{{user_name}} became an agent; reward {{amount}} credited.' } },
    { c: 'commission.settled', n: '佣金已结算', src: '佣金结算', targets: ['consumer'], cat: 'fund', ch: ['inapp', 'push'], tpl: 'commission_settled', pri: 'normal', vars: ['order_no', 'amount'], sub: { consumer: 'reward' }, jump: { consumer: 'agent-commission.html' }, t: { zh: '佣金 {{amount}} 已结算', en: 'Commission {{amount}} settled' }, b: { zh: '订单 {{order_no}} 的佣金 {{amount}} 已结算入可提现余额。', en: 'Commission {{amount}} from {{order_no}} settled.' } },
    { c: 'commission.reverted', n: '佣金已回退', src: '佣金结算', targets: ['consumer'], cat: 'fund', ch: ['inapp', 'email'], tpl: 'commission_reverted', pri: 'normal', vars: ['order_no', 'amount', 'reason'], sub: { consumer: 'reward' }, jump: { consumer: 'agent-commission.html' }, t: { zh: '佣金 {{amount}} 已回退', en: 'Commission {{amount}} reverted' }, b: { zh: '订单 {{order_no}} {{reason}}，对应佣金 {{amount}} 已回退。', en: 'Commission {{amount}} from {{order_no}} reverted: {{reason}}.' } },
    { c: 'invite.rewarded', n: '邀请奖励到账', src: '邀请有礼', targets: ['consumer'], cat: 'fund', ch: ['inapp', 'push'], tpl: 'invite_rewarded', pri: 'normal', vars: ['user_name', 'amount'], sub: { consumer: 'reward' }, jump: { consumer: 'invite.html' }, t: { zh: '邀请奖励 {{amount}} 已到账', en: 'Invite reward {{amount}} credited' }, b: { zh: '好友 {{user_name}} 已完成首单，邀请奖励 {{amount}} 已发放至消费金账户，仅可用于下单抵扣。', en: '{{user_name}} completed a first order; reward {{amount}} credited.' } },
    { c: 'invite.recalled', n: '邀请奖励已追回', src: '邀请有礼', targets: ['consumer'], cat: 'fund', ch: ['inapp', 'email'], tpl: 'invite_recalled', pri: 'normal', vars: ['amount', 'reason'], sub: { consumer: 'reward' }, jump: { consumer: 'invite.html' }, t: { zh: '邀请奖励 {{amount}} 已追回', en: 'Invite reward {{amount}} recalled' }, b: { zh: '邀请奖励 {{amount}} 已追回，原因：{{reason}}。', en: 'Invite reward {{amount}} recalled: {{reason}}.' } },
    { c: 'coupon.received', n: '优惠券到账', src: '营销中心', targets: ['consumer'], cat: 'system', ch: ['inapp', 'push'], tpl: 'coupon_received', pri: 'normal', vars: ['amount', 'time'], sub: { consumer: 'reward' }, jump: { consumer: 'coupons.html' }, t: { zh: '{{amount}} 优惠券已到账', en: '{{amount}} coupon received' }, b: { zh: '一张 {{amount}} 优惠券已放入您的账户，有效期至 {{time}}。', en: 'A {{amount}} coupon was added; valid until {{time}}.' } },
    { c: 'coupon.expiring', n: '优惠券即将到期', src: '营销中心', targets: ['consumer'], cat: 'system', ch: ['inapp', 'push'], tpl: 'coupon_expiring', pri: 'normal', vars: ['count', 'time'], sub: { consumer: 'reward' }, jump: { consumer: 'coupons.html' }, t: { zh: '{{count}} 张优惠券即将到期', en: '{{count}} coupons expiring' }, b: { zh: '您有 {{count}} 张优惠券将于 {{time}} 到期，请尽快使用。', en: '{{count}} coupons expire on {{time}}.' } },

    /* ── 账号、站点与平台运营 ── */
    { c: 'account.created', n: '账号已开通/密码已重置', src: '账号管理', targets: ['platform', 'merchant', 'enterprise', 'supplier', 'consumer'], cat: 'system', ch: ['inapp', 'email'], tpl: 'account_created', pri: 'normal', vars: ['user_name', 'site_name'], jump: { platform: 'dashboard.html', merchant: 'account-info.html', enterprise: 'profile.html', supplier: 'profile-settings.html', consumer: 'profile.html' }, t: { zh: '{{user_name}}，您的账号已开通', en: 'Account {{user_name}} ready' }, b: { zh: '您在 {{site_name}} 的账号 {{user_name}} 已开通或密码已重置，请通过邮件中的初始化链接设置密码后登录。', en: 'Account {{user_name}} on {{site_name}} is ready; set your password via the email link.' } },
    { c: 'account.status_changed', n: '账号状态变更', src: '账号管理', targets: ['merchant', 'supplier', 'enterprise'], cat: 'risk', ch: ['inapp', 'email'], tpl: 'account_status_changed', pri: 'urgent', vars: ['status', 'reason'], jump: { merchant: 'account-info.html', supplier: 'profile-settings.html', enterprise: 'profile.html' }, t: { zh: '账号状态已变更为{{status}}', en: 'Account status: {{status}}' }, b: { zh: '您的账号状态已变更为「{{status}}」，说明：{{reason}}；停用期间不能登录与交易，如有疑问请联系为您开通账号的服务方。', en: 'Your account is now {{status}}: {{reason}}.' } },
    { c: 'account.security', n: '账号安全提醒', src: '账号安全', targets: ['platform', 'merchant', 'enterprise', 'supplier', 'consumer'], cat: 'risk', ch: ['inapp', 'email', 'push'], tpl: 'account_security', pri: 'urgent', vars: ['reason', 'time'], jump: { platform: 'dashboard.html', merchant: 'account-info.html', enterprise: 'profile.html', supplier: 'profile-settings.html', consumer: 'profile.html' }, t: { zh: '账号安全提醒', en: 'Account security alert' }, b: { zh: '您的账号于 {{time}} {{reason}}；如非本人操作，请立即修改密码并联系客服。', en: 'Security event at {{time}}: {{reason}}.' } },
    { c: 'site.force_disabled', n: '站点被强制停用', src: '平台运营', targets: ['merchant'], cat: 'risk', ch: ['inapp', 'email', 'tg'], tpl: 'site_force_disabled', pri: 'urgent', vars: ['site_name', 'reason'], jump: { merchant: 'mall-list.html' }, t: { zh: '站点 {{site_name}} 已被平台停用', en: 'Site {{site_name}} disabled' }, b: { zh: '站点 {{site_name}} 已被平台强制停用，原因：{{reason}}；整改完成后请联系平台恢复。', en: 'Site {{site_name}} disabled by platform: {{reason}}.' } },
    { c: 'template.disabled', n: '商城模版停用/取消授权', src: '平台运营', targets: ['merchant'], cat: 'system', ch: ['inapp', 'email'], tpl: 'template_disabled', pri: 'normal', vars: ['template_name', 'reason'], jump: { merchant: 'mall-templates.html' }, t: { zh: '模版 {{template_name}} 已停用', en: 'Template {{template_name}} disabled' }, b: { zh: '商城模版 {{template_name}} 已停用或取消授权，原因：{{reason}}；正在使用的站点请尽快切换模版。', en: 'Template {{template_name}} disabled: {{reason}}.' } },
    { c: 'system.announcement', n: '平台公告/规则调整', src: '平台运营', targets: ['platform', 'merchant', 'enterprise', 'supplier', 'consumer'], cat: 'system', ch: ['inapp', 'email'], tpl: 'system_announcement', pri: 'normal', vars: ['ref_no'], jump: { platform: 'dashboard.html', merchant: 'dashboard.html', enterprise: 'dashboard.html', supplier: 'dashboard.html', consumer: 'index.html' }, t: { zh: '平台公告：{{ref_no}}', en: 'Announcement: {{ref_no}}' }, b: { zh: '平台公告 {{ref_no}} 已发布，请登录各端通知中心查看详情。', en: 'Announcement {{ref_no}} published.' } }
  ];

  var DEMO_VARS = {
    order_no: 'MO20261106001', amount: '$168.00', settlement_no: 'JS202611001',
    supplier_name: '星辰科技有限公司', user_name: '张经理', site_name: '香港站', link: 'dashboard.html',
    refund_no: 'RF20261106001', withdraw_no: 'WD20261106001', balance: '$4,286.50',
    threshold: '$5,000.00', risk_type: '畅捷支付成功率下降，已切换备用路由', reason: '接口超时',
    member_level: '黄金会员', ref_no: 'NC20261106001', count: '5',
    time: '2026-11-06 10:00', product_name: 'Steam 礼品卡 $50 (US)', template_name: '节日营销模版',
    status: '已通过'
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
    /* 2026-11-09：清理与裁决冲突 / 无业务来源的演示种子（已从各端种子数组删除，这里清掉已持久化的副本） */
    if (db.messages) db.messages = db.messages.filter(function (m) {
      return !(m.seed && (RETIRED_SEEDS.indexOf(m.id) > -1 || RETIRED_SEED_TITLES.some(function (t) { return String(m.title || '').indexOf(t) > -1; })));
    });
    /* 事件目录扩充（2026-11-09）：补齐缺失的事件模版；未被运营编辑过的预置模版同步为最新正文 */
    if (db.templates) {
      buildTemplates().forEach(function (t) {
        var old = templateOf(db, t.code);
        if (!old) db.templates.push(t);
        else if (t.event && (old.updated === '2026-11-06 09:00' || old.updated === TPL_STAMP)) { Object.keys(t).forEach(function (k) { old[k] = t[k]; }); }
      });
    }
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
  var RETIRED_SEEDS = ['seed:supplier:N009', 'seed:enterprise:N007'];
  var RETIRED_SEED_TITLES = ['提现申请审核通过', '本月结算批次待生成', '代理佣金余额超', '客户反馈通知'];
  var TPL_STAMP = '2026-11-09 09:00';
  function buildTemplates() {
    var arr = EVENTS.map(function (ev) {
      return {
        id: ev.tpl, code: ev.tpl, name: ev.n, channel: ev.ch[0], langKey: 'notify.' + ev.c,
        event: ev.c, status: '已发布', updated: TPL_STAMP, vars: ev.vars.map(function (v) { return '{{' + v + '}}'; }),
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
  function subTypeFor(scope, cat, eventCode) {
    var ev = eventCode ? eventOf(eventCode) : null;
    if (ev && ev.sub && ev.sub[scope]) return ev.sub[scope];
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
  /* ── 投递寻址与身份可见性（2026-11-09）──
     消息 receiverId：'*' = 本端全体；否则为端内身份 ID（商户 m002 / 消费账号 acc009 / 供应商 SUP015 / 企业 e001）。
     收件箱只显示「本端 + 发给当前身份或全体」；全体消息的已读/删除按身份分别记录（m.states[身份]）。 */
  var ALL = '*';
  var idOverride = {};
  function ss(k) { try { return global.sessionStorage && global.sessionStorage.getItem(k); } catch (e) { return null; } }
  function ls(k) { try { return global.localStorage && global.localStorage.getItem(k); } catch (e) { return null; } }
  /* 当前身份：显式设置 → 各端现有身份来源；解析不到返回 null（不过滤） */
  function identityOf(scope) {
    if (idOverride[scope] !== undefined) return idOverride[scope];
    try {
      if (scope === 'merchant') {
        if (global.FuloMaTenant && typeof global.FuloMaTenant.merchantId === 'function') return global.FuloMaTenant.merchantId() || null;
        if (global.TDBH && typeof global.TDBH.merchantId === 'function') return global.TDBH.merchantId() || null;
      } else if (scope === 'consumer') {
        if (global.FY && global.FY.tenant && typeof global.FY.tenant.account === 'function') {
          var a = global.FY.tenant.account(); return a && a.id ? String(a.id) : null;
        }
      } else if (scope === 'enterprise') {
        if (global.FuloMaEnt && typeof global.FuloMaEnt.enterpriseId === 'function') return global.FuloMaEnt.enterpriseId() || null;
        if (global.FER && typeof global.FER.currentId === 'function') return global.FER.currentId();
      } else if (scope === 'supplier') {
        /* 供应商端身份统一委托供应商注册表 FSR（data/supplier-registry.js）；未加载时同序回退：演示覆盖 → 本地记忆 → SUP015 */
        if (global.FSR && typeof global.FSR.currentId === 'function') return global.FSR.currentId();
        return ss('mockSupplierId') || ls('fuloma:supplier:id') || 'SUP015';
      }
    } catch (e) { }
    return null; /* platform：运营共享收件箱，不按个人过滤 */
  }
  function setIdentity(scope, id) {
    if (id === undefined) delete idOverride[scope]; else idOverride[scope] = id;
    changed(); return identityOf(scope);
  }
  function receiversOf(to, scope) {
    var v = to && to[scope];
    if (v === undefined || v === null || v === '') return [ALL];
    var arr = [].concat(v).map(String).filter(function (x, i, a) { return x && a.indexOf(x) === i; });
    return !arr.length || arr.indexOf(ALL) > -1 ? [ALL] : arr;
  }
  function receiverLabel(scope, rid) { return scopeName(scope) + (rid === ALL ? '（全体）' : ' · ' + rid); }
  function visibleTo(m, me) {
    return me === null || me === undefined || !m.receiverId || m.receiverId === ALL || String(m.receiverId) === String(me);
  }
  function isBroadcast(m) { return !m.receiverId || m.receiverId === ALL; }
  function stateOf(m, me) {
    if (isBroadcast(m) && me && m.states && m.states[me]) return m.states[me];
    return m.readState;
  }
  function setStateFor(m, me, st) {
    if (isBroadcast(m) && me) { m.states = m.states || {}; m.states[me] = st; }
    else m.readState = st;
  }
  function mine(m, scope, me) { return m.scope === scope && visibleTo(m, me); }

  /* 视图别名：兼容各端页面原有的 read / cat / type / content / summary 字段 */
  function view(m, me) {
    if (me === undefined) me = identityOf(m.scope);
    var rs = stateOf(m, me);
    return {
      id: m.id, eventCode: m.eventCode, templateCode: m.templateCode,
      category: m.category, subType: m.subType, cat: m.subType || m.category, type: m.subType || m.category,
      title: m.title, summary: m.summary, body: m.body, content: m.body,
      scope: m.scope, receiver: m.receiver, channels: m.channels || [], channelNames: (m.channels || []).map(channelName),
      sendStatus: m.sendStatus, status: m.sendStatus, readState: rs,
      read: rs === 'read', priority: m.priority, lang: m.lang, receiverId: m.receiverId || ALL,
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
      receiver: raw.receiver || scopeName(scope), receiverId: raw.receiverId ? String(raw.receiverId) : ALL,
      channels: raw.channels || ['inapp'],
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
      retryCount: o.retryCount || 0, dedupKey: o.dedupKey, scopes: o.scopes || [], receiverIds: o.receiverIds || [ALL],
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
      retryCount: 0, dedupKey: p.dedupKey || '', scopes: p.scopes || [], receiverIds: p.receiverIds || [ALL],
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
    /* ref = 展示用业务单号；opts.ref（如重试批次号、恢复申请 ID）优先作为去重单号，且为永久幂等 */
    var ref = vars.ref_no || vars.order_no || vars.settlement_no || vars.refund_no || vars.withdraw_no || opts.ref || '';
    var title = render(tpl ? tpl.titles['zh-CN'] : ev.t.zh, vars);
    var body = render(tpl ? tpl.contents['zh-CN'] : ev.b.zh, vars);
    targets.forEach(function (scope) {
      var sub = (db.subscriptions[scope] || {})[eventCode] || ev.ch.slice();
      var evCh = scopeChannels(scope, ev.ch);
      var allowed = evCh.filter(function (c) {
        return sub.indexOf(c) > -1 && db.channelConfig[c] !== false;
      });
      if (scope === 'consumer' && db.scopeConfig.consumer && !db.scopeConfig.consumer.push) {
        allowed = allowed.filter(function (c) { return c !== 'push'; });
      }
      /* inapp 兜底必达：任何事件必须投递站内信 */
      if (allowed.indexOf('inapp') === -1) {
        allowed.unshift('inapp');
      }
      var degraded = evCh.filter(function (c) { return sub.indexOf(c) > -1 && db.channelConfig[c] === false; });
      var dndDefer = scope === 'merchant' && ev.pri !== 'urgent' && inDnd(db);
      /* opts.jump[scope] 可覆盖落地页（如企业充值的平台审核页为 enterprise-user-recharge.html） */
      var jump = (opts.jump && opts.jump[scope]) || (ev.jump || {})[scope] || 'dashboard.html';
      var status = dndDefer ? '待发送' : (allowed.length ? '已发送' : '发送失败');
      /* 投递寻址：opts.to[scope] 指定端内接收人（字符串或数组）；未指定或 '*' = 本端全体 */
      receiversOf(opts.to, scope).forEach(function (rid) {
        var label = receiverLabel(scope, rid);
        /* 同一单据同日多次状态变化：vars.status 纳入去重键；无 status 变量的事件由业务方传 opts.ref（如重试批次号）区分 */
        var dedupKey = eventCode + '|' + (opts.ref || ref) + '|' + scope + '|' + rid + '|' + (vars.user_name || 'all') + (vars.status ? '|' + vars.status : '');
        var dup = db.messages.some(function (m) {
          /* 显式业务单号 opts.ref（如熔断恢复申请 ID）= 永久幂等；否则同日幂等 */
          return m.dedupKey === dedupKey && m.readState !== 'deleted' && (opts.ref ? true : dayOf(m.time) === dayOf(now()));
        });
        if (dup) { out.skipped.push(scope + (rid === ALL ? '' : ':' + rid) + '(幂等去重)'); return; }
        var rec = addOutbox(db, {
          eventCode: eventCode, templateCode: tpl ? tpl.code : 'builtin',
          type: categoryLabel(ev.cat), category: ev.cat, subtype: eventCode,
          title: title, content: body, receiver: label, receiverIds: [rid],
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
          category: ev.cat, subType: subTypeFor(scope, ev.cat, eventCode), title: title,
          summary: body.slice(0, 60), body: body, channels: allowed,
          sendStatus: status, readState: 'unread', priority: ev.pri,
          ref: ref, href: jump, linkText: '前往处理', dedupKey: dedupKey,
          receiver: label, receiverId: rid, sender: ev.src, degraded: degraded, time: now()
        }, scope);
        db.messages.unshift(m);
        out.sent.push(m.id);
      });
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
      sender: p.sender || '平台运营', channels: ch, scopes: scopes, receiverIds: scopes.length === 1 ? receiversOf(p.to, scopes[0]) : [ALL],
      status: status, sendState: scheduled ? 'scheduled' : (ch.length ? 'sent' : 'failed'),
      scheduledAt: p.scheduledAt || '', failReason: ch.length ? '' : '全部渠道不可用'
    });
    if (!scheduled && ch.length) {
      scopes.forEach(function (scope) { receiversOf(p.to, scope).forEach(function (rid) {
        db.messages.unshift(normalize({ receiverId: rid,
          id: nextId(db, 'NC'), eventCode: 'manual.notice', templateCode: p.templateCode || '',
          category: p.category || 'system', subType: subTypeFor(scope, p.category || 'system'), title: p.title,
          summary: String(p.content).slice(0, 60), body: p.content, channels: ch,
          sendStatus: status, readState: 'unread', priority: p.priority || 'normal',
          href: 'dashboard.html', linkText: '查看详情', receiver: receiverLabel(scope, rid),
          sender: p.sender || '平台运营', time: now()
        }, scope));
      }); });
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
      o.scopes.forEach(function (scope) { (o.receiverIds || [ALL]).forEach(function (rid) {
        if (o.dedupKey && db.messages.some(function (m) { return m.dedupKey === o.dedupKey && m.scope === scope; })) return;
        db.messages.unshift(normalize({ receiverId: rid,
          id: nextId(db, 'NC'), eventCode: o.eventCode, templateCode: o.templateCode,
          category: o.category, subType: subTypeFor(scope, o.category, o.eventCode),
          title: o.title, summary: String(o.content).slice(0, 60), body: o.content,
          channels: ch, sendStatus: '已发送', readState: 'unread', priority: o.priority,
          href: 'dashboard.html', linkText: '查看详情', dedupKey: o.dedupKey,
          receiver: receiverLabel(scope, rid), sender: o.sender, time: now()
        }, scope));
        n++;
      }); });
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
      (o.scopes || []).forEach(function (scope) { (o.receiverIds || [ALL]).forEach(function (rid) {
        db.messages.unshift(normalize({
          id: nextId(db, 'NC'), eventCode: o.eventCode, templateCode: o.templateCode,
          category: o.category, subType: subTypeFor(scope, o.category, o.eventCode), title: o.title, body: o.content,
          channels: ch, sendStatus: '已发送', readState: 'unread', priority: o.priority,
          href: 'dashboard.html', linkText: '查看详情', receiver: receiverLabel(scope, rid), receiverId: rid,
          sender: o.sender, time: now()
        }, scope));
      }); });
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
  /* opts.receiverId 显式指定身份；缺省按 identityOf(scope) 自动解析 */
  function meOf(scope, opts) { return opts && opts.receiverId !== undefined ? opts.receiverId : identityOf(scope); }
  function list(scope, opts) {
    var db = read(); opts = opts || {};
    var me = meOf(scope, opts);
    var arr = db.messages.filter(function (m) {
      if (!mine(m, scope, me) || stateOf(m, me) === 'deleted' || m.deferred) return false;
      if (opts.category && opts.category !== 'all' && m.category !== opts.category) return false;
      if (opts.subType && m.subType !== opts.subType) return false;
      if (opts.unreadOnly && stateOf(m, me) !== 'unread') return false;
      if (opts.from && dayOf(m.time) < opts.from) return false;
      if (opts.to && dayOf(m.time) > opts.to) return false;
      if (opts.keyword) {
        var k = String(opts.keyword).toLowerCase();
        if ((m.title + ' ' + m.summary + ' ' + m.body + ' ' + m.ref).toLowerCase().indexOf(k) < 0) return false;
      }
      return true;
    });
    arr.sort(function (a, b) { return a.time < b.time ? 1 : (a.time > b.time ? -1 : 0); });
    return arr.map(function (m) { return view(m, me); });
  }
  function get(id) { var m = findMessage(read(), id); return m ? view(m) : null; }
  function unread(scope, category, receiverId) {
    var me = receiverId !== undefined ? receiverId : identityOf(scope);
    return read().messages.filter(function (m) {
      return mine(m, scope, me) && stateOf(m, me) === 'unread' && !m.deferred &&
        (!category || category === 'all' || m.category === category);
    }).length;
  }
  function setReadState(id, state) {
    var db = read(), m = findMessage(db, id);
    if (!m) return false;
    setStateFor(m, identityOf(m.scope), state); write(db); return true;
  }
  function markRead(id) { return setReadState(id, 'read'); }
  function markUnread(id) { return setReadState(id, 'unread'); }
  function remove(id) { return setReadState(id, 'deleted'); }
  function markAllRead(scope, receiverId) {
    var db = read(), n = 0, me = receiverId !== undefined ? receiverId : identityOf(scope);
    db.messages.forEach(function (m) {
      if (mine(m, scope, me) && stateOf(m, me) === 'unread' && !m.deferred) { setStateFor(m, me, 'read'); n++; }
    });
    if (n) write(db); return n;
  }
  function clearRead(scope, receiverId) {
    var db = read(), n = 0, me = receiverId !== undefined ? receiverId : identityOf(scope);
    db.messages.forEach(function (m) {
      if (mine(m, scope, me) && stateOf(m, me) === 'read') { setStateFor(m, me, 'deleted'); n++; }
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
    (o.scopes || []).forEach(function (scope) { (o.receiverIds || [ALL]).forEach(function (rid) {
      db.messages.unshift(normalize({
        id: nextId(db, 'NC'), eventCode: o.eventCode, templateCode: o.templateCode,
        category: o.category, subType: subTypeFor(scope, o.category, o.eventCode), title: o.title, body: o.content,
        channels: o.channels, sendStatus: '已发送', readState: 'unread',
        href: 'dashboard.html', linkText: '查看详情', receiver: receiverLabel(scope, rid), receiverId: rid,
        sender: o.sender, time: now()
      }, scope));
    }); });
    write(db); return outboxView(o);
  }
  function subscription(scope) {
    var db = read(), out = {};
    EVENTS.forEach(function (ev) {
      var s = db.subscriptions[scope] || {};
      out[ev.c] = s[ev.c] ? s[ev.c].slice() : scopeChannels(scope, ev.ch);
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
    SUBTYPE_MAP: SUBTYPE_MAP, COMMON_VARS: COMMON_VARS, EVENTS: EVENTS, SCOPE_CHANNELS: SCOPE_CHANNELS, scopeChannels: scopeChannels,
    scopeName: scopeName, channelName: channelName, categoryOf: categoryOf, subTypeFor: subTypeFor, eventOf: eventOf,
    render: render, validateVars: validateVars, now: now, inDnd: inDnd,
    init: function () { var db = read(); if (!memory) memory = db; prune(); deliverPending(); return db; },
    peekUnread: function (scope) { return unread(scope); },
    ALL: ALL, identity: identityOf, setIdentity: setIdentity, visibleTo: visibleTo,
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
