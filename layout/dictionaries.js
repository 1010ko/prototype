/* ============================================================
 * dictionaries.js — 业务字典 / 系统字典 共享种子 + 填充助手
 * 原型无后端，数据为内存态（刷新即重置）；真实系统应替换为 API 拉取。
 * 所有页面通过 <script src="../layout/dictionaries.js"></script> 引入后即可使用。
 *
 * 字段口径：
 *  - 业务字典 BIZ_DICT：与业务对象强相关的枚举（行业、供应商、结算、订单、退款、审核、商品、商户等）。
 *  - 系统字典 SYS_DICT：系统运行级枚举 / 状态码（启停、优先级、开关、语言、货币、时区、通知、日志、存储、风控、权限等）。
 *  - 每项为 { code, name, status, sort }；code 同时作为 <select> 的 value 与展示反查键。
 *
 * 2026-08-07 梳理：将平台端（admin）散落于各页面的硬编码枚举 consolid 为权威字典。
 *  本批落地「无冲突字段」+「同概念补值（扩展现有 key）」+「5 个冲突独立 key」。
 *  冲突概念（口径不同，保留为独立 key，不强行统一）：
 *  supplier-level（九档 vs supplier-grade A/B/C）、mall-order-status（vs order-status）、
 *  settlement-ticket-status（vs audit-status）、refund-monitor-status（vs refund-status）、
 *  product-category（vs industry）。
 * ============================================================ */
(function (global) {
  'use strict';

  /* ---------- 业务字典（业务对象强相关枚举） ---------- */
  global.BIZ_DICT = [
    {
      key: 'industry', name: '行业', desc: '供应商主营行业（数字商品类目）',
      options: [
        { code: '话费充值', name: '话费充值', status: 'active', sort: 1 },
        { code: '视频会员', name: '视频会员', status: 'active', sort: 2 },
        { code: '游戏充值', name: '游戏充值', status: 'active', sort: 3 },
        { code: '电商卡券', name: '电商卡券', status: 'active', sort: 4 },
        { code: '音乐会员', name: '音乐会员', status: 'active', sort: 5 }
      ]
    },
    {
      key: 'supplier-grade', name: '供应商等级', desc: '供应商评级（A/B/C）',
      options: [
        { code: 'A级', name: 'A级', status: 'active', sort: 1 },
        { code: 'B级', name: 'B级', status: 'active', sort: 2 },
        { code: 'C级', name: 'C级', status: 'active', sort: 3 }
      ]
    },
    {
      key: 'supplier-status', name: '供应商运营状态', desc: '供应商运营状态（人工管控）',
      options: [
        { code: '正常', name: '正常', status: 'active', sort: 1 },
        { code: '停用', name: '停用', status: 'active', sort: 2 },
        { code: '终止', name: '终止', status: 'active', sort: 3 }
      ]
    },
    {
      key: 'entity-type', name: '实体运营类型', desc: '供应商实体运营形式',
      options: [
        { code: '企业', name: '企业', status: 'active', sort: 1 },
        { code: '个人', name: '个人', status: 'active', sort: 2 }
      ]
    },
    {
      key: 'settle-method', name: '结算方式', desc: '供应商结算收款方式',
      options: [
        { code: '线上支付到账', name: '线上支付到账', status: 'active', sort: 1 },
        { code: '余额账号', name: '余额账号', status: 'active', sort: 2 },
        { code: '线下公对公打款', name: '线下公对公打款', status: 'active', sort: 3 }
      ]
    },
    {
      key: 'settle-type', name: '结算类型', desc: '结算触发类型',
      options: [
        { code: '账期结算', name: '账期结算', status: 'active', sort: 1 },
        { code: '人工结算', name: '人工结算', status: 'active', sort: 2 },
        { code: '实时结算', name: '实时结算', status: 'active', sort: 3 }
      ]
    },
    {
      // 2026-11-09 拆分：结算周期（出账节奏，code 与 TDB.merchants.settlementCycle 同枚举）与观察期（T+N，见 settle-observe）是两个独立概念
      key: 'settle-cycle', name: '结算周期', desc: '出账节奏（多久出一次结算单）；商户取 prepaid/monthly/quarterly，周结仅供应商协议使用',
      options: [
        { code: 'prepaid', name: '预付扣款（不出账）', status: 'active', sort: 1 },
        { code: 'weekly', name: '周结', status: 'active', sort: 2 },
        { code: 'monthly', name: '月结', status: 'active', sort: 3 },
        { code: 'quarterly', name: '季结', status: 'active', sort: 4 }
      ]
    },
    {
      key: 'settle-observe', name: '观察期', desc: '款项释放为可结算前的冻结/账期天数（T+N），与结算周期独立；商户冻结池默认 T+30（参数 merchant.settlement.freeze.days）',
      options: [
        { code: 'T+0', name: 'T+0', status: 'active', sort: 1 },
        { code: 'T+1', name: 'T+1', status: 'active', sort: 2 },
        { code: 'T+2', name: 'T+2', status: 'active', sort: 3 },
        { code: 'T+3', name: 'T+3', status: 'active', sort: 4 },
        { code: 'T+7', name: 'T+7', status: 'active', sort: 5 },
        { code: 'T+15', name: 'T+15', status: 'active', sort: 6 },
        { code: 'T+30', name: 'T+30', status: 'active', sort: 7 }
      ]
    },
    {
      key: 'risk-level', name: '风险等级', desc: '风险监控等级',
      options: [
        { code: '正常', name: '正常', status: 'active', sort: 1 },
        { code: '可疑', name: '可疑', status: 'active', sort: 2 },
        { code: '高风险', name: '高风险', status: 'active', sort: 3 }
      ]
    },
    {
      key: 'allocation-method', name: '分配方式', desc: '订单分配策略',
      options: [
        { code: '区域就近', name: '区域就近', status: 'active', sort: 1 },
        { code: '时效优先', name: '时效优先', status: 'active', sort: 2 },
        { code: '成本最优', name: '成本最优', status: 'active', sort: 3 },
        { code: '优先级', name: '优先级', status: 'active', sort: 4 },
        { code: '轮询', name: '轮询', status: 'active', sort: 5 },
        { code: '权重', name: '权重', status: 'active', sort: 6 },
        { code: '随机', name: '随机', status: 'active', sort: 7 }
      ]
    },
    {
      key: 'order-status', name: '订单/履约状态', desc: '订单生命周期状态',
      options: [
        { code: '待支付', name: '待支付', status: 'active', sort: 1 },
        { code: '已支付', name: '已支付', status: 'active', sort: 2 },
        { code: '已完成', name: '已完成', status: 'active', sort: 3 },
        { code: '已退款', name: '已退款', status: 'active', sort: 4 },
        { code: '已取消', name: '已取消', status: 'active', sort: 5 }
      ]
    },
    {
      key: 'refund-status', name: '退款状态', desc: '退款单生命周期状态',
      options: [
        { code: '待退款', name: '待退款', status: 'active', sort: 1 },
        { code: '退款中', name: '退款中', status: 'active', sort: 2 },
        { code: '已退款', name: '已退款', status: 'active', sort: 3 },
        { code: '退款失败', name: '退款失败', status: 'active', sort: 4 }
      ]
    },
    {
      key: 'audit-status', name: '审核状态', desc: '审核类业务状态（结算审核 / 提现审核等）',
      options: [
        { code: '待审核', name: '待审核', status: 'active', sort: 1 },
        { code: '已通过', name: '已通过', status: 'active', sort: 2 },
        { code: '已驳回', name: '已驳回', status: 'active', sort: 3 }
      ]
    },

    /* ===== 2026-08-07 平台字段梳理新增（业务侧·无冲突） ===== */
    {
      key: 'order-type', name: '订单类型', desc: '订单业务类型',
      options: [
        { code: '普通', name: '普通', status: 'active', sort: 1 },
        { code: 'API', name: 'API', status: 'active', sort: 2 },
        { code: '采购', name: '采购', status: 'active', sort: 3 },
        { code: '商户', name: '商户', status: 'active', sort: 4 }
      ]
    },
    {
      key: 'order-source', name: '订单来源', desc: '订单发起方',
      options: [
        { code: 'mall', name: '商城用户', status: 'active', sort: 1 },
        { code: 'enterprise', name: '经营方（企业用户）', status: 'active', sort: 2 }
      ]
    },
    {
      key: 'assign-status', name: '分配状态', desc: '订单分配状态',
      options: [
        { code: '已分配', name: '已分配', status: 'active', sort: 1 },
        { code: '未分配', name: '未分配', status: 'active', sort: 2 }
      ]
    },
    {
      key: 'fulfill-status', name: '平台履约状态', desc: '平台采购单履约/分配状态',
      options: [
        { code: '待支付', name: '待支付', status: 'active', sort: 1 },
        { code: '未分配', name: '未分配', status: 'active', sort: 2 },
        { code: '待确认', name: '待确认', status: 'active', sort: 3 },
        { code: '已分配', name: '已分配', status: 'active', sort: 4 },
        { code: '已发货', name: '已发货', status: 'active', sort: 5 },
        { code: '待完成', name: '待完成', status: 'active', sort: 6 },
        { code: '已完成', name: '已完成', status: 'active', sort: 7 },
        { code: '待重新分配', name: '待重新分配', status: 'active', sort: 8 },
        { code: '履约失败', name: '履约失败', status: 'active', sort: 9 },
        { code: '已完成(异常)', name: '已完成(异常)', status: 'active', sort: 10 },
        { code: '已取消', name: '已取消', status: 'active', sort: 11 },
        { code: '退款中', name: '退款中', status: 'active', sort: 12 },
        { code: '已退款', name: '已退款', status: 'active', sort: 13 }
      ]
    },
    {
      key: 'merchant-order-status', name: '商户订单状态', desc: '商户侧订单状态',
      options: [
        { code: 'processing', name: '处理中', status: 'active', sort: 1 },
        { code: 'completed', name: '已完成', status: 'active', sort: 2 },
        { code: 'disputed', name: '争议中', status: 'active', sort: 3 },
        { code: 'refunded', name: '已退款', status: 'active', sort: 4 }
      ]
    },
    {
      key: 'purchase-order-status', name: '企业采购单状态', desc: '企业用户采购单状态',
      options: [
        { code: 'pending_pay', name: '待支付', status: 'active', sort: 1 },
        { code: 'paid', name: '已支付', status: 'active', sort: 2 },
        { code: 'card_inbound', name: '卡密入库中', status: 'active', sort: 3 },
        { code: 'completed', name: '已完成', status: 'active', sort: 4 },
        { code: 'failed', name: '履约失败', status: 'active', sort: 5 },
        { code: 'cancelled', name: '已取消', status: 'active', sort: 6 }
      ]
    },
    {
      key: 'pay-status', name: '支付状态', desc: '支付单状态',
      options: [
        { code: 'unpaid', name: '未支付', status: 'active', sort: 1 },
        { code: 'paid', name: '已支付', status: 'active', sort: 2 }
      ]
    },
    {
      key: 'card-type', name: '卡密类型', desc: '卡密/激活码类型',
      options: [
        { code: 'card-key', name: '卡密', status: 'active', sort: 1 },
        { code: 'activation', name: '激活码', status: 'active', sort: 2 },
        { code: 'recharge', name: '充值额度', status: 'active', sort: 3 }
      ]
    },
    {
      key: 'allocation-status', name: '供应商分配状态', desc: '供货分配流转状态',
      options: [
        { code: 'pending', name: '待分配', status: 'active', sort: 1 },
        { code: 'allocated', name: '已分配待发货', status: 'active', sort: 2 },
        { code: 'shipped', name: '已发货', status: 'active', sort: 3 },
        { code: 'completed', name: '已完成', status: 'active', sort: 4 },
        { code: 'failed', name: '分配失败', status: 'active', sort: 5 }
      ]
    },
    {
      key: 'allocation-result', name: '分配执行结果', desc: '分配任务执行结果',
      options: [
        { code: '分配成功', name: '分配成功', status: 'active', sort: 1 },
        { code: '待重试', name: '待重试', status: 'active', sort: 2 },
        { code: '分配失败', name: '分配失败', status: 'active', sort: 3 },
        { code: '超时', name: '超时', status: 'active', sort: 4 }
      ]
    },
    {
      key: 'fulfill-monitor-status', name: '履约监控状态', desc: '履约监控流转状态',
      options: [
        { code: 'pending', name: '待履约', status: 'active', sort: 1 },
        { code: 'processing', name: '履约中', status: 'active', sort: 2 },
        { code: 'completed', name: '已完成', status: 'active', sort: 3 },
        { code: 'failed', name: '履约失败', status: 'active', sort: 4 },
        { code: 'timeout', name: '超时未履约', status: 'active', sort: 5 }
      ]
    },
    {
      key: 'callback-status', name: '回调状态', desc: '供货回调状态',
      options: [
        { code: 'pending', name: '待回调', status: 'active', sort: 1 },
        { code: 'success', name: '已回调', status: 'active', sort: 2 },
        { code: 'failed', name: '回调失败', status: 'active', sort: 3 },
        { code: 'timeout', name: '回调超时', status: 'active', sort: 4 }
      ]
    },
    {
      key: 'fulfill-exception-type', name: '履约异常类型', desc: '履约失败原因分类',
      options: [
        { code: 'cancel', name: '供应商取消履约', status: 'active', sort: 1 },
        { code: 'unavailable', name: '商品不可售', status: 'active', sort: 2 },
        { code: 'system', name: '系统对接失败', status: 'active', sort: 3 },
        { code: 'noresponse', name: '供应商未响应', status: 'active', sort: 4 },
        { code: 'other', name: '其他异常', status: 'active', sort: 5 }
      ]
    },
    {
      key: 'supply-source', name: '供货来源', desc: '供应商供货渠道来源',
      options: [
        { code: '自建', name: '自建', status: 'active', sort: 1 },
        { code: 'G2A', name: 'G2A', status: 'active', sort: 2 },
        { code: 'Kinguin', name: 'Kinguin', status: 'active', sort: 3 },
        { code: 'CodesWholesale', name: 'CodesWholesale', status: 'active', sort: 4 },
        { code: 'Giftaway', name: 'Giftaway', status: 'active', sort: 5 },
        { code: 'Razer Gold', name: 'Razer Gold', status: 'active', sort: 6 }
      ]
    },
    {
      key: 'supply-mode', name: '供货模式', desc: '供应商供货模式',
      options: [
        { code: '卡密导入', name: '卡密导入（人工导入发卡）', status: 'active', sort: 1 },
        { code: '直连API', name: '直连API', status: 'active', sort: 2 },
        { code: '混合', name: '混合模式', status: 'active', sort: 3 }
      ]
    },
    {
      key: 'supplier-score-dimension', name: '供应商评分维度', desc: '供应商评分指标维度',
      options: [
        { code: '履约率', name: '履约率', status: 'active', sort: 1 },
        { code: '质量合格率', name: '质量合格率', status: 'active', sort: 2 },
        { code: '交付准时率', name: '交付准时率', status: 'active', sort: 3 },
        { code: '价格竞争力', name: '价格竞争力', status: 'active', sort: 4 },
        { code: '服务响应', name: '服务响应', status: 'active', sort: 5 },
        { code: '合规记录', name: '合规记录', status: 'active', sort: 6 }
      ]
    },
    {
      key: 'product-status', name: '商品状态', desc: '商品上下架状态',
      options: [
        { code: 'draft', name: '草稿', status: 'active', sort: 1 },
        { code: 'on', name: '已上架', status: 'active', sort: 2 },
        { code: 'off', name: '已下架', status: 'active', sort: 3 }
      ]
    },
    {
      key: 'supply-item-status', name: '供货项状态', desc: '供货目录项状态',
      options: [
        { code: 'active', name: '在售', status: 'active', sort: 1 },
        { code: 'inactive', name: '停售', status: 'active', sort: 2 },
        { code: 'pending', name: '待审核', status: 'active', sort: 3 }
      ]
    },
    {
      key: 'product-audit-type', name: '商品审核类型', desc: '商品变更审核类型',
      options: [
        { code: 'price_change', name: '价格变更', status: 'active', sort: 1 },
        { code: 'mode_change', name: '供货模式变更', status: 'active', sort: 2 },
        { code: 'off_shelf_request', name: '下架', status: 'active', sort: 3 }
      ]
    },
    {
      key: 'fulfill-field-combo', name: '履约字段组合', desc: '下单履约所需字段组合',
      options: [
        { code: '零字段', name: '零字段', status: 'active', sort: 1 },
        { code: '邮箱', name: '邮箱', status: 'active', sort: 2 },
        { code: '账号', name: '账号', status: 'active', sort: 3 },
        { code: '账号+区服', name: '账号+区服', status: 'active', sort: 4 },
        { code: '账号+角色', name: '账号+角色', status: 'active', sort: 5 },
        { code: '账号+区服+角色', name: '账号+区服+角色', status: 'active', sort: 6 },
        { code: '手机号', name: '手机号', status: 'active', sort: 7 },
        { code: '收件人套装', name: '收件人套装', status: 'active', sort: 8 }
      ]
    },
    {
      key: 'delivery-mode', name: '交付方式', desc: '商品交付方式',
      options: [
        { code: '发码', name: '发码', status: 'active', sort: 1 },
        { code: '直充', name: '直充', status: 'active', sort: 2 },
        { code: '代送', name: '代送', status: 'active', sort: 3 }
      ]
    },
    {
      key: 'fulfill-field-atom', name: '履约字段原子项', desc: '履约字段最小原子单元',
      options: [
        { code: '邮箱', name: '邮箱', status: 'active', sort: 1 },
        { code: '账号', name: '账号', status: 'active', sort: 2 },
        { code: '区服', name: '区服', status: 'active', sort: 3 },
        { code: '角色', name: '角色', status: 'active', sort: 4 },
        { code: '手机号', name: '手机号', status: 'active', sort: 5 },
        { code: '收件人姓名', name: '收件人姓名', status: 'active', sort: 6 },
        { code: '留言', name: '留言', status: 'active', sort: 7 }
      ]
    },
    {
      key: 'product-auth-scope', name: '商品授权端', desc: '商品可授权访问的端',
      options: [
        { code: '消费端', name: '消费端', status: 'active', sort: 1 },
        { code: '商户端', name: '商户端', status: 'active', sort: 2 },
        { code: '供应商端', name: '供应商端', status: 'active', sort: 3 }
      ]
    },
    {
      key: 'supply-relation-status', name: '供货合作状态', desc: '商品-供货源合作状态',
      options: [
        { code: '主选', name: '主选', status: 'active', sort: 1 },
        { code: '备选', name: '备选', status: 'active', sort: 2 },
        { code: '合作中', name: '合作中', status: 'active', sort: 3 },
        { code: '已暂停', name: '已暂停', status: 'active', sort: 4 }
      ]
    },
    {
      key: 'product-change-type', name: '商品变更类型', desc: '商品版本变更类型',
      options: [
        { code: '编辑', name: '编辑', status: 'active', sort: 1 },
        { code: '上架', name: '上架', status: 'active', sort: 2 },
        { code: '显式升级', name: '显式升级', status: 'active', sort: 3 },
        { code: '同步', name: '同步', status: 'active', sort: 4 },
        { code: '减字段', name: '减字段', status: 'active', sort: 5 },
        { code: '创建', name: '创建', status: 'active', sort: 6 }
      ]
    },
    {
      key: 'product-marketing-tag', name: '商品营销标签', desc: '商品营销标签',
      options: [
        { code: '热销', name: '热销', status: 'active', sort: 1 },
        { code: '新人专享', name: '新人专享', status: 'active', sort: 2 },
        { code: '秒杀', name: '秒杀', status: 'active', sort: 3 },
        { code: '限时折扣', name: '限时折扣', status: 'active', sort: 4 },
        { code: '高毛利', name: '高毛利', status: 'active', sort: 5 },
        { code: '全球通用', name: '全球通用', status: 'active', sort: 6 },
        { code: '直充', name: '直充', status: 'active', sort: 7 },
        { code: '卡密', name: '卡密', status: 'active', sort: 8 }
      ]
    },
    {
      key: 'aftersale-reason-type', name: '售后原因类型', desc: '售后/退款申请原因',
      options: [
        { code: 'not_received', name: '未收到货', status: 'active', sort: 1 },
        { code: 'product_invalid', name: '商品无效', status: 'active', sort: 2 },
        { code: 'wrong_item', name: '商品不符', status: 'active', sort: 3 },
        { code: 'overcharge', name: '多扣款', status: 'active', sort: 4 },
        { code: 'other', name: '其他', status: 'active', sort: 5 }
      ]
    },
    {
      key: 'aftersale-status', name: '售后单状态', desc: '售后单处理状态',
      options: [
        { code: 'pending', name: '待处理', status: 'active', sort: 1 },
        { code: 'processing', name: '处理中', status: 'active', sort: 2 },
        { code: 'completed', name: '已完成', status: 'active', sort: 3 },
        { code: 'rejected', name: '已驳回', status: 'active', sort: 4 }
      ]
    },
    {
      key: 'refund-decision', name: '退款处理决定', desc: '退款工单处理动作',
      options: [
        { code: 'approve_refund', name: '同意退款', status: 'active', sort: 1 },
        { code: 'partial_refund', name: '部分退款', status: 'active', sort: 2 },
        { code: 'reject', name: '驳回申请', status: 'active', sort: 3 },
        { code: 'to_supplier', name: '转供应商核实', status: 'active', sort: 4 }
      ]
    },
    {
      key: 'refund-reason', name: '退款原因', desc: '退款触发原因',
      options: [
        { code: '商品质量问题', name: '商品质量问题', status: 'active', sort: 1 },
        { code: '未收到货', name: '未收到货', status: 'active', sort: 2 },
        { code: '用户主动取消', name: '用户主动取消', status: 'active', sort: 3 },
        { code: '风控拦截', name: '风控拦截', status: 'active', sort: 4 },
        { code: '供应商缺货', name: '供应商缺货', status: 'active', sort: 5 }
      ]
    },
    {
      key: 'refund-review-result', name: '退款审核结果', desc: '退款审核结论',
      options: [
        { code: 'approve', name: '通过退款', status: 'active', sort: 1 },
        { code: 'reject', name: '拒绝退款', status: 'active', sort: 2 }
      ]
    },
    {
      key: 'dispute-status', name: '争议单状态', desc: '争议工单状态',
      options: [
        { code: 'pending_accept', name: '待受理', status: 'active', sort: 1 },
        { code: 'processing', name: '处理中', status: 'active', sort: 2 },
        { code: 'pending_arbitration', name: '待裁决', status: 'active', sort: 3 },
        { code: 'arbitrated', name: '已裁决', status: 'active', sort: 4 },
        { code: 'executing', name: '执行中', status: 'active', sort: 5 },
        { code: 'completed', name: '已完成', status: 'active', sort: 6 },
        { code: 'closed', name: '已关闭', status: 'active', sort: 7 }
      ]
    },
    {
      key: 'dispute-stage', name: '争议处理阶段', desc: '争议处理流转阶段',
      options: [
        { code: 'init', name: '发起', status: 'active', sort: 1 },
        { code: 'accept', name: '受理', status: 'active', sort: 2 },
        { code: 'supplier', name: '供应商处理', status: 'active', sort: 3 },
        { code: 'verdict', name: '裁决', status: 'active', sort: 4 },
        { code: 'execute', name: '执行', status: 'active', sort: 5 },
        { code: 'end', name: '结束', status: 'active', sort: 6 }
      ]
    },
    {
      key: 'dispute-verdict', name: '争议裁决结果', desc: '争议裁决结论',
      options: [
        { code: 'full_refund', name: '同意全额退款', status: 'active', sort: 1 },
        { code: 'partial_refund', name: '部分退款', status: 'active', sort: 2 },
        { code: 'reject', name: '驳回争议', status: 'active', sort: 3 },
        { code: 'compensate', name: '发放补偿', status: 'active', sort: 4 }
      ]
    },
    {
      key: 'compensate-type', name: '补偿方式', desc: '争议补偿发放方式',
      options: [
        { code: 'coupon', name: '优惠券', status: 'active', sort: 1 },
        { code: 'points', name: '积分', status: 'active', sort: 2 }
      ]
    },
    {
      key: 'dispute-op-type', name: '争议操作类型', desc: '争议工单操作记录类型',
      options: [
        { code: '发起争议', name: '发起争议', status: 'active', sort: 1 },
        { code: '受理', name: '受理', status: 'active', sort: 2 },
        { code: '驳回', name: '驳回', status: 'active', sort: 3 },
        { code: '供应商处理', name: '供应商处理', status: 'active', sort: 4 },
        { code: '裁决', name: '裁决', status: 'active', sort: 5 }
      ]
    },
    {
      key: 'recon-status', name: '对账状态', desc: '供应商对账状态',
      options: [
        { code: '待对账', name: '待对账', status: 'active', sort: 1 },
        { code: '对账中', name: '对账中', status: 'active', sort: 2 },
        { code: '差异处理中', name: '差异处理中', status: 'active', sort: 3 },
        { code: '挂账中', name: '挂账中', status: 'active', sort: 4 },
        { code: '待审批', name: '待审批', status: 'active', sort: 5 },
        { code: '已完成', name: '已完成', status: 'active', sort: 6 },
        { code: '异常', name: '异常', status: 'active', sort: 7 }
      ]
    },
    {
      key: 'recon-method', name: '对账方式', desc: '对账执行方式',
      options: [
        { code: '自动对账', name: '自动对账', status: 'active', sort: 1 },
        { code: '手动对账', name: '手动对账', status: 'active', sort: 2 }
      ]
    },
    {
      key: 'recon-diff-type', name: '对账差异类型', desc: '对账差异分类',
      options: [
        { code: '金额不匹配', name: '金额不匹配', status: 'active', sort: 1 },
        { code: '缺失', name: '缺失', status: 'active', sort: 2 },
        { code: '时间偏差', name: '时间偏差', status: 'active', sort: 3 }
      ]
    },
    {
      key: 'recon-diff-status', name: '差异处理状态', desc: '对账差异处理状态',
      options: [
        { code: 'unhandled', name: '未处理', status: 'active', sort: 1 },
        { code: 'verified', name: '已核实', status: 'active', sort: 2 },
        { code: 'adjusting', name: '调整中', status: 'active', sort: 3 },
        { code: 'adjusted-final', name: '已调整', status: 'active', sort: 4 }
      ]
    },
    {
      key: 'recon-diff-action', name: '差异处理动作', desc: '对账差异处理动作',
      options: [
        { code: 'writeoff', name: '确认冲销', status: 'active', sort: 1 },
        { code: 'suspend', name: '挂账', status: 'active', sort: 2 },
        { code: 'adjust', name: '手动调整', status: 'active', sort: 3 },
        { code: 'unsuspend', name: '解挂处理', status: 'active', sort: 4 }
      ]
    },
    {
      key: 'recon-diff-reason', name: '差异处理原因', desc: '对账差异处理原因',
      options: [
        { code: '手续费正常扣除', name: '手续费/渠道费正常扣除', status: 'active', sort: 1 },
        { code: '汇率尾差', name: '汇率尾差', status: 'active', sort: 2 },
        { code: '跨期时间偏差', name: '跨期时间偏差', status: 'active', sort: 3 },
        { code: '四舍五入尾差', name: '四舍五入尾差', status: 'active', sort: 4 },
        { code: '差异原因暂不确定', name: '差异原因暂不确定', status: 'active', sort: 5 },
        { code: '等待供应商回复', name: '等待供应商回复确认', status: 'active', sort: 6 },
        { code: '跨期差异需合并', name: '跨期差异需合并处理', status: 'active', sort: 7 },
        { code: '供应商数据有误', name: '供应商数据有误', status: 'active', sort: 8 },
        { code: '平台订单漏单', name: '平台订单漏单', status: 'active', sort: 9 },
        { code: '其他', name: '其他', status: 'active', sort: 10 }
      ]
    },
    {
      key: 'recon-cycle', name: '对账周期', desc: '对账执行周期',
      options: [
        { code: 'daily', name: '按日', status: 'active', sort: 1 },
        { code: 'weekly', name: '按周', status: 'active', sort: 2 },
        { code: 'monthly', name: '按月', status: 'active', sort: 3 }
      ]
    },
    {
      key: 'finance-audit-step', name: '财务审核步骤', desc: '财务审核流转步骤',
      options: [
        { code: '已提交', name: '已提交', status: 'active', sort: 1 },
        { code: '财务审核中', name: '财务审核中', status: 'active', sort: 2 },
        { code: '已通过', name: '已通过', status: 'active', sort: 3 }
      ]
    },
    {
      key: 'recharge-status', name: '充值单状态', desc: '账户充值单状态',
      options: [
        { code: 'success', name: '已到账', status: 'active', sort: 1 },
        { code: 'pending', name: '待审核', status: 'active', sort: 2 },
        { code: 'processing', name: '处理中', status: 'active', sort: 3 },
        { code: 'failed', name: '失败', status: 'active', sort: 4 }
      ]
    },
    {
      key: 'recharge-method', name: '充值方式', desc: '账户充值方式',
      options: [
        { code: 'bank', name: '银行转账', status: 'active', sort: 1 },
        { code: 'paypal', name: 'PayPal', status: 'active', sort: 2 },
        { code: 'stripe', name: 'Stripe', status: 'active', sort: 3 },
        { code: 'manual', name: '手动录入', status: 'active', sort: 4 }
      ]
    },
    {
      key: 'arrival-mode', name: '到账方式', desc: '充值到账方式',
      options: [
        { code: 'instant', name: '即时到账', status: 'active', sort: 1 },
        { code: 'pending', name: '待审核', status: 'active', sort: 2 }
      ]
    },
    {
      key: 'mall-recharge-status', name: '商城充值状态', desc: '消费端商城充值状态',
      options: [
        { code: 'pending', name: '待支付', status: 'active', sort: 1 },
        { code: 'success', name: '充值成功', status: 'active', sort: 2 },
        { code: 'failed', name: '充值失败', status: 'active', sort: 3 }
      ]
    },
    {
      key: 'platform-account-type', name: '平台收款账户类型', desc: '平台收款账户类型',
      options: [
        { code: 'corporate', name: '对公账户', status: 'active', sort: 1 },
        { code: 'stripe', name: 'Stripe', status: 'active', sort: 2 },
        { code: 'paypal', name: 'PayPal', status: 'active', sort: 3 },
        { code: 'visa', name: 'Visa', status: 'active', sort: 4 },
        { code: 'mastercard', name: 'Mastercard', status: 'active', sort: 5 },
        { code: 'applepay', name: 'Apple Pay', status: 'active', sort: 6 },
        { code: 'thirdparty', name: '第三方支付', status: 'active', sort: 7 }
      ]
    },
    {
      key: 'account-config-status', name: '账户配置状态', desc: '收款账户配置状态',
      options: [
        { code: 'active', name: '启用', status: 'active', sort: 1 },
        { code: 'disabled', name: '停用', status: 'active', sort: 2 },
        { code: 'pending', name: '待配置', status: 'active', sort: 3 }
      ]
    },
    {
      key: 'pay-channel-type', name: '支付渠道类型', desc: '支付渠道接入类型',
      options: [
        { code: '直连', name: '直连', status: 'active', sort: 1 },
        { code: '间连', name: '间连', status: 'active', sort: 2 },
        { code: '聚合', name: '聚合', status: 'active', sort: 3 }
      ]
    },
    {
      key: 'pay-method-type', name: '支付方式类型', desc: '支付方式分类',
      options: [
        { code: '电子钱包', name: '电子钱包', status: 'active', sort: 1 },
        { code: '银行卡', name: '银行卡', status: 'active', sort: 2 },
        { code: '信用卡', name: '信用卡', status: 'active', sort: 3 },
        { code: '国际支付', name: '国际支付', status: 'active', sort: 4 },
        { code: '聚合支付', name: '聚合支付', status: 'active', sort: 5 }
      ]
    },
    {
      key: 'pay-method-code', name: '支付方式编码', desc: '支付通道编码',
      options: [
        { code: 'STRIPE', name: 'Stripe', status: 'active', sort: 1 },
        { code: 'PAYPAL', name: 'PayPal', status: 'active', sort: 2 },
        { code: 'VISA', name: 'Visa', status: 'active', sort: 3 },
        { code: 'MASTERCARD', name: 'Mastercard', status: 'active', sort: 4 },
        { code: 'APPLE_PAY', name: 'Apple Pay', status: 'active', sort: 5 },
        { code: 'GOOGLE_PAY', name: 'Google Pay', status: 'active', sort: 6 },
        { code: 'BANK_TRANSFER', name: '银行转账', status: 'active', sort: 7 }
      ]
    },
    {
      key: 'pay-method-category', name: '路由支付方式分类', desc: '支付路由支付方式分类',
      options: [
        { code: 'wallet', name: '电子钱包', status: 'active', sort: 1 },
        { code: 'card', name: '银行卡·信用卡', status: 'active', sort: 2 },
        { code: 'bank', name: '银行转账', status: 'active', sort: 3 },
        { code: 'local', name: '本地支付', status: 'active', sort: 4 },
        { code: 'crypto', name: '加密货币', status: 'active', sort: 5 },
        { code: 'installment', name: '分期付款', status: 'active', sort: 6 },
        { code: 'jsapi', name: 'JSAPI·H5', status: 'active', sort: 7 }
      ]
    },
    {
      key: 'route-channel-status', name: '路由渠道状态', desc: '支付路由渠道状态',
      options: [
        { code: 'normal', name: '正常', status: 'active', sort: 1 },
        { code: 'warning', name: '异常', status: 'active', sort: 2 },
        { code: 'error', name: '故障', status: 'active', sort: 3 },
        { code: 'disabled', name: '停用', status: 'active', sort: 4 }
      ]
    },
    {
      key: 'pay-promo-type', name: '支付优惠类型', desc: '支付优惠活动类型',
      options: [
        { code: 'instant_discount', name: '立减券', status: 'active', sort: 1 },
        { code: 'discount', name: '折扣', status: 'active', sort: 2 },
        { code: 'full_reduction', name: '满减', status: 'active', sort: 3 },
        { code: 'installment_free', name: '免息分期', status: 'active', sort: 4 }
      ]
    },
    {
      key: 'activity-status', name: '活动状态', desc: '营销活动状态',
      options: [
        { code: 'running', name: '进行中', status: 'active', sort: 1 },
        { code: 'pending', name: '待开始', status: 'active', sort: 2 },
        { code: 'ended', name: '已结束', status: 'active', sort: 3 },
        { code: 'paused', name: '已暂停', status: 'active', sort: 4 }
      ]
    },
    {
      key: 'coupon-type', name: '优惠券类型', desc: '优惠券类型',
      options: [
        { code: 'discount_amount', name: '满减券', status: 'active', sort: 1 },
        { code: 'discount_percent', name: '满折扣券', status: 'active', sort: 2 },
        { code: 'no_threshold', name: '无门槛券', status: 'active', sort: 3 }
      ]
    },
    {
      key: 'coupon-scope', name: '优惠券适用范围', desc: '优惠券适用对象范围',
      options: [
        { code: 'all', name: '全部商品', status: 'active', sort: 1 },
        { code: 'category', name: '指定分类', status: 'active', sort: 2 },
        { code: 'product', name: '指定商品', status: 'active', sort: 3 }
      ]
    },
    {
      key: 'coupon-claim-mode', name: '优惠券领取方式', desc: '优惠券领取方式',
      options: [
        { code: 'manual', name: '手动领取', status: 'active', sort: 1 },
        { code: 'auto', name: '自动发放', status: 'active', sort: 2 },
        { code: 'new_user', name: '新人注册', status: 'active', sort: 3 },
        { code: 'signin', name: '签到奖励', status: 'inactive', sort: 4 }
      ]
    },
    {
      key: 'coupon-per-user-limit', name: '每人限领', desc: '优惠券每人限领张数',
      options: [
        { code: '1', name: '1 张', status: 'active', sort: 1 },
        { code: '2', name: '2 张', status: 'active', sort: 2 },
        { code: '3', name: '3 张', status: 'active', sort: 3 },
        { code: '5', name: '5 张', status: 'active', sort: 4 },
        { code: 'unlimited', name: '不限', status: 'active', sort: 5 }
      ]
    },
    {
      key: 'merchant-type', name: '商户类型', desc: '商户经营类目',
      options: [
        { code: '游戏充值', name: '游戏充值', status: 'active', sort: 1 },
        { code: '话费充值', name: '话费充值', status: 'active', sort: 2 },
        { code: '视频会员', name: '视频会员', status: 'active', sort: 3 },
        { code: '综合商户', name: '综合商户', status: 'active', sort: 4 }
      ]
    },
    {
      key: 'enterprise-type', name: '企业用户类型', desc: '企业用户行业类型',
      options: [
        { code: '综合贸易', name: '综合贸易', status: 'active', sort: 1 },
        { code: '科技', name: '科技', status: 'active', sort: 2 },
        { code: '商贸', name: '商贸', status: 'active', sort: 3 },
        { code: '电商', name: '电商', status: 'active', sort: 4 },
        { code: '支付科技', name: '支付科技', status: 'active', sort: 5 },
        { code: '信息', name: '信息', status: 'active', sort: 6 },
        { code: '网络', name: '网络', status: 'active', sort: 7 }
      ]
    },
    {
      key: 'customer-status', name: '消费用户状态', desc: '消费端用户状态',
      options: [
        { code: 'active', name: '活跃', status: 'active', sort: 1 },
        { code: 'disabled', name: '已禁用', status: 'active', sort: 2 },
        { code: 'frozen', name: '封禁', status: 'active', sort: 3 }
      ]
    },
    {
      key: 'customer-source', name: '用户来源', desc: '消费用户注册来源',
      options: [
        { code: 'promotion', name: '推广', status: 'active', sort: 1 },
        { code: 'share', name: '分享', status: 'active', sort: 2 },
        { code: 'organic', name: '自然流量', status: 'active', sort: 3 },
        { code: 'enterprise', name: '企业', status: 'active', sort: 4 }
      ]
    },
    {
      key: 'product-auth-status', name: '商品授权状态', desc: '商品授权记录状态',
      options: [
        { code: 'active', name: 'active', status: 'active', sort: 1 },
        { code: 'inactive', name: 'inactive', status: 'active', sort: 2 }
      ]
    },

    /* ===== 2026-08-07 平台字段梳理：5 个与上位 key 口径不同的独立枚举（冲突保留，不统一） ===== */
    {
      key: 'supplier-level', name: '供应商评级（九档）', desc: '供应商综合评级九档体系（区别于 supplier-grade A/B/C）',
      options: [
        { code: 'S+', name: '战略核心', status: 'active', sort: 1 },
        { code: 'S', name: '核心优秀', status: 'active', sort: 2 },
        { code: 'A+', name: '优质上选', status: 'active', sort: 3 },
        { code: 'A', name: '优质', status: 'active', sort: 4 },
        { code: 'A-', name: '合格上', status: 'active', sort: 5 },
        { code: 'B+', name: '合格上选', status: 'active', sort: 6 },
        { code: 'B', name: '合格', status: 'active', sort: 7 },
        { code: 'C', name: '待改进', status: 'active', sort: 8 },
        { code: 'D', name: '风险', status: 'active', sort: 9 }
      ]
    },
    {
      key: 'mall-order-status', name: '商城订单状态', desc: '消费端商城订单生命周期（区别于 order-status 平台订单）',
      options: [
        { code: 'wait_pay', name: '待支付', status: 'active', sort: 1 },
        { code: 'paid', name: '已支付', status: 'active', sort: 2 },
        { code: 'completed', name: '已完成', status: 'active', sort: 3 },
        { code: 'completed_abnormal', name: '已完成(异常)', status: 'active', sort: 4 },
        { code: 'refunding', name: '退款中', status: 'active', sort: 5 },
        { code: 'refunded', name: '已退款', status: 'active', sort: 6 },
        { code: 'cancelled', name: '已取消', status: 'active', sort: 7 }
      ]
    },
    {
      key: 'settlement-ticket-status', name: '结算单状态', desc: '结算单/结算审核流转状态（区别于 audit-status 通用审核）',
      options: [
        { code: '待审核', name: '待审核', status: 'active', sort: 1 },
        { code: '审核中', name: '审核中', status: 'active', sort: 2 },
        { code: '已通过', name: '已通过', status: 'active', sort: 3 },
        { code: '待付款', name: '待付款', status: 'active', sort: 4 },
        { code: '已付款', name: '已付款', status: 'active', sort: 5 },
        { code: '已驳回', name: '已驳回', status: 'active', sort: 6 },
        { code: '已关闭', name: '已关闭', status: 'active', sort: 7 }
      ]
    },
    {
      key: 'refund-monitor-status', name: '退款监控状态', desc: '退款监控工单状态（区别于 refund-status 退款单生命周期）',
      options: [
        { code: '待审核', name: '待审核', status: 'active', sort: 1 },
        { code: '审核中', name: '审核中', status: 'active', sort: 2 },
        { code: '已退款', name: '已退款', status: 'active', sort: 3 },
        { code: '已拒绝', name: '已拒绝', status: 'active', sort: 4 }
      ]
    },
    {
      key: 'product-category', name: '商品类目', desc: '商品分类一级类目（区别于 industry 供应商经营行业）',
      options: [
        { code: '话费充值', name: '话费充值', status: 'active', sort: 1 },
        { code: '视频会员', name: '视频会员', status: 'active', sort: 2 },
        { code: '音乐会员', name: '音乐会员', status: 'active', sort: 3 },
        { code: '游戏点卡', name: '游戏点卡', status: 'active', sort: 4 },
        { code: '电商卡券', name: '电商卡券', status: 'active', sort: 5 },
        { code: '流量包', name: '流量包', status: 'active', sort: 6 }
      ]
    },
    /* ── 投放管理字典（2026-09-21 D2-a/G2-a/D7/D8/D5 扩展） ── */
    {
      key: 'ads-channel', name: '投放渠道', desc: '海外投放渠道名单（D2，纯海外 6 渠道，code 为跨页联动主键，type: builtin=平台自有 / thirdparty=三方联盟）',
      options: [
        { code: 'FACEBOOK', name: 'Facebook', type: 'builtin', status: 'active', sort: 1 },
        { code: 'GOOGLE_ADS', name: 'Google Ads', type: 'builtin', status: 'active', sort: 2 },
        { code: 'APPLE_SEARCH_ADS', name: 'Apple Search Ads', type: 'builtin', status: 'active', sort: 3 },
        { code: 'TIKTOK', name: 'TikTok', type: 'builtin', status: 'active', sort: 4 },
        { code: 'UNITY_ADS', name: 'Unity Ads', type: 'thirdparty', status: 'active', sort: 5 },
        { code: 'APPLOVIN', name: 'AppLovin', type: 'thirdparty', status: 'active', sort: 6 }
      ]
    },
    {
      key: 'ads-billing-type', name: '计费方式', desc: '投放链接计费模式（G2-a，与 utm_medium 分离）',
      options: [
        { code: 'cpc', name: '按点击付费', status: 'active', sort: 1 },
        { code: 'cpa', name: '按行动付费', status: 'active', sort: 2 },
        { code: 'cpm', name: '按千次展示付费', status: 'active', sort: 3 },
        { code: 'cpv', name: '按观看付费', status: 'active', sort: 4 }
      ]
    },
    {
      key: 'ads-conv-value', name: '转化价值基准', desc: 'ROI 计算用客单价基准（D7，USD，默认 $12，可配置）',
      options: [
        { code: '12', name: '$12', status: 'active', sort: 1 }
      ]
    },
    {
      key: 'ads-link-status', name: '投放链接状态', desc: '链接三态生命周期（D8，对齐 PRD 02 §8.1 状态机）',
      options: [
        { code: 'active', name: '投放中', status: 'active', sort: 1 },
        { code: 'paused', name: '已暂停', status: 'active', sort: 2 },
        { code: 'ended', name: '已结束', status: 'active', sort: 3 }
      ]
    },
    {
      key: 'ads-domain-ssl', name: 'SSL 证书状态', desc: '域名 SSL 五档（对齐 PRD 2026-07-16 分档裁决）',
      options: [
        { code: 'valid', name: '正常', status: 'active', sort: 1 },
        { code: 'expiring', name: '即将过期', status: 'active', sort: 2 },
        { code: 'urgent', name: '紧急过期', status: 'active', sort: 3 },
        { code: 'expired', name: '已过期', status: 'active', sort: 4 },
        { code: 'unconfigured', name: '未配置', status: 'active', sort: 5 }
      ]
    }
  ];

  /* ---------- 系统字典（系统运行级枚举 / 状态码） ---------- */
  global.SYS_DICT = [
    {
      key: 'status', name: '通用状态', desc: '启用 / 停用',
      options: [
        { code: '启用', name: '启用', status: 'active', sort: 1 },
        { code: '停用', name: '停用', status: 'active', sort: 2 }
      ]
    },
    {
      key: 'priority-tier', name: '优先级档位', desc: '处理优先级（2026-08-07 扩展 P4/P5）',
      options: [
        { code: 'P1', name: 'P1 高优先级', status: 'active', sort: 1 },
        { code: 'P2', name: 'P2 中优先级', status: 'active', sort: 2 },
        { code: 'P3', name: 'P3 低优先级', status: 'active', sort: 3 },
        { code: 'P4', name: 'P4 较低优先级', status: 'active', sort: 4 },
        { code: 'P5', name: 'P5 最低优先级', status: 'active', sort: 5 }
      ]
    },
    {
      key: 'switch', name: '系统开关', desc: '功能开关',
      options: [
        { code: '开', name: '开', status: 'active', sort: 1 },
        { code: '关', name: '关', status: 'active', sort: 2 }
      ]
    },
    {
      key: 'lang', name: '语言', desc: '系统支持语言（2026-08-07 扩展 6 种）',
      options: [
        { code: 'zh-CN', name: '简体中文', status: 'active', sort: 1 },
        { code: 'en-US', name: 'English', status: 'active', sort: 2 },
        { code: 'zh-TW', name: '繁體中文', status: 'active', sort: 3 },
        { code: 'ja-JP', name: '日本語', status: 'active', sort: 4 },
        { code: 'ko-KR', name: '한국어', status: 'active', sort: 5 },
        { code: 'es-ES', name: 'Español', status: 'active', sort: 6 },
        { code: 'fr-FR', name: 'Français', status: 'active', sort: 7 },
        { code: 'de-DE', name: 'Deutsch', status: 'active', sort: 8 },
        { code: 'pt-PT', name: 'Português', status: 'active', sort: 9 },
        { code: 'ru-RU', name: 'Русский', status: 'active', sort: 10 }
      ]
    },
    {
      key: 'currency', name: '货币', desc: '结算货币（2026-08-07 扩展 5 种）',
      options: [
        { code: 'USD', name: '美元 USD', status: 'active', sort: 1 },
        { code: 'EUR', name: '欧元 EUR', status: 'active', sort: 2 },
        { code: 'HKD', name: '港币 HKD', status: 'active', sort: 3 },
        { code: 'JPY', name: '日元 JPY', status: 'active', sort: 4 },
        { code: 'VND', name: '越南盾 VND', status: 'active', sort: 5 },
        { code: 'PHP', name: '菲律宾比索 PHP', status: 'active', sort: 6 }
      ]
    },
    {
      key: 'timezone', name: '时区', desc: '系统时区（2026-08-07 扩展常用区）',
      options: [
        { code: 'Asia/Shanghai', name: 'Asia/Shanghai (UTC+8)', status: 'active', sort: 1 },
        { code: 'UTC', name: 'UTC', status: 'active', sort: 2 },
        { code: 'America/New_York', name: 'America/New_York (UTC-5)', status: 'active', sort: 3 },
        { code: 'Europe/London', name: 'Europe/London (UTC+0)', status: 'active', sort: 4 },
        { code: 'Asia/Tokyo', name: 'Asia/Tokyo (UTC+9)', status: 'active', sort: 5 },
        { code: 'Asia/Singapore', name: 'Asia/Singapore (UTC+8)', status: 'active', sort: 6 },
        { code: 'Asia/Hong_Kong', name: 'Asia/Hong_Kong (UTC+8)', status: 'active', sort: 7 },
        { code: 'Asia/Taipei', name: 'Asia/Taipei (UTC+8)', status: 'active', sort: 8 }
      ]
    },
    {
      key: 'notify-type', name: '通知渠道类型', desc: '全端统一 5 个用户触达渠道；站内信兜底必达；Webhook 属系统回调已剔除（2026-11-06）',
      options: [
        { code: '站内信', name: '站内信 inapp', status: 'active', sort: 1 },
        { code: '邮件', name: '邮件 email', status: 'active', sort: 2 },
        { code: '短信', name: '短信 sms', status: 'active', sort: 3 },
        { code: 'APP 推送', name: 'APP 推送 push', status: 'active', sort: 4 },
        { code: 'Telegram', name: 'Telegram tg', status: 'active', sort: 5 }
      ]
    },
    {
      key: 'log-type', name: '操作日志类型', desc: '日志分类',
      options: [
        { code: '登录', name: '登录', status: 'active', sort: 1 },
        { code: '配置变更', name: '配置变更', status: 'active', sort: 2 },
        { code: '数据操作', name: '数据操作', status: 'active', sort: 3 }
      ]
    },
    {
      key: 'upload-type', name: '上传策略类型', desc: '文件上传策略',
      options: [
        { code: '公开读', name: '公开读', status: 'active', sort: 1 },
        { code: '私有', name: '私有', status: 'active', sort: 2 }
      ]
    },
    {
      key: 'storage-type', name: '存储供应商类型', desc: '对象存储类型（2026-08-07 扩展 local/qiniu）',
      options: [
        { code: 'COS', name: '腾讯云 COS', status: 'active', sort: 1 },
        { code: 'OSS', name: '阿里云 OSS', status: 'active', sort: 2 },
        { code: 'S3', name: 'AWS S3', status: 'active', sort: 3 },
        { code: 'local', name: '本地存储', status: 'active', sort: 4 },
        { code: 'qiniu', name: '七牛云', status: 'active', sort: 5 }
      ]
    },

    /* ===== 2026-08-07 平台字段梳理新增（系统侧·无冲突） ===== */
    {
      key: 'notify-category', name: '通知主分类', desc: '全端统一 5 主类；各端历史子类经 SUBTYPE_MAP 映射（2026-11-06）',
      options: [
        { code: 'order', name: '订单与履约', status: 'active', sort: 1 },
        { code: 'fund', name: '资金与结算', status: 'active', sort: 2 },
        { code: 'aftersale', name: '售后与工单', status: 'active', sort: 3 },
        { code: 'system', name: '系统与公告', status: 'active', sort: 4 },
        { code: 'risk', name: '风控与预警', status: 'active', sort: 5 }
      ]
    },
    {
      key: 'notify-audience', name: '通知接收端范围', desc: '平台公告可直发全部 5 端；各端只能读本端 scope 消息（2026-11-06）',
      options: [
        { code: '全体', name: '全体（5 端）', status: 'active', sort: 1 },
        { code: '平台端', name: '平台端 platform', status: 'active', sort: 2 },
        { code: '商户端', name: '商户端 merchant', status: 'active', sort: 3 },
        { code: '企业端', name: '企业端 enterprise', status: 'active', sort: 4 },
        { code: '供应商端', name: '供应商端 supplier', status: 'active', sort: 5 },
        { code: '消费端', name: '消费端 consumer', status: 'active', sort: 6 }
      ]
    },
    {
      key: 'notify-template-type', name: '通知模板类型', desc: '与 notify-category 主分类一致；1 模版绑定 1 个 event_code（2026-11-06）',
      options: [
        { code: 'order', name: '订单与履约', status: 'active', sort: 1 },
        { code: 'fund', name: '资金与结算', status: 'active', sort: 2 },
        { code: 'aftersale', name: '售后与工单', status: 'active', sort: 3 },
        { code: 'system', name: '系统与公告', status: 'active', sort: 4 },
        { code: 'risk', name: '风控与预警', status: 'active', sort: 5 }
      ]
    },
    {
      key: 'log-module', name: '日志业务模块', desc: '操作日志所属业务模块',
      options: [
        { code: '商品管理', name: '商品管理', status: 'active', sort: 1 },
        { code: '订单管理', name: '订单管理', status: 'active', sort: 2 },
        { code: '供应商管理', name: '供应商管理', status: 'active', sort: 3 },
        { code: '用户管理', name: '用户管理', status: 'active', sort: 4 },
        { code: '结算管理', name: '结算管理', status: 'active', sort: 5 },
        { code: '系统设置', name: '系统设置', status: 'active', sort: 6 }
      ]
    },
    {
      key: 'log-action', name: '操作动作类型', desc: '操作日志动作类型',
      options: [
        { code: '创建', name: '创建', status: 'active', sort: 1 },
        { code: '编辑', name: '编辑', status: 'active', sort: 2 },
        { code: '删除', name: '删除', status: 'active', sort: 3 },
        { code: '审核', name: '审核', status: 'active', sort: 4 },
        { code: '导出', name: '导出', status: 'active', sort: 5 }
      ]
    },
    {
      key: 'admin-role', name: '平台管理员角色', desc: '平台后台管理员角色',
      options: [
        { code: '超级管理员', name: '超级管理员', status: 'active', sort: 1 },
        { code: '商务管理员', name: '商务管理员', status: 'active', sort: 2 },
        { code: '商城运营管理员', name: '商城运营管理员', status: 'active', sort: 3 },
        { code: '财务管理员', name: '财务管理员', status: 'active', sort: 4 },
        { code: '风控管理员', name: '风控管理员', status: 'active', sort: 5 }
      ]
    },
    {
      key: 'perm-module', name: '权限模块', desc: '权限管理模块',
      options: [
        { code: '工作台', name: '工作台', status: 'active', sort: 1 },
        { code: '供应商管理', name: '供应商管理', status: 'active', sort: 2 },
        { code: '商品管理', name: '商品管理', status: 'active', sort: 3 },
        { code: '商城运营', name: '商城运营', status: 'active', sort: 4 },
        { code: '支付管理', name: '支付管理', status: 'active', sort: 5 },
        { code: '订单风控', name: '订单风控', status: 'active', sort: 6 },
        { code: '财务管理', name: '财务管理', status: 'active', sort: 7 },
        { code: '系统管理', name: '系统管理', status: 'active', sort: 8 }
      ]
    },
    {
      key: 'perm-action', name: '权限动作', desc: '权限动作类型',
      options: [
        { code: '查看', name: '查看', status: 'active', sort: 1 },
        { code: '新增', name: '新增', status: 'active', sort: 2 },
        { code: '编辑', name: '编辑', status: 'active', sort: 3 },
        { code: '删除', name: '删除', status: 'active', sort: 4 },
        { code: '审核', name: '审核', status: 'active', sort: 5 },
        { code: '导出', name: '导出', status: 'active', sort: 6 },
        { code: '分配', name: '分配', status: 'active', sort: 7 },
        { code: '操作', name: '操作', status: 'active', sort: 8 },
        { code: '上下架', name: '上下架', status: 'active', sort: 9 },
        { code: '调整', name: '调整', status: 'active', sort: 10 },
        { code: '处理', name: '处理', status: 'active', sort: 11 },
        { code: '禁用', name: '禁用', status: 'active', sort: 12 },
        { code: '配置', name: '配置', status: 'active', sort: 13 },
        { code: '取消', name: '取消', status: 'active', sort: 14 },
        { code: '付款', name: '付款', status: 'active', sort: 15 },
        { code: '发送', name: '发送', status: 'active', sort: 16 }
      ]
    },
    {
      key: 'size-unit', name: '文件大小单位', desc: '文件大小计量单位',
      options: [
        { code: 'KB', name: 'KB', status: 'active', sort: 1 },
        { code: 'MB', name: 'MB', status: 'active', sort: 2 },
        { code: 'GB', name: 'GB', status: 'active', sort: 3 }
      ]
    },
    {
      key: 'upload-ext', name: '允许上传扩展名', desc: '文件上传允许扩展名',
      options: [
        { code: 'jpg', name: 'jpg', status: 'active', sort: 1 },
        { code: 'png', name: 'png', status: 'active', sort: 2 },
        { code: 'gif', name: 'gif', status: 'active', sort: 3 },
        { code: 'pdf', name: 'pdf', status: 'active', sort: 4 },
        { code: 'mp4', name: 'mp4', status: 'active', sort: 5 }
      ]
    },
    {
      key: 'health-level', name: '渠道健康度', desc: '支付/供货渠道健康度',
      options: [
        { code: 'ok', name: '正常', status: 'active', sort: 1 },
        { code: 'warn', name: '警告', status: 'active', sort: 2 },
        { code: 'err', name: '异常', status: 'active', sort: 3 },
        { code: 'off', name: '离线', status: 'active', sort: 4 }
      ]
    },
    {
      key: 'breaker-rule-type', name: '熔断规则类型', desc: '熔断触发规则类型',
      options: [
        { code: 'timeout', name: '超时熔断', status: 'active', sort: 1 },
        { code: 'failrate', name: '失败率熔断', status: 'active', sort: 2 },
        { code: 'anomaly', name: '异常检测', status: 'active', sort: 3 },
        { code: 'custom', name: '自定义', status: 'active', sort: 4 },
        { code: '连续错误熔断', name: '连续错误熔断', status: 'active', sort: 5 }
      ]
    },
    {
      key: 'breaker-action', name: '熔断操作类型', desc: '熔断操作动作',
      options: [
        { code: 'trigger', name: '触发熔断', status: 'active', sort: 1 },
        { code: 'auto', name: '自动恢复', status: 'active', sort: 2 },
        { code: 'manual', name: '人工恢复', status: 'active', sort: 3 },
        { code: 'manual-break', name: '手动熔断', status: 'active', sort: 4 }
      ]
    },
    {
      key: 'exec-result', name: '执行结果', desc: '任务/规则执行结果',
      options: [
        { code: 'success', name: '成功', status: 'active', sort: 1 },
        { code: 'failed', name: '失败', status: 'active', sort: 2 },
        { code: 'pending', name: '待处理', status: 'active', sort: 3 }
      ]
    },
    {
      key: 'breaker-state', name: '熔断态', desc: '熔断状态',
      options: [
        { code: '正常', name: '正常', status: 'active', sort: 1 },
        { code: '警告', name: '警告', status: 'active', sort: 2 },
        { code: '已熔断', name: '已熔断', status: 'active', sort: 3 }
      ]
    },
    {
      key: 'adapter-type', name: '供货适配器类型', desc: '供货接口适配器类型（技术集成属性）',
      options: [
        { code: 'manual', name: '卡密库', status: 'active', sort: 1 },
        { code: 'molap-api', name: 'molap-api', status: 'active', sort: 2 },
        { code: 'ropl-api', name: 'ropl-api', status: 'active', sort: 3 },
        { code: 'g2a-api', name: 'g2a-api', status: 'active', sort: 4 },
        { code: 'kinguin-api', name: 'kinguin-api', status: 'active', sort: 5 },
        { code: 'codeswholesale-api', name: 'codeswholesale-api', status: 'active', sort: 6 }
      ]
    },
    {
      key: 'http-method', name: '请求方式', desc: 'HTTP 请求方法',
      options: [
        { code: 'POST', name: 'POST', status: 'active', sort: 1 },
        { code: 'GET', name: 'GET', status: 'active', sort: 2 },
        { code: 'PUT', name: 'PUT', status: 'active', sort: 3 }
      ]
    },
    {
      key: 'content-type', name: '请求内容类型', desc: 'HTTP Content-Type',
      options: [
        { code: 'application/json', name: 'application/json', status: 'active', sort: 1 },
        { code: 'application/x-www-form-urlencoded', name: 'application/x-www-form-urlencoded', status: 'active', sort: 2 }
      ]
    },
    {
      key: 'param-data-type', name: '参数数据类型', desc: '接口参数数据类型',
      options: [
        { code: 'string', name: 'string', status: 'active', sort: 1 },
        { code: 'number', name: 'number', status: 'active', sort: 2 },
        { code: 'integer', name: 'integer', status: 'active', sort: 3 },
        { code: 'boolean', name: 'boolean', status: 'active', sort: 4 }
      ]
    },
    {
      key: 'yes-no', name: '是否', desc: '布尔型是否',
      options: [
        { code: 'yes', name: '是', status: 'active', sort: 1 },
        { code: 'no', name: '否', status: 'active', sort: 2 }
      ]
    },
    {
      key: 'env-mode', name: '环境模式', desc: '运行环境模式',
      options: [
        { code: 'sandbox', name: 'Sandbox 测试', status: 'active', sort: 1 },
        { code: 'live', name: 'Live 生产', status: 'active', sort: 2 }
      ]
    },
    {
      key: 'amount-precision', name: '金额小数位', desc: '金额精度小数位',
      options: [
        { code: '0', name: '0 位（整数）', status: 'active', sort: 1 },
        { code: '1', name: '1 位小数', status: 'active', sort: 2 },
        { code: '2', name: '2 位小数', status: 'active', sort: 3 },
        { code: '3', name: '3 位小数', status: 'active', sort: 4 },
        { code: '4', name: '4 位小数', status: 'active', sort: 5 }
      ]
    },
    {
      key: 'country-region', name: '国家地区', desc: '国家/地区（ISO 3166 码，不使用 emoji）',
      options: [
        { code: 'CN', name: '中国', status: 'active', sort: 1 },
        { code: 'HK', name: '中国香港', status: 'active', sort: 2 },
        { code: 'TW', name: '中国台湾', status: 'active', sort: 3 },
        { code: 'US', name: '美国', status: 'active', sort: 4 },
        { code: 'JP', name: '日本', status: 'active', sort: 5 },
        { code: 'KR', name: '韩国', status: 'active', sort: 6 },
        { code: 'SG', name: '新加坡', status: 'active', sort: 7 },
        { code: 'MY', name: '马来西亚', status: 'active', sort: 8 },
        { code: 'PH', name: '菲律宾', status: 'active', sort: 9 },
        { code: 'TH', name: '泰国', status: 'active', sort: 10 },
        { code: 'GB', name: '英国', status: 'active', sort: 11 },
        { code: 'FR', name: '法国', status: 'active', sort: 12 },
        { code: 'DE', name: '德国', status: 'active', sort: 13 },
        { code: 'RU', name: '俄罗斯', status: 'active', sort: 14 },
        { code: 'BR', name: '巴西', status: 'active', sort: 15 },
        { code: 'AU', name: '澳大利亚', status: 'active', sort: 16 },
        { code: 'CA', name: '加拿大', status: 'active', sort: 17 }
      ]
    },
    {
      key: 'risk-dimension', name: '风控规则维度', desc: '风控引擎规则维度',
      options: [
        { code: 'single_amount', name: '单笔金额', status: 'active', sort: 1 },
        { code: 'daily_amount', name: '日累计金额', status: 'active', sort: 2 },
        { code: 'monthly_amount', name: '月累计金额', status: 'active', sort: 3 },
        { code: 'frequency', name: '频率限制', status: 'active', sort: 4 },
        { code: 'cross_region', name: '异地检测', status: 'active', sort: 5 },
        { code: 'ip_blacklist', name: 'IP 黑名单', status: 'active', sort: 6 },
        { code: 'device_fingerprint', name: '设备指纹', status: 'active', sort: 7 }
      ]
    },
    {
      key: 'risk-action', name: '风控处置动作', desc: '风控规则处置动作',
      options: [
        { code: 'block', name: '拦截', status: 'active', sort: 1 },
        { code: 'review', name: '审核', status: 'active', sort: 2 },
        { code: 'notify', name: '通知', status: 'active', sort: 3 }
      ]
    },
    {
      key: 'risk-review-result', name: '风控审核结果', desc: '风控审核结论',
      options: [
        { code: 'pass', name: '审核通过（放行交易）', status: 'active', sort: 1 },
        { code: 'reject', name: '审核拒绝（拦截交易）', status: 'active', sort: 2 }
      ]
    },
    {
      key: 'report-dimension', name: '报表统计维度', desc: '数据报表统计维度',
      options: [
        { code: '按供应商', name: '按供应商', status: 'active', sort: 1 },
        { code: '按渠道', name: '按渠道', status: 'active', sort: 2 },
        { code: '按品类', name: '按品类', status: 'active', sort: 3 },
        { code: '按地区', name: '按地区', status: 'active', sort: 4 }
      ]
    },
    {
      key: 'report-period', name: '报表周期', desc: '数据报表统计周期',
      options: [
        { code: '日报', name: '日报', status: 'active', sort: 1 },
        { code: '周报', name: '周报', status: 'active', sort: 2 },
        { code: '月报', name: '月报', status: 'active', sort: 3 },
        { code: '季报', name: '季报', status: 'active', sort: 4 }
      ]
    },
    {
      key: 'date-range-preset', name: '时间范围预设', desc: '时间筛选快捷预设',
      options: [
        { code: '7', name: '最近 7 天', status: 'active', sort: 1 },
        { code: '30', name: '最近 30 天', status: 'active', sort: 2 }
      ]
    },
    {
      key: 'manual-recon-source', name: '人工对账来源', desc: '人工对账数据来源',
      options: [
        { code: '供应商邮件确认', name: '供应商邮件确认', status: 'active', sort: 1 },
        { code: '供应商纸质账单', name: '供应商纸质账单', status: 'active', sort: 2 },
        { code: '供应商电话沟通', name: '供应商电话沟通', status: 'active', sort: 3 },
        { code: '其他', name: '其他', status: 'active', sort: 4 }
      ]
    },
    {
      key: 'tag-scope', name: '标签适用对象', desc: '标签库适用对象',
      options: [
        { code: '商品', name: '商品', status: 'active', sort: 1 },
        { code: '通用', name: '通用', status: 'active', sort: 2 }
      ]
    },
    {
      key: 'icon-key', name: '图标标识', desc: '标签/徽标图标键',
      options: [
        { code: 'fire', name: '火焰', status: 'active', sort: 1 },
        { code: 'bolt', name: '闪电', status: 'active', sort: 2 },
        { code: 'star', name: '星星', status: 'active', sort: 3 },
        { code: 'gem', name: '钻石', status: 'active', sort: 4 },
        { code: 'gift', name: '礼物', status: 'active', sort: 5 },
        { code: 'crown', name: '皇冠', status: 'active', sort: 6 },
        { code: 'shield', name: '盾牌', status: 'active', sort: 7 },
        { code: 'clock', name: '时钟', status: 'active', sort: 8 },
        { code: 'truck', name: '配送', status: 'active', sort: 9 }
      ]
    },
    {
      key: 'theme-color', name: '商城主题色', desc: '商城装修主题色',
      options: [
        { code: '经典蓝', name: '经典蓝', status: 'active', sort: 1 },
        { code: '活力红', name: '活力红', status: 'active', sort: 2 },
        { code: '森林绿', name: '森林绿', status: 'active', sort: 3 },
        { code: '时尚紫', name: '时尚紫', status: 'active', sort: 4 },
        { code: '暖橙', name: '暖橙', status: 'active', sort: 5 }
      ]
    },
    {
      key: 'jump-type', name: '装修跳转类型', desc: '装修组件跳转类型',
      options: [
        { code: 'none', name: '不跳转', status: 'active', sort: 1 },
        { code: 'product', name: '跳转商品', status: 'active', sort: 2 },
        { code: 'category', name: '跳转分类', status: 'active', sort: 3 },
        { code: 'activity', name: '跳转活动', status: 'active', sort: 4 },
        { code: 'external', name: '外部链接', status: 'active', sort: 5 }
      ]
    },
    {
      key: 'content-source', name: '装修内容来源', desc: '装修内容板块来源',
      options: [
        { code: 'strategy', name: '业务策略板块', status: 'active', sort: 1 },
        { code: 'smart', name: '智能推荐', status: 'active', sort: 2 },
        { code: 'product', name: '指定商品', status: 'active', sort: 3 },
        { code: 'category', name: '指定分类', status: 'active', sort: 4 },
        { code: 'tag', name: '指定标签', status: 'active', sort: 5 }
      ]
    },
    {
      key: 'coupon-display-slot', name: '优惠券展示位', desc: '优惠券展示位置',
      options: [
        { code: 'float', name: '悬浮图标', status: 'active', sort: 1 },
        { code: 'popup', name: '首页弹窗', status: 'active', sort: 2 }
      ]
    },
    {
      key: 'page-version-status', name: '页面版本状态', desc: '装修页面版本状态',
      options: [
        { code: 'online', name: '上线', status: 'active', sort: 1 },
        { code: 'offline', name: '下线', status: 'active', sort: 2 },
        { code: 'draft', name: '草稿', status: 'active', sort: 3 }
      ]
    },
    {
      key: 'field-semantic', name: '字段语义', desc: '游戏/卡密字段语义类型',
      options: [
        { code: 'server', name: '区服', status: 'active', sort: 1 },
        { code: 'role', name: '角色', status: 'active', sort: 2 },
        { code: 'region', name: '区域', status: 'active', sort: 3 },
        { code: 'carrier', name: '运营商', status: 'active', sort: 4 },
        { code: 'denomination', name: '面值', status: 'active', sort: 5 }
      ]
    },
    {
      key: 'ad-channel-type', name: '广告渠道类型', desc: '广告投放渠道类型',
      options: [
        { code: '搜索', name: '搜索', status: 'active', sort: 1 },
        { code: '信息流', name: '信息流', status: 'active', sort: 2 },
        { code: '社交', name: '社交', status: 'active', sort: 3 },
        { code: '短视频', name: '短视频', status: 'active', sort: 4 }
      ]
    },
    {
      key: 'ad-channel', name: '投放渠道', desc: '海外广告投放具体渠道（与 BIZ_DICT.ads-channel 同源，冗余副本，D2 纯海外 6 渠道）',
      options: [
        { code: 'FACEBOOK', name: 'Facebook', status: 'active', sort: 1 },
        { code: 'GOOGLE_ADS', name: 'Google Ads', status: 'active', sort: 2 },
        { code: 'APPLE_SEARCH_ADS', name: 'Apple Search Ads', status: 'active', sort: 3 },
        { code: 'TIKTOK', name: 'TikTok', status: 'active', sort: 4 },
        { code: 'UNITY_ADS', name: 'Unity Ads', status: 'active', sort: 5 },
        { code: 'APPLOVIN', name: 'AppLovin', status: 'active', sort: 6 }
      ]
    },
    {
      key: 'domain-type', name: '域名类型', desc: '广告域名类型',
      options: [
        { code: '主域名', name: '主域名', status: 'active', sort: 1 },
        { code: '落地域名', name: '落地域名', status: 'active', sort: 2 },
        { code: '备份域名', name: '备份域名', status: 'active', sort: 3 }
      ]
    },
    {
      key: 'ssl-status', name: 'SSL 证书状态', desc: '域名 SSL 证书状态',
      options: [
        { code: '正常', name: '正常', status: 'active', sort: 1 },
        { code: '即将过期', name: '即将过期', status: 'active', sort: 2 },
        { code: '已过期', name: '已过期', status: 'active', sort: 3 }
      ]
    },
    {
      key: 'landing-page-type', name: '落地页类型', desc: '广告落地页类型',
      options: [
        { code: '首页', name: '首页', status: 'active', sort: 1 },
        { code: '商品详情页', name: '商品详情页', status: 'active', sort: 2 },
        { code: '活动专题页', name: '活动专题页', status: 'active', sort: 3 },
        { code: '注册页', name: '注册页', status: 'active', sort: 4 }
      ]
    },
    /* ── 国家/地区字典（2026-09-21 D4/B11，自 gconfig:regions 提升） ── */
    {
      key: 'region', name: '国家/地区', desc: '全站国家清单（D4，东南亚+北美为主，不含 CN，供投放地区 + globalization-config + 商城多语言共用，权威单源）',
      options: [
        { code: 'US', name: '美国', status: 'active', sort: 1 },
        { code: 'CA', name: '加拿大', status: 'active', sort: 2 },
        { code: 'SG', name: '新加坡', status: 'active', sort: 3 },
        { code: 'TH', name: '泰国', status: 'active', sort: 4 },
        { code: 'MY', name: '马来西亚', status: 'active', sort: 5 },
        { code: 'ID', name: '印度尼西亚', status: 'active', sort: 6 },
        { code: 'PH', name: '菲律宾', status: 'active', sort: 7 },
        { code: 'VN', name: '越南', status: 'active', sort: 8 },
        { code: 'GB', name: '英国', status: 'active', sort: 9 },
        { code: 'AU', name: '澳大利亚', status: 'active', sort: 10 },
        { code: 'JP', name: '日本', status: 'active', sort: 11 },
        { code: 'KR', name: '韩国', status: 'active', sort: 12 }
      ]
    }
  ];

  /* ---------- 填充助手 ---------- */
  global.FuloMaDict = {
    _store: function (scope) { return scope === 'sys' ? global.SYS_DICT : global.BIZ_DICT; },
    get: function (key, scope) {
      var list = this._store(scope);
      for (var i = 0; i < list.length; i++) if (list[i].key === key) return list[i];
      return null;
    },
    /* 把某字典的选项渲染进 <select>；自动跳过停用的选项。
       可在 select 上加 data-placeholder 自定义占位文案。 */
    fill: function (selectEl, key, scope) {
      if (!selectEl) return;
      var dict = this.get(key, scope);
      var opts = dict ? dict.options.filter(function (o) { return o.status !== 'inactive'; }) : [];
      var ph = selectEl.getAttribute('data-placeholder') || '请选择';
      var html = '<option value="">' + ph + '</option>';
      opts.forEach(function (o) {
        html += '<option value="' + o.code + '">' + o.name + '</option>';
      });
      selectEl.innerHTML = html;
    },
    /* 展示态反查：根据 code 取 name */
    label: function (key, code, scope) {
      var dict = this.get(key, scope);
      if (!dict) return code;
      for (var i = 0; i < dict.options.length; i++) {
        if (dict.options[i].code === code) return dict.options[i].name;
      }
      return code;
    }
  };

  /* ══════════════════════════════════════════════════════════════
   * 商品模版（下单前信息填写）—— 履约组合 + 组合字段
   * 口径来源：admin/product-form.html「商品模版 - 下单前信息填写」
   *   的 8 张 combo-card（c1~c8）。本常量作为：
   *   · 系统管理 · 商品模版页（games.html）的数据源
   *   · 商品表单 combo-card 的字段来源
   *   · 供货目录「新增供货项 - 商品模版」下拉、商品列表「商品模版」列的枚举
   * 字段模型：{ id, key, nameCn, nameEn, control, required, dictKey, sort, status, builtin }
   *   control: input=单行文本 / select=下拉选择 / textarea=多行文本
   *   builtin: true 表示交付层系统内置字段（联系邮箱），不可删除
   * ══════════════════════════════════════════════════════════════ */
  global.FULOMA_PRODUCT_TEMPLATES = [
    {
      id: 'c1', code: 'C1', name: '#1 零字段', sort: 1, status: 'active',
      desc: '卡密/key/PIN 类：买家不填履约信息，发码到邮箱',
      ref: { products: 12, supplyItems: 18 },
      fields: [
        { id: 'c1-f1', key: 'email', nameCn: '联系邮箱', nameEn: 'Email', control: 'input', required: true, dictKey: '', sort: 1, status: 'active', builtin: true }
      ]
    },
    {
      id: 'c2', code: 'C2', name: '#2 邮箱', sort: 2, status: 'active',
      desc: '充值到邮箱账号，如 Razer Gold',
      ref: { products: 8, supplyItems: 11 },
      fields: [
        { id: 'c2-f1', key: 'account', nameCn: '充值邮箱', nameEn: 'Recharge Email', control: 'input', required: true, dictKey: '', sort: 1, status: 'active' },
        { id: 'c2-f2', key: 'email', nameCn: '联系邮箱', nameEn: 'Email', control: 'input', required: true, dictKey: '', sort: 2, status: 'active', builtin: true }
      ]
    },
    {
      id: 'c3', code: 'C3', name: '#3 账号', sort: 3, status: 'active',
      desc: '无服直充：视频会员 / 无服游戏',
      ref: { products: 15, supplyItems: 22 },
      fields: [
        { id: 'c3-f1', key: 'account', nameCn: '充值账号', nameEn: 'Account', control: 'input', required: true, dictKey: '', sort: 1, status: 'active' },
        { id: 'c3-f2', key: 'email', nameCn: '联系邮箱', nameEn: 'Email', control: 'input', required: true, dictKey: '', sort: 2, status: 'active', builtin: true }
      ]
    },
    {
      id: 'c4', code: 'C4', name: '#4 账号+区服', sort: 4, status: 'active',
      desc: '有服游戏直充主力',
      ref: { products: 26, supplyItems: 41 },
      fields: [
        { id: 'c4-f1', key: 'account', nameCn: '充值账号', nameEn: 'Account', control: 'input', required: true, dictKey: '', sort: 1, status: 'active' },
        { id: 'c4-f2', key: 'server', nameCn: '游戏区服', nameEn: 'Server', control: 'select', required: true, dictKey: '游戏区服', sort: 2, status: 'active' },
        { id: 'c4-f3', key: 'email', nameCn: '联系邮箱', nameEn: 'Email', control: 'input', required: true, dictKey: '', sort: 3, status: 'active', builtin: true }
      ]
    },
    {
      id: 'c5', code: 'C5', name: '#5 账号+角色', sort: 5, status: 'active',
      desc: '无服但按角色充值',
      ref: { products: 6, supplyItems: 9 },
      fields: [
        { id: 'c5-f1', key: 'account', nameCn: '充值账号', nameEn: 'Account', control: 'input', required: true, dictKey: '', sort: 1, status: 'active' },
        { id: 'c5-f2', key: 'role', nameCn: '角色名称', nameEn: 'Role Name', control: 'input', required: true, dictKey: '', sort: 2, status: 'active' },
        { id: 'c5-f3', key: 'email', nameCn: '联系邮箱', nameEn: 'Email', control: 'input', required: true, dictKey: '', sort: 3, status: 'active', builtin: true }
      ]
    },
    {
      id: 'c6', code: 'C6', name: '#6 账号+区服+角色', sort: 6, status: 'active',
      desc: '区服+角色双选',
      ref: { products: 9, supplyItems: 14 },
      fields: [
        { id: 'c6-f1', key: 'account', nameCn: '充值账号', nameEn: 'Account', control: 'input', required: true, dictKey: '', sort: 1, status: 'active' },
        { id: 'c6-f2', key: 'server', nameCn: '游戏区服', nameEn: 'Server', control: 'select', required: true, dictKey: '游戏区服', sort: 2, status: 'active' },
        { id: 'c6-f3', key: 'role', nameCn: '角色名称', nameEn: 'Role Name', control: 'input', required: true, dictKey: '', sort: 3, status: 'active' },
        { id: 'c6-f4', key: 'email', nameCn: '联系邮箱', nameEn: 'Email', control: 'input', required: true, dictKey: '', sort: 4, status: 'active', builtin: true }
      ]
    },
    {
      id: 'c7', code: 'C7', name: '#7 手机号', sort: 7, status: 'active',
      desc: '话费/电信直充',
      ref: { products: 5, supplyItems: 8 },
      fields: [
        { id: 'c7-f1', key: 'phone', nameCn: '充值手机号', nameEn: 'Phone Number', control: 'input', required: true, dictKey: '', sort: 1, status: 'active' },
        { id: 'c7-f2', key: 'email', nameCn: '联系邮箱', nameEn: 'Email', control: 'input', required: true, dictKey: '', sort: 2, status: 'active', builtin: true }
      ]
    },
    {
      id: 'c8', code: 'C8', name: '#8 收件人套装', sort: 8, status: 'active',
      desc: 'eGift 代送：姓名/手机号/邮箱/留言',
      ref: { products: 4, supplyItems: 6 },
      fields: [
        { id: 'c8-f1', key: 'recipient', nameCn: '收件人姓名', nameEn: 'Recipient Name', control: 'input', required: true, dictKey: '', sort: 1, status: 'active' },
        { id: 'c8-f2', key: 'phone', nameCn: '手机号', nameEn: 'Phone Number', control: 'input', required: true, dictKey: '', sort: 2, status: 'active' },
        { id: 'c8-f3', key: 'email', nameCn: '收件邮箱', nameEn: 'Recipient Email', control: 'input', required: true, dictKey: '', sort: 3, status: 'active' },
        { id: 'c8-f4', key: 'message', nameCn: '留言', nameEn: 'Message', control: 'textarea', required: false, dictKey: '', sort: 4, status: 'active' }
      ]
    }
  ];

  global.FuloMaProductTemplate = {
    all: function () { return global.FULOMA_PRODUCT_TEMPLATES; },
    get: function (id) {
      var list = global.FULOMA_PRODUCT_TEMPLATES;
      for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
      return null;
    },
    fields: function (id) {
      var t = this.get(id);
      return t ? t.fields : [];
    },
    label: function (id) {
      var t = this.get(id);
      return t ? t.name : (id || '—');
    },
    /* 渲染进 <select>：value=组合 id，text=组合名 + 说明 */
    fill: function (selectEl, placeholder) {
      if (!selectEl) return;
      var html = '<option value="">' + (placeholder || '请选择商品模版') + '</option>';
      global.FULOMA_PRODUCT_TEMPLATES.forEach(function (t) {
        if (t.status === 'inactive') return;
        html += '<option value="' + t.id + '">' + t.name + ' · ' + t.desc + '</option>';
      });
      selectEl.innerHTML = html;
    }
  };

  /* ══════════════════════════════════════════════════════════════
   * 供货分类 —— 系统管理 · 供货分类（supply-category.html）种子
   * 同时作为供货目录「分类」下拉的数据源
   * ══════════════════════════════════════════════════════════════ */
  global.FULOMA_SUPPLY_CATEGORIES = [
    { id: 'SCAT001', name: '直充', code: 'DIRECT_TOPUP', parent: '—', parentCode: '', sort: 1, status: 'active', desc: '账号直充类，按账号/区服/角色充值', supplyCount: 86 },
    { id: 'SCAT002', name: '电子卡密', code: 'EPIN', parent: '—', parentCode: '', sort: 2, status: 'active', desc: '卡密/兑换码类，卡密池发货', supplyCount: 152 },
    { id: 'SCAT003', name: '礼品卡', code: 'GIFTCARD', parent: '—', parentCode: '', sort: 3, status: 'active', desc: '礼品卡/预付卡类，多为单段卡密', supplyCount: 74 },
    { id: 'SCAT004', name: '游戏货币', code: 'GAME_CURRENCY', parent: '—', parentCode: '', sort: 4, status: 'active', desc: '游戏内货币/点券类', supplyCount: 118 },
    { id: 'SCAT005', name: '游戏点卡', code: 'GAME_CARD', parent: '电子卡密', parentCode: 'EPIN', sort: 5, status: 'active', desc: '游戏官方点卡，电子卡密子类', supplyCount: 43 },
    { id: 'SCAT006', name: '会员订阅', code: 'SUBSCRIPTION', parent: '直充', parentCode: 'DIRECT_TOPUP', sort: 6, status: 'active', desc: '视频/音乐/工具会员订阅', supplyCount: 37 },
    { id: 'SCAT007', name: '话费充值', code: 'TELECOM', parent: '直充', parentCode: 'DIRECT_TOPUP', sort: 7, status: 'inactive', desc: '话费/流量直充（暂未开放）', supplyCount: 0 }
  ];

  global.FuloMaSupplyCategory = {
    all: function () { return global.FULOMA_SUPPLY_CATEGORIES; },
    active: function () {
      return global.FULOMA_SUPPLY_CATEGORIES.filter(function (c) { return c.status === 'active'; });
    },
    fill: function (selectEl, placeholder) {
      if (!selectEl) return;
      var html = '<option value="">' + (placeholder || '全部分类') + '</option>';
      this.active().forEach(function (c) {
        html += '<option value="' + c.name + '">' + c.name + '</option>';
      });
      selectEl.innerHTML = html;
    }
  };
})(window);
