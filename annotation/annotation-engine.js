(function () {
  'use strict';

  var ANNOTATIONS = {
    'dashboard-sidebar-menu': {
      id: 1,
      title: '业务环路架构（J1-J6）',
      content: [
        {
          type: 'section',
          title: '环路总览',
          html: '<div class="ann-flow-diagram">┌──────────────────────────────────────────────────────────────┐\n│              FuloMax J1-J6 业务环路架构                      │\n│                                                              │\n│  ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐   │\n│  │   J1    │    │   J2    │    │   J3    │    │   J4    │   │\n│  │ 供应系统 │───▶│ 商城运营 │───▶│ 分销系统 │───▶│风控与交易│   │\n│  │ SUPPLY  │    │  MALL   │    │ DISTRIB.│    │  RISK   │   │\n│  └─────────┘    └─────────┘    └─────────┘    └────┬────┘   │\n│       ▲                                           │         │\n│       │                                           ▼         │\n│  ┌─────────┐                                 ┌─────────┐   │\n│  │   J6    │◀────────────────────────────────│   J5    │   │\n│  │ 结算系统 │                                 │ 履约系统 │   │\n│  │SETTLEMT │                                 │FULFILL  │   │\n│  └─────────┘                                 └─────────┘   │\n└──────────────────────────────────────────────────────────────┘</div>'
        },
        {
          type: 'section',
          title: 'J1 — 供应系统 (Supply System)',
          html: '<div class="ann-kv-row"><span class="ann-kv-label">核心角色</span><span class="ann-kv-value"><span class="ann-tag ann-tag-role">供应商 Supplier</span><span class="ann-tag ann-tag-role">平台管理员 Admin</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">涉及模块</span><span class="ann-kv-value"><span class="ann-tag ann-tag-module">供应商管理</span><span class="ann-tag ann-tag-module">产品中心</span><span class="ann-tag ann-tag-module">库存管理</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">关键能力</span><span class="ann-kv-value">供应商准入审核、等级评级 (S/A/B/C/D)、健康度评分、<span class="ann-highlight">熔断保护</span>、供应商联动（主选/备选切换）</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">状态机</span><span class="ann-kv-value"><span class="ann-dot ann-dot-orange"></span>待审核 → <span class="ann-dot ann-dot-green"></span>正常 → <span class="ann-dot ann-dot-orange"></span>预警 → <span class="ann-dot ann-dot-red"></span>熔断 → <span class="ann-dot ann-dot-green"></span>恢复 / <span class="ann-dot ann-dot-orange"></span>暂停 / <span class="ann-dot ann-dot-red"></span>终止</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">数据流</span><span class="ann-kv-value">供应商接入 → 商品上架 → SKU 同步 → 库存管理 → 履约能力监控</span></div>'
        },
        {
          type: 'section',
          title: 'J2 — 商城运营 (Mall Operations)',
          html: '<div class="ann-kv-row"><span class="ann-kv-label">核心角色</span><span class="ann-kv-value"><span class="ann-tag ann-tag-role">平台管理员 Admin</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">涉及模块</span><span class="ann-kv-value"><span class="ann-tag ann-tag-module">商城管理</span><span class="ann-tag ann-tag-module">商户管理</span><span class="ann-tag ann-tag-module">会员管理</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">关键能力</span><span class="ann-kv-value">商城商品上架/下架、首页 Banner 与推荐配置、促销活动（满减/秒杀/优惠券）、会员等级与积分体系</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">订单来源</span><span class="ann-kv-value">商城用户直接购买、商户 API 接入下单</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">数据流</span><span class="ann-kv-value">产品中心选品 → 商城上架 → 用户/商户下单 → 订单进入 J4 风控与交易环节</span></div>'
        },
        {
          type: 'section',
          title: 'J3 — 分销系统 (Distribution System)',
          html: '<div class="ann-kv-row"><span class="ann-kv-label">核心角色</span><span class="ann-kv-value"><span class="ann-tag ann-tag-role">分销商 Distributor</span><span class="ann-tag ann-tag-role">区域代理 Agent</span><span class="ann-tag ann-tag-role">平台管理员 Admin</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">涉及模块</span><span class="ann-kv-value"><span class="ann-tag ann-tag-module">分销商管理</span><span class="ann-tag ann-tag-module">代理商管理</span><span class="ann-tag ann-tag-module">佣金管理</span><span class="ann-tag ann-tag-module">分配分发管理</span><span class="ann-tag ann-tag-module">M1 商品资源库</span><span class="ann-tag ann-tag-module">M2 分销资源库</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">关键能力</span><span class="ann-kv-value">分销商准入审核、商品采购与定价、分销网络搭建、<span class="ann-highlight">营销活动矩阵</span>（秒杀/大转盘/九宫格/砸金蛋/盲盒）、佣金规则配置</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">佣金体系</span><span class="ann-kv-value">代理商阶梯佣金：<span class="ann-tag ann-tag-flow">10%</span>（月流水 &lt; ¥50万）/ <span class="ann-tag ann-tag-flow">15%</span>（¥50-200万）/ <span class="ann-tag ann-tag-flow">20%</span>（&gt; ¥200万）</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">数据流</span><span class="ann-kv-value">分销商采购 → 商品定价 → 营销活动投放 → 客户下单 → 订单回流平台 → 佣金计算</span></div>'
        },
        {
          type: 'section',
          title: 'J4 — 风控与交易 (Risk Control & Trading)',
          html: '<div class="ann-kv-row"><span class="ann-kv-label">核心角色</span><span class="ann-kv-value"><span class="ann-tag ann-tag-role">平台管理员 Admin</span><span class="ann-tag ann-tag-role">消费者 Consumer</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">涉及模块</span><span class="ann-kv-value"><span class="ann-tag ann-tag-module">支付管理</span><span class="ann-tag ann-tag-module">熔断管理</span><span class="ann-tag ann-tag-module">订单管理</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">关键能力</span><span class="ann-kv-value">多渠道支付接入（<span class="ann-highlight">8+国家本地支付方式</span>）、智能支付路由（按金额/费率/成功率/地域）、支付风控（单笔限额/日累计/黑名单）、全局/按供应商熔断保护</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">熔断机制</span><span class="ann-kv-value"><span class="ann-tag ann-tag-risk">四种指标类型</span>：失败率 / 延迟 / 错误率 / 库存不足 → 熔断 → 半开探测 → 自动恢复</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">数据流</span><span class="ann-kv-value">订单到达 → 分配规则匹配 → 支付路由选择 → 风控校验 → 进入 J5 履约</span></div>'
        },
        {
          type: 'section',
          title: 'J5 — 履约系统 (Fulfillment System)',
          html: '<div class="ann-kv-row"><span class="ann-kv-label">核心角色</span><span class="ann-kv-value"><span class="ann-tag ann-tag-role">供应商 Supplier</span><span class="ann-tag ann-tag-role">平台管理员 Admin</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">涉及模块</span><span class="ann-kv-value"><span class="ann-tag ann-tag-module">订单管理</span><span class="ann-tag ann-tag-module">履约监控</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">关键能力</span><span class="ann-kv-value">订单分配（规则匹配 → 供应商分配）、履约时效监控、<span class="ann-highlight">卡密/凭证交付</span>、异常订单告警、履约成功率统计</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">订单状态机</span><span class="ann-kv-value"><span class="ann-dot ann-dot-orange"></span>未分配 → <span class="ann-dot ann-dot-blue"></span>已分配 → <span class="ann-dot ann-dot-purple"></span>已发货 → <span class="ann-dot ann-dot-orange"></span>待完成 → <span class="ann-dot ann-dot-green"></span>已完成 / <span class="ann-dot ann-dot-red"></span>异常 / <span class="ann-dot ann-dot-red"></span>已取消</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">数据流</span><span class="ann-kv-value">订单分配 → 供应商履约 → 交付确认 → 状态更新 → 进入 J6 结算</span></div>'
        },
        {
          type: 'section',
          title: 'J6 — 结算系统 (Settlement System)',
          html: '<div class="ann-kv-row"><span class="ann-kv-label">核心角色</span><span class="ann-kv-value"><span class="ann-tag ann-tag-role">平台管理员 Admin</span><span class="ann-tag ann-tag-role">供应商 Supplier</span><span class="ann-tag ann-tag-role">分销商 Distributor</span><span class="ann-tag ann-tag-role">代理商 Agent</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">涉及模块</span><span class="ann-kv-value"><span class="ann-tag ann-tag-module">结算管理</span><span class="ann-tag ann-tag-module">佣金管理</span><span class="ann-tag ann-tag-module">对账管理</span><span class="ann-tag ann-tag-module">M3 财务与结算</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">关键能力</span><span class="ann-kv-value">供应商结算（<span class="ann-highlight">T+0/T+7/T+15/T+30</span> 周期）、佣金计算与发放、对账差异处理、财务报表</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">结算状态机</span><span class="ann-kv-value"><span class="ann-dot ann-dot-orange"></span>待提交申请 → <span class="ann-dot ann-dot-blue"></span>已接收 → <span class="ann-dot ann-dot-purple"></span>财务审核中 → <span class="ann-dot ann-dot-orange"></span>待付款 → <span class="ann-dot ann-dot-green"></span>已付款</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">数据流</span><span class="ann-kv-value">交易数据汇总 → 结算单生成 → 审核流程 → 付款 → <span class="ann-highlight">闭环</span></span></div>'
        },
        {
          type: 'section',
          title: '全链路数据流',
          html: '<div class="ann-flow-diagram">供应商 (J1)\n  │ 商品上架、库存同步\n  ▼\n平台管理中心 (J2/J4)\n  │ 审核 → 上架 → 定价\n  │\n  ├──▶ 自营商城 (J2) ──▶ 消费者下单 (J4)\n  │\n  └──▶ 分销网络 (J3)\n        │\n        ├──▶ 分销商采购 → 营销活动 → 终端用户下单 (J4)\n        │\n        └──▶ 代理商流量 → 终端用户下单 (J4)\n              │\n              ▼\n         订单分配 (J5)\n              │\n              ▼\n         供应商履约 (J5)\n              │\n              ▼\n         结算对账 (J6)\n              │\n              ├──▶ 供应商收款\n              ├──▶ 分销商佣金\n              └──▶ 代理商佣金</div>'
        }
      ]
    },

    /* ===== Module-Level Annotations [2]-[17] ===== */
    'module-supplier': {
      id: 2,
      title: '供应商管理',
      moduleName: '供应商管理',
      pages: 6,
      jLoop: 'J1',
      summary: '供应商全生命周期管理，涵盖准入审核、健康度监控、绩效评估与等级配置',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">供应商管理是<strong>平台供应链的基石模块</strong>，负责供应商从准入到退出的全生命周期管理。覆盖<strong>准入审核、信息维护、健康度监控、熔断保护、绩效评估、等级配置</strong>六大核心能力，确保平台供给侧的稳定性与质量可控。7 个页面形成「准入 → 运营 → 监控 → 优化」的闭环体系。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J1 供应系统</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">页面数量</span><span class="ann-kv-value">6 个功能页面：suppliers.html（列表/等级配置/健康评分规则）/ supplier-detail.html（详情） / supplier-form.html（新增/编辑表单） / supplier-linkage.html（联动管理） / supplier-performance.html（绩效评价） / supplier-rating-config.html（等级配置独立页）</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心职责</span><span class="ann-kv-value">供应商准入审核 → 信息管理 → 健康度实时监控 → 异常熔断 → 绩效评价 → 等级升降级配置</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">统计卡片</span><span class="ann-kv-value">4 个指标：<span class="ann-dot ann-dot-green"></span>供给侧健康度 98.5% / <span class="ann-dot ann-dot-blue"></span>分销侧增长率 15.2% / <span class="ann-dot ann-dot-orange"></span>风险敞口规模 ¥10,000 / <span class="ann-dot ann-dot-purple"></span>资金池结算余额 ¥100,000（可用¥85,000）</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>🔄 供应商状态机（全生命周期）</strong></div>'
            + '<table class="ann-table"><thead><tr><th>状态</th><th>CSS类</th><th>颜色</th><th>说明</th><th>触发条件</th></tr></thead><tbody>'
            + '<tr><td><strong>待审核</strong></td><td>pending</td><td><span class="ann-dot" style="background:#F59E0B"></span>橙色</td><td>供应商已提交入驻申请，等待平台审核</td><td>供应商提交入驻表单 → 管理员审核</td></tr>'
            + '<tr><td><strong>正常</strong></td><td>active</td><td><span class="ann-dot" style="background:#059669"></span>绿色</td><td>审核通过，正常运营中，参与订单分配</td><td>审核通过后自动进入</td></tr>'
            + '<tr><td><strong>预警</strong></td><td>warning</td><td><span class="ann-dot" style="background:#F59E0B"></span>橙色</td><td>健康度下降但不影响接单，需关注</td><td>健康度评分跌破预警阈值（如 < 70 分）</td></tr>'
            + '<tr><td><strong>熔断</strong></td><td>breaker</td><td><span class="ann-dot" style="background:#DC2626"></span>红色</td><td>暂停分配新订单，已有订单继续履约</td><td>连续失败率/超时/异常超过熔断阈值</td></tr>'
            + '<tr><td><strong>恢复</strong></td><td>active</td><td><span class="ann-dot" style="background:#059669"></span>绿色</td><td>半开探测通过后恢复正常接单</td><td>半开状态下连续 N 笔成功</td></tr>'
            + '<tr><td><strong>暂停</strong></td><td>inactive</td><td><span class="ann-dot" style="background:#6B7280"></span>灰色</td><td>管理员手动冻结，不参与订单分配</td><td>管理员点击「冻结」确认后生效</td></tr>'
            + '<tr><td><strong>终止</strong></td><td>terminated</td><td><span class="ann-dot" style="background:#DC2626"></span>红色</td><td>永久终止合作，不可恢复</td><td>重大违约、永久熔断后人工确认</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📊 健康度评分规则</strong></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">计算公式</span><span class="ann-kv-value"><span class="ann-highlight">履约成功率 × 40%</span> + <span class="ann-highlight">质量评分 × 30%</span> + <span class="ann-highlight">响应时效 × 20%</span> + <span class="ann-highlight">价格竞争力 × 10%</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">评分维度</span><span class="ann-kv-value">4 维度加权综合，满分 100 分，可在「健康评分规则」Tab 自定义各维度权重</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">评级区间</span><span class="ann-kv-value"><span class="ann-tag" style="background:#ef4444;color:#fff">S 级 ≥ 90</span> <span class="ann-tag" style="background:#f59e0b;color:#fff">A 级 80-89</span> <span class="ann-tag" style="background:#3b82f6;color:#fff">B 级 70-79</span> <span class="ann-tag" style="background:#8b5cf6;color:#fff">C 级 60-69</span> <span class="ann-tag" style="background:#6b7280;color:#fff">D 级 < 60</span></span></div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>⚡ 熔断规则（与分配引擎联动）</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>四种触发维度</strong>：超时熔断（响应时间 > 阈值）、失败率熔断（连续失败率 > 阈值）、异常熔断（异常订单集中爆发）、自定义熔断（库存不足/投诉率等复合条件）</li>'
            + '<li><strong>三级熔断体系</strong>：一级（错误率 > 5%，半开探测后自动恢复）、二级（错误率 > 15%，人工确认后恢复）、三级（错误率 > 30% 或安全事件，紧急处理后恢复）</li>'
            + '<li><strong>订单重分配</strong>：触发熔断 → 分配引擎自动跳过该供应商 → 订单路由到备选供应商池 → 消费者无感知</li>'
            + '<li><strong>恢复机制</strong>：冷却期结束 → 半开探测（放行少量订单测试）→ 连续成功 N 笔 → 自动关闭熔断 → 恢复接单</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔗 供应商联动规则</strong>(supplier-linkage.html)</div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>主选/备选关系</strong>：为每个主选供应商配置 1-N 个备选供应商，按优先级排序（第一备选 → 第二备选 → ...）</li>'
            + '<li><strong>自动切换</strong>：主选供应商熔断/暂停 → 系统自动降级 → 第一备选接管 → 备选也熔断 → 继续降级</li>'
            + '<li><strong>恢复切回</strong>：主选恢复后 → 新订单回归主选 → 已分配给备选的订单不追回，继续由备选履约</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📈 绩效评价规则</strong>(supplier-performance.html)</div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>评价维度</strong>：质量评分（商品达标率、投诉率）、时效评分（平均履约时长、准时率）、服务评分（响应速度、配合度）</li>'
            + '<li><strong>评级周期</strong>：月度自动评估 + 季度人工复核 → 等级变化记录到评级历史</li>'
            + '<li><strong>升降级触发</strong>：连续 3 个月评分达标 → 升级；连续 2 个月不达标 → 降级；重大违约 → 直接降级或终止</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>🔍 筛选条件</strong>（suppliers.html — 供应商列表 Tab）</div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>供应商名称/ID</strong></td><td>文本搜索</td><td>模糊匹配供应商名称或编号</td></tr>'
            + '<tr><td><strong>行业筛选</strong></td><td>下拉枚举</td><td>通信运营商 / 视频平台 / 游戏厂商 / 音乐平台 / 数字权益</td></tr>'
            + '<tr><td><strong>等级筛选</strong></td><td>下拉枚举</td><td>S级 / A级 / B级 / C级 / D级</td></tr>'
            + '<tr><td><strong>状态筛选</strong></td><td>下拉枚举</td><td>正常(active) / 预警(warning) / 熔断(breaker) / 暂停(inactive)</td></tr>'
            + '<tr><td><strong>履约率筛选</strong></td><td>下拉分段</td><td>≥95% / 80%-95% / <80%</td></tr>'
            + '<tr><td><strong>操作按钮</strong></td><td>按钮组</td><td>新增供应商 / 批量冻结 / 批量导出 / 查询 / 重置</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📋 表格列</strong>（供应商列表）</div>'
            + '<table class="ann-table"><thead><tr><th>列名</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>选择框</strong></td><td>复选框，支持全选 + 行级勾选，用于批量操作（冻结/导出）</td></tr>'
            + '<tr><td><strong>供应商编号</strong></td><td>唯一标识，如 SUP-20260501，code 标签展示</td></tr>'
            + '<tr><td><strong>名称</strong></td><td>供应商企业名称，加粗显示</td></tr>'
            + '<tr><td><strong>行业</strong></td><td>所属行业标签（通信运营商/视频平台/游戏厂商等）</td></tr>'
            + '<tr><td><strong>等级</strong></td><td>S/A/B/C/D 标签样式，不同等级不同颜色</td></tr>'
            + '<tr><td><strong>联系人</strong></td><td>供应商联系人姓名</td></tr>'
            + '<tr><td><strong>履约率</strong></td><td>百分比，绿色(≥95%)/橙色(80-95%)/红色(<80%)分段着色</td></tr>'
            + '<tr><td><strong>状态</strong></td><td><span class="ann-dot ann-dot-green"></span>正常 / <span class="ann-dot ann-dot-orange"></span>预警 / <span class="ann-dot ann-dot-red"></span>熔断 / <span class="ann-dot" style="background:#6B7280"></span>暂停</td></tr>'
            + '<tr><td><strong>操作</strong></td><td>查看 / 编辑 / 冻结 / 删除</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📝 供应商表单字段</strong>（supplier-form.html — 新增/编辑）</div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>必填</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>供应商名称</strong></td><td>✅ 必填</td><td>文本</td><td>企业全称</td></tr>'
            + '<tr><td><strong>所属行业</strong></td><td>✅ 必填</td><td>下拉枚举</td><td>通信运营商/视频平台/游戏厂商/音乐平台/数字权益</td></tr>'
            + '<tr><td><strong>联系人</strong></td><td>✅ 必填</td><td>文本</td><td>主要对接人姓名</td></tr>'
            + '<tr><td><strong>联系电话</strong></td><td>✅ 必填</td><td>文本</td><td>手机或座机</td></tr>'
            + '<tr><td><strong>联系邮箱</strong></td><td>选填</td><td>文本</td><td>对接邮箱</td></tr>'
            + '<tr><td><strong>注册地址</strong></td><td>选填</td><td>文本</td><td>企业注册地址</td></tr>'
            + '<tr><td><strong>营业执照编号</strong></td><td>选填</td><td>文本</td><td>资质证明</td></tr>'
            + '<tr><td><strong>合作起始日期</strong></td><td>选填</td><td>日期</td><td>合作开始日期</td></tr>'
            + '<tr><td><strong>初始等级</strong></td><td>✅ 必填</td><td>下拉枚举</td><td>S/A/B/C/D</td></tr>'
            + '<tr><td><strong>结算周期</strong></td><td>✅ 必填</td><td>下拉枚举</td><td>T+0 / T+7 / T+15 / T+30</td></tr>'
            + '<tr><td><strong>保证金金额</strong></td><td>选填</td><td>数字</td><td>保证金金额（元）</td></tr>'
            + '<tr><td><strong>备注</strong></td><td>选填</td><td>文本域</td><td>补充说明</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📄 供应商详情页字段</strong>（supplier-detail.html）</div>'
            + '<table class="ann-table"><thead><tr><th>信息分区</th><th>字段</th></tr></thead><tbody>'
            + '<tr><td><strong>基础信息</strong></td><td>供应商编号、名称、行业、联系人、联系电话、邮箱、注册地址、注册时间、状态</td></tr>'
            + '<tr><td><strong>评级信息</strong></td><td>当前等级(S/A/B/C/D)、上次评级时间、评级历史（时间线展示）</td></tr>'
            + '<tr><td><strong>财务数据</strong></td><td>结算余额、累计交易额、保证金（元）</td></tr>'
            + '<tr><td><strong>履约数据</strong></td><td>整体履约率、近30天履约率、平均响应时间</td></tr>'
            + '<tr><td><strong>熔断状态</strong></td><td>是否已熔断、熔断原因、熔断时间、预计恢复时间</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'module-product': {
      id: 3,
      title: '商品审核',
      moduleName: '商品审核',
      pages: 1,
      jLoop: 'J1/J2',
      summary: '审核供应商提交的商品上架申请——校验商品信息完整性、价格合理性、资质合规性，决定是否放行上架',
      content: [
        {
          type: 'section',
          title: '商品审核概述',
          html: '<div class="ann-section-desc">商品审核是<strong>平台商品上架前的质量守门环节</strong>。供应商提交新品申请后，平台管理员对商品信息进行逐项核查，确保<strong>信息完整性、价格合理性、资质合规性</strong>，审核通过后方可进入可上架状态。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J1 供应系统</span><span class="ann-tag ann-tag-flow">J2 商城运营</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">页面定位</span><span class="ann-kv-value">product-audit.html — 产品中心下的独立审核页面</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">审核要素</span><span class="ann-kv-value">商品信息完整性 + 图片合规性 + 价格合理性 + 区域可用性 + 供应商资质核验</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">统计卡片</span><span class="ann-kv-value">4 个指标卡：<span class="ann-dot ann-dot-blue"></span>待审核(6) / <span class="ann-dot ann-dot-green"></span>审核通过(2) / <span class="ann-dot ann-dot-red"></span>审核驳回(2) / 累计提交(10)</span></div>'
        },
        {
          type: 'section',
          title: '审核业务逻辑',
          html: '<div class="ann-section-desc"><strong>🔁 审核状态流转</strong></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">状态链路</span><span class="ann-kv-value"><span class="ann-dot ann-dot-orange"></span>供应商提交 → <span class="ann-highlight">待审核</span> → <span class="ann-dot ann-dot-green"></span>审核通过 → 已上架 / <span class="ann-dot ann-dot-red"></span>审核驳回 → 修正重提 → 待审核（循环）</span></div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>✅ 审核通过流程</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>单条通过</strong>：行内「通过」按钮 → 即时变更状态为「审核通过」→ 商品进入待上架/已上架状态 → Toast 提示</li>'
            + '<li><strong>批量通过</strong>：勾选待审核行 → 「批量通过」按钮 → 确认弹窗 → 批量变更状态 → 重新渲染列表 + 更新统计卡片</li>'
            + '<li><strong>前置条件</strong>：仅「待审核」状态可执行通过操作；已通过/已驳回商品不可重复审核</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>❌ 审核驳回流程</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>单条驳回</strong>：行内「驳回」按钮 → 弹出 #rejectReasonModal → <span class="ann-highlight">强制填写驳回原因</span>（必填 textarea）→ 确认驳回 → 状态变更为「审核驳回」→ 驳回原因同步通知供应商</li>'
            + '<li><strong>批量驳回</strong>：勾选待审核行 → 「批量驳回」按钮 → 确认弹窗 → 批量驳回 → 批量状态变更</li>'
            + '<li><strong>驳回原因类型</strong>：商品信息不完整 / 价格异常 / 资质文件缺失 / 图片不合规 / 描述有误 / 区域不可用 等</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔄 驳回后修正重提</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li>驳回商品操作列显示「查看」+「重提」→ 点击「查看」打开 #auditDetailModal（modal-xl）展示完整 SPU/SKU 信息及驳回原因</li>'
            + '<li>供应商根据驳回原因修正商品信息后 → 通过 product-form.html 重新提交 → 再次进入「待审核」队列</li>'
            + '<li>重提后原驳回记录保留，新的审核记录独立生成</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔍 审核详情弹窗</strong>（#auditDetailModal modal-xl）</div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>待审核商品</strong>：展示完整 SPU 信息 + SKU 列表表格 + 审核操作区（通过/驳回按钮 + 驳回原因输入框）</li>'
            + '<li><strong>已驳回商品</strong>：展示完整商品信息 + <span class="ann-highlight">驳回原因高亮显示</span>（黄色警告区）</li>'
            + '<li><strong>已通过商品</strong>：展示完整商品信息，无操作按钮</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '各字段概述',
          html: '<div class="ann-section-desc"><strong>筛选区字段</strong>（filter-bar 6 个筛选项）：</div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>商品名称/SPU</strong></td><td>文本搜索</td><td>模糊匹配商品名称或 SPU 编码</td></tr>'
            + '<tr><td><strong>供应商名称</strong></td><td>文本搜索</td><td>按提交商品的供应商名称筛选</td></tr>'
            + '<tr><td><strong>审核状态</strong></td><td>下拉枚举</td><td>全部 / 待审核 / 审核通过 / 审核驳回</td></tr>'
            + '<tr><td><strong>商品分类</strong></td><td>下拉枚举</td><td>全部分类 / 视频会员 / 游戏点卡 / 音乐会员 / 电商卡券 / 话费充值 / 其他</td></tr>'
            + '<tr><td><strong>日期范围</strong></td><td>日期区间</td><td>开始日期 ~ 结束日期，筛选提交时间段</td></tr>'
            + '<tr><td><strong>查询/重置</strong></td><td>按钮</td><td>执行筛选 / 清空所有筛选条件恢复全部数据</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>数据表格列</strong>（auditTable 11 列）：</div>'
            + '<table class="ann-table"><thead><tr><th>列名</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>复选框</strong></td><td>仅「待审核」行可勾选；已通过/已驳回行显示「-」不可选</td></tr>'
            + '<tr><td><strong>商品信息</strong></td><td>商品名称（加粗）<br>+ SPU 编码（如 SPU202605010，灰色小字 code）</td></tr>'
            + '<tr><td><strong>分类</strong></td><td>蓝色标签样式，如「视频会员」「游戏点卡」</td></tr>'
            + '<tr><td><strong>成本价</strong></td><td>平台采购成本（如 ¥36.00）</td></tr>'
            + '<tr><td><strong>售价区间</strong></td><td>该 SPU 下 SKU 最低价 ~ 最高价（如 ¥40.00 ~ ¥100.00），加粗显示</td></tr>'
            + '<tr><td><strong>库存</strong></td><td>各 SKU 库存汇总数</td></tr>'
            + '<tr><td><strong>目标市场</strong></td><td>紫色标签样式，如「中国大陆 🇨🇳」「美国 🇺🇸 / 全球」</td></tr>'
            + '<tr><td><strong>供应商</strong></td><td>提交商品的供应商名称</td></tr>'
            + '<tr><td><strong>提交时间</strong></td><td>供应商提交审核的时间戳（如 2026-05-05 14:30）</td></tr>'
            + '<tr><td><strong>状态</strong></td><td><span class="ann-dot ann-dot-orange"></span>待审核(pending) / <span class="ann-dot ann-dot-green"></span>审核通过(active) / <span class="ann-dot ann-dot-red"></span>审核驳回(error)</td></tr>'
            + '<tr><td><strong>操作</strong></td><td>待审核：通过 + 驳回；已驳回：查看 + 重提；已通过：查看</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>操作栏按钮</strong>（btn-group 3 个按钮）：</div>'
            + '<table class="ann-table"><thead><tr><th>按钮</th><th>触发函数</th><th>逻辑</th></tr></thead><tbody>'
            + '<tr><td><strong>批量通过</strong></td><td>batchApproveAudit()</td><td>校验勾选 → 未勾选 toast error → 已勾选弹出确认弹窗 → 确认后批量将 status 改为「审核通过」→ 重新渲染</td></tr>'
            + '<tr><td><strong>批量驳回</strong></td><td>batchRejectAudit()</td><td>校验勾选 → 未勾选 toast error → 已勾选弹出确认弹窗 → 确认后批量将 status 改为「审核驳回」→ 重新渲染</td></tr>'
            + '<tr><td><strong>导出</strong></td><td>exportAuditData()</td><td>导出当前筛选结果（含驳回原因）为 CSV/Excel 文件</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'module-supplier-breaker': {
      id: 28,
      title: '供应商熔断机制',
      moduleName: '供应商熔断机制',
      pages: 1,
      jLoop: 'J1',
      summary: '供应商级熔断保护——当供应商连续履约异常时自动暂停订单分配，防止异常扩散影响供应链稳定性',
      content: [
        {
          type: 'section',
          title: '供应商熔断机制概述',
          html: '<div class="ann-section-desc">供应商熔断机制是<strong>供应链稳定性保护的核心防线</strong>。系统实时监控供应商履约成功率、响应时间、失败率等核心指标，当指标<strong>连续超出预设阈值</strong>时自动触发熔断，暂停向该供应商分配新订单。熔断期间订单自动重新分配给其他健康供应商（备选供应商切换），待供应商恢复正常后自动恢复或由人工提前恢复。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J1 供应系统</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">页面结构</span><span class="ann-kv-value">全局开关 + 统计卡片 + 2 个主 Tab（熔断规则列表 / 熔断日志）</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">统计卡片</span><span class="ann-kv-value">4 个指标卡：<span class="ann-dot ann-dot-blue"></span>规则总数(8) / <span class="ann-dot ann-dot-green"></span>已启用(6) / 已禁用(2) / <span class="ann-dot ann-dot-orange"></span>本月触发次数(23 ↑12%)</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">全局开关</span><span class="ann-kv-value">toggle 控制整个熔断机制的启用/禁用；关闭后系统停止自动监控与触发，仅保留手动操作能力</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">供应商状态机</span><span class="ann-kv-value"><span class="ann-dot ann-dot-green"></span>正常 → <span class="ann-dot ann-dot-orange"></span>预警 → <span class="ann-dot ann-dot-red"></span>熔断 → <span class="ann-dot ann-dot-orange"></span>半开探测 → <span class="ann-dot ann-dot-green"></span>恢复 / <span class="ann-dot ann-dot-red"></span>永久熔断</span></div>'
        },
        {
          type: 'section',
          title: '熔断规则概述',
          html: '<div class="ann-section-desc"><strong>🎯 规则类型</strong>（4 种熔断触发维度）</div>'
            + '<table class="ann-table"><thead><tr><th>类型</th><th>颜色</th><th>触发逻辑</th></tr></thead><tbody>'
            + '<tr><td><strong>超时熔断</strong></td><td><span class="ann-dot ann-dot-blue"></span>蓝色</td><td>供应商 API 响应时间连续超过阈值（如 > 3000ms），触发熔断</td></tr>'
            + '<tr><td><strong>失败率熔断</strong></td><td><span class="ann-dot ann-dot-red"></span>红色</td><td>供应商连续履约失败率超过阈值（如 > 30%），触发熔断</td></tr>'
            + '<tr><td><strong>异常熔断</strong></td><td><span class="ann-dot ann-dot-orange"></span>橙色</td><td>供应商异常订单集中爆发（如同一时段 > 10 笔异常），触发熔断</td></tr>'
            + '<tr><td><strong>自定义熔断</strong></td><td><span class="ann-dot ann-dot-purple"></span>紫色</td><td>运营自定义策略，如库存不足/投诉率超标等复合条件触发</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>⚙️ 熔断状态流转</strong></div>'
            + '<table class="ann-table"><thead><tr><th>状态</th><th>定义</th><th>表现</th><th>恢复条件</th></tr></thead><tbody>'
            + '<tr><td><strong><span class="ann-dot ann-dot-green"></span>关闭（正常）</strong></td><td>正常运行</td><td>正常分配订单</td><td>—</td></tr>'
            + '<tr><td><strong><span class="ann-dot ann-dot-red"></span>开启（熔断）</strong></td><td>暂停分配新订单</td><td>自动切至备选供应商，消费者无感知</td><td>半开状态测试通过或人工恢复</td></tr>'
            + '<tr><td><strong><span class="ann-dot ann-dot-orange"></span>半开（探测）</strong></td><td>放行少量订单测试</td><td>以探测请求测试供应商可用性</td><td>连续 N 笔成功 → 关闭熔断；失败 → 重新熔断</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📊 熔断级别体系</strong></div>'
            + '<table class="ann-table"><thead><tr><th>级别</th><th>触发条件</th><th>恢复策略</th></tr></thead><tbody>'
            + '<tr><td><strong>一级熔断</strong></td><td>错误率 > 5%</td><td>自动恢复（半开探测通过后自动关闭）</td></tr>'
            + '<tr><td><strong>二级熔断</strong></td><td>错误率 > 15%</td><td>人工确认后恢复（需管理员审核后手动恢复）</td></tr>'
            + '<tr><td><strong>三级熔断</strong></td><td>错误率 > 30% 或安全事件</td><td>紧急处理后恢复（立即停止分配 + 通知运维 + 全面排查）</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📋 规则表格字段</strong>（8 列）</div>'
            + '<table class="ann-table"><thead><tr><th>列名</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>复选框</strong></td><td>批量选择，用于批量启用/禁用</td></tr>'
            + '<tr><td><strong>规则名称</strong></td><td>熔断规则的可读名称（如「供应商失败率熔断规则」）</td></tr>'
            + '<tr><td><strong>规则类型</strong></td><td>超时(timeout) / 失败率(failure) / 异常(anomaly) / 自定义(custom)</td></tr>'
            + '<tr><td><strong>触发条件</strong></td><td>如「连续失败率 > 30%」「响应时间 > 3s」</td></tr>'
            + '<tr><td><strong>阈值</strong></td><td>触发熔断的具体数值（百分比/绝对值）</td></tr>'
            + '<tr><td><strong>自动恢复时间</strong></td><td>熔断后自动进入半开探测的倒计时（如 30 分钟）</td></tr>'
            + '<tr><td><strong>状态</strong></td><td><span class="ann-dot ann-dot-green"></span>已启用 / <span class="ann-dot ann-dot-red"></span>已禁用</td></tr>'
            + '<tr><td><strong>操作</strong></td><td>编辑 / 删除 / 启用/禁用切换</td></tr>'
            + '</tbody></table>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>🔄 自动熔断与切换流程</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>实时监控</strong>：系统持续采集供应商履约指标（成功率/响应时间/错误率/异常数），按时间窗口聚合计算</li>'
            + '<li><strong>阈值判定</strong>：指标超过熔断阈值 + 持续时长达到最小触发窗口 → 触发熔断 → 供应商标记为「熔断」状态</li>'
            + '<li><strong>订单重分配</strong>：熔断生效后，该供应商所有待分配订单<strong>自动路由到备选供应商池</strong>，按优先级顺序分配（第一备选 → 第二备选 → ...）</li>'
            + '<li><strong>切换通知</strong>：熔断触发时实时通知 — 平台管理员（告警）+ 原供应商（异常通知）+ 备选供应商（接管通知）</li>'
            + '<li><strong>无缝体验</strong>：整个切换过程<strong>消费者无感知</strong>，订单状态与履约进度不受影响</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔓 熔断恢复机制</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>半开探测</strong>：熔断冷却期结束后，系统自动进入「半开」状态 → 放行少量探测订单（如每 5 分钟放行 3 笔）→ 测试供应商可用性</li>'
            + '<li><strong>自动恢复</strong>：半开状态下连续 5 笔订单成功 → 系统自动关闭熔断 → 供应商标记恢复「正常」→ 订单分配回归原供应商</li>'
            + '<li><strong>手动恢复</strong>：管理员在熔断日志中确认问题已解决 → 点击「手动恢复」→ 即时解除熔断</li>'
            + '<li><strong>永久熔断</strong>：严重违规供应商 → 管理员操作「永久熔断」→ 供应商状态变更为「已终止」→ 不再纳入分配池</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📝 熔断日志 Tab</strong>（熔断记录全生命周期追踪）</div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>日志类型</strong>：<span class="ann-dot ann-dot-red"></span>自动触发(trigger) / <span class="ann-dot ann-dot-green"></span>自动恢复(auto-recover) / <span class="ann-dot ann-dot-blue"></span>手动恢复(manual-recover) / <span class="ann-dot ann-dot-orange"></span>手动触发(manual-trigger)</li>'
            + '<li><strong>日志字段</strong>：日志类型标签 + 供应商名称 + 关联规则名称 + 触发指标值 + 阈值 + 时间戳</li>'
            + '<li><strong>时间线展示</strong>：以时间线组件按时间倒序排列，不同类型用不同颜色圆点区分（绿色=成功/橙色=警告/红色=错误）</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🎛️ 操作栏功能</strong></div>'
            + '<table class="ann-table"><thead><tr><th>按钮</th><th>逻辑</th></tr></thead><tbody>'
            + '<tr><td><strong>新增规则</strong></td><td>创建新的熔断规则 → 设置规则名称/类型/触发条件/阈值/时间窗口/自动恢复时间</td></tr>'
            + '<tr><td><strong>批量启用/禁用</strong></td><td>勾选规则 → 批量切换启用状态 → 重新渲染规则列表</td></tr>'
            + '<tr><td><strong>全局开关</strong></td><td>toggleGlobalStatus() → 开启：系统自动监控并触发熔断；关闭：仅保留手动操作，不自动触发</td></tr>'
            + '<tr><td><strong>导出</strong></td><td>导出规则配置数据为 CSV/Excel</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'module-category': {
      id: 23,
      title: '分类管理',
      moduleName: '分类管理',
      pages: 1,
      jLoop: 'J1/J2',
      summary: '商品分类树维护——多级分类的增删改查、拖拽排序、启用/禁用与图标配置',
      content: [
        {
          type: 'section',
          title: '分类管理概述',
          html: '<div class="ann-section-desc">分类管理是<strong>商品体系的组织骨架</strong>，支持最多 3 级树形分类结构，每个分类节点可独立设置名称、排序号、启用状态，并与商品关联计数。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J1 供应系统</span><span class="ann-tag ann-tag-flow">J2 商城运营</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">页面布局</span><span class="ann-kv-value">左右分栏 — 左侧分类树 + 右侧编辑面板（新增/编辑双模式切换）</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">分类层级</span><span class="ann-kv-value">根节点「全部商品」→ 一级分类 6 个（话费充值/流量包/视频会员/音乐会员/游戏点卡/电商卡券）→ 二级子分类（如话费充值下分移动话费/联通话费/电信话费）</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">关键约束</span><span class="ann-kv-value"><span class="ann-highlight">删除分类前须校验该分类下无关联商品</span>，否则禁止删除</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>🌲 树节点交互</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>展开/折叠</strong>：点击 .tree-toggle 图标 → 切换子节点显示/隐藏，图标在 ▶/▼ 之间切换</li>'
            + '<li><strong>选中节点</strong>：点击节点标签 → 高亮选中（.active）→ 右侧面板加载该节点的编辑表单（预填数据）</li>'
            + '<li><strong>根节点特殊处理</strong>：点击「全部商品」→ 右侧切换为新增一级分类表单</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>➕ 新增分类</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li>右侧面板为新增模式 → 表单字段：上级分类（只读自动带入）+ 分类名称（必填）+ 排序序号 + 状态（启用/禁用）</li>'
            + '<li>提交：校验名称非空 → 动态插入树中 → Toast「新增成功」</li>'
            + '<li>取消：清空表单，重置为选中节点编辑模式</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>✏️ 编辑分类</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li>选中已有节点 → 右侧加载编辑模式 → 表单预填节点数据（名称/排序/状态）</li>'
            + '<li>修改字段提交 → 更新节点名称和状态显示 → Toast「更新成功」</li>'
            + '<li>删除按钮 → 弹出确认弹窗 → 确认后移除节点及其子节点 → <span class="ann-highlight">删除前需校验关联商品数=0</span></li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔍 树搜索</strong></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">搜索逻辑</span><span class="ann-kv-value">关键词匹配分类名称 → 高亮匹配节点 → 自动展开父级路径 → 折叠非匹配节点</span></div>'
        },
        {
          type: 'section',
          title: '各字段概述',
          html: '<div class="ann-section-desc"><strong>树节点字段</strong>：</div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>分类名称</strong></td><td>节点显示名称，必填</td></tr>'
            + '<tr><td><strong>商品数量</strong></td><td>该分类及其所有子分类下的关联商品总数（自动统计）</td></tr>'
            + '<tr><td><strong>展开/折叠状态</strong></td><td>控制子节点可见性，默认展开</td></tr>'
            + '<tr><td><strong>选中状态</strong></td><td>.active 高亮，触发右侧编辑面板加载</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>编辑表单字段</strong>（#categoryForm 4 项）：</div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>约束</th></tr></thead><tbody>'
            + '<tr><td><strong>上级分类</strong></td><td>只读文本</td><td>自动带入选中父节点名称，不可编辑</td></tr>'
            + '<tr><td><strong>分类名称</strong></td><td>文本输入</td><td>必填，非空校验</td></tr>'
            + '<tr><td><strong>排序序号</strong></td><td>数字输入</td><td>控制同级分类显示顺序，数字越小越靠前</td></tr>'
            + '<tr><td><strong>状态</strong></td><td>下拉枚举</td><td><span class="ann-dot ann-dot-green"></span>启用 / <span class="ann-dot ann-dot-red"></span>禁用（禁用节点显示灰色文字）</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'module-product-sales': {
      id: 24,
      title: '商品销售',
      moduleName: '商品销售',
      pages: 1,
      jLoop: 'J2/J4',
      summary: '商品维度销售排行与数据分析——按销量/销售额/售价区间/供应商多维度查看商品表现',
      content: [
        {
          type: 'section',
          title: '商品销售概述',
          html: '<div class="ann-section-desc">商品销售页从<strong>商品维度</strong>聚合订单数据，以排行形式展示各商品销量/销售额/售价区间/供应商分布，支撑运营决策与商品选品优化。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J2 商城运营</span><span class="ann-tag ann-tag-flow">J4 风控与交易</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">统计卡片</span><span class="ann-kv-value">4 个指标卡：总销售额(¥1,285,600 ↑15.3%) / 总销量(42,380 ↑12.8%) / 平均售价(¥30.33 ↑2.1%) / 活跃商品数(156 ↑8)</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心图表</span><span class="ann-kv-value">销售趋势图 + 分类销售占比（饼图）+ 地域销售分布（热力图）</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>📊 筛选与查询</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>搜索维度</strong>：商品名称/SPU编码 + 供应商名称 + 订单来源（分销商/区域代理/商城用户）+ 日期区间（开始~结束）</li>'
            + '<li><strong>查询</strong>：filterSalesTable() → 按多维度组合过滤 salesData 数组 → 重新渲染排行表格</li>'
            + '<li><strong>重置</strong>：resetSalesFilter() → 清空所有筛选条件 → 恢复全部排名数据</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📋 排行榜计算规则</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li>排名按<strong>销售额降序</strong>排列，同销售额按销量降序次排</li>'
            + '<li>筛选后数据实时重排，排名序号动态更新</li>'
            + '<li>售价区间为该 SPU 下所有 SKU 销售价的最低值~最高值</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔍 查看详情</strong></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">详情弹窗</span><span class="ann-kv-value">操作列「查看」→ 打开 #salesDetailModal (modal-lg) → 展示该商品完整销售明细：分 SKU 销量/分日销量趋势/分渠道占比</span></div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📤 导出</strong></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">导出报表</span><span class="ann-kv-value">exportSalesData() → 按当前筛选结果导出 CSV/Excel（含排名/商品/SPU/销量/销售额/售价区间/供应商/最后销售时间）</span></div>'
        },
        {
          type: 'section',
          title: '各字段概述',
          html: '<div class="ann-section-desc"><strong>筛选区字段</strong>（filter-bar 5 个筛选项）：</div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>商品名称/SPU</strong></td><td>文本搜索</td><td>模糊匹配商品名称或 SPU 编码，支持回车触发查询</td></tr>'
            + '<tr><td><strong>供应商名称</strong></td><td>文本搜索</td><td>按供应商过滤商品销售数据</td></tr>'
            + '<tr><td><strong>订单来源</strong></td><td>下拉枚举</td><td>全部 / 经营方(分销商) / 经营方(区域代理) / 商城用户</td></tr>'
            + '<tr><td><strong>日期区间</strong></td><td>日期选择</td><td>开始日期 ~ 结束日期</td></tr>'
            + '<tr><td><strong>查询/重置</strong></td><td>按钮</td><td>执行筛选 / 清空所有条件恢复全部排名</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>数据表格列</strong>（salesTable 9 列）：</div>'
            + '<table class="ann-table"><thead><tr><th>列名</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>排名</strong></td><td>按销售额降序自动计算，筛选后动态更新</td></tr>'
            + '<tr><td><strong>商品名</strong></td><td>商品名称</td></tr>'
            + '<tr><td><strong>SPU ID</strong></td><td>商品 SPU 编码</td></tr>'
            + '<tr><td><strong>销量</strong></td><td>总销售件数（所有 SKU 汇总）</td></tr>'
            + '<tr><td><strong>销售额</strong></td><td>总销售金额（= Σ SKU 销量 × 实际成交价）</td></tr>'
            + '<tr><td><strong>售价区间</strong></td><td>SPU 下 SKU 最低价 ~ 最高价</td></tr>'
            + '<tr><td><strong>供应商</strong></td><td>主要供货供应商名称</td></tr>'
            + '<tr><td><strong>最后销售时间</strong></td><td>该商品最近一笔订单的成交时间</td></tr>'
            + '<tr><td><strong>操作</strong></td><td>查看（打开 #salesDetailModal）</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'module-supplier-link': {
      id: 25,
      title: '关联供应商',
      moduleName: '关联供应商',
      pages: 1,
      jLoop: 'J1',
      summary: '批量管理商品与供应商绑定关系——主选/备选角色分配、合作等级设定、关联状态追踪',
      content: [
        {
          type: 'section',
          title: '关联供应商概述',
          html: '<div class="ann-section-desc">关联供应商管理<strong>商品 SPU 与供应商的多对多绑定关系</strong>。每个商品可关联主选+备选共 2 个供应商，设定合作等级与供货价格类型，支撑供货链路配置。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J1 供应系统</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心概念</span><span class="ann-kv-value"><strong>主选供应商</strong>（默认履约方）+ <strong>备选供应商</strong>（主选不可用时自动切换）</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">数据模型</span><span class="ann-kv-value">商品 SPU ↔ 供应商 N:M — 同一商品可由多供应商供货，同一供应商可供应多商品</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>🔍 筛选与查询</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>5 维筛选</strong>：商品类型(商品/API商品) + 商品名称/SPU + 商品分类 + 关联状态(已关联/未关联) + 供应商名称</li>'
            + '<li><strong>查询</strong>：searchLinkage() → 多维过滤 → 重新渲染表格</li>'
            + '<li><strong>重置</strong>：resetLinkageFilter() → 清空所有筛选恢复全部数据</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔗 关联操作</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>单条关联</strong>：行内「关联」→ #linkageModal (modal-lg) → 左侧商品选择 + 右侧供应商选择 + 合作等级下拉 → 确认后创建关联</li>'
            + '<li><strong>批量关联</strong>：勾选商品 → 「批量关联」→ #batchLinkModal (modal-xl) → 多选商品 + 多选供应商 + 统一合作等级 → 确认后批量创建</li>'
            + '<li><strong>关联详情</strong>：行内「详情」→ #viewLinkageModal (modal-lg) → 商品信息 + 供应商信息 + 合作等级 + 关联时间</li>'
            + '<li><strong>取消关联</strong>：行内「取消关联」→ 确认弹窗 → 确认后移除关联 → Toast</li>'
            + '<li><strong>批量取消</strong>：勾选 → 「批量取消」→ #batchUnlinkModal (modal-md) → 已选列表确认 → 批量移除</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📤 导出</strong></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">导出CSV</span><span class="ann-kv-value">根据当前筛选结果生成商品-供应商关联 CSV 文件并下载</span></div>'
        },
        {
          type: 'section',
          title: '各字段概述',
          html: '<div class="ann-section-desc"><strong>筛选区字段</strong>（5 个筛选项）：</div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>商品类型</strong></td><td>下拉枚举</td><td>全部 / 商品 / API商品</td></tr>'
            + '<tr><td><strong>商品名称/SPU</strong></td><td>文本搜索</td><td>模糊匹配商品名称或 SPU 编码</td></tr>'
            + '<tr><td><strong>商品分类</strong></td><td>下拉枚举</td><td>话费通讯/视频会员/游戏充值/音乐会员/电商卡券</td></tr>'
            + '<tr><td><strong>关联状态</strong></td><td>下拉枚举</td><td>全部 / 已关联 / 未关联</td></tr>'
            + '<tr><td><strong>供应商名称</strong></td><td>文本搜索</td><td>按供应商名称筛选</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>数据表格列</strong>（8 列）：</div>'
            + '<table class="ann-table"><thead><tr><th>列名</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>复选框</strong></td><td>批量选择，用于批量关联/取消关联</td></tr>'
            + '<tr><td><strong>序号</strong></td><td>列表行序号</td></tr>'
            + '<tr><td><strong>商品名称</strong></td><td>SPU 商品名称</td></tr>'
            + '<tr><td><strong>SPU ID</strong></td><td>商品唯一编码</td></tr>'
            + '<tr><td><strong>供应商名称</strong></td><td>关联的供应商名称；未关联时为空/占位</td></tr>'
            + '<tr><td><strong>合作等级</strong></td><td>S / A / B / C / D（五级供应商评级）</td></tr>'
            + '<tr><td><strong>关联状态</strong></td><td><span class="ann-dot ann-dot-green"></span>生效 / <span class="ann-dot ann-dot-orange"></span>待配置</td></tr>'
            + '<tr><td><strong>操作</strong></td><td>关联 / 详情 / 取消关联</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'module-auth-overview': {
      id: 26,
      title: '商品授权总览',
      moduleName: '商品授权总览',
      pages: 1,
      jLoop: 'J2/J3',
      summary: '管理商品对分销商/渠道的授权状态——新增授权、批量授权、到期管理、启用/禁用开关',
      content: [
        {
          type: 'section',
          title: '商品授权总览概述',
          html: '<div class="ann-section-desc">商品授权总览管理<strong>商品 SPU 对下游分销商/渠道的售卖授权</strong>。每个商品可授权给多个分销商，设定授权价格、有效期，并通过开关独立控制每个授权关系的启用/禁用。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J2 商城运营</span><span class="ann-tag ann-tag-flow">J3 分销系统</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">统计卡片</span><span class="ann-kv-value">4 个指标：商品总数(12) / 已授权(10) / 未授权(2) / 合作分销商(8)</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心概念</span><span class="ann-kv-value"><strong>授权价格</strong>：分销商拿货价（批发价）；<strong>有效期</strong>：授权时间段，过期自动失效；<strong>开关</strong>：运营手动控制授权启用/禁用</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>🔍 筛选与查询</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>4 维筛选</strong>：商品搜索 + 供应商 + 授权状态（全部/已授权/未授权）+ 分类</li>'
            + '<li><strong>查询</strong>：searchAuth() → 按多维度过滤 → 重新渲染表格 + 更新统计卡片数值</li>'
            + '<li><strong>重置</strong>：resetAuthFilter() → 清空筛选恢复全部</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>➕ 新增授权</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li>「新增授权」→ #addAuthModal (modal-lg) → 商品搜索选择 + 供应商/渠道下拉 + 授权价格输入 + 有效期日期选择</li>'
            + '<li>提交校验：必填字段非空 → 插入记录 → 刷新列表 → Toast「授权新增成功」</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔄 批量操作</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>批量授权</strong>：勾选商品 → 「批量授权」→ #batchAuthSupplierModal (modal-lg) → 统一设置价格/有效期 → 确认</li>'
            + '<li><strong>批量取消授权</strong>：勾选已授权商品 → 「批量取消授权」→ 确认</li>'
            + '<li><strong>批量导出</strong>：按勾选或全部导出 CSV</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔘 状态开关</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li>每行独立的 .toggle-switch（.on 绿 / .off 灰），点击即时切换</li>'
            + '<li><span class="ann-dot ann-dot-green"></span>生效中(active) / <span class="ann-dot ann-dot-orange"></span>即将到期(warning) / <span class="ann-dot ann-dot-red"></span>已过期(error) — 过期开关为灰色禁用态不可点击</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '各字段概述',
          html: '<div class="ann-section-desc"><strong>筛选区字段</strong>（4 个筛选项）：</div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>商品名称</strong></td><td>文本搜索</td><td>模糊匹配商品名称</td></tr>'
            + '<tr><td><strong>供应商</strong></td><td>下拉枚举</td><td>按供货供应商筛选</td></tr>'
            + '<tr><td><strong>授权状态</strong></td><td>下拉枚举</td><td>全部 / 已授权 / 未授权</td></tr>'
            + '<tr><td><strong>分类</strong></td><td>下拉枚举</td><td>商品分类筛选</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>数据表格列</strong>（10 列）：</div>'
            + '<table class="ann-table"><thead><tr><th>列名</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>复选框</strong></td><td>批量选择，用于批量授权/取消授权/导出</td></tr>'
            + '<tr><td><strong>商品名称</strong></td><td>SPU 商品名称</td></tr>'
            + '<tr><td><strong>SKU</strong></td><td>商品 SKU 编码</td></tr>'
            + '<tr><td><strong>分类</strong></td><td>商品所属分类</td></tr>'
            + '<tr><td><strong>市场价</strong></td><td>商品市场底价（¥）</td></tr>'
            + '<tr><td><strong>售价（批发价）</strong></td><td>分销商拿货价格（¥）</td></tr>'
            + '<tr><td><strong>授权状态</strong></td><td><span class="ann-dot ann-dot-green"></span>生效中 / <span class="ann-dot ann-dot-orange"></span>即将到期 / <span class="ann-dot ann-dot-red"></span>已过期</td></tr>'
            + '<tr><td><strong>授权分销商数</strong></td><td>当前商品已授权的分销商总数</td></tr>'
            + '<tr><td><strong>启用/禁用</strong></td><td>.toggle-switch 开关控件（过期状态下为灰色禁用）</td></tr>'
            + '<tr><td><strong>操作</strong></td><td>详情（#authDetailModal：完整授权信息 + SKU定价表）</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'module-attribute-dict': {
      id: 27,
      title: '属性字典',
      moduleName: '属性字典',
      pages: 1,
      jLoop: 'J1',
      summary: '系统级业务字典管理——维护编码与属性值的映射关系，支撑商品/订单/会员/供应商/风险等模块的枚举值统一',
      content: [
        {
          type: 'section',
          title: '属性字典概述',
          html: '<div class="ann-section-desc">属性字典是<strong>系统级的业务编码映射管理中心</strong>，统一维护各业务模块的枚举值与编码对应关系。左侧字典列表 + 右侧字典项表格的左右分栏布局。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J1 供应系统</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">字典列表</span><span class="ann-kv-value">8 个系统字典：会员等级(member_level) / 订单状态(order_status) / 会员来源(member_source) / 供应商类型(supplier_type) / 商品分类(product_category) / 风险等级(risk_level) / 支付方式(payment_method) / 通知渠道(notice_channel)</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">布局结构</span><span class="ann-kv-value">左侧：字典列表（名称+编码+状态）+ 搜索；右侧：选中字典的字典项表格 + 统计条 + 新增/编辑/导出操作</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>📋 字典选择</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li>点击左侧字典行 → 高亮选中(.active) → 右侧加载该字典的所有字典项 → 更新统计条（当前字典名/字典项数/启用数/禁用数）</li>'
            + '<li>默认选中「会员等级」字典</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>➕ 新增字典</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li>「新增字典」→ #addDictModal (modal-md) → 表单：字典名称*(必填) + 字典编码*(必填，如 member_level) + 描述 + 状态开关</li>'
            + '<li>提交后插入左侧字典列表，默认选中新字典</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>➕ 新增字典项</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li>「新增项」→ #addDictItemModal → 表单：项名称* + 项值* + 排序号 + 描述 + 状态</li>'
            + '<li>提交后插入右侧字典项表格，更新统计条</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>✏️ 编辑与删除</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>字典设置</strong>：点击「字典设置」→ 编辑字典元数据（名称/编码/描述/状态）</li>'
            + '<li><strong>编辑字典项</strong>：行内「编辑」→ 预填表单 → 修改提交</li>'
            + '<li><strong>删除字典项</strong>：行内「删除」→ 确认弹窗 → 移除</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📤 导出</strong></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">导出选中/全部</span><span class="ann-kv-value">按勾选或当前字典全部导出 CSV</span></div>'
        },
        {
          type: 'section',
          title: '各字段概述',
          html: '<div class="ann-section-desc"><strong>字典元数据字段</strong>（左侧列表）：</div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>字典名称</strong></td><td>业务可读名称（如「会员等级」），必填</td></tr>'
            + '<tr><td><strong>字典编码</strong></td><td>系统唯一标识（如 member_level），必填，monospace 字体展示</td></tr>'
            + '<tr><td><strong>状态</strong></td><td><span class="ann-dot ann-dot-green"></span>启用 / <span class="ann-dot ann-dot-red"></span>已停用</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>字典项字段</strong>（右侧表格 7 列）：</div>'
            + '<table class="ann-table"><thead><tr><th>列名</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>复选框</strong></td><td>批量选择，用于批量导出</td></tr>'
            + '<tr><td><strong>排序</strong></td><td>显示顺序号，数字越小越靠前</td></tr>'
            + '<tr><td><strong>项名称</strong></td><td>字典项显示名称（如「金牌会员」），必填</td></tr>'
            + '<tr><td><strong>项值</strong></td><td>字典项编码值（如 gold），系统唯一</td></tr>'
            + '<tr><td><strong>描述</strong></td><td>字典项补充说明文本</td></tr>'
            + '<tr><td><strong>状态</strong></td><td><span class="ann-dot ann-dot-green"></span>启用 / <span class="ann-dot ann-dot-red"></span>禁用</td></tr>'
            + '<tr><td><strong>操作</strong></td><td>编辑 / 删除</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'module-product-list': {
      id: 22,
      title: '商品列表',
      moduleName: '商品列表',
      pages: 3,
      jLoop: 'J1/J2',
      summary: '商品全生命周期管理——SPU/SKU 创建编辑、详情查看、上下架状态控制',
      content: [
        {
          type: 'section',
          title: '商品列表概述',
          html: '<div class="ann-section-desc">商品列表是<strong>平台产品中心的核心操作入口</strong>，覆盖商品从创建到上架的全链路管理。3 个页面形成「列表总览 → 详情查看 → 创建编辑」的闭环操作流。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J1 供应系统</span><span class="ann-tag ann-tag-flow">J2 商城运营</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">页面关系</span><span class="ann-kv-value"><strong>product-list.html</strong>（列表总览/筛选/批量操作） → <strong>product-detail.html</strong>（多 Tab 详情/供应商关联/操作日志） → <strong>product-form.html</strong>（两步向导创建编辑）</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">统计卡片</span><span class="ann-kv-value">5 个指标卡：全部商品 / 已上架 / 待审核 / 待上架 / 已下架</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>📋 商品列表页</strong>（product-list.html）</div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>Tab 结构</strong>：产品列表 Tab / 分类管理 Tab / API产品 Tab — 三个视图在同一页面内切换</li>'
            + '<li><strong>筛选维度</strong>：关键词搜索（名称/SPU编码）+ 分类下拉 + 状态下拉（全部/已上架/待审核/待上架/已下架）→ 实时过滤表格数据</li>'
            + '<li><strong>批量操作</strong>：勾选商品 → 批量上架(batchPublishProducts) / 批量下架(batchUnpublishProducts) / 批量导出</li>'
            + '<li><strong>行内操作</strong>：上架/下架切换（确认弹窗） + 查看(→product-detail.html) + 编辑（两步向导弹窗）</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔍 商品详情页</strong>（product-detail.html）</div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>5 个 Tab</strong>：基本信息 / SKU管理 / 供应商关联 / 销售数据 / 操作日志</li>'
            + '<li><strong>基本信息卡片</strong>：SPU编码、商品名称、分类、品牌、描述、标签、成本价、批发价、销售价、库存总量、状态、创建时间</li>'
            + '<li><strong>供应商关联表</strong>：主选/备选供应商、联系人、供货价格类型、关联SKU、合作状态</li>'
            + '<li><strong>操作日志</strong>：时间线形式展示操作历史（创建/编辑/上架/同步），含操作人/操作类型/操作内容</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>✏️ 商品创建/编辑</strong>（product-form.html 两步向导）</div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>Step 1（基础信息）</strong>：商品名称（必填，最长80字）+ 所属分类（必填，下拉）+ 品牌 + 关联模板(数字礼品卡/订阅服务/游戏充值) + 描述(最长200字) + 标签(逗号分隔) + 目标市场(6个多选：🇨🇳中国/🇺🇸美国/🇯🇵日本/🇪🇺欧洲/🇰🇷韩国/🌏东南亚)</li>'
            + '<li><strong>Step 2（按地区配置）</strong>：为每个选中市场生成独立 Tab 页签 → 配置 SKU编码、规格描述、成本价、基准价、批发价、销售价、库存、预警阈值、限购数量、状态</li>'
            + '<li><strong>校验规则</strong>：Step1 强制校验商品名称+分类+至少一个目标市场；Step2 所有必填字段校验通过方可保存并提交审核</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔁 商品状态机</strong></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">状态链路</span><span class="ann-kv-value"><span class="ann-dot ann-dot-orange"></span>待审核 → <span class="ann-dot ann-dot-green"></span>已上架 / <span class="ann-dot ann-dot-orange"></span>待上架 → <span class="ann-dot ann-dot-green"></span>已上架 / <span class="ann-dot ann-dot-red"></span>已下架</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">数据模型</span><span class="ann-kv-value"><span class="ann-highlight">1 SPU : N SKU</span> — SPU 承载公共属性（名称/图片/描述/品牌/分类），SKU 承载规格属性（价格/库存/规格值/预警/限购）</span></div>'
        },
        {
          type: 'section',
          title: '各字段概述',
          html: '<div class="ann-section-desc"><strong>列表层字段</strong>（product-list.html 表格 10 列）：</div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>选择框</strong></td><td>Boolean</td><td>批量选择，支持全选/反选，用于批量上下架/导出</td></tr>'
            + '<tr><td><strong>图片</strong></td><td>缩略图</td><td>商品主图缩略</td></tr>'
            + '<tr><td><strong>商品名称+子名称</strong></td><td>文本</td><td>主名称加粗 + 子名称灰色小字</td></tr>'
            + '<tr><td><strong>分类</strong></td><td>标签</td><td>商品所属分类标签</td></tr>'
            + '<tr><td><strong>成本价</strong></td><td>金额</td><td>平台采购成本（内部字段）</td></tr>'
            + '<tr><td><strong>批发价</strong></td><td>金额</td><td>面向分销商/商户的批量采购价格</td></tr>'
            + '<tr><td><strong>销售价</strong></td><td>金额</td><td>面向终端消费者的零售价格</td></tr>'
            + '<tr><td><strong>库存</strong></td><td>整数</td><td>各 SKU 库存汇总数</td></tr>'
            + '<tr><td><strong>状态</strong></td><td>枚举(4种)</td><td><span class="ann-dot ann-dot-green"></span>已上架 / <span class="ann-dot ann-dot-orange"></span>待审核 / <span class="ann-dot ann-dot-orange"></span>待上架 / <span class="ann-dot ann-dot-red"></span>已下架</td></tr>'
            + '<tr><td><strong>操作</strong></td><td>按钮组</td><td>上架/下架切换 + 查看(→product-detail.html) + 编辑(两步向导弹窗)</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>详情层字段</strong>（product-detail.html 基本信息卡片）：</div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>SPU编码</td><td>系统生成的唯一 SPU 标识</td></tr>'
            + '<tr><td>商品名称</td><td>同列表层</td></tr>'
            + '<tr><td>分类</td><td>同列表层</td></tr>'
            + '<tr><td>品牌</td><td>商品品牌名称</td></tr>'
            + '<tr><td>描述</td><td>商品详细描述文本（最长200字）</td></tr>'
            + '<tr><td>标签</td><td>逗号分隔的商品标签</td></tr>'
            + '<tr><td>成本价</td><td>同列表层</td></tr>'
            + '<tr><td>批发价</td><td>同列表层</td></tr>'
            + '<tr><td>销售价</td><td>同列表层</td></tr>'
            + '<tr><td>库存总量</td><td>SKU 库存汇总</td></tr>'
            + '<tr><td>状态</td><td>同列表层</td></tr>'
            + '<tr><td>创建时间</td><td>商品首次创建时间</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>创建/编辑表单字段</strong>（product-form.html 两步向导）：</div>'
            + '<table class="ann-table"><thead><tr><th>步骤</th><th>字段</th><th>约束</th></tr></thead><tbody>'
            + '<tr><td>Step1</td><td>商品名称</td><td>必填，最长80字</td></tr>'
            + '<tr><td>Step1</td><td>所属分类</td><td>必填，下拉选择</td></tr>'
            + '<tr><td>Step1</td><td>品牌</td><td>选填</td></tr>'
            + '<tr><td>Step1</td><td>关联模板</td><td>数字礼品卡/订阅服务/游戏充值（可选）</td></tr>'
            + '<tr><td>Step1</td><td>商品描述</td><td>最长200字</td></tr>'
            + '<tr><td>Step1</td><td>商品标签</td><td>逗号分隔</td></tr>'
            + '<tr><td>Step1</td><td>目标市场</td><td>必选至少一个（多选6个地区）</td></tr>'
            + '<tr><td>Step2</td><td>SKU编码</td><td>系统生成或手动输入</td></tr>'
            + '<tr><td>Step2</td><td>规格描述</td><td>如「月卡」「季卡」「年卡」</td></tr>'
            + '<tr><td>Step2</td><td>成本价/基准价/批发价/销售价</td><td>金额，必填</td></tr>'
            + '<tr><td>Step2</td><td>库存</td><td>整数，必填</td></tr>'
            + '<tr><td>Step2</td><td>预警阈值</td><td>低于此值触发库存预警</td></tr>'
            + '<tr><td>Step2</td><td>限购数量</td><td>单用户最大购买数，留空=不限</td></tr>'
            + '<tr><td>Step2</td><td>状态</td><td>启用/禁用</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'module-api-product': {
      id: 4,
      title: 'API 产品',
      moduleName: 'API 产品',
      pages: 3,
      jLoop: 'J1',
      summary: 'API 化产品管理，通过标准接口从外部供应商同步商品数据并维护产品详情',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">API 产品是<strong>面向有 API 接入能力的企业级商品管理模块</strong>。与普通商品不同，API 产品价格稳定、通过 API 直连供应商系统实时同步库存数据，无需运营每日人工维护。企业在 product-api.html 中完成「数据源配置 → 字段映射 → 接入调试 → 上架」的全流程，API 产品通过标准接口由商户接入消费。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J1 供应系统</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">页面数量</span><span class="ann-kv-value">3 个功能页面：product-api.html（API 产品列表） / api-product-detail.html（API 产品详情） / api-product-edit.html（API 产品编辑）</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心职责</span><span class="ann-kv-value">API 产品列表总览 → 详情查看 → 编辑 API 接入配置（Endpoint / 认证 / 限流 / 定价）→ 批量上架/下架/导入/连接管理</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">与普通商品区别</span><span class="ann-kv-value"><span class="ann-highlight">API 商品：</span>有 API 接入能力的企业专用，价格稳定，直连对方系统实时同步库存；<span class="ann-highlight">普通商品：</span>线下业务，价格库存波动大，需运营每日维护。两类产品独立维护，不合并</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>📡 API 产品数据流转</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>供应商数据推送</strong>：供应商通过标准 API 接口推送商品数据（商品名称、SKU、价格、库存、描述等）→ 平台接收后映射为标准 SPU/SKU 模型 → 纳入产品中心统一管理</li>'
            + '<li><strong>字段映射规则</strong>：供应商 API 返回的字段 → 平台标准字段（如 vendorPrice → costPrice、vendorStock → inventory），如供应商字段名称不符平台标准，需在编辑页配置字段映射关系</li>'
            + '<li><strong>数据同步策略</strong>：库存/价格 → <span class="ann-highlight">实时同步</span>（每次查询或下单前拉取最新数据）；商品基础信息 → <span class="ann-highlight">定时同步</span>（每日凌晨全量刷新）；商品上下架状态 → <span class="ann-highlight">手动/定时</span>（由平台管理员控制）</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔗 API 接入配置</strong>(api-product-edit.html)</div>'
            + '<table class="ann-table"><thead><tr><th>配置项</th><th>说明</th><th>示例</th></tr></thead><tbody>'
            + '<tr><td><strong>Endpoint</strong></td><td>供应商 API 接口地址</td><td>https://api.supplier.com/v1/products</td></tr>'
            + '<tr><td><strong>Method</strong></td><td>请求方式</td><td>GET / POST</td></tr>'
            + '<tr><td><strong>认证方式</strong></td><td>接口鉴权类型</td><td>API Key / OAuth 2.0 / Basic Auth / HMAC 签名</td></tr>'
            + '<tr><td><strong>请求格式</strong></td><td>请求体内容类型</td><td>JSON / XML / Form-Data</td></tr>'
            + '<tr><td><strong>响应格式</strong></td><td>返回数据格式</td><td>JSON，需配置字段映射规则</td></tr>'
            + '<tr><td><strong>限流策略</strong></td><td>调用频率限制</td><td>QPS 限制（如 100 次/秒）/ 每日上限（如 10 万次/天）</td></tr>'
            + '<tr><td><strong>定价模式</strong></td><td>商品价格策略</td><td>固定价格 / 按销量阶梯价 / 按商户等级差异化定价</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔄 API 产品生命周期</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>新增接入</strong>：选择供应商 → 填写 API 配置（Endpoint/认证/限流）→ 配置字段映射 → 测试连接 → 确认接入 → 商品信息自动同步</li>'
            + '<li><strong>批量导入</strong>：支持 CSV/Excel 模板批量导入 API 产品基础信息 → 系统自动匹配供应商 → 标记待配置状态</li>'
            + '<li><strong>上架/下架</strong>：Toggle 控制 → 上架后可被商户通过 API 查询和下单；下架后商户端不可见，已有订单不受影响</li>'
            + '<li><strong>连接管理</strong>：实时检测 API 连接状态（正常/异常/超时）→ 连续异常自动标记「连接断开」→ 通知管理员排查</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>⚠️ API 产品与普通商品的关键差异</strong></div>'
            + '<table class="ann-table"><thead><tr><th>维度</th><th>API 产品</th><th>普通商品</th></tr></thead><tbody>'
            + '<tr><td><strong>数据来源</strong></td><td>供应商 API 实时推送</td><td>运营手动录入/编辑</td></tr>'
            + '<tr><td><strong>价格波动</strong></td><td>稳定，供应商定价</td><td>波动大，需每日维护</td></tr>'
            + '<tr><td><strong>库存同步</strong></td><td>API 实时拉取</td><td>供应商手动更新</td></tr>'
            + '<tr><td><strong>适用对象</strong></td><td>有 API 接入能力的 B 端商户</td><td>平台自营 + 分销商采购</td></tr>'
            + '<tr><td><strong>管理方式</strong></td><td>独立模块维护</td><td>产品中心统一管理</td></tr>'
            + '</tbody></table>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>🔍 筛选条件</strong>（product-api.html — API 产品列表）</div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>产品名称/ID</strong></td><td>文本搜索</td><td>模糊匹配产品名称或 API 产品编号</td></tr>'
            + '<tr><td><strong>供应商</strong></td><td>下拉枚举</td><td>按供应商筛选 API 产品</td></tr>'
            + '<tr><td><strong>产品分类</strong></td><td>下拉枚举</td><td>全部分类 / 视频会员 / 游戏点卡 / 音乐会员 / 电商卡券 / 话费充值 / 其他</td></tr>'
            + '<tr><td><strong>连接状态</strong></td><td>下拉枚举</td><td>正常 / 异常 / 连接断开 / 待配置</td></tr>'
            + '<tr><td><strong>上架状态</strong></td><td>下拉枚举</td><td>已上架 / 已下架</td></tr>'
            + '<tr><td><strong>操作按钮</strong></td><td>按钮组</td><td>批量导入 / 批量上架 / 批量下架 / 连接管理 / 查询 / 重置</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📋 表格列</strong>（API 产品列表）</div>'
            + '<table class="ann-table"><thead><tr><th>列名</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>选择框</strong></td><td>复选框，支持全选 + 行级勾选，用于批量上架/下架操作</td></tr>'
            + '<tr><td><strong>产品编号</strong></td><td>唯一标识，如 API-20260501，code 标签展示</td></tr>'
            + '<tr><td><strong>产品名称</strong></td><td>商品显示名，如「爱奇艺黄金会员月卡」</td></tr>'
            + '<tr><td><strong>分类</strong></td><td>蓝色标签样式，如「视频会员」「游戏点卡」</td></tr>'
            + '<tr><td><strong>供应商</strong></td><td>数据来源供应商名称</td></tr>'
            + '<tr><td><strong>定价模式</strong></td><td>固定价格 / 阶梯价 / 差异化定价</td></tr>'
            + '<tr><td><strong>连接状态</strong></td><td><span class="ann-dot ann-dot-green"></span>正常 / <span class="ann-dot ann-dot-orange"></span>异常 / <span class="ann-dot ann-dot-red"></span>连接断开</td></tr>'
            + '<tr><td><strong>上架状态</strong></td><td><span class="ann-dot ann-dot-green"></span>已上架 / <span class="ann-dot" style="background:#6B7280"></span>已下架</td></tr>'
            + '<tr><td><strong>更新时间</strong></td><td>最后一次数据同步或编辑的时间戳</td></tr>'
            + '<tr><td><strong>操作</strong></td><td>查看详情 / 编辑 / 上架/下架切换 / 测试连接</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📝 API 产品编辑页字段</strong>（api-product-edit.html）</div>'
            + '<table class="ann-table"><thead><tr><th>字段分组</th><th>字段</th><th>必填</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td rowspan="5"><strong>基础信息</strong></td><td>产品名称</td><td>✅</td><td>API 产品显示名称</td></tr>'
            + '<tr><td>产品分类</td><td>✅</td><td>下拉枚举选择</td></tr>'
            + '<tr><td>所属供应商</td><td>✅</td><td>下拉选择已入驻供应商</td></tr>'
            + '<tr><td>产品描述</td><td>选填</td><td>富文本描述</td></tr>'
            + '<tr><td>上架状态</td><td>✅</td><td>Toggle 开关</td></tr>'
            + '<tr><td rowspan="5"><strong>API 配置</strong></td><td>Endpoint</td><td>✅</td><td>供应商 API 接口地址</td></tr>'
            + '<tr><td>Method</td><td>✅</td><td>GET / POST</td></tr>'
            + '<tr><td>认证方式</td><td>✅</td><td>API Key / OAuth 2.0 / Basic Auth / HMAC</td></tr>'
            + '<tr><td>请求/响应格式</td><td>✅</td><td>JSON / XML</td></tr>'
            + '<tr><td>限流策略</td><td>选填</td><td>QPS 限制 + 每日调用上限</td></tr>'
            + '<tr><td rowspan="2"><strong>定价配置</strong></td><td>定价模式</td><td>✅</td><td>固定/阶梯/差异化</td></tr>'
            + '<tr><td>价格列表</td><td>✅</td><td>各 SKU 价格配置</td></tr>'
            + '<tr><td rowspan="2"><strong>字段映射</strong></td><td>映射规则</td><td>选填</td><td>供应商字段 → 平台标准字段的映射关系</td></tr>'
            + '<tr><td>测试连接</td><td>—</td><td>点击测试按钮验证 API 连通性</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'module-order': {
      id: 5,
      title: '订单管理',
      moduleName: '订单管理',
      pages: 3,
      jLoop: 'J4/J5',
      summary: '全平台订单统一管理中心——关联供应商/分销商，覆盖订单查询、分配调度、履约追踪与实时监控大盘',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">订单管理是<strong>全平台订单统一管理中心</strong>，覆盖从订单查询、供应商分配调度、履约进度追踪到实时监控大盘的全链路能力。关联<strong>供应商、分销商</strong>等多方角色，支撑 J4 风控与交易、J5 履约系统双环路协同。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J4 风控与交易</span><span class="ann-tag ann-tag-flow">J5 履约系统</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">页面数量</span><span class="ann-kv-value">3 个功能页面</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">定位</span><span class="ann-kv-value"><span class="ann-highlight">全平台订单管理 · 关联供应商/分销商 · 分配与分销状态追踪</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心职责</span><span class="ann-kv-value">订单查询 → 供应商分配 → 履约进度追踪 → 实时监控大盘 → 异常告警</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">关联页面</span><span class="ann-kv-value">order-management.html（订单列表+分配）/ order-detail.html（详情弹窗）/ order-monitor.html（监控大盘）</span></div>'
        },
        {
          type: 'section',
          title: '三个子页面职责',
          html: '<table class="ann-table"><thead><tr><th>页面</th><th>功能定位</th><th>核心能力</th></tr></thead><tbody>'
            + '<tr><td>order-management.html</td><td>订单列表与分配中心</td><td>多条件筛选 → 分配供应商 → 取消分配 → 查看详情 → 导出</td></tr>'
            + '<tr><td>order-detail.html</td><td>订单详情弹窗</td><td>7 大分区展示订单全貌：订单/商品/买家/分配/支付/履约/操作记录</td></tr>'
            + '<tr><td>order-monitor.html</td><td>实时监控大盘</td><td>实时订单流水 + 异常订单列表 + 履约时效监控图表</td></tr>'
            + '</tbody></table>'
        },
        {
          type: 'section',
          title: '订单来源类型',
          html: '<table class="ann-table"><thead><tr><th>来源</th><th>标识</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>经营方（分销商）</td><td>分销商名称</td><td>分销商从采购中心选品后下单采购</td></tr>'
            + '<tr><td>经营方（分销商-分销工具）</td><td>分销商名称</td><td>分销商通过秒杀/抽奖/优惠券等营销工具产生的终端用户订单</td></tr>'
            + '<tr><td>商城用户</td><td>UID_xxxxx</td><td>C端消费者在自营商城直接购买</td></tr>'
            + '</tbody></table>'
        },
        {
          type: 'section',
          title: '订单状态机',
          html: '<div class="ann-kv-row"><span class="ann-kv-label">完整流转</span><span class="ann-kv-value"><span class="ann-dot" style="background:#6B7280"></span>未分配(unassigned) → <span class="ann-dot" style="background:#2563EB"></span>已分配(assigned) → <span class="ann-dot" style="background:#8B5CF6"></span>已发货(shipped) → <span class="ann-dot" style="background:#F59E0B"></span>待完成(pending_complete) → <span class="ann-dot" style="background:#059669"></span>已完成(completed)</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">异常分支</span><span class="ann-kv-value">任意节点 → <span class="ann-dot" style="background:#6B7280"></span>已取消(cancelled) / <span class="ann-dot" style="background:#DC2626"></span>异常(error) → 人工处理后 → <span class="ann-dot" style="background:#059669"></span>已完成</span></div>'
        },
        {
          type: 'section',
          title: '订单状态定义',
          html: '<table class="ann-table"><thead><tr><th>状态</th><th>CSS类</th><th>颜色</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>未分配</td><td>unassigned</td><td><span class="ann-dot" style="background:#6B7280"></span>Gray</td><td>订单已创建，等待分配供应商</td></tr>'
            + '<tr><td>已分配</td><td>assigned</td><td><span class="ann-dot" style="background:#2563EB"></span>Blue</td><td>已匹配供应商，等待履约</td></tr>'
            + '<tr><td>已发货</td><td>shipped</td><td><span class="ann-dot" style="background:#8B5CF6"></span>Purple</td><td>供应商已发货/交付</td></tr>'
            + '<tr><td>待完成</td><td>pending_complete</td><td><span class="ann-dot" style="background:#F59E0B"></span>Orange</td><td>已发货等待确认完成</td></tr>'
            + '<tr><td>已完成</td><td>completed</td><td><span class="ann-dot" style="background:#059669"></span>Green</td><td>订单已完成</td></tr>'
            + '<tr><td>已取消</td><td>cancelled</td><td><span class="ann-dot" style="background:#6B7280"></span>Gray</td><td>订单已取消</td></tr>'
            + '<tr><td>异常</td><td>error</td><td><span class="ann-dot" style="background:#DC2626"></span>Red</td><td>履约异常，需人工处理</td></tr>'
            + '</tbody></table>'
        },
        {
          type: 'section',
          title: '订单监控页—统计卡片 (order-monitor.html)',
          html: '<table class="ann-table"><thead><tr><th>指标</th><th>值</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>今日订单</td><td>2,856</td><td>较昨日 +12.3%，点击可跳转订单列表</td></tr>'
            + '<tr><td>待处理</td><td>168</td><td>需及时处理的订单数</td></tr>'
            + '<tr><td>履约中</td><td>892</td><td>供应商处理中，可跳转履约监控</td></tr>'
            + '<tr><td>已完成</td><td>1,786</td><td>完成率 62.5%，可跳转订单列表</td></tr>'
            + '</tbody></table>'
        },
        {
          type: 'section',
          title: '订单列表页—统计卡片 (order-management.html)',
          html: '<table class="ann-table"><thead><tr><th>指标</th><th>值</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>总订单数</td><td>1,284</td><td>蓝色左边框，可跳转监控页</td></tr>'
            + '<tr><td>已完成</td><td>968</td><td>绿色左边框，可跳转监控页</td></tr>'
            + '<tr><td>待处理</td><td>216</td><td>橙色左边框，可跳转监控页</td></tr>'
            + '<tr><td>订单总额</td><td>¥2,586,300</td><td>蓝色左边框，可跳转结算页</td></tr>'
            + '</tbody></table>'
        },
        {
          type: 'section',
          title: '筛选条件 (order-management.html)',
          html: '<ul class="ann-md-ul">'
            + '<li><strong>文本搜索</strong> — 订单号 / 商品名称 / 供应商（三输入框）</li>'
            + '<li><strong>订单状态</strong> — 下拉：全部 / 已完成 / 待完成 / 已发货 / 已分配 / 未分配</li>'
            + '<li><strong>分配状态</strong> — 下拉：全部 / 已分配 / 未分配</li>'
            + '<li><strong>订单来源</strong> — 下拉：全部 / 商城用户 / 经营方（分销商） / 经营方（区域代理）</li>'
            + '<li><strong>日期范围</strong> — 开始日期 ~ 结束日期</li>'
            + '<li><strong>操作按钮</strong> — 查询 / 重置</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '数据结构 (order-management.html 表格)',
          html: '<table class="ann-table"><thead><tr><th>列</th><th>宽度</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>选择框</td><td>40px</td><td>复选框，支持全选 + 行级勾选，用于批量分配操作</td></tr>'
            + '<tr><td>订单号</td><td>130px</td><td>唯一订单编号，如 ORD-20260501-001，code 标签展示</td></tr>'
            + '<tr><td>商品名称</td><td>150px</td><td>商品显示名，如"中国移动50元话费充值"</td></tr>'
            + '<tr><td>销售金额</td><td>110px（右对齐）</td><td>订单金额，加粗显示，如 ¥24,500.00</td></tr>'
            + '<tr><td>订单来源</td><td>130px</td><td>分销商名称 / UID_xxxxx（商城用户） / 代理商名称</td></tr>'
            + '<tr><td>分配状态</td><td>100px</td><td>已分配（蓝色）/ 未分配（灰色）标签</td></tr>'
            + '<tr><td>履约供应商</td><td>140px</td><td>已分配时显示供应商名称；未分配时显示"—"</td></tr>'
            + '<tr><td>订单状态</td><td>100px</td><td>颜色标签：已完成/待完成/已发货/已分配/未分配</td></tr>'
            + '<tr><td>下单时间</td><td>145px</td><td>精确到秒的时间戳</td></tr>'
            + '<tr><td>完成时间</td><td>145px</td><td>订单完成时间戳</td></tr>'
            + '<tr><td>操作</td><td>80px</td><td>查看（打开详情弹窗）</td></tr>'
            + '</tbody></table>'
        },
        {
          type: 'section',
          title: '订单详情弹窗结构 (orderDetailModal)',
          html: '<table class="ann-table"><thead><tr><th>分区</th><th>字段内容</th></tr></thead><tbody>'
            + '<tr><td>订单信息</td><td>订单号 / 状态 / 来源 / 下单时间 / 完成时间</td></tr>'
            + '<tr><td>商品信息</td><td>商品名称 / SPU/SKU / 数量 / 单价 / 金额</td></tr>'
            + '<tr><td>买家信息</td><td>买家ID/名称 / 联系方式</td></tr>'
            + '<tr><td>分配信息</td><td>分配状态 / 履约供应商 / 分配时间</td></tr>'
            + '<tr><td>支付信息</td><td>支付方式 / 支付金额 / 支付时间 / 支付状态</td></tr>'
            + '<tr><td>履约信息</td><td>履约状态 / 卡密/交付内容 / 交付时间</td></tr>'
            + '<tr><td>操作记录</td><td>时间线展示订单操作历史</td></tr>'
            + '</tbody></table>'
        },
        {
          type: 'section',
          title: '监控页—筛选条件 (order-monitor.html)',
          html: '<ul class="ann-md-ul">'
            + '<li><strong>订单号搜索</strong> — 文本输入，支持回车搜索</li>'
            + '<li><strong>订单状态</strong> — 下拉：全部 / 待支付 / 已支付 / 已分配 / 履约中 / 已完成 / 已取消 / 退款中</li>'
            + '<li><strong>关联供应商</strong> — 下拉：全部 / 中国移动 / 腾讯视频 / 网易游戏 / 爱奇艺 / Spotify / 哔哩哔哩</li>'
            + '<li><strong>关联分销商</strong> — 下拉：全部分销商</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-kv-row"><span class="ann-kv-label">分配流程</span><span class="ann-kv-value">管理员勾选订单 → 点击[分配订单] → 弹窗中选择目标供应商 → 确认分配 → 订单状态从未分配变更为已分配 → 供应商侧生成履约任务</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">取消分配</span><span class="ann-kv-value">已分配的订单可取消分配 → 订单状态从已分配回退至未分配 → 供应商侧履约任务撤销</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">履约追踪</span><span class="ann-kv-value">订单分配后进入<span class="ann-highlight">J5 履约系统</span> → 供应商处理 → 卡密/凭证交付 → 状态逐级流转（已分配→已发货→待完成→已完成）</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">实时监控</span><span class="ann-kv-value">今日订单/待处理/履约中/已完成四维大盘实时刷新，异常订单（超时未分配/履约失败/退款争议）高亮告警</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">数据导出</span><span class="ann-kv-value">订单列表支持导出为 Excel 文件，包含筛选后的完整订单数据</span></div>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>🔍 筛选条件</strong>（order-management.html — 订单列表）</div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>订单号</strong></td><td>文本搜索</td><td>支持模糊匹配，如 ORD-20260501-001</td></tr>'
            + '<tr><td><strong>商品名称</strong></td><td>文本搜索</td><td>模糊匹配商品名称</td></tr>'
            + '<tr><td><strong>供应商</strong></td><td>文本搜索</td><td>模糊匹配供应商名称</td></tr>'
            + '<tr><td><strong>订单状态</strong></td><td>下拉枚举</td><td>全部 / 已完成 / 待完成 / 已发货 / 已分配 / 未分配 / 已取消 / 异常</td></tr>'
            + '<tr><td><strong>分配状态</strong></td><td>下拉枚举</td><td>全部 / 已分配 / 未分配</td></tr>'
            + '<tr><td><strong>订单来源</strong></td><td>下拉枚举</td><td>全部 / 商城用户 / 经营方（分销商） / 经营方（分销商-分销工具）</td></tr>'
            + '<tr><td><strong>日期范围</strong></td><td>日期选择器</td><td>开始日期 ~ 结束日期</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📋 表格列</strong>（order-management.html — 订单列表）</div>'
            + '<table class="ann-table"><thead><tr><th>列名</th><th>宽度</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>选择框</strong></td><td>40px</td><td>复选框，支持全选+行级勾选，用于批量分配操作</td></tr>'
            + '<tr><td><strong>订单号</strong></td><td>130px</td><td>唯一编号，如 ORD-20260501-001，code 标签展示</td></tr>'
            + '<tr><td><strong>商品名称</strong></td><td>150px</td><td>商品显示名，如"中国移动50元话费充值"</td></tr>'
            + '<tr><td><strong>销售金额</strong></td><td>110px（右对齐）</td><td>订单金额加粗显示，如 ¥24,500.00</td></tr>'
            + '<tr><td><strong>订单来源</strong></td><td>130px</td><td>分销商名称 / UID_xxxxx（商城用户）</td></tr>'
            + '<tr><td><strong>分配状态</strong></td><td>100px</td><td><span class="ann-tag" style="background:#2563EB;color:#fff">已分配</span> / <span class="ann-tag" style="background:#6B7280;color:#fff">未分配</span></td></tr>'
            + '<tr><td><strong>履约供应商</strong></td><td>140px</td><td>已分配时显示供应商名；未分配时显示"—"</td></tr>'
            + '<tr><td><strong>订单状态</strong></td><td>100px</td><td>颜色标签：已完成(绿)/待完成(橙)/已发货(紫)/已分配(蓝)/未分配(灰)</td></tr>'
            + '<tr><td><strong>下单时间</strong></td><td>145px</td><td>精确到秒的时间戳</td></tr>'
            + '<tr><td><strong>完成时间</strong></td><td>145px</td><td>订单完成时间戳</td></tr>'
            + '<tr><td><strong>操作</strong></td><td>80px</td><td>查看（打开详情弹窗 orderDetailModal）</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📋 订单详情弹窗分区</strong>（order-detail.html — orderDetailModal）</div>'
            + '<table class="ann-table"><thead><tr><th>分区</th><th>包含字段</th></tr></thead><tbody>'
            + '<tr><td><strong>订单信息</strong></td><td>订单号 / 状态 / 来源 / 下单时间 / 完成时间</td></tr>'
            + '<tr><td><strong>商品信息</strong></td><td>商品名称 / SPU/SKU / 数量 / 单价 / 金额</td></tr>'
            + '<tr><td><strong>买家信息</strong></td><td>买家ID/名称 / 联系方式</td></tr>'
            + '<tr><td><strong>分配信息</strong></td><td>分配状态 / 履约供应商 / 分配时间</td></tr>'
            + '<tr><td><strong>支付信息</strong></td><td>支付方式 / 支付金额 / 支付时间 / 支付状态</td></tr>'
            + '<tr><td><strong>履约信息</strong></td><td>履约状态 / 卡密/交付内容 / 交付时间</td></tr>'
            + '<tr><td><strong>操作记录</strong></td><td>时间线展示订单操作历史</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'module-distributor': {
      id: 6,
      title: '分销商管理',
      moduleName: '分销商管理',
      pages: 5,
      jLoop: 'J3',
      summary: '分销商准入审核与信息管理，支撑分销网络搭建与企业级分销体系运转',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">分销商管理是<strong>平台分销体系的核心运营模块</strong>，负责分销商从注册入驻到持续运营的全生命周期管理。覆盖<strong>准入审核、信息管理、等级管理、订单查看、佣金与结算记录</strong>五大核心能力，支撑平台分销网络的搭建与规模化运转。分销商可以从平台采购中心选品，自主定价后配置营销工具（秒杀/大转盘/盲盒等）面向终端用户销售。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J3 分销系统</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">页面数量</span><span class="ann-kv-value">5 个功能页面：distributor-management.html（分销商列表）/ distributor-detail.html（分销商详情）/ distributor-form.html（新增/编辑）/ distributor-audit.html（资质审核）/ distributor-orders.html（分销商订单）</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心职责</span><span class="ann-kv-value">分销商准入审核 → 资质管理 → 等级管理 → 分销商订单查看 → 佣金/结算记录追溯</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">统计卡片</span><span class="ann-kv-value">4 个指标：总分销商数 / 活跃分销商 / 待审核 / 暂停/冻结</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>🔄 分销商准入审核流程</strong></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">完整链路</span><span class="ann-kv-value">分销商提交入驻申请 → 管理员审核资质 → <span class="ann-dot ann-dot-green"></span>审核通过（开通账号/分配初始等级/开放采购中心） / <span class="ann-dot ann-dot-red"></span>审核驳回（填写驳回原因，分销商修正后重新提交）</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">审核入口</span><span class="ann-kv-value">distributor-audit.html 独立审核页面，支持单条通过/驳回 + 批量审核操作</span></div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📊 分销商等级体系</strong></div>'
            + '<table class="ann-table"><thead><tr><th>等级</th><th>级别标识</th><th>升降级规则</th></tr></thead><tbody>'
            + '<tr><td><strong>钻石分销商</strong></td><td><span class="ann-tag" style="background:#7C3AED;color:#fff">钻石</span></td><td>累计交易额 ≥ ¥500 万 + 连续 6 个月无违规，享受最高佣金比例与优先选品权</td></tr>'
            + '<tr><td><strong>金牌分销商</strong></td><td><span class="ann-tag" style="background:#F59E0B;color:#fff">金牌</span></td><td>累计交易额 ≥ ¥200 万 + 连续 3 个月活跃，享受进阶佣金比例</td></tr>'
            + '<tr><td><strong>银牌分销商</strong></td><td><span class="ann-tag" style="background:#6B7280;color:#fff">银牌</span></td><td>累计交易额 ≥ ¥50 万，基础佣金比例 + 标准选品范围</td></tr>'
            + '<tr><td><strong>普通分销商</strong></td><td><span class="ann-tag" style="background:#9CA3AF;color:#fff">普通</span></td><td>新入驻默认等级，基础佣金比例，选品范围受限（部分商品不开放）</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-kv-row" style="margin-top:12px;"><span class="ann-kv-label">升降级周期</span><span class="ann-kv-value">每月 1 日自动评估上月数据 → 满足升级条件自动提升 / 连续 3 月不满足维持条件自动降级 / 降级后原有佣金比例在新结算周期生效</span></div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🏪 分销商能力与权限</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>选品采购</strong>：从平台采购中心选品 → 查看各等级可采购商品范围 → 下单采购（生成订单来源「经营方（分销商）」）</li>'
            + '<li><strong>自主定价</strong>：在平台供货价基础上自主加价 → 设置终端售价 → 利润 = 终端售价 - 平台供货价</li>'
            + '<li><strong>营销工具</strong>：配置秒杀活动/大转盘/盲盒/优惠券等营销工具 → 面向终端用户销售（生成订单来源「经营方（分销商-分销工具）」）</li>'
            + '<li><strong>佣金收入</strong>：按商品/按订单比例赚取佣金 → 佣金在结算周期内统一结算发放</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📋 分销商状态管理</strong></div>'
            + '<table class="ann-table"><thead><tr><th>状态</th><th>颜色</th><th>说明</th><th>触发/恢复条件</th></tr></thead><tbody>'
            + '<tr><td><strong>正常</strong></td><td><span class="ann-dot ann-dot-green"></span>绿色</td><td>正常运营，可采购选品、接单</td><td>审核通过后自动进入</td></tr>'
            + '<tr><td><strong>暂停</strong></td><td><span class="ann-dot ann-dot-orange"></span>橙色</td><td>暂停采购与销售权限，已有订单正常履约</td><td>管理员手动冻结 / 违规处罚</td></tr>'
            + '<tr><td><strong>冻结</strong></td><td><span class="ann-dot ann-dot-red"></span>红色</td><td>完全冻结，不可登录、不可操作</td><td>严重违规 / 欠款逾期 / 法律纠纷</td></tr>'
            + '<tr><td><strong>待审核</strong></td><td><span class="ann-dot" style="background:#3B82F6"></span>蓝色</td><td>已提交入驻申请，等待平台审核</td><td>新分销商注册提交后自动进入</td></tr>'
            + '</tbody></table>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>🔍 筛选条件</strong>（distributor-management.html）</div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>名称/ID</strong></td><td>文本搜索</td><td>模糊匹配分销商名称或编号</td></tr>'
            + '<tr><td><strong>等级</strong></td><td>下拉枚举</td><td>钻石 / 金牌 / 银牌 / 普通</td></tr>'
            + '<tr><td><strong>状态</strong></td><td>下拉枚举</td><td>正常 / 暂停 / 冻结 / 待审核</td></tr>'
            + '<tr><td><strong>操作按钮</strong></td><td>按钮组</td><td>新增分销商 / 批量审核 / 批量导出 / 查询 / 重置</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📋 表格列</strong>（分销商列表）</div>'
            + '<table class="ann-table"><thead><tr><th>列名</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>分销商编号</strong></td><td>唯一标识，如 DIS-20260501，code 标签展示</td></tr>'
            + '<tr><td><strong>名称</strong></td><td>分销商企业/个人名称，加粗显示</td></tr>'
            + '<tr><td><strong>等级</strong></td><td><span class="ann-tag" style="background:#7C3AED;color:#fff">钻石</span> / <span class="ann-tag" style="background:#F59E0B;color:#fff">金牌</span> / <span class="ann-tag" style="background:#6B7280;color:#fff">银牌</span> / <span class="ann-tag" style="background:#9CA3AF;color:#fff">普通</span></td></tr>'
            + '<tr><td><strong>联系人</strong></td><td>主要对接人姓名</td></tr>'
            + '<tr><td><strong>电话</strong></td><td>联系电话</td></tr>'
            + '<tr><td><strong>累计交易额</strong></td><td>历史累计交易总额（¥），加粗右对齐</td></tr>'
            + '<tr><td><strong>状态</strong></td><td><span class="ann-dot ann-dot-green"></span>正常 / <span class="ann-dot ann-dot-orange"></span>暂停 / <span class="ann-dot ann-dot-red"></span>冻结 / <span class="ann-dot" style="background:#3B82F6"></span>待审核</td></tr>'
            + '<tr><td><strong>注册时间</strong></td><td>分销商入驻注册时间</td></tr>'
            + '<tr><td><strong>操作</strong></td><td>查看详情 / 编辑 / 审核（待审核状态）/ 冻结/解冻 / 调整等级</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📝 分销商表单字段</strong>（distributor-form.html — 新增/编辑）</div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>必填</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>分销商名称</strong></td><td>✅ 必填</td><td>文本</td><td>企业/个人名称</td></tr>'
            + '<tr><td><strong>联系人</strong></td><td>✅ 必填</td><td>文本</td><td>主要对接人</td></tr>'
            + '<tr><td><strong>联系电话</strong></td><td>✅ 必填</td><td>文本</td><td>手机或座机</td></tr>'
            + '<tr><td><strong>邮箱</strong></td><td>选填</td><td>文本</td><td>联系邮箱</td></tr>'
            + '<tr><td><strong>地址</strong></td><td>选填</td><td>文本</td><td>经营地址</td></tr>'
            + '<tr><td><strong>初始等级</strong></td><td>✅ 必填</td><td>下拉枚举</td><td>钻石/金牌/银牌/普通</td></tr>'
            + '<tr><td><strong>结算周期</strong></td><td>✅ 必填</td><td>下拉枚举</td><td>T+0 / T+7 / T+15 / T+30</td></tr>'
            + '<tr><td><strong>资质文件</strong></td><td>选填</td><td>附件上传</td><td>营业执照/身份证等资质文件</td></tr>'
            + '<tr><td><strong>备注</strong></td><td>选填</td><td>文本域</td><td>补充说明</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📄 分销商详情页 Tab 结构</strong>（distributor-detail.html）</div>'
            + '<table class="ann-table"><thead><tr><th>Tab</th><th>内容</th></tr></thead><tbody>'
            + '<tr><td><strong>基础信息</strong></td><td>分销商编号、名称、等级、联系人、电话、邮箱、地址、累计交易额、佣金余额、注册时间、状态</td></tr>'
            + '<tr><td><strong>订单记录</strong></td><td>该分销商所有订单列表（含采购订单 + 分销工具订单）</td></tr>'
            + '<tr><td><strong>佣金记录</strong></td><td>佣金计算记录、发放记录、佣金余额变动明细</td></tr>'
            + '<tr><td><strong>结算记录</strong></td><td>结算单列表、结算金额、结算状态、付款凭证</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'module-agent': {
      id: 7,
      title: '代理商管理',
      moduleName: '代理商管理',
      pages: 3,
      jLoop: 'J3',
      summary: '区域代理体系管理，代理区域订单流量并赚取阶梯佣金差',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">代理商管理是<strong>平台区域代理体系的管理中心</strong>。代理商与分销商的核心区别在于：代理商<strong>不做商品采购和定价</strong>，仅负责特定区域的订单流量引导，通过推广链路将终端用户订单导入平台，按区域流水赚取阶梯佣金。覆盖<strong>代理商信息管理、代理区域设置、订单查看、佣金比例配置</strong>三大核心能力。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J3 分销系统</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">页面数量</span><span class="ann-kv-value">3 个功能页面：agent-management.html（代理商列表）/ agent-form.html（新增/编辑）/ agent-orders.html（代理商订单）</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心职责</span><span class="ann-kv-value">代理商注册信息管理 → 代理区域分配 → 佣金比例设置 → 结算周期配置 → 订单流水查询</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>🔀 代理商与分销商的本质区别</strong></div>'
            + '<table class="ann-table"><thead><tr><th>维度</th><th>代理商</th><th>分销商</th></tr></thead><tbody>'
            + '<tr><td><strong>核心角色</strong></td><td>流量引导者 — 推广区域订单</td><td>经营者 — 采购 + 定价 + 销售</td></tr>'
            + '<tr><td><strong>商品定价</strong></td><td>不参与定价，使用平台统一定价</td><td>在供货价基础上自主加价</td></tr>'
            + '<tr><td><strong>商品采购</strong></td><td>无采购行为</td><td>从采购中心选品下单采购</td></tr>'
            + '<tr><td><strong>收入模型</strong></td><td>按区域流水赚取阶梯佣金</td><td>销售利润 + 商品佣金</td></tr>'
            + '<tr><td><strong>管辖范围</strong></td><td>按区域划分（省/市/片区）</td><td>无区域限制</td></tr>'
            + '<tr><td><strong>订单来源</strong></td><td>终端用户直接下单</td><td>分销商采购 + 分销工具订单</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>💰 阶梯佣金规则</strong></div>'
            + '<table class="ann-table"><thead><tr><th>阶梯</th><th>月流水范围</th><th>佣金比例</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>第一阶梯</strong></td><td>月流水 < ¥50 万</td><td><span class="ann-tag ann-tag-flow">10%</span></td><td>基础佣金比例，所有新代理商默认从此阶梯起步</td></tr>'
            + '<tr><td><strong>第二阶梯</strong></td><td>月流水 ¥50 万 ~ ¥200 万</td><td><span class="ann-tag ann-tag-flow">15%</span></td><td>当月流水达到 ¥50 万门槛后，超出部分按 15% 计算（或全额按 15% 计算，取决于规则配置）</td></tr>'
            + '<tr><td><strong>第三阶梯</strong></td><td>月流水 > ¥200 万</td><td><span class="ann-tag ann-tag-flow">20%</span></td><td>顶级代理商佣金比例，享受最高分成</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📐 佣金计算方式说明</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>全额累进</strong>：当月流水达到某一阶梯 → 全部流水按该阶梯比例计算（如月流水 ¥60 万 → 全额按 15% = ¥9 万佣金）</li>'
            + '<li><strong>超额累进</strong>：当月流水分段计算 → 前 ¥50 万按 10%、超出部分按下一阶梯比例（如月流水 ¥60 万 → ¥50万×10% + ¥10万×15% = ¥6.5 万佣金）</li>'
            + '<li>默认采用 <span class="ann-highlight">超额累进</span>，可在佣金设置页（commission-settings.html）切换计算方式</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🗺️ 代理区域管理规则</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>区域划分</strong>：按省/市/片区粒度划分，一个区域同一时间只能有一个活跃代理商</li>'
            + '<li><strong>区域变更</strong>：代理商区域变更需管理员审核 → 变更后原区域订单佣金归属不变 → 新区域订单按新代理商佣金规则计算</li>'
            + '<li><strong>区域重叠检测</strong>：系统自动校验新设代理区域是否与已有代理商冲突 → 冲突时提示管理员调整</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📊 数据流转</strong></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">完整链路</span><span class="ann-kv-value">代理商推广 → 终端用户在代理商区域下单 → 平台统一履约（供应商分配/配送）→ 系统按当月流水阶梯计算佣金 → 佣金进入审核流程 → 审核通过后发放</span></div>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>🔍 筛选条件</strong>（agent-management.html）</div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>名称/ID</strong></td><td>文本搜索</td><td>模糊匹配代理商名称或编号</td></tr>'
            + '<tr><td><strong>代理区域</strong></td><td>下拉枚举</td><td>按省/市/片区筛选代理商</td></tr>'
            + '<tr><td><strong>状态</strong></td><td>下拉枚举</td><td>正常 / 暂停 / 终止</td></tr>'
            + '<tr><td><strong>操作按钮</strong></td><td>按钮组</td><td>新增代理商 / 批量导出 / 查询 / 重置</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📋 表格列</strong>（代理商列表）</div>'
            + '<table class="ann-table"><thead><tr><th>列名</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>代理商编号</strong></td><td>唯一标识，如 AGT-20260501，code 标签展示</td></tr>'
            + '<tr><td><strong>名称</strong></td><td>代理商企业/个人名称，加粗显示</td></tr>'
            + '<tr><td><strong>代理区域</strong></td><td>管辖区域，如「广东省」「华东片区」</td></tr>'
            + '<tr><td><strong>联系人</strong></td><td>主要对接人姓名</td></tr>'
            + '<tr><td><strong>电话</strong></td><td>联系电话</td></tr>'
            + '<tr><td><strong>当月流水</strong></td><td>当前月份订单流水总额（¥），加粗右对齐</td></tr>'
            + '<tr><td><strong>当前佣金比例</strong></td><td>当前生效的阶梯佣金比例（10%/15%/20%）</td></tr>'
            + '<tr><td><strong>状态</strong></td><td><span class="ann-dot ann-dot-green"></span>正常 / <span class="ann-dot ann-dot-orange"></span>暂停 / <span class="ann-dot ann-dot-red"></span>终止</td></tr>'
            + '<tr><td><strong>操作</strong></td><td>查看详情 / 编辑 / 查看订单 / 暂停/恢复</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📝 代理商表单字段</strong>（agent-form.html — 新增/编辑）</div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>必填</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>代理商名称</strong></td><td>✅ 必填</td><td>文本</td><td>企业/个人名称</td></tr>'
            + '<tr><td><strong>代理区域</strong></td><td>✅ 必填</td><td>下拉/级联选择</td><td>省 → 市 → 片区（支持多选）</td></tr>'
            + '<tr><td><strong>联系人</strong></td><td>✅ 必填</td><td>文本</td><td>主要对接人</td></tr>'
            + '<tr><td><strong>联系电话</strong></td><td>✅ 必填</td><td>文本</td><td>手机或座机</td></tr>'
            + '<tr><td><strong>邮箱</strong></td><td>选填</td><td>文本</td><td>联系邮箱</td></tr>'
            + '<tr><td><strong>佣金比例</strong></td><td>✅ 必填</td><td>下拉枚举</td><td>阶梯比例自动计算 / 也可手动指定固定比例</td></tr>'
            + '<tr><td><strong>结算周期</strong></td><td>✅ 必填</td><td>下拉枚举</td><td>T+0 / T+7 / T+15 / T+30</td></tr>'
            + '<tr><td><strong>备注</strong></td><td>选填</td><td>文本域</td><td>补充说明</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'module-commission': {
      id: 8,
      title: '佣金管理',
      moduleName: '佣金管理',
      pages: 5,
      jLoop: 'J3/J6',
      summary: '佣金规则配置、审核、发放与日志追踪，覆盖分销商与代理商佣金体系',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">佣金管理是<strong>平台分润体系的核心</strong>，覆盖<strong>分销商佣金</strong>和<strong>代理商佣金</strong>两套并行的分润体系。通过 5 个页面实现「规则配置 → 自动计算 → 审核 → 发放 → 全链路日志追溯」的完整闭环。佣金规则支持多维度灵活配置，按产品分类/分销商等级/交易金额阶梯/区域等维度差异化设定佣金比例。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J3 分销系统</span><span class="ann-tag ann-tag-flow">J6 结算系统</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">页面数量</span><span class="ann-kv-value">5 个功能页面：commission-management.html（佣金列表）/ commission-rules.html（佣金规则）/ commission-audit.html（佣金审核）/ commission-log.html（佣金日志）/ commission-settings.html（佣金设置）</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心职责</span><span class="ann-kv-value">佣金规则配置 → 佣金自动计算 → 审核流程 → 佣金发放 → 操作日志追溯 → 全局参数设置</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>📊 佣金类型体系</strong></div>'
            + '<table class="ann-table"><thead><tr><th>类型</th><th>适用对象</th><th>计算方式</th><th>结算周期</th></tr></thead><tbody>'
            + '<tr><td><strong>分销佣金</strong></td><td>分销商</td><td>按商品固定比例 / 按订单金额比例 / 按订单固定金额</td><td>跟随分销商结算周期</td></tr>'
            + '<tr><td><strong>代理佣金</strong></td><td>区域代理商</td><td>按区域月流水阶梯比例（10%/15%/20%）</td><td>跟随代理商结算周期</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔄 佣金状态机（全生命周期）</strong></div>'
            + '<table class="ann-table"><thead><tr><th>状态</th><th>颜色</th><th>说明</th><th>触发条件</th></tr></thead><tbody>'
            + '<tr><td><strong>待计算</strong></td><td><span class="ann-dot" style="background:#6B7280"></span>灰色</td><td>订单已完成但佣金尚未计算</td><td>订单状态变更为「已完成」</td></tr>'
            + '<tr><td><strong>已计算</strong></td><td><span class="ann-dot" style="background:#3B82F6"></span>蓝色</td><td>系统已按规则计算佣金金额，等待审核</td><td>系统定时任务自动计算</td></tr>'
            + '<tr><td><strong>待审核</strong></td><td><span class="ann-dot" style="background:#F59E0B"></span>橙色</td><td>佣金计算结果已生成，需管理员审核</td><td>已计算状态的佣金自动进入审核队列</td></tr>'
            + '<tr><td><strong>审核通过</strong></td><td><span class="ann-dot" style="background:#059669"></span>绿色</td><td>审核通过，进入待发放队列</td><td>管理员审核通过操作</td></tr>'
            + '<tr><td><strong>审核驳回</strong></td><td><span class="ann-dot" style="background:#DC2626"></span>红色</td><td>审核不通过，需重新计算或修正</td><td>管理员驳回（需填写驳回原因）</td></tr>'
            + '<tr><td><strong>待发放</strong></td><td><span class="ann-dot" style="background:#8B5CF6"></span>紫色</td><td>已通过审核，等待财务执行发放</td><td>审核通过后自动进入</td></tr>'
            + '<tr><td><strong>已发放</strong></td><td><span class="ann-dot" style="background:#059669"></span>绿色</td><td>佣金已发放至分销商/代理商账户</td><td>财务确认发放后</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📐 佣金规则配置</strong>(commission-rules.html)</div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>规则维度</strong>：支持 4 大维度组合配置佣金规则 — 按产品分类（视频会员/游戏点卡/话费充值等不同比例）、按分销商等级（钻石/金牌/银牌/普通，等级越高佣金比例越高）、按交易金额阶梯（月交易额分段，超额累进/全额累进）、按区域（不同市场区域差异化佣金比例）</li>'
            + '<li><strong>计算方式</strong>：固定比例（如订单金额 × 5%）、阶梯比例（如 0-10万: 3%、10-50万: 5%、50万以上: 8%）、固定金额（如每笔订单 ¥5）</li>'
            + '<li><strong>规则优先级</strong>：多条规则可能同时命中 → 优先级高的规则优先生效 → 同一优先级内按创建时间排序 → 未命中任何规则时使用默认佣金比例</li>'
            + '<li><strong>规则生效</strong>：新建/修改规则 → 即时生效 → 仅影响后续订单的佣金计算 → 不追溯已计算/已审核的佣金</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>✅ 佣金审核流程</strong>(commission-audit.html)</div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>单条审核</strong>：行内「通过」/「驳回」按钮 → 驳回必须填写原因 → 驳回后佣金状态回退至「待计算」→ 修正后重新进入审核队列</li>'
            + '<li><strong>批量审核</strong>：勾选待审核行 → 「批量通过」/「批量驳回」→ 确认弹窗 → 批量变更状态</li>'
            + '<li><strong>审核信息展示</strong>：佣金单号、关联订单号、分销商/代理商名称、佣金金额、计算方式（附计算公式明细）、创建时间</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📝 佣金日志追溯</strong>(commission-log.html)</div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>记录内容</strong>：每一笔佣金从计算到发放的全链路操作日志 → 操作人、操作时间、操作类型（计算/审核/驳回/发放）、操作前后状态变化</li>'
            + '<li><strong>查询维度</strong>：按佣金单号 / 分销商/代理商 / 日期范围 / 操作类型 / 状态变化 多维度筛选</li>'
            + '<li><strong>审计要求</strong>：所有佣金变更操作不可删除、不可篡改 → 支持按周期/按对象完整追溯 → 满足财务审计合规</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>⚙️ 全局佣金设置</strong>(commission-settings.html)</div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>结算周期</strong>：设置佣金结算的时间窗口（按日/按周/按月），与供应商/分销商结算周期协同</li>'
            + '<li><strong>最低发放金额</strong>：佣金余额低于该阈值时暂不发放，累积至下一周期（如最低 ¥100 才触发发放）</li>'
            + '<li><strong>税务配置</strong>：佣金税率、发票要求、代扣代缴规则等</li>'
            + '<li><strong>默认佣金比例</strong>：未命中任何规则时的兜底佣金比例</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>🔍 筛选条件</strong>（commission-management.html — 佣金列表）</div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>佣金单号</strong></td><td>文本搜索</td><td>精确或模糊匹配佣金单号</td></tr>'
            + '<tr><td><strong>关联订单</strong></td><td>文本搜索</td><td>按订单号反查佣金记录</td></tr>'
            + '<tr><td><strong>分销商/代理商</strong></td><td>文本搜索</td><td>按对象名称/ID 筛选</td></tr>'
            + '<tr><td><strong>佣金类型</strong></td><td>下拉枚举</td><td>分销佣金 / 代理佣金</td></tr>'
            + '<tr><td><strong>状态</strong></td><td>下拉枚举</td><td>待计算 / 已计算 / 待审核 / 审核通过 / 审核驳回 / 待发放 / 已发放</td></tr>'
            + '<tr><td><strong>日期范围</strong></td><td>日期区间</td><td>开始日期 ~ 结束日期</td></tr>'
            + '<tr><td><strong>操作按钮</strong></td><td>按钮组</td><td>查询 / 重置 / 批量审核 / 导出</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📋 表格列</strong>（佣金列表）</div>'
            + '<table class="ann-table"><thead><tr><th>列名</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>佣金单号</strong></td><td>唯一标识，如 COM-20260501-001，code 标签展示</td></tr>'
            + '<tr><td><strong>关联订单</strong></td><td>关联的订单编号，可点击跳转订单详情</td></tr>'
            + '<tr><td><strong>分销商/代理商</strong></td><td>佣金归属对象名称</td></tr>'
            + '<tr><td><strong>佣金金额</strong></td><td>计算结果（¥），加粗右对齐</td></tr>'
            + '<tr><td><strong>计算方式</strong></td><td>固定比例 / 阶梯比例 / 固定金额，hover 显示计算明细</td></tr>'
            + '<tr><td><strong>状态</strong></td><td><span class="ann-dot" style="background:#6B7280"></span>待计算 / <span class="ann-dot" style="background:#3B82F6"></span>已计算 / <span class="ann-dot" style="background:#F59E0B"></span>待审核 / <span class="ann-dot" style="background:#059669"></span>审核通过 / <span class="ann-dot" style="background:#DC2626"></span>审核驳回 / <span class="ann-dot" style="background:#8B5CF6"></span>待发放 / <span class="ann-dot" style="background:#059669"></span>已发放</td></tr>'
            + '<tr><td><strong>创建时间</strong></td><td>佣金计算生成时间</td></tr>'
            + '<tr><td><strong>操作</strong></td><td>查看详情 / 审核（待审核状态：通过/驳回）/ 发放（待发放状态）</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📝 佣金规则配置字段</strong>（commission-rules.html）</div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>必填</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>规则名称</strong></td><td>✅</td><td>文本</td><td>佣金规则的可读名称，如「视频会员分销佣金规则」</td></tr>'
            + '<tr><td><strong>适用对象</strong></td><td>✅</td><td>下拉</td><td>分销商 / 代理商</td></tr>'
            + '<tr><td><strong>产品分类</strong></td><td>✅</td><td>多选下拉</td><td>适用该规则的品类，可多选</td></tr>'
            + '<tr><td><strong>分销商等级</strong></td><td>选填</td><td>多选</td><td>仅适用指定等级的规则（不选则全部等级适用）</td></tr>'
            + '<tr><td><strong>计算方式</strong></td><td>✅</td><td>下拉</td><td>固定比例 / 阶梯比例 / 固定金额</td></tr>'
            + '<tr><td><strong>比例/金额</strong></td><td>✅</td><td>数字</td><td>固定比例（如 5%）或固定金额（如 ¥5）/ 阶梯配置多行</td></tr>'
            + '<tr><td><strong>优先级</strong></td><td>✅</td><td>数字</td><td>数字越小优先级越高，同优先级别按创建时间排序</td></tr>'
            + '<tr><td><strong>启用状态</strong></td><td>✅</td><td>Toggle</td><td>启用/禁用开关</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'module-allocation': {
      id: 9,
      title: '分配分发管理',
      moduleName: '分配分发管理',
      pages: 4,
      jLoop: 'J4/J5',
      summary: '订单分配与分发规则引擎，控制订单从接收到供应商分配的全链路路由逻辑',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">分配分发管理是<strong>订单履约的中央调度引擎</strong>，负责将到达平台的每一笔订单，按照预设规则自动匹配到最优供应商。覆盖<strong>分配规则（谁来做）</strong>和<strong>分发规则（怎么分）</strong>两大核心能力，4 个页面形成「规则配置 → 自动化执行 → 全量日志追溯」的闭环。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J4 风控与交易</span><span class="ann-tag ann-tag-flow">J5 履约系统</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">页面数量</span><span class="ann-kv-value">4 个功能页面：allocation-rule-list.html（分配规则列表）/ allocation-log.html（分配日志）/ distribution-rules.html（分发规则）/ distribution-log.html（分发日志）</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心职责</span><span class="ann-kv-value">分配规则创建与管理 → 规则优先级排序 → 自动匹配供应商 → 分发策略执行 → 全链路决策日志追溯</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">在途位置</span><span class="ann-kv-value">订单到达(J4) → <span class="ann-highlight">分配规则匹配</span> → 供应商确定 → 进入履约(J5) → 订单状态流转</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>🔀 分配规则匹配流程</strong>（allocation-rule-list.html）</div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>规则触发时机</strong>：每笔新订单到达平台后，系统立即启动分配规则引擎 → 按优先级从高到低依次匹配 → 命中第一条满足条件的规则 → 执行该规则指定的分配策略（若有多条规则命中，仅采用优先级最高者）</li>'
            + '<li><strong>优先级层级</strong>：P1（最高）→ P2 → P3（最低）共 3 级，同一优先级内按创建时间先后排序</li>'
            + '<li><strong>未命中兜底</strong>：所有规则均不满足 → 订单标记为「未分配」→ 进入人工分配队列 → 触发管理员待办提醒</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📐 分配规则维度</strong>（5 维组合条件匹配）</div>'
            + '<table class="ann-table"><thead><tr><th>维度</th><th>条件类型</th><th>示例</th></tr></thead><tbody>'
            + '<tr><td><strong>商品维度</strong></td><td>商品分类 / SPU / SKU / 商品类型</td><td>「话费充值」类目 → 指定供应商A</td></tr>'
            + '<tr><td><strong>供应商维度</strong></td><td>供应商等级(S/A/B/C/D) / 健康度评分</td><td>仅分配至等级 ≥ B 的供应商</td></tr>'
            + '<tr><td><strong>地域维度</strong></td><td>目标市场（中国大陆/东南亚/北美/欧洲等）</td><td>东南亚订单 → 优先分配本地供应商</td></tr>'
            + '<tr><td><strong>价格区间</strong></td><td>订单金额范围（最低价~最高价）</td><td>¥0-50 小额订单 → 轮询分配</td></tr>'
            + '<tr><td><strong>时间窗口</strong></td><td>指定时间段生效</td><td>大促期间(00:00-02:00) → 切换备用规则</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🎯 四种分发策略</strong></div>'
            + '<table class="ann-table"><thead><tr><th>策略</th><th>逻辑</th><th>适用场景</th></tr></thead><tbody>'
            + '<tr><td><strong>轮询分配</strong></td><td>按供应商顺序依次分配，每笔订单轮流落到下一个供应商，保证各供应商单量均匀</td><td>同质化商品、供应商能力均等</td></tr>'
            + '<tr><td><strong>最低价优先</strong></td><td>在满足条件的供应商中，选择供货成本最低者；价格相同时按健康度评分次排</td><td>成本敏感型业务、利润最大化</td></tr>'
            + '<tr><td><strong>评分最高优先</strong></td><td>按供应商健康度评分（履约率×40%+响应时间×30%+库存充足率×20%+投诉率×10%）降序排列，取最高分</td><td>质量优先、用户体验敏感</td></tr>'
            + '<tr><td><strong>指定分配</strong></td><td>直接指定某一供应商，不参与自动匹配逻辑</td><td>独家合作、定制化履约</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔄 规则生命周期管理</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>新建规则</strong>：填写规则名称 → 配置匹配条件（5维组合）→ 选择分配策略 → 设定优先级(P1/P2/P3) → 保存后默认「已启用」</li>'
            + '<li><strong>编辑规则</strong>：修改规则条件/策略/优先级 → 即时生效，影响后续新订单，不追溯已分配订单</li>'
            + '<li><strong>启用/禁用</strong>：Toggle Switch 即时切换 → 禁用的规则不参与匹配引擎 → 同优先级下其他规则自动递补</li>'
            + '<li><strong>批量操作</strong>：勾选规则 → 批量启用/批量禁用 → 确认弹窗 → 批量变更状态 → 重新渲染规则列表</li>'
            + '<li><strong>优先级调整</strong>：支持拖拽或上下箭头调整优先级顺序，调整后即时生效于下一笔订单匹配</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📋 分发规则</strong>（distribution-rules.html）</div>'
            + '<ul class="ann-md-ul">'
            + '<li>控制商品/订单向下游渠道（商城、分销商、商户API）的分发流向</li>'
            + '<li>分发维度：按商品分类 / 按目标市场 / 按渠道类型（自营商城/分销/商户API）</li>'
            + '<li>与分配规则的协同：分配规则决定「哪个供应商履约」，分发规则决定「订单流向哪个销售渠道」</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📝 全链路日志追踪</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>分配日志</strong>（allocation-log.html）：每笔订单记录 → 订单号 / 到达时间 / 匹配到的规则名称 / 命中原因（满足哪些条件）/ 最终分配供应商 / 分配耗时</li>'
            + '<li><strong>分发日志</strong>（distribution-log.html）：每笔订单记录 → 订单号 / 来源渠道 / 分发目标 / 分发时间 / 分发结果</li>'
            + '<li><strong>日志筛选</strong>：按订单号 / 日期范围 / 分配结果（成功/失败）/ 供应商名称 多维度过滤</li>'
            + '<li><strong>日志导出</strong>：支持按筛选结果导出 CSV/Excel</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>⚡ 与熔断机制的联动</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li>当供应商标记为「熔断」状态 → 分配引擎自动跳过该供应商 → 该供应商下所有规则临时失效 → 订单路由到备选供应商</li>'
            + '<li>当供应商从「熔断」恢复为「正常」→ 分配引擎重新纳入该供应商 → 规则自动恢复生效</li>'
            + '<li>熔断期间产生的分配日志中标注「供应商熔断-自动切换」标记</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>📊 分配规则列表 — 统计卡片</strong>（allocation-rule-list.html）</div>'
            + '<table class="ann-table"><thead><tr><th>指标</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>规则总数</td><td>全部分配规则数量（如 8）</td></tr>'
            + '<tr><td>已启用</td><td>当前生效中规则数（如 6）</td></tr>'
            + '<tr><td>已禁用</td><td>暂停使用规则数（如 2）</td></tr>'
            + '<tr><td>优先级层级</td><td>优先级档位数量（如 3 级——P1/P2/P3）</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔍 筛选条件</strong></div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>规则名称/描述</td><td>文本搜索</td><td>模糊匹配规则名称或描述文字</td></tr>'
            + '<tr><td>状态</td><td>下拉枚举</td><td>全部 / 已启用 / 已禁用</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📋 表格列</strong>（allocation-rule-list.html 8 列）</div>'
            + '<table class="ann-table"><thead><tr><th>列名</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>选择框</td><td>批量选择，用于批量启用/禁用</td></tr>'
            + '<tr><td>规则名称</td><td>分配规则的显示名称，如「话费充值-供应商A优先」</td></tr>'
            + '<tr><td>分配方式</td><td>轮询分配 / 最低价优先 / 评分最高优先 / 指定分配</td></tr>'
            + '<tr><td>优先级</td><td>P1（最高）/ P2 / P3（最低），带颜色标识</td></tr>'
            + '<tr><td>最近分配时间</td><td>该规则最近一次匹配成功的精确时间戳</td></tr>'
            + '<tr><td>启用/禁用</td><td>Toggle Switch，即时切换规则生效状态</td></tr>'
            + '<tr><td>最后更新</td><td>规则最后编辑时间</td></tr>'
            + '<tr><td>操作</td><td>编辑（打开编辑弹窗）/ 删除（确认弹窗）</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>✏️ 新建/编辑规则表单字段</strong></div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>必填</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>规则名称</td><td>文本</td><td>*</td><td>如「话费充值-供应商A优先」</td></tr>'
            + '<tr><td>匹配条件-商品分类</td><td>下拉多选</td><td>-</td><td>选择适用的商品分类</td></tr>'
            + '<tr><td>匹配条件-供应商等级</td><td>下拉枚举</td><td>-</td><td>S/A/B/C/D，多选</td></tr>'
            + '<tr><td>匹配条件-目标市场</td><td>多选</td><td>-</td><td>中国大陆/东南亚/北美/欧洲等</td></tr>'
            + '<tr><td>匹配条件-价格区间</td><td>数字范围</td><td>-</td><td>最低价~最高价（元）</td></tr>'
            + '<tr><td>匹配条件-时间窗口</td><td>时间选择</td><td>-</td><td>规则生效的时间段</td></tr>'
            + '<tr><td>分配策略</td><td>下拉枚举</td><td>*</td><td>轮询分配 / 最低价优先 / 评分最高优先 / 指定分配</td></tr>'
            + '<tr><td>优先级</td><td>下拉枚举</td><td>*</td><td>P1 / P2 / P3</td></tr>'
            + '<tr><td>启用状态</td><td>开关</td><td>-</td><td>默认开启</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'module-settlement': {
      id: 10,
      title: '结算管理',
      moduleName: '结算管理',
      pages: 5,
      jLoop: 'J6',
      summary: '多方结算能力统一管理，财务流闭环覆盖：对账→结算→对公付款/佣金发放→回单',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">结算管理是<strong>平台财务流闭环的核心模块</strong>，统一管理平台与<strong>供应商</strong>、<strong>分销商</strong>和<strong>代理商</strong>三方之间的资金结算。覆盖 <strong>「对账 → 生成结算单 → 审核 → 执行付款/发放 → 回单上传/确认」</strong> 的完整财务闭环。结算中心（settlement-center.html）提供统一的结算概览仪表盘和操作入口。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J6 结算系统</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">页面数量</span><span class="ann-kv-value">5 个功能页面：settlement-center.html（结算中心/概览）/ settlement-supplier.html（供应商结算）/ settlement-vendor.html（分销商结算）/ settlement-agent.html（代理商结算）/ settlement-operation.html（结算操作）</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心职责</span><span class="ann-kv-value">多维度对账数据汇总 → 结算单生成 → 结算单审核 → 付款/发放执行 → 回单确认 → 结算历史查询与导出</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">结算对象</span><span class="ann-kv-value">供应商（按供货订单结算货款）/ 分销商（按销售额/佣金结算）/ 代理商（按月流水阶梯佣金结算）</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>📊 结算对象与结算规则</strong></div>'
            + '<table class="ann-table"><thead><tr><th>结算对象</th><th>结算依据</th><th>结算周期</th><th>发起方</th><th>对应页面</th></tr></thead><tbody>'
            + '<tr><td><strong>供应商</strong></td><td>已完成的供货订单金额 - 退货退款 + 赔付/扣款</td><td>T+7 / T+15 / T+30</td><td>平台主动结算</td><td>settlement-supplier.html</td></tr>'
            + '<tr><td><strong>分销商</strong></td><td>销售金额（终端售价 - 供货价）+ 佣金 - 服务费</td><td>T+7 / T+15 / T+30</td><td>平台主动结算</td><td>settlement-vendor.html</td></tr>'
            + '<tr><td><strong>代理商</strong></td><td>所在区域月流水 × 阶梯佣金比例（10%/15%/20%）</td><td>按月 / 按配置</td><td>平台主动结算</td><td>settlement-agent.html</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔄 结算单状态机</strong></div>'
            + '<table class="ann-table"><thead><tr><th>状态</th><th>颜色</th><th>说明</th><th>触发条件</th></tr></thead><tbody>'
            + '<tr><td><strong>待对账</strong></td><td><span class="ann-dot" style="background:#6B7280"></span>灰色</td><td>周期内订单已汇总，等待平台与结算对象确认金额</td><td>结算周期截止后自动进入</td></tr>'
            + '<tr><td><strong>对账中</strong></td><td><span class="ann-dot" style="background:#3B82F6"></span>蓝色</td><td>双方正在核对金额，可能存在差异需要协商</td><td>待对账 → 生成对账单</td></tr>'
            + '<tr><td><strong>对账完成</strong></td><td><span class="ann-dot" style="background:#059669"></span>绿色</td><td>双方确认金额无误，待生成结算单</td><td>对账确认无异议</td></tr>'
            + '<tr><td><strong>待审核</strong></td><td><span class="ann-dot" style="background:#F59E0B"></span>橙色</td><td>结算单已生成，等待财务/管理员审核</td><td>对账完成 → 生成结算单</td></tr>'
            + '<tr><td><strong>审核通过</strong></td><td><span class="ann-dot" style="background:#059669"></span>绿色</td><td>结算单审核通过，财务待执行付款</td><td>管理员审核通过</td></tr>'
            + '<tr><td><strong>审核驳回</strong></td><td><span class="ann-dot" style="background:#DC2626"></span>红色</td><td>结算单审核不通过，需修正后重新提交</td><td>管理员驳回（需填写原因）</td></tr>'
            + '<tr><td><strong>已付款</strong></td><td><span class="ann-dot" style="background:#059669"></span>绿色</td><td>款项已支付（供应商）/ 已发放（分销商/代理商）</td><td>财务执行付款/发放后</td></tr>'
            + '<tr><td><strong>已回单</strong></td><td><span class="ann-dot" style="background:#6B7280"></span>灰色</td><td>结算对象确认收到款项，上传回单</td><td>结算对象上传回单确认</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📐 结算金额计算公式</strong></div>'
            + '<table class="ann-table"><thead><tr><th>结算对象</th><th>公式</th></tr></thead><tbody>'
            + '<tr><td><strong>供应商</strong></td><td>结算金额 = Σ（已完成供货订单金额）- Σ（退货退款金额） + 赔偿/扣款/服务费调整</td></tr>'
            + '<tr><td><strong>分销商</strong></td><td>结算金额 = Σ（终端销售金额 - 采购成本）+ Σ（商品佣金） - 渠道服务费 = 净利润 + 佣金 - 服务费</td></tr>'
            + '<tr><td><strong>代理商</strong></td><td>结算金额 = 所属区域月流水 × 当前阶梯佣金比例（超额累进分段计算）</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>✅ 结算审核流程</strong>(settlement-operation.html)</div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>审核入口</strong>：settlement-operation.html 统一结算操作页 → 按结算类型 Tab（供应商/分销商/代理商）展示待审核结算单</li>'
            + '<li><strong>审核详情</strong>：点击结算单 → 展示结算明细 — 关联订单列表（含订单金额、退款金额、佣金明细、服务费明细）→ 结算汇总金额 → 结算对象信息</li>'
            + '<li><strong>审核操作</strong>：单条审核 + 批量审核 → 通过（进入付款队列）/ 驳回（填写原因，还原对账状态）</li>'
            + '<li><strong>付款执行</strong>：审核通过后 → 出纳/财务在「已审核」Tab 中确认执行付款 → 付款方式（银行转账/第三方支付）→ 上传付款凭证 → 状态变更为「已付款」</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🗂️ 结算周期规则</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>周结 (T+7)</strong>：每周一汇总上周订单，7 个工作日内完成对账和打款</li>'
            + '<li><strong>半月结 (T+15)</strong>：每月 1 日和 16 日为结算节点，15 个工作日内完成</li>'
            + '<li><strong>月结 (T+30)</strong>：每月 1 日汇总上月订单，30 个工作日内完成</li>'
            + '<li><strong>自定义周期</strong>：特殊供应商/分销商可单独配置结算周期</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>🔍 筛选条件</strong>（settlement-center.html — 结算中心概览）</div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>结算类型</strong></td><td>Tab 切换</td><td>供应商结算 / 分销商结算 / 代理商结算</td></tr>'
            + '<tr><td><strong>结算单号</strong></td><td>文本搜索</td><td>精确或模糊匹配结算单号</td></tr>'
            + '<tr><td><strong>结算对象</strong></td><td>文本搜索</td><td>按供应商/分销商/代理商名称/ID 搜索</td></tr>'
            + '<tr><td><strong>状态</strong></td><td>下拉枚举</td><td>待对账 / 对账中 / 对账完成 / 待审核 / 审核通过 / 审核驳回 / 已付款 / 已回单</td></tr>'
            + '<tr><td><strong>日期范围</strong></td><td>日期区间</td><td>结算周期起止日期筛选</td></tr>'
            + '<tr><td><strong>操作按钮</strong></td><td>按钮组</td><td>生成结算单 / 查询 / 重置 / 导出</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📊 结算中心概览指标</strong>（settlement-center.html）</div>'
            + '<table class="ann-table"><thead><tr><th>指标卡片</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>待对账金额</strong></td><td>当前所有待对账结算单的总金额（¥）</td></tr>'
            + '<tr><td><strong>待审核金额</strong></td><td>已生成结算单等待审核的总金额（¥）</td></tr>'
            + '<tr><td><strong>待付款金额</strong></td><td>审核通过但尚未执行付款的总金额（¥）</td></tr>'
            + '<tr><td><strong>本月已结</strong></td><td>本月已完成付款的结算总金额（¥）</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📋 表格列</strong>（结算列表 — 各结算子页通用）</div>'
            + '<table class="ann-table"><thead><tr><th>列名</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>结算单号</strong></td><td>唯一标识，如 STL-20260501-001，code 标签展示</td></tr>'
            + '<tr><td><strong>结算对象</strong></td><td>供应商/分销商/代理商名称 + 编号</td></tr>'
            + '<tr><td><strong>结算周期</strong></td><td>结算的时间范围（起止日期）</td></tr>'
            + '<tr><td><strong>结算金额</strong></td><td>最终确认的结算金额（¥），加粗右对齐</td></tr>'
            + '<tr><td><strong>关联订单数</strong></td><td>该结算单包含的订单数量</td></tr>'
            + '<tr><td><strong>状态</strong></td><td><span class="ann-dot" style="background:#6B7280"></span>待对账 / <span class="ann-dot" style="background:#3B82F6"></span>对账中 / <span class="ann-dot" style="background:#059669"></span>对账完成 / <span class="ann-dot" style="background:#F59E0B"></span>待审核 / <span class="ann-dot" style="background:#059669"></span>审核通过 / <span class="ann-dot" style="background:#DC2626"></span>审核驳回 / <span class="ann-dot" style="background:#059669"></span>已付款 / <span class="ann-dot" style="background:#6B7280"></span>已回单</td></tr>'
            + '<tr><td><strong>生成时间</strong></td><td>结算单生成时间</td></tr>'
            + '<tr><td><strong>操作</strong></td><td>查看明细 / 审核（待审核状态）/ 执行付款（审核通过状态）/ 审核驳回（重新对账）/ 导出凭证</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📄 结算单明细</strong>（点击「查看明细」弹出）</div>'
            + '<table class="ann-table"><thead><tr><th>区块</th><th>内容</th></tr></thead><tbody>'
            + '<tr><td><strong>结算概览</strong></td><td>结算单号、结算对象、结算周期、结算总额、生成时间、当前状态</td></tr>'
            + '<tr><td><strong>订单明细</strong></td><td>关联订单列表：订单号、订单金额、退款金额（如有）、佣金金额、服务费、净结算额</td></tr>'
            + '<tr><td><strong>流水记录</strong></td><td>状态变更时间线：待对账 → 对账中 → 对账完成 → 待审核 → 审核通过 → 已付款 → 已回单</td></tr>'
            + '<tr><td><strong>付款信息</strong></td><td>付款金额、付款方式、付款账号、付款时间、付款凭证（文件）</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'module-payment-channels': {
      id: 34,
      title: '支付渠道',
      moduleName: '支付渠道',
      pages: 2,
      jLoop: 'J4',
      summary: '多渠道接入与配置管理，涵盖费率对比、路由权重、健康监控与渠道详情',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">支付渠道模块是平台<strong>多渠道支付接入的管理中心</strong>，负责第三方支付渠道的接入配置、费率管理、路由权重设定与实时健康监控。通过 payment-channels.html（渠道列表）和 payment-channel-detail.html（渠道详情）两个页面，实现一个平台统一对接支付宝/微信/Skrill/Razorpay 等全球 8+ 个国家的本地支付方式，降低支付接入成本。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J4 风控与交易</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">页面数量</span><span class="ann-kv-value">2 个功能页面：payment-channels.html（渠道列表）/ payment-channel-detail.html（渠道详情）</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心职责</span><span class="ann-kv-value">支付渠道接入配置 → 费率对比分析 → 路由权重设置 → 健康状态监控 → 异常渠道降权/熔断</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">支持渠道类型</span><span class="ann-kv-value">alipay / wechat / unionpay / card / bank / crypto / applepay / paypal 等</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>🔌 渠道接入规则</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>接入流程</strong>：新建渠道 → 填写基本信息（名称/类型/API密钥）→ 配置费率结构 → 绑定国家与币种 → 设置交易限额 → 启用</li>'
            + '<li><strong>多渠道对一</strong>：同一支付方式可绑定多个支付渠道，形成渠道池，由路由引擎按权重分配</li>'
            + '<li><strong>渠道类型</strong>：支持 8 种渠道类型 — 支付宝(alipay)/微信(wechat)/云闪付(unionpay)/银行卡(card)/银行转账(bank)/加密货币(crypto)/Apple Pay(applepay)/PayPal(paypal)</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>⚖️ 路由权重管理规则</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>权重机制</strong>：每个渠道设置 0-100 的路由权重，流量按「自身权重 / 总权重」的比例分配</li>'
            + '<li><strong>动态调整</strong>：权重支持在线实时调整，无需重启服务即时生效于支付路由决策引擎</li>'
            + '<li><strong>自动降权</strong>：渠道健康监控检测到成功率下降 / 响应时间升高 → 自动降低权重 → 减少流量分配 → 严重时触发熔断</li>'
            + '<li><strong>权重互斥</strong>：总权重为 0 或所有渠道不可用时 → 路由降级到默认渠道或拒绝交易</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🏥 渠道健康监控规则</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>监控指标</strong>：交易量（TPS）、支付成功率（%）、平均响应时间（ms）、异常率</li>'
            + '<li><strong>健康状态判定</strong>：<span class="ann-dot ann-dot-green"></span>健康（成功率≥95%且响应时间≤正常） / <span class="ann-dot ann-dot-orange"></span>警告（成功率80%-95%或响应时间偏高） / <span class="ann-dot ann-dot-red"></span>异常（成功率＜80%或连续超时）</li>'
            + '<li><strong>实时监控</strong>：仪表盘实时刷新各渠道健康指标数据，异常渠道高亮标记</li>'
            + '<li><strong>关联熔断</strong>：渠道健康异常 → 通知熔断模块（circuit-breaker）→ 自动提升该渠道警戒等级 → 必要时暂停流量分配</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>💰 费率管理规则</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>费用类型</strong>：固定费用 + 百分比费率，可配置阶梯费率（不同交易金额区间不同费率）</li>'
            + '<li><strong>结算周期</strong>：配置 T+N 结算周期（如 T+1/T+3/T+7），影响供应商/平台资金回笼节奏</li>'
            + '<li><strong>费率对比</strong>：渠道列表支持横向对比各渠道费率，辅助路由策略选择最低成本渠道</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>📋 渠道列表 — 表格列</strong>（payment-channels.html）</div>'
            + '<table class="ann-table"><thead><tr><th>列名</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>渠道信息</td><td>Icon + 名称 + 描述</td></tr>'
            + '<tr><td>API类型</td><td>支付网关接口分类</td></tr>'
            + '<tr><td>支持国家</td><td>全球 8+ 国家</td></tr>'
            + '<tr><td>支持币种</td><td>CNY/USD/EUR/JPY 等多币种</td></tr>'
            + '<tr><td>交易量</td><td>TPS（每秒交易量）</td></tr>'
            + '<tr><td>成功率</td><td>支付成功率百分比</td></tr>'
            + '<tr><td>响应时间</td><td>平均响应耗时(ms)</td></tr>'
            + '<tr><td>费率</td><td>渠道手续费率</td></tr>'
            + '<tr><td>结算周期</td><td>T+N 结算周期</td></tr>'
            + '<tr><td>健康状态</td><td>实时健康指标（健康/警告/异常）</td></tr>'
            + '<tr><td>路由权重</td><td>路由分配权重 (0-100)，支持在线调整</td></tr>'
            + '<tr><td>状态</td><td><span class="ann-dot ann-dot-green"></span>启用 / <span class="ann-dot ann-dot-red"></span>停用</td></tr>'
            + '<tr><td>操作</td><td>编辑 / 查看详情 / 启用/停用</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔍 渠道列表 — 筛选条件</strong></div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>搜索名称</td><td>文本搜索</td><td>按渠道名称模糊搜索</td></tr>'
            + '<tr><td>类型</td><td>下拉枚举</td><td>alipay/wechat/unionpay/card/bank/crypto/applepay/paypal</td></tr>'
            + '<tr><td>国家</td><td>下拉多选</td><td>按支持国家筛选</td></tr>'
            + '<tr><td>币种</td><td>下拉多选</td><td>按支持币种筛选</td></tr>'
            + '<tr><td>API类型</td><td>下拉枚举</td><td>支付网关接口分类</td></tr>'
            + '<tr><td>状态</td><td>下拉枚举</td><td>已启用 / 已停用</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>✏️ 渠道详情 — 表单字段</strong>（payment-channel-detail.html）</div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>必填</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>渠道编号</td><td>文本</td><td>自动</td><td>系统唯一标识</td></tr>'
            + '<tr><td>渠道名称</td><td>文本</td><td>*</td><td>如「支付宝-国际版」</td></tr>'
            + '<tr><td>渠道类型</td><td>下拉</td><td>*</td><td>alipay/wechat/card/bank/crypto 等</td></tr>'
            + '<tr><td>API密钥</td><td>密文</td><td>*</td><td>第三方支付渠道提供的API密钥</td></tr>'
            + '<tr><td>费率结构</td><td>多维配置</td><td>*</td><td>固定费用 + 百分比费率 + 阶梯费率</td></tr>'
            + '<tr><td>支持国家</td><td>多选</td><td>*</td><td>该渠道覆盖的国家/地区</td></tr>'
            + '<tr><td>支持币种</td><td>多选</td><td>*</td><td>该渠道支持的交易币种</td></tr>'
            + '<tr><td>交易限额</td><td>数值</td><td>-</td><td>单笔交易金额上限/下限</td></tr>'
            + '<tr><td>路由权重</td><td>数值</td><td>*</td><td>0-100，在线调整即时生效</td></tr>'
            + '<tr><td>结算周期</td><td>枚举</td><td>*</td><td>T+1 / T+3 / T+7 / T+15</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'module-payment-methods': {
      id: 35,
      title: '支付方式',
      moduleName: '支付方式',
      pages: 1,
      jLoop: 'J4',
      summary: '支付方式分类管理与渠道映射，定义用户端可见的支付方式菜单',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">支付方式模块是用户端<strong>支付方式选择菜单的中枢配置系统</strong>，负责定义用户在支付确认页面可见的支付方式分类，并通过与底层支付渠道的映射绑定实现「用户选择支付方式 → 系统路由到最佳渠道」的无缝衔接。一个支付方式（如「电子钱包」）可绑定多个支付渠道（如 GoPay/OVO/Dana），由路由引擎智能选择。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J4 风控与交易</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">页面数量</span><span class="ann-kv-value">1 个功能页面：payment-methods.html</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心职责</span><span class="ann-kv-value">支付方式分类定义 → 渠道绑定映射 → 用户端展示排序 → 按国家/币种动态可见</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">与支付渠道关系</span><span class="ann-kv-value">1:N — 一个支付方式可关联多个支付渠道（渠道池），由路由引擎按权重选择</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>📑 支付方式分类规则</strong></div>'
            + '<table class="ann-table"><thead><tr><th>分类</th><th>包含方式</th><th>适用场景</th><th>典型国家/地区</th></tr></thead><tbody>'
            + '<tr><td>银行卡</td><td>Credit Card / Debit Card</td><td>全球通用，最普遍的线上支付方式</td><td>全球</td></tr>'
            + '<tr><td>电子钱包</td><td>微信支付 / 支付宝 / GoPay / OVO / Dana / GrabPay / PayNow</td><td>亚洲地区主流，移动端使用率极高</td><td>中国 / 印尼 / 马来 / 新加坡 / 泰国</td></tr>'
            + '<tr><td>网银转账</td><td>Bank Transfer（VA虚拟账户）</td><td>印尼等国家，无银行卡用户的替代方式</td><td>印尼 / 菲律宾</td></tr>'
            + '<tr><td>加密货币</td><td>BTC / ETH / USDT</td><td>高额交易、跨境支付、匿名需求场景</td><td>全球</td></tr>'
            + '<tr><td>现金支付</td><td>便利店付款码（如 7-Eleven）</td><td>线下汇款型，服务无银行账户群体</td><td>印尼 / 泰国 / 墨西哥</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔗 渠道映射绑定规则</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>绑定关系</strong>：一个支付方式可绑定多个支付渠道（形成渠道池），一个渠道也可被多个支付方式引用</li>'
            + '<li><strong>动态展示</strong>：消费端支付页根据用户所选国家/币种<span class="ann-highlight">动态过滤</span>，仅展示该国/该币种可用的支付方式</li>'
            + '<li><strong>展示排序规则</strong>：支持设定支付方式在用户端的展示优先级，运营可手动调整排序以推广特定支付方式</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🌍 地区匹配规则</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>可见性规则</strong>：支付方式按「国家/地区 + 币种」双维度配置可见范围，用户切换国家/币种时实时重置可选方式</li>'
            + '<li><strong>兜底规则</strong>：当前地区无可支付方式时 → 降级到平台默认全球支付方式（银行卡/Visa/Mastercard）</li>'
            + '<li><strong>本地化优先</strong>：优先展示本地主流支付方式（如印尼优先 GoPay/OVO，中国优先微信/支付宝）</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>📋 支付方式列表 — 表格列</strong>（payment-methods.html）</div>'
            + '<table class="ann-table"><thead><tr><th>列名</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>方式名称</td><td>如「电子钱包」「银行卡」「银行转账」</td></tr>'
            + '<tr><td>分类</td><td>银行卡 / 电子钱包 / 网银转账 / 加密货币 / 现金支付</td></tr>'
            + '<tr><td>绑定渠道数</td><td>该支付方式关联的支付渠道数量</td></tr>'
            + '<tr><td>适用国家</td><td>该支付方式支持展示的国家/地区列表</td></tr>'
            + '<tr><td>适用币种</td><td>该支付方式支持的交易币种</td></tr>'
            + '<tr><td>展示排序</td><td>用户端支付页的排序权重，数字越小越靠前</td></tr>'
            + '<tr><td>状态</td><td><span class="ann-dot ann-dot-green"></span>启用 / <span class="ann-dot ann-dot-red"></span>禁用</td></tr>'
            + '<tr><td>操作</td><td>编辑 / 渠道绑定配置 / 启用/禁用</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>✏️ 新增/编辑支付方式 — 表单字段</strong></div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>必填</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>方式名称</td><td>文本</td><td>*</td><td>如「电子钱包」「银行卡」</td></tr>'
            + '<tr><td>分类</td><td>下拉枚举</td><td>*</td><td>银行卡 / 电子钱包 / 网银转账 / 加密货币 / 现金支付</td></tr>'
            + '<tr><td>绑定渠道</td><td>多选列表</td><td>*</td><td>从现有支付渠道池中勾选一个或多个</td></tr>'
            + '<tr><td>适用国家</td><td>多选</td><td>*</td><td>该方式在哪些国家可见</td></tr>'
            + '<tr><td>适用币种</td><td>多选</td><td>*</td><td>该方式支持的币种</td></tr>'
            + '<tr><td>展示排序</td><td>数值</td><td>*</td><td>数字越小越靠前，默认按创建时间排列</td></tr>'
            + '<tr><td>图标</td><td>上传</td><td>-</td><td>支付方式在用户端展示的 Icon 图标</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'module-payment-routing': {
      id: 36,
      title: '支付路由',
      moduleName: '支付路由',
      pages: 2,
      jLoop: 'J4',
      summary: '智能路由决策引擎——三级路由矩阵配置与实时监控，实现最低费率+最高成功率支付',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">支付路由是<strong>智能支付路由决策引擎</strong>，通过三级路由矩阵配置（商户 → 产品 → 渠道）实现<strong>最低费率 + 最高成功率</strong>的最优支付路径选择。实时监控路由决策效果，支持动态调整权重策略。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J4 风控与交易</span></span></div>'
        },
        {
          type: 'section',
          title: '路由总台 (payment-routing.html)',
          html: '<div class="ann-section-desc">收银台风格 · 三级路由矩阵 · 可视化配置</div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心架构</span><span class="ann-kv-value"><span class="ann-highlight">国家/地区 → 支付方式 → 支付渠道</span> 三级级联路由可视化配置</span></div>'
        },
        {
          type: 'section',
          title: '一级：国家/地区卡片',
          html: '<ul class="ann-md-ul">'
            + '<li><strong>布局</strong> — 收银台风格陈列，每张卡片代表一个国家/地区市场</li>'
            + '<li><strong>卡片内容</strong> — 国旗图标 + 国家名称 + 币种 + 支付方式数/渠道数/活跃路由数快速统计</li>'
            + '<li><strong>交互</strong> — 点击展开/折叠，展开后显示该国家下所有支付方式</li>'
            + '<li><strong>配置状态</strong> — <span class="ann-dot" style="background:#D97706"></span>待配置 / <span class="ann-dot" style="background:#059669"></span>已就绪</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '二级：支付方式卡片',
          html: '<ul class="ann-md-ul">'
            + '<li><strong>布局</strong> — 网格排列（auto-fill，最小 300px），每张卡片代表一种支付方式</li>'
            + '<li><strong>卡片内容</strong> — 品牌图标(支付宝/微信/PayPal/银联/Stripe/Visa/Mastercard/Crypto/GrabPay等) + 名称 + 类型标签 + 成功率/交易量统计</li>'
            + '<li><strong>交互</strong> — 点击展开/折叠，展开后显示该支付方式下绑定的所有支付渠道</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '三级：支付渠道卡片',
          html: '<ul class="ann-md-ul">'
            + '<li><strong>布局</strong> — 紧凑网格排列（auto-fill，最小 240px），每张卡片代表一个具体支付渠道</li>'
            + '<li><strong>卡片内容</strong> — 渠道名称 + 服务商 + 状态点(正常/警告/异常/禁用) + 指标(成功率/响应时间/费率/权重) + 操作(编辑/启用/停用)</li>'
            + '<li><strong>路由权重</strong> — 每渠道权重值，决定该渠道在路由决策中的分流比例，支持在线调整</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '搜索与筛选',
          html: '<ul class="ann-md-ul">'
            + '<li><strong>全局搜索</strong> — 支持搜索国家/地区、支付方式、渠道名称，实时过滤三级卡片</li>'
            + '<li><strong>状态筛选</strong> — 标签切换：全部 / 正常 / 异常 / 已禁用，快速定位问题渠道</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '右侧统计面板',
          html: '<ul class="ann-md-ul">'
            + '<li><strong>固定侧边栏</strong>（300px）— 汇总展示全局路由统计：国家数 / 支付方式数 / 渠道总数 / 活跃路由数 / 平均成功率</li>'
            + '<li><strong>渠道配置弹窗</strong> — 点击渠道编辑按钮打开，支持调整：权重 / 费率 / 单笔限额 / 日限额 / 启用停用状态</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '路由监控 (routing-monitor.html)',
          html: '<ul class="ann-md-ul">'
            + '<li><strong>分流比例</strong> — 各渠道实时的路由分配比例占比图表</li>'
            + '<li><strong>成功率对比</strong> — 各渠道成功率横向对比 + 趋势曲线</li>'
            + '<li><strong>响应时间</strong> — 各渠道平均响应时间对比</li>'
            + '<li><strong>实时流水</strong> — 每笔路由决策的详细追踪记录</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-kv-row"><span class="ann-kv-label">决策流程</span><span class="ann-kv-value">用户发起支付 → 匹配路由规则(金额/费率/成功率/地域) → <span class="ann-highlight">选中最优渠道</span> → 风控校验 → 发起支付</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">降级策略</span><span class="ann-kv-value">主渠道不可用时 → 自动 fallback 到次优渠道 → 保证支付成功率不中断</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">费率优化</span><span class="ann-kv-value">同等成功率下优先选择低费率渠道，降低支付成本</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">权重联动</span><span class="ann-kv-value">路由权重与渠道管理(payment-channels)联动，健康状态异常的渠道自动降权</span></div>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>🔍 筛选条件</strong>（payment-routing.html — 路由配置页）</div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>全局搜索</strong></td><td>文本搜索</td><td>支持搜索国家/地区、支付方式、渠道名称，实时过滤三级卡片</td></tr>'
            + '<tr><td><strong>状态筛选</strong></td><td>标签切换</td><td>全部 / 正常 / 异常 / 已禁用</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📋 三级路由矩阵字段</strong></div>'
            + '<table class="ann-table"><thead><tr><th>层级</th><th>字段</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td rowspan="3"><strong>一级：国家/地区</strong></td><td>国家名称</td><td>如 中国 / 美国 / 日本 等</td></tr>'
            + '<tr><td>支付方式数</td><td>该国家下已配置的支付方式数量</td></tr>'
            + '<tr><td>渠道总数</td><td>该国家下所有支付渠道合计</td></tr>'
            + '<tr><td rowspan="4"><strong>二级：支付方式</strong></td><td>方式名称</td><td>如 支付宝 / 微信支付 / PayPal / Stripe</td></tr>'
            + '<tr><td>渠道绑定数</td><td>该支付方式下绑定的渠道数量</td></tr>'
            + '<tr><td>路由状态</td><td><span class="ann-dot" style="background:#059669"></span>正常 / <span class="ann-dot" style="background:#F59E0B"></span>警告 / <span class="ann-dot" style="background:#DC2626"></span>异常</td></tr>'
            + '<tr><td>操作</td><td>展开/折叠 → 显示下属渠道列表</td></tr>'
            + '<tr><td rowspan="6"><strong>三级：支付渠道卡片</strong></td><td>渠道名称</td><td>具体渠道标识，如"支付宝-芝麻信用"</td></tr>'
            + '<tr><td>服务商</td><td>渠道服务商名称</td></tr>'
            + '<tr><td>状态</td><td><span class="ann-dot" style="background:#059669"></span>正常 / <span class="ann-dot" style="background:#F59E0B"></span>警告 / <span class="ann-dot" style="background:#DC2626"></span>异常 / <span class="ann-dot" style="background:#6B7280"></span>禁用</td></tr>'
            + '<tr><td>成功率</td><td>渠道历史成功率百分比</td></tr>'
            + '<tr><td>响应时间</td><td>平均响应耗时（ms）</td></tr>'
            + '<tr><td>路由权重</td><td>决定分流比例的权重值，支持在线调整</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📋 渠道配置弹窗字段</strong></div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>权重值</strong></td><td>数字</td><td>路由决策中的分流权重，0-100</td></tr>'
            + '<tr><td><strong>费率</strong></td><td>数字(%)</td><td>渠道手续费率</td></tr>'
            + '<tr><td><strong>单笔限额</strong></td><td>金额</td><td>单笔交易最大金额</td></tr>'
            + '<tr><td><strong>日限额</strong></td><td>金额</td><td>单日累计交易最大金额</td></tr>'
            + '<tr><td><strong>启用状态</strong></td><td>开关</td><td>启用/停用渠道</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📋 右侧统计面板指标</strong></div>'
            + '<table class="ann-table"><thead><tr><th>指标</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>国家数</td><td>已配置路由的国家/地区总数</td></tr>'
            + '<tr><td>支付方式数</td><td>所有支付方式合计数</td></tr>'
            + '<tr><td>渠道总数</td><td>所有支付渠道合计数</td></tr>'
            + '<tr><td>活跃路由数</td><td>当前生效的路由规则数</td></tr>'
            + '<tr><td>平均成功率</td><td>所有渠道加权平均成功率</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'module-payment-risk': {
      id: 37,
      title: '支付风控',
      moduleName: '支付风控',
      pages: 1,
      jLoop: 'J4',
      summary: '支付安全防护体系——限额管控、黑名单、风控策略配置，保障交易安全',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">支付风控模块是平台<strong>交易安全的最后一道防线</strong>，位于支付路由选定渠道之后、实际发起支付请求之前的拦截节点。通过单笔限额、日累计限额、风控策略规则组合、黑名单管理及异常交易检测等多层防护机制，系统化地识别和拦截欺诈交易、洗钱行为和高风险支付，保障平台与用户的资金安全。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J4 风控与交易</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">页面数量</span><span class="ann-kv-value">1 个功能页面：payment-risk.html</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心职责</span><span class="ann-kv-value">限额管控（单笔+日累计）→ 风控策略配置 → 黑名单管理 → 异常交易检测 → 与熔断系统联动</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">拦截位置</span><span class="ann-kv-value">支付路由选中渠道后 → <span class="ann-highlight">风控校验</span> → 通过才发起支付 / 拒绝则终止交易</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>🛡️ 风控规则体系</strong></div>'
            + '<table class="ann-table"><thead><tr><th>规则类型</th><th>配置项</th><th>触发条件</th><th>处理动作</th></tr></thead><tbody>'
            + '<tr><td><strong>单笔限额</strong></td><td>最大交易金额</td><td>支付金额 > 设定上限</td><td>拦截交易 → 提示「超出单笔限额」</td></tr>'
            + '<tr><td><strong>日累计限额</strong></td><td>单日累计支付上限</td><td>用户当日累计支付 > 设定上限</td><td>拦截交易 → 提示「已超今日限额」</td></tr>'
            + '<tr><td><strong>频次限制</strong></td><td>单位时间内交易次数</td><td>短时间内的交易次数 > 设定阈值</td><td>标记可疑 → 追加身份验证 → 严重则加入黑名单</td></tr>'
            + '<tr><td><strong>地域规则</strong></td><td>允许/禁止的IP区域</td><td>交易IP来自高风险地区</td><td>拦截 → 提示「当前地区不支持支付」</td></tr>'
            + '<tr><td><strong>黑名单</strong></td><td>用户ID / IP / 卡号</td><td>交易主体在黑名单中</td><td>直接拒绝交易，不发起支付请求</td></tr>'
            + '<tr><td><strong>异常模式检测</strong></td><td>规则组合引擎</td><td>短时高频 + 大额 + 异地 等多因子同时触发</td><td>加入观察名单 → 人工审核 → 确认风险后加黑名单</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📊 限额层级配置规则</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>三层级独立配置</strong>：支持按<strong>支付渠道</strong>（支付宝限额 ≠ 微信限额）/ 按<strong>用户等级</strong>（钻石会员限额 > 普通会员）/ 按<strong>地区</strong>（不同国家不同限额）三层级独立设置限额</li>'
            + '<li><strong>限额优先级</strong>：多层级限额同时命中时，取<strong>最小值</strong>（最严格限制生效）</li>'
            + '<li><strong>日累计重置</strong>：每日 00:00（平台时区）自动归零日累计计数器</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🚫 黑名单管理规则</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>添加方式</strong>：手动添加（输入用户ID/IP/卡号）/ 批量导入（Excel/CSV）/ 自动规则触发（异常检测命中后自动加入）</li>'
            + '<li><strong>黑名单范围</strong>：用户ID — 禁止该用户所有支付 / IP — 禁止该IP段所有支付 / 卡号 — 禁止该银行卡支付</li>'
            + '<li><strong>解禁流程</strong>：人工审核 → 确认无风险 → 从黑名单移除 → 该主体恢复正常支付权限</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>⚡ 与熔断系统联动规则</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>信息同步</strong>：风控检测到某渠道高频异常交易 → 实时通知熔断模块（circuit-breaker.html）→ 自动提升该渠道的警戒等级</li>'
            + '<li><strong>联动机制</strong>：风控拒绝率 > 阈值 + 熔断健康评分下降 → 该渠道权重自动降低 → 流量逐渐转移 → 极端情况完全熔断暂停</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>📋 风控规则列表 — 表格列</strong>（payment-risk.html）</div>'
            + '<table class="ann-table"><thead><tr><th>列名</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>规则名称</td><td>如「支付宝单笔限额」「印尼大额风控策略」</td></tr>'
            + '<tr><td>规则类型</td><td>单笔限额 / 日累计限额 / 频次限制 / 地域规则 / 组合策略</td></tr>'
            + '<tr><td>适用维度</td><td>渠道级 / 用户等级 / 地区级</td></tr>'
            + '<tr><td>触发条件</td><td>规则触发判定条件摘要</td></tr>'
            + '<tr><td>处理动作</td><td>拦截 / 追加验证 / 加入观察 / 加入黑名单</td></tr>'
            + '<tr><td>命中次数</td><td>该规则近期被触发的次数</td></tr>'
            + '<tr><td>状态</td><td><span class="ann-dot ann-dot-green"></span>启用 / <span class="ann-dot ann-dot-red"></span>停用</td></tr>'
            + '<tr><td>更新时间</td><td>规则最近一次修改时间</td></tr>'
            + '<tr><td>操作</td><td>编辑 / 启用/停用 / 删除</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>✏️ 新增/编辑风控规则 — 表单字段</strong></div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>必填</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>规则名称</td><td>文本</td><td>*</td><td>如「支付宝单笔RMB 50000限额」</td></tr>'
            + '<tr><td>规则类型</td><td>下拉枚举</td><td>*</td><td>单笔限额 / 日累计限额 / 频次限制 / 地域规则 / 组合策略</td></tr>'
            + '<tr><td>适用维度</td><td>单选</td><td>*</td><td>渠道级 / 用户等级 / 地区级</td></tr>'
            + '<tr><td>适用渠道</td><td>下拉</td><td>条件</td><td>为渠道级时选择目标支付渠道</td></tr>'
            + '<tr><td>适用等级</td><td>下拉</td><td>条件</td><td>为用户等级级时选择会员等级</td></tr>'
            + '<tr><td>适用国家</td><td>多选</td><td>条件</td><td>为地区级时选择目标国家/地区</td></tr>'
            + '<tr><td>阈值配置</td><td>数值+单位</td><td>*</td><td>如：单笔限额 50000 CNY / 日累计 200000 CNY / 频次 10次/时</td></tr>'
            + '<tr><td>处理动作</td><td>枚举</td><td>*</td><td>拦截交易 / 追加身份验证 / 加入观察名单 / 加入黑名单</td></tr>'
            + '<tr><td>状态</td><td>开关</td><td>*</td><td>启用 / 停用</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🚫 黑名单 — 表格列</strong></div>'
            + '<table class="ann-table"><thead><tr><th>列名</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>主体类型</td><td>用户ID / IP地址 / 银行卡号</td></tr>'
            + '<tr><td>主体标识</td><td>具体用户ID/IP/卡号</td></tr>'
            + '<tr><td>加入原因</td><td>手动添加 / 规则自动（显示触发规则）</td></tr>'
            + '<tr><td>加入时间</td><td>加入黑名单的时间</td></tr>'
            + '<tr><td>添加人</td><td>操作员或系统自动</td></tr>'
            + '<tr><td>操作</td><td>查看详情 / 移出黑名单</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'module-payment-promotions': {
      id: 38,
      title: '支付活动',
      moduleName: '支付活动',
      pages: 1,
      jLoop: 'J4',
      summary: '支付环节营销活动管理——满减、立减、折扣券配置，提升支付转化与客单价',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">支付活动模块是<strong>支付环节专属的营销工具箱</strong>，在用户进入支付确认页时自动匹配可享优惠，通过支付立减、满减、折扣和渠道优惠券等手段提升支付转化率与客单价。与商城营销活动（满减/秒杀/优惠券）互补但不冲突，支持叠加使用，自动计算最优优惠组合。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J4 风控与交易</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">页面数量</span><span class="ann-kv-value">1 个功能页面：payment-promotions.html</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心职责</span><span class="ann-kv-value">支付立减 / 满减 / 折扣券 / 渠道优惠券 — 支付环节专属营销活动全生命周期配置</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">触发时机</span><span class="ann-kv-value">用户进入支付确认页时<span class="ann-highlight">自动匹配</span>可享受的支付优惠，无需用户主动领取</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>🎁 活动类型与规则</strong></div>'
            + '<table class="ann-table"><thead><tr><th>活动类型</th><th>优惠方式</th><th>适用策略</th><th>典型场景</th></tr></thead><tbody>'
            + '<tr><td><strong>支付立减</strong></td><td>支付时直接立减 X 元</td><td>无门槛减免，首次支付免单</td><td>新用户首单立减 5 元，降低首次支付门槛</td></tr>'
            + '<tr><td><strong>支付满减</strong></td><td>支付满 X 元减 Y 元</td><td>提升客单价，促进凑单</td><td>满 100 减 10，满 200 减 30 阶梯满减</td></tr>'
            + '<tr><td><strong>支付折扣</strong></td><td>支付享 X 折</td><td>大促全场折扣，分类折扣</td><td>双11全场支付享 8 折，大额订单优惠明显</td></tr>'
            + '<tr><td><strong>渠道优惠券</strong></td><td>指定支付渠道专属券</td><td>引导用户采用低成本渠道</td><td>使用支付宝支付额外减 3 元，降低微信渠道手续费成本</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📐 叠加计算规则</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>可叠加来源</strong>：支付活动优惠 + 商城促销优惠（满减/秒杀/优惠券）可叠加使用，系统自动计算最优组合，确保用户享受到最大优惠</li>'
            + '<li><strong>叠加顺序</strong>：先计算商城促销优惠（商品级）→ 再计算支付活动优惠（支付级）→ 最终支付金额 = 商品总价 - 商城优惠 - 支付优惠</li>'
            + '<li><strong>互斥规则</strong>：同一订单同一支付活动类型仅匹配一个（如两个「支付满减」都满足条件，取优惠力度更大的）</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>💵 预算管控规则</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>总预算上限</strong>：每个活动设定总优惠预算金额，活动优惠累计发放达到预算上限时 → 活动自动下线 → 防止营销成本失控</li>'
            + '<li><strong>每日预算</strong>：可选配置每日预算上限，超出则当天暂停，次日恢复</li>'
            + '<li><strong>预警通知</strong>：预算消耗达 80% / 90% / 100% 时发送运营通知</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🎯 生效范围规则</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>多维度精细投放</strong>：支持按国家/区域 / 用户等级（钻石/金卡/银卡/普通）/ 新老用户（首单用户 vs 复购用户）/ 支付渠道 多维度控制活动可见范围</li>'
            + '<li><strong>时间控制</strong>：活动设定开始时间与结束时间，到期自动下线</li>'
            + '<li><strong>渠道限定</strong>：支持指定支付渠道专属优惠（如「支付宝支付专享立减」），引导用户选择低成本渠道完成支付</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>📋 支付活动列表 — 表格列</strong>（payment-promotions.html）</div>'
            + '<table class="ann-table"><thead><tr><th>列名</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>活动名称</td><td>如「新用户首单立减」「双11支付满减」</td></tr>'
            + '<tr><td>活动类型</td><td>支付立减 / 支付满减 / 支付折扣 / 渠道优惠券</td></tr>'
            + '<tr><td>优惠力度</td><td>如：立减5元 / 满100减10 / 8折</td></tr>'
            + '<tr><td>限定渠道</td><td>全部渠道 / 指定渠道（如：仅支付宝）</td></tr>'
            + '<tr><td>生效范围</td><td>全部用户 / 指定等级 / 新用户 / 指定国家</td></tr>'
            + '<tr><td>预算总额</td><td>活动总预算上限</td></tr>'
            + '<tr><td>已消耗</td><td>已发放优惠金额 / 预算总额（百分比）</td></tr>'
            + '<tr><td>生效时间</td><td>活动起止时间</td></tr>'
            + '<tr><td>状态</td><td><span class="ann-dot ann-dot-green"></span>进行中 / <span class="ann-dot ann-dot-orange"></span>即将开始 / <span class="ann-dot ann-dot-red"></span>已结束 / <span class="ann-dot ann-dot-red"></span>预算耗尽</td></tr>'
            + '<tr><td>操作</td><td>编辑 / 查看数据 / 手动下线</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>✏️ 新增/编辑支付活动 — 表单字段</strong></div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>必填</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>活动名称</td><td>文本</td><td>*</td><td>如「新用户首单立减5元」</td></tr>'
            + '<tr><td>活动类型</td><td>下拉枚举</td><td>*</td><td>支付立减 / 支付满减 / 支付折扣 / 渠道优惠券</td></tr>'
            + '<tr><td>优惠规则</td><td>复合配置</td><td>*</td><td>立减金额 / 满减门槛+减免金额 / 折扣率 / 券面额</td></tr>'
            + '<tr><td>限定渠道</td><td>多选</td><td>-</td><td>空=全部渠道；指定=仅选中渠道可用</td></tr>'
            + '<tr><td>生效范围-国家</td><td>多选</td><td>-</td><td>空=全球；指定=仅选中国家</td></tr>'
            + '<tr><td>生效范围-等级</td><td>多选</td><td>-</td><td>空=全部用户；指定=仅选中等级</td></tr>'
            + '<tr><td>新用户限定</td><td>开关</td><td>-</td><td>开=仅新用户（首单）可用</td></tr>'
            + '<tr><td>预算总额</td><td>数值</td><td>*</td><td>活动总优惠预算上限，超出自动下线</td></tr>'
            + '<tr><td>每日预算</td><td>数值</td><td>-</td><td>每日预算上限，超出当天暂停</td></tr>'
            + '<tr><td>开始时间</td><td>日期时间</td><td>*</td><td>活动生效起始时间</td></tr>'
            + '<tr><td>结束时间</td><td>日期时间</td><td>*</td><td>活动自动下线时间</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'module-circuit-breaker': {
      id: 12,
      title: '订单熔断机制',
      moduleName: '订单熔断机制',
      pages: 1,
      jLoop: 'J4',
      summary: '全局/按供应商订单熔断规则配置——当履约异常连续触发时自动暂停订单分配，防止异常扩散至全链路',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">支付风控（熔断机制）是<strong>订单履约链路的保护屏障</strong>，当供应商履约异常连续触发时自动暂停订单分配，防止异常扩散至全链路。支持<strong>全局级 / 供应商级</strong>两级熔断规则配置，配合自动冷却探测与手动恢复管理。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J4 风控与交易</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">页面数量</span><span class="ann-kv-value">1 个功能页面（双Tab）：circuit-breaker.html</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心职责</span><span class="ann-kv-value">熔断规则配置 → 自动/手动触发熔断 → 冷却探测 → 恢复管理 → 全流程日志追踪</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">双Tab结构</span><span class="ann-kv-value"><strong>熔断规则列表</strong>（规则配置+操作栏）+ <strong>熔断记录列表</strong>（历史事件+处理追踪）</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>🛡️ 熔断机制原理</strong></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心价值</span><span class="ann-kv-value">隔离故障节点 → 保护系统整体稳定性 → 提升订单履约成功率</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">触发原理</span><span class="ann-kv-value">实时监控订单履约指标（失败率/延迟/错误码/库存），任一指标超过设定<span class="ann-highlight">阈值</span>即在<span class="ann-highlight">统计窗口</span>内触发熔断</span></div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔄 熔断状态机（核心流转）</strong></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">完整流转</span><span class="ann-kv-value"><span class="ann-dot" style="background:#059669"></span>正常 → 指标超阈值 → <span class="ann-dot" style="background:#D97706"></span>预警 → <span class="ann-dot" style="background:#DC2626"></span>熔断（停止分配新订单）→ 冷却期 → <span class="ann-dot" style="background:#9333EA"></span>半开探测（少量试探请求）→ 探测通过 → <span class="ann-dot" style="background:#059669"></span>自动恢复 / 探测失败 → <span class="ann-dot" style="background:#DC2626"></span>重新熔断</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">恢复策略</span><span class="ann-kv-value"><strong>自动半开探测</strong>（成功率过半后恢复）/ <strong>自动全开探测</strong>（全量恢复）/ <strong>手动恢复</strong>（需运营人员介入）</span></div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📊 四种熔断指标类型</strong></div>'
            + '<table class="ann-table"><thead><tr><th>类型</th><th>颜色</th><th>说明</th><th>典型阈值</th></tr></thead><tbody>'
            + '<tr><td><strong>失败率 (fail)</strong></td><td><span class="ann-dot" style="background:#DC2626"></span>红色</td><td>订单失败比例超过阈值触发</td><td>≥20% / 5min</td></tr>'
            + '<tr><td><strong>延迟 (latency)</strong></td><td><span class="ann-dot" style="background:#D97706"></span>黄色</td><td>平均响应时间超过阈值触发</td><td>&gt;500ms</td></tr>'
            + '<tr><td><strong>错误码 (error)</strong></td><td><span class="ann-dot" style="background:#9333EA"></span>紫色</td><td>系统错误（5xx）比例超过阈值触发</td><td>&gt;50次 / 5min</td></tr>'
            + '<tr><td><strong>库存不足 (stock)</strong></td><td><span class="ann-dot" style="background:#2563EB"></span>蓝色</td><td>库存低于安全阈值触发熔断</td><td>&lt;安全阈值</td></tr>'
            + '</tbody></table>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>📊 统计卡片 — 规则Tab</strong></div>'
            + '<table class="ann-table"><thead><tr><th>指标</th><th>值</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>总规则数</td><td>16</td><td>全部熔断规则</td></tr>'
            + '<tr><td>已启用</td><td>12（75%）</td><td>当前生效的规则数</td></tr>'
            + '<tr><td>已禁用</td><td>4</td><td>暂停使用的规则</td></tr>'
            + '<tr><td>今日熔断次数</td><td>28</td><td>较昨日 -15.2%</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📊 统计卡片 — 记录Tab</strong></div>'
            + '<table class="ann-table"><thead><tr><th>指标</th><th>值</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>今日触发</td><td>28</td><td>自动 + 手动触发合计</td></tr>'
            + '<tr><td>自动恢复</td><td>22（78.6%）</td><td>系统自动恢复次数</td></tr>'
            + '<tr><td>手动恢复</td><td>3</td><td>运营介入处理</td></tr>'
            + '<tr><td>待恢复</td><td>3</td><td>需要关注处理</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔍 筛选条件</strong>（规则列表Tab）</div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>规则名称</strong> — 文本搜索</li>'
            + '<li><strong>启用状态</strong> — 全部 / 已启用 / 已禁用</li>'
            + '<li><strong>熔断类型</strong> — 失败率熔断 / 延迟熔断 / 错误码熔断 / 库存熔断</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📋 规则表格列</strong>（规则列表Tab）</div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>规则ID</strong></td><td>唯一标识，如 CB-001</td></tr>'
            + '<tr><td><strong>规则名称</strong></td><td>如"供应商失败率熔断"/"接口延迟熔断"</td></tr>'
            + '<tr><td><strong>状态</strong></td><td><span class="ann-dot" style="background:#059669"></span>已启用 / <span class="ann-dot" style="background:#6B7280"></span>已禁用</td></tr>'
            + '<tr><td><strong>熔断类型</strong></td><td><span class="ann-tag ann-tag-risk">失败率</span> / <span class="ann-tag ann-tag-risk">延迟</span> / <span class="ann-tag ann-tag-risk">错误码</span> / <span class="ann-tag ann-tag-risk">库存</span></td></tr>'
            + '<tr><td><strong>触发阈值</strong></td><td>如 ≥30% / 5min、&gt;500ms、&gt;50次</td></tr>'
            + '<tr><td><strong>冷却时间</strong></td><td>熔断后禁止新订单分配的持续时长</td></tr>'
            + '<tr><td><strong>作用域</strong></td><td>全部供应商 / 指定供应商</td></tr>'
            + '<tr><td><strong>操作</strong></td><td>查看详情 / 编辑 / 切换启用 / 恢复 / 删除</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📋 新增/编辑规则表单字段</strong></div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>必填</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>规则名称</td><td>文本</td><td>*</td><td>如"供应商失败率熔断"</td></tr>'
            + '<tr><td>熔断类型</td><td>下拉</td><td>*</td><td>失败率 / 延迟 / 错误码 / 库存</td></tr>'
            + '<tr><td>阈值条件</td><td>文本</td><td>*</td><td>如 ≥30% / &gt;500ms</td></tr>'
            + '<tr><td>冷却时间</td><td>下拉</td><td>*</td><td>1/3/5/10/15/20/30分钟 / 自动恢复</td></tr>'
            + '<tr><td>作用域</td><td>下拉</td><td>—</td><td>全部供应商 / 指定供应商</td></tr>'
            + '<tr><td>恢复策略</td><td>下拉</td><td>—</td><td>自动半开 / 自动全开 / 手动恢复</td></tr>'
            + '<tr><td>最小请求数</td><td>数字</td><td>—</td><td>默认50</td></tr>'
            + '<tr><td>启用状态</td><td>开关</td><td>—</td><td>默认开启</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📋 熔断记录表格列</strong>（记录列表Tab）</div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>记录ID</strong></td><td>唯一记录编号</td></tr>'
            + '<tr><td><strong>关联规则</strong></td><td>触发的熔断规则名称</td></tr>'
            + '<tr><td><strong>触发类型</strong></td><td>自动熔断 / 手动触发</td></tr>'
            + '<tr><td><strong>触发值</strong></td><td>实际指标数值</td></tr>'
            + '<tr><td><strong>处理结果</strong></td><td><span class="ann-dot" style="background:#059669"></span>已恢复 / <span class="ann-dot" style="background:#EA580C"></span>待恢复</td></tr>'
            + '<tr><td><strong>持续时长</strong></td><td>触发到恢复的持续时间</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>⚙️ 全局熔断配置</strong></div>'
            + '<table class="ann-table"><thead><tr><th>参数</th><td>默认值</td><th>说明</th></tr></thead><tbody>'
            + '<tr><td>响应超时阈值</td><td>5s</td><td>超时即计入延迟指标</td></tr>'
            + '<tr><td>失败率阈值</td><td>≥30%</td><td>默认失败率触发线</td></tr>'
            + '<tr><td>连续失败次数</td><td>3次</td><td>连续失败触发熔断</td></tr>'
            + '<tr><td>自动恢复时间</td><td>5/10/30min</td><td>可选恢复时间档位</td></tr>'
            + '<tr><td>半开探测间隔</td><td>5/15/30/60min</td><td>半开状态探测频率</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'module-mall-products': {
      id: 30,
      title: '商城商品管理',
      moduleName: '商城商品管理',
      pages: 1,
      jLoop: 'J2',
      summary: '自营商城商品上架、售价库存维护与SKU管理，从产品中心选品至商城展示的全链路',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">商城商品管理是<strong>自营商城的商品运营中心</strong>，负责从产品中心选品上架至商城展示的全链路管理。支持商城专属价格设定、库存同步与 SPU/SKU 编辑，与产品中心（API产品/常规产品）数据打通但独立运营。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J2 商城运营</span></span></div>'
        },
        {
          type: 'section',
          title: '页面结构',
          html: '<ul class="ann-md-ul">'
            + '<li><strong>统计卡片</strong> — 全部商品数 / 已上架 / 已下架 / 待同步</li>'
            + '<li><strong>筛选栏</strong> — 搜索（名称/SPU ID）+ 分类下拉 + 上架状态下拉 + 查询/重置</li>'
            + '<li><strong>操作栏</strong> — 批量上架 / 批量下架 / 同步商品信息 + 已选择计数</li>'
            + '<li><strong>表格列</strong> — 选择框 / 序号 / 国家区域 / 图片 / 商品名称 / SKU / 售价 / 库存 / 状态(已上架/已下架/待同步) / 操作</li>'
            + '<li><strong>新增弹窗</strong> — 商品名称 / SPU编码 / 分类 / 供应商 / 销售价格 / 库存数量</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-kv-row"><span class="ann-kv-label">选品上架</span><span class="ann-kv-value">从产品中心选择已审核通过的商品 → 设定商城专属售价和展示库存 → 上架至商城前台</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">价格体系</span><span class="ann-kv-value">商城售价独立于平台批发价/成本价，运营可按市场策略灵活定价</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">库存同步</span><span class="ann-kv-value">实时同步产品中心库存数据，<span class="ann-highlight">待同步状态</span>提示需手动刷新</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">批量操作</span><span class="ann-kv-value">支持批量上架/下架，选中商品后一键变更展示状态</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">多区域支持</span><span class="ann-kv-value">同一SPU下不同国家/区域的SKU独立管理售价与库存</span></div>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>商品名称</td><td>文本</td><td>最长80字，必填</td></tr>'
            + '<tr><td>SPU编码</td><td>文本</td><td>关联产品中心SPU，如 SPU-2026-00001</td></tr>'
            + '<tr><td>商品分类</td><td>下拉</td><td>话费充值/视频会员/音乐会员/游戏充值/数字权益</td></tr>'
            + '<tr><td>供应商</td><td>下拉</td><td>关联供应商列表</td></tr>'
            + '<tr><td>销售价格</td><td>数字</td><td>商城展示售价，必填</td></tr>'
            + '<tr><td>库存数量</td><td>数字</td><td>商城可售库存，同步自产品中心</td></tr>'
            + '<tr><td>状态</td><td>标签</td><td><span class="ann-dot" style="background:#059669"></span>已上架 / <span class="ann-dot" style="background:#DC2626"></span>已下架 / <span class="ann-dot" style="background:#2563EB"></span>待同步</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'module-mall-orders': {
      id: 31,
      title: '商城订单管理',
      moduleName: '商城订单管理',
      pages: 2,
      jLoop: 'J2',
      summary: '自营商城B2C订单全生命周期管理，涵盖全部订单查询、售后处理与订单详情追踪',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">商城订单管理是<strong>自营商城 B2C 订单的全生命周期管理中心</strong>，涵盖全部订单查询、发货处理、售后退款/退货/争议处理及订单详情追踪。面向 C 端消费者订单体系，与 B2B 分销订单（order-management）完全隔离。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J2 商城运营</span></span></div>'
        },
        {
          type: 'section',
          title: '页面结构 - 订单列表 (mall-orders.html)',
          html: '<ul class="ann-md-ul">'
            + '<li><strong>Tab结构</strong> — 全部订单 / 售后订单（双Tab独立管理）</li>'
            + '<li><strong>统计卡片</strong> — 今日订单 / 交易额 / 待发货 / 售后中</li>'
            + '<li><strong>筛选条件</strong> — 订单号/商品名 + 订单类型(普通/售后) + 支付方式 + 状态 + 日期范围</li>'
            + '<li><strong>表格列</strong> — 订单号 / 买家 / 商品信息(缩略图+名称) / 订单类型 / 金额 / 支付方式 / 状态 / 下单时间 / 操作</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '订单状态机',
          html: '<table class="ann-table"><thead><tr><th>状态</th><th>标识</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>已支付</td><td><span class="ann-dot" style="background:#059669"></span>paid</td><td>用户完成支付，等待处理</td></tr>'
            + '<tr><td>待发货</td><td><span class="ann-dot" style="background:#F59E0B"></span>pending</td><td>已支付待商家发货/交付</td></tr>'
            + '<tr><td>已发货</td><td><span class="ann-dot" style="background:#2563EB"></span>shipped</td><td>卡密已生成/虚拟商品已交付</td></tr>'
            + '<tr><td>处理中</td><td><span class="ann-dot" style="background:#8B5CF6"></span>processing</td><td>订单正在处理中</td></tr>'
            + '<tr><td>已完成</td><td><span class="ann-dot" style="background:#059669"></span>completed</td><td>交易成功完成</td></tr>'
            + '<tr><td>已取消</td><td><span class="ann-dot" style="background:#6B7280"></span>cancelled</td><td>用户或系统取消</td></tr>'
            + '<tr><td>退款中</td><td><span class="ann-dot" style="background:#F59E0B"></span>refunding</td><td>退款流程进行中</td></tr>'
            + '<tr><td>争议中</td><td><span class="ann-dot" style="background:#DC2626"></span>disputing</td><td>用户发起争议待处理</td></tr>'
            + '<tr><td>已退款</td><td><span class="ann-dot" style="background:#DC2626"></span>refunded</td><td>退款已完成</td></tr>'
            + '</tbody></table>'
        },
        {
          type: 'section',
          title: '订单详情结构 (mall-order-detail.html)',
          html: '<ul class="ann-md-ul">'
            + '<li><strong>订单信息区</strong> — 订单号、状态、类型、金额、下单/完成时间</li>'
            + '<li><strong>买家信息区</strong> — 用户ID、昵称、联系方式</li>'
            + '<li><strong>商品信息区</strong> — 商品名称、SKU规格、数量、单价</li>'
            + '<li><strong>支付信息区</strong> — 支付方式、支付时间、交易流水号</li>'
            + '<li><strong>物流/交付区</strong> — 交付方式、交付状态、卡密/凭证内容</li>'
            + '<li><strong>售后信息区</strong>（如有）— 售后类型、退款金额、处理进度时间线</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-kv-row"><span class="ann-kv-label">订单来源</span><span class="ann-kv-value">仅来自<span class="ann-highlight">消费者端(C端)</span>下单，区别于经营方(分销商)订单</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">交付方式</span><span class="ann-kv-value">虚拟商品自动交付（卡密/激活码），无需物流发货</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">售后处理</span><span class="ann-kv-value">售后订单Tab独立管理，含退款/退货/争议三种类型</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">争议规则</span><span class="ann-kv-value">虚拟商品一经交付不支持直接退款，需走「发起争议」流程由客服介入裁决</span></div>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>🔍 筛选条件</strong>（mall-orders.html — 订单列表）</div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>订单号/商品名</strong></td><td>文本搜索</td><td>模糊匹配订单编号或商品名称</td></tr>'
            + '<tr><td><strong>订单类型</strong></td><td>下拉枚举</td><td>全部 / 普通 / 售后</td></tr>'
            + '<tr><td><strong>支付方式</strong></td><td>下拉枚举</td><td>支付宝 / 微信支付 / 银联等</td></tr>'
            + '<tr><td><strong>订单状态</strong></td><td>下拉枚举</td><td>已支付 / 待发货 / 已发货 / 处理中 / 已完成 / 已取消 / 退款中 / 争议中 / 已退款</td></tr>'
            + '<tr><td><strong>日期范围</strong></td><td>日期选择器</td><td>下单时间范围筛选</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📋 表格列</strong>（mall-orders.html — 订单列表）</div>'
            + '<table class="ann-table"><thead><tr><th>列名</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>订单号</strong></td><td>唯一订单编号</td></tr>'
            + '<tr><td><strong>买家</strong></td><td>C端用户昵称或ID</td></tr>'
            + '<tr><td><strong>商品信息</strong></td><td>缩略图 + 商品名称</td></tr>'
            + '<tr><td><strong>订单类型</strong></td><td><span class="ann-tag" style="background:#3B82F6;color:#fff">普通</span> / <span class="ann-tag" style="background:#F59E0B;color:#fff">售后</span></td></tr>'
            + '<tr><td><strong>金额</strong></td><td>订单实付金额</td></tr>'
            + '<tr><td><strong>支付方式</strong></td><td>支付宝 / 微信支付 等</td></tr>'
            + '<tr><td><strong>状态</strong></td><td>颜色标签：已支付(绿)/待发货(橙)/已发货(蓝)/已完成(绿)/退款中(橙)/争议中(红)</td></tr>'
            + '<tr><td><strong>下单时间</strong></td><td>精确到秒的时间戳</td></tr>'
            + '<tr><td><strong>操作</strong></td><td>查看详情（跳转 mall-order-detail.html）</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📋 订单详情分区</strong>（mall-order-detail.html）</div>'
            + '<table class="ann-table"><thead><tr><th>分区</th><th>包含字段</th></tr></thead><tbody>'
            + '<tr><td><strong>订单信息区</strong></td><td>订单号、状态、类型、金额、下单/完成时间</td></tr>'
            + '<tr><td><strong>买家信息区</strong></td><td>用户ID、昵称、联系方式</td></tr>'
            + '<tr><td><strong>商品信息区</strong></td><td>商品名称、SKU规格、数量、单价</td></tr>'
            + '<tr><td><strong>支付信息区</strong></td><td>支付方式、支付时间、交易流水号</td></tr>'
            + '<tr><td><strong>物流/交付区</strong></td><td>交付方式、交付状态、卡密/凭证内容</td></tr>'
            + '<tr><td><strong>售后信息区</strong></td>（如有）<td>售后类型、退款金额、处理进度时间线</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'module-mall-home-config': {
      id: 32,
      title: '首页配置',
      moduleName: '首页配置',
      pages: 1,
      jLoop: 'J2',
      summary: '商城首页可视化布局配置，管理Banner轮播、推荐位、分类导航与专题活动模块',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">首页配置是<strong>消费者端商城首页的可视化装修工具</strong>，运营人员无需开发介入即可通过拖拽式模块化编辑器灵活调整首页布局。覆盖<strong>Banner轮播、推荐商品位、热销排行榜、分类导航、专题活动区</strong>五大核心模块的增删排序与内容配置，配置保存后即时生效于消费者端首页。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J2 商城运营</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">页面数量</span><span class="ann-kv-value">1 个功能页面：mall-home-config.html（首页配置）</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心职责</span><span class="ann-kv-value">Banner轮播管理 → 推荐商品位配置 → 热销排行设置 → 分类导航布局 → 专题活动模块配置 → 首页整体预览</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>📐 模块化布局引擎</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>拖拽排序</strong>：所有首页模块支持上下拖拽调整展示顺序 → 拖拽完成后自动保存新排序 → 支持模块展开/收起</li>'
            + '<li><strong>模块管理</strong>：支持新增/删除/启用/停用各模块 → 停用的模块在消费者端不展示但配置保留 → 可恢复启用</li>'
            + '<li><strong>预览模式</strong>：配置页面提供手机端模拟预览 → 实时查看消费者端首页效果</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🖼️ Banner 轮播区配置</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>图片上传</strong>：支持上传多张 Banner 图片（建议尺寸 750×350）→ 可设置每张 Banner 的跳转链接（商品详情页/活动页/分类页）</li>'
            + '<li><strong>轮播设置</strong>：自动轮播间隔（3秒/5秒/8秒，默认5秒）→ 轮播指示器样式 → 是否循环播放</li>'
            + '<li><strong>排序与启用</strong>：拖拽调整 Banner 展示顺序 → 单张 Banner 可启用/停用 → 停用的 Banner 不展示但保留配置</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>⭐ 推荐商品位配置</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>推荐方式</strong>：手动选择（从商品池手动挑选商品加入推荐位，支持拖拽排序）/ 自动推荐（按规则自动推荐，如「近30天销量TOP 20」「新品上市」「高评分商品」等规则）</li>'
            + '<li><strong>展示样式</strong>：支持大图模式（单列）、双列模式（瀑布流）、横滑模式（横向滑动）三种展示样式切换</li>'
            + '<li><strong>推荐标签</strong>：手动设置推荐位的标题和标签，如「为你推荐」「新品首发」「爆款热卖」</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔥 热销排行榜配置</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>排行规则</strong>：按销量排行 / 按销售额排行 / 按综合热度排行，默认按销量降序</li>'
            + '<li><strong>展示数量</strong>：可配置 TOP N（N=5/10/20），默认 TOP 10</li>'
            + '<li><strong>手动干预</strong>：支持手动调整排名顺序（上移/下移/置顶/移除），被手动调整的商品锁定位置，不受自动排序影响</li>'
            + '<li><strong>数据刷新</strong>：排行榜数据每日 0 点自动更新 / 也支持手动触发刷新</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🗂️ 分类导航模块配置</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>分类入口</strong>：从商品分类中选择展示哪些分类 → 自定义每个分类的图标（上传或从图标库选择）→ 拖拽调整展示顺序</li>'
            + '<li><strong>展示形式</strong>：圆形图标 + 分类名称 / 方形卡片 + 分类名称，默认圆形图标模式</li>'
            + '<li><strong>排序规则</strong>：支持手动排序 + 按商品数量自动排序 → 建议高频分类排前面</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🎯 专题活动区配置</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>活动关联</strong>：与营销活动（mall-promotion.html）联动 → 选择已上线的营销活动作为入口 → 配置活动入口图片和标题</li>'
            + '<li><strong>自动管理</strong>：活动结束后自动隐藏入口 → 活动被手动下线后同步隐藏 → 无需运营手动清理</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>⚡ 生效与版本管理</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>即时生效</strong>：配置保存后即时生效于消费者端首页 → 无需发布审核流程 → 支持热更新</li>'
            + '<li><strong>快照管理</strong>：每次保存时自动生成配置快照 → 支持回滚至任意历史快照 → 防止误操作影响线上体验 → 快照列表展示保存时间与操作人</li>'
            + '<li><strong>灰度发布</strong>：支持按用户百分比灰度发布新首页配置（如先对 10% 用户生效，确认无问题后全量发布）</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>📋 首页模块配置字段</strong></div>'
            + '<table class="ann-table"><thead><tr><th>模块</th><th>配置字段</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td rowspan="3"><strong>Banner 轮播</strong></td><td>图片</td><td>Banner 图片上传（建议 750×350，jpg/png/webp，≤500KB）</td></tr>'
            + '<tr><td>跳转链接</td><td>点击 Banner 后的跳转地址（商品详情/活动页/分类页/自定义URL）</td></tr>'
            + '<tr><td>轮播间隔</td><td>自动切换间隔秒数（3/5/8秒），默认5秒</td></tr>'
            + '<tr><td rowspan="2"><strong>推荐商品位</strong></td><td>推荐方式</td><td>手动选择 / 自动规则（如销量TOP N、新品上市等）</td></tr>'
            + '<tr><td>展示样式</td><td>大图模式 / 双列瀑布流 / 横滑模式</td></tr>'
            + '<tr><td rowspan="2"><strong>热销排行榜</strong></td><td>排行规则</td><td>按销量 / 按销售额 / 按综合热度，默认按销量降序</td></tr>'
            + '<tr><td>展示数量</td><td>TOP N，默认10，可设置5/10/20</td></tr>'
            + '<tr><td rowspan="2"><strong>分类导航</strong></td><td>分类入口</td><td>从商品分类树选择展示哪些一级/二级分类</td></tr>'
            + '<tr><td>展示形式</td><td>圆形图标 + 名称 / 方形卡片 + 名称，默认圆形</td></tr>'
            + '<tr><td rowspan="2"><strong>专题活动区</strong></td><td>关联活动</td><td>选择已上线的营销活动（来自 mall-promotion）</td></tr>'
            + '<tr><td>入口图片</td><td>活动入口展示图片，建议 750×200</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📊 版本快照列表字段</strong></div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>快照编号</strong></td><td>版本号 v1.0 / v1.1 / v1.2，code 标签展示</td></tr>'
            + '<tr><td><strong>保存时间</strong></td><td>该快照的生成时间</td></tr>'
            + '<tr><td><strong>操作人</strong></td><td>保存该快照的操作员名称</td></tr>'
            + '<tr><td><strong>状态</strong></td><td><span class="ann-dot" style="background:#059669"></span>当前生效 / 历史版本</td></tr>'
            + '<tr><td><strong>操作</strong></td><td>预览快照 / 回滚至此版本</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'module-mall-promotion': {
      id: 33,
      title: '营销活动',
      moduleName: '营销活动',
      pages: 1,
      jLoop: 'J2',
      summary: '商城促销活动全矩阵管理，涵盖满减、折扣、秒杀、优惠券等营销工具的创建与管控',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">营销活动是<strong>消费者端商城促销活动的管理中心</strong>，支持<strong>满减活动、限时折扣、秒杀活动、优惠券发放</strong>四大核心营销工具的全生命周期管理。从创建、规则配置、审核、上线、实时监控到活动结束归档，为商城运营提供完整的促销能力支撑。同时与首页配置（专题活动区）和支付活动联动，形成平台级别的营销矩阵。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J2 商城运营</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">页面数量</span><span class="ann-kv-value">1 个功能页面：mall-promotion.html（营销活动管理）</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心职责</span><span class="ann-kv-value">满减活动 / 限时折扣 / 秒杀活动 / 优惠券发放 → 创建 → 规则配置 → 审核 → 上线 → 监控 → 结束归档全流程</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">联动模块</span><span class="ann-kv-value">首页配置（专题活动区入口同步）、支付活动（叠加规则协同）</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>📊 活动类型矩阵</strong></div>'
            + '<table class="ann-table"><thead><tr><th>活动类型</th><th>优惠方式</th><th>适用商品</th><th>典型场景</th></tr></thead><tbody>'
            + '<tr><td><strong>满减活动</strong></td><td>满 X 元减 Y 元 / 满 X 件减 Y 元</td><td>全店 / 指定分类 / 指定商品</td><td>提升客单价，刺激凑单行为</td></tr>'
            + '<tr><td><strong>限时折扣</strong></td><td>固定折扣率（X折 / 直降Y元）</td><td>全店 / 指定分类 / 指定商品</td><td>清仓促销 / 新品推广 / 节日大促</td></tr>'
            + '<tr><td><strong>秒杀活动</strong></td><td>超低价限量抢购（固定秒杀价）</td><td>指定商品（单品/多品）</td><td>引流爆款，制造紧迫感，提升店铺热度</td></tr>'
            + '<tr><td><strong>优惠券</strong></td><td>满减券 / 折扣券 / 无门槛券 / 商品券</td><td>全店 / 指定分类 / 指定商品</td><td>用户留存 / 复购促进 / 新用户转化</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔄 活动全生命周期</strong></div>'
            + '<table class="ann-table"><thead><tr><th>状态</th><th>颜色</th><th>说明</th><th>可执行操作</th></tr></thead><tbody>'
            + '<tr><td><strong>草稿</strong></td><td><span class="ann-dot" style="background:#6B7280"></span>灰色</td><td>活动创建中，尚未提交审核</td><td>编辑 / 删除 / 提交审核</td></tr>'
            + '<tr><td><strong>待审核</strong></td><td><span class="ann-dot" style="background:#3B82F6"></span>蓝色</td><td>已提交审核，等待管理员审批</td><td>撤回 / 查看</td></tr>'
            + '<tr><td><strong>待开始</strong></td><td><span class="ann-dot" style="background:#F59E0B"></span>橙色</td><td>审核通过，等待活动开始时间到达</td><td>编辑时间 / 手动下线 / 查看</td></tr>'
            + '<tr><td><strong>进行中</strong></td><td><span class="ann-dot" style="background:#059669"></span>绿色</td><td>活动时间范围内，用户可正常参与</td><td>查看监控 / 手动结束</td></tr>'
            + '<tr><td><strong>已结束</strong></td><td><span class="ann-dot" style="background:#6B7280"></span>灰色</td><td>活动到期或手动结束，自动归档</td><td>查看数据 / 复制创建 / 导出</td></tr>'
            + '<tr><td><strong>已驳回</strong></td><td><span class="ann-dot" style="background:#DC2626"></span>红色</td><td>审核未通过，需修改后重新提交</td><td>查看驳回原因 / 编辑 / 重新提交</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>⚙️ 活动创建流程</strong></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">完整链路</span><span class="ann-kv-value">选择活动类型 → 设置活动名称与描述 → 设置活动时间（开始时间/结束时间）→ 选择适用商品范围 → 配置优惠规则（满减门槛/折扣率/秒杀价格/券面额）→ 设置库存与用户限制 → 提交审核 → 审核通过 → 到达开始时间自动上线 → 到达结束时间自动下线</span></div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔗 叠加规则（核心业务逻辑）</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>同类型互斥</strong>：同一笔订单中多个同类型促销（如两个满减活动 + 两个折扣活动），系统自动选择对用户<strong>最优</strong>的一个生效，其余不生效</li>'
            + '<li><strong>跨类型叠加</strong>：不同类型促销可叠加，如「满减 + 优惠券」或「满减 + 支付立减活动」→ 叠加顺序：先计算商城促销优惠 → 再计算支付活动优惠</li>'
            + '<li><strong>支付活动叠加</strong>：商城促销优惠后的金额，可继续享受支付渠道的支付立减/支付满减活动（详见支付活动模块 [38]）</li>'
            + '<li><strong>秒杀活动特例</strong>：秒杀活动不与其他同类型促销叠加，但可与支付活动叠加</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🛡️ 防风险机制</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>库存控制</strong>：秒杀/限时折扣需设置活动专属库存 → 活动库存与商品普通库存独立 → 活动库存售罄后自动下线 → 超卖时系统拒绝新订单</li>'
            + '<li><strong>用户限制</strong>：每人限购数量（如每人限购 1 件）/ 每人限参与次数（如活动期间每人限参加 1 次）/ 同一设备/同一 IP 限制 — 防止薅羊毛和恶意刷单</li>'
            + '<li><strong>风控联动</strong>：秒杀/超低价活动触发支付风控规则（详见支付风控模块 [37]）→ 异常订单自动拦截 → 人工审核确认</li>'
            + '<li><strong>预算控制</strong>：活动可设置总预算上限 → 优惠总金额达预算上限后自动终止活动 → 防止运营配置失误导致超额亏损</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🏠 首页联动</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>自动同步</strong>：进行中的活动自动同步至首页配置（mall-home-config）专题活动区 → 运营可选择是否在首页展示</li>'
            + '<li><strong>自动清理</strong>：活动结束后自动从首页专题活动区移除入口 → 无需运营手动管理</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>🔍 筛选条件</strong>（mall-promotion.html — 营销活动列表）</div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>活动名称</strong></td><td>文本搜索</td><td>模糊匹配活动名称</td></tr>'
            + '<tr><td><strong>活动类型</strong></td><td>下拉枚举</td><td>满减 / 折扣 / 秒杀 / 优惠券</td></tr>'
            + '<tr><td><strong>状态</strong></td><td>下拉枚举</td><td>草稿 / 待审核 / 待开始 / 进行中 / 已结束 / 已驳回</td></tr>'
            + '<tr><td><strong>时间范围</strong></td><td>日期区间</td><td>按活动时间筛选</td></tr>'
            + '<tr><td><strong>操作按钮</strong></td><td>按钮组</td><td>新建活动 / 查询 / 重置 / 批量审核 / 导出</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📋 表格列</strong>（营销活动列表）</div>'
            + '<table class="ann-table"><thead><tr><th>列名</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>活动名称</strong></td><td>营销活动的展示名称，如「618年中大促-全店满减」</td></tr>'
            + '<tr><td><strong>活动类型</strong></td><td><span class="ann-tag" style="background:#F59E0B;color:#fff">满减</span> / <span class="ann-tag" style="background:#DC2626;color:#fff">折扣</span> / <span class="ann-tag" style="background:#7C3AED;color:#fff">秒杀</span> / <span class="ann-tag" style="background:#3B82F6;color:#fff">优惠券</span></td></tr>'
            + '<tr><td><strong>优惠规则</strong></td><td>满X减Y / X折 / 秒杀价¥X / 满X减Y券，Hover 显示完整规则</td></tr>'
            + '<tr><td><strong>适用商品</strong></td><td>全店 / 指定品类 / 指定商品（N个），Hover 显示具体商品/分类</td></tr>'
            + '<tr><td><strong>活动时间</strong></td><td>开始时间 ~ 结束时间</td></tr>'
            + '<tr><td><strong>库存/预算</strong></td><td>活动已消耗 / 总库存 或 已优惠金额 / 总预算</td></tr>'
            + '<tr><td><strong>状态</strong></td><td><span class="ann-dot" style="background:#6B7280"></span>草稿 / <span class="ann-dot" style="background:#3B82F6"></span>待审核 / <span class="ann-dot" style="background:#F59E0B"></span>待开始 / <span class="ann-dot" style="background:#059669"></span>进行中 / <span class="ann-dot" style="background:#6B7280"></span>已结束 / <span class="ann-dot" style="background:#DC2626"></span>已驳回</td></tr>'
            + '<tr><td><strong>操作</strong></td><td>查看详情 / 编辑（草稿/已驳回）/ 提交审核（草稿）/ 手动结束（进行中）/ 复制创建（已结束）/ 查看数据 / 导出</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📝 活动创建/编辑表单字段</strong></div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>必填</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>活动类型</strong></td><td>✅</td><td>下拉枚举</td><td>满减 / 折扣 / 秒杀 / 优惠券（创建时选定后不可更改）</td></tr>'
            + '<tr><td><strong>活动名称</strong></td><td>✅</td><td>文本</td><td>如「618年中大促-全店满减」，消费者端可见</td></tr>'
            + '<tr><td><strong>活动说明</strong></td><td>选填</td><td>文本域</td><td>内部运营备注，消费者端不可见</td></tr>'
            + '<tr><td><strong>活动时间</strong></td><td>✅</td><td>日期时间选择</td><td>开始时间 ~ 结束时间，精确到分钟</td></tr>'
            + '<tr><td><strong>优惠规则</strong></td><td>✅</td><td>动态表单</td><td>按活动类型不同 — 满减：满XX元减XX元 + 阶梯配置 / 折扣：X折（如8折）/ 秒杀：秒杀价 ¥XX / 优惠券：券类型 + 面额 + 使用门槛</td></tr>'
            + '<tr><td><strong>适用商品</strong></td><td>✅</td><td>选择器</td><td>全店 / 指定分类（多选）/ 指定商品（多选搜索）</td></tr>'
            + '<tr><td><strong>活动库存</strong></td><td>✅(秒杀/折扣)</td><td>数字</td><td>仅秒杀/限时折扣需要，设置活动专属库存总量</td></tr>'
            + '<tr><td><strong>预算上限</strong></td><td>选填</td><td>金额</td><td>优惠总额达上限后自动终止活动（¥）</td></tr>'
            + '<tr><td><strong>每人限购</strong></td><td>选填</td><td>数字</td><td>每人限购件数（如 1 件），0 表示不限</td></tr>'
            + '<tr><td><strong>每人限次</strong></td><td>选填</td><td>数字</td><td>每人限参与次数（如 1 次），0 表示不限</td></tr>'
            + '<tr><td><strong>首页展示</strong></td><td>选填</td><td>Toggle</td><td>是否同步至首页专题活动区展示</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'module-merchant': {
      id: 14,
      title: '商户管理',
      moduleName: '商户管理',
      pages: 4,
      jLoop: 'J2',
      summary: '商户入驻管理、API 接入、产品授权与订单管理，支撑 B2B 商户分销渠道',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">商户管理是<strong>B端客户（商户）的全生命周期管理中心</strong>，覆盖商户入驻审核、API接入、产品授权、订单管理四大核心能力。商户是平台的重要销售渠道——通过API接入平台商品，在自己的销售渠道中分销。与分销商的区别在于：商户使用API接入下单，不参与分销活动体系（M1-M5），属于独立的B2B渠道。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J2 商城运营</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">页面数量</span><span class="ann-kv-value">4 个功能页面：merchant-management.html（商户列表）/ merchant-orders.html（商户订单）/ merchant-order-detail.html（订单详情）/ merchant-product-auth.html（产品授权矩阵）</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心职责</span><span class="ann-kv-value">商户入驻审核 → 商户信息管理 → API接入授权 → 产品授权矩阵 → 商户订单查询 → 订单详情查看</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">在途位置</span><span class="ann-kv-value"><span class="ann-highlight">商户入驻(J2)</span> → API接入配置 → 产品授权 → 自主下单采购 → 订单履约(J5) → 结算对账(J6)</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>🏪 商户定位与渠道区分</strong></div>'
            + '<table class="ann-table"><thead><tr><th>维度</th><th>商户</th><th>分销商</th></tr></thead><tbody>'
            + '<tr><td><strong>下单方式</strong></td><td>通过 API 接口程序化对接下单</td><td>通过分销商城/分销工具手动或半自动下单</td></tr>'
            + '<tr><td><strong>功能体系</strong></td><td>仅商品采购与订单查询</td><td>M1-M5完整功能体系（采购/营销/客户管理/数据分析/财务管理）</td></tr>'
            + '<tr><td><strong>营销参与</strong></td><td>不参与分销活动体系</td><td>可参与秒杀/抽奖/优惠券等分销工具活动</td></tr>'
            + '<tr><td><strong>结算方式</strong></td><td>按API调用量+订单量组合结算</td><td>按订单逐笔结算/按周期汇总，含佣金分成</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔐 商户入驻与API接入流程</strong>（merchant-management.html）</div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>Step 1 — 商户入驻</strong>：商户提交企业信息（名称/联系人/电话/邮箱/营业执照）→ 管理员审核 → 通过后生成商户编号，状态=「正常」；拒绝则填写拒绝原因后状态=「已拒绝」</li>'
            + '<li><strong>Step 2 — API接入开通</strong>：审核通过后 → 管理员为商户生成 API Key 和 Secret → 商户获取凭证 → 配置 API Endpoint（回调地址）→ 接口联调测试 → 连接成功</li>'
            + '<li><strong>Step 3 — 产品授权</strong>：管理员在merchant-product-auth.html中配置该商户的可见商品范围（按分类/SPU/SKU三级粒度）→ 商户通过API获取授权内商品列表</li>'
            + '<li><strong>Step 4 — 商户下单</strong>：商户通过API下单 → 支付路由引擎匹配最优支付渠道 → 支付成功 → 分配引擎分配供应商履约 → 订单状态实时回写</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔗 生命周期状态流转</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>状态链路</strong>：<span class="ann-dot ann-dot-orange"></span>待审核 → <span class="ann-dot ann-dot-green"></span>正常 → <span class="ann-dot ann-dot-orange"></span>暂停 → <span class="ann-dot ann-dot-red"></span>冻结/关闭</li>'
            + '<li><strong>暂停触发</strong>：管理员手动暂停（如商户违规/欠款）→ 商户API接口暂时不可用 → 不接收新订单，历史订单正常履约</li>'
            + '<li><strong>冻结/关闭</strong>：管理员冻结（如严重违规/终止合作）→ 商户API接口永久关闭 → 所有在途订单完成履约后结算 → 账号不可恢复</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🎫 产品授权规则</strong>（merchant-product-auth.html）</div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>授权矩阵</strong>：以商户为行、商品为列的二维矩阵视图，直观展示每个商户可见的商品范围</li>'
            + '<li><strong>授权粒度</strong>：三级粒度——按商品分类（如仅开放「话费充值」）、按SPU（如指定「Spotify Premium」）、按SKU（指定特定规格）</li>'
            + '<li><strong>默认规则</strong>：新商户默认「无授权」，需管理员手动授权后方可通过API获取商品数据</li>'
            + '<li><strong>授权变更</strong>：新增/撤销授权 → 实时生效 → 商户API端商品列表即时更新</li>'
            + '<li><strong>批量操作</strong>：勾选多个商户 → 批量分配/撤销商品授权 → 一键更新授权矩阵</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📦 商户订单管理</strong>（merchant-orders.html → merchant-order-detail.html）</div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>订单查询</strong>：按商户名称/ID筛选 → 查看该商户所有订单（订单号/商品/金额/状态/下单时间）→ 支持按日期范围/订单状态进一步筛选</li>'
            + '<li><strong>订单详情</strong>：点击订单 → 完整展示订单信息（订单编号/商户信息/商品明细/金额明细/履约状态/结算状态/操作日志）</li>'
            + '<li><strong>状态同步</strong>：商户订单状态与订单管理模块（order-management.html）实时同步，同一订单在两端查看状态一致</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>📊 商户列表 — 统计卡片</strong>（merchant-management.html）</div>'
            + '<table class="ann-table"><thead><tr><th>指标</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>总商户数</td><td>平台注册商户总量</td></tr>'
            + '<tr><td>正常商户</td><td>已审核通过且状态正常的商户数</td></tr>'
            + '<tr><td>待审核</td><td>提交入驻申请待管理员审核的商户数</td></tr>'
            + '<tr><td>已冻结</td><td>被冻结/暂停的商户数</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔍 筛选条件</strong></div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>商户名称/ID</td><td>文本搜索</td><td>模糊匹配商户名称或商户编号</td></tr>'
            + '<tr><td>状态</td><td>下拉枚举</td><td>全部 / 正常 / 待审核 / 暂停 / 冻结</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📋 表格列</strong>（merchant-management.html）</div>'
            + '<table class="ann-table"><thead><tr><th>列名</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>商户编号</td><td>系统自动生成的唯一标识</td></tr>'
            + '<tr><td>商户名称</td><td>企业名称</td></tr>'
            + '<tr><td>联系人</td><td>商户联系人姓名</td></tr>'
            + '<tr><td>联系电话</td><td>商户联系电话</td></tr>'
            + '<tr><td>累计交易额</td><td>历史交易总金额</td></tr>'
            + '<tr><td>状态</td><td>正常 / 待审核 / 暂停 / 冻结，带颜色标识</td></tr>'
            + '<tr><td>注册时间</td><td>商户入驻申请提交时间</td></tr>'
            + '<tr><td>操作</td><td>查看（详情弹窗）/ 编辑 / 审核（待审核态）/ 冻结/解冻 / 产品授权（进入授权矩阵）</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>✏️ 新增商户表单字段</strong></div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>必填</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>商户名称</td><td>文本</td><td>*</td><td>企业名称</td></tr>'
            + '<tr><td>联系人</td><td>文本</td><td>*</td><td>商户联系人姓名</td></tr>'
            + '<tr><td>联系电话</td><td>文本</td><td>*</td><td>商户联系电话</td></tr>'
            + '<tr><td>邮箱</td><td>文本</td><td>-</td><td>联系邮箱</td></tr>'
            + '<tr><td>营业执照</td><td>文件上传</td><td>*</td><td>营业执照扫描件</td></tr>'
            + '<tr><td>API Key</td><td>文本</td><td>自动</td><td>审核通过后系统自动生成，商户用于API接口鉴权</td></tr>'
            + '<tr><td>API Endpoint</td><td>URL</td><td>-</td><td>商户回调地址，用于订单状态回写通知</td></tr>'
            + '<tr><td>地址</td><td>文本</td><td>-</td><td>企业注册地址</td></tr>'
            + '<tr><td>备注</td><td>文本区</td><td>-</td><td>管理员备注</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'module-member': {
      id: 15,
      title: '会员管理',
      moduleName: '会员管理',
      pages: 2,
      jLoop: 'J2',
      summary: '商城会员信息管理与等级积分体系，支撑消费者画像与精准营销',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">会员管理是<strong>C端消费者的等级与积分运营中心</strong>，通过 member-list.html 和 member-levels.html 两个页面实现对商城会员的全生命周期管理。核心围绕「会员列表查询」和「等级积分体系配置」两大能力，支撑消费者画像构建与精准营销策略落地。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J2 商城运营</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">页面数量</span><span class="ann-kv-value">2 个功能页面：member-list.html（会员列表）/ member-levels.html（等级配置）</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心职责</span><span class="ann-kv-value">会员信息查询 → 会员画像分析 → 等级升降级规则配置 → 积分规则设置 → 权益体系管理</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>🏅 等级体系规则</strong></div>'
            + '<table class="ann-table"><thead><tr><th>等级</th><th>消费门槛</th><th>核心权益</th></tr></thead><tbody>'
            + '<tr><td><span class="ann-dot" style="background:#D4AF37"></span><strong>钻石会员</strong></td><td>年消费 ≥ ¥50,000</td><td>8折优惠 / 每月专属礼包 / 优先客服 / 免运费 / 专属活动</td></tr>'
            + '<tr><td><span class="ann-dot" style="background:#FFD700"></span><strong>金卡会员</strong></td><td>年消费 ≥ ¥10,000</td><td>9折优惠 / 生日礼包 / 优先客服 / 免运费</td></tr>'
            + '<tr><td><span class="ann-dot" style="background:#C0C0C0"></span><strong>银卡会员</strong></td><td>年消费 ≥ ¥1,000</td><td>9.5折优惠 / 积分加速（1.2倍）</td></tr>'
            + '<tr><td><span class="ann-dot" style="background:#8B7355"></span><strong>普通会员</strong></td><td>注册即享</td><td>基础积分（¥1=1分）/ 新人专享券</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📐 升降级规则</strong>（核心规则引擎）</div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>升级规则</strong>：基于<strong>滚动12个月累计消费金额</strong>自动判定——累计达标即自动升级，不等待周期结束；升级后保留当前积分，积分不清零</li>'
            + '<li><strong>保级规则</strong>：每年 12月31日 为保级评估节点——过去12个月消费金额 ≥ 当前等级门槛则保级成功，低于门槛则自动降级到对应消费金额匹配的等级</li>'
            + '<li><strong>降级规则</strong>：保级评估未通过 → 自动降级到下个匹配等级 → 历史积分保留但不享受原等级折扣 → 系统推送降级通知</li>'
            + '<li><strong>三因子模型</strong>：等级升降综合考量<strong>消费金额（主因子）/ 订单数量（辅因子）/ 活跃度（辅因子）</strong>，以消费金额为主排序，订单数量和活跃度用于同等消费金额时的等级区分</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>⭐ 积分规则体系</strong></div>'
            + '<table class="ann-table"><thead><tr><th>规则类型</th><th>计算方式</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>消费积分</strong></td><td>¥1 = 1 积分<br>银卡会员 ¥1 = 1.2 积分（加速）</td><td>下单支付成功后自动发放，退款时扣回对应积分</td></tr>'
            + '<tr><td><strong>签到积分</strong></td><td>每日签到 = X 积分<br>连续签到 ≥ 7天 = X+Y 积分</td><td>每日限领1次，连续签到奖励阶梯递增，中断后重新计数</td></tr>'
            + '<tr><td><strong>分享积分</strong></td><td>分享商品/活动 = X 积分<br>（每日上限 Z 积分）</td><td>防止刷积分行为，设置每日获取上限</td></tr>'
            + '<tr><td><strong>评价积分</strong></td><td>图文评价 = X 积分<br>纯文字评价 = X-Y 积分</td><td>完成订单后进行评价即送积分，鼓励高质量评价</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🎁 积分兑换规则</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>兑换品类</strong>：优惠券（最常见）/ 实物礼品 / 余额充值 / 会员天数延长</li>'
            + '<li><strong>兑换限制</strong>：支持设置每人限兑次数 / 每日总量上限 / 活动有效期</li>'
            + '<li><strong>积分过期</strong>：积分有效期可配置（如：获取后1年有效），过期积分自动清零并推送提醒</li>'
            + '<li><strong>优先级</strong>：消费积分 > 活动积分 > 赠送积分，消费积分最后过期</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>📊 会员列表 — 统计卡片</strong>（member-list.html）</div>'
            + '<table class="ann-table"><thead><tr><th>指标</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>会员总数</td><td>已注册会员总量</td></tr>'
            + '<tr><td>本月新增</td><td>当月新注册会员数及环比增长率</td></tr>'
            + '<tr><td>活跃会员</td><td>近30天有消费行为的会员数</td></tr>'
            + '<tr><td>沉睡会员</td><td>超过90天无消费的会员数</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔍 筛选条件</strong></div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>会员名称/ID</td><td>文本搜索</td><td>模糊匹配会员名称或ID</td></tr>'
            + '<tr><td>会员等级</td><td>下拉枚举</td><td>全部 / 钻石会员 / 金卡会员 / 银卡会员 / 普通会员</td></tr>'
            + '<tr><td>注册日期</td><td>日期范围</td><td>按注册时间筛选</td></tr>'
            + '<tr><td>状态</td><td>下拉枚举</td><td>全部 / 活跃 / 沉睡 / 禁用</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📋 表格列</strong>（member-list.html）</div>'
            + '<table class="ann-table"><thead><tr><th>列名</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>会员ID</td><td>系统唯一标识</td></tr>'
            + '<tr><td>会员名称</td><td>用户名，脱敏展示</td></tr>'
            + '<tr><td>手机号</td><td>脱敏显示（如 138****8888）</td></tr>'
            + '<tr><td>会员等级</td><td>钻石/金卡/银卡/普通，带等级图标和彩色标签</td></tr>'
            + '<tr><td>累计消费</td><td>历史消费总金额</td></tr>'
            + '<tr><td>当前积分</td><td>可用积分余额</td></tr>'
            + '<tr><td>注册时间</td><td>会员注册时间</td></tr>'
            + '<tr><td>最近消费</td><td>最近一次消费日期</td></tr>'
            + '<tr><td>状态</td><td>活跃 / 沉睡 / 禁用，带颜色标识</td></tr>'
            + '<tr><td>操作</td><td>查看详情 / 编辑等级 / 发放积分 / 禁用/解禁</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>⚙️ 等级配置 — 配置项</strong>（member-levels.html）</div>'
            + '<table class="ann-table"><thead><tr><th>配置项</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>等级名称</td><td>文本</td><td>钻石/金卡/银卡/普通（支持自定义）</td></tr>'
            + '<tr><td>消费门槛</td><td>金额</td><td>该等级所需的年消费金额门槛</td></tr>'
            + '<tr><td>折扣率</td><td>百分比</td><td>如：钻石会员=8折(80%)，普通会员=9.5折(95%)</td></tr>'
            + '<tr><td>积分倍率</td><td>倍数</td><td>消费积分倍率，如：银卡1.2倍积分加速</td></tr>'
            + '<tr><td>免运费</td><td>开关</td><td>是否享受全场免运费</td></tr>'
            + '<tr><td>专属活动</td><td>开关</td><td>是否可参与会员专属活动</td></tr>'
            + '<tr><td>生日礼包</td><td>开关</td><td>生日月是否发放专属礼包</td></tr>'
            + '<tr><td>积分有效期</td><td>数值</td><td>积分自获取后有效天数（如 365天）</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'module-permission': {
      id: 16,
      title: '权限管理',
      moduleName: '权限管理',
      pages: 4,
      jLoop: '全局',
      summary: 'RBAC 权限体系管理——角色定义(roles.html)、权限分配(permissions.html)、操作员管理(operators.html)、统一用户入口(user-management.html)',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">权限管理是<strong>平台后台的安全基石</strong>，基于标准 RBAC（Role-Based Access Control）模型实现<strong>操作员 → 角色 → 权限</strong>三层管控。本 h1 聚焦 <code>roles.html</code> 页面——<strong>角色管理的核心交互界面</strong>，采用<strong>左右分栏 + 4 Tab 详情</strong>架构。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-module">全局基础服务</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">页面数量</span><span class="ann-kv-value">4 个功能页面：<br>• <code>roles.html</code> — 角色管理与权限分配（本页）<br>• <code>permissions.html</code> — 权限点定义<br>• <code>operators.html</code> — 操作员账号管理<br>• <code>user-management.html</code> — 统一用户管理入口</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心职责</span><span class="ann-kv-value">角色创建与编辑 → 权限矩阵分配（功能/字段/数据三级）→ 角色用户关联管理 → 操作员账号生命周期</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">权限模型</span><span class="ann-kv-value"><span class="ann-highlight">操作员（Operator）→ 角色（Role）→ 权限（Permission）</span> — 多对多关系，权限取所有角色的并集</span></div>'
        },
        {
          type: 'section',
          title: '页面布局架构',
          html: '<div class="ann-section-desc"><strong>📐 左右分栏主布局</strong>：</div>'
            + '<table class="ann-table"><thead><tr><th style="width:120px">区域</th><th>宽度</th><th>内容</th></tr></thead><tbody>'
            + '<tr><td><strong>左侧面板</strong></td><td>280px (固定)</td><td>角色列表面板 — 搜索框 + 角色列表（可滚动）</td></tr>'
            + '<tr><td><strong>右侧面板</strong></td><td>flex:1 (自适应)</td><td>角色详情面板 — 头部信息 + 4 Tab 导航 + 内容区</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🎯 左侧 — 角色列表面板</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>头部操作</strong>：<button class="btn btn-primary btn-small" style="font-size:11px;padding:2px 8px;">＋ 添加角色</button> 按钮 + 搜索输入框</li>'
            + '<li><strong>角色项样式</strong>：图标(32×32 圆角) + 角色名称，hover 高亮，选中态蓝色边框 + 浅蓝背景</li>'
            + '<li><strong>预置角色（7个）</strong>：'
            + '<table class="ann-table" style="margin-top:6px;"><thead><tr><th>角色名称</th><th>编码</th><th>图标色</th><th>图标</th></tr></thead><tbody>'
            + '<tr><td>超级管理员</td><td>super_admin</td><td style="color:#EF4444;font-weight:bold;">● 红色</td><td><i class="fas fa-crown"></i></td></tr>'
            + '<tr><td>商务管理员</td><td>business_admin</td><td style="color:#8B5CF6;font-weight:bold;">● 紫色</td><td><i class="fas fa-briefcase"></i></td></tr>'
            + '<tr><td>商城运营管理员</td><td>mall_ops_admin</td><td style="color:#1677FF;font-weight:bold;">● 蓝色</td><td><i class="fas fa-store"></i></td></tr>'
            + '<tr><td>供应商务管理员</td><td>supply_admin</td><td style="color:#F59E0B;font-weight:bold;">● 橙色</td><td><i class="fas fa-truck-loading"></i></td></tr>'
            + '<tr><td>财务管理员</td><td>finance_admin</td><td style="color:#10B981;font-weight:bold;">● 绿色</td><td><i class="fas fa-coins"></i></td></tr>'
            + '<tr><td>风控管理员</td><td>risk_admin</td><td style="color:#EC4899;font-weight:bold;">● 粉色</td><td><i class="fas fa-shield-alt"></i></td></tr>'
            + '<tr><td>支付渠道管理员</td><td>payment_admin</td><td style="color:#06B6D4;font-weight:bold;">● 青色</td><td><i class="fas fa-credit-card"></i></td></tr>'
            + '</tbody></table></li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📋 右侧 — 角色详情面板</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>详情头部</strong>：角色名称(h2) + 更新时间 + 操作按钮组（编辑/复制/删除下拉 + 刷新 + 信息）</li>'
            + '<li><strong>4 Tab 导航</strong>（见下方详述）</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '四 Tab 详细说明',
          html: '<div class="ann-section-desc"><strong>━━━ Tab 1：角色用户 ━━━</strong></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">功能定位</span><span class="ann-kv-value">展示当前角色关联的操作员列表，支持添加/移除操作</span></div>'
            + '<table class="ann-table"><thead><tr><th>列名</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>☑ 复选框</td><td>批量选择（全选/单选）</td></tr>'
            + '<tr><td><strong>操作员</strong></td><td>用户名（加粗显示），如 demo-Luke、demo-mason</td></tr>'
            + '<tr><td><strong>真实姓名</strong></td><td>操作员真实姓名，如 王富秦、季晨</td></tr>'
            + '<tr><td><strong>手机号</strong></td><td>联系手机号，格式化显示（136 0000 0002）</td></tr>'
            + '<tr><td><strong>操作</strong></td><td>[移除] 按钮 — 将操作员从当前角色中解绑</td></tr>'
            + '</tbody></table>'
            + '<ul class="ann-md-ul" style="margin-top:8px;">'
            + '<li><strong>工具栏</strong>：统计信息（共 N 名操作员）+ [添加操作员] 按钮 + [批量移除] 文字按钮</li>'
            + '<li><strong>搜索</strong>：操作员或真实姓名模糊搜索</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:14px;"><strong>━━━ Tab 2：功能权限（核心） ━━━</strong></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">功能定位</span><span class="ann-kv-value">以<strong>模块树 + 权限矩阵</strong>形式分配功能级权限，控制页面可见性与按钮操作能力</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">布局结构</span><span class="ann-kv-value">左侧模块树(200px) + 右侧权限矩阵区域(flex:1)</span></div>'
            + '<div class="ann-section-desc" style="margin-top:8px;"><strong>左侧 — 模块树（10个模块，与侧边栏一致）</strong>：</div>'
            + '<table class="ann-table"><thead><tr><th>模块</th><th>图标色</th></tr></thead><tbody>'
            + '<tr><td>工作台</td><td><span style="color:#1677FF">●</span></td></tr>'
            + '<tr><td>供应链管理</td><td><span style="color:#8B5CF6">●</span></td></tr>'
            + '<tr><td>商城运营</td><td><span style="color:#F59E0B">●</span></td></tr>'
            + '<tr><td>支付管理</td><td><span style="color:#06B6D4">●</span></td></tr>'
            + '<tr><td>交易与订单</td><td><span style="color:#10B981">●</span></td></tr>'
            + '<tr><td>商户管理</td><td><span style="color:#EC4899">●</span></td></tr>'
            + '<tr><td>经营方管理</td><td><span style="color:#EF4444">●</span></td></tr>'
            + '<tr><td>结算与财务</td><td><span style="color:#8B5CF6">●</span></td></tr>'
            + '<tr><td><strong>权限管理</strong></td><td><span style="color:#1677FF;font-weight:bold;">● 当前选中</span></td></tr>'
            + '<tr><td>系统管理</td><td><span style="color:#6B7280">●</span></td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:10px;"><strong>右侧 — 权限矩阵（7列维度）</strong>：</div>'
            + '<table class="ann-table"><thead><tr><th>行标签</th><th>仅看盘</th><th>查看</th><th>编辑</th><th>添加</th><th>删除</th><th>分配权限</th><th>分配用户</th></tr></thead><tbody>'
            + '<tr><td>子页面/功能点</td><td>☐ 只读仪表盘</td><td>☐ 列表查看</td><td>☐ 编辑条目</td><td>☐ 新建条目</td><td>☐ 删除条目</td><td>☐ 授权给其他角色</td><td>☐ 分配操作员</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:8px;color:var(--error-dark);background:var(--error-light);padding:8px 12px;border-radius:4px;border-left:3px solid var(--error-color);font-size:13px;"><i class="fas fa-info-circle"></i> <strong>提示</strong>：勾选决定页面和按钮的显示与隐藏。每个模块下按子页面分组展示。</div>'
            + '<div class="ann-section-desc" style="margin-top:14px;"><strong>━━━ Tab 3：字段权限 ━━━</strong></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">功能定位</span><span class="ann-kv-value">控制特定页面的<strong>字段级别可见性</strong>——哪些字段可以查看、哪些可以编辑</span></div>'
            + '<table class="ann-table"><thead><tr><th>字段名</th><th>查看权限</th><th>编辑权限</th></tr></thead><tbody>'
            + '<tr><td>手机号</td><td>○ 可见 / ○ 脱敏 / ○ 隐藏</td><td>○ 可编辑 / ○ 只读</td></tr>'
            + '<tr><td>邮箱</td><td>同上</td><td>同上</td></tr>'
            + '<tr><td>金额字段</td><td>同上</td><td>同上</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-tip" style="margin-top:8px;background:var(--error-light);border-left:3px solid var(--error-color);padding:8px 12px;border-radius:4px;font-size:13px;color:var(--error-dark);"><i class="fas fa-exclamation-triangle"></i> 字段权限为敏感数据保护的核心手段，适用于财务/客户信息等场景</div>'
            + '<div class="ann-section-desc" style="margin-top:14px;"><strong>━━━ Tab 4：数据权限 ━━━</strong></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">功能定位</span><span class="ann-kv-value">控制操作员能看到的<strong>数据范围</strong>——全部数据 / 本部门 / 自定义 / 仅本人</span></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>全部数据</strong>：无限制访问（超级管理员默认）</li>'
            + '<li><strong>本部门数据</strong>：仅能看到所属部门范围内的数据</li>'
            + '<li><strong>自定义数据范围</strong>：按业务规则配置数据过滤条件</li>'
            + '<li><strong>仅本人数据</strong>：只能看到自己创建/关联的数据记录</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '业务规则与约束',
          html: '<div class="ann-section-desc"><strong>🎭 角色管理规则</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>角色创建流程</strong>：点击[添加角色] → 弹窗填写角色名称/编码/描述 → 保存后出现在左侧列表</li>'
            + '<li><strong>角色编辑</strong>：通过右侧头部下拉菜单选择「编辑」→ 修改角色基本信息和权限配置</li>'
            + '<li><strong>角色复制</strong>：基于现有角色快速创建新角色（继承原角色权限后再调整）</li>'
            + '<li><strong>角色删除校验</strong>：<span class="ann-highlight">该角色下无关联操作员时方可删除</span>；有关联用户时需先迁移用户到其他角色</li>'
            + '<li><strong>权限继承</strong>：操作员拥有其所有角色的权限<strong>并集</strong></li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>👤 操作员关联规则</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>添加操作员到角色</strong>：在「角色用户」Tab 点击[添加操作员] → 从操作员池中选择 → 确认绑定</li>'
            + '<li><strong>移除操作员</strong>：点击[移除]按钮 → 二次确认 → 解绑（操作员账号不删除，仅解除角色关联）</li>'
            + '<li><strong>批量移除</strong>：勾选多个操作员 → 点击[批量移除] → 批量解绑</li>'
            + '<li><strong>即时生效</strong>：角色变更后，操作员下次刷新页面或重新登录即可生效</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔐 权限校验机制</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>前端拦截</strong>：根据权限配置动态隐藏无权访问的菜单项和操作按钮</li>'
            + '<li><strong>后端校验</strong>：每个 API 接口均校验操作员的权限 Token，双重保障安全</li>'
            + '<li><strong>默认规则</strong>：新创建角色默认<strong>无任何权限</strong>，需管理员显式勾选授权</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🛡️ 安全审计</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li>所有权限变更均写入操作日志（<code>operation-log.html</code>），含操作人/时间/变更前后对比</li>'
            + '<li>敏感操作（角色删除/批量移除/权限大面积变更）需二次确认</li>'
            + '<li>操作员登录日志记录（登录时间/IP地址/成功/失败）</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📎 关联页面</strong>：</div>'
            + '<table class="ann-table"><thead><tr><th>页面</th><th>职责</th></tr></thead><tbody>'
            + '<tr><td><code>permissions.html</code></td><td>权限点 CRUD 定义（权限编码/名称/所属模块/操作类型）</td></tr>'
            + '<tr><td><code>operators.html</code></td><td>操作员账号管理（创建/编辑/禁用/重置密码/角色分配）</td></tr>'
            + '<tr><td><code>user-management.html</code></td><td>统一用户管理入口（平台用户/分销商用户/会员/游客 四 Tab）</td></tr>'
            + '<tr><td><code>operation-log.html</code></td><td>操作审计日志查询</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'module-user-mall': {
      id: 29,
      title: '商城用户管理',
      moduleName: '商城用户管理',
      pages: 1,
      jLoop: 'C端',
      summary: '商城消费端用户全生命周期管理，涵盖用户列表、会员管理与等级配置三Tab一体化运营',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">商城用户管理是<strong>消费端用户运营的统一入口</strong>，以三 Tab 结构聚合后台账号、会员生命周期与等级体系三大运营维度。与 RBAC 权限体系（操作员/角色/权限）完全解耦，聚焦于<strong>商城消费者的身份管理、会员等级与权益体系</strong>。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属领域</span><span class="ann-kv-value"><span class="ann-tag ann-tag-module">C端用户运营</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">页面副标题</span><span class="ann-kv-value">后台账号管理 · 会员管理 · 等级配置</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">三Tab结构</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">用户列表</span> <span class="ann-tag ann-tag-flow">会员管理</span> <span class="ann-tag ann-tag-flow">等级配置</span></span></div>'
        },
        {
          type: 'section',
          title: '各Tab概述与字段',
          html: '<div class="ann-section-desc"><strong>📋 Tab 1：用户列表</strong>（全部商城用户）</div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">统计卡片</span><span class="ann-kv-value"><span class="ann-dot ann-dot-blue"></span>总用户数(32,856) / <span class="ann-dot ann-dot-orange"></span>游客(18,240) / <span class="ann-dot ann-dot-green"></span>会员(14,616) / 今日新增(128)</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">用户类型</span><span class="ann-kv-value"><span class="ann-tag ann-tag-module">游客(visitor)</span> — 未注册/未登录浏览用户；<span class="ann-tag ann-tag-module">会员(member)</span> — 已注册登录用户，有等级与积分</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">来源标签</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">分销商导入</span> <span class="ann-tag ann-tag-flow">分销工具活动</span> <span class="ann-tag ann-tag-flow">直接流量</span></span></div>'
            + '<table class="ann-table"><thead><tr><th>列名</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>ID</strong></td><td>用户唯一标识</td></tr>'
            + '<tr><td><strong>用户名</strong></td><td>头像 + 用户名，敏感信息脱敏展示</td></tr>'
            + '<tr><td><strong>手机号</strong></td><td>脱敏显示（如 138****8888）</td></tr>'
            + '<tr><td><strong>用户类型</strong></td><td>游客 / 会员，彩色标签区分</td></tr>'
            + '<tr><td><strong>会员等级</strong></td><td>钻石会员 / 金卡会员 / 银卡会员 / 普通会员 / 无（游客）</td></tr>'
            + '<tr><td><strong>注册时间</strong></td><td>首次注册或首次访问时间</td></tr>'
            + '<tr><td><strong>用户来源</strong></td><td>分销商导入 / 分销工具活动 / 直接流量</td></tr>'
            + '<tr><td><strong>最后登录</strong></td><td>最近一次活跃时间</td></tr>'
            + '<tr><td><strong>状态</strong></td><td><span class="ann-dot ann-dot-green"></span>活跃 / <span class="ann-dot ann-dot-orange"></span>禁用 / <span class="ann-dot ann-dot-red"></span>封禁</td></tr>'
            + '<tr><td><strong>操作</strong></td><td>查看 / 编辑 / 禁用 / 封禁</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📋 Tab 2：会员管理</strong>（已注册会员）</div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">统计卡片</span><span class="ann-kv-value"><span class="ann-dot ann-dot-blue"></span>总会员数(24,568) / <span class="ann-dot ann-dot-green"></span>活跃会员(18,234) / <span class="ann-dot ann-dot-orange"></span>沉睡会员(5,234) / <span class="ann-dot ann-dot-red"></span>已流失(1,100)</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">会员状态</span><span class="ann-kv-value">3 态：<span class="ann-dot ann-dot-green"></span>活跃(active) / <span class="ann-dot ann-dot-orange"></span>沉睡(sleep) / <span class="ann-dot ann-dot-red"></span>流失(lost) — 基于最后活跃时间自动判定</span></div>'
            + '<table class="ann-table"><thead><tr><th>列名</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>ID</strong></td><td>会员唯一标识</td></tr>'
            + '<tr><td><strong>会员昵称</strong></td><td>会员展示名称</td></tr>'
            + '<tr><td><strong>手机号</strong></td><td>脱敏显示</td></tr>'
            + '<tr><td><strong>等级</strong></td><td>普通会员 / 银卡会员 / 金卡会员 / 钻石会员</td></tr>'
            + '<tr><td><strong>积分</strong></td><td>当前累计积分，右对齐数字展示</td></tr>'
            + '<tr><td><strong>状态</strong></td><td><span class="ann-dot ann-dot-green"></span>活跃 / <span class="ann-dot ann-dot-orange"></span>沉睡 / <span class="ann-dot ann-dot-red"></span>流失</td></tr>'
            + '<tr><td><strong>注册时间</strong></td><td>会员注册日期</td></tr>'
            + '<tr><td><strong>最后活跃</strong></td><td>最近一次活跃时间</td></tr>'
            + '<tr><td><strong>操作</strong></td><td>查看详情 / 编辑 / 冻结 / 调整等级</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📋 Tab 3：等级配置</strong>（会员等级体系定义）</div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">统计卡片</span><span class="ann-kv-value"><span class="ann-dot ann-dot-blue"></span>等级总数(5) / <span class="ann-dot ann-dot-green"></span>已启用(4) / <span class="ann-dot ann-dot-red"></span>已停用(1) / 最高积分门槛(50,000)</span></div>'
            + '<table class="ann-table"><thead><tr><th>列名</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>编号</strong></td><td>等级序号，决定等级高低</td></tr>'
            + '<tr><td><strong>等级名称</strong></td><td>普通会员 / 银卡会员 / 金卡会员 / 钻石会员</td></tr>'
            + '<tr><td><strong>等级图标</strong></td><td>emoji 图标（👤/🥈/🥇/💎）</td></tr>'
            + '<tr><td><strong>所需积分</strong></td><td>升级积分门槛，右对齐（0 / 1000 / 5000 / 20000 / 50000）</td></tr>'
            + '<tr><td><strong>权益描述</strong></td><td>该等级的专属权益说明（折扣率/专属客服/生日礼等）</td></tr>'
            + '<tr><td><strong>状态</strong></td><td><span class="ann-dot ann-dot-green"></span>启用 / <span class="ann-dot ann-dot-red"></span>停用 — 停用后该等级会员自动降为默认等级</td></tr>'
            + '<tr><td><strong>创建时间</strong></td><td>等级规则创建日期</td></tr>'
            + '<tr><td><strong>操作</strong></td><td>编辑 / 启用/停用 / 删除</td></tr>'
            + '</tbody></table>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>🔄 用户列表 Tab</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>筛选逻辑</strong>：用户名/手机号模糊搜索 + 用户类型（游客/会员）+ 会员等级 三维筛选</li>'
            + '<li><strong>批量操作</strong>：批量启用 / 批量禁用（禁用后无法登录）/ 批量封禁（不可逆）</li>'
            + '<li><strong>操作逻辑</strong>：查看 → 弹窗展示用户详情（头像/资料/等级/消费记录）；编辑 → 修改基本信息；禁用 → 暂停登录权限；封禁 → 永久不可逆封禁</li>'
            + '<li><strong>来源归因</strong>：用户来源标签（分销商导入/分销工具活动/直接流量）支持按渠道分析用户增长</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔄 会员管理 Tab</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>筛选逻辑</strong>：昵称/手机号搜索 + 等级（普通/银卡/金卡/钻石）+ 状态（活跃/沉睡/流失）三维筛选，带查询/重置按钮</li>'
            + '<li><strong>会员状态机</strong>：<span class="ann-dot ann-dot-green"></span>活跃（近30天有行为）→ <span class="ann-dot ann-dot-orange"></span>沉睡（30-90天无行为）→ <span class="ann-dot ann-dot-red"></span>流失（>90天无行为）</li>'
            + '<li><strong>批量操作</strong>：批量调整等级 — 勾选会员 → 选择目标等级 → 确认批量升级/降级</li>'
            + '<li><strong>操作逻辑</strong>：查看详情 → 弹窗（会员信息/等级积分/消费记录/账户状态）；编辑 → 修改昵称/手机号；冻结 → 冻结账户；调整等级 → 单独升降级</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔄 等级配置 Tab</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>等级升降规则</strong>：基于积分阈值自动升降级——累计积分达到上级门槛自动升级，低于当前等级门槛自动降级</li>'
            + '<li><strong>权益绑定</strong>：每个等级绑定权益描述（折扣率/专属客服/生日优惠等），会员达到该等级自动享受</li>'
            + '<li><strong>操作逻辑</strong>：添加等级 → 设置名称/图标/积分门槛/权益；编辑 → 修改等级参数；批量启用/停用 → 停用后该等级会员降级；导出 → CSV</li>'
            + '</ul>'
        }
      ]
    },

    'module-common': {
      id: 17,
      title: '通用功能',
      moduleName: '通用功能',
      pages: 10,
      jLoop: '全局',
      summary: '跨模块通用功能集合，涵盖合同、财务、库存、履约、通知、日志、参数、对账与全球化配置',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">通用功能是<strong>平台级的系统服务集合</strong>，聚合了 10 个跨模块的独立功能页面，覆盖合同管理、财务报表、库存管理、履约监控、通知中心、操作日志、系统参数、对账管理、全球化配置和健康评分规则。这些功能不隶属于单一业务环路，而是为全平台提供基础设施级支撑。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-module">全局基础服务</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">页面数量</span><span class="ann-kv-value">10 个功能页面：contract-management.html / financial-reports.html / inventory-management.html / fulfillment-monitor.html / notification.html / operation-log.html / params.html / reconciliation.html / globalization-config.html / health-score-rules.html</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心定位</span><span class="ann-kv-value">覆盖全平台 7 个业务环路的基础设施层，提供日志审计、参数配置、通知触达、全球化适配等公共能力</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>📦 库存管理</strong>（inventory-management.html）</div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>库存跟踪</strong>：按 SKU 维度实时追踪可售库存数量，对接供应商库存同步（API）和平台手动调整</li>'
            + '<li><strong>库存预警规则</strong>：当 SKU 库存低于预警阈值 → 自动标记为低库存 → 触发运营提醒 → 建议补货或切换供应商</li>'
            + '<li><strong>入库/出库记录</strong>：全量记录库存变动流水（增/减/来源/去向/操作人/时间），支持按SKU和时间范围查询</li>'
            + '<li><strong>库存状态</strong>：<span class="ann-dot ann-dot-green"></span>充足 / <span class="ann-dot ann-dot-orange"></span>中等 / <span class="ann-dot ann-dot-red"></span>低量 三级颜色标识</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📡 履约监控</strong>（fulfillment-monitor.html）</div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>履约时效监控</strong>：按订单创建时间 → 供应商接单 → 履约完成的时间链路，统计各环节耗时</li>'
            + '<li><strong>超时告警规则</strong>：订单超 N 分钟未接单 → 黄色告警；超 M 分钟未履约 → 红色告警 → 推送通知给运营</li>'
            + '<li><strong>履约率统计</strong>：按供应商/商品分类/日期维度统计履约成功率，关联供应商健康评分（履约成功率权重40%）</li>'
            + '<li><strong>异常订单处理</strong>：超时未履约订单 → 自动标记为「履约异常」→ 可手动重新分配供应商或退款处理</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>💰 财务报表</strong>（financial-reports.html）</div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>报表维度</strong>：营收报表 / 成本报表 / 利润报表 / 分模块报表（供应商/分销商/商城/商户）</li>'
            + '<li><strong>时间维度</strong>：日报/周报/月报/季报/年报，支持自定义时间范围</li>'
            + '<li><strong>导出能力</strong>：支持 Excel / CSV / PDF 格式导出，支持按筛选条件导出</li>'
            + '<li><strong>数据来源</strong>：聚合订单金额 + 佣金支出 + 结算支出 + 退款金额，自动汇总计算</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔗 对账管理</strong>（reconciliation.html）</div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>对账对象</strong>：供应商对账 / 分销商对账 / 代理商对账 / 商户对账</li>'
            + '<li><strong>对账周期</strong>：按日/周/月自动生成对账单，汇总周期内交易数据</li>'
            + '<li><strong>差异处理规则</strong>：平台金额 ≠ 对方金额 → 标记为「差异」→ 人工核查 → 确认后调整 → 锁定对账单</li>'
            + '<li><strong>对账状态流</strong>：<span class="ann-dot ann-dot-orange"></span>待生成 → <span class="ann-dot ann-dot-blue"></span>已生成 → <span class="ann-dot ann-dot-orange"></span>对账中 → <span class="ann-dot ann-dot-green"></span>已确认 / <span class="ann-dot ann-dot-red"></span>有差异</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📢 通知中心</strong>（notification.html）</div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>通知类型</strong>：系统通知（维护/升级）、订单通知（新订单/异常）、营销通知（活动上线/结束）、告警通知（熔断/库存/超时）</li>'
            + '<li><strong>状态管理</strong>：已读/未读状态，未读通知显示 Badge 角标，支持一键全部已读</li>'
            + '<li><strong>推送渠道</strong>：平台内消息 + 邮件 + 短信（按通知等级选择推送渠道）</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📝 操作日志</strong>（operation-log.html）</div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>记录维度</strong>：谁（操作人）+ 什么时间 + 做了什么操作 + 操作对象 + 操作结果（成功/失败）+ IP地址</li>'
            + '<li><strong>覆盖范围</strong>：全平台所有模块的操作审计（供应商/商品/订单/权限/结算/支付等）</li>'
            + '<li><strong>查询筛选</strong>：按操作人 / 操作模块 / 操作类型 / 日期范围筛选</li>'
            + '<li><strong>保留策略</strong>：日志保留 ≥ 90天，支持归档导出，不可删除/篡改（合规要求）</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>⚙️ 系统参数</strong>（params.html）</div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>管理范围</strong>：平台全局开关（如新用户注册开关、支付功能开关）/ 业务阈值（如库存预警阈值、熔断触发阈值）/ 模板配置（短信模板、邮件模板）</li>'
            + '<li><strong>变更生效</strong>：参数修改后即时生效或需重启生效（按参数类型区分）</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🌐 全球化配置</strong>（globalization-config.html）</div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>多语言</strong>：支持语言列表维护（中文/英文/日文/韩文等），前端界面按语言切换展示</li>'
            + '<li><strong>多币种</strong>：支持币种列表配置（CNY/USD/EUR/JPY等），汇率实时更新或手动设置</li>'
            + '<li><strong>多时区</strong>：支持时区配置（UTC+8/UTC+0/UTC+9等），影响数据展示时间基准</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📊 健康评分规则</strong>（health-score-rules.html）</div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>评分对象</strong>：供应商健康度 / 商品健康度 / 渠道健康度（分销商/商户/支付渠道）</li>'
            + '<li><strong>评分维度配置</strong>：定义各评分对象的评分维度、权重、满分条件、零分条件、预警阈值、降级阈值</li>'
            + '<li><strong>关联影响</strong>：供应商健康评分 → 影响分配引擎优先级 / 熔断触发，商品健康评分 → 影响推荐位排序 / 搜索权重</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>📋 库存管理 — 表格列</strong>（inventory-management.html）</div>'
            + '<table class="ann-table"><thead><tr><th>列名</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>SKU编码</td><td>SKU唯一标识</td></tr>'
            + '<tr><td>商品名称</td><td>关联的SPU名称</td></tr>'
            + '<tr><td>规格</td><td>SKU规格描述（如：¥50 / 月卡）</td></tr>'
            + '<tr><td>供应商</td><td>关联供应商名称</td></tr>'
            + '<tr><td>库存数量</td><td>实时可售库存，颜色标识（充足/中等/低量）</td></tr>'
            + '<tr><td>预警阈值</td><td>该SKU的库存预警值</td></tr>'
            + '<tr><td>状态</td><td>充足 / 中等 / 低量 / 售罄</td></tr>'
            + '<tr><td>最近更新</td><td>库存最近一次变动时间</td></tr>'
            + '<tr><td>操作</td><td>查看流水 / 手动调整库存</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📋 操作日志 — 表格列</strong>（operation-log.html）</div>'
            + '<table class="ann-table"><thead><tr><th>列名</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>操作人</td><td>执行操作的操作员用户名</td></tr>'
            + '<tr><td>操作模块</td><td>所属功能模块（供应商/商品/订单/权限等）</td></tr>'
            + '<tr><td>操作类型</td><td>新增/编辑/删除/审核/启用/禁用/导出等</td></tr>'
            + '<tr><td>操作对象</td><td>被操作的具体对象（如供应商名称/订单号）</td></tr>'
            + '<tr><td>操作结果</td><td>成功 / 失败（失败时记录失败原因）</td></tr>'
            + '<tr><td>IP地址</td><td>操作时的客户端IP</td></tr>'
            + '<tr><td>操作时间</td><td>操作发生的精确时间戳</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔍 操作日志 — 筛选条件</strong></div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>操作人</td><td>文本搜索</td><td>按操作员用户名筛选</td></tr>'
            + '<tr><td>操作模块</td><td>下拉枚举</td><td>按17个功能模块筛选</td></tr>'
            + '<tr><td>操作类型</td><td>下拉枚举</td><td>新增/编辑/删除/审核/启用/禁用/导出等</td></tr>'
            + '<tr><td>日期范围</td><td>日期选择</td><td>按操作发生时间筛选</td></tr>'
            + '<tr><td>结果</td><td>下拉枚举</td><td>全部 / 成功 / 失败</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'supplier-health-tab': {
      id: 18,
      title: '健康评分规则',
      moduleName: '供应商健康评分',
      pages: 1,
      jLoop: 'J1',
      summary: '供应商健康评分模型——四维度加权评分、等级分类、供货模式与商品类型',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">供应商健康评分是<strong>供应商质量量化评估模型</strong>，基于四维度加权评分（履约及时率 40% + 商品质量 30% + 响应时效 20% + 价格竞争力 10%）计算健康分值，驱动供应商自动分级与供货模式动态调整。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J1 供应系统</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">页面数量</span><span class="ann-kv-value">1 个功能页面（多Tab）：health-score-rules.html</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心职责</span><span class="ann-kv-value">数据采集 → 四维加权计算 → 等级自动划分 → 分配策略联动 → 预警/熔断触发 → 恢复管理</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>📊 四维度加权评分模型</strong>（满分100分）</div>'
            + '<table class="ann-table"><thead><tr><th>评分维度</th><th>权重</th><th>满分条件</th><th>零分条件</th></tr></thead><tbody>'
            + '<tr><td><strong>履约成功率</strong></td><td><span class="ann-highlight">40%</span></td><td>≥ 98%</td><td>&lt; 90%</td></tr>'
            + '<tr><td><strong>响应时间</strong></td><td><span class="ann-highlight">30%</span></td><td>≤ 1s</td><td>&gt; 5s</td></tr>'
            + '<tr><td><strong>库存充足率</strong></td><td><span class="ann-highlight">20%</span></td><td>≥ 95%</td><td>&lt; 80%</td></tr>'
            + '<tr><td><strong>投诉率</strong></td><td><span class="ann-highlight">10%</span></td><td>0%</td><td>&gt; 5%</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-formula">总分 = 履约率得分 × 40% + 响应时间得分 × 30% + 库存充足率得分 × 20% + 投诉率得分 × 10%</div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔄 评分业务流程</strong></div>'
            + '<div class="ann-flow-diagram">┌──────────────────────────────────────────────────────────────┐\n│                    健康评分业务流程                            │\n│                                                              │\n│  ┌──────────┐    ┌──────────┐    ┌──────────┐               │\n│  │ 数据采集  │───▶│ 加权计算  │───▶│ 等级划分  │               │\n│  │          │    │          │    │          │               │\n│  │·履约成功率│    │ 履约×40% │    │ S(≥90)   │               │\n│  │·响应时间  │    │ 响应×30% │    │ A(80-89) │               │\n│  │·库存充足率│    │ 库存×20% │    │ B(70-79) │               │\n│  │·投诉率   │    │ 投诉×10% │    │ C(60-69) │               │\n│  └──────────┘    └──────────┘    │ D(&lt;60)  │               │\n│                                   └────┬─────┘               │\n│                                        │                     │\n│              ┌─────────────────────────┼──────────┐          │\n│              ▼                         ▼          ▼          │\n│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │\n│  │ 高等级(S/A)  │  │ 中等级(B/C)  │  │ 低等级(D)    │      │\n│  │              │  │              │  │              │      │\n│  │·优先分配订单 │  │·正常分配     │  │·限制分配     │      │\n│  │·流量倾斜     │  │·关注趋势     │  │·触发预警     │      │\n│  │·优结算条件   │  │·适度监控     │  │·建议熔断     │      │\n│  └──────────────┘  └──────────────┘  └──────────────┘      │\n└──────────────────────────────────────────────────────────────┘</div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🏆 五级等级分类与影响</strong></div>'
            + '<table class="ann-table"><thead><tr><th>等级</th><th>分数范围</th><th>状态色</th><th>分配策略</th></tr></thead><tbody>'
            + '<tr><td><span class="ann-tag ann-tag-flow">S</span></td><td>≥ 90</td><td><span class="ann-dot ann-dot-green"></span>绿色</td><td>优先分配订单，倾斜流量，优结算条件</td></tr>'
            + '<tr><td><span class="ann-tag ann-tag-flow">A</span></td><td>80 - 89</td><td><span class="ann-dot ann-dot-green"></span>绿色</td><td>正常分配</td></tr>'
            + '<tr><td><span class="ann-tag ann-tag-flow">B</span></td><td>70 - 79</td><td><span class="ann-dot ann-dot-orange"></span>黄色</td><td>正常分配，关注趋势</td></tr>'
            + '<tr><td><span class="ann-tag ann-tag-flow">C</span></td><td>60 - 69</td><td><span class="ann-dot ann-dot-orange"></span>橙色</td><td>限量分配，触发健康度预警</td></tr>'
            + '<tr><td><span class="ann-tag ann-tag-flow">D</span></td><td>&lt; 60</td><td><span class="ann-dot ann-dot-red"></span>红色</td><td>限制分配，建议熔断处理</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📦 四种供货模式</strong></div>'
            + '<table class="ann-table"><thead><tr><th>供货模式</th><th>说明</th><th>适用场景</th></tr></thead><tbody>'
            + '<tr><td><span class="ann-tag ann-tag-flow">手动供货</span></td><td>供应商自行维护库存和价格，每日更新，上限50件</td><td>价格波动大的普通商品</td></tr>'
            + '<tr><td><span class="ann-tag ann-tag-flow">手动减扣</span></td><td>导入卡密后，订单履约时手工删除卡密来减扣库存</td><td>卡密类商品出库</td></tr>'
            + '<tr><td><span class="ann-tag ann-tag-flow">自动减扣</span></td><td>下单后系统自动扣减库存，无需人工干预</td><td>高频流水型商品</td></tr>'
            + '<tr><td><span class="ann-tag ann-tag-flow">API 供货</span></td><td>直连供应商库存系统，价格稳定，实时同步库存与价格</td><td>价格稳定的标准化商品</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>⚠️ 异常处理机制</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>预警触发</strong>：健康度 &lt; 70% 时自动加入预警列表，通知供应商注意改进</li>'
            + '<li><strong>熔断触发</strong>：连续3个周期评分 &lt; 60 或单项指标持续恶化，自动/手动触发熔断</li>'
            + '<li><strong>恢复机制</strong>：熔断后进入冷却期 → 半开探测（小流量验证）→ 评分恢复 → 自动解除</li>'
            + '<li><strong>人工干预</strong>：管理员可手动调整等级（冻结/恢复），覆盖自动评分结果</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>📋 各维度详细定义</strong></div>'
            + '<table class="ann-table"><thead><tr><th>维度</th><th>定义</th><th>计算方式</th><th>关联页面</th></tr></thead><tbody>'
            + '<tr><td><strong>履约成功率 (40%)</strong></td><td>成功履约订单数 / 总分配订单数</td><td>已成功 ÷（成功+失败+超时）×100%</td><td>order-management / fulfillment-monitor</td></tr>'
            + '<tr><td><strong>响应时间 (30%)</strong></td><td>API接口平均响应耗时</td><td>Σ耗时 ÷ 总次数（取P95分位值）</td><td>payment-routing / routing-monitor / circuit-breaker</td></tr>'
            + '<tr><td><strong>库存充足率 (20%)</strong></td><td>实际可售库存量 / 理论应备库存量</td><td>在线可售SKU数 ÷ 已上架SKU总数×100%</td><td>inventory-management / product-list</td></tr>'
            + '<tr><td><strong>投诉率 (10%)</strong></td><td>有效投诉次数 / 总成交订单数</td><td>有效投诉 ÷ 总成交订单 ×100%</td><td>dispute-list / supplier-detail / payment-risk</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📦 商品类型分类</strong></div>'
            + '<table class="ann-table"><thead><tr><th>类型</th><th>标识</th><th>库存来源</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>正常商品</strong></td><td>normal</td><td>供应商自管库存</td><td>支持手动/手动减扣/自动减扣三种供货模式</td></tr>'
            + '<tr><td><strong>API 商品</strong></td><td>api</td><td>第三方API实时获取</td><td>通过API接口获取卡密/直充，依赖第三方供码能力</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📦 四种交付方式</strong></div>'
            + '<table class="ann-table"><thead><tr><th>方式</th><th>代码</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>卡密兑换</strong></td><td>PIN_CODE</td><td>交付卡密、兑换码，用户自行兑换使用</td></tr>'
            + '<tr><td><strong>接口直充</strong></td><td>DIRECT_TOPUP</td><td>通过上游接口直接完成充值</td></tr>'
            + '<tr><td><strong>账号开通</strong></td><td>ACCOUNT_ACTIVATION</td><td>基于账号直接开通服务（如会员权益）</td></tr>'
            + '<tr><td><strong>链接凭证</strong></td><td>LINK_VOUCHER</td><td>通过链接、凭证等形式交付</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔗 关联页面与功能</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>等级设置 Tab</strong>（同页面）— 供应商等级 S/A/B/C/D 定义及升降级阈值配置</li>'
            + '<li><strong>供应商绩效评价</strong>（supplier-performance.html）— 基于评分结果的多维度绩效展示</li>'
            + '<li><strong>供应商熔断机制</strong>（supplier-circuit-breaker.html）— 低分供应商自动/手动触发熔断保护</li>'
            + '<li><strong>供应商详情</strong>（supplier-detail.html）— 展示各供应商当前健康评分与趋势</li>'
            + '<li><strong>健康评分规则</strong>（health-score-rules.html）— 全局通用评分规则配置页</li>'
            + '<li><strong>订单分配分发</strong>（allocation-rule-list.html）— 按供应商等级调整订单分配权重</li>'
            + '</ul>'
        }
      ]
    },

    'dashboard-role-collab': {
      id: 19,
      title: '平台端角色协作关系',
      moduleName: '角色协作',
      pages: 1,
      jLoop: '全局',
      summary: '平台端 7 角色定义、协作链路与跨端输出模型',
      content: [
        {
          type: 'section',
          title: '7 角色总览',
          html: '<div class="ann-flow-diagram">┌──────────────────────────────────────────────────────────────┐\n│                    平台端(Admin) 7 角色                        │\n│                                                              │\n│ ┌─────────────────┐  ┌─────────────────┐  ┌───────────────┐ │\n│ │   商务管理员     │  │  商城运营管理员   │  │ 供应商务管理员 │ │\n│ │                 │  │                 │  │               │ │\n│ │·商户入驻审核     │─▶│·商品上架         │  │·供应商入驻    │ │\n│ │·商品授权         │  │·活动创建         │  │·履约监控      │ │\n│ │·分销商开发 ──────│─▶│·首页配置         │  │·渠道商接入    │ │\n│ │·区域合作         │  │                 │  │·分配策略      │ │\n│ │·销售追踪         │◀─│                 │◀─│·供给管理      │ │\n│ └─────────────────┘  └─────────────────┘  └───────────────┘ │\n│                                                              │\n│ ┌─────────────────┐                      ┌───────────────┐  │\n│ │   财务管理员     │◀────────────────────▶│  风控管理员    │  │\n│ │                 │                      │               │  │\n│ │·结算审计         │                      │·风控规则配置   │  │\n│ │·佣金审计         │                      │·实时监控      │  │\n│ │·交易审计         │                      │·异常交易处置   │  │\n│ │·财务报表         │                      │·熔断策略      │  │\n│ │·对账核验         │                      │·风控报表      │  │\n│ └─────────────────┘                      └───────────────┘  │\n│                                                              │\n│ ┌──────────────────────────────────────────────────────────┐ │\n│ │                   支付渠道管理员                          │ │\n│ │                                                          │ │\n│ │  ·支付渠道接入 ──▶ 路由总台  ·支付路由配置  ·费率管理    │ │\n│ │  ·支付监控                                                │ │\n│ └──────────────────────────────────────────────────────────┘ │\n│                                                              │\n│                         ↓ 跨端输出                            │\n│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐        │\n│ │ 分销商端  │ │ 区域代理  │ │ 供应商端  │ │  消费端   │        │\n│ └──────────┘ └──────────┘ └──────────┘ └──────────┘        │\n└──────────────────────────────────────────────────────────────┘</div>'
        },
        {
          type: 'section',
          title: '关键协作链路',
          html: '<table class="ann-table"><thead><tr><th>协作对</th><th>协作内容</th><th>数据流向</th></tr></thead><tbody>'
            + '<tr><td>商务管理员 → 分销商端</td><td>分销商入驻审核/授权/等级配置</td><td>平台下发权限</td></tr>'
            + '<tr><td>商务管理员 → 区域代理</td><td>区域代理合作/区域授权</td><td>平台下发区域</td></tr>'
            + '<tr><td>供应商务管理员 → 供应商</td><td>供应商入驻/API对接/评级</td><td>平台下发订单</td></tr>'
            + '<tr><td>供应商务管理员 → 商城运营</td><td>商品供给状态共享</td><td>双向同步</td></tr>'
            + '<tr><td>商城运营管理员 → 消费端</td><td>商城配置/活动/商品展示</td><td>平台→消费者</td></tr>'
            + '<tr><td>财务管理员 ↔ 结算财务</td><td>结算单/佣金财务审计复核</td><td>审计闭环</td></tr>'
            + '<tr><td>财务管理员 ↔ 风控管理员</td><td>异常交易联查联审</td><td>信息互通</td></tr>'
            + '<tr><td>风控管理员 → 支付渠道管理员</td><td>熔断事件通知/渠道风控联动</td><td>告警推送</td></tr>'
            + '<tr><td>风控管理员 → 供应商务管理员</td><td>供应商异常通知</td><td>告警推送</td></tr>'
            + '<tr><td>支付渠道管理员 ↔ 财务管理员</td><td>支付对账核验</td><td>数据一致</td></tr>'
            + '</tbody></table>'
        },
        {
          type: 'section',
          title: '卡片关联说明',
          html: '<div class="ann-section-desc">此统计卡片（供应商总数 86）位于仪表盘首页，是 <strong>供应商务管理员</strong> 与 <strong>商务管理员</strong> 协作的核心入口：</div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>供应商总数</strong> — 反映供应商务管理员的供应商入驻管理成果</li>'
            + '<li><strong>+3 本月新增</strong> — 体现商务管理员的分销渠道开发进度</li>'
            + '<li><strong>点击跳转</strong> → suppliers.html，进入供应商全生命周期管理</li>'
            + '<li><strong>协作闭环</strong>：供应商入驻(J1) → 商品供给(J2) → 订单分配(J4→J5) → 结算对账(J6)</li>'
            + '</ul>'
        }
      ]
    },

    'product-create-btn': {
      id: 20,
      title: '新建商品',
      moduleName: '商品创建',
      pages: 1,
      jLoop: 'J1/J2',
      summary: '平台商品创建全流程——SPU/SKU 标准化录入、字段定义、审核上架与关联链路',
      content: [
        {
          type: 'section',
          title: '新建商品流程',
          html: '<div class="ann-flow-diagram">┌──────────────────────────────────────────────────────────────┐\n│                    新建商品三部曲                              │\n│                                                              │\n│  Step 1: 基本信息                      Step 2: SKU 配置       │\n│  ┌────────────────────┐               ┌──────────────────┐   │\n│  │ ·商品名称(多语言)   │               │ ·SKU 面值/规格    │   │\n│  │ ·选择类目(三级树)   │     ────▶     │ ·适用区域/货币    │   │\n│  │ ·选择品牌           │               │ ·成本价/销售价    │   │\n│  │ ·商品描述(富文本)   │               │ ·库存数量/预警    │   │\n│  │ ·商品图片(主图+辅图)│               │ ·状态(启用/禁用)  │   │\n│  └────────────────────┘               └────────┬─────────┘   │\n│                                                │             │\n│                                                ▼             │\n│                                    Step 3: 提交审核           │\n│                                    ┌──────────────────┐      │\n│                                    │ 保存草稿 → 提交   │      │\n│                                    │ 平台审核 → 上架   │      │\n│                                    └──────────────────┘      │\n└──────────────────────────────────────────────────────────────┘</div>'
        },
        {
          type: 'section',
          title: '商品概述',
          html: '<div class="ann-section-desc">平台中的商品是<strong>可销售、可交付、可结算的数字服务单位</strong>，采用 SPU/SKU 二级模型管理：</div>'
            + '<table class="ann-table"><thead><tr><th>层级</th><th>定义</th><th>内容</th></tr></thead><tbody>'
            + '<tr><td><span class="ann-tag ann-tag-flow">SPU</span></td><td>标准化产品单元</td><td>商品公共信息：名称、分类、品牌、描述、图片、标签</td></tr>'
            + '<tr><td><span class="ann-tag ann-tag-flow">SKU</span></td><td>库存量单位</td><td>销售规格：面额/规格、价格(成本/批发/销售/折扣)、库存、区域/货币/状态</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">关系模型</span><span class="ann-kv-value"><span class="ann-highlight">1 SPU : N SKU</span> — 一个商品可有多个规格（如月卡/季卡/年卡），每个规格在不同区域有独立价格和库存</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">生命周期</span><span class="ann-kv-value"><span class="ann-dot ann-dot-orange"></span>发现货源 → 商务确认 → 录入标准化 → 配置价格范围 → <span class="ann-dot ann-dot-green"></span>上架销售 → 调价/调范围 → <span class="ann-dot ann-dot-red"></span>下架/停止</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">状态流转</span><span class="ann-kv-value"><span class="ann-dot ann-dot-orange"></span>待审核 → <span class="ann-dot ann-dot-green"></span>已上架 / <span class="ann-dot ann-dot-red"></span>审核驳回（修正后重审）→ <span class="ann-dot ann-dot-red"></span>已下架</span></div>'
        },
        {
          type: 'section',
          title: 'SPU 字段概述',
          html: '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>必填</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>商品名称</strong></td><td>文本</td><td>✓</td><td>中文名称 + 英文名称，支持多语言扩展</td></tr>'
            + '<tr><td><strong>商品编码</strong></td><td>SPU编码</td><td>自动</td><td>系统自动生成（如 SPU202605010）</td></tr>'
            + '<tr><td><strong>商品分类</strong></td><td>三级树形</td><td>✓</td><td>游戏充值/视频会员/礼品卡/话费充值/音乐会员/电商卡券/软件授权/云服务/娱乐票务/生活服务/流量包/其他</td></tr>'
            + '<tr><td><strong>品牌</strong></td><td>下拉选择</td><td>-</td><td>关联品牌库，如腾讯/网易/Spotify/Netflix/爱奇艺等</td></tr>'
            + '<tr><td><strong>商品描述</strong></td><td>富文本</td><td>-</td><td>中文 + 英文描述，支持多段落、格式化</td></tr>'
            + '<tr><td><strong>商品图片</strong></td><td>多图上传</td><td>✓</td><td>主图(120×120) + 辅图(多张)，带品牌渐变色背景</td></tr>'
            + '<tr><td><strong>目标市场</strong></td><td>多选</td><td>✓</td><td>中国大陆/东南亚/北美/欧洲/其他地区，按区域独立配置 SPU 信息</td></tr>'
            + '<tr><td><strong>标签</strong></td><td>标签</td><td>-</td><td>用于搜索与推荐（如：音乐,会员,Spotify）</td></tr>'
            + '<tr><td><strong>创建时间</strong></td><td>日期</td><td>自动</td><td>商品首次录入时间</td></tr>'
            + '<tr><td><strong>更新时间</strong></td><td>日期</td><td>自动</td><td>最后修改时间</td></tr>'
            + '</tbody></table>'
        },
        {
          type: 'section',
          title: 'SKU 字段概述',
          html: '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>必填</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>SKU 编码</strong></td><td>编码</td><td>自动</td><td>系统自动生成，等宽字体展示</td></tr>'
            + '<tr><td><strong>面值/规格</strong></td><td>文本</td><td>✓</td><td>如：$10 / 月卡 / 季卡 / 年卡 / 30天 / 50元</td></tr>'
            + '<tr><td><strong>适用区域</strong></td><td>下拉</td><td>✓</td><td>中国大陆/香港/新加坡/美国/日本/韩国/印尼/马来西亚/泰国/菲律宾/越南等</td></tr>'
            + '<tr><td><strong>货币类型</strong></td><td>枚举</td><td>✓</td><td>CNY / USD / EUR / GBP / HKD / SGD / JPY / KRW / IDR / MYR / THB / PHP / VND / BRL</td></tr>'
            + '<tr><td><strong><span class="ann-highlight">成本价</span></strong></td><td>金额</td><td>✓</td><td>平台采购成本 <strong>（不对外展示，内部字段）</strong></td></tr>'
            + '<tr><td><strong>基础售价</strong></td><td>金额</td><td>✓</td><td>面向消费者的基础定价</td></tr>'
            + '<tr><td><strong>批发价</strong></td><td>金额</td><td>-</td><td>面向分销商/商户的批量采购价格</td></tr>'
            + '<tr><td><strong>销售价</strong></td><td>金额范围</td><td>✓</td><td>最终展示售价（可设区间如 ¥38-¥388）</td></tr>'
            + '<tr><td><strong>平台折扣价</strong></td><td>金额</td><td>-</td><td>活动期间调整后的售价</td></tr>'
            + '<tr><td><strong>库存数量</strong></td><td>整数</td><td>✓</td><td><span class="ann-dot ann-dot-green"></span>充足 / <span class="ann-dot ann-dot-orange"></span>中等 / <span class="ann-dot ann-dot-red"></span>低量 三级颜色标识</td></tr>'
            + '<tr><td><strong>库存预警</strong></td><td>整数</td><td>-</td><td>低于此值触发补货提醒</td></tr>'
            + '<tr><td><strong>限购数量</strong></td><td>整数</td><td>-</td><td>每人限购数量（如不填则不限制）</td></tr>'
            + '<tr><td><strong>状态</strong></td><td>枚举</td><td>✓</td><td>启用(在售) / 禁用(停售)</td></tr>'
            + '</tbody></table>'
        },
        {
          type: 'section',
          title: '商品关联项',
          html: '<div class="ann-section-desc">商品创建后与平台的以下功能模块形成关联链路：</div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>供应商关联</strong>（product-supplier-link.html）— 1 SPU 可关联 N 个供应商，设定主选/备选角色、协议价/市场价、供货库存，合作状态(合作中/已暂停)</li>'
            + '<li><strong>商品审核</strong>（product-audit.html）— 新品提交后进入审核队列，审核维度：商品信息合规性、价格合理性、描述准确性</li>'
            + '<li><strong>分类管理</strong>（product-category.html）— 三级树形分类体系维护，决定商品在商城/分销端的导航路径</li>'
            + '<li><strong>商品授权</strong>（product-auth-overview.html）— 商品授权到商户/分销商的权限矩阵视图，控制下游可见范围</li>'
            + '<li><strong>商品销售</strong>（product-sales.html）— 销售统计（销量/销售额/转化率）、销售配置、排序权重</li>'
            + '<li><strong>API 商品</strong>（product-api.html / api-product-detail.html）— 外部供应商通过 API 同步的商品，纳入统一产品中心管理</li>'
            + '<li><strong>属性字典</strong>（attribute-dictionary.html）— 商品属性模板管理（品牌/规格/颜色/尺寸等标准化字典）</li>'
            + '<li><strong>商品详情</strong>（product-detail.html）— 6 个详情 Tab：基本信息/SKU列表/价格策略/关联供应商/库存概况/多语言配置</li>'
            + '<li><strong>操作日志</strong>（operation-log.html）— 全链路操作审计（创建/编辑/上架/同步/下架），记录时间/操作人/操作类型/内容</li>'
            + '</ul>'
        }
      ]
    },

    'api-import-btn': {
      id: 21,
      title: 'API商品导入',
      moduleName: 'API商品',
      pages: 1,
      jLoop: 'J1',
      summary: 'API商品接入管理——通过标准API接口导入外部供应商商品，实时同步库存与价格',
      content: [
        {
          type: 'section',
          title: 'API商品概述',
          html: '<div class="ann-section-desc">API商品是<strong>有API接入能力的企业</strong>通过标准接口将商品接入平台，由供应商系统<strong>实时同步库存与价格</strong>，平台无需人工维护变更。</div>'
            + '<table class="ann-table"><thead><tr><th>特性</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>数据来源</strong></td><td>供应商 API 实时同步，非手动录入</td></tr>'
            + '<tr><td><strong>价格特性</strong></td><td><span class="ann-dot ann-dot-green"></span> 价格稳定、变动少，无需运营每日维护</td></tr>'
            + '<tr><td><strong>库存同步</strong></td><td><span class="ann-highlight">实时同步</span>，直连供应商库存系统，避免超卖</td></tr>'
            + '<tr><td><strong>接入门槛</strong></td><td>商户需具备 API 接入能力，平台生成 API Key 并授权后方可使用</td></tr>'
            + '<tr><td><strong>供货模式</strong></td><td>API 供货（实时同步），独立于手动/减扣模式</td></tr>'
            + '<tr><td><strong>维护方式</strong></td><td>商户通过 API 自动接入，平台运营仅需监控同步状态与异常告警</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">商品分类</span><span class="ann-kv-value">话费充值 / 流量包 / 视频会员 / 音乐会员 / 游戏点卡 / 电商卡券（6 类）</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">导入方式</span><span class="ann-kv-value">支持 <span class="ann-highlight">CSV / Excel</span> 批量导入，需先下载 API 商品规范模板，按模板格式填写后上传，系统校验后写入 API 商品库</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">生命周期</span><span class="ann-kv-value">API 接入配置 → 连接测试 → <span class="ann-dot ann-dot-green"></span> 正常同步 → 监控/告警 → <span class="ann-dot ann-dot-red"></span> 失效/下架</span></div>'
        },
        {
          type: 'section',
          title: 'API业务逻辑',
          html: '<div class="ann-section-desc"><strong>🔗 API 连接状态流转</strong></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">状态链路</span><span class="ann-kv-value"><span class="ann-dot ann-dot-orange"></span>待连接 → <span class="ann-dot ann-dot-blue"></span>连接中 → <span class="ann-dot ann-dot-green"></span>成功/正常 → <span class="ann-dot ann-dot-orange"></span>测试 → <span class="ann-dot ann-dot-red"></span>失败/失效</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">触发条件</span><span class="ann-kv-value">商户提交 API Endpoint + 认证凭证后，平台发起连接请求 → 返回 HTTP 200 且数据格式校验通过 → 标记为「成功」；失败则标记为「失败」，支持重试</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">状态回退</span><span class="ann-kv-value">正常 → 连续失败 N 次或心跳超时 → 自动降级为「失效」，触发告警通知运营介入</span></div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📥 API 商品导入流程</strong>（操作栏「API商品导入」按钮 → #apiImportModal）</div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">Step 1</span><span class="ann-kv-value">下载 API 商品规范模板（.csv / .xlsx），按模板字段填写商品数据</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">Step 2</span><span class="ann-kv-value">点击上传区或拖拽文件到上传区 → 前端校验文件格式与大小 → 显示文件名和大小</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">Step 3</span><span class="ann-kv-value">点击「开始导入」→ <span class="ann-highlight">系统解析文件</span>，逐行校验字段（必填项/格式/枚举值）→ 校验通过则写入 apiProductData；校验失败则跳过并记录错误行</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">Step 4</span><span class="ann-kv-value">导入完成 → Toast 提示成功/失败数量 → 刷新列表 → 新导入商品默认状态「已下架」+ API状态「待连接」</span></div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔄 批量操作逻辑</strong>（操作栏 5 个按钮）</div>'
            + '<table class="ann-table"><thead><tr><th>按钮</th><th>触发函数</th><th>业务逻辑</th></tr></thead><tbody>'
            + '<tr><td><strong>批量上架</strong></td><td>batchApiShelf(\'on\')</td><td>校验选中行 → 未选则 toast 错误 → 已选则弹出确认弹窗 → 确认后更新 status 为「已上架」→ 重新渲染</td></tr>'
            + '<tr><td><strong>批量下架</strong></td><td>batchApiShelf(\'off\')</td><td>同上 → 更新 status 为「已下架」</td></tr>'
            + '<tr><td><strong>批量连接</strong></td><td>batchConnectApi()</td><td>对选中的「待连接/失效」状态商品发起 API 连接请求 → 更新 apiStatus → 重新渲染</td></tr>'
            + '<tr><td><strong>API商品规范下载</strong></td><td>downloadApiTemplate()</td><td>下载包含字段说明的 CSV/Excel 模板文件</td></tr>'
            + '<tr><td><strong>API商品导入</strong></td><td>importApiProducts()</td><td>打开 #apiImportModal 导入弹窗，执行上述 4 步导入流程</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔁 API 同步与下游联动</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>库存实时同步</strong>：供应商 API 返回实时库存数据 → 平台商品中心更新可售库存 → 分销商选品页/消费者端即时生效</li>'
            + '<li><strong>价格实时同步</strong>：供应商调价 → API 推送或平台定时拉取 → 更新批发价/销售价 → 下游订单以最新价格结算</li>'
            + '<li><strong>支付路由联动</strong>：API 商品作为路由目标（payment-routing.html），按价格/API成功率/地域三维匹配最优供货渠道</li>'
            + '<li><strong>熔断保护机制</strong>：API 调用失败率超过阈值 → 自动触发熔断（circuit-breaker.html）→ 临时降级到备选供应商或暂停该商品售卖</li>'
            + '<li><strong>订单回调履约</strong>：消费者下单 → 平台通过 API 回调供应商系统 → 供应商履约返回卡密/凭证 → 订单状态实时回写（order-management.html）</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: 'API商品字段概述',
          html: '<div class="ann-section-desc"><strong>列表层字段</strong>（product-api.html 数据表格 12 列）：</div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>复选框</strong></td><td>Boolean</td><td>批量选择，支持全选/反选，用于批量上架/下架/连接操作</td></tr>'
            + '<tr><td><strong>序号</strong></td><td>整数</td><td>列表行序号</td></tr>'
            + '<tr><td><strong>商品名称</strong></td><td>文本</td><td>API 商品的可读名称（如「短信验证码 API」）</td></tr>'
            + '<tr><td><strong><span class="ann-highlight">API码</span></strong></td><td>编码</td><td>API 唯一标识码（如 SMS_VERIFY），用于接口调用与路由匹配，全局唯一不可重复</td></tr>'
            + '<tr><td><strong>分类</strong></td><td>枚举</td><td>话费充值/流量包/视频会员/音乐会员/游戏点卡/电商卡券</td></tr>'
            + '<tr><td><strong>成本价</strong></td><td>金额</td><td>平台采购成本（内部字段，不对外展示）</td></tr>'
            + '<tr><td><strong>库存</strong></td><td>整数</td><td>实时从供应商 API 同步的可售库存数量</td></tr>'
            + '<tr><td><strong>批发价</strong></td><td>金额</td><td>面向分销商/商户的批量采购价格</td></tr>'
            + '<tr><td><strong>销售价</strong></td><td>金额</td><td>面向终端消费者的零售价格</td></tr>'
            + '<tr><td><strong>目标市场</strong></td><td>文本</td><td>中国大陆/全球 等投放区域</td></tr>'
            + '<tr><td><strong>API状态</strong></td><td>枚举(7种)</td><td><span class="ann-dot ann-dot-orange"></span>待连接 → <span class="ann-dot ann-dot-blue"></span>连接中 → <span class="ann-dot ann-dot-green"></span>成功/正常 → <span class="ann-dot ann-dot-orange"></span>测试 → <span class="ann-dot ann-dot-red"></span>失败/失效</td></tr>'
            + '<tr><td><strong>状态</strong></td><td>枚举</td><td>已上架 / 已下架</td></tr>'
            + '<tr><td><strong>操作</strong></td><td>按钮组</td><td>查看(→api-product-detail.html) / 编辑(→api-product-edit.html)</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>详情层字段</strong>（api-product-detail.html 基础信息卡片 11 字段）：</div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>商品名称</td><td>同列表层</td></tr>'
            + '<tr><td>API码</td><td>同列表层</td></tr>'
            + '<tr><td>商品分类</td><td>同列表层</td></tr>'
            + '<tr><td>商品状态</td><td><span class="ann-dot ann-dot-green"></span>已上架 / <span class="ann-dot ann-dot-red"></span>已下架</td></tr>'
            + '<tr><td>成本价</td><td>同列表层</td></tr>'
            + '<tr><td>库存</td><td>实时可售库存量</td></tr>'
            + '<tr><td>批发价</td><td>同列表层</td></tr>'
            + '<tr><td>销售价</td><td>同列表层</td></tr>'
            + '<tr><td>目标市场</td><td>同列表层</td></tr>'
            + '<tr><td>创建时间</td><td>API 商品首次接入时间</td></tr>'
            + '<tr><td>更新时间</td><td>最后同步/编辑时间</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>SKU 层字段</strong>（api-product-detail.html SKU列表Tab 10 列）：</div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>SKU编码</td><td>系统自动生成（如 SKU-API001-01）</td></tr>'
            + '<tr><td>规格</td><td>如「国内短信/1000条」「全国通用/1GB」</td></tr>'
            + '<tr><td>国家/地区</td><td>中国大陆 / 全球 / 指定国家</td></tr>'
            + '<tr><td>面值</td><td>SKU 面额（如 0.035 / 2.50）</td></tr>'
            + '<tr><td>成本价</td><td>该 SKU 的平台采购成本</td></tr>'
            + '<tr><td>批发价</td><td>该 SKU 的批发价格</td></tr>'
            + '<tr><td>销售价</td><td>该 SKU 的零售价格</td></tr>'
            + '<tr><td>库存</td><td>该 SKU 的可售库存</td></tr>'
            + '<tr><td>状态</td><td>启用(在售) / 禁用(停售)</td></tr>'
            + '<tr><td>操作</td><td>查看 SKU 详情</td></tr>'
            + '</tbody></table>'
        },
        {
          type: 'section',
          title: 'API商品关联项',
          html: '<div class="ann-section-desc">API商品接入后与平台的以下功能模块形成关联链路：</div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>API商品详情</strong>（api-product-detail.html）— 4 个 Tab：SKU列表 / 关联供应商 / 分销授权 / 操作日志，支持查看/编辑/上下架</li>'
            + '<li><strong>API商品编辑</strong>（api-product-edit.html）— 商品基本信息 + SKU 配置编辑表单</li>'
            + '<li><strong>产品中心</strong>（product-list.html）— API 商品纳入产品中心统一管理，可配置到商城和分销渠道</li>'
            + '<li><strong>供应商关联</strong>（product-supplier-link.html）— API 商品可关联主选/备选供应商，设定供货角色与供应价格</li>'
            + '<li><strong>商品授权</strong>（product-auth-overview.html）— API 商品授权到商户/分销商的权限矩阵</li>'
            + '<li><strong>支付路由</strong>（payment-routing.html）— API 商品作为路由目标，按价格/成功率/地域匹配最优供货渠道</li>'
            + '<li><strong>熔断管理</strong>（circuit-breaker.html / supplier-circuit-breaker.html）— API 调用失败率过高时自动触发熔断保护</li>'
            + '<li><strong>订单管理</strong>（order-management.html）— API 商品订单通过 API 回调完成履约，状态实时回写</li>'
            + '<li><strong>操作日志</strong>（operation-log.html）— API 商品全链路操作审计</li>'
            + '</ul>'
        }
      ]
    },

    /* ===== Supplier-Side Module Annotations [50]-[57] ===== */
    'module-supplier-dashboard': {
      id: 50,
      title: 'M1 工作台',
      moduleName: '工作台',
      pages: 1,
      summary: '供应商运营仪表盘——核心指标看板、健康度监控、待办事项、库存预警',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc"><strong>模块定位</strong>：供应商登录后的首页工作台，承担运营仪表盘角色。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属页面</span><span class="ann-kv-value">dashboard.html</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心职责</span><span class="ann-kv-value">核心指标实时展示（今日订单量、交易额、待处理订单、异常订单）→ 健康度监控面板（成功率、P95 响应时间、可用性三维指标）→ 待处理订单快速处理入口 → 商品库存状态预警看板 → 支持导出运营报告</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">关联页面</span><span class="ann-kv-value">orders.html#pending ← 待处理订单「处理」按钮跳转 / orders.html ← 统计卡片点击跳转 / products.html ← 库存不足商品行点击跳转</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>📊 核心指标计算规则</strong></div>'
            + '<table class="ann-table"><thead><tr><th>指标</th><th>计算逻辑</th></tr></thead><tbody>'
            + '<tr><td><strong>今日订单量</strong></td><td>统计当天 created_at ∈ [00:00, 23:59] 的订单总数（含待处理、处理中、已完成）</td></tr>'
            + '<tr><td><strong>今日交易额</strong></td><td>当天已完成订单交易金额汇总</td></tr>'
            + '<tr><td><strong>待处理订单</strong></td><td>状态为「待确认」或「待发货」的订单数，含超时提醒标记</td></tr>'
            + '<tr><td><strong>异常订单</strong></td><td>状态为「异常」或履约失败的订单数，需人工介入</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🏥 健康度监控规则</strong></div>'
            + '<table class="ann-table"><thead><tr><th>指标</th><th>计算方式</th><th>健康阈值</th></tr></thead><tbody>'
            + '<tr><td><strong>成功率</strong></td><td>已完成订单数 / (已完成 + 失败) × 100%</td><td>≥ 95%</td></tr>'
            + '<tr><td><strong>P95 响应时间</strong></td><td>订单从确认到发货的 P95 耗时</td><td>≤ 800ms</td></tr>'
            + '<tr><td><strong>可用性</strong></td><td>近 30 天服务可用时长 / 总时长 × 100%</td><td>≥ 99.5%</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:8px;">健康度颜色标识：<span class="ann-dot ann-dot-green"></span>绿色(良好) / <span class="ann-dot ann-dot-orange"></span>黄色(警告) / <span class="ann-dot ann-dot-red"></span>红色(危险)，通过 7 天趋势图(Chart.js 折线图)辅助判断</div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>⏰ 待处理订单超时规则</strong></div>'
            + '<table class="ann-table"><thead><tr><th>订单类型</th><th>超时阈值</th><th>超时行为</th></tr></thead><tbody>'
            + '<tr><td><strong>待确认订单</strong></td><td>下单后 30 分钟</td><td>行高亮红色警告，显示剩余分钟数倒计时</td></tr>'
            + '<tr><td><strong>待发货订单</strong></td><td>确认后 2 小时</td><td>行高亮橙色警告</td></tr>'
            + '</tbody></table>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>统计卡片字段</strong>（4 个指标卡）：</div>'
            + '<table class="ann-table"><thead><tr><th>字段名</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>todayOrdersCount</strong></td><td>Number</td><td>今日订单量 + 环比趋势百分比</td></tr>'
            + '<tr><td><strong>todayRevenue</strong></td><td>Number (¥)</td><td>今日交易额 + 环比趋势百分比</td></tr>'
            + '<tr><td><strong>pendingOrdersCount</strong></td><td>Number</td><td>待处理订单数 + 提醒文案</td></tr>'
            + '<tr><td><strong>abnormalOrdersCount</strong></td><td>Number</td><td>异常订单数</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>健康度监控字段</strong>：</div>'
            + '<table class="ann-table"><thead><tr><th>字段名</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>successRate</strong></td><td>Number (%)</td><td>履约成功率</td></tr>'
            + '<tr><td><strong>p95ResponseTime</strong></td><td>Number (ms)</td><td>P95 响应时间</td></tr>'
            + '<tr><td><strong>availability</strong></td><td>Number (%)</td><td>服务可用性</td></tr>'
            + '<tr><td><strong>healthChart</strong></td><td>Chart</td><td>7 天趋势折线图数据源</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>商品库存状态字段</strong>：productName（商品名称+SKU编码）/ currentStock（当前库存量）/ warningThreshold（预警阈值）/ statusBar（库存水位进度条：<span class="ann-dot ann-dot-green"></span>绿/<span class="ann-dot ann-dot-orange"></span>黄/<span class="ann-dot ann-dot-red"></span>红）</div>'
        },
        {
          type: 'section',
          title: '交互行为',
          html: '<table class="ann-table"><thead><tr><th>触发元素</th><th>行为</th></tr></thead><tbody>'
            + '<tr><td><strong>统计卡片点击</strong></td><td>跳转对应管理页面 (orders.html)</td></tr>'
            + '<tr><td><strong>待办事项行「处理」按钮</strong></td><td>跳转 orders.html#pending</td></tr>'
            + '<tr><td><strong>健康度监控 hover</strong></td><td>展示各维度详细数据</td></tr>'
            + '<tr><td><strong>[导出报告] 按钮</strong></td><td>导出运营报告（CSV/PDF）</td></tr>'
            + '<tr><td><strong>[查看全部] 按钮</strong></td><td>跳转对应功能页面</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'module-supplier-products': {
      id: 51,
      title: 'M2 商品管理',
      moduleName: '商品管理',
      pages: 3,
      summary: '商品全生命周期管理——SPU/SKU 创建编辑、三步向导发布、审核追踪、多语言配置',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc"><strong>模块定位</strong>：供应商商品全生命周期管理中心，涵盖商品发布（三步向导）、列表管理、详情查看、审核追踪。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">页面关系</span><span class="ann-kv-value"><strong>products.html</strong>（列表总览/筛选/批量操作）→ <strong>product-detail.html</strong>（5 个 Tab 详情：基本信息/SKU管理/销售数据/多语言配置/操作日志）→ <strong>product-form.html</strong>（三步向导：基本信息→SKU配置→多语言配置）</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心职责</span><span class="ann-kv-value">商品 SPU/SKU 的创建、编辑、下架、删除 → 供货模式管理（手动/手动减扣/自动减扣，变更需平台审批）→ 多语言/多地区本地化配置 → 商品审核状态追踪（含价格变更审核、供货模式变更审核）→ 销售数据与 SKU 销量分布分析</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>🔄 商品生命周期状态机</strong></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">完整流转</span><span class="ann-kv-value"><span class="ann-dot ann-dot-orange"></span>创建/编辑 → <span class="ann-dot ann-dot-orange"></span>审核中(pending) → <span class="ann-dot ann-dot-green"></span>在售(active) / <span class="ann-dot ann-dot-red"></span>已驳回(rejected) → 重新编辑 / <span class="ann-dot ann-dot-red"></span>已下架(inactive) → 重新上架 → <span class="ann-dot ann-dot-orange"></span>审核中</span></div>'
            + '<table class="ann-table" style="margin-top:8px;"><thead><tr><th>状态</th><th>颜色</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>审核中</strong></td><td><span class="ann-dot ann-dot-orange"></span>黄色</td><td>提交后等待平台审核</td></tr>'
            + '<tr><td><strong>在售</strong></td><td><span class="ann-dot ann-dot-green"></span>绿色</td><td>审核通过，可供分销商采购</td></tr>'
            + '<tr><td><strong>已下架</strong></td><td><span class="ann-dot" style="background:#6B7280"></span>灰色</td><td>供应商主动下架</td></tr>'
            + '<tr><td><strong>已驳回</strong></td><td><span class="ann-dot ann-dot-red"></span>红色</td><td>审核不通过，需修改后重提</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🏷️ 审核类型与标记</strong></div>'
            + '<table class="ann-table"><thead><tr><th>审核类型</th><th>触发条件</th><th>标记样式</th></tr></thead><tbody>'
            + '<tr><td><strong>新商品审核</strong></td><td>新建商品提交</td><td><span class="ann-tag" style="background:#059669;color:#fff">绿色标签</span></td></tr>'
            + '<tr><td><strong>价格变更审核</strong></td><td>编辑 SKU 供应价格</td><td><span class="ann-tag ann-tag-flow">黄色标签「价格审核中」</span></td></tr>'
            + '<tr><td><strong>供货模式变更审核</strong></td><td>切换供货模式</td><td><span class="ann-tag" style="background:#3B82F6;color:#fff">蓝色标签「模式变更审核中」</span></td></tr>'
            + '</tbody></table>'
            + '<blockquote><p>⚠️ <strong>供货模式变更规则</strong>：切换供货模式（manual/deduction/auto_deduction）需平台管理员审批后方可生效。防止恶意变更影响下游分销商采购。</p></blockquote>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📋 三步向导流程</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>步骤 1 - 基本信息</strong>：商品名称、SPU 编码、分类、品牌、适用平台、商品图片上传、简介/详情</li>'
            + '<li><strong>步骤 2 - SKU 配置</strong>：添加 SKU 规格卡片（规格名称、供应价格、库存、预警值），支持多 SKU 动态增减</li>'
            + '<li><strong>步骤 3 - 多语言配置</strong>：按地区/语言 Tab 切换，配置本地化商品名称 + 建议售价</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '商品列表字段概述',
          html: '<div class="ann-section-desc"><strong>筛选栏</strong>（7 个筛选项）：搜索框（商品名称/SPU编码模糊搜索）/ 商品类型（正常/API）/ 供货模式（手动/手动减扣/自动减扣，⚠️变更需平台审批）/ 商品分类 / 商品状态（全部/在售/审核中/已下架/已驳回）/ [搜索]/[重置]</div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>统计卡片</strong>：商品总量 / 已上架 / 审核中 / 已下架</div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>数据表格列</strong>：商品信息（缩略图+名称+SPU编码）/ 商品类型 / 供货模式 ⚠️变更需平台审批 / 分类 / SKU数量 / 总库存 / 状态 / 操作（[编辑][下架][删除]）</div>'
        },
        {
          type: 'section',
          title: '交互行为',
          html: '<table class="ann-table"><thead><tr><th>触发元素</th><th>行为</th></tr></thead><tbody>'
            + '<tr><td><strong>[发布新商品]</strong></td><td>跳转 product-form.html</td></tr>'
            + '<tr><td><strong>筛选条件变更</strong></td><td>实时过滤表格数据</td></tr>'
            + '<tr><td><strong>[编辑]</strong></td><td>跳转 product-form.html?id=XXX</td></tr>'
            + '<tr><td><strong>[下架]</strong></td><td>弹出下架确认弹窗，选择原因后确认</td></tr>'
            + '<tr><td><strong>[删除]</strong></td><td>二次确认后删除商品</td></tr>'
            + '<tr><td><strong>表格行点击</strong></td><td>跳转 product-detail.html?id=XXX</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'module-supplier-orders': {
      id: 52,
      title: 'M3 订单管理',
      moduleName: '订单管理',
      pages: 4,
      summary: '订单全生命周期管理——总览看板、Tab 分类、批量操作、履约时间线、订单详情',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc"><strong>模块定位</strong>：供应商订单全生命周期管理中心，从订单接收、确认、履约到完成/失败的闭环管理。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">页面关系</span><span class="ann-kv-value"><strong>orders.html</strong>（订单总览/Tab切换/筛选）→ <strong>processing-orders.html</strong>（处理中订单卡片视图+时间线）→ <strong>completed-orders.html</strong>（已完成订单归档+导出）→ <strong>order-detail.html</strong>（详情+卡密交付+操作记录）</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心职责</span><span class="ann-kv-value">订单总览看板（核心指标 + Tab 分类 + 筛选 + 批量操作）→ 处理中订单卡片视图与履约时间线追踪 → 已完成订单归档与导出 → 订单详情（基本信息、商品信息、物流/交付信息、操作历史）</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>🔄 供应商订单状态机</strong></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">完整流转</span><span class="ann-kv-value"><span class="ann-dot ann-dot-orange"></span>待确认(pending_confirm) → <span class="ann-dot ann-dot-orange"></span>待发货(pending_ship) → <span class="ann-dot ann-dot-green"></span>已完成(completed) / <span class="ann-dot ann-dot-red"></span>异常(abnormal) / <span class="ann-dot" style="background:#6B7280"></span>已取消(cancelled)</span></div>'
            + '<table class="ann-table" style="margin-top:8px;"><thead><tr><th>状态</th><th>颜色</th><th>底层逻辑</th></tr></thead><tbody>'
            + '<tr><td><strong>待确认</strong></td><td><span class="ann-dot ann-dot-orange"></span>黄色</td><td>分销商下单后等待供应商确认</td></tr>'
            + '<tr><td><strong>待发货</strong></td><td><span class="ann-dot" style="background:#EA580C"></span>橙色</td><td>供应商已确认，等待履约发货</td></tr>'
            + '<tr><td><strong>已完成</strong></td><td><span class="ann-dot ann-dot-green"></span>绿色</td><td>履约完成，卡密/凭证已交付</td></tr>'
            + '<tr><td><strong>异常</strong></td><td><span class="ann-dot ann-dot-red"></span>红色</td><td>履约失败或卡密无效等异常情况</td></tr>'
            + '<tr><td><strong>已取消</strong></td><td><span class="ann-dot" style="background:#6B7280"></span>灰色</td><td>订单已取消，资金退回</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>⏱️ 订单履约时间线</strong></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">5 节点</span><span class="ann-kv-value">订单创建 → 供应商确认 → 库存扣减 → 卡密发货 → 订单完成。每个节点含：完成状态、完成时间、操作人。进行中节点显示倒计时动画。</span></div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📦 批量操作规则</strong></div>'
            + '<table class="ann-table"><thead><tr><th>操作</th><th>前置条件</th><th>效果</th></tr></thead><tbody>'
            + '<tr><td><strong>批量确认</strong></td><td>选中订单均为「待确认」</td><td>批量确认选中订单</td></tr>'
            + '<tr><td><strong>批量发货</strong></td><td>选中订单均为「待发货」</td><td>批量执行履约发货</td></tr>'
            + '<tr><td><strong>批量拒绝</strong></td><td>选中订单均为「待确认」</td><td>批量拒绝并取消订单</td></tr>'
            + '</tbody></table>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>统计指标卡片</strong>（orders.html）：今日新增(fa-plus-circle) / 处理中(fa-spinner) / 今日完成(fa-check-circle) / 今日失败(fa-times-circle)</div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>Tab 切换</strong>（orders.html）：全部订单 / 待确认(数量徽标) / 待发货(数量徽标) / 已完成 / 异常(数量徽标)</div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>数据表格列</strong>（completed-orders.html）：订单号(16位) / 分销商 / 商品(名称+SKU) / 数量 / 订单金额(含币种) / 履约方式(手动/规则自动/API回调) / 完成时间 / 操作([查看详情])</div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>订单详情</strong>（order-detail.html）：订单编号(大字号+复制按钮) / 订单状态徽章 / 基本信息网格(创建时间/分销商/支付方式/订单金额) / 履约信息(方式+时间线5节点) / 交付记录(卡密交付历史)</div>'
        }
      ]
    },

    'module-supplier-fulfillment': {
      id: 53,
      title: 'M4 履约中心',
      moduleName: '履约中心',
      pages: 3,
      summary: '三种履约方式管理中心——手动履约、P1-P4自动规则、API回调配置',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc"><strong>模块定位</strong>：供应商履约能力管理中心，统一管理三种履约方式（手动履约、规则自动履约、API回调履约）及其配置。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">页面关系</span><span class="ann-kv-value"><strong>fulfillment.html</strong>（履约概览/Tab切换）→ <strong>auto-fulfillment-rules.html</strong>（P1-P4 规则编排）→ <strong>api-callback-config.html</strong>（API端点管理+测试+日志）</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心职责</span><span class="ann-kv-value">履约概览看板（Tab 切换三种履约方式统计）→ 手动履约订单处理（含筛选、批量操作、分页）→ 自动履约规则编排（P1-P4 优先级链式匹配）→ API 回调配置（端点管理、连接测试、回调日志）→ 履约失败自动降级与告警</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>🔀 三种履约方式对比</strong></div>'
            + '<table class="ann-table"><thead><tr><th>履约方式</th><th>适用场景</th><th>核心能力</th><th>库存依赖</th></tr></thead><tbody>'
            + '<tr><td><strong>手动履约</strong></td><td>高价值、需人工审核</td><td>供应商手动确认发货</td><td>需预先录入库存</td></tr>'
            + '<tr><td><strong>规则自动履约</strong></td><td>标准高频订单</td><td>系统按 P1→P4 优先级链式匹配</td><td>需预先录入库存</td></tr>'
            + '<tr><td><strong>API 回调履约</strong></td><td>对接第三方库存系统</td><td>实时回调查询可用码并扣减</td><td>依赖第三方 API 响应</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>⚡ 优先级链式匹配流程（P1→P4）</strong></div>'
            + '<div class="ann-flow-diagram">订单进入自动履约 → P1 规则匹配 → [成功]自动发货 / [失败]→ P2 规则匹配 → [成功]自动发货 / [失败]→ P3 规则匹配 → [成功]自动发货 / [失败]→ P4 规则匹配 → [成功]自动发货 / [全部失败]→ 标记为异常订单，通知人工介入</div>'
            + '<blockquote><p>⚠️ <strong>重要业务规则</strong>：当主供应商(P1)履约失败时，系统按优先级自动切换至P2→P3→P4，无需人工干预。全部规则失败后订单进入「异常」状态。</p></blockquote>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔌 API 回调履约流程</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>正常流程</strong>：订单创建 → API 回调请求(查询可用码) → 供应商 API 返回卡密 → 库存扣减 → 卡密交付 → 订单完成</li>'
            + '<li><strong>失败重试</strong>：最多 3 次，间隔 1s/2s/5s → 仍失败 → 订单异常</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>履约概览 Tab 结构</strong>（fulfillment.html）：</div>'
            + '<table class="ann-table"><thead><tr><th>Tab</th><th>统计卡片</th><th>数据表格</th></tr></thead><tbody>'
            + '<tr><td><strong>手动履约</strong></td><td>待处理数/今日完成/成功率</td><td>待处理订单列表（含倒计时）</td></tr>'
            + '<tr><td><strong>规则自动履约</strong></td><td>启用规则数/今日完成/成功率</td><td>活跃规则列表（P1-P4排列）</td></tr>'
            + '<tr><td><strong>API 回调履约</strong></td><td>API端点数/今日完成/平均响应</td><td>端点状态列表（含健康度）</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>自动履约规则卡片</strong>（auto-fulfillment-rules.html）：规则名称 / 触发条件（适用商品品类/SKU/订单金额区间）/ 优先级（P1最高→P4最低）/ 状态开关(启用/禁用) / 操作([编辑][复制][删除])</div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>API 回调端点状态</strong>：<span class="ann-dot ann-dot-green"></span>正常(健康度≥95%) / <span class="ann-dot ann-dot-orange"></span>警告(80-94%) / <span class="ann-dot ann-dot-red"></span>异常(<80%) / <span class="ann-dot" style="background:#6B7280"></span>停用</div>'
        }
      ]
    },

    'module-supplier-inventory': {
      id: 54,
      title: 'M5 库存管理',
      moduleName: '库存管理',
      pages: 1,
      summary: '库存状态管理中心——分类统计、卡密管理、API码管理、预警阈值',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc"><strong>模块定位</strong>：供应商库存状态管理中心，统一管理正常商品卡密库存和 API 商品码库同步。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属页面</span><span class="ann-kv-value">inventory.html</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心职责</span><span class="ann-kv-value">库存总览看板（SKU 总数、库存充足/预警/断货分类统计）→ 库存概览（正常商品 + API 商品的 SKU 库存状态）→ 卡密管理（批量导入、导出、生成、作废）→ API 码管理（端点配置、同步记录、状态监控）→ 库存预警阈值设置与自动告警</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>📊 库存分类统计规则</strong></div>'
            + '<table class="ann-table"><thead><tr><th>分类</th><th>判断条件</th><th>颜色</th></tr></thead><tbody>'
            + '<tr><td><strong>库存充足</strong></td><td>当前库存 ≥ 预警值 × 2（即 50% 以上）</td><td><span class="ann-dot ann-dot-green"></span>绿色</td></tr>'
            + '<tr><td><strong>库存预警</strong></td><td>0 < 当前库存 < 预警值 × 2（0-50%）</td><td><span class="ann-dot ann-dot-orange"></span>黄色</td></tr>'
            + '<tr><td><strong>已断货/异常</strong></td><td>当前库存 = 0（正常商品）或 API 连接异常（API 商品）</td><td><span class="ann-dot ann-dot-red"></span>红色</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔄 库存扣减优先级</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>预留库存</strong> → 先将库存标记为「预留」（不可被其他订单使用）</li>'
            + '<li><strong>实际扣减</strong> → 履约完成后将预留转为实际消耗</li>'
            + '<li><strong>释放预留</strong> → 若履约失败/超时，释放预留库存回可用池</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔐 库存操作权限</strong></div>'
            + '<table class="ann-table"><thead><tr><th>操作</th><th>正常商品</th><th>API商品</th></tr></thead><tbody>'
            + '<tr><td><strong>入库</strong></td><td><span class="ann-dot ann-dot-green"></span>可操作</td><td><span class="ann-dot ann-dot-red"></span>不可操作（API异步同步）</td></tr>'
            + '<tr><td><strong>出库</strong></td><td><span class="ann-dot ann-dot-green"></span>可操作</td><td><span class="ann-dot ann-dot-red"></span>不可操作（API自动分配）</td></tr>'
            + '<tr><td><strong>设置预警值</strong></td><td><span class="ann-dot ann-dot-green"></span>可操作</td><td><span class="ann-dot ann-dot-green"></span>可操作</td></tr>'
            + '<tr><td><strong>批量导入卡密</strong></td><td><span class="ann-dot ann-dot-green"></span>可操作</td><td><span class="ann-dot ann-dot-red"></span>不可操作</td></tr>'
            + '</tbody></table>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>数据表格列</strong>（库存概览）：SKU编码 / 商品名称 / 规格 / 总库存 / 可用库存(减预留) / 预留数量 / 预警值 / 状态（<span class="ann-dot ann-dot-green"></span>充足/<span class="ann-dot ann-dot-orange"></span>预警/<span class="ann-dot ann-dot-red"></span>不足）/ 操作([入库][出库][设置预警值])</div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>卡密数据表格</strong>：卡密编号 / 所属SKU / 面值 / 状态（<span class="ann-dot ann-dot-green"></span>未使用/<span class="ann-dot" style="background:#6B7280"></span>已使用/<span class="ann-dot ann-dot-red"></span>已过期）/ 导入时间 / 使用时间 / 操作([查看][作废])</div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>API码同步记录表格</strong>：同步时间 / 同步类型(库存查询/码密获取) / 请求ID / 状态(成功/失败/超时) / 数量</div>'
        }
      ]
    },

    'module-supplier-after-sales': {
      id: 55,
      title: 'M6 售后管理',
      moduleName: '售后管理',
      pages: 3,
      summary: '售后与争议处理中心——售后申请、争议仲裁、退款管理、责任认定',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc"><strong>模块定位</strong>：供应商售后与争议处理中心，覆盖售后申请处理、争议仲裁、退款管理的完整售后闭环。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">页面关系</span><span class="ann-kv-value"><strong>after-sales.html</strong>（售后申请处理）→ <strong>dispute-list.html</strong>（争议处理中心/责任认定/扣款记录）→ <strong>refund-management.html</strong>（退款确认/拒绝/申诉）</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心职责</span><span class="ann-kv-value">售后申请处理（查看、响应、解决消费者售后请求）→ 争议处理中心（平台客服介入的责任认定与仲裁）→ 退款管理（确认退款/拒绝退款/申诉）→ 售后统计看板（待处理、处理中、已解决、争议率）</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>📋 售后处理流程</strong></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">正常流程</span><span class="ann-kv-value">消费者发起售后申请 → 供应商确认 → 协商处理 → 解决关闭</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">升级流程</span><span class="ann-kv-value">24h 未响应 → 自动升级争议 / 无法协商一致 → 进入争议仲裁流程</span></div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🏷️ 售后申请类型分类</strong></div>'
            + '<table class="ann-table"><thead><tr><th>类型</th><th>说明</th><th>处理方式</th></tr></thead><tbody>'
            + '<tr><td><strong>未收到货</strong></td><td>消费者付款后未收到卡密/凭证</td><td>补发卡密 或 退款</td></tr>'
            + '<tr><td><strong>卡密无效</strong></td><td>收到的卡密无法使用</td><td>补发新码 或 退款</td></tr>'
            + '<tr><td><strong>质量问题</strong></td><td>商品与描述不符或功能异常</td><td>协商补偿 或 退款</td></tr>'
            + '<tr><td><strong>使用问题</strong></td><td>消费者使用中遇到的操作问题</td><td>提供使用指导</td></tr>'
            + '<tr><td><strong>其他</strong></td><td>上述未涵盖的售后问题</td><td>个案协商处理</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>⚖️ 争议责任认定规则</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>供应商责任</strong>：商品质量问题、卡密无效、未按时发货 → 扣款/退款/降级</li>'
            + '<li><strong>分销商/消费者责任</strong>：误操作、逾期售后、虚假投诉 → 驳回争议</li>'
            + '<li><strong>平台仲裁</strong>：双方均有责任 → 按比例分摊退款</li>'
            + '</ul>'
            + '<blockquote><p>⚠️ <strong>重要业务规则</strong>：虚拟商品一经交付原则上不支持退款。若出现质量问题或纠纷，消费者需通过「发起争议」流程处理，由平台客服介入裁决。</p></blockquote>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>售后统计卡片</strong>（after-sales.html）：待处理 / 处理中 / 已解决 / 今日新增</div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>售后申请列表</strong>：申请编号 / 订单号 / 商品名称(商品+SKU) / 申请类型(退款/补发/投诉) / 申请原因 / 状态(待处理/处理中/已解决/已拒绝) / 提交时间 / 操作([处理][查看详情])</div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>争议统计卡片</strong>（dispute-list.html）：待认定 / 责任方:供应商 / 责任方:分销商 / 已完结</div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>退款 Tab</strong>（refund-management.html）：待处理（确认退款/拒绝退款/查看详情）/ 已退款 / 申诉记录</div>'
        }
      ]
    },

    'module-supplier-finance': {
      id: 56,
      title: 'M7 财务结算',
      moduleName: '财务结算',
      pages: 2,
      summary: '财务资金管理中心——钱包余额、收支明细、提现、结算周期对账',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc"><strong>模块定位</strong>：供应商财务资金管理中心，统一管理钱包余额、收支明细、提现操作与结算周期对账。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">页面关系</span><span class="ann-kv-value"><strong>wallet.html</strong>（钱包余额/收支明细/提现）→ <strong>settlements.html</strong>（结算记录/结算周期/结算单下载）</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心职责</span><span class="ann-kv-value">钱包余额概览（可用余额、本月收入、待结算、冻结金额）→ 收支明细查询（按类型筛选订单收入/退款/提现/返利）→ 提现管理（绑定银行账户、提现申请、提现记录）→ 结算管理（结算记录、结算周期汇总、结算单下载）</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>💰 资金流转状态</strong></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">正常流转</span><span class="ann-kv-value">订单完成 → 收入入账(可用余额增加) → 结算周期到期 → 可提现</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">异常流转</span><span class="ann-kv-value">退款/争议 → 支出出账(可用余额减少) → 冻结金额变动</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">提现流转</span><span class="ann-kv-value">提现申请 → 冻结金额增加 → 审核通过 → 打款至银行账户</span></div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🏷️ 交易类型枚举</strong></div>'
            + '<table class="ann-table"><thead><tr><th>类型</th><th>金额方向</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>订单收入</strong></td><td><span class="ann-dot ann-dot-green"></span>➕ 收入</td><td>订单完成后入账</td></tr>'
            + '<tr><td><strong>退款支出</strong></td><td><span class="ann-dot ann-dot-red"></span>➖ 支出</td><td>退款确认后出账</td></tr>'
            + '<tr><td><strong>提现</strong></td><td><span class="ann-dot ann-dot-red"></span>➖ 支出</td><td>提现金额冻结，打款后结算</td></tr>'
            + '<tr><td><strong>返利收入</strong></td><td><span class="ann-dot ann-dot-green"></span>➕ 收入</td><td>平台返利/奖励入账</td></tr>'
            + '<tr><td><strong>冻结</strong></td><td><span class="ann-dot" style="background:#3B82F6"></span>🔒 冻结</td><td>争议期间金额冻结</td></tr>'
            + '<tr><td><strong>解冻</strong></td><td><span class="ann-dot" style="background:#8B5CF6"></span>🔓 解冻</td><td>争议结束金额释放</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>💳 提现规则</strong></div>'
            + '<table class="ann-table"><thead><tr><th>规则项</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>最小提现金额</strong></td><td>¥100（低于此金额不可提现）</td></tr>'
            + '<tr><td><strong>最大提现金额</strong></td><td>当前可用余额上限</td></tr>'
            + '<tr><td><strong>提现手续费</strong></td><td>按提现金额的 0.5%（最低 ¥2）</td></tr>'
            + '<tr><td><strong>到账时间</strong></td><td>T+1 工作日（节假日顺延）</td></tr>'
            + '</tbody></table>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>钱包余额概览卡</strong>（wallet.html）：渐变背景 linear-gradient(135deg, #667eea, #764ba2) → 账户可用余额(大字号白色+币种+冻结金额副文本) / 本月收入 / 待结算金额</div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>收支明细表格</strong>（wallet.html Tab 1）：交易时间 / 交易类型 / 关联订单 / 金额（<span class="ann-dot ann-dot-green"></span>正数=绿色收入 / <span class="ann-dot ann-dot-red"></span>负数=红色支出）/ 余额 / 状态</div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>结算记录表格</strong>（settlements.html Tab 1）：结算周期(格式2026-05-W1) / 结算单号 / 订单数量 / 结算金额(含币种) / 结算状态 / 生成时间 / 到账时间 / 操作([查看详情][下载结算单])</div>'
        }
      ]
    },

    'module-supplier-account': {
      id: 57,
      title: 'M8 账户与通知',
      moduleName: '账户与通知',
      pages: 3,
      summary: '账户管理与通知中心——绩效评估、消息通知、账户设置',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc"><strong>模块定位</strong>：供应商账户管理与系统通知中心，涵盖绩效评估、消息通知、账户设置三大能力。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">页面关系</span><span class="ann-kv-value"><strong>performance-evaluation.html</strong>（综合评分/维度/排名/趋势）→ <strong>notification.html</strong>（消息通知中心/6种类型）→ <strong>profile-settings.html</strong>（公司信息/银行账户/资质认证）</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心职责</span><span class="ann-kv-value">绩效评估看板（综合评分、各维度评分、排名趋势）→ 通知中心（系统通知/订单通知/库存预警/售后通知/财务通知/审核通知）→ 账户设置（公司信息、银行账户、营业执照、密码管理）</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>🏆 绩效评估评级规则</strong></div>'
            + '<table class="ann-table"><thead><tr><th>评分等级</th><th>分数区间</th><th>颜色</th><th>权益影响</th></tr></thead><tbody>'
            + '<tr><td><strong>A 级</strong></td><td>90-100</td><td><span class="ann-dot ann-dot-green"></span>绿色</td><td>优先推荐、降低服务费</td></tr>'
            + '<tr><td><strong>B 级</strong></td><td>70-89</td><td><span class="ann-dot ann-dot-green"></span>绿色</td><td>正常推荐</td></tr>'
            + '<tr><td><strong>C 级</strong></td><td>50-69</td><td><span class="ann-dot ann-dot-orange"></span>黄色</td><td>限制推荐、提高保证金</td></tr>'
            + '<tr><td><strong>D 级</strong></td><td>&lt;50</td><td><span class="ann-dot ann-dot-red"></span>红色</td><td>暂停交易、限期整改</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📊 评分维度与权重</strong></div>'
            + '<table class="ann-table"><thead><tr><th>维度</th><th>权重</th><th>计算方式</th></tr></thead><tbody>'
            + '<tr><td><strong>履约及时率</strong></td><td>30%</td><td>按时履约订单 / 总订单 × 100%</td></tr>'
            + '<tr><td><strong>履约成功率</strong></td><td>25%</td><td>成功订单 / (成功+失败) × 100%</td></tr>'
            + '<tr><td><strong>平均响应时间</strong></td><td>15%</td><td>订单确认平均时长（分钟）</td></tr>'
            + '<tr><td><strong>投诉次数</strong></td><td>15%</td><td>近 30 天有效投诉次数（越少越好）</td></tr>'
            + '<tr><td><strong>质量评级</strong></td><td>10%</td><td>商品质量综合评级（A/B/C/D）</td></tr>'
            + '<tr><td><strong>排名变化</strong></td><td>5%</td><td>较上月排名变化趋势</td></tr>'
            + '</tbody></table>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>绩效关键指标卡片</strong>（performance-evaluation.html）：综合评分(大字号+圆形进度环) / 评分等级(A/B/C/D+彩色徽章) / 排名(第X名/共N家) / 履约及时率+↑↓趋势 / 成功率+↑↓趋势 / 平均响应+↑↓趋势 / 投诉次数+↑↓趋势 / 质量评级 / 排名变化+↑↓趋势 / 近6月趋势图(Chart.js)</div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>通知类型</strong>（notification.html）：<span class="ann-tag ann-tag-role">系统通知(fa-cog/蓝色)</span> <span class="ann-tag ann-tag-flow">订单通知(fa-shopping-cart/橙色)</span> <span class="ann-tag" style="background:#FEF3C7;color:#D97706">库存预警(fa-exclamation-triangle/黄色)</span> <span class="ann-tag" style="background:#E0E7FF;color:#4338CA">售后通知(fa-headset/紫色)</span> <span class="ann-tag" style="background:#ECFDF5;color:#059669">财务通知(fa-wallet/绿色)</span> <span class="ann-tag" style="background:#F0F9FF;color:#0369A1">审核通知(fa-check-circle/青色)</span></div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>通知列表</strong>：状态标识（<span class="ann-dot" style="background:#3B82F6"></span>蓝色=未读/<span class="ann-dot" style="background:#6B7280"></span>灰色=已读）/ 通知图标 / 通知标题 / 通知内容摘要 / 发布时间(相对时间)/ 操作([查看详情][标记已读])</div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>账户设置 Tab</strong>（profile-settings.html）：基本信息（公司名称/联系人/电话/邮箱/地址）/ 银行账户（开户银行/账户名称/银行账号加密/账户类型/[更换账户]）/ 资质认证（营业执照/法人身份证/行业许可证+认证状态）</div>'
        }
      ]
    },

    'order-po-chain': {
      id: 58,
      title: '分销订单完整链路全景图',
      moduleName: '订单管理',
      pages: 1,
      summary: '分销商采购订单(PO)完整业务链路——从采购下单到终端交付的全流程全景图与三种订单类型区分规则',
      content: [
        {
          type: 'section',
          title: '完整链路全景图',
          html: '<div class="ann-section-desc"><strong>📦 分销商采购订单(PO) — 完整业务链路</strong></div>'
            + '<div class="ann-flow-diagram">┌──────────┐     ①采购下单      ┌──────────┐    ②支付确认     ┌──────────┐\n'
            + '│  分销商   │ ──────────────▶   │   平台   │ ◀───────────── │  分销商   │\n'
            + '│ (Distributor)                 │ (Platform)                │ (Distributor)\n'
            + '└──────────┘                    └──────────┘                └──────────┘\n'
            + '                                      │\n'
            + '                                      │ ③订单分配（按分配规则匹配供应商）\n'
            + '                                      ▼\n'
            + '                               ┌──────────┐\n'
            + '                               │  供应商   │ ◀─── ④履约执行\n'
            + '                               │(Supplier) │       (API回调/手动发货/自动履约)\n'
            + '                               └────┬─────┘\n'
            + '                                    │\n'
            + '                                    │ ⑤卡密生成/提取\n'
            + '                                    ▼\n'
            + '                               ╔═══════════╗\n'
            + '                               ║  采购订单  ║ 状态变更为"已完成"\n'
            + '                               ╚════╤══════╝\n'
            + '                                    │\n'
            + '                                    │ ⑥卡密入库（→分销商库存池）\n'
            + '                                    ▼\n'
            + '                               ┌─────────────────────┐\n'
            + '                               │  分销商已采购库存池    │\n'
            + '                               │  status = available   │\n'
            + '                               └──────────┬──────────┘\n'
            + '                                          │\n'
            + '                       ┌──────────────────┼──────────────────┐\n'
            + '                       │                  │                  │\n'
            + '                  ⑦a 直接查看        ⑦b 发放工具调用      ⑦c 过期清理\n'
            + '                       │                  │                  │\n'
            + '                       ▼                  ▼                  ▼\n'
            + '               ┌──────────────┐  ┌──────────────┐  ┌──────────────┐\n'
            + '               │ 分销商提取   │  │ 锁定→消耗    │  │ 标记过期     │\n'
            + '               │ 卡密(受控)   │  │ →终端交付    │  │ →归档       │\n'
            + '               └──────────────┘  └──────┬───────┘  └──────────────┘\n'
            + '                                       │\n'
            + '                                       ▼\n'
            + '                              ┌─────────────────┐\n'
            + '                              │  终端客户(C端)   │\n'
            + '                              │  收到权益通知    │\n'
            + '                              └─────────────────┘</div>'
        },
        {
          type: 'section',
          title: '角色职责划分',
          html: '<table class="ann-table"><thead><tr><th>角色</th><th>链路职责</th><th>关键操作</th><th>对应原型</th></tr></thead><tbody>'
            + '<tr><td><span class="ann-tag ann-tag-role">分销商</span></td><td>采购方 + 库存持有方 + 发放发起方</td><td>下单采购、支付、查看库存、使用发放工具</td><td><code>purchase-center.html / purchase-order.html / benefit-distribution.html</code></td></tr>'
            + '<tr><td><span class="ann-tag ann-tag-role">平台</span></td><td>订单分配者 + 库存托管方 + 结算管理者</td><td>分配订单至供应商、托管卡密库存、管理结算</td><td>自动化系统（Admin后台可配置规则）</td></tr>'
            + '<tr><td><span class="ann-tag ann-tag-role">供应商</span></td><td>商品供应方 + 履约执行方</td><td>接收供应商订单、执行履约（提供卡密/直充/开通）、结算收款</td><td><code>orders.html / fulfillment.html / auto-fulfillment-rules.html</code></td></tr>'
            + '<tr><td><span class="ann-tag ann-tag-role">消费者(C端)</span></td><td>最终权益接收方</td><td>查看订单详情、一次性查看卡密</td><td><code>order-detail.html</code></td></tr>'
            + '</tbody></table>'
        },
        {
          type: 'section',
          title: '三种订单类型对比',
          html: '<div class="ann-section-desc"><strong>FuloMax 平台存在三种订单类型，需严格区分：</strong></div>'
            + '<table class="ann-table"><thead><tr><th>维度</th><th><span class="ann-highlight">消费者订单(C端)</span></th><th><span class="ann-highlight">分销商采购订单(PO)</span></th><th>分销商分销订单</th></tr></thead><tbody>'
            + '<tr><td><strong>下单角色</strong></td><td>终端消费者</td><td>分销商</td><td>分销商的客户</td></tr>'
            + '<tr><td><strong>购买目的</strong></td><td>自用</td><td>转售/发放给下游客户</td><td>自用</td></tr>'
            + '<tr><td><strong>商品来源</strong></td><td>平台商城</td><td>采购中心（授权商品子集）</td><td>分销商推广链接/营销活动</td></tr>'
            + '<tr><td><strong>价格体系</strong></td><td>零售价</td><td>采购价（零售价×94%~98%）</td><td>零售价</td></tr>'
            + '<tr><td><strong>支付账户</strong></td><td>消费者个人支付</td><td>分销商<span class="ann-highlight">销售账户余额</span></td><td>消费者个人支付</td></tr>'
            + '<tr><td><strong>履约方式</strong></td><td>平台分配→供应商履约</td><td>平台分配→供应商履约</td><td>平台分配→供应商履约（分销商不介入）</td></tr>'
            + '<tr><td><strong>卡密去向</strong></td><td>C端订单详情页一次性查看</td><td>入库到<span class="ann-highlight">分销商已采购库存池</span></td><td>C端订单详情页一次性查看</td></tr>'
            + '<tr><td><strong>卡密查看方</strong></td><td>消费者本人</td><td>分销商（受控）/发放工具自动调取</td><td>消费者本人</td></tr>'
            + '<tr><td><strong>对应原型</strong></td><td><code>consumer/order-detail.html</code></td><td><code>distributor/purchase-order.html</code></td><td><code>distributor/order-detail.html</code></td></tr>'
            + '</tbody></table>'
        },
        {
          type: 'section',
          title: '核心差异要点',
          html: '<div class="ann-kv-row"><span class="ann-kv-label"><span class="ann-dot ann-dot-orange"></span>PO vs C端</span><span class="ann-kv-value">PO的卡密<strong>不入库C端</strong>，而是进入<strong>分销商库存池</strong>（distributor_stock表），由分销商后续通过发放工具或手动提取后交付给终端客户</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label"><span class="ann-dot ann-dot-blue"></span>支付区别</span><span class="ann-kv-value">PO使用分销商<strong>销售账户余额</strong>扣款（非个人支付），资金从分销商销售账户流向平台，结算时再付给供应商</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label"><span class="ann-dot ann-dot-green"></span>价格差</span><span class="ann-kv-value">PO享受<strong>采购折扣</strong>（零售价的94%~98%），差额即为分销商利润空间</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label"><span class="ann-dot ann-dot-purple"></span>库存可见性</span><span class="ann-kv-value">分销商在库存池中仅能看到<strong>数量</strong>（available数量），<strong>不可见卡密内容</strong>；只有通过发放工具调用或手动提取后才可获取实际卡密</span></div>'
        }
      ]
    },

  'order-assign-flow': {
    id: 59,
    title: '订单分配完整流程',
    moduleName: '订单管理',
    pages: 1,
    jLoop: 'J5',
    summary: '订单从进入分配池到完成分配的全流程——8个关键阶段与5种分配策略详解',
    content: [
      {
        type: 'section',
        title: '分配流程全景图',
        html: '<div class="ann-section-desc"><strong>📋 订单分配8阶段流水线</strong></div>'
          + '<table class="ann-table"><thead><tr><th style="width:40px">序号</th><th>阶段</th><th style="width:100px">目标</th><th>核心动作</th><th style="width:120px">输出</th></tr></thead><tbody>'
          + '<tr><td><strong>1</strong></td><td>订单进入分配池</td><td>等待分配</td><td>订单创建成功后进入分配队列</td><td><span class="ann-tag ann-tag-status">待分配订单</span></td></tr>'
          + '<tr><td><strong>2</strong></td><td>分配规则匹配</td><td>确定分配策略</td><td>根据商品、地域、供应商优先级匹配</td><td><span class="ann-tag ann-tag-module">分配候选供应商</span></td></tr>'
          + '<tr><td><strong>3</strong></td><td>库存校验</td><td>确认可供应</td><td>实时查询供应商库存、冻结库存</td><td><span class="ann-dot ann-dot-green"></span>库存充足 / <span class="ann-dot ann-dot-red"></span>不足</td></tr>'
          + '<tr><td><strong>4</strong></td><td>供应商状态检查</td><td>确认供应商可用</td><td>检查在线状态、负载、SLA达标情况</td><td><span class="ann-dot ann-dot-green"></span>可分配 / <span class="ann-dot ann-dot-red"></span>不可分配</td></tr>'
          + '<tr><td><strong>5</strong></td><td>执行分配</td><td>锁定订单归属</td><td>更新订单状态、生成分配记录</td><td><span class="ann-tag ann-tag-success">分配成功</span></td></tr>'
          + '<tr><td><strong>6</strong></td><td>通知供应商</td><td>推送订单</td><td>通过WebSocket/消息队列通知供应商</td><td><span class="ann-tag ann-tag-flow">通知已发送</span></td></tr>'
          + '<tr><td><strong>7</strong></td><td>供应商确认</td><td>供应商接单</td><td>供应商确认接收订单</td><td><span class="ann-dot ann-dot-green"></span>接单成功 / <span class="ann-dot ann-dot-orange"></span>拒单</td></tr>'
          + '<tr><td><strong>8</strong></td><td>异常处理</td><td>处理分配失败</td><td>重试分配、降级到备用供应商、人工介入</td><td><span class="ann-tag ann-tag-risk">异常处理完成</span></td></tr>'
          + '</tbody></table>'
      },
      {
        type: 'section',
        title: '分配策略矩阵',
        html: '<div class="ann-section-desc"><strong>⚙️ 5种分配策略（按优先级排序）</strong></div>'
          + '<table class="ann-table"><thead><tr><th style="width:30px">优先级</th><th>策略类型</th><th>适用场景</th><th>触发条件</th></tr></thead><tbody>'
          + '<tr><td><span class="ann-badge" style="background:#FF0000;color:white;padding:2px 6px;font-size:10px;">1</span></td><td><strong>主供应商优先</strong></td><td>默认分配策略</td><td>主供应商在线且库存充足、SLA达标</td></tr>'
          + '<tr><td><span class="ann-badge" style="background:#FF7F00;color:white;padding:2px 6px;font-size:10px;">2</span></td><td><strong>备用供应商兜底</strong></td><td>主供应商不可用时</td><td>主供应商离线/熔断/库存不足 → 自动切换备用</td></tr>'
          + '<tr><td><span class="ann-badge" style="background:#FFFF00;color:black;padding:2px 6px;font-size:10px;">3</span></td><td><strong>负载均衡</strong></td><td>高并发场景</td><td>多供应商在线时按当前负载均匀分配</td></tr>'
          + '<tr><td><span class="ann-badge" style="background:#00FF00;color:black;padding:2px 6px;font-size:10px;">4</span></td><td><strong>地域就近</strong></td><td>跨境交付优化</td><td>根据买家收货地址选择就近区域的供应商</td></tr>'
          + '<tr><td><span class="ann-badge" style="background:#0000FF;color:white;padding:2px 6px;font-size:10px;">5</span></td><td><strong>价格最优</strong></td><td>成本优先场景</td><td>在满足时效要求的前提下选择供货价最低的供应商</td></tr>'
          + '</tbody></table>'
      },
      {
        type: 'section',
        title: '关键业务规则',
        html: '<div class="ann-kv-row"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J5 履约系统</span></span></div>'
          + '<div class="ann-kv-row"><span class="ann-kv-label">分配超时规则</span><span class="ann-kv-value">订单进入分配池后 <strong>30分钟内</strong>必须完成分配，否则触发超时告警并升级到人工处理</span></div>'
          + '<div class="ann-kv-row"><span class="ann-kv-label">重试机制</span><span class="ann-kv-value">自动重试 <strong>3次</strong>（间隔递增：1min→3min→5min），仍失败则转人工介入</span></div>'
          + '<div class="ann-kv-row"><span class="ann-kv-label">批量分配</span><span class="ann-kv-value">支持勾选多个待分配订单进行<strong>批量分配</strong>，系统自动按最优策略逐单分配</span></div>'
          + '<div class="ann-kv-row"><span class="ann-kv-label">分配记录</span><span class="ann-kv-value">每次分配操作生成完整的审计日志，包含：分配时间/策略/供应商/操作人/结果</span></div>'
      }
    ]
  },

  'allocation-rule-create': {
    id: 60,
    title: '订单分配规则与机制',
    moduleName: '分配规则管理',
    pages: 1,
    jLoop: 'J5',
    summary: '全链路订单体系——五端协同架构、六阶段流转、八阶段分配流程、分配状态机与策略索引',
    content: [
      {
        type: 'section',
        title: '一、全链路订单体系总览',
        html: '<div class="ann-section-desc"><strong>FuloMax 平台五端订单协同架构</strong>：消费者（直接下单）→ 分销商（采购下单）→ 平台（订单分配引擎）→ 供应商（履约执行）→ 结算闭环</div>'
          + '<div class="ann-flow-diagram" style="margin-top:10px;">┌────────────────────────────────────────┐\n│         FuloMax 订单协同架构           │\n│                                        │\n│  消费者 ──①直接下单──▶ 商城订单        │\n│  分销商 ──①采购下单──▶ 采购订单        │\n│      ②支付确认（资金冻结）              │\n│              ▼                         │\n│  平台 ──③订单分配──▶ 分配引擎          │\n│       （8条规则链 → 供应商匹配）        │\n│              ▼                         │\n│  供应商 ──④履约执行──▶ 供应商订单      │\n│       （API/手动/自动）                 │\n│              ▼                         │\n│  ⑤结果处理：成功→实扣+卡密入库          │\n│             失败→解冻+重试              │\n│             超时→熔断降级              │\n│              ▼                         │\n│  ⑥系统结算：佣金/分成/对账              │\n└────────────────────────────────────────┘</div>'
          + '<div class="ann-section-desc" style="margin-top:10px;"><strong>全链路六阶段</strong></div>'
          + '<table class="ann-table"><thead><tr><th style="width:35px">阶段</th><th>名称</th><th>核心动作</th><th>关联方</th></tr></thead><tbody>'
          + '<tr><td><strong>①</strong></td><td>订单创建</td><td>买家下单，生成订单号，快照商品信息</td><td>消费者/分销商</td></tr>'
          + '<tr><td><strong>②</strong></td><td>支付确认</td><td>资金冻结，订单进入待分配状态</td><td>平台支付系统</td></tr>'
          + '<tr><td><strong>③</strong></td><td><span class="ann-highlight">订单分配</span></td><td><span class="ann-highlight">匹配最优供应商，生成供应商订单</span></td><td><span class="ann-highlight">平台分配引擎</span></td></tr>'
          + '<tr><td><strong>④</strong></td><td>供应商履约</td><td>供应商执行交付（卡密/直充/开通）</td><td>供应商</td></tr>'
          + '<tr><td><strong>⑤</strong></td><td>结果处理</td><td>成功→实扣+卡密入库，失败→解冻+重试</td><td>平台+供应商</td></tr>'
          + '<tr><td><strong>⑥</strong></td><td>系统结算</td><td>佣金计算、分成结算、对账</td><td>平台财务</td></tr>'
          + '</tbody></table>'
          + '<div class="ann-section-desc" style="margin-top:8px;"><strong>三种订单类型</strong>均经过<span class="ann-highlight">同一个分配引擎</span>：商城订单（消费者直购）、分销订单（分销商代下单）、采购订单（分销商批量采购），区别仅在于履约结果的卡密/权益去向不同。</div>'
      },
      {
        type: 'section',
        title: '二、订单分配完整流程',
        html: '<div class="ann-section-desc"><strong>分配流程八阶段</strong>（从支付确认到异常处理）</div>'
          + '<div class="ann-flow-steps">'
          + '<div class="ann-flow-step"><span class="ann-flow-num">1</span> 进入分配池 — 订单按时间排序，状态：待分配(PENDING_ALLOC)</div>'
          + '<div class="ann-flow-arrow">▼</div>'
          + '<div class="ann-flow-step"><span class="ann-flow-num">2</span> 规则匹配 — 按优先级依次匹配8条规则，命中后停止</div>'
          + '<div class="ann-flow-arrow">▼</div>'
          + '<div class="ann-flow-step"><span class="ann-flow-num">3</span> 供应商筛选 — 主供应商 → 备选供应商 → 开放匹配</div>'
          + '<div class="ann-flow-arrow">▼</div>'
          + '<div class="ann-flow-step"><span class="ann-flow-num">4</span> 库存校验 — 实时查询库存，充足→继续，不足→跳过→下一候选</div>'
          + '<div class="ann-flow-arrow">▼</div>'
          + '<div class="ann-flow-step"><span class="ann-flow-num">5</span> 状态检查 — 供应商在线状态、当前负载、SLA达标率</div>'
          + '<div class="ann-flow-arrow">▼</div>'
          + '<div class="ann-flow-step"><span class="ann-flow-num">6</span> 执行分配 — 锁定归属，生成供应商订单，状态→待交付(PENDING_DELIVERY)</div>'
          + '<div class="ann-flow-arrow">▼</div>'
          + '<div class="ann-flow-step"><span class="ann-flow-num">7</span> 通知供应商 — WebSocket/消息队列推送订单</div>'
          + '<div class="ann-flow-arrow">▼</div>'
          + '<div class="ann-flow-step"><span class="ann-flow-num">8</span> 异常处理 — 失败→重试(最多3次)，无可用供应商→人工处理，超时→降级备供</div>'
          + '</div>'
          + '<div class="ann-section-desc" style="margin-top:12px;"><strong>分配状态机</strong></div>'
          + '<div class="ann-flow-diagram">待付款(PENDING_PAY)\n  │ 支付成功(资金冻结)\n  ▼\n待分配(PENDING_ALLOC) ← 进入分配队列\n  │\n  ├──▶ 分配成功(ALLOC_SUCCESS) → 待交付(PENDING_DELIVERY)\n  │                                    │\n  │                                    ▼\n  │                              交付中(DELIVERING)\n  │                               │          │\n  │                               ▼          ▼\n  │                          已完成(COMPLETE) 已失败(FAILED)\n  │                           →资金实扣      →资金解冻\n  │\n  ├──▶ 分配失败(ALLOC_FAILED) → 重试分配(最多3次)\n  │                              ├→重试成功→待交付\n  │                              └→重试耗尽→人工处理(MANUAL)\n  │\n  └──▶ 超时未分配(ALLOC_TIMEOUT) → 人工处理(MANUAL)</div>'
          + '<div class="ann-section-desc" style="margin-top:10px;"><strong>分配策略索引</strong></div>'
          + '<table class="ann-table"><thead><tr><th>策略类型</th><th>说明</th><th style="width:45px">优先级</th><th>原型规则</th></tr></thead><tbody>'
          + '<tr><td><span class="ann-dot" style="background:#EF4444"></span>主供应商优先</td><td>默认匹配主供应商</td><td>1</td><td>R001 区域就近分配</td></tr>'
          + '<tr><td><span class="ann-dot" style="background:#F59E0B"></span>备用供应商兜底</td><td>主供应商不可用时切换</td><td>2</td><td>R002 代理商权重分配</td></tr>'
          + '<tr><td><span class="ann-dot" style="background:#3B82F6"></span>负载均衡</td><td>高并发场景分散压力</td><td>3</td><td>R003 库存充足优先</td></tr>'
          + '<tr><td><span class="ann-dot" style="background:#8B5CF6"></span>地域就近</td><td>跨境交付优化延迟</td><td>4</td><td>R004 商户优先级分配</td></tr>'
          + '<tr><td><span class="ann-dot" style="background:#6B7280"></span>价格最优</td><td>成本优先场景</td><td>5</td><td>R005 轮询平均分配(已禁用)</td></tr>'
          + '</tbody></table>'
          + '<div class="ann-section-desc" style="margin-top:8px;"><strong>核心原则</strong>：<span class="ann-dot ann-dot-blue"></span>先冻结后分配 → <span class="ann-dot ann-dot-orange"></span>多策略优先级匹配 → <span class="ann-dot ann-dot-green"></span>主备容灾自动切换 → <span class="ann-dot ann-dot-purple"></span>实时状态感知 → <span class="ann-dot ann-dot-red"></span>异常即熔断 → <span class="ann-dot ann-dot-blue"></span>全程可追溯</div>'
      }
    ]
  },

  'module-distributor-recharge': {
    id: 39,
    title: '分销商充值管理',
    moduleName: '分销商充值管理',
    pages: 1,
    jLoop: 'J3/J6',
    summary: '平台端分销商充值全流程管理——新建充值记录、状态机驱动审核、到账确认与异常处理',
    content: [
      {
        type: 'section',
        title: '功能概述',
        html: '<div class="ann-section-desc">分销商充值管理是<strong>平台端运营人员管理分销商资金充值的专属模块</strong>，涵盖从充值记录创建、状态流转审核、到账确认到异常处理的完整生命周期。与分销商端的「余额充值」（wallet-recharge.html）形成<strong>运营端 vs 用户端</strong>的双向互补，本页面聚焦于<strong>平台主动操作</strong>场景：运营代充值、对公转账核销、手动入账调整等。</div>'
          + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J3 分销系统</span> <span class="ann-tag ann-tag-flow">J6 结算系统</span></span></div>'
          + '<div class="ann-kv-row"><span class="ann-kv-label">页面数量</span><span class="ann-kv-value">1 个功能页面：distributor-recharge.html</span></div>'
          + '<div class="ann-kv-row"><span class="ann-kv-label">核心职责</span><span class="ann-kv-value">新建充值记录 → 状态机驱动审核 → 到账确认 → 异常处理 → 数据统计导出</span></div>'
          + '<div class="ann-kv-row"><span class="ann-kv-label">目标用户</span><span class="ann-kv-value"><span class="ann-tag ann-tag-role">平台管理员 Admin</span> <span class="ann-tag ann-tag-role">财务人员 Finance</span> <span class="ann-tag ann-tag-role">运营人员 Operations</span></span></div>'
          + '<div class="ann-kv-row"><span class="ann-kv-label">业务价值</span><span class="ann-kv-value">确保分销商资金充值的<strong>可追溯性、合规性与实时性</strong>，支撑分销体系的资金流健康运转</span></div>'
      },
      {
        type: 'section',
        title: '状态机设计（核心业务逻辑）',
        html: '<div class="ann-section-desc"><strong>🔄 充值记录状态机（四态模型）</strong></div>'
          + '<table class="ann-table"><thead><tr><th style="width:80px">状态</th><th style="width:70px">CSS类</th><th style="width:60px">图标</th><th style="width:100px">颜色</th><th>说明</th><th>允许的操作</th></tr></thead><tbody>'
          + '<tr><td><strong>待审核</strong></td><td>pending</td><td>fa-clock</td><td><span class="ann-dot ann-dot-orange"></span>橙色</td><td>充值记录已创建，等待运营审核确认</td><td><span class="ann-tag">审核通过</span> <span class="ann-tag ann-tag-danger">拒绝</span> <span class="ann-tag">查看详情</span></td></tr>'
          + '<tr><td><strong>处理中</strong></td><td>processing</td><td>fa-spinner fa-spin</td><td><span class="ann-dot ann-dot-blue"></span>蓝色</td><td>银行/支付渠道处理中，等待到账</td><td><span class="ann-tag">确认到账</span> <span class="ann-tag ann-tag-danger">标记失败</span> <span class="ann-tag">查看详情</span></td></tr>'
          + '<tr><td><strong>已到账</strong></td><td>success</td><td>fa-check</td><td><span class="ann-dot ann-dot-green"></span>绿色</td><td>资金已成功进入分销商账户余额</td><td><span class="ann-tag">查看详情</span></td></tr>'
          + '<tr><td><strong>失败</strong></td><td>failed</td><td>fa-times</td><td><span class="ann-dot ann-dot-red"></span>红色</td><td>充值失败（余额不足/银行拒付/信息错误等）</td><td><span class="ann-tag ann-tag-warning">重新提交</span> <span class="ann-tag">查看详情</span></td></tr>'
          + '</tbody></table>'
          + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔀 状态转换规则（严格状态机约束）</strong></div>'
          + '<ul class="ann-md-ul">'
          + '<li><strong>待审核 → 已到账</strong>：运营审核通过，即时到账（适用于微信/支付宝实时到账场景）</li>'
          + '<li><strong>待审核 → 失败</strong>：运营拒绝申请（资料不全/金额异常/风控拦截）</li>'
          + '<li><strong>待审核 → 处理中</strong>：运营确认提交至银行/支付渠道处理（对公转账场景）</li>'
          + '<li><strong>处理中 → 已到账</strong>：银行反馈到账成功，运营确认到账</li>'
          + '<li><strong>处理中 → 失败</strong>：银行返回失败（账户余额不足/信息有误/超时未到账）</li>'
          + '<li><strong>失败 → 待审核</strong>：修正问题后重新提交审核（如补充转账凭证）</li>'
          + '</ul>'
          + '<div class="ann-highlight" style="margin-top:10px;padding:10px;background:#FEF3C7;border-left:3px solid #F59E0B;border-radius:4px;font-size:12px;">⚠️ <strong>关键约束</strong>：已到账为终态，不可逆；每次状态变更必须记录操作人、时间、原因；禁止非法状态跳转（如直接从待审核跳转到处理中）</div>'
      },
      {
        type: 'section',
        title: '核心功能模块',
        html: '<div class="ann-section-desc"><strong>📊 统计卡片区域（4个核心指标）</strong></div>'
          + '<table class="ann-table"><thead><tr><th>指标</th><th>字段ID</th><th>计算逻辑</th><th>说明</th></tr></thead><tbody>'
          + '<tr><td><strong>已到账总金额</strong></td><td>#stat-today-amount</td><td>SUM(所有 status=success 的 amount)</td><td>累计所有成功到账的充值总金额，格式：¥xx,xxx.xx</td></tr>'
          + '<tr><td><strong>已到账笔数</strong></td><td>#stat-today-success</td><td>COUNT(所有 status=success)</td><td>成功到账的充值记录总数</td></tr>'
          + '<tr><td><strong>待审核/处理中</strong></td><td>#stat-pending</td><td>COUNT(status=pending) + COUNT(status=processing)</td><td>需要人工干预的记录数，需及时处理</td></tr>'
          + '<tr><td><strong>失败记录</strong></td><td>#stat-failed</td><td>COUNT(status=failed)</td><td>失败的充值记录，需关注是否重新提交</td></tr>'
          + '</tbody></table>'
          + '<div class="ann-section-desc" style="margin-top:16px;"><strong>🔍 筛选工具栏</strong></div>'
          + '<table class="ann-table"><thead><tr><th>筛选项</th><th>控件类型</th><th>选择器</th><th>可选值/说明</th></tr></thead><tbody>'
          + '<tr><td><strong>关键词搜索</strong></td><td>文本输入</td><td>#searchInput</td><td>搜索充值单号（RCG-开头）/ 分销商名称，支持模糊匹配，300ms防抖</td></tr>'
          + '<tr><td><strong>分销商筛选</strong></td><td>下拉选择</td><td>#distributorFilter</td><td>全部分销商 / D001~D008（上海鼎盛贸易、杭州云帆科技等8家）</td></tr>'
          + '<tr><td><strong>支付方式筛选</strong></td><td>下拉选择</td><td>#payMethodFilter</td><td>全部方式 / 微信支付 / 支付宝 / 对公转账 / 手动入账</td></tr>'
          + '<tr><td><strong>状态筛选</strong></td><td>下拉选择</td><td>#statusFilter</td><td>全部状态 / 待审核 / 处理中 / 已到账 / 失败</td></tr>'
          + '<tr><td><strong>日期范围</strong></td><td>日期选择器</td><td>#dateFrom ~ #dateTo</td><td>开始日期 ~ 结束日期，支持快捷选择（今天/近7天/近30天/本月）</td></tr>'
          + '<tr><td><strong>查询按钮</strong></td><td>按钮</td><td>#filterBtn</td><td>触发筛选，刷新表格和统计数据</td></tr>'
          + '<tr><td><strong>重置按钮</strong></td><td>按钮</td><td>#resetBtn</td><td>清空所有筛选条件，恢复初始状态</td></tr>'
          + '</tbody></table>'
          + '<div class="ann-section-desc" style="margin-top:16px;"><strong>📋 数据表格列定义</strong></div>'
          + '<table class="ann-table"><thead><tr><th>列名</th><th>宽度</th><th>对齐</th><th>说明</th></tr></thead><tbody>'
          + '<tr><td><strong>充值单号</strong></td><td>160px</td><td>left</td><td>唯一标识，格式 RCG-YYYYMMDD+序号，<code>样式显示</code></td></tr>'
          + '<tr><td><strong>分销商信息</strong></td><td>180px</td><td>left</td><td>两行显示：第一行<strong>分销商名称</strong>，第二行<span style="font-size:11px;color:#9ca3af">账号标识</span></td></tr>'
          + '<tr><td><strong>充值金额</strong></td><td>120px</td><td>right</td><td>格式：¥xx,xxx.xx，<strong>加粗显示</strong>，成功到账时显示为<span style="color:#059669">绿色</span></td></tr>'
          + '<tr><td><strong>支付方式</strong></td><td>110px</td><td>center</td><td>带图标的标签：<i class="fab fa-weixin"></i>微信 / <i class="fab fa-alipay"></i>支付宝 / <i class="fas fa-university"></i>对公转账 / <i class="fas fa-hand-holding-usd"></i>手动入账</td></tr>'
          + '<tr><td><strong>创建时间</strong></td><td>160px</td><td>left</td><td>格式：YYYY-MM-DD HH:mm:ss</td></tr>'
          + '<tr><td><strong>到账时间</strong></td><td>160px</td><td>left</td><td>实际到账时间，未到账显示 <code>-</code></td></tr>'
          + '<tr><td><strong>状态</strong></td><td>100px</td><td>center</td><td>状态标签（带图标和颜色），见上方状态机表格</td></tr>'
          + '<tr><td><strong>操作</strong></td><td>auto</td><td>left</td><td>动态按钮组：根据当前状态显示不同操作（审核通过/拒绝/确认到账/标记失败/重新提交/详情）</td></tr>'
          + '</tbody></table>'
      },
      {
        type: 'section',
        title: '新建充值弹窗（#newRechargeModal）',
        html: '<div class="ann-section-desc"><strong>➕ 运营手动创建充值记录</strong></div>'
          + '<div class="ann-kv-row"><span class="ann-kv-label">触发入口</span><span class="ann-kv-value">点击顶部操作栏的<strong>「新建充值」</strong>按钮</span></div>'
          + '<div class="ann-kv-row"><span class="ann-kv-label">弹窗尺寸</span><span class="ann-kv-value">中等宽度（max-width: 520px），高度自适应</span></div>'
          + '<div class="ann-kv-row"><span class="ann-kv-label">典型使用场景</span><span class="ann-kv-value">'
          + '<ol class="ann-md-ul" style="margin:0; padding-left: 18px;">'
          + '<li>分销商已完成对公转账，运营根据银行回单创建充值记录并核销</li>'
          + '<li>特殊促销活动，运营批量给优质分销商预充值</li>'
          + '<li>系统故障导致充值丢失，运营手动补录充值记录</li>'
          + '<li>财务审计需要调整历史充值数据</li>'
          + '</ol></span></div>'
          + '<div class="ann-section-desc" style="margin-top:12px;"><strong>✏️ 表单字段定义</strong></div>'
          + '<table class="ann-table"><thead><tr><th>字段</th><th>字段ID</th><th>类型</th><th>必填</th><th>验证规则</th><th>说明</th></tr></thead><tbody>'
          + '<tr><td><strong>分销商</strong></td><td>#nr-distributor</td><td>下拉选择</td><td>*</td><td>必须选择</td><td>D001~D008 列表，显示名称+账号</td></tr>'
          + '<tr><td><strong>充值金额</strong></td><td>#nr-amount</td><td>数字输入</td><td>*</td><td>> 0，最多2位小数</td><td>单位：元（CNY），支持 0.01 ~ 999,999.99</td></tr>'
          + '<tr><td><strong>支付方式</strong></td><td>#nr-pay-method</td><td>下拉枚举</td><td>*</td><td>必须选择</td><td>微信支付 / 支付宝 / 对公转账 / 手动入账</td></tr>'
          + '<tr><td><strong>初始状态</strong></td><td>#nr-status</td><td>下拉枚举</td><td>-</td><td>默认 pending</td><td>待审核(默认) / 处理中 / 已到账 / 失败</td></tr>'
          + '<tr><td><strong>备注</strong></td><td>#nr-remark</td><td>多行文本</td><td>-</td><td>最长200字</td><td>补充说明：转账凭证号、银行回单号、特殊原因等</td></tr>'
          + '</tbody></table>'
          + '<div class="ann-section-desc" style="margin-top:12px;"><strong>💡 提交逻辑</strong></div>'
          + '<ol class="ann-md-ul">'
          + '<li><strong>前端校验</strong>：必填项检查、金额有效性验证、分销商存在性校验</li>'
          + '<li><strong>生成单号</strong>：自动生成格式为 <code>RCG-YYYYMMDD+3位序号</code> 的唯一充值单号</li>'
          + '<li><strong>时间戳记录</strong>：自动填充 createTime 为当前服务器时间</li>'
          + '<li><strong>状态初始化</strong>：根据选择的初始状态设置 status 字段，若选择「已到账」则同时填充 arriveTime</li>'
          + '<li><strong>数据插入</strong>：将新记录追加到 rechargeData 对象，并在表格顶部插入新行（最新记录在前）</li>'
          + '<li><strong>统计刷新</strong>：调用 refreshStats() 更新4个统计卡片的数字</li>'
          + '<li><strong>成功提示</strong>：显示 Toast 提示「充值记录创建成功：RCG-xxxxx」，2秒后自动消失</li>'
          + '</ol>'
      },
      {
        type: 'section',
        title: '数据结构与Mock数据',
        html: '<div class="ann-section-desc"><strong>🗃️ 充值记录数据模型（rechargeData 对象）</strong></div>'
          + '<table class="ann-table"><thead><tr><th>字段名</th><th>类型</th><th>示例值</th><th>说明</th></tr></thead><tbody>'
          + '<tr><td><strong>id (key)</strong></td><td>String</td><td>RCG-20260529001</td><td>充值单号，作为对象的键，全局唯一</td></tr>'
          + '<tr><td>distributorId</td><td>String</td><td>D001</td><td>分销商ID，关联 distributorMap</td></tr>'
          + '<tr><td>distributor</td><td>String</td><td>上海鼎盛贸易</td><td>分销商名称，冗余存储便于展示</td></tr>'
          + '<tr><td>account</td><td>String</td><td>dist_sh001</td><td>分销商账号标识</td></tr>'
          + '<tr><td>amount</td><td>Number</td><td>50000.00</td><td>充值金额（元），保留2位小数</td></tr>'
          + '<tr><td>payMethod</td><td>String</td><td>alipay</td><td>支付方式代码：wechat/alipay/bank/manual</td></tr>'
          + '<tr><td>createTime</td><td>String</td><td>2026-05-29 10:30:22</td><td>记录创建时间，格式 YYYY-MM-DD HH:mm:ss</td></tr>'
          + '<tr><td>arriveTime</td><td>String</td><td>2026-05-29 10:30:25</td><td>实际到账时间，未到账时为 <code>-</code></td></tr>'
          + '<tr><td>status</td><td>String</td><td>success</td><td>当前状态：pending/processing/success/failed</td></tr>'
          + '<tr><td>tradeNo</td><td>String</td><td>ALI20260529103033...</td><td>第三方交易流水号（微信/支付宝/银行返回）</td></tr>'
          + '<tr><td>remark</td><td>String</td><td>对公转账，预计1-3个工作日到账</td><td>备注信息，最长200字</td></tr>'
          + '<tr><td>failReason</td><td>String</td><td>银行账户余额不足</td><td>失败原因（仅 failed 状态有值）</td></tr>'
          + '<tr><td>createdBy</td><td>String</td><td>运营人员</td><td>创建人（仅手工创建的记录有值）</td></tr>'
          + '</tbody></table>'
          + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📊 演示数据规模</strong></div>'
          + '<ul class="ann-md-ul">'
          + '<li><strong>总记录数</strong>：10 条（覆盖各种状态和支付方式）</li>'
          + '<li><strong>分销商覆盖</strong>：D001 ~ D008（8家分销商均有记录）</li>'
          + '<li><strong>时间跨度</strong>：2026-05-27 ~ 2026-05-29（3天）</li>'
          + '<li><strong>状态分布</strong>：已到账 50% / 待审核 30% / 处理中 10% / 失败 10%</li>'
          + '<li><strong>方式分布</strong>：对公转账 40% / 微信支付 30% / 支付宝 20% / 手动入账 10%</li>'
          + '<li><strong>金额区间</strong>：¥5,000 ~ ¥100,000，平均 ¥25,300</li>'
          + '</ul>'
      },
      {
        type: 'section',
        title: '交互逻辑与异常处理',
        html: '<div class="ann-section-desc"><strong>⚙️ 核心交互流程</strong></div>'
          + '<div class="ann-flow-diagram">页面加载(PAGE_LOAD)\n  │\n  ▼\n加载演示数据 → rechargeData 对象初始化（10条Mock数据）\n  │\n  ▼\n计算统计数据 → refreshStats() 更新4个统计卡片\n  │\n  ▼\n渲染表格 → renderTable() 显示全部记录（按创建时间倒序）\n  │\n  ├──▶ 用户修改筛选条件\n  │     │\n  │     ▼\n  │   filterTable() → 过滤 rechargeData → 更新表格 + 统计数字\n  │\n  ├──▶ 点击「新建充值」\n  │     │\n  │     ▼\n  │   openNewRechargeModal() → 显示 #newRechargeModal\n  │     │\n  │     ├──▶ 填写表单 → submitNewRecharge() → 校验 → 插入数据 → 刷新\n  │     └──▶ 点击取消 → closeModal() → 关闭弹窗\n  │\n  ├──▶ 点击操作按钮（审核通过/拒绝/确认到账/...）\n  │     │\n  │     ▼\n  │   changeStatus(id, newStatus) → 状态机校验 → 更新数据 → 刷新行\n  │     │\n  │     ├──▶ 状态合法 → 执行变更 → updateTableRow() → refreshStats()\n  │     └──▶ 状态非法 → Toast警告「不允许从X转换为该状态」\n  │\n  └──▶ 点击「导出数据」\n        │\n        ▼\n      exportData() → 获取当前筛选后的可见数据 → 生成CSV下载 → 成功提示</div>'
          + '<div class="ann-section-desc" style="margin-top:16px;"><strong>🛡️ 异常处理机制</strong></div>'
          + '<table class="ann-table"><thead><tr><th>异常场景</th><th>触发条件</th><th>处理方式</th><th>用户提示</th></tr></thead><tbody>'
          + '<tr><td><strong>必填项缺失</strong></td><td>新建充值时未选择分销商/未填写金额</td><td>阻止提交，聚焦到第一个空字段</td><td>Toast：「请选择分销商」/「请输入有效的充值金额」</td></tr>'
          + '<tr><td><strong>金额非法</strong></td><td>金额 ≤ 0 或非数字或超过精度</td><td>清空字段，显示红色边框</td><td>Toast：「请输入有效的充值金额」</td></tr>'
          + '<tr><td><strong>状态机违规</strong></td><td>尝试非法状态跳转（如已到账→待审核）</td><td>阻止操作，不改变数据</td><td>Toast：「不允许从『已到账』转换为该状态」</td></tr>'
          + '<tr><td><strong>订单不存在</strong></td><td>changeStatus() 传入的 id 在 rechargeData 中不存在</td><td>函数提前 return，无副作用</td><td>无提示（静默失败，控制台日志）</td></tr>'
          + '<tr><td><strong>空筛选结果</strong></td><td>筛选条件组合后无匹配记录</td><td>表格显示空状态提示行</td><td>表格中央显示：「暂无符合条件的充值记录」</td></tr>'
          + '<tr><td><strong>导出无数据</strong></td><td>当前筛选结果为空时点击导出</td><td>阻止导出</td><td>Toast：「没有可导出的数据」</td></tr>'
          + '</tbody></table>'
          + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🎯 防抖与性能优化</strong></div>'
          + '<ul class="ann-md-ul">'
          + '<li><strong>搜索框防抖</strong>：输入事件绑定 300ms 防抖，避免频繁触发 filterTable()</li>'
          + '<li><strong>下拉框即时筛选</strong>：分销商/支付方式/状态下拉选择 change 事件立即触发筛选</li>'
          + '<li><strong>表格渲染优化</strong>：新增记录使用 insertBefore 插入到首行，而非重新渲染整个表格</li>'
          + '<li><strong>统计计算缓存</strong>：refreshStats() 遍历 rechargeData 计算聚合值，O(n)复杂度可接受（数据量 < 1000）</li>'
          + '</ul>'
      }
    ]
  },

  'module-operator-settlements': {
    id: 61,
    title: '经营方结算管理（页面级）',
    moduleName: '经营方管理',
    pages: 1,
    jLoop: 'J6',
    summary: '区域代理与分销商佣金结算全流程管理——结算单审核、付款跟踪、状态流转',
    content: [
      {
        type: 'section',
        title: '功能概述',
        html: '<div class="ann-section-desc"><strong>📌 页面定位</strong>：本页面为<strong>平台端经营方结算管理中心</strong>，统一管理<strong>区域代理(Agent)</strong>和<strong>分销商(Distributor)</strong>两类经营方的佣金结算申请、审核流程及付款跟踪。与供应商结算(settlements.html)并行，共同构成 J6 结算系统的核心模块。</div>'
          + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J6 结算系统</span></span></div>'
          + '<div class="ann-kv-row"><span class="ann-kv-label">核心角色</span><span class="ann-kv-value"><span class="ann-tag ann-tag-role">平台管理员 Admin</span><span class="ann-tag ann-tag-role">财务人员 Finance</span></span></div>'
          + '<div class="ann-kv-row"><span class="ann-kv-label">服务对象</span><span class="ann-kv-value"><span class="ann-tag ann-tag-module">区域代理 Agent</span>（4家）/ <span class="ann-tag ann-tag-module">分销商 Distributor</span>（142家）</span></div>'
          + '<div class="ann-kv-row"><span class="ann-kv-label">业务边界</span><span class="ann-kv-value">本页仅处理<strong>经营方佣金结算</strong>；供应商货款结算请前往 <code>settlements.html</code></span></div>'
      },
      {
        type: 'section',
        title: '统计卡片（6列）',
        html: '<table class="ann-table"><thead><tr><th style="width:100px">卡片</th><th>图标色</th><th>指标</th><th>说明</th></tr></thead><tbody>'
          + '<tr><td><span class="ann-dot ann-dot-blue"></span>待审核申请</td><td>蓝色</td><td>8 笔</td><td>经营方已提交结算申请，等待管理员初审</td></tr>'
          + '<tr><td><span class="ann-dot ann-dot-orange"></span>审核中</td><td>橙色</td><td>5 笔</td><td>已进入财务审核流程，待审批人操作</td></tr>'
          + '<tr><td><span class="ann-dot ann-dot-purple"></span>待付款</td><td>紫色</td><td>12 笔</td><td>审核通过，等待财务发起付款</td></tr>'
          + '<tr><td><span class="ann-dot ann-dot-green"></span>已到账</td><td>绿色</td><td>156 笔</td><td>已完成付款，资金已到账经营方账户</td></tr>'
          + '<tr><td><span class="ann-dot ann-dot-red"></span>已驳回</td><td>红色</td><td>3 笔</td><td>审核驳回，需经营方修正后重新提交</td></tr>'
          + '<tr><td><span class="ann-dot" style="background:#0891b2"></span>佣金总额</td><td>青色</td><td>¥1,196,000.00</td><td>本季度累计佣金结算总额</td></tr>'
          + '</tbody></table>'
      },
      {
        type: 'section',
        title: 'Tab 切换逻辑',
        html: '<div class="ann-section-desc"><strong>三 Tab 分类视图</strong>：按经营方类型快速筛选结算单</div>'
          + '<table class="ann-table"><thead><tr><th>Tab</th><th>筛选条件</th><th>数量</th><th>说明</th></tr></thead><tbody>'
          + '<tr><td><strong>全部</strong></td><td>data-tab="all"</td><td><span class="ann-badge" style="background:rgb(255,173,20);color:white;">184</span></td><td>展示所有类型结算单（默认视图）</td></tr>'
          + '<tr><td><strong>区域代理</strong></td><td>data-tab="agent"</td><td><span class="ann-badge" style="background:rgb(255,173,20);color:white;">42</span></td><td>仅展示区域代理的月度佣金/季度奖金结算单</td></tr>'
          + '<tr><td><strong>分销商</strong></td><td>data-tab="distributor"</td><td><span class="ann-badge" style="background:rgb(255,173,20);color:white;">142</span></td><td>仅展示分销商的销售佣金/推广奖励结算单</td></tr>'
          + '</tbody></table>'
      },
      {
        type: 'section',
        title: '筛选栏聚合',
        html: '<div class="ann-section-desc"><strong>5 维度组合筛选</strong>：支持多条件联合查询</div>'
          + '<ul class="ann-md-ul">'
          + '<li><strong>搜索框</strong>：支持模糊搜索<strong>结算单号</strong>(OP-STL-xxxxx) 或 <strong>经营方名称</strong></li>'
          + '<li><strong>经营方下拉</strong>：分组展示 — 区域代理组(4家) / 分销商组(5家常用+更多)</li>'
          + '<li><strong>状态下拉</strong>：待审核 / 审核中 / 待付款 / 已到账 / 已驳回（5种状态）</li>'
          + '<li><strong>日期范围</strong>：开始日期 ~ 结束日期（双 date input）</li>'
          + '<li><strong>操作按钮</strong>：<button class="btn btn-default btn-small" style="font-size:11px;padding:2px 8px;">重置</button> 清空所有筛选条件 / <button class="btn btn-primary btn-small" style="font-size:11px;padding:2px 8px;">查询</button> 执行筛选</li>'
          + '</ul>'
      },
      {
        type: 'section',
        title: '结算列表表格',
        html: '<div class="ann-section-desc"><strong>9 列数据展示</strong>：</div>'
          + '<table class="ann-table"><thead><tr><th>列名</th><th>字段</th><th>特殊样式</th></tr></thead><tbody>'
          + '<tr><td>结算单号</td><td><code>OP-STL-YYYYMMDDNNN</code></td><td>等宽字体(code标签)</td></tr>'
          + '<tr><td>经营方类型</td><td>agent / distributor</td><td><span class="operator-type-tag agent">区域代理</span> / <span class="operator-type-tag distributor">分销商</span></td></tr>'
          + '<tr><td>经营方名称</td><td>name</td><td>加粗显示</td></tr>'
          + '<tr><td>结算金额</td><td>amount</td><td>绿色加粗，¥前缀，右对齐语义</td></tr>'
          + '<tr><td>佣金类型</td><td>commissionType</td><td>月度佣金/季度奖金/销售佣金/推广奖励</td></tr>'
          + '<tr><td>申请时间</td><td>applyTime</td><td>YYYY-MM-DD HH:mm:ss</td></tr>'
          + '<tr><td>收款账户</td><td>account</td><td>脱敏显示(****8888)</td></tr>'
          + '<tr><td>状态</td><td>status</td><td>彩色Badge + 图标</td></tr>'
          + '<tr><td>操作</td><td>actions</td><td>根据状态动态显示按钮组</td></tr>'
          + '</tbody></table>'
          + '<div class="ann-section-desc" style="margin-top:10px;"><strong>操作按钮动态规则</strong>：</div>'
          + '<table class="ann-table"><thead><tr><th>当前状态</th><th>可用操作</th></tr></thead><tbody>'
          + '<tr><td><span class="status-badge pending">待审核</span></td><td>[开始审核] [详情]</td></tr>'
          + '<tr><td><span class="status-badge reviewing">审核中</span></td><td>[审核通过] [驳回] [详情]</td></tr>'
          + '<tr><td><span class="status-badge paid">已到账</span></td><td>[详情]</td></tr>'
          + '<tr><td><span class="status-badge rejected">已驳回</span></td><td>[详情] [重新提交]</td></tr>'
          + '</tbody></table>'
      },
      {
        type: 'section',
        title: '结算状态机',
        html: '<div class="ann-flow-diagram">┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐\n│  待审核(pending) │───▶│ 审核中(reviewing)│───▶│ 待付款(wait_pay) │───▶│ 已到账(paid)   │\n│              │    │               │    │               │    │              │\n│ 经营方提交     │    │ 管理员开始审核  │    │ 审核通过       │    │ 付款完成       │\n└─────────────┘    └──────┬──────┘    └─────────────┘    └─────────────┘\n                           │                                   \n                           ▼                                   \n                    ┌─────────────┐                           \n                    │ 已驳回(rejected)│                           \n                    │               │                           \n                    │ 填写驳回原因   │                           \n                    └──────┬──────┘                           \n                           │                                   \n                           ▼                                   \n                    （可重新提交→回到待审核）                       </div>'
          + '<div class="ann-section-desc" style="margin-top:8px;"><strong>状态说明</strong>：</div>'
          + '<ul class="ann-md-ul">'
          + '<li><span class="ann-dot ann-dot-blue"></span><strong>待审核(pending)</strong>：经营方提交结算申请后的初始状态，等待管理员处理</li>'
          + '<li><span class="ann-dot ann-dot-orange"></span><strong>审核中(reviewing)</strong>：管理员已点击「开始审核」，进入审核流程</li>'
          + '<li><span class="ann-dot ann-dot-purple"></span><strong>待付款(wait_pay)</strong>：审核通过，等待财务人员发起付款操作</li>'
          + '<li><span class="ann-dot ann-dot-green"></span><strong>已到账(paid)</strong>：付款完成，资金已到达经营方收款账户</li>'
          + '<li><span class="ann-dot ann-dot-red"></span><strong>已驳回(rejected)</strong>：审核不通过，需经营方修改后重新提交</li>'
          + '</ul>'
      },
      {
        type: 'section',
        title: '业务规则与约束',
        html: '<div class="ann-section-desc"><strong>💰 佣金计算规则</strong>（参考 2.8 佣金管理模块）：</div>'
          + '<ul class="ann-md-ul">'
          + '<li><strong>区域代理佣金</strong>：按代理区域订单流水阶梯计算<br>'
          + '&nbsp;&nbsp;- 月流水 &lt; ¥50万 → 佣金率 <span class="ann-highlight">10%</span><br>'
          + '&nbsp;&nbsp;- ¥50-200万 → 佣金率 <span class="ann-highlight">15%</span><br>'
          + '&nbsp;&nbsp;- &gt; ¥200万 → 佣金率 <span class="ann-highlight">20%</span></li>'
          + '<li><strong>分销商佣金</strong>：按采购订单金额 × 商品佣金比例计算</li>'
          + '<li><strong>结算周期</strong>：默认 T+7（每周一汇总上周结算单），可配置为 T+0/T+15/T+30</li>'
          + '<li><strong>最低结算金额</strong>：¥500.00（未达到则累计至下一周期）</li>'
          + '</ul>'
          + '<div class="ann-section-desc" style="margin-top:10px;"><strong>⚠️ 权限控制</strong>：</div>'
          + '<ul class="ann-md-ul">'
          + '<li><strong>普通管理员</strong>：查看列表、查看详情、开始审核</li>'
          + '<li><strong>财务审核员</strong>：审核通过/驳回操作权限</li>'
          + '<li><strong>财务主管</strong>：确认付款操作权限</li>'
          + '<li><strong>超级管理员</strong>：全部操作 + 结算规则配置</li>'
          + '</ul>'
          + '<div class="ann-section-desc" style="margin-top:10px;"><strong>📎 关联页面</strong>：</div>'
          + '<ul class="ann-md-ul">'
          + '<li><strong>结算规则</strong>：<code>settlement-rules.html</code> — 配置结算周期/方式/最低金额</li>'
          + '<li><strong>佣金设置</strong>：<code>commission-settings.html</code> — 全局佣金参数配置</li>'
          + '<li><strong>分销商充值</strong>：<code>distributor-recharge.html</code> — 分销商钱包充值记录</li>'
          + '<li><strong>代理商管理</strong>：<code>agent-management.html</code> — 区域代理信息维护</li>'
          + '<li><strong>分销商管理</strong>：<code>distributor-management.html</code> — 分销商信息维护</li>'
          + '</ul>'
      }
    ]
  }

};

var PAGE_TO_MODULE = {
    'suppliers.html': 'module-supplier',
    'supplier-detail.html': 'module-supplier',
    'supplier-form.html': 'module-supplier',
    'supplier-circuit-breaker.html': 'module-supplier-breaker',
    'supplier-linkage.html': 'module-supplier',
    'supplier-performance.html': 'module-supplier',
    'supplier-rating-config.html': 'module-supplier',

    'product-list.html': 'module-product-list',
    'product-detail.html': 'module-product-list',
    'product-form.html': 'module-product-list',
    'product-audit.html': 'module-product',
    'product-category.html': 'module-category',
    'product-api.html': 'module-api-product',
    'product-sales.html': 'module-product-sales',
    'product-supplier-link.html': 'module-supplier-link',
    'product-auth-overview.html': 'module-auth-overview',
    'attribute-dictionary.html': 'module-attribute-dict',

    'api-product-detail.html': 'module-api-product',
    'api-product-edit.html': 'module-api-product',

    'order-management.html': 'module-order',
    'order-detail.html': 'module-order',
    'order-monitor.html': 'module-order',

    'distributor-management.html': 'module-distributor',
    'distributor-detail.html': 'module-distributor',
    'distributor-form.html': 'module-distributor',
    'distributor-audit.html': 'module-distributor',
    'distributor-orders.html': 'module-distributor',

    'agent-management.html': 'module-agent',
    'agent-form.html': 'module-agent',
    'agent-orders.html': 'module-agent',

    'commission-management.html': 'module-commission',
    'commission-rules.html': 'module-commission',
    'commission-audit.html': 'module-commission',
    'commission-log.html': 'module-commission',
    'commission-settings.html': 'module-commission',

    'allocation-rule-list.html': 'module-allocation',
    'allocation-log.html': 'module-allocation',
    'distribution-rules.html': 'module-allocation',
    'distribution-log.html': 'module-allocation',

    'settlements.html': 'module-settlement',
    'settlement-rules.html': 'module-settlement',
    'settlement-audit.html': 'module-settlement',

    'payment-channels.html': 'module-payment-channels',
    'payment-channel-detail.html': 'module-payment-channels',
    'payment-methods.html': 'module-payment-methods',
    'payment-promotions.html': 'module-payment-promotions',
    'payment-risk.html': 'module-payment-risk',
    'payment-routing.html': 'module-payment-routing',
    'routing-monitor.html': 'module-payment-routing',

    'circuit-breaker.html': 'module-circuit-breaker',

    'mall-orders.html': 'module-mall-orders',
    'mall-order-detail.html': 'module-mall-orders',
    'mall-products.html': 'module-mall-products',
    'mall-promotion.html': 'module-mall-promotion',
    'mall-home-config.html': 'module-mall-home-config',

    'merchant-management.html': 'module-merchant',
    'merchant-orders.html': 'module-merchant',
    'merchant-order-detail.html': 'module-merchant',
    'merchant-product-auth.html': 'module-merchant',

    'distributor-recharge.html': 'module-distributor-recharge',
    'operator-settlements.html': 'module-operator-settlements',

    'member-list.html': 'module-member',
    'member-levels.html': 'module-member',

    'user-management.html': 'module-user-mall',
    'roles.html': 'module-permission',
    'permissions.html': 'module-permission',
    'operators.html': 'module-permission',

    'financial-reports.html': 'module-common',
    'inventory-management.html': 'module-common',
    'fulfillment-monitor.html': 'module-common',
    'notification.html': 'module-common',
    'operation-log.html': 'module-common',
    'params.html': 'module-common',
    'reconciliation.html': 'module-common',
    'globalization-config.html': 'module-common',
    'health-score-rules.html': 'module-common',

    'supplier/dashboard.html': 'module-supplier-dashboard',
    'supplier/products.html': 'module-supplier-products',
    'supplier/product-detail.html': 'module-supplier-products',
    'supplier/product-form.html': 'module-supplier-products',
    'supplier/orders.html': 'module-supplier-orders',
    'supplier/processing-orders.html': 'module-supplier-orders',
    'supplier/completed-orders.html': 'module-supplier-orders',
    'supplier/order-detail.html': 'module-supplier-orders',
    'supplier/fulfillment.html': 'module-supplier-fulfillment',
    'supplier/auto-fulfillment-rules.html': 'module-supplier-fulfillment',
    'supplier/api-callback-config.html': 'module-supplier-fulfillment',
    'supplier/inventory.html': 'module-supplier-inventory',
    'supplier/after-sales.html': 'module-supplier-after-sales',
    'supplier/dispute-list.html': 'module-supplier-after-sales',
    'supplier/refund-management.html': 'module-supplier-after-sales',
    'supplier/wallet.html': 'module-supplier-finance',
    'supplier/settlements.html': 'module-supplier-finance',
    'supplier/performance-evaluation.html': 'module-supplier-account',
    'supplier/notification.html': 'module-supplier-account',
    'supplier/profile-settings.html': 'module-supplier-account',
  };

  var ELEMENT_ANNOTATIONS = [
    {
      page: 'suppliers.html',
      selector: 'button.main-tab-btn[onclick*="switchMainTab(\'health\')"]',
      key: 'supplier-health-tab'
    },
    {
      page: 'dashboard.html',
      selector: '.stat-card[onclick="goTo(\'suppliers.html\')"]',
      key: 'dashboard-role-collab'
    },
    {
      page: 'product-list.html',
      selector: 'button.btn-primary[onclick="addProduct()"]',
      key: 'product-create-btn'
    },
    {
      page: 'product-api.html',
      selector: 'button.btn-default[onclick="importApiProducts()"]',
      key: 'api-import-btn'
    },
    {
      page: 'order-management.html',
      selector: 'p.page-subtitle',
      key: 'order-po-chain'
    },
    {
      page: 'order-management.html',
      selector: 'button[onclick="openAssignModal()"]',
      key: 'order-assign-flow'
    },
    {
      page: 'allocation-rule-list.html',
      selector: 'button[onclick="openAddRuleModal()"]',
      key: 'allocation-rule-create'
    }
  ];

  var panels = {};

  function createBadge(annotationKey, annData, isH1) {
    var badge = document.createElement('span');
    if (isH1) {
      badge.className = 'ann-badge ann-badge-h1';
    } else {
      badge.className = 'ann-badge';
    }
    badge.textContent = annData.id;
    badge.setAttribute('data-ann-key', annotationKey);
    badge.addEventListener('mouseenter', function () {
      openPanel(annotationKey, badge);
    });
    return badge;
  }

  function openPanel(annotationKey, badgeEl) {
    if (panels[annotationKey]) {
      return;
    }

    var annData = ANNOTATIONS[annotationKey];
    if (!annData) return;

    var panel = document.createElement('div');
    panel.className = 'ann-panel';
    panel.setAttribute('data-ann-key', annotationKey);

    var header = document.createElement('div');
    header.className = 'ann-panel-header';

    var titleWrap = document.createElement('div');
    titleWrap.className = 'ann-panel-title';
    var titleBadge = document.createElement('span');
    titleBadge.className = 'ann-panel-title-badge';
    titleBadge.textContent = annData.id;
    var titleText = document.createElement('span');
    titleText.textContent = annData.title;
    titleWrap.appendChild(titleBadge);
    titleWrap.appendChild(titleText);

    var closeBtn = document.createElement('button');
    closeBtn.className = 'ann-panel-close';
    closeBtn.innerHTML = '✕';
    closeBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      closePanel(annotationKey);
    });

    header.appendChild(titleWrap);
    header.appendChild(closeBtn);

    var body = document.createElement('div');
    body.className = 'ann-panel-body';
    body.innerHTML = buildContentHtml(annData.content);

    panel.appendChild(header);
    panel.appendChild(body);

    panel.addEventListener('click', function (e) {
      e.stopPropagation();
    });

    document.body.appendChild(panel);

    panels[annotationKey] = {
      el: panel,
      badge: badgeEl
    };

    positionPanel(annotationKey, badgeEl);
    initDrag(panel, header);
  }

  function closePanel(annotationKey) {
    var entry = panels[annotationKey];
    if (!entry) return;
    entry.el.remove();
    delete panels[annotationKey];
  }

  function positionPanel(annotationKey, badgeEl) {
    var entry = panels[annotationKey];
    if (!entry) return;

    var badgeRect = badgeEl.getBoundingClientRect();
    var panel = entry.el;
    var panelWidth = 450;
    var panelHeight = panel.offsetHeight || 400;
    var gap = 8;

    var left = badgeRect.left - panelWidth - gap;
    var top = badgeRect.top - 10;

    if (left < 0) {
      left = badgeRect.right + gap;
    }

    if (left + panelWidth > window.innerWidth) {
      left = window.innerWidth - panelWidth - 8;
    }

    if (top < 0) {
      top = 8;
    }

    if (top + panelHeight > window.innerHeight) {
      top = window.innerHeight - panelHeight - 8;
    }

    panel.style.left = left + 'px';
    panel.style.top = top + 'px';
  }

  function initDrag(panel, handle) {
    var isDragging = false;
    var startX, startY, startLeft, startTop;

    handle.addEventListener('mousedown', function (e) {
      if (e.target.closest('.ann-panel-close')) return;
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;
      startLeft = panel.offsetLeft;
      startTop = panel.offsetTop;
      e.preventDefault();
      e.stopPropagation();
    });

    document.addEventListener('mousemove', function (e) {
      if (!isDragging) return;
      var dx = e.clientX - startX;
      var dy = e.clientY - startY;
      panel.style.left = (startLeft + dx) + 'px';
      panel.style.top = (startTop + dy) + 'px';
    });

    document.addEventListener('mouseup', function () {
      isDragging = false;
    });
  }

  function buildContentHtml(sections) {
    var html = '';
    for (var i = 0; i < sections.length; i++) {
      var s = sections[i];
      html += '<div class="ann-section">';
      if (s.title) {
        html += '<div class="ann-section-title">' + s.title + '</div>';
      }
      html += s.html;
      html += '</div>';
    }
    return html;
  }

  function getCurrentPageName() {
    var path = window.location.pathname;
    var parts = path.split('/');
    var pageName = parts[parts.length - 1] || '';
    if (parts.length >= 2 && (parts[parts.length - 2] === 'supplier' || parts[parts.length - 2] === 'distributor' || parts[parts.length - 2] === 'agent')) {
      return parts[parts.length - 2] + '/' + pageName;
    }
    return pageName;
  }

  function initSidebarAnnotation() {
    var target = document.querySelector('a.menu-item[data-page="dashboard"]');
    if (!target) {
      target = document.querySelector('a.menu-item.active[data-page="dashboard"]');
    }
    if (!target) {
      setTimeout(initSidebarAnnotation, 200);
      return;
    }

    target.style.position = 'relative';
    var badge = createBadge('dashboard-sidebar-menu', ANNOTATIONS['dashboard-sidebar-menu'], false);
    target.appendChild(badge);
  }

  function initH1Annotation() {
    var pageName = getCurrentPageName();
    var moduleKey = PAGE_TO_MODULE[pageName];
    if (!moduleKey) return;

    var annData = ANNOTATIONS[moduleKey];
    if (!annData) return;

    var titleEl = document.querySelector('.page-title');
    if (!titleEl) {
      setTimeout(initH1Annotation, 200);
      return;
    }

    titleEl.style.position = 'relative';
    var badge = createBadge(moduleKey, annData, true);
    titleEl.appendChild(badge);
  }

  function initElementAnnotations() {
    var pageName = getCurrentPageName();
    for (var i = 0; i < ELEMENT_ANNOTATIONS.length; i++) {
      var item = ELEMENT_ANNOTATIONS[i];
      if (item.page !== pageName) continue;

      var el = document.querySelector(item.selector);
      if (!el) {
        (function (idx) {
          setTimeout(function () { initSingleElement(idx); }, 200);
        })(i);
        continue;
      }

      attachElementBadge(item, el);
    }
  }

  function initSingleElement(index) {
    var item = ELEMENT_ANNOTATIONS[index];
    var pageName = getCurrentPageName();
    if (item.page !== pageName) return;

    var el = document.querySelector(item.selector);
    if (!el) return;

    attachElementBadge(item, el);
  }

  function attachElementBadge(item, el) {
    var annData = ANNOTATIONS[item.key];
    if (!annData) return;

    if (el.querySelector('.ann-badge')) return;

    el.style.position = 'relative';
    var badge = createBadge(item.key, annData, false);
    el.appendChild(badge);
  }

  function initAnnotations() {
    initSidebarAnnotation();
    initH1Annotation();
    initElementAnnotations();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAnnotations);
  } else {
    initAnnotations();
  }
})();