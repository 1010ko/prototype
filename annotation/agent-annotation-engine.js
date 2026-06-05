(function () {
  'use strict';

  var ANNOTATIONS = {
    'agent-dashboard': {
      id: 80,
      title: 'A0 工作台',
      moduleName: '工作台',
      pages: 1,
      jLoop: 'J3/J6',
      summary: '区域代理登录后的数据驾驶舱与运营中枢，聚合核心经营指标、佣金收益、订单趋势及账户余额概览',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">区域代理的<strong>首页与数据驾驶舱</strong>，聚合核心经营指标、佣金收益分析、订单趋势追踪及账户资产管理。是区域代理日常运营的<strong>决策中枢</strong>和业务入口。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J3 分销系统</span><span class="ann-tag ann-tag-flow">J6 结算系统</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心职责</span><span class="ann-kv-value">实时展示区域经营KPI + 环比趋势 / 佣金收入统计(阶梯比例) / 下级分销商订单监控 / 账户余额快速跳转 / 待办事项提醒</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">关联页面</span><span class="ann-kv-value"><span class="ann-tag ann-tag-module">订单管理</span><span class="ann-tag ann-tag-module">我的钱包</span><span class="ann-tag ann-tag-module">账号设置</span></span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>💰 区域代理佣金体系（阶梯制）</strong></div>'
            + '<table class="ann-table"><thead><tr><th>阶梯等级</th><th>月流水范围</th><th>佣金比例</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>L1 基础档</strong></td><td>&lt; ¥50万</td><td><strong>10%</strong></td><td>入门级代理，适合新手起步</td></tr>'
            + '<tr><td><strong>L2 成长档</strong></td><td>¥50万 ~ ¥200万</td><td><strong>15%</strong></td><td>稳定运营期，主流选择</td></tr>'
            + '<tr><td><strong>L3 专家档</strong></td><td>&gt; ¥200万</td><td><strong>20%</strong></td><td>头部代理，高回报高要求</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📊 KPI 数据计算规则</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>总销售额</strong> = SUM(下级分销商所有已完成订单金额)，统计周期内自动汇总</li>'
            + '<li><strong>佣金收入</strong> = 总销售额 × 当前阶梯佣金比例，每月1号结算上月</li>'
            + '<li><strong>下级分销商数</strong> = COUNT(DISTINCT distributor_id WHERE agent_id=当前代理)</li>'
            + '<li><strong>活跃度评分</strong> = (登录频率×30% + 操作频次×40% + 订单转化×30%)，满分100分</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🎯 欢迎区与快捷操作</strong></div>'
            + '<table class="ann-table"><thead><tr><th>区块</th><th>内容</th><th>交互</th></tr></thead><tbody>'
            + '<tr><td><strong>欢迎语</strong></td><td>"您好，区域代理！欢迎回来"</td><td>静态展示 + 时间问候</td></tr>'
            + '<tr><td><strong>余额展示</strong></td><td>¥256,789.00（示例）</td><td>点击 → 跳转 wallet.html</td></tr>'
            + '<tr><td><strong>刷新按钮</strong></td><td>重新加载所有KPI数据</td><td>调用 API → 更新图表</td></tr>'
            + '</tbody></table>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>KPI 卡片字段</strong></div>'
            + '<table class="ann-table"><thead><tr><th>指标名称</th><th>类型</th><th>说明</th><th>更新频率</th></tr></thead><tbody>'
            + '<tr><td><strong>总销售额</strong></td><td>Currency</td><td>本月累计销售额（¥）</td><td>实时</td></tr>'
            + '<tr><td><strong>佣金收入</strong></td><td>Currency</td><td>预计本月佣金（按当前阶梯）</td><td>每小时</td></tr>'
            + '<tr><td><strong>下级分销商</strong></td><td>Number</td><td>管辖范围内的分销商总数</td><td>每日</td></tr>'
            + '<tr><td><strong>待处理订单</strong></td><td>Number</td><td>需要关注的异常/待审订单</td><td>实时</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>视觉规格</strong></div>'
            + '<table class="ann-table"><thead><tr><th>属性</th><th>值</th></tr></thead><tbody>'
            + '<tr><td>图表库</td><td>Chart.js (CDN)</td></tr>'
            + '<tr><td>KPI卡片</td><td>4列网格，左边框着色，hover 上浮效果</td></tr>'
            + '<tr><td>响应式断点</td><td>≤1199px 2列 / ≤768px 1列</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'agent-orders': {
      id: 81,
      title: 'A1 订单管理',
      moduleName: '订单管理',
      pages: 1,
      jLoop: 'J3/J4',
      summary: '查看和管理区域代理下属所有分销商产生的订单，支持多维度筛选、状态跟踪及业绩统计分析',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">区域代理的<strong>订单全景视图</strong>，可查看管辖范围内<strong>所有下级分销商</strong>产生的订单记录。支持按分销商维度、时间范围、订单状态进行筛选，并提供业绩统计分析功能。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J3 分销系统</span><span class="ann-tag ann-tag-flow">J4 风控与交易</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心职责</span><span class="ann-kv-value">监控下级分销商订单 / 业绩归因分析 / 异常订单预警 / 佣金预估计算</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">与平台端区别</span><span class="ann-kv-value"><span class="ann-highlight">仅显示自己辖区的订单</span>，不可操作其他代理的数据</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>📋 订单可见性规则</strong></div>'
            + '<table class="ann-table"><thead><tr><th>维度</th><th>规则</th><th>示例</th></tr></thead><tbody>'
            + '<tr><td><strong>地域范围</strong></td><td>仅显示代理负责区域的订单</td><td>华南区代理 → 仅见广东/广西/海南订单</td></tr>'
            + '<tr><td><strong>层级深度</strong></td><td>可见直属+间接下级的所有分销商订单</td><td>A代理→D1→D2，A可見D1和D2的订单</td></tr>'
            + '<tr><td><strong>时间范围</strong></td><td>默认近30天，支持自定义区间</td><td>最长可查1年历史</td></tr>'
            + '<tr><td><strong>敏感字段</strong></td><td>利润/成本等字段对代理脱敏或隐藏</td><td>仅展示佣金相关数据</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔄 订单状态机（代理视角）</strong></div>'
            + '<table class="ann-table"><thead><tr><th>状态</th><th>颜色</th><th>代理可执行操作</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>待支付 pending</strong></td><td><span class="ann-dot ann-dot-orange"></span></td><td>查看</td><td>下级分销商已下单但未付款</td></tr>'
            + '<tr><td><strong>已支付 paid</strong></td><td><span class="ann-dot ann-dot-blue"></span></td><td>查看</td><td>付款成功，等待平台分配供应商</td></tr>'
            + '<tr><td><strong>处理中 processing</strong></td><td><span class="ann-dot ann-dot-purple"></span></td><td>查看</td><td>供应商履约中</td></tr>'
            + '<tr><td><strong>已完成 completed</strong></td><td><span class="ann-dot ann-dot-green"></span></td><td>查看详情</td><td>✅ 此订单将产生佣金</td></tr>'
            + '<tr><td><strong>已取消 cancelled</strong></td><td><span class="ann-dot" style="background:#9CA3AF"></span></td><td>-</td><td>不产生佣金</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>💰 佣金计算逻辑</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>触发时机</strong>：订单状态变为 completed 时，系统自动计算该订单对代理的佣金贡献</li>'
            + '<li><strong>计算公式</strong>：单笔佣金 = 订单金额 × 代理佣金比例（按月流水阶梯动态调整）</li>'
            + '<li><strong>归属确认</strong>：根据分销商-代理绑定关系，自动归因至对应区域代理</li>'
            + '<li><strong>争议处理</strong>：如订单退款/取消，已计算的佣金将在下次结算时扣减</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>🔍 筛选条件栏</strong></div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>订单号</strong></td><td>Text Input</td><td>模糊搜索订单编号</td></tr>'
            + '<tr><td><strong>分销商</strong></td><td>Select Dropdown</td><td>下拉选择下级分销商（仅显示自己辖区内的）</td></tr>'
            + '<tr><td><strong>时间范围</strong></td><td>Date Range Picker</td><td>开始日期 ~ 结束日期</td></tr>'
            + '<tr><td><strong>订单状态</strong></td><td>Tab Group</td><td>全部 / 待支付 / 已支付 / 处理中 / 已完成 / 已取消</td></tr>'
            + '<tr><td><strong>金额区间</strong></td><td>Number Range</td><td>最小金额 ~ 最大金额</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📊 表格列定义</strong></div>'
            + '<table class="ann-table"><thead><tr><th>列名</th><th>数据类型</th><th>说明</th><th>特殊样式</th></tr></thead><tbody>'
            + '<tr><td><strong>订单号</strong></td><td>String</td><td>唯一标识</td><td>code 标签样式，可点击</td></tr>'
            + '<tr><td><strong>分销商</strong></td><td>String</td><td>下单的下级分销商名称</td><td>Hover 显示等级</td></tr>'
            + '<tr><td><strong>商品信息</strong></td><td>String</td><td>商品名称 + SKU</td><td>-</td></tr>'
            + '<tr><td><strong>订单金额</strong></td><td>Currency</td><td>订单总金额（¥）</td><td>加粗右对齐</td></tr>'
            + '<tr><td><strong>预估佣金</strong></td><td>Currency</td><td>该订单为代理带来的佣金</td><td>绿色高亮</td></tr>'
            + '<tr><td><strong>状态</strong></td><td>Status Badge</td><td>当前订单状态</td><td>彩色圆点 + 文字</td></tr>'
            + '<tr><td><strong>创建时间</strong></td><td>Datetime</td><td>订单创建时间</td><td>相对时间格式（如 "2小时前"）</td></tr>'
            + '<tr><td><strong>操作</strong></td><td>Action Buttons</td><td>查看详情</td><td>链接图标按钮</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'agent-wallet': {
      id: 82,
      title: 'A2 我的钱包',
      moduleName: '我的钱包',
      pages: 1,
      jLoop: 'J6',
      summary: '区域代理的资金管理中心，提供账户余额查询、佣金明细、提现申请及交易流水追溯功能',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">区域代理的<strong>资金管理中心</strong>，集中展示账户资产状况、佣金收支明细、提现操作入口及完整交易流水记录。是代理进行财务管理和资金操作的<strong>核心页面</strong>。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J6 结算系统</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心职责</span><span class="ann-kv-value">账户余额总览 / 佣金明细查询 / 提现申请发起 / 交易流水追溯 / 银行卡管理</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">安全等级</span><span class="ann-kv-value"><span class="ann-highlight">⚠️ 高敏感模块</span> — 所有资金操作需二次验证</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>💰 账户余额构成</strong></div>'
            + '<table class="ann-table"><thead><tr><th>余额类型</th><th>说明</th><th>可用性</th><th>颜色标识</th></tr></thead><tbody>'
            + '<tr><td><strong>可用余额</strong></td><td>可随时提现或用于支付的金额</td><td>✅ 可用</td><td><span class="ann-dot ann-dot-green"></span>绿色</td></tr>'
            + '<tr><td><strong>冻结余额</strong></td><td>提现处理中或争议中的金额</td><td>❌ 冻结</td><td><span class="ann-dot ann-dot-orange"></span>橙色</td></tr>'
            + '<tr><td><strong>待结算佣金</strong></td><td>已产生但尚未到账的佣金</td><td>⏳ 待入账</td><td><span class="ann-dot ann-dot-blue"></span>蓝色</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📥 佣金入账规则</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>结算周期</strong>：每月 T+1 日（次月1个工作日内）自动结算上月的佣金</li>'
            + '<li><strong>入账条件</strong>：关联订单必须处于"已完成"状态且超过7天无争议</li>'
            + '<li><strong>阶梯重算</strong>：每月1日根据上月总流水重新确定佣金比例档次</li>'
            + '<li><strong>通知机制</strong>：佣金入账后推送站内消息 + 可选邮件/短信通知</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>💸 提现规则与限制</strong></div>'
            + '<table class="ann-table"><thead><tr><th>规则项</th><th>限制值</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>最低提现金额</strong></td><td>¥100</td><td>低于此金额不可提交提现申请</td></tr>'
            + '<tr><td><strong>单日提现次数</strong></td><td>3 次/天</td><td>超过需联系客服或次日再试</td></tr>'
            + '<tr><td><strong>单笔上限</strong></td><td>¥50,000</td><td>超出需分多次提交或走大额通道</td></tr>'
            + '<tr><td><strong>到账时效</strong></td><td>T+0 ~ T+1</td><td>工作日2小时内，非工作日顺延</td></tr>'
            + '<tr><td><strong>手续费</strong></td><td>0%（平台承担）</td><td>代理无需支付任何提现手续费</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔒 安全验证机制</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>提现二次验证</strong>：提交提现需输入支付密码或短信验证码</li>'
            + '<li><strong>大额人工审核</strong>：单笔 ≥ ¥10,000 或日累计 ≥ ¥30,000 触发人工审核</li>'
            + '<li><strong>异常行为风控</strong>：频繁提现/大额深夜提现可能触发临时冻结</li>'
            + '<li><strong>银行卡绑定</strong>：首次提现前必须先绑定银行账户（实名认证）</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '字段概述',
          html: '<div class="ann-section-desc"><strong>💳 Tab 页签结构</strong></div>'
            + '<table class="ann-table"><thead><tr><th>Tab Key</th><th>标签名</th><th>核心内容</th></tr></thead><tbody>'
            + '<tr><td>balance</td><td>账户余额</td><td>可用余额 / 冻结余额 / 待结算佣金 / 总资产</td></tr>'
            + '<tr><td>commission</td><td>佣金明细</td><td>佣金列表 / 来源订单 / 阶梯比例 / 状态</td></tr>'
            + '<tr><td>withdraw</td><td>提现记录</td><td>历史提现申请 / 状态跟踪 / 到账确认</td></tr>'
            + '<tr><td>transaction</td><td>交易流水</td><td>全部资金变动记录 / 类型筛选 / 导出功能</td></tr>'
            + '<tr><td>bankcard</td><td>银行卡管理</td><td>已绑定卡片列表 / 添加/解绑 / 默认卡设置</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>📝 佣金明细表字段</strong></div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>佣金单号</strong></td><td>String</td><td>唯一标识，如 AG-COM-20260501-001</td></tr>'
            + '<tr><td><strong>来源订单</strong></td><td>Link</td><td>关联的订单号，可点击跳转</td></tr>'
            + '<tr><td><strong>分销商</strong></td><td>String</td><td>产生该佣金的下级分销商名称</td></tr>'
            + '<tr><td><strong>订单金额</strong></td><td>Currency</td><td>原始订单总金额</td></tr>'
            + '<tr><td><strong>佣金比例</strong></td><td>Percentage</td><td>本次适用的佣金比例（如 15%）</td></tr>'
            + '<tr><td><strong>佣金金额</strong></td><td>Currency</td><td>实际获得的佣金（加粗高亮）</td></tr>'
            + '<tr><td><strong>状态</strong></td><td>Status</td><td>待结算 / 已入账 / 已扣除（退款）</td></tr>'
            + '<tr><td><strong>入账时间</strong></td><td>Datetime</td><td>实际到账时间</td></tr>'
            + '</tbody></table>'
        }
      ]
    },

    'agent-account-settings': {
      id: 83,
      title: 'A3 账号设置',
      moduleName: '账号设置',
      pages: 1,
      jLoop: 'J3',
      summary: '区域代理的个人中心与账户配置页面，包含基本信息维护、密码修改、通知偏好及API密钥管理',
      content: [
        {
          type: 'section',
          title: '功能概述',
          html: '<div class="ann-section-desc">区域代理的<strong>个人中心与账户配置</strong>，提供基本信息维护、安全设置、通知偏好调整及开发者工具（API密钥）管理。是代理进行<strong>身份管理和个性化配置</strong>的核心页面。</div>'
            + '<div class="ann-kv-row" style="margin-top:8px;"><span class="ann-kv-label">所属环路</span><span class="ann-kv-value"><span class="ann-tag ann-tag-flow">J3 分销系统</span></span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">核心职责</span><span class="ann-kv-value">个人信息维护 / 登录密码修改 / 通知渠道配置 / API 密钥管理 / 会话安全管理</span></div>'
            + '<div class="ann-kv-row"><span class="ann-kv-label">安全级别</span><span class="ann-kv-value"><span class="ann-highlight">🔒 高安全</span> — 敏感操作需二次验证</span></div>'
        },
        {
          type: 'section',
          title: '业务逻辑',
          html: '<div class="ann-section-desc"><strong>👤 基本信息 Tab</strong></div>'
            + '<table class="ann-table"><thead><tr><th>字段</th><th>必填</th><th>类型</th><th>校验规则</th><th>说明</th></tr></thead><tbody>'
            + '<tr><td><strong>代理名称</strong></td><td>✅</td><td>Text</td><td>2-50字符</td><td>对外展示的正式名称</td></tr>'
            + '<tr><td><strong>联系人姓名</strong></td><td>✅</td><td>Text</td><td>2-20字符</td><td>主要对接人真实姓名</td></tr>'
            + '<tr><td><strong>联系电话</strong></td><td>✅</td><td>Phone</td><td>11位手机号</td><td>用于接收重要通知和验证码</td></tr>'
            + '<tr><td><strong>电子邮箱</strong></td><td>✅</td><td>Email</td><td>合法邮箱格式</td><td>备用通知渠道和登录名</td></tr>'
            + '<tr><td><strong>负责区域</strong></td><td>❌ 只读</td><td>Text</td><td>-</td><td>由平台分配，不可自行修改</td></tr>'
            + '<tr><td><strong>代理等级</strong></td><td>❌ 只读</td><td>Badge</td><td>-</td><td>根据月流水自动评定</td></tr>'
            + '<tr><td><strong>入驻时间</strong></td><td>❌ 只读</td><td>Date</td><td>-</td><td>账号创建时间</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔐 安全设置 Tab</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>修改登录密码</strong>：需输入旧密码 + 新密码（两次确认）+ 短信/邮箱验证码</li>'
            + '<li><strong>密码强度要求</strong>：≥8位，必须包含大小写字母+数字+特殊字符中的至少3种</li>'
            + '<li><strong>修改后生效</strong>：立即生效，其他设备会话强制登出</li>'
            + '<li><strong>错误锁定</strong>：连续5次输错密码后账户锁定30分钟</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔔 通知偏好 Tab</strong></div>'
            + '<table class="ann-table"><thead><tr><th>通知类型</th><th>渠道选项</th><th>默认值</th></tr></thead><tbody>'
            + '<tr><td><strong>佣金入账通知</strong></td><td>站内信 / 邮件 / 短信 / 全部</td><td>站内信 + 邮件</td></tr>'
            + '<tr><td><strong>提现结果通知</strong></td><td>站内信 / 邮件 / 短信 / 全部</td><td>短信（即时性要求高）</td></tr>'
            + '<tr><td><strong>异常预警通知</strong></td><td>站内信 / 邮件 / 短信 / 电话</td><td>全部（重要性高）</td></tr>'
            + '<tr><td><strong>营销活动通知</strong></td><td>站内信 / 邮件 / 关闭</td><td>站内信</td></tr>'
            + '</tbody></table>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>🔑 API 密钥管理 Tab</strong>（高级功能）</div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>用途</strong>：调用开放 API 时进行身份认证的凭证</li>'
            + '<li><strong>权限范围</strong>：仅可查询自己辖区内的数据（订单、佣金、分销商列表等）</li>'
            + '<li><strong>生成规则</strong>：每代理最多同时持有 2 个有效密钥，可随时新建/禁用/删除</li>'
            + '<li><strong>安全建议</strong>：定期轮换（建议90天）、勿在客户端代码中硬编码、泄露后立即禁用并重新生成</li>'
            + '</ul>'
        },
        {
          type: 'section',
          title: '交互规范',
          html: '<div class="ann-section-desc"><strong>💾 表单提交与验证</strong></div>'
            + '<ul class="ann-md-ul">'
            + '<li><strong>实时校验</strong>：输入框失焦时即进行格式验证，错误提示紧跟在输入框下方</li>'
            + '<li><strong>保存按钮</strong>：修改后显示"保存更改"按钮，未修改时置灰不可点</li>'
            + '<li><strong>二次确认</strong>：修改手机/邮箱/密码等敏感信息时弹出确认弹窗</li>'
            + '<li><strong>成功反馈</strong>：保存成功后 Toast 提示"信息已更新"，2秒后自动消失</li>'
            + '</ul>'
            + '<div class="ann-section-desc" style="margin-top:12px;"><strong>⚠️ 特殊限制与提示</strong></div>'
            + '<table class="ann-table"><thead><tr><th>场景</th><th>限制</th><th>用户引导</th></tr></thead><tbody>'
            + '<tr><td>修改负责区域</td><td>不可自助修改</td><td>显示"如需变更请联系平台客服"及联系方式</td></tr>'
            + '<tr><td>降级代理等级</td><td>不可逆操作</td><td>显示警告："等级降低将影响您的佣金比例，请谨慎操作"</td></tr>'
            + '<tr><td>注销账户</td><td>高危操作</td><td>隐藏在页面底部，需输入"确认注销"文字才能触发，且提示30天冷静期</td></tr>'
            + '</tbody></table>'
        }
      ]
    }
  };

  var PAGE_TO_MODULE = {
    'dashboard.html': 'agent-dashboard',
    'orders.html': 'agent-orders',
    'wallet.html': 'agent-wallet',
    'account-settings.html': 'agent-account-settings'
  };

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
    badge.style.cssText = 'display:inline-block;vertical-align:top;background:rgb(16,185,129);color:#fff;font-size:10px;font-weight:700;line-height:14px;padding:0 4px;border-radius:2px;cursor:pointer;margin-left:6px;position:relative;z-index:' + Z_INDEX_BADGE + ';';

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
    html += '<span style="display:inline-block;vertical-align:top;background:rgb(16,185,129);color:#fff;font-size:10px;font-weight:700;line-height:14px;padding:0 4px;border-radius:2px;margin-right:6px;">' + annData.id + '</span>';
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

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initH1Annotation);
  } else {
    initH1Annotation();
  }
})();