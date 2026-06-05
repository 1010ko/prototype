(function () {
  'use strict';

  var ANNOTATIONS = {
    'dist-dashboard': {
      id: 42,
      title: 'M0 工作台',
      moduleName: '工作台',
      pages: 1,
      jLoop: 'J3',
      summary: '分销商登录后的首页与数据驾驶舱，聚合核心经营指标、销售趋势分析、待办事项提醒及常用操作入口',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">分销商登录后的<strong>首页与数据驾驶舱</strong>，聚合核心经营指标、销售趋势分析、待办事项提醒及常用操作入口，是分销商日常运营的决策中枢。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J3 分销系统</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心职责</span><span class="ann-kv-value">实时展示核心经营KPI + 环比变化趋势 / 销售趋势多周期可视化折线图（Chart.js）/ 商品销量Top10排行 / 待办提醒（付款订单/审核结算/发放任务/库存预警）/ 快速操作入口一键跳转</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">关联页面</span><span class="ann-kv-value"><span class="ann-tag ann-tag-module">采购中心</span><span class="ann-tag ann-tag-module">发放平台</span><span class="ann-tag ann-tag-module">客户管理</span><span class="ann-tag ann-tag-module">钱包充值</span></span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>KPI 数据计算规则</strong></div>'
            + '<table class="ann-table"><thead><tr><th>指标</th><th>计算逻辑</th><th>数据来源</th></tr></thead><tbody>'
            + '<tr><td><strong>总销售额</strong></td><td>统计周期内所有已完成分销订单的金额合计（含退款退回扣减）</td><td>orders WHERE status=completed</td></tr>'
            + '<tr><td><strong>订单量</strong></td><td>统计周期内创建的订单总数（含已取消）</td><td>orders COUNT(*)</td></tr>'
            + '<tr><td><strong>客户数</strong></td><td>统计周期内有消费记录的去重客户数量</td><td>客户表 DISTINCT buyer_id</td></tr>'
            + '<tr><td><strong>利润率</strong></td><td>(总佣金收入 ÷ 总销售额) × 100%</td><td>佣金 SUM ÷ 订单 SUM</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>待办提醒触发条件</strong></div>'
            + '<table class="ann-table"><thead><tr><th>待办类型</th><th>触发条件</th><th>跳转目标</th></tr></thead><tbody>'
            + '<tr><td><span class="ann-dot ann-dot-red"></span> 待付款订单</td><td>存在 status=pending 的采购订单</td><td>purchase-order.html?tab=pending</td></tr>'
            + '<tr><td><span class="ann-dot ann-dot-orange"></span> 待审核结算</td><td>存在 settle_status=pending 的结算申请</td><td>settlements.html?tab=pending</td></tr>'
            + '<tr><td><span class="ann-dot ann-dot-blue"></span> 待发放任务</td><td>存在 status!=completed 的权益发放任务</td><td>benefit-management.html</td></tr>'
            + '<tr><td><span class="ann-dot ann-dot-orange"></span> 库存预警商品</td><td>授权商品库存 &lt; 阈值(默认10)</td><td>authorized-products.html</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>销售趋势图表逻辑</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li>点击 [7天]/[30天] → switchPeriod() → Chart.js line 图表重绘 → X轴日期+Y轴销售额 → 填充色 rgba(37,99,235,0.1)，线条色 #2563EB</li>'
            + '<li>环比计算：环比 = (本期值 - 上期值) / 上期值 × 100%，正值 ↑ 绿色，负值 ↓ 红色</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>KPI 卡片字段</strong></div>'
            + '<table class="ann-table"><thead><tr><th>字段名</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>总销售额</strong></td><td>Number</td><td>¥128.7万（蓝边卡片）</td></tr>'
            + '<tr><td><strong>订单量</strong></td><td>Number</td><td>3,842（绿边卡片）</td></tr>'
            + '<tr><td><strong>客户数</strong></td><td>Number</td><td>1,256（橙边卡片）</td></tr>'
            + '<tr><td><strong>利润率</strong></td><td>Number(%)</td><td>18.6%（紫边卡片）</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>视觉规格</strong></div>'
            + '<table class="ann-table"><thead><tr><th>属性</th><th>值</th></tr></thead><tbody>'
            + '<tr><td>图表库</td><td>Chart.js 4.4.1 (CDN)</td></tr>'
            + '<tr><td>KPI 卡片</td><td>左边框 4px 着色，hover 上浮 translateY(-2px) + shadow-md</td></tr>'
            + '<tr><td>商品排行</td><td>Top10，前3名特殊徽章（金/银/铜）</td></tr>'
            + '<tr><td>响应式</td><td>≤1199px 2列，≤575px 1列</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'dist-purchase-center': {
      id: 43,
      title: 'M1 采购中心',
      moduleName: '采购中心',
      pages: 1,
      jLoop: 'J3',
      summary: '分销商的商品选品与采购入口，提供分类导航、多维度筛选、价格排序及购物车式采购体验',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">分销商的<strong>商品选品与采购入口</strong>，提供分类导航、多维度筛选、价格排序及购物车式采购体验。左侧220px分类侧边栏 + 右侧商品网格布局。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属模块</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">M1 商品资源库</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心职责</span><span class="ann-kv-value">展示可采购商品（含实时库存与利润率）/ 分类侧边栏品类快速定位 / 搜索+排序+价格区间多维度筛选 / 采购车临时存储 → 批量结算下单</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">关联页面</span><span class="ann-kv-value"><span class="ann-tag ann-tag-module">采购订单</span>（去结算跳转目标）</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>采购车加入规则</strong></div>'
            + '<table class="ann-table"><thead><tr><th>规则项</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>单次上限</td><td>不超过商品最大可采量</td></tr>'
            + '<tr><td>去重逻辑</td><td>同一商品再次点击 → 数量+1，不新增记录</td></tr>'
            + '<tr><td>库存校验</td><td>加入时校验库存，不足则提示"库存不足"</td></tr>'
            + '<tr><td>Toast提示</td><td>"已加入采购车" + 浮标数字递增</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>采购车交互</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li>固定右下角浮标，显示商品种类数和总金额</li>'
            + '<li>点击打开右侧抽屉（400px）→ 修改数量/删除/清空</li>'
            + '<li>[去结算] → 跳转 purchase-order.html?cart=1 携带购物车数据</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>采购流程闭环</strong></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">状态机</span><span class="ann-kv-value">[浏览商品] → [加入采购车] → [去结算下单] → [采购订单: pending → paid → completed]</span></div>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>筛选栏字段</strong></div>'
            + '<table class="ann-table"><thead><tr><th>字段名</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>keyword</strong></td><td>String</td><td>搜索关键词（商品名称/SKU）</td></tr>'
            + '<tr><td><strong>sortBy</strong></td><td>Enum</td><td>default / sales_count / profit_rate / price_asc / desc</td></tr>'
            + '<tr><td><strong>priceMin / priceMax</strong></td><td>Number</td><td>价格区间筛选</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>商品卡片字段</strong></div>'
            + '<table class="ann-table"><thead><tr><th>字段名</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>productName / sku</strong></td><td>商品名称+SKU编码</td></tr>'
            + '<tr><td><strong>salePrice</strong></td><td>平台供货价（分销商采购价）</td></tr>'
            + '<tr><td><strong>marketPrice</strong></td><td>建议市场价（可编辑）</td></tr>'
            + '<tr><td><strong>profitRate</strong></td><td>利润率 (marketPrice-salePrice)/salePrice×100%</td></tr>'
            + '<tr><td><strong>stock</strong></td><td>当前库存，in_stock / low_stock / out_of_stock</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'dist-purchase-order': {
      id: 44,
      title: 'M1 采购订单',
      moduleName: '采购订单',
      pages: 1,
      jLoop: 'J3',
      summary: '分销商采购订单的全生命周期管理页面，支持订单筛选、批量操作及支付流程',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">分销商<strong>采购订单的全生命周期管理</strong>，支持订单筛选、批量操作及支付流程。注意与分销订单(orders.html)区分：采购订单是分销商向平台采购商品，分销订单是客户通过分销工具产生的订单。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属模块</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">M1 商品资源库</span></span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>采购订单状态机</strong></div>'
            + '<table class="ann-table"><thead><tr><th>状态</th><th>颜色</th><th>操作</th><th>触发条件</th></tr></thead><tbody>'
            + '<tr><td><strong>待付款 pending</strong></td><td><span class="ann-dot ann-dot-orange"></span>橙色</td><td>支付 / 取消</td><td>订单创建后初始状态</td></tr>'
            + '<tr><td><strong>已支付 paid</strong></td><td><span class="ann-dot ann-dot-blue"></span>蓝色</td><td>查看详情</td><td>余额支付成功</td></tr>'
            + '<tr><td><strong>已完成 completed</strong></td><td><span class="ann-dot ann-dot-green"></span>绿色</td><td>查看详情</td><td>平台履约完成</td></tr>'
            + '<tr><td><strong>已取消 cancelled</strong></td><td><span class="ann-dot" style="background:#9CA3AF"></span>灰色</td><td>-</td><td>主动取消 / 72h超时取消</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>支付与超时规则</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>支付方式</strong>：仅限余额支付，支付成功后实时扣减账户余额</li>'
            + '<li><strong>取消退款</strong>：取消后金额原路退回账户余额</li>'
            + '<li><strong>超时规则</strong>：待付款订单72小时未支付 → 自动取消</li>'
            + '<li><strong>批量操作</strong>：批量支付/批量取消仅限选中 pending 状态订单</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>筛选栏</strong></div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>orderNo</strong></td><td>String</td><td>订单号搜索（模糊匹配）</td></tr>'
            + '<tr><td><strong>dateStart/dateEnd</strong></td><td>Date</td><td>创建时间范围</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>状态Tab</strong></div>'
            + '<table class="ann-table"><thead><tr><th>TabKey</th><th>标签</th><th>数量(参考)</th></tr></thead><tbody>'
            + '<tr><td>all</td><td>全部</td><td>142</td></tr>'
            + '<tr><td>pending</td><td>待付款</td><td>12</td></tr>'
            + '<tr><td>paid</td><td>已支付</td><td>48</td></tr>'
            + '<tr><td>completed</td><td>已完成</td><td>78</td></tr>'
            + '<tr><td>cancelled</td><td>已取消</td><td>4</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>表格列</strong></div>'
            + '<table class="ann-table"><thead><tr><th>列名</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>订单号</strong></td><td>PO开头</td></tr>'
            + '<tr><td><strong>商品数/总金额</strong></td><td>品类数 + ¥金额</td></tr>'
            + '<tr><td><strong>支付方式</strong></td><td>余额支付 / -未支付</td></tr>'
            + '<tr><td><strong>状态</strong></td><td>pending / paid / completed / cancelled</td></tr>'
            + '<tr><td><strong>创建时间</strong></td><td>DateTime</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'dist-authorized-products': {
      id: 45,
      title: 'M1 商品中心',
      moduleName: '商品中心',
      pages: 1,
      jLoop: 'J3',
      summary: '分销商查看与管理已获授权商品的核心页面，是分销商经营选品与定价的决策面板',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">分销商<strong>查看与管理已获授权商品的核心页面</strong>，支持按授权状态和库存状态双重筛选、批量/单个市场价编辑、库存预警与授权到期提醒。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属模块</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">M1 商品资源库</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心职责</span><span class="ann-kv-value">授权商品查看 / 授权状态筛选(all/active/expiring/expired) / 库存状态筛选(in_stock/low_stock/out_of_stock) / 单个/批量编辑市场价 / [同步商品]拉取最新授权数据</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>授权状态流转</strong></div>'
            + '<table class="ann-table"><thead><tr><th>状态</th><th>判定条件</th><th>可用性</th></tr></thead><tbody>'
            + '<tr><td><span class="ann-dot ann-dot-green"></span> 已授权 active</td><td>授权到期日 &gt; 7天</td><td>可正常售卖</td></tr>'
            + '<tr><td><span class="ann-dot ann-dot-orange"></span> 即将到期 expiring</td><td>0 &lt; 到期日 ≤ 7天</td><td>可售卖但强提示</td></tr>'
            + '<tr><td><span class="ann-dot ann-dot-red"></span> 已到期 expired</td><td>到期日 &lt; 当前日期</td><td>不可售卖，自动下架</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>市场价编辑规则</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>最低限价</strong>：市场价 ≥ 平台供货价（不可低于成本）</li>'
            + '<li><strong>定价建议</strong>：利润率 15%-30%，低于5%黄色警告</li>'
            + '<li><strong>批量设价</strong>：选中多商品 → 统一输入利润率 → 批量计算市场价</li>'
            + '<li><strong>调价幅度</strong>：变动&gt;50%需弹窗确认并填写原因</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>库存预警联动</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li>库存 &gt; 预警阈值(默认10)：in_stock 可用</li>'
            + '<li>0 &lt; 库存 ≤ 预警阈值：low_stock 橙色警告</li>'
            + '<li>库存 = 0：out_of_stock 不可用</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>筛选字段</strong></div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>authStatus</strong></td><td>Enum</td><td>all / active / expiring / expired</td></tr>'
            + '<tr><td><strong>stockStatus</strong></td><td>Enum</td><td>all / in_stock / low_stock / out_of_stock</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>商品卡片字段</strong></div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>authStatus</strong></td><td>active / expiring / expired 带日期</td></tr>'
            + '<tr><td><strong>marketPrice</strong></td><td>市场价（可编辑输入框）</td></tr>'
            + '<tr><td><strong>profitRate</strong></td><td>利润率（自动计算）</td></tr>'
            + '<tr><td><strong>stock</strong></td><td>库存 + 库存状态标签</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'dist-benefit-distribution': {
      id: 46,
      title: 'M1 发放平台',
      moduleName: '发放平台',
      pages: 1,
      jLoop: 'J3',
      summary: '一站式权益发放入口，聚合7种发放工具供分销商选择',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc"><strong>一站式权益发放入口</strong>，聚合7种发放工具供分销商根据业务场景选择最优方案。每个工具卡片展示使用统计（累计人数、成功率）。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属模块</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">M1 商品资源库</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">关联页面</span><span class="ann-kv-value">7个工具配置页 + 权益管理（发放结果追踪）</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>工具选择决策矩阵</strong></div>'
            + '<table class="ann-table"><thead><tr><th>场景</th><th>推荐工具</th><th>理由</th></tr></thead><tbody>'
            + '<tr><td>存量客户留存</td><td>余额赠礼</td><td>直接触达，转化率高</td></tr>'
            + '<tr><td>新客批量获客</td><td>邮箱发放</td><td>低成本批量触达</td></tr>'
            + '<tr><td>节日/活动营销</td><td>九宫格抽奖</td><td>互动性强，传播性好</td></tr>'
            + '<tr><td>高端客户运营</td><td>开盲盒抽奖</td><td>神秘感强，复购率高</td></tr>'
            + '<tr><td>大促活动</td><td>大转盘抽奖</td><td>经典玩法，接受度高</td></tr>'
            + '<tr><td>多权益组合</td><td>权益包</td><td>灵活组合，客单价高</td></tr>'
            + '</tbody></table>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>7种发放工具</strong></div>'
            + '<table class="ann-table"><thead><tr><th>工具</th><th>跳转页面</th><th>使用统计(参考)</th></tr></thead><tbody>'
            + '<tr><td><strong>余额赠礼</strong></td><td>balance-gift.html</td><td>累计3,256人 / 成功率98.5%</td></tr>'
            + '<tr><td><strong>邮箱发放</strong></td><td>email-distribution.html</td><td>累计5,120人 / 成功率96.2%</td></tr>'
            + '<tr><td><strong>权益包</strong></td><td>benefit-pack.html</td><td>累计892人 / 成功率99.1%</td></tr>'
            + '<tr><td><strong>九宫格抽奖</strong></td><td>lottery-grid.html</td><td>累计6,430人 / 成功率97.3%</td></tr>'
            + '<tr><td><strong>开盲盒抽奖</strong></td><td>lottery-blindbox.html</td><td>累计3,780人 / 成功率98.1%</td></tr>'
            + '<tr><td><strong>大转盘抽奖</strong></td><td>lottery-wheel.html</td><td>累计8,920人 / 成功率96.8%</td></tr>'
            + '<tr><td><strong>砸金蛋抽奖</strong></td><td>lottery-egg.html</td><td>累计2,150人 / 成功率94.5%</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'dist-benefit-management': {
      id: 47,
      title: 'M1 权益管理',
      moduleName: '权益管理',
      pages: 1,
      jLoop: 'J3',
      summary: '发放任务的跟踪与权益生命周期管理中心，含发放记录与权益跟踪两个Tab',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">发放任务的<strong>跟踪与权益生命周期管理中心</strong>。两个Tab：发放记录（追踪发放任务状态与效果）+ 权益跟踪（管理已发放权益的生命周期——使用状态查看/延期/回收）。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属模块</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">M1 商品资源库</span></span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>发放任务状态流转</strong></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">状态机</span><span class="ann-kv-value">[创建] → <span class="ann-dot ann-dot-blue"></span>发放中 → <span class="ann-dot ann-dot-orange"></span>部分领取 → <span class="ann-dot ann-dot-green"></span>全部领取 / <span class="ann-dot ann-dot-red"></span>已过期 → <span class="ann-dot" style="background:#6B7280"></span>已回收</span></div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>权益延期规则</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li>延期入口：权益跟踪Tab → 选中权益 → [延期]</li>'
            + '<li>延期参数：新到期日（≤原到期日+90天）+ 延期原因</li>'
            + '<li>限制：单次延期≤90天，每权益最多延期2次</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>概览卡片</strong></div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>todayCount</strong></td><td>今日发放次数</td></tr>'
            + '<tr><td><strong>weekCount</strong></td><td>本周发放人数</td></tr>'
            + '<tr><td><strong>monthAmount</strong></td><td>本月发放总额(¥)</td></tr>'
            + '<tr><td><strong>activeTasks</strong></td><td>进行中任务数</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>发放记录表格</strong></div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>taskNo</strong></td><td>任务编号</td></tr>'
            + '<tr><td><strong>taskType</strong></td><td>余额赠礼/邮箱发放/权益包/九宫格/盲盒/转盘/砸金蛋</td></tr>'
            + '<tr><td><strong>totalRecipients</strong></td><td>发放人数</td></tr>'
            + '<tr><td><strong>totalAmount</strong></td><td>发放金额(¥)</td></tr>'
            + '<tr><td><strong>status</strong></td><td>distributing / partial / completed / expired / recycled</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'dist-customers': {
      id: 48,
      title: 'M1 客户管理',
      moduleName: '客户管理',
      pages: 1,
      jLoop: 'J3',
      summary: '分销商的客户关系管理中枢，支持客户全生命周期管理与精细化运营',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">分销商的<strong>客户关系管理中枢</strong>，维护客户基本信息档案（姓名/手机号/邮箱），通过标签云实现客户分群（VIP/新客户/活跃/不活跃），手机号掩码保护隐私。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属模块</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">M1 商品资源库</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">关联页面</span><span class="ann-kv-value"><span class="ann-tag ann-tag-module">批量导入客户</span>（customer-import.html）</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>客户标签自动赋值</strong>（每日凌晨定时任务）</div>'
            + '<table class="ann-table"><thead><tr><th>标签</th><th>颜色</th><th>赋值规则</th></tr></thead><tbody>'
            + '<tr><td><strong>VIP</strong></td><td><span class="ann-dot ann-dot-orange"></span>橙色</td><td>累计消费 ≥ ¥5,000</td></tr>'
            + '<tr><td><strong>新客户</strong></td><td><span class="ann-dot ann-dot-green"></span>绿色</td><td>注册时间 ≤ 30天</td></tr>'
            + '<tr><td><strong>活跃</strong></td><td><span class="ann-dot ann-dot-blue"></span>蓝色</td><td>最近消费 ≤ 30天</td></tr>'
            + '<tr><td><strong>不活跃</strong></td><td><span class="ann-dot" style="background:#9CA3AF"></span>灰色</td><td>最近消费 &gt; 90天</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>隐私保护</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li>默认掩码：138****1234 → 点击眼睛图标 → 调用getFullPhone(id) → 完整显示</li>'
            + '<li>完整显示仅持续当前会话，刷新后恢复掩码</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>统计卡片</strong></div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>totalCustomers</strong></td><td>总客户数</td></tr>'
            + '<tr><td><strong>newThisMonth</strong></td><td>本月新增</td></tr>'
            + '<tr><td><strong>activeCustomers</strong></td><td>活跃客户（近30天有消费）</td></tr>'
            + '<tr><td><strong>vipCustomers</strong></td><td>VIP客户数</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>表格列</strong></div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>customerName</strong></td><td>客户姓名（带头像）</td></tr>'
            + '<tr><td><strong>phone</strong></td><td>手机号（掩码，可切换显隐）</td></tr>'
            + '<tr><td><strong>email</strong></td><td>邮箱</td></tr>'
            + '<tr><td><strong>level</strong></td><td>normal / vip</td></tr>'
            + '<tr><td><strong>tags</strong></td><td>标签数组（可叠加如VIP+活跃）</td></tr>'
            + '<tr><td><strong>totalSpent</strong></td><td>累计消费(¥)</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'dist-customer-import': {
      id: 49,
      title: 'M1 批量导入客户',
      moduleName: '批量导入客户',
      pages: 1,
      jLoop: 'J3',
      summary: '批量导入客户数据的三步式向导工具：上传→校验→完成',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">批量导入客户数据的<strong>三步式向导工具</strong>：上传文件 → 校验预览 → 导入完成。支持 .xlsx/.csv 格式，文件大小≤10MB，提供模板下载兜底。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属模块</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">M1 商品资源库</span></span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>三步流程</strong></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">Step 1</span><span class="ann-kv-value">拖拽或选择文件 → 校验格式与大小（≤10MB）→ 下载模板兜底</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">Step 2</span><span class="ann-kv-value">逐行校验：手机号/邮箱格式/必填字段 → 四类：总行数 / 成功(绿) / 错误(红+原因) / 跳过(黄)</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">Step 3</span><span class="ann-kv-value">进度条+实时计数 → 完成显示：成功X条/失败Y条 → [返回客户列表]</span></div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>重复策略</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>跳过重复</strong>：保留旧数据，新数据不导入</li>'
            + '<li><strong>覆盖更新</strong>：用新数据替换旧数据</li>'
            + '<li>支持内联编辑修正错误行</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>fileName</strong></td><td>String</td><td>上传文件名</td></tr>'
            + '<tr><td><strong>totalRows</strong></td><td>Number</td><td>总行数</td></tr>'
            + '<tr><td><strong>successRows</strong></td><td>Number</td><td>校验通过</td></tr>'
            + '<tr><td><strong>errorRows</strong></td><td>Number</td><td>校验失败（含错误原因）</td></tr>'
            + '<tr><td><strong>duplicateStrategy</strong></td><td>Enum</td><td>skip / overwrite</td></tr>'
            + '<tr><td><strong>progress</strong></td><td>Number</td><td>导入进度 0-100%</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'dist-email-distribution': {
      id: 50,
      title: 'M1 邮箱发放',
      moduleName: '邮箱发放',
      pages: 1,
      jLoop: 'J3',
      summary: '通过邮件渠道批量发送权益兑换码的专用工具',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">通过<strong>邮件渠道批量发送权益兑换码</strong>的专用工具。选择收件人（客户列表多选 / 手动输入邮箱）→ 编辑邮件模板（主题+富文本+兑换码变量{{code}}）→ 立即发送或定时发送。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属模块</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">M1 商品资源库</span></span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>发送状态流转</strong></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">状态机</span><span class="ann-kv-value">[创建任务] → <span class="ann-dot ann-dot-orange"></span>待发送 → <span class="ann-dot ann-dot-blue"></span>发送中 → <span class="ann-dot ann-dot-green"></span>已送达 / <span class="ann-dot ann-dot-red"></span>发送失败</span></div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>定时发送规则</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li>最小可选时间为当前时间+30分钟</li>'
            + '<li>到达预定时间 → 自动发送 → 状态更新为sending</li>'
            + '<li>可提前取消定时任务</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<table class="ann-table"><thead><tr><th>字段</th><th>约束</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>subject</strong></td><td>≤100字</td><td>邮件主题</td></tr>'
            + '<tr><td><strong>body</strong></td><td>RichText</td><td>正文（支持富文本，含{{code}}变量）</td></tr>'
            + '<tr><td><strong>pendingCount</strong></td><td>-</td><td>待发送数量</td></tr>'
            + '<tr><td><strong>deliveredCount</strong></td><td>-</td><td>已送达数量</td></tr>'
            + '<tr><td><strong>failedCount</strong></td><td>-</td><td>发送失败数量</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'dist-distribution-platform': {
      id: 51,
      title: 'M2 分销平台',
      moduleName: '分销平台',
      pages: 1,
      jLoop: 'J3',
      summary: '营销工具入口中心，提供优惠券礼包、优惠券、限时抢购三大营销工具的选择与引导',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc"><strong>营销工具入口中心</strong>，提供三大营销工具的选择与引导：优惠券礼包（多商品组合促销）、优惠券（满减/折扣/直减）、限时抢购（时间窗口特价）。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属模块</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">M2 分销资源库</span></span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>工具选择策略</strong></div>'
            + '<table class="ann-table"><thead><tr><th>工具</th><th>适用场景</th><th>核心价值</th></tr></thead><tbody>'
            + '<tr><td><strong>优惠券礼包</strong></td><td>多商品打包促销</td><td>提高客单价</td></tr>'
            + '<tr><td><strong>优惠券</strong></td><td>单品推广</td><td>降低决策门槛</td></tr>'
            + '<tr><td><strong>限时抢购</strong></td><td>节日大促</td><td>时间压力促进转化</td></tr>'
            + '</tbody></table>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<table class="ann-table"><thead><tr><th>工具</th><th>跳转</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>优惠券礼包</strong></td><td>coupon-pack.html</td><td>多商品组合批量发放优惠券</td></tr>'
            + '<tr><td><strong>优惠券</strong></td><td>coupon-single.html</td><td>单品满减/折扣/直减</td></tr>'
            + '<tr><td><strong>限时抢购</strong></td><td>flash-sale.html</td><td>限时特价活动配置</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'dist-distribution-users': {
      id: 52,
      title: 'M2 用户列表',
      moduleName: '用户列表',
      pages: 1,
      jLoop: 'J3',
      summary: '管理营销活动产生的分销消费者，按来源渠道与活跃度分群查看',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">管理<strong>营销活动产生的分销消费者</strong>，按来源渠道与活跃度分群查看。用户来源：优惠券礼包(35%) / 优惠券(28%) / 限时抢购(22%) / 直接购买(15%)。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属模块</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">M2 分销资源库</span></span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>用户活跃度判定</strong></div>'
            + '<table class="ann-table"><thead><tr><th>状态</th><th>判定条件</th></tr></thead><tbody>'
            + '<tr><td><span class="ann-dot ann-dot-green"></span> 活跃</td><td>最近活跃 ≤ 30天</td></tr>'
            + '<tr><td><span class="ann-dot ann-dot-orange"></span> 沉默</td><td>30天 &lt; 最近活跃 ≤ 90天</td></tr>'
            + '<tr><td><span class="ann-dot ann-dot-red"></span> 流失</td><td>最近活跃 &gt; 90天</td></tr>'
            + '</tbody></table>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>userId</strong></td><td>String</td><td>用户ID</td></tr>'
            + '<tr><td><strong>nickname</strong></td><td>String</td><td>昵称</td></tr>'
            + '<tr><td><strong>sourceType</strong></td><td>Enum</td><td>coupon-pack / coupon / flash-sale / direct</td></tr>'
            + '<tr><td><strong>firstJoin</strong></td><td>Date</td><td>首次参与时间</td></tr>'
            + '<tr><td><strong>lastActive</strong></td><td>Date</td><td>最近活跃时间</td></tr>'
            + '<tr><td><strong>status</strong></td><td>Enum</td><td>active / silent / churned</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'dist-activity-management': {
      id: 53,
      title: 'M2 活动管理',
      moduleName: '活动管理',
      pages: 1,
      jLoop: 'J3',
      summary: '统一管理所有营销活动的生命周期，提供创建、监控、结束、复制全生命周期操作',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">统一管理<strong>所有营销活动的生命周期</strong>，覆盖活动列表（含参与人数/转化率）、状态筛选、新建活动、结束活动、复制活动四大核心操作。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属模块</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">M2 分销资源库</span></span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>活动状态机</strong></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">状态流转</span><span class="ann-kv-value"><span class="ann-dot" style="background:#9CA3AF"></span>草稿(draft) → <span class="ann-dot ann-dot-orange"></span>待开始(scheduled) → <span class="ann-dot ann-dot-green"></span>进行中(running) → <span class="ann-dot" style="background:#6B7280"></span>已结束(ended)</span></div>'
            + '<table class="ann-table" style="margin-top:8px;"><thead><tr><th>状态</th><th>允许操作</th></tr></thead><tbody>'
            + '<tr><td><strong>draft</strong></td><td>编辑 / 删除 / 发布 → scheduled</td></tr>'
            + '<tr><td><strong>scheduled</strong></td><td>编辑 / 立即开始 / 删除</td></tr>'
            + '<tr><td><strong>running</strong></td><td>查看 / 结束 → ended</td></tr>'
            + '<tr><td><strong>ended</strong></td><td>查看 / 复制 → draft(新)</td></tr>'
            + '</tbody></table>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>activityName</strong></td><td>String</td><td>活动名称</td></tr>'
            + '<tr><td><strong>activityType</strong></td><td>Enum</td><td>pack(黄) / coupon(蓝) / flash(红) / lottery(紫)</td></tr>'
            + '<tr><td><strong>status</strong></td><td>Enum</td><td>running(绿) / scheduled(黄) / ended(灰)</td></tr>'
            + '<tr><td><strong>participants</strong></td><td>Number</td><td>参与人数</td></tr>'
            + '<tr><td><strong>conversionRate</strong></td><td>Number(%)</td><td>转化率</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'dist-flash-sale': {
      id: 54,
      title: 'M2 限时抢购',
      moduleName: '限时抢购',
      pages: 1,
      jLoop: 'J3',
      summary: '指定商品限时折扣配置，含时间设置、商品选择、价格设定、库存限制',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc"><strong>限时秒杀活动配置页</strong>，设置活动时间窗口、选择参与商品、设定秒杀价格与库存限制，利用时间紧迫感促进转化。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属模块</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">M2 分销资源库</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">区别</span><span class="ann-kv-value">M2营销活动是<strong>配置端</strong>（活动参数设置），M1发放端是<strong>发放端</strong>（面向客户执行）</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>配置流程</strong></div>'
            + '<ol class="ann-md-ol">'
            + '<li>设置活动名称与时间窗口（开始→结束）</li>'
            + '<li>选择参与商品（从授权商品中挑选）</li>'
            + '<li>设定秒杀价格（低于市场价，价差由分销商承担）</li>'
            + '<li>设置库存上限（每商品限售数量）</li>'
            + '<li>发布活动 → 状态变为 scheduled → 到时间自动变为 running</li>'
            + '</ol>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<table class="ann-table"><thead><tr><th>字段</th><th>约束</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>activityName</strong></td><td>必填</td><td>活动名称</td></tr>'
            + '<tr><td><strong>startTime/endTime</strong></td><td>必填，start &lt; end</td><td>活动时间窗口</td></tr>'
            + '<tr><td><strong>products[]</strong></td><td>必填≥1</td><td>参与商品（含秒杀价+限购量）</td></tr>'
            + '<tr><td><strong>flashPrice</strong></td><td>≤市场价</td><td>秒杀优惠价格</td></tr>'
            + '<tr><td><strong>stockLimit</strong></td><td>≥1</td><td>每商品限售数量</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'dist-coupon-single': {
      id: 55,
      title: 'M2 优惠券',
      moduleName: '优惠券',
      pages: 1,
      jLoop: 'J3',
      summary: '单次优惠券创建，配置满减/折扣/直减规则',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc"><strong>单次优惠券配置页</strong>，创建单品优惠券，支持三种优惠类型：满减（满X减Y）、折扣（X%折扣）、直减（直接减Y元）。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属模块</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">M2 分销资源库</span></span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>优惠券规则类型</strong></div>'
            + '<table class="ann-table"><thead><tr><th>类型</th><th>规则</th><th>示例</th></tr></thead><tbody>'
            + '<tr><td><strong>满减</strong></td><td>满X减Y</td><td>满200减50</td></tr>'
            + '<tr><td><strong>折扣</strong></td><td>X%折扣</td><td>8折（即减20%）</td></tr>'
            + '<tr><td><strong>直减</strong></td><td>直接减Y元</td><td>减30元</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>使用限制</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li>可设领取上限（总数量）</li>'
            + '<li>可设每人限领次数</li>'
            + '<li>可设有效期（绝对日期 / 相对天数）</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<table class="ann-table"><thead><tr><th>字段</th><th>约束</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>couponType</strong></td><td>必填</td><td>满减(discount) / 折扣(percent) / 直减(direct)</td></tr>'
            + '<tr><td><strong>threshold</strong></td><td>满减必填</td><td>满额门槛（¥）</td></tr>'
            + '<tr><td><strong>discountValue</strong></td><td>必填</td><td>优惠金额 / 折扣百分比</td></tr>'
            + '<tr><td><strong>totalLimit</strong></td><td>必填</td><td>发放总数量</td></tr>'
            + '<tr><td><strong>perUserLimit</strong></td><td>选填</td><td>每人限领数（默认1）</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'dist-coupon-pack': {
      id: 56,
      title: 'M2 优惠券礼包',
      moduleName: '优惠券礼包',
      pages: 1,
      jLoop: 'J3',
      summary: '优惠券包组合配置，多商品组合批量发放优惠券',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc"><strong>优惠券礼包配置页</strong>，将多个商品组合为一个礼包套餐，客户购买礼包后获得套餐内全部商品的优惠券。适合多商品打包促销，提高客单价。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属模块</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">M2 分销资源库</span></span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>礼包组成规则</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li>礼包内商品 ≥ 2个（≤ 10个）</li>'
            + '<li>每个商品可独立设置优惠力度</li>'
            + '<li>礼包总价 ≤ 各商品原价之和（优惠叠加）</li>'
            + '<li>礼包有效期独立于单品优惠券</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<table class="ann-table"><thead><tr><th>字段</th><th>约束</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>packName</strong></td><td>必填</td><td>礼包名称</td></tr>'
            + '<tr><td><strong>products[]</strong></td><td>2-10个</td><td>组合商品（含各自优惠）</td></tr>'
            + '<tr><td><strong>packPrice</strong></td><td>≥0，≤原价和</td><td>礼包售价</td></tr>'
            + '<tr><td><strong>totalLimit</strong></td><td>必填</td><td>礼包发放总量</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'dist-lottery-wheel': {
      id: 57,
      title: 'M2 大转盘抽奖',
      moduleName: '大转盘抽奖',
      pages: 1,
      jLoop: 'J3',
      summary: '6-8扇区转盘抽奖配置，可视化角度调整与旋转动画预览',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc"><strong>大转盘抽奖活动配置页</strong>，支持6-8个扇区，可视化调整各奖品角度与权重，实时预览旋转动画效果。经典玩法，用户接受度高，适合大促活动。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属模块</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">M2 分销资源库</span></span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>抽奖概率规则</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li>各扇区权重可独立设置（1-100），概率 = 该扇区权重 ÷ 总权重 × 100%</li>'
            + '<li>保证至少1个"谢谢参与"扇区</li>'
            + '<li>支持奖品库存限制（库存耗尽 → 权重归零 → 重新分配到其他奖品）</li>'
            + '<li>支持旋转时长与减速动画自定义</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<table class="ann-table"><thead><tr><th>字段</th><th>约束</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>sectors[]</strong></td><td>6-8个</td><td>扇区配置（奖品+权重+颜色）</td></tr>'
            + '<tr><td><strong>sectorWeight</strong></td><td>1-100</td><td>各扇区中奖权重</td></tr>'
            + '<tr><td><strong>prizeStock</strong></td><td>≥0</td><td>各奖品库存（0=无限）</td></tr>'
            + '<tr><td><strong>spinDuration</strong></td><td>3-10秒</td><td>旋转总时长</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'dist-lottery-grid': {
      id: 58,
      title: 'M2 九宫格抽奖',
      moduleName: '九宫格抽奖',
      pages: 1,
      jLoop: 'J3',
      summary: '3×3 九宫格抽奖配置，支持拖拽调整奖品位置',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc"><strong>3×3九宫格抽奖活动配置</strong>，支持拖拽调整奖品在九宫格中的位置，设置中奖概率与库存限制。互动性强，传播性好，适合节日/活动营销。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属模块</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">M2 分销资源库</span></span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>九宫格特殊性</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li>固定9个格子，每格奖品独立配置</li>'
            + '<li>位置拖拽：鼠标拖动奖品卡片到目标格子 → 实时交换位置</li>'
            + '<li>中心格通常是最大奖或"谢谢参与"</li>'
            + '<li>跑马灯高亮动画确定中奖格子</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<table class="ann-table"><thead><tr><th>字段</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>cells[9]</strong></td><td>9个格子配置（位置+奖品+权重+图标）</td></tr>'
            + '<tr><td><strong>cellWeight</strong></td><td>各格中奖权重（1-100）</td></tr>'
            + '<tr><td><strong>highlightDuration</strong></td><td>跑马灯总时长（默认5秒）</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'dist-lottery-egg': {
      id: 59,
      title: 'M2 砸金蛋抽奖',
      moduleName: '砸金蛋抽奖',
      pages: 1,
      jLoop: 'J3',
      summary: '6-12个金蛋配置，选择敲击特效与碎裂粒子效果',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc"><strong>砸金蛋抽奖活动配置</strong>，配置6-12个金蛋，选择敲击特效与碎裂粒子效果。视觉冲击强，适合线下活动配合场景。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属模块</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">M2 分销资源库</span></span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>砸金蛋规则</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li>金蛋数量：6-12个可选</li>'
            + '<li>敲击特效：多种可选（分裂/散落/星花等）</li>'
            + '<li>每蛋奖品独立配置，支持中奖/空掉落切换</li>'
            + '<li>保证至少1个"无奖励"金蛋</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<table class="ann-table"><thead><tr><th>字段</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>eggCount</strong></td><td>金蛋数量 6-12</td></tr>'
            + '<tr><td><strong>eggs[]</strong></td><td>每蛋配置（奖品+效果+权重）</td></tr>'
            + '<tr><td><strong>crackEffect</strong></td><td>碎裂特效类型</td></tr>'
            + '<tr><td><strong>particleColor</strong></td><td>粒子颜色主题</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'dist-lottery-blindbox': {
      id: 60,
      title: 'M2 开盲盒抽奖',
      moduleName: '开盲盒抽奖',
      pages: 1,
      jLoop: 'J3',
      summary: '3-6个盲盒，3种外观样式选择，神秘感强适合高端客户运营',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc"><strong>开盲盒抽奖活动配置</strong>，配置3-6个盲盒，提供3种外观样式（神秘黑/奢华金/梦幻紫），神秘感强，复购率高，适合高端客户运营。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属模块</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">M2 分销资源库</span></span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>盲盒规则</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li>盲盒数量：3-6个可选</li>'
            + '<li>外观样式：神秘黑 / 奢华金 / 梦幻紫 三种</li>'
            + '<li>开启动画：翻转+发光效果</li>'
            + '<li>盲盒机制：客户选择后不可更改，一次性开启</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<table class="ann-table"><thead><tr><th>字段</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>boxCount</strong></td><td>盲盒数量 3-6</td></tr>'
            + '<tr><td><strong>boxStyle</strong></td><td>外观样式 black/gold/purple</td></tr>'
            + '<tr><td><strong>boxes[]</strong></td><td>每盒配置（奖品+权重+稀有度）</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'dist-balance-gift': {
      id: 61,
      title: 'M1/M2 余额赠礼',
      moduleName: '余额赠礼',
      pages: 1,
      jLoop: 'J3',
      summary: '向客户赠送账户余额，生成H5领取页面，属M1发放工具/M2卡券创建',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc"><strong>余额礼品卡配置页</strong>（M2侧），向客户赠送账户余额，生成H5领取页面。M1侧作为发放工具执行，M2侧作为卡券创建配置。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">双模块归属</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">M1 发放工具</span> + <span class="ann-tag ann-tag-flow">M2 卡券创建</span></span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>赠礼规则</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li>单次赠礼金额可自定义（≥¥1）</li>'
            + '<li>可设领取有效期（过期自动退回）</li>'
            + '<li>可设领取上限（总份数/每人限领）</li>'
            + '<li>H5领取页自动生成，含分享链接</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<table class="ann-table"><thead><tr><th>字段</th><th>约束</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>giftAmount</strong></td><td>≥¥1</td><td>单份余额金额</td></tr>'
            + '<tr><td><strong>totalCopies</strong></td><td>≥1</td><td>总份数</td></tr>'
            + '<tr><td><strong>perUserLimit</strong></td><td>默认1</td><td>每人限领</td></tr>'
            + '<tr><td><strong>expireDays</strong></td><td>1-365</td><td>领取有效期（天）</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'dist-benefit-pack': {
      id: 62,
      title: 'M1/M2 权益包',
      moduleName: '权益包',
      pages: 1,
      jLoop: 'J3',
      summary: '权益包组合配置，选择多个权益组合为礼包，支持兑换码与赠送两种发放方式',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc"><strong>权益包组合配置页</strong>，选择多个权益（优惠券+余额+礼品卡+抽奖次数等）组合为礼包。M1侧作为发放工具执行，M2侧作为权益包卡券创建配置。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">双模块归属</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">M1 发放工具</span> + <span class="ann-tag ann-tag-flow">M2 卡券创建</span></span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>权益组合规则</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li>权益类型：优惠券 / 余额 / 礼品卡 / 抽奖次数 / 实物兑换</li>'
            + '<li>每种权益可独立设置数量与有效期</li>'
            + '<li>发放方式：兑换码（被动领取）/ 赠送（主动推送）</li>'
            + '<li>权益包领取后各子权益有效期独立计数</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<table class="ann-table"><thead><tr><th>字段</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>packName</strong></td><td>礼包名称</td></tr>'
            + '<tr><td><strong>items[]</strong></td><td>子权益列表（类型+数量+有效期）</td></tr>'
            + '<tr><td><strong>deliveryMode</strong></td><td>redeem_code（兑换码）/ gift（赠送）</td></tr>'
            + '<tr><td><strong>totalCopies</strong></td><td>总发行量</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'dist-settlements': {
      id: 63,
      title: 'M3 我的钱包',
      moduleName: '我的钱包',
      pages: 1,
      jLoop: 'J3',
      summary: '钱包总览页面，展示账户资金状况并提供充值、结算申请入口',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc"><strong>钱包总览页面</strong>，展示账户余额/累计佣金/冻结金额三大资金指标，提供充值入口与结算申请功能，是分销商的资金管理中枢。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属模块</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">M3 财务与结算</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">关联页面</span><span class="ann-kv-value"><span class="ann-tag ann-tag-module">佣金明细</span><span class="ann-tag ann-tag-module">钱包充值</span></span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>结算审核状态机</strong></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">状态流转</span><span class="ann-kv-value">[申请提交] → <span class="ann-dot ann-dot-blue"></span>待审核(pending) → <span class="ann-dot ann-dot-green"></span>已到账(completed) / <span class="ann-dot ann-dot-red"></span>已驳回(rejected) → 重新申请</span></div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>结算申请规则</strong></div>'
            + '<table class="ann-table"><thead><tr><th>规则</th><th>值</th></tr></thead><tbody>'
            + '<tr><td>最低结算额</td><td>¥100起步</td></tr>'
            + '<tr><td>最高限额</td><td>不超过"可结算佣金"余额</td></tr>'
            + '<tr><td>到账周期</td><td>T+7 工作日</td></tr>'
            + '<tr><td>收款账户</td><td>需提前绑定银行卡/微信/支付宝</td></tr>'
            + '</tbody></table>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>钱包概览</strong></div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>balance</strong></td><td>账户余额(¥)（可用于支付）</td></tr>'
            + '<tr><td><strong>totalCommission</strong></td><td>累计佣金(¥)（历史总和）</td></tr>'
            + '<tr><td><strong>frozenAmount</strong></td><td>冻结金额(¥)（T+7期内佣金）</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>结算列表</strong></div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>settleNo</strong></td><td>结算单号</td></tr>'
            + '<tr><td><strong>applyAmount</strong></td><td>申请金额(¥)</td></tr>'
            + '<tr><td><strong>auditStatus</strong></td><td>pending/completed/rejected</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'dist-commission-details': {
      id: 64,
      title: 'M3 佣金明细',
      moduleName: '佣金明细',
      pages: 1,
      jLoop: 'J3',
      summary: '按订单维度追踪每笔佣金的完整生命周期：冻结→待发→结算→退款',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">按<strong>订单维度追踪每笔佣金的完整生命周期</strong>，支持按结算状态筛选与导出。佣金状态含冻结中/待发放/已结算/已退款。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属模块</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">M3 财务与结算</span></span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>佣金生命周期</strong></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">状态机</span><span class="ann-kv-value">分销订单完成 → <span class="ann-dot ann-dot-blue"></span>冻结中(frozen) T+7→ <span class="ann-dot ann-dot-orange"></span>待发放(pending) → 申请结算 → <span class="ann-dot ann-dot-green"></span>已结算(settled) / 订单退款 → <span class="ann-dot ann-dot-red"></span>已退款(refunded)</span></div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>T+7冻结规则</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li>订单完成后佣金冻结7个自然日，计入"冻结金额"</li>'
            + '<li>7天内若订单退款 → 佣金自动扣回 → 状态变为"已退款"</li>'
            + '<li>7天后佣金转为"待发放"，计入"可结算佣金"</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<table class="ann-table"><thead><tr><th>字段</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>orderNo</strong></td><td>关联订单号</td></tr>'
            + '<tr><td><strong>productName</strong></td><td>商品名称</td></tr>'
            + '<tr><td><strong>commissionRate</strong></td><td>佣金比例(%)</td></tr>'
            + '<tr><td><strong>commissionAmount</strong></td><td>佣金金额(¥)（可排序）</td></tr>'
            + '<tr><td><strong>settleStatus</strong></td><td>frozen / pending / settled / refunded</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'dist-wallet-recharge': {
      id: 65,
      title: 'M3 钱包充值',
      moduleName: '钱包充值',
      pages: 1,
      jLoop: 'J3',
      summary: '账户余额充值专用页面，提供多种金额选择与支付方式',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc"><strong>账户余额充值专用页面</strong>，提供预设金额按钮(¥100/500/1000/5000) + 自定义金额输入，支持支付宝/微信/银行卡三种支付方式，充值即时到账。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属模块</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">M3 财务与结算</span></span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>充值规则</strong></div>'
            + '<table class="ann-table"><thead><tr><th>规则</th><th>值</th></tr></thead><tbody>'
            + '<tr><td>最低充值额</td><td>¥100</td></tr>'
            + '<tr><td>步长</td><td>¥100（自定义输入必须为100倍数）</td></tr>'
            + '<tr><td>到账时间</td><td>即时到账</td></tr>'
            + '<tr><td>单笔上限</td><td>≤ ¥50,000</td></tr>'
            + '</tbody></table>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<table class="ann-table"><thead><tr><th>字段</th><th>约束</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>currentBalance</strong></td><td>-</td><td>当前余额展示</td></tr>'
            + '<tr><td><strong>presetAmounts</strong></td><td>[100,500,1000,5000]</td><td>预设金额按钮组</td></tr>'
            + '<tr><td><strong>customAmount</strong></td><td>≥100,步长100</td><td>自定义金额</td></tr>'
            + '<tr><td><strong>payMethod</strong></td><td>-</td><td>wechat / alipay / bankcard</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'dist-notification': {
      id: 66,
      title: 'M4 通知管理',
      moduleName: '通知管理',
      pages: 1,
      jLoop: 'J3',
      summary: '分销商的消息中心，聚合系统通知、业务通知与资金通知',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">分销商的<strong>消息中心</strong>，聚合三种通知类型：系统通知（平台变更公告）、业务通知（订单/结算/授权状态）、资金通知（充值/结算/退款）。支持已读未读状态管理与单条/批量删除。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属模块</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">M4 通知管理</span></span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>通知类型</strong></div>'
            + '<table class="ann-table"><thead><tr><th>类型</th><th>触发场景</th><th>示例</th></tr></thead><tbody>'
            + '<tr><td><span class="ann-dot ann-dot-blue"></span> 系统通知</td><td>平台规则变更、维护公告</td><td>"平台将于5月30日系统升级"</td></tr>'
            + '<tr><td><span class="ann-dot ann-dot-orange"></span> 业务通知</td><td>订单状态变更、结算审核、授权到期</td><td>"订单ORD001已完成，佣金¥14.95已冻结"</td></tr>'
            + '<tr><td><span class="ann-dot ann-dot-green"></span> 资金通知</td><td>充值到账、结算到账、退款</td><td>"账户充值¥1,000已到账"</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>已读/未读状态</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li>新通知 → 标题加粗 + 未读徽章</li>'
            + '<li>点击 → 展开详情 → 标记已读</li>'
            + '<li>[全部标为已读] → 批量处理</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<table class="ann-table"><thead><tr><th>字段</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>title</strong></td><td>标题（粗体=未读）</td></tr>'
            + '<tr><td><strong>content</strong></td><td>内容摘要（2行截断）</td></tr>'
            + '<tr><td><strong>type</strong></td><td>system / business / finance</td></tr>'
            + '<tr><td><strong>isRead</strong></td><td>是否已读</td></tr>'
            + '<tr><td><strong>createdAt</strong></td><td>通知时间（相对时间）</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'dist-profile': {
      id: 67,
      title: 'M5 企业信息',
      moduleName: '企业信息',
      pages: 1,
      jLoop: 'J3',
      summary: '分销商企业资质与联系信息的管理维护页面，含资质认证状态管理',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">分销商<strong>企业资质与联系信息的管理维护页面</strong>，维护企业基本信息（名称/信用代码/营业执照等）、联系信息、分销资质认证。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属模块</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">M5 账户管理</span></span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>资质认证状态流转</strong></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">状态机</span><span class="ann-kv-value"><span class="ann-dot" style="background:#9CA3AF"></span>未认证 → [提交审核] → <span class="ann-dot ann-dot-blue"></span>审核中 → <span class="ann-dot ann-dot-green"></span>已认证 / <span class="ann-dot ann-dot-red"></span>审核驳回 → 重新提交</span></div>'
            + '<table class="ann-table" style="margin-top:8px;"><thead><tr><th>状态</th><th>分销功能影响</th></tr></thead><tbody>'
            + '<tr><td><strong>未认证</strong></td><td>部分功能受限（不可结算）</td></tr>'
            + '<tr><td><strong>审核中</strong></td><td>正常使用，结算待审核通过</td></tr>'
            + '<tr><td><strong>已认证</strong></td><td>全部功能正常</td></tr>'
            + '<tr><td><strong>已驳回</strong></td><td>需重新提交，原功能限制</td></tr>'
            + '</tbody></table>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<table class="ann-table"><thead><tr><th>字段</th><th>约束</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>companyName</strong></td><td>必填</td><td>企业名称</td></tr>'
            + '<tr><td><strong>creditCode</strong></td><td>18位</td><td>统一社会信用代码</td></tr>'
            + '<tr><td><strong>companyType</strong></td><td>-</td><td>企业类型</td></tr>'
            + '<tr><td><strong>businessLicense</strong></td><td>File(URL)</td><td>营业执照（缩略图+可放大）</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'dist-orders': {
      id: 68,
      title: '分销订单管理',
      moduleName: '分销订单管理',
      pages: 1,
      jLoop: 'J3',
      summary: '分销端核心订单管理中心，展示分销工具产生的全部客户订单及佣金状态',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">分销端<strong>核心订单管理中心</strong>，展示分销工具产生的全部客户订单及其履约、佣金状态。注意：这是客户通过分销商工具产生的订单，非采购订单。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属模块</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">订单管理</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">关联页面</span><span class="ann-kv-value"><span class="ann-tag ann-tag-module">订单详情</span>（order-detail.html）</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">区别</span><span class="ann-kv-value">采购订单（purchase-order.html）= 分销商→平台采购 / 分销订单（orders.html）= 客户→分销工具→平台履约</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>分销订单状态机</strong></div>'
            + '<table class="ann-table"><thead><tr><th>状态</th><th>颜色</th><th>底层逻辑</th><th>佣金</th></tr></thead><tbody>'
            + '<tr><td><span class="ann-dot ann-dot-blue"></span> 处理中</td><td>蓝色</td><td>平台匹配供应商，库存校验，锁定订单归属</td><td>待冻结</td></tr>'
            + '<tr><td><span class="ann-dot ann-dot-orange"></span> 发货中</td><td>橙色</td><td>供应商执行履约，平台监控进度与超时</td><td>冻结中</td></tr>'
            + '<tr><td><span class="ann-dot ann-dot-green"></span> 已完成</td><td>绿色</td><td>履约交付完成 → 触发佣金结算</td><td>可提现</td></tr>'
            + '<tr><td><span class="ann-dot" style="background:#9CA3AF"></span> 已取消</td><td>灰色</td><td>客户取消/异常取消 → 资金退回 → 佣金扣回</td><td>已扣回</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>订单来源</strong></div>'
            + '<table class="ann-table"><thead><tr><th>来源</th><th>CSS类</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><span class="ann-dot ann-dot-blue"></span> 直接购买</td><td>source-direct(蓝)</td><td>客户通过分销商链接直接购买</td></tr>'
            + '<tr><td><span class="ann-dot" style="background:#A855F7"></span> 优惠券礼包</td><td>source-coupon-pack(紫)</td><td>通过优惠券礼包活动产生</td></tr>'
            + '<tr><td><span class="ann-dot ann-dot-orange"></span> 优惠券</td><td>source-coupon(橙)</td><td>通过单品优惠券产生</td></tr>'
            + '<tr><td><span class="ann-dot ann-dot-red"></span> 限时抢购</td><td>source-flash(红)</td><td>通过限时秒杀活动产生</td></tr>'
            + '</tbody></table>'
            + '<blockquote class="ann-blockquote">区域代理没有给下游代下单的功能，因此订单来源不包含"区域代理"。</blockquote>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>筛选栏</strong></div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>orderNo</strong></td><td>订单号搜索</td></tr>'
            + '<tr><td><strong>status</strong></td><td>processing/shipping/completed/cancelled</td></tr>'
            + '<tr><td><strong>source</strong></td><td>all/direct/coupon-pack/coupon/flash</td></tr>'
            + '<tr><td><strong>dateStart/dateEnd</strong></td><td>下单时间范围</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>状态Tab</strong></div>'
            + '<table class="ann-table"><thead><tr><th>Tab</th><th>标签</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td>all</td><td>全部</td><td>默认展示</td></tr>'
            + '<tr><td>processing</td><td>处理中</td><td>分配订单-匹配供应商</td></tr>'
            + '<tr><td>shipping</td><td>发货中</td><td>供应商履约中</td></tr>'
            + '<tr><td>completed</td><td>已完成</td><td>已发货-订单完成</td></tr>'
            + '<tr><td>cancelled</td><td>已取消</td><td>订单已取消-已回退</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>表格列</strong></div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>orderNo</strong></td><td>订单号（ORD开头）</td></tr>'
            + '<tr><td><strong>source</strong></td><td>direct/coupon-pack/coupon/flash 含彩色标签</td></tr>'
            + '<tr><td><strong>status</strong></td><td>processing/shipping/completed/cancelled 含副标题</td></tr>'
            + '<tr><td><strong>commission</strong></td><td>佣金金额(¥) + 佣金状态(待冻结/冻结中/可提现/已扣回)</td></tr>'
            + '<tr><td><strong>campaign</strong></td><td>关联活动名称</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'dist-order-detail': {
      id: 69,
      title: '订单详情',
      moduleName: '订单详情',
      pages: 1,
      jLoop: 'J3',
      summary: '分销订单详情页，展示订单完整信息、履约进度时间线与佣金明细',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc"><strong>分销订单详情页</strong>，展示订单完整信息（买家/商品/金额/来源）、履约进度时间线（Step-by-Step）、佣金明细（比例+金额+状态）。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属模块</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">订单管理</span></span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>履约进度时间线</strong></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">Step 1</span><span class="ann-kv-value">客户下单 → 平台接收到订单</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">Step 2</span><span class="ann-kv-value">平台匹配供应商 → 库存校验 → 订单状态→processing</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">Step 3</span><span class="ann-kv-value">供应商接单 → 发货 → 订单状态→shipping</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">Step 4</span><span class="ann-kv-value">客户签收 → 订单状态→completed → 佣金触发结算</span></div>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>佣金与订单关联规则</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li>订单完成 → 按分销商佣金比例自动计算佣金 → 进入T+7冻结期</li>'
            + '<li>T+7期满 → 佣金从"冻结中"→"待发放"→ 可申请提现</li>'
            + '<li>若订单退款 → 佣金按比例扣回 → 状态标记为"已退款"</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<table class="ann-table"><thead><tr><th>字段</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>订单信息</strong></td><td>订单号/状态/来源/金额/下单时间</td></tr>'
            + '<tr><td><strong>买家信息</strong></td><td>姓名/手机号（掩码）</td></tr>'
            + '<tr><td><strong>商品信息</strong></td><td>商品名称/数量/单价</td></tr>'
            + '<tr><td><strong>佣金模块</strong></td><td>佣金比例/佣金金额/佣金状态</td></tr>'
            + '<tr><td><strong>时间线</strong></td><td>Step-by-Step 履约进度节点</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'dist-card-lifecycle': {
      id: 70,
      title: '卡密生命周期三级托管架构',
      moduleName: '卡密保管方案',
      pages: 1,
      jLoop: 'J3/J5',
      summary: '卡密在 FuloMax 平台中经历三个生命阶段，每个阶段由独立的数据表和管理策略负责',
      content: [
        {
          type: 'section',
          title: '架构总览',
          html: '<div class="ann-section-desc">卡密在 FuloMax 平台中经历<strong>三个生命阶段</strong>，每个阶段由独立的数据表和管理策略负责，形成<strong>三级库存池托管架构</strong>。</div>'
            + '<div class="ann-flow-diagram" style="font-family:monospace;font-size:11px;line-height:1.4;background:#f9fafb;padding:12px;border-radius:4px;margin:8px 0;">'
            + '┌─────────────────────────────────────────────┐\n'
            + '│        卡密生命周期三级托管架构              │\n'
            + '│                                             │\n'
            + '│  Level 1: 供应商原始卡密库                   │\n'
            + '│  ┌───────────────────────────┐             │\n'
            + '│  │ 表: card_keys            │             │\n'
            + '│  │ 所有者: 供应商            │             │\n'
            + '│  │ 状态: stored/assigned/used│             │\n'
            + '│  └────────────┬──────────────┘             │\n'
            + '│               │ 采购完成时触发               │\n'
            + '│               │ "库存转移"                   │\n'
            + '│               ▼                             │\n'
            + '│  Level 2: 分销商已采购库存池 ★核心           │\n'
            + '│  ┌───────────────────────────┐             │\n'
            + '│  │ 表: distributor_stock    │             │\n'
            + '│  │ 所有者: 分销商            │             │\n'
            + '│  │ 状态: available/locked/   │             │\n'
            + '│  │       consumed/expired    │             │\n'
            + '│  └────────────┬──────────────┘             │\n'
            + '│               │ 发放时触发                  │\n'
            + '│               │ "锁定→消耗"                 │\n'
            + '│               ▼                             │\n'
            + '│  Level 3: 终端客户交付记录                  │\n'
            + '│  ┌───────────────────────────┐             │\n'
            + '│  │ 表: delivery_log         │             │\n'
            + '│  │ 所有者: 平台              │             │\n'
            + '│  │ 状态: delivered/failed/   │             │\n'
            + '│  │       expired             │             │\n'
            + '│  └───────────────────────────┘             │\n'
            + '└─────────────────────────────────────────────┘</div>'
        },
        {
          type: 'section',
          title: 'Level 1：供应商原始卡密库',
          html: '<div class="ann-kv-row"><span class="ann-kv-label">数据表</span><span class="ann-kv-value"><code>card_keys</code></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">所有者</span><span class="ann-kv-value"><span class="ann-tag ann-tag-role">供应商 Supplier</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">写入时机</span><span class="ann-kv-value">供应商导入 / API推送 / 手动录入</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">加密方式</span><span class="ann-kv-value"><span class="ann-highlight">AES-256-GCM</span> (每卡一密)</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">状态流转</span><span class="ann-kv-value"><span class="ann-dot ann-dot-blue"></span>stored(入库) → <span class="ann-dot ann-dot-orange"></span>assigned(已分配) → <span class="ann-dot ann-dot-green"></span>used(已使用)</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">可见范围</span><span class="ann-kv-value">供应商 + 平台管理员</span></div>'
            + '<table class="ann-table" style="margin-top:8px;"><thead><tr><th>字段</th><th>类型</th><th>安全等级</th></tr></thead><tbody>'
            + '<tr><td><code>card_content_encrypted</code></td><td>TEXT</td><td><span style="color:#DC2626">🔴 敏感</span></td></tr>'
            + '<tr><td><code>status</code></td><td>ENUM</td><td>stored / assigned / used</td></tr>'
            + '<tr><td><code>is_viewed</code></td><td>BOOLEAN</td><td>是否已被查看(C端)</td></tr>'
            + '</tbody></table>'
        },
        {
          type: 'section',
          title: 'Level 2：分销商已采购库存池 ★ 核心关注',
          html: '<div class="ann-kv-row"><span class="ann-kv-label">数据表</span><span class="ann-kv-value"><code>distributor_stock</code> <span class="ann-highlight">(新增)</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">所有者</span><span class="ann-kv-value"><span class="ann-tag ann-tag-role">分销商 Distributor</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">写入时机</span><span class="ann-kv-value">采购订单状态变为 <strong>"已完成"</strong> 时自动入库</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">加密方式</span><span class="ann-kv-value">继承 AES-256-GCM</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">可见范围</span><span class="ann-kv-value">分销商见<span class="ann-highlight">数量</span>，不见内容</span></div>'
            + '<div class="ann-section-desc" style="margin-top:10px;"><strong>🔄 状态流转</strong></div>'
            + '<table class="ann-table"><thead><tr><th>状态</th><th>颜色</th><th>说明</th><th>触发条件</th></tr></thead><tbody>'
            + '<tr><td><strong>available</strong></td><td><span class="ann-dot ann-dot-green"></span>绿色</td><td>可用，可被发放工具调用</td><td>采购订单完成时自动入库</td></tr>'
            + '<tr><td><strong>locked</strong></td><td><span class="ann-dot ann-dot-orange"></span>橙色</td><td>已锁定，发放任务执行中</td><td>发放工具调用时触发</td></tr>'
            + '<tr><td><strong>consumed</strong></td><td><span class="ann-dot ann-dot-blue"></span>蓝色</td><td>已消耗，已交付给终端客户</td><td>发放成功后状态变更</td></tr>'
            + '<tr><td><strong>expired</strong></td><td><span class="ann-dot" style="background:#9CA3AF"></span>灰色</td><td>已过期，超过有效期</td><td>valid_until < 当前时间</td></tr>'
            + '</tbody></table>'
        },
        {
          type: 'section',
          title: 'Level 3：终端客户交付记录',
          html: '<div class="ann-kv-row"><span class="ann-kv-label">数据表</span><span class="ann-kv-value"><code>delivery_log</code> <span class="ann-highlight">(新增)</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">所有者</span><span class="ann-kv-value"><span class="ann-tag ann-tag-role">平台 Platform</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">写入时机</span><span class="ann-kv-value">发放任务执行成功时自动记录</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">可见范围</span><span class="ann-kv-value">消费者(<span class="ann-highlight">一次性查看</span>)</span></div>'
            + '<div class="ann-section-desc" style="margin-top:10px;"><strong>📋 记录内容</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>交付时间</strong>：精确到毫秒的时间戳</li>'
            + '<li><strong>接收方式</strong>：短信 / 邮件 / API回调 / H5页面展示</li>'
            + '<li><strong>卡密内容</strong>：交付后保持加密存储，消费者仅可查看一次</li>'
            + '<li><strong>状态追踪</strong>：delivered(已交付) / failed(失败) / expired(过期)</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '关键业务规则',
          html: '<div class="ann-section-desc"><strong>🔐 安全机制</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>非物理移动</strong>：Level 1→Level 2 的转移是<strong>加密复制 + 状态变更</strong>，非物理移动数据</li>'
            + '<li><strong>每卡一密</strong>：AES-256-GCM 加密，每张卡密使用独立密钥</li>'
            + '<li><strong>一次性查看</strong>：终端客户仅可查看一次卡密内容，防止转发滥用</li>'
            + '<li><strong>争议回退</strong>：争议时可从 used 状态回退至 assigned，重新分配</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📊 库存同步机制</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>实时同步</strong>：采购订单完成 → 触发库存转移脚本 → distributor_stock 表新增记录</li>'
            + '<li><strong>数量校验</strong>：分销商看到的库存数量 = SUM(distributor_stock WHERE status=available)</li>'
            + '<li><strong>锁定机制</strong>：发放工具调用时先 locked 再 consumed，防止超发</li>'
            + '<li><strong>过期清理</strong>：定时任务扫描 expired 状态记录，归档至历史表</li>'
            + '</ul>'
        }
      ]
    }
  };

  var PAGE_TO_MODULE = {
    'dashboard.html': 'dist-dashboard',
    'purchase-center.html': 'dist-purchase-center',
    'purchase-order.html': 'dist-purchase-order',
    'authorized-products.html': 'dist-authorized-products',
    'benefit-distribution.html': 'dist-benefit-distribution',
    'benefit-management.html': 'dist-benefit-management',
    'customers.html': 'dist-customers',
    'customer-import.html': 'dist-customer-import',
    'email-distribution.html': 'dist-email-distribution',
    'distribution-platform.html': 'dist-distribution-platform',
    'distribution-users.html': 'dist-distribution-users',
    'activity-management.html': 'dist-activity-management',
    'flash-sale.html': 'dist-flash-sale',
    'coupon-single.html': 'dist-coupon-single',
    'coupon-pack.html': 'dist-coupon-pack',
    'lottery-wheel.html': 'dist-lottery-wheel',
    'lottery-grid.html': 'dist-lottery-grid',
    'lottery-egg.html': 'dist-lottery-egg',
    'lottery-blindbox.html': 'dist-lottery-blindbox',
    'balance-gift.html': 'dist-balance-gift',
    'benefit-pack.html': 'dist-benefit-pack',
    'settlements.html': 'dist-settlements',
    'commission-details.html': 'dist-commission-details',
    'wallet-recharge.html': 'dist-wallet-recharge',
    'notification.html': 'dist-notification',
    'profile.html': 'dist-profile',
    'orders.html': 'dist-orders',
    'order-detail.html': 'dist-order-detail'
  };

  var ELEMENT_ANNOTATIONS = [
    {
      page: 'purchase-order.html',
      selector: '.page-subtitle',
      key: 'dist-card-lifecycle'
    }
  ];

  var Z_INDEX_BADGE = 9998;
  var Z_INDEX_PANEL = 9999;
  var openPanels = {};

  function getCurrentPageName() {
    var path = window.location.pathname;
    var parts = path.split('/');
    for (var i = parts.length - 1; i >= 0; i--) {
      if (parts[i].indexOf('.html') !== -1) return parts[i];
    }
    return '';
  }

  function createBadge(moduleKey, annData) {
    var badge = document.createElement('span');
    badge.className = 'ann-badge';
    badge.setAttribute('data-ann-key', moduleKey);
    badge.textContent = annData.id;
    badge.style.cssText = 'display:inline-block;vertical-align:top;background:rgb(255,173,20);color:#fff;font-size:10px;font-weight:700;line-height:14px;padding:0 4px;border-radius:2px;cursor:pointer;margin-left:6px;position:relative;z-index:' + Z_INDEX_BADGE + ';';

    badge.addEventListener('mouseenter', function (e) {
      openPanel(moduleKey, annData, e.currentTarget);
    });

    badge.addEventListener('click', function (e) {
      e.stopPropagation();
    });

    return badge;
  }

  function createPanel(moduleKey, annData) {
    var existing = document.getElementById('ann-panel-' + moduleKey);
    if (existing) return existing;

    var panel = document.createElement('div');
    panel.id = 'ann-panel-' + moduleKey;
    panel.className = 'ann-panel';
    panel.setAttribute('data-ann-key', moduleKey);
    panel.style.cssText = 'position:fixed;z-index:' + Z_INDEX_PANEL + ';background:#fefefe;border-radius:4px;width:450px;max-height:80vh;overflow-y:auto;box-shadow:0 8px 30px rgba(0,0,0,0.15);display:none;font-size:13px;color:#333;line-height:1.6;';

    var html = '<div class="ann-panel-header" style="padding:12px 16px;border-bottom:1px solid #e5e7eb;display:flex;align-items:center;justify-content:space-between;cursor:move;">';
    html += '<span style="display:inline-block;vertical-align:top;background:rgb(255,173,20);color:#fff;font-size:10px;font-weight:700;line-height:14px;padding:0 4px;border-radius:2px;margin-right:6px;">' + annData.id + '</span>';
    html += '<span style="font-weight:600;font-size:14px;">' + annData.title + '</span>';
    html += '<span style="color:#9CA3AF;font-size:12px;">(' + annData.moduleName + ')</span>';
    html += '<span class="ann-panel-close" style="cursor:pointer;color:#9CA3AF;font-size:16px;line-height:1;padding:0 4px;" data-close="' + moduleKey + '">✕</span>';
    html += '</div>';
    html += '<div class="ann-panel-body" style="padding:12px 16px;">';

    html += '<div style="margin-bottom:10px;padding:6px 10px;background:#f9fafb;border-radius:4px;color:#6B7280;font-size:12px;">' + annData.summary + '</div>';

    for (var i = 0; i < annData.content.length; i++) {
      var section = annData.content[i];
      html += '<div class="ann-section">';
      html += '<div class="ann-section-title" style="font-weight:600;font-size:13px;margin-bottom:6px;color:#1F2937;padding-bottom:4px;border-bottom:1px solid #f3f4f6;">' + section.title + '</div>';
      html += section.html;
      html += '</div>';
      if (i < annData.content.length - 1) {
        html += '<div style="margin:10px 0;"></div>';
      }
    }

    if (annData.jLoop) {
      html += '<div style="margin-top:10px;padding-top:8px;border-top:1px solid #e5e7eb;font-size:11px;color:#9CA3AF;">业务环路: ' + annData.jLoop + ' | 页面数: ' + annData.pages + '</div>';
    }

    html += '</div>';

    panel.innerHTML = html;
    document.body.appendChild(panel);

    var closeBtn = panel.querySelector('.ann-panel-close');
    closeBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      closePanel(moduleKey);
    });

    panel.addEventListener('click', function (e) {
      e.stopPropagation();
    });

    panel.addEventListener('mouseenter', function (e) {
      openPanels[moduleKey] = true;
    });

    panel.addEventListener('mouseleave', function () {
      delete openPanels[moduleKey];
    });

    var header = panel.querySelector('.ann-panel-header');
    var isDragging = false;
    var dragStartX, dragStartY, panelStartX, panelStartY;

    header.addEventListener('mousedown', function (e) {
      isDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      panelStartX = panel.offsetLeft;
      panelStartY = panel.offsetTop;
      e.stopPropagation();
      e.preventDefault();
    });

    document.addEventListener('mousemove', function (e) {
      if (!isDragging) return;
      var dx = e.clientX - dragStartX;
      var dy = e.clientY - dragStartY;
      var newLeft = panelStartX + dx;
      var newTop = panelStartY + dy;
      newLeft = Math.max(0, Math.min(newLeft, window.innerWidth - panel.offsetWidth));
      newTop = Math.max(0, Math.min(newTop, window.innerHeight - 50));
      panel.style.left = newLeft + 'px';
      panel.style.top = newTop + 'px';
    });

    document.addEventListener('mouseup', function () {
      isDragging = false;
    });

    return panel;
  }

  function openPanel(moduleKey, annData, badgeEl) {
    var panel = createPanel(moduleKey, annData);
    openPanels[moduleKey] = true;

    var rect = badgeEl.getBoundingClientRect();
    var panelWidth = 450;
    var left = rect.left;
    var top = rect.bottom + 8;

    if (left + panelWidth > window.innerWidth - 10) {
      left = Math.max(10, rect.right - panelWidth);
    }
    if (top + 300 > window.innerHeight) {
      top = rect.top - 8 - 300;
      if (top < 10) top = 10;
    }

    panel.style.left = Math.max(0, left) + 'px';
    panel.style.top = Math.max(0, top) + 'px';
    panel.style.display = 'block';
  }

  function closePanel(moduleKey) {
    delete openPanels[moduleKey];
    var panel = document.getElementById('ann-panel-' + moduleKey);
    if (panel) {
      panel.style.display = 'none';
    }
  }

  function initH1Annotation() {
    var pageName = getCurrentPageName();
    var moduleKey = PAGE_TO_MODULE[pageName];
    if (!moduleKey) return;

    var annData = ANNOTATIONS[moduleKey];
    if (!annData) return;

    var h1 = document.querySelector('.page-title');
    if (!h1) {
      setTimeout(initH1Annotation, 200);
      return;
    }

    h1.style.position = 'relative';
    var badge = createBadge(moduleKey, annData);
    h1.appendChild(badge);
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
    var badge = createBadge(item.key, annData);
    el.appendChild(badge);
  }

  function initAnnotations() {
    initH1Annotation();
    initElementAnnotations();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAnnotations);
  } else {
    initAnnotations();
  }
})();