# FuloMax 全球数字商品分发平台 — Code Wiki

> **版本**: v2.2 | **生成日期**: 2026-06-01 | **基于**: prototype-v2026.05.27 + 规范文档 v4.0 + 深度原型分析
>
> **v2.2 更新内容**：清理 `data/` 目录冗余文件，删除 8 个未被引用的字典/数据文件，仅保留 `product-business-loop.js`；更新原型路径至 v2026.05.27。
>
> **v2.1 更新内容**：修正页面统计（Admin 73页而非91页、Agent 4页而非18页）；更新共享组件库为24个Section；更新侧边栏组数；补充数据模型层、字典系统、i18n、notification、realtime详细API；新增各角色端common.js命名空间说明；更新原型总页数为~148页。

---

## 目录

1. [项目概述](#1-项目概述)
2. [仓库整体架构](#2-仓库整体架构)
3. [业务文档体系](#3-业务文档体系)
4. [原型系统架构](#4-原型系统架构)
5. [核心模块详解](#5-核心模块详解)
6. [关键类与函数说明](#6-关键类与函数说明)
7. [依赖关系](#7-依赖关系)
8. [项目运行方式](#8-项目运行方式)
9. [AI Skills 体系](#9-ai-skills-体系)
10. [产品原型工作流](#10-产品原型工作流)

---

## 1. 项目概述

### 1.1 项目定义

**FuloMax**（项目代号 FuloMa）是一个**全球数字商品分发平台**，连接上游供货方（供应商）与下游 B 端客户（区域代理/分销商）及 C 端消费者，围绕数字商品（礼品卡、游戏充值、会员权益等）建立完整的供销、分发、履约、结算与风控体系。

### 1.2 核心业务问题

平台解决五个核心业务问题：

| # | 问题 | 对应体系 |
|---|------|---------|
| 1 | 货从哪里来 | 供给体系（供应商管理、商品标准化） |
| 2 | 卖给谁 | 分发体系（代理/分销/零售） |
| 3 | 如何交付 | 履约体系（订单路由、库存分配） |
| 4 | 钱怎么算 | 结算经营体系（佣金、对账、清分） |
| 5 | 出问题谁处理 | 售后与风控体系（熔断、争议处理） |

### 1.3 仓库定位

本仓库是一个**业务文档 + 高保真 HTML 原型**项目，承担以下职责：

- **产品规划与方案沉淀** — 分层组织的完整业务文档体系
- **原型验证与演示** — 纯 HTML/CSS/JS 的多角色高保真原型系统
- **AI 协作基础设施** — 内置 40+ 专属 AI Skills，支持自动化原型生成与验证
- **规范管理** — 统一的设计 Token、代码规范、交互规范

---

## 2. 仓库整体架构

### 2.1 顶层目录结构

```
FuloMa/
├── .trae/                           # Trae AI 配置中心
│   ├── rules/                       # 项目规则与规范
│   │   ├── prototype-spec.md        # ⭐ 原型开发唯一权威规范 (v4.0)
│   │   └── screenshots/             # 自动截图工具
│   └── skills/                      # AI Skills 库 (~45个)
│       ├── prototype-*/             # 原型相关 Skills (8个)
│       ├── prd-*/                   # PRD相关 Skills (3个)
│       ├── doc-*/                   # 文档管理 Skills (3个)
│       ├── frontend-design/         # 前端设计 Skill
│       ├── fullstack-developer/     # 全栈开发 Skill
│       ├── skill-creator/           # Skill创建工具
│       └── custom/                  # 第三方 Skills (Superpowers, Agent Skills等)
├── 业务文档/                         # ⭐ 核心业务文档体系
│   ├── 00-战略层/                   # 市场分析、竞品、用户画像
│   ├── 01-项目总纲/                 # 全域方案总纲
│   ├── 02-业务流程规则文档/          # 业务方案、规则手册
│   ├── 03-产品文档/                 # PRD、功能结构、规范文档
│   ├── 04-技术方案/                 # 架构、数据库、API设计
│   ├── 05-测试方案/                 # 测试计划
│   ├── 06-部署运维/                 # 部署运维文档
│   ├── 07-用户文档/                 # 用户操作手册
│   ├── 08-阶段迭代文档/             # 版本迭代记录
│   ├── 09-原型文件/                 # ⭐ 高保真HTML原型
│   └── 文档管理规范.md              # 文档管理元规范
└── 产品原型工作流/                   # 自动化工作流文档
    ├── 产品原型自动化生成工作流_迭代版.md  # ⭐ 自动化工作流核心
    └── Markdown思维导图转PRD系统提示词.md # AI提示词
```

### 2.2 系统架构图（目标生产环境）

```
┌─────────────────────────────────────────────────────────────────┐
│                     客户端层 (Clients)                           │
├─────────────────────────────────────────────────────────────────┤
│ Web端(H5)  │ 移动APP(iOS/Android) │ 小程序  │  管理后台           │
└───────┬───────────────┬───────────────┬───────────┬────────────┘
        │               │               │            │
        ▼               ▼               ▼            ▼
┌─────────────────────────────────────────────────────────────────┐
│                    网关层 (API Gateway)                          │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐  │
│  │ 鉴权    │ │ 限流    │ │ 路由    │ │ 监控    │ │ 熔断    │  │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────────┘  │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                 业务服务层 (Microservices, 14个服务)              │
├─────────────────────────────────────────────────────────────────┤
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐ │
│ │ UserSvc  │ │ProductSvc│ │ OrderSvc │ │ PaySvc   │ │MktSvc  │ │
│ └──────────┘ └──────────┘ └──────────┘ └──────────┘ └────────┘ │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐ │
│ │SupplierSvc│ │DistSvc  │ │AgentSvc  │ │SettleSvc │ │ MsgSvc │ │
│ └──────────┘ └──────────┘ └──────────┘ └──────────┘ └────────┘ │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    中间件层 (Middleware)                         │
│  Nginx  │ Kong/API网关 │ Redis Cluster │ RabbitMQ/Kafka │ ELK  │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    数据层 (Data Storage)                         │
│  MySQL(业务数据) │ TiDB(订单高并发) │ MongoDB(日志) │ ES(搜索)   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 3. 业务文档体系

### 3.1 文档分层架构

业务文档按**10层分类**，从战略到原型形成完整链路：

| 层级 | 目录 | 定位 | 核心文档 |
|------|------|------|---------|
| L0 | `00-战略层/` | 市场与战略分析 | 竞品分析、用户画像、商业模式画布 |
| L1 | `01-项目总纲/` | 全域方案总纲 | 《全球数字商品分发平台完整全域方案》 |
| L2 | `02-业务流程规则文档/` | 业务规则定义 | 《业务方案总览 v4.0》《业务规则手册》 |
| L3 | `03-产品文档/` | 产品设计 | PRD(22子文档)、功能结构、规范文档(8份) |
| L4 | `04-技术方案/` | 技术设计 | 架构文档、数据库设计、API设计、编码标准 |
| L5 | `05-测试方案/` | 测试策略 | 测试计划文档 |
| L6 | `06-部署运维/` | 运维部署 | 部署运维文档 |
| L7 | `07-用户文档/` | 用户指导 | 用户操作手册 |
| L8 | `08-阶段迭代文档/` | 迭代记录 | 功能结构清单、评审报告 |
| L9 | `09-原型文件/` | 可视化原型 | HTML高保真原型 (~148页) |

### 3.2 六大业务主线 (v4.0)

```
┌──────────────────────────────────────────────────────────────────┐
│                      FuloMax 六大业务主线                         │
├──────────────────────────────────────────────────────────────────┤
│                                                                   │
│   L1 供给体系 ──→ L2 商城经营体系 ──→ L3 分发体系                 │
│   (货源→商品)     (C端→下单体验)       (B端→多级分销)             │
│        │               │                    │                     │
│        └───────────────┼────────────────────┘                     │
│                        ▼                                          │
│              L4 交易风控体系 (安全→风控→熔断)                      │
│                        │                                          │
│                        ▼                                          │
│              L5 履约体系 (订单→路由→交付)                          │
│                        │                                          │
│                        ▼                                          │
│              L6 结算经营体系 (对账→清算→报表)                      │
│                                                                   │
└──────────────────────────────────────────────────────────────────┘
```

---

## 4. 原型系统架构

### 4.1 多角色门户体系

原型系统包含 **5+1 个角色门户**，各自独立运行：

| 角色门户 | 目录 | 页面数 | 核心职责 |
|----------|------|--------|---------|
| **平台端** | `admin/` | 73页 | 全局管理：供应链、商城、交易、支付、结算、风控 |
| **供应商端** | `supplier/` | 20页 | 商品上架、订单履约、售后处理、钱包结算 |
| **区域代理端** | `agent/` | 4页 | 仪表盘、订单、钱包、账号设置 |
| **分销商端** | `distributor/` | 33页 | 商品采购、营销工具、客户管理、佣金查询 |
| **消费端** | `consumer/` | 14页 | 商品浏览、下单支付、权益中心、客服 |
| **登录页** | `login/` | 4页 | 各角色独立登录入口 |

### 4.2 原型技术栈

| 类别 | 选型 | 说明 |
|------|------|------|
| **UI框架** | 纯 HTML/CSS/JS | 无前端框架依赖，可直接浏览器打开 |
| **设计体系** | Tailwind CSS Palette | 基于 Tailwind 色彩/间距/圆角体系 |
| **CSS架构** | CSS 变量 (Custom Properties) | 全局 Design Token 体系 |
| **图标** | Font Awesome 6.4.0 | CDN引入 |
| **字体** | Inter + Noto Sans SC + JetBrains Mono | Google Fonts CDN |
| **图表** | Chart.js (按需引入) | 仅 Dashboard / 数据分析页面 |
| **JavaScript** | ES6 原生 JS | 无框架依赖，含完整组件库 |

### 4.3 公共基础设施（`layout/` 目录）

原型所有角色门户共享一套基础设施：

```
layout/
├── base.css                       # ⭐ 全局基础样式 + Design Token :root (12组CSS变量)
├── shared-components.css          # ⭐ 共享组件库 v2.0 (24个Section，16+种核心组件)
├── sidebar.js                     # ⭐ 侧边栏配置 + 渲染 (4角色：admin 9组/supplier 5组/agent 3组/distributor 6组)
├── common.js                      # 公共函数库 (App命名空间：Toast/Modal/Confirm/Format/Validate/Storage)
├── transition.js                  # 页面过渡动画
├── header-enhanced.js             # 增强顶栏 (4角色用户配置、消息面板、语言切换、用户菜单)
├── shared-components.js           # 共享组件JS逻辑
├── experience-enhancement.js/css  # 体验增强
├── base.js                        # 基础JS扩展
├── i18n.js                        # 国际化支持 (zh-CN/en-US, 300+翻译键值对)
├── admin-common.css               # 平台端样式扩展
├── agent-common.css               # 区域代理端样式扩展
├── dist-sup-common.css            # 供应商/分销商端样式扩展
├── framework-enhanced.css         # 框架增强样式
├── pagination.js                  # 分页组件 (FuloMax.initPagination)
├── realtime.js                    # 实时数据模拟 (智能波动轮询)
├── notification-system.js         # 通知系统 (16种通知/4级优先级/5角色)
├── data-models.js                 # 数据模型总入口 (5模型统一加载)
├── order-data-model.js            # 订单数据模型
├── finance-data-model.js          # 财务数据模型
├── commission-data-model.js       # 佣金数据模型
├── inventory-data-model.js        # 库存数据模型
├── dictionary-helper.js           # 字典辅助工具 (三级缓存)
└── common-enhanced.js             # 增强公共函数
```

---

## 5. 核心模块详解

### 5.1 base.css — Design Token 体系

**路径**: [layout/base.css](file:///Users/baize/Downloads/FuloMa/业务文档/09-原型文件/fy_app/prototype-v2026.05.11/layout/base.css)

**职责**: 定义全局 CSS 自定义属性（Design Token），是整个原型系统的**唯一样式源**。

**核心 CSS 变量分类**:

| 变量组 | 变量前缀 | 数量 | 示例 |
|--------|---------|------|------|
| 主色调(蓝) | `--primary-` | 10级(50-900) | `--primary-600: #2563EB` |
| 辅助色(紫) | `--secondary-` | 10级(50-900) | `--secondary-500: #A855F7` |
| 语义色 | `--success/warning/error/info-` | 4组(light/main/dark) | `--success-color: #10B981` |
| 中性色 | `--neutral-` | 10级(50-950) | `--neutral-900: #111827` |
| 背景色 | `--bg-` | 3级 | `--bg-secondary: #f9fafb` |
| 文本色 | `--text-` | 5级 | `--text-primary: #111827` |
| 边框色 | `--border-` | 3级 | `--border-primary: #e5e7eb` |
| 间距 | `--spacing-` | 8级(1-10) | `--spacing-4: 16px` |
| 圆角 | `--radius-` | 4级 | `--radius-md: 8px` |
| 阴影 | `--shadow-` | 3级 | `--shadow-sm/md/lg` |
| 字号 | `--font-size-` | 7级 | `--font-size-3xl: 30px` |
| 字重 | `--font-weight-` | 4级 | `--font-weight-bold: 700` |

### 5.2 shared-components.css — 组件库 v2.0

**路径**: [layout/shared-components.css](file:///Users/baize/Downloads/FuloMa/业务文档/09-原型文件/fy_app/prototype-v2026.05.11/layout/shared-components.css)

**职责**: 全站通用组件样式，共24个Section，涵盖16+种核心组件类别。

| # | Section/组件 | CSS 类 | 关键规格 |
|---|-------------|--------|---------|
| 1 | 统计卡片 | `.stat-card` | padding 20px, border-left 4px, hover translateY(-2px) |
| 2 | 按钮系统 | `.btn` + 14种变体 | btn-primary/secondary/outline/ghost/danger/success/warning/info/sm/lg/xl/icon/circle/block |
| 3 | 标签/徽章 | `.tag` / `.badge` | 6种颜色变体 |
| 4 | 状态徽章 | `.status-badge` | 7种状态 (active/inactive/pending/error/success/warning/processing) |
| 5 | 数据表格 | `.table` / `.data-table` | 表头 12px uppercase, padding 12px 16px, hover高亮 |
| 6 | 弹窗系统 | `.modal-overlay` + `.modal` | 4种尺寸 (sm 400px/md 600px/lg 900px/xl 1200px) |
| 7 | 表单系统 | `.form-*` | 输入框 min-height 44px, 圆角 8px, focus outline |
| 8 | 筛选栏 | `.filter-bar` | padding 16px 20px, 圆角 12px, flex布局 |
| 9 | 标签页 | `.tabs` / `.tab` | 两种风格：底部指示器 / 胶囊切换 |
| 10 | 分页组件 | `.pagination` + `.page-btn` | 按钮 36×36px, 含省略号 |
| 11 | 提示消息 | `.alert` | 4种类型 (info/success/warning/error) |
| 12 | Toast通知 | `.toast` | fixed top-right, 4种类型, 3秒自动消失 |
| 13 | 空状态 | `.empty-state` | 插图 + 提示文本 + 操作按钮 |
| 14 | 骨架屏 | `.skeleton` | text/title/avatar/card/table 多种骨架 |
| 15 | 头像组件 | `.avatar` | 4种尺寸 + 10种颜色 + 渐变变体 |
| 16 | 开关组件 | `.switch` + `.slider` | checked/unchecked, 平滑过渡 |
| 17 | 进度条 | `.progress-bar` | 百分比显示, 多色变体 |
| 18 | 下拉菜单 | `.dropdown` / `.dropdown-menu` | hover/click触发, 阴影浮层 |
| 19 | 面包屑 | `.breadcrumb` | 分隔符, 链接导航 |
| 20 | 步骤条 | `.steps` / `.step` | active/completed/pending 三态 |
| 21 | 卡片容器 | `.card` / `.content-card` | 阴影/边框/hover效果 |
| 22 | 工具栏 | `.toolbar` | 左中右三段式布局 |
| 23 | 上传区域 | `.upload-area` | 拖拽上传, 文件预览 |
| 24 | 时间线 | `.timeline` | 垂直时间轴, 节点状态 |

### 5.3 sidebar.js — 侧边栏与菜单

**路径**: [layout/sidebar.js](file:///Users/baize/Downloads/FuloMa/业务文档/09-原型文件/fy_app/prototype-v2026.05.11/layout/sidebar.js)

**职责**: 
- 自动检测当前页面所属角色（根据 URL 路径前缀 `/admin/`、`/supplier/` 等）
- 注入对应角色的完整侧边栏 HTML
- 高亮当前激活菜单项
- 处理菜单组的展开/折叠

**角色侧边栏变量**:

| 变量 | 角色 | 菜单组数 |
|------|------|---------|
| `adminSidebarHTML` | 平台端 | 9组 |
| `supplierSidebarHTML` | 供应商端 | 5组 |
| `agentSidebarHTML` | 区域代理端 | 3组 |
| `distributorSidebarHTML` | 分销商端 | 6组 |

### 5.4 header-enhanced.js — 增强顶栏

**路径**: [layout/header-enhanced.js](file:///Users/baize/Downloads/FuloMa/业务文档/09-原型文件/fy_app/prototype-v2026.05.11/layout/header-enhanced.js)

**职责**: 
- 渲染全局顶栏（用户头像、通知、下拉菜单）
- 处理通知面板交互
- 全屏切换功能

### 5.5 transition.js — 页面过渡动画

**路径**: [layout/transition.js](file:///Users/baize/Downloads/FuloMa/业务文档/09-原型文件/fy_app/prototype-v2026.05.11/layout/transition.js)

**职责**: 页面切换过渡动画，提供平滑的页面进入/离开效果。

### 5.6 i18n.js — 国际化

**路径**: [layout/i18n.js](file:///Users/baize/Downloads/FuloMa/业务文档/09-原型文件/fy_app/prototype-v2026.05.11/layout/i18n.js)

**职责**: 多语言支持基础设施，为全球化部署提供基础。

---

## 6. 关键类与函数说明

### 6.1 App 命名空间 (common.js)

**路径**: [layout/common.js](file:///Users/baize/Downloads/FuloMa/业务文档/09-原型文件/fy_app/prototype-v2026.05.11/layout/common.js)

`App` 是整个原型系统的**全局应用对象**，提供统一的 UI 操作 API。

```javascript
const App = {
    toastQueue: [],
    maxToasts: 5,
    toastId: 0,
    toast(),       // 消息通知
    modal: { show(), hide() },  // 弹窗控制
    confirm: { show() },        // 确认对话框
}
```

#### 6.1.1 `App.toast(message, type?, duration?)`

显示自动消失的 Toast 消息通知。

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `message` | `string` | 是 | 通知文本 |
| `type` | `string` | 否 | 类型: `success` / `error` / `warning` / `info` (默认 `info`) |
| `duration` | `number` | 否 | 显示毫秒数 (默认 3000) |

**实现细节**:
- 最多同时显示 5 个 Toast (队列管理)
- 自动创建 `.toast-container` 容器
- 退出时添加 `.toast-exit` 动画类

#### 6.1.2 `App.modal.show(modalId)` / `App.modal.hide(modalId)`

控制弹窗的显示与隐藏。

| 参数 | 类型 | 说明 |
|------|------|------|
| `modalId` | `string` | 弹窗 DOM 元素的 `id` |

**实现细节**:
- `show()`: 添加 `.show` 类 + 锁定 body 滚动 + focus trap
- `hide()`: 移除 `.show` 类 + 恢复 body 滚动

### 6.2 FuloMax / FY 命名空间 (各端 common.js)

各角色端的 `common.js` 提供角色特定的业务函数和命名空间别名：

**平台端 (admin/common.js)** — ~90个业务函数，Data-Action事件委托框架：
```javascript
// 平台端命名空间
FuloMax.toast()           // Toast通知
FuloMax.confirm()         // 确认对话框
FuloMax.modal.open/close() // 弹窗控制
FuloMax.navigate.to(url)  // 页面跳转
FuloMax.pagination.*      // 分页操作
FuloMax.export.*          // 导出功能
FuloMax.table.*           // 表格操作
FuloMax.status.*          // 状态管理

// Data-Action事件委托
document.addEventListener('click', function(e) {
    const action = e.target.closest('[data-action]');
    if (action) { /* 路由到对应业务函数 */ }
});
```

**消费端 (consumer/common.js)** — FY命名空间 + 购物车系统：
```javascript
const FY = {
    toast: { show(msg, type) },      // Toast通知
    confirm: { show(title, msg, cb) }, // 确认对话框
    modal: { open(id), close(id) },  // 弹窗控制
    page: { goTo(url) },             // 页面导航
    utils: { formatPrice(p), debounce(fn, ms) }, // 工具函数
    cart: {
        items: [],                   // 购物车数据 (localStorage持久化)
        add(product),                // 添加到购物车
        remove(id),                  // 从购物车移除
        update(id, qty),             // 更新数量
        clear(),                     // 清空购物车
        getTotal(),                  // 计算总价
        getCount()                   // 商品种类数
    }
};
```

**供应商端 (supplier/common.js)** — 轻量工具函数：
```javascript
// 页面导航
goTo(url), goToPage(page)
// 模态框操作
openModal(modalId), closeModal(modalId)
// Toast通知
showToast(message, type)
// 侧边栏切换
switchMainSection(sectionId)
// 工具函数
Utils.debounce(fn, delay)
```

**代理端 (agent/common.js)** — 与供应商端类似：
```javascript
// 页面导航
goTo(url)
// 模态框操作
openModal(modalId), closeModal(modalId)
// Toast通知
showToast(message, type)
```

### 6.3 数据模型层 (data-models.js + 独立模型文件)

**路径**: [layout/data-models.js](file:///Users/baize/Downloads/FuloMa/业务文档/09-原型文件/fy_app/prototype-v2026.05.11/layout/data-models.js)

统一加载入口，负责按需加载5个独立数据模型文件。各业务领域模型提供数据结构和 Mock 数据生成逻辑：

| 模型文件 | 模型 | 说明 |
|---------|------|------|
| `order-data-model.js` | `OrderDataModel` | 订单数据模型 (状态流转、订单生命周期Mock) |
| `finance-data-model.js` | `FinanceDataModel` | 财务数据模型 (结算、对账、财务报表) |
| `commission-data-model.js` | `CommissionDataModel` | 佣金数据模型 (佣金计算、分级、审核) |
| `inventory-data-model.js` | `InventoryDataModel` | 库存数据模型 (库存变动、预警、分配) |
| `notification-system.js` | `NotificationModel` | 通知数据模型 (16种通知类型、4级优先级、localStorage持久化) |

### 6.4 数据目录 (data/)

**路径**: `data/`

**职责**: 提供业务数据支持文件。经过 v2.2 清理后，仅保留被实际引用的文件。

| 文件 | 说明 | 引用方 |
|------|------|--------|
| `product-business-loop.js` | 商品业务回路数据 | `consumer/products.html`、`admin/product-form.html` |

> **v2.2 清理记录**：以下 8 个文件因未被任何 HTML/JS 页面引用，已从 `data/` 目录删除：
> `attribute-dictionary-data.json`、`attribute-dictionary.js`、`dictionary-api-spec.json`、`dictionary-cache-strategy.json`、`dictionary-data.json`、`dictionary-gray-release.json`、`field-catalog.json`、`system-params-schema.json`

### 6.5 国际化系统 (i18n.js)

**路径**: [layout/i18n.js](file:///Users/baize/Downloads/FuloMa/业务文档/09-原型文件/fy_app/prototype-v2026.05.11/layout/i18n.js)

**职责**: 多语言支持基础设施，覆盖300+翻译键值对。

| 特性 | 说明 |
|------|------|
| 支持语言 | zh-CN (简体中文) / en-US (英语) |
| 翻译键数量 | 300+ 键值对 |
| 覆盖范围 | 菜单、按钮、表单标签、提示信息、状态文本 |
| 切换机制 | `i18n.setLocale(lang)` + `i18n.t(key)` |

### 6.6 通知系统 (notification-system.js)

**路径**: [layout/notification-system.js](file:///Users/baize/Downloads/FuloMa/业务文档/09-原型文件/fy_app/prototype-v2026.05.11/layout/notification-system.js)

| 特性 | 说明 |
|------|------|
| 通知类型 | 16种 (订单通知/系统通知/财务通知/营销通知等) |
| 优先级 | 4级 (紧急/高/中/低) |
| 角色覆盖 | 5种角色 (admin/supplier/agent/distributor/consumer) |
| 持久化 | localStorage持久化，刷新不丢失 |

### 6.7 实时数据模拟 (realtime.js)

**路径**: [layout/realtime.js](file:///Users/baize/Downloads/FuloMa/业务文档/09-原型文件/fy_app/prototype-v2026.05.11/layout/realtime.js)

**职责**: 智能波动轮询系统，模拟真实业务数据实时变化。

| 特性 | 说明 |
|------|------|
| 轮询机制 | `realTimeData` 全局对象，可配置轮询间隔 |
| 智能波动 | 数据在合理范围内随机波动 (±5-15%) |
| 覆盖指标 | 订单量、交易额、库存、佣金等核心指标 |

### 6.8 页面开发标准模板

每个原型页面遵循标准结构：

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <title>页面标题 - FuloMax</title>
    <!-- CSS加载顺序 -->
    <link rel="stylesheet" href="../layout/base.css">
    <link rel="stylesheet" href="../layout/shared-components.css">
    <!-- 可选: 角色端CSS覆盖 -->
    <link rel="stylesheet" href="../layout/admin-common.css">
    <!-- 图标库 -->
    <link rel="stylesheet" href="//cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
</head>
<body>
    <aside id="sidebar"></aside>           <!-- 由 sidebar.js 渲染 -->
    <header id="topbar"></header>           <!-- 由 header-enhanced.js 渲染 -->
    <main class="main-content">
        <!-- 页面内容 -->
    </main>

    <!-- JS加载顺序 -->
    <script src="../layout/transition.js"></script>
    <script src="../layout/sidebar.js"></script>
    <script src="../layout/header-enhanced.js"></script>
    <script src="common.js"></script>
</body>
</html>
```

---

## 7. 依赖关系

### 7.1 原型外部依赖

| 依赖 | 版本 | CDN地址 | 用途 |
|------|------|---------|------|
| Font Awesome | 6.4.0 | `cdnjs.cloudflare.com` | 全站图标库 |
| Google Fonts (Inter) | — | `fonts.googleapis.com` | 西文字体 |
| Google Fonts (Noto Sans SC) | — | `fonts.googleapis.com` | 中文字体 |
| Google Fonts (JetBrains Mono) | — | `fonts.googleapis.com` | 等宽/代码字体 |
| Chart.js | 按需 | `cdn.jsdelivr.net` | 图表 (仅Dashboard) |

### 7.2 CSS 分层依赖关系

```
L1 浏览器默认样式 (不可修改)
    │
    ▼
L2 base.css (Design Token + 全局基础)
    │
    ▼
L3 shared-components.css (16种通用组件)
    │
    ▼
L4 角色端CSS (admin-common / agent-common / dist-sup-common)
    │
    ▼
L5 页面内 <style> (页面特有样式)
    │
    ▼
L5* 内联 style="" (仅限5种允许场景: Modal初始隐藏/JS动态/DataURI/运行时计算/第三方库)
```

### 7.3 JS 加载依赖顺序

```
transition.js (页面过渡动画)
    │
    ▼
sidebar.js (侧边栏渲染) ──── 依赖 ──── base.css (DOM结构)
    │
    ▼
header-enhanced.js (增强顶栏)
    │
    ▼
common.js (公共函数库, App命名空间)
    │
    ▼
页面内 <script> (业务逻辑)
```

### 7.4 目标生产环境技术栈依赖

#### 后端

| 组件 | 选型 | 说明 |
|------|------|------|
| 核心框架 | Java Spring Cloud / Go Gin | 微服务框架 |
| 服务注册/配置 | Nacos / Consul | 服务发现 |
| API网关 | Kong / Spring Cloud Gateway | 统一入口 |
| 消息队列 | RabbitMQ / Kafka | 异步解耦 |
| 缓存 | Redis Cluster | 高性能缓存 |
| 数据库 | MySQL 8.0 + TiDB 6.x | OLTP + 分布式 |
| 文件存储 | MinIO / OSS | 对象存储 |
| 日志 | ELK Stack | 日志分析 |
| 链路追踪 | SkyWalking / Jaeger | 分布式追踪 |
| 监控 | Prometheus + Grafana | 指标监控 |

#### 前端

| 组件 | 选型 |
|------|------|
| UI框架 | Vue3 / React |
| 组件库 | Ant Design / Element Plus |
| 构建工具 | Vite / Webpack |
| 状态管理 | Pinia / Redux |

#### 移动端

| 组件 | 选型 |
|------|------|
| 跨平台框架 | Flutter / React Native |
| 原生 | iOS Swift / Android Kotlin |

---

## 8. 项目运行方式

### 8.1 原型预览

原型是纯静态 HTML 文件，**无需构建或服务器**即可查看：

**方式一：直接浏览器打开**

```bash
# 打开入口页
open 业务文档/09-原型文件/fy_app/prototype-v2026.05.11/index.html

# 或直接打开任一角色页面
open 业务文档/09-原型文件/fy_app/prototype-v2026.05.11/admin/dashboard.html
```

**方式二：本地静态服务器**

```bash
cd 业务文档/09-原型文件/fy_app/prototype-v2026.05.11

# Python 3
python3 -m http.server 8080

# 或 Node.js
npx serve .

# 浏览器访问 http://localhost:8080
```

### 8.2 原型验证 (AI Skill)

使用内置的 `prototype-deep-validator` Skill 进行深度验证：

```bash
# 运行验证脚本
python3 .trae/skills/prototype-deep-validator/scripts/deep_validate.py \
    --prototype-dir 业务文档/09-原型文件/fy_app/prototype-v2026.05.11

# 运行自动化截图
python3 .trae/rules/screenshots/auto_screenshot.py
```

### 8.3 原型自动生成工作流

从思维导图自动生成完整 PRD 文档和高保真原型：

```
1. 准备思维导图 Markdown 文件
2. 与 AI 协作执行 产品原型自动化生成工作流_迭代版.md
3. 流程: 思维导图 → PRD文档 → 功能清单 → 高保真原型 → 验证报告
```

详见 [产品原型工作流](file:///Users/baize/Downloads/FuloMa/产品原型工作流/产品原型自动化生成工作流_迭代版.md)

### 8.4 文档规范管理

所有文档操作遵循 `业务文档/文档管理规范.md`：

- **版本控制**: 主版本号.次版本号 (`vX.Y`)
- **日期格式**: `YYYY-MM-DD` / `YYYY.MM.DD`
- **命名**: 中文下划线分隔，不含空格
- **审查**: 作者 → 审核人 → 批准人

---

## 9. AI Skills 体系

项目内置 **45 个 AI Skills**，按领域分类：

### 9.1 原型开发类 (8个)

| Skill | 功能 |
|-------|------|
| `prototype-project-manager` | 原型项目管理、需求追踪、版本控制 |
| `prototype-deep-validator` | 深度验证原型功能完整性、交互体验 |
| `prototype-testing` | Playwright自动化测试、截图对比 |
| `prototype-to-prd` | 从HTML原型逆向提取PRD文档 |
| `prototype-ui-tester` | UI/UX界面和交互测试 |
| `prd` | 生成PRD需求文档 |
| `prd-document` | 专业PRD文档生成 |
| `prd-prototype-generator` | PRD到原型的自动生成 |

### 9.2 文档管理类 (3个)

| Skill | 功能 |
|-------|------|
| `doc-change-sop` | 文档变更标准操作流程 (3阶段检查表) |
| `doc-health-checker` | 文档系统健康检查 (6维度诊断, 160分制) |
| `pre-check-diagnosis` | 变更前风险诊断 (5步检测流程) |

### 9.3 工程开发类 (5个)

| Skill | 功能 |
|-------|------|
| `frontend-design` | 前端设计指导 |
| `fullstack-developer` | 全栈开发指导 |
| `skill-creator` | 创建新Skill |
| `mcp-builder` | MCP Server开发 |
| `test-driven-development` | TDD开发指导 |

### 9.4 第三方高级 Skills (custom/)

| Skill Group | 来源 | 内容 |
|-------------|------|------|
| `superpowers/` | Superpowers | 并行Agent、代码审查、调试、规划 |
| `agent-skills/` | Vercel | React最佳实践、组合模式、View Transitions |
| `chart-visualization-skills/` | AntV | G2图表生成、G6图形生成 |

---

## 10. 产品原型工作流

### 10.1 自动化工作流架构

```
┌─────────────────┐
│  思维导图(MD)   │  ← 用户输入（唯一输入）
└────────┬────────┘
         │ AI 产品分析师
         ▼
┌─────────────────┐
│  PRD 文档        │  ← 结构化需求文档
└────────┬────────┘
         │ AI UX设计师
         ▼
┌─────────────────┐
│  功能清单矩阵    │  ← 模块×页面×状态
└────────┬────────┘
         │ AI 前端工程师
         ▼
┌─────────────────┐
│  高保真HTML原型  │  ← 完整的可交互原型
└────────┬────────┘
         │ AI QA工程师
         ▼
┌─────────────────┐
│  验证报告        │  ← 质量评估 + 问题清单
└─────────────────┘
```

### 10.2 五角色协作

| 角色 | 职责 | 工作阶段 |
|------|------|---------|
| **产品分析师** | 解析思维导图、生成 PRD | 阶段 1-2 |
| **UX 设计师** | 设计交互流程、定义组件规范 | 阶段 3-4 |
| **前端工程师** | 生成原型代码、实现交互逻辑 | 阶段 4 |
| **QA 工程师** | 执行验证测试、生成测试报告 | 阶段 5-6 |
| **项目经理** | 协调资源、监控进度、质量把控 | 全流程 |

---

## 附录

### A. 平台端 (admin) 完整菜单结构（J1-J5 业务闭环）

```
工作台 (dashboard)
├── 供应链管理 (J1准入)
│   ├── 供应商管理 → suppliers.html
│   ├── 商品列表 → product-list.html
│   ├── API商品 → product-api.html
│   ├── 商品审核 → product-audit.html
│   ├── 商品销售 → product-sales.html
│   ├── 供应商关联 → product-supplier-link.html
│   ├── 订单管理 → order-management.html
│   └── 分类管理 → product-category.html
├── 商城运营
│   ├── 商品管理 → mall-products.html
│   ├── 订单管理 → mall-orders.html
│   ├── 用户管理 → user-management.html
│   ├── 首页配置 → mall-home-config.html
│   └── 活动管理 → mall-promotion.html
├── 支付管理
│   ├── 路由总台 → payment-routing.html
│   ├── 支付方式 → payment-methods.html
│   ├── 支付渠道 → payment-channels.html
│   └── 支付风控 → payment-risk.html
├── 交易与订单 (J3履约)
│   ├── 订单管理 → order-monitor.html
│   ├── 分配日志 → allocation-log.html
│   ├── 履约监控 → fulfillment-monitor.html
│   └── 分配规则 → allocation-rule-list.html
├── 结算与财务 (J4清算)
│   ├── 对账管理 → reconciliation.html
│   ├── 结算管理 → settlements.html
│   ├── 佣金管理 → commission-management.html
│   └── 财务报表 → financial-reports.html
├── 风控与安全 (J5售后)
│   ├── 熔断机制 → circuit-breaker.html
│   ├── 健康评分 → health-score-rules.html
│   └── 系统日志 → operation-log.html
└── 系统配置
    ├── 全球化配置 → globalization-config.html
    ├── 业务参数 → params.html
    ├── 通知管理 → notification.html
    └── 属性字典 → attribute-dictionary.html
```

### B. 规范文档索引

| 优先级 | 文档 | 版本 | 用途 |
|--------|------|------|------|
| P0 | UI页面设计规范 | v3.0 | Design Token、布局架构 |
| P0 | CSS样式架构规范 | v1.0 | 样式分层规则 |
| P0 | 组件库规范 | v2.0 | 24 Section组件库API定义 |
| P1 | 页面模板样式规范 | v3.0 | 8大类HTML/CSS模板 |
| P1 | 交互设计规范 | v2.0 | 状态机、动效、反馈 |
| P2 | 技术规范文档 | v2.0 | 全栈架构、API规范 |
| P2 | 原型代码规范 | v3.0 | HTML/CSS/JS编码标准 |
| P3 | 全局参数字典 | v2.0 | 枚举值、错误码 |

### C. 关键业务术语表

| 术语 | 英文 | 定义 |
|------|------|------|
| SPU | Standard Product Unit | 标准产品单位 (如: 腾讯视频VIP) |
| SKU | Stock Keeping Unit | 库存量单位 (如: 月卡/季卡/年卡) |
| B2B2C | Business to Business to Consumer | 企业对企业的消费者模式 |
| 履约 | Fulfillment | 订单交付执行的完整过程 |
| 熔断 | Circuit Breaker | 故障保护机制，防止扩散 |
| 路由 | Routing | 供应商/支付渠道最优路径选择 |
| 授信额度 | Credit Limit | 分销商赊购最大金额 |
| 卡密 | Voucher Code | 数字商品兑换凭证 |

---

> **Wiki 生成说明**: 本文档基于仓库文件系统自动分析生成，覆盖项目顶层目录、业务文档体系 (10层)、原型系统 (180+页面)、AI Skills (45个)、技术方案和生产环境架构。文档版本跟随仓库迭代更新。