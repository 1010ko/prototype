/**
 * FuloMax 侧边栏配置文件 - prototype-v2026.05.13 (v2.0重构版)
 * 基于业务闭环导向设计（J1-J5），遵循"先列表后详情"原则
 *
 * 核心原则：列表-详情层级化
 * - 一级菜单 = 业务领域（闭环）
 * - 二级菜单 = 列表页或功能集合
 * - 详情页/子操作页不显示在侧边栏中（从列表点击进入）
 *
 * v2.0变更说明：
 * - 区域代理端从"管理者角色"重定位为"经营者角色"
 * - 移除分销管理、商品采购等管理类功能
 * - 聚焦数据查看和财务管理核心场景
 */

// 平台端侧边栏（基于功能矩阵）
const adminSidebarHTML = `
<nav class="sidebar-menu">
    <a href="dashboard.html" class="menu-item" data-page="dashboard"><i class="fas fa-tachometer-alt"></i><span>工作台</span></a>

    <!-- ========== 供应链管理 ========== -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)">
            <span>供应链管理</span>
            <i class="fas fa-chevron-down menu-group-arrow"></i>
        </div>
        <div class="menu-group-items">
            <a href="suppliers.html" class="menu-item" data-page="suppliers"><i class="fas fa-building"></i><span>供应商管理</span></a>
            <a href="product-list.html" class="menu-item" data-page="product-list"><i class="fas fa-box"></i><span>商品列表</span></a>
            <a href="product-api.html" class="menu-item" data-page="product-api"><i class="fas fa-plug"></i><span>API商品</span></a>
            <a href="product-audit.html" class="menu-item" data-page="product-audit"><i class="fas fa-clipboard-check"></i><span>商品审核</span></a>
            <a href="product-sales.html" class="menu-item" data-page="product-sales"><i class="fas fa-chart-line"></i><span>商品销售</span></a>
            <a href="product-supplier-link.html" class="menu-item" data-page="product-supplier-link"><i class="fas fa-link"></i><span>供应商关联</span></a>
            <a href="order-management.html" class="menu-item" data-page="order-management"><i class="fas fa-file-invoice"></i><span>订单管理</span></a>
            <a href="product-category.html" class="menu-item" data-page="product-category"><i class="fas fa-folder"></i><span>分类管理</span></a>
            <a href="globalization-config.html" class="menu-item" data-page="globalization-config"><i class="fas fa-globe-americas"></i><span>全球化配置</span></a>
            <a href="supplier-circuit-breaker.html" class="menu-item" data-page="supplier-circuit-breaker"><i class="fas fa-plug-circle-xmark"></i><span>供应商熔断机制</span></a>
        </div>
    </div>

    <!-- ========== 商城运营 ========== -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)">
            <span>商城运营</span>
            <i class="fas fa-chevron-down menu-group-arrow"></i>
        </div>
        <div class="menu-group-items">
            <a href="mall-products.html" class="menu-item" data-page="mall-products"><i class="fas fa-shopping-bag"></i><span>商品管理</span></a>
            <a href="mall-orders.html" class="menu-item" data-page="mall-orders"><i class="fas fa-file-invoice-dollar"></i><span>订单管理</span></a>
            <a href="user-management.html" class="menu-item" data-page="user-management"><i class="fas fa-users"></i><span>用户管理</span></a>
            <a href="mall-home-config.html" class="menu-item" data-page="mall-home-config"><i class="fas fa-home"></i><span>首页配置</span></a>
            <a href="mall-decoration.html" class="menu-item" data-page="mall-decoration"><i class="fas fa-magic"></i><span>商城装修</span></a>
            <a href="mall-promotion.html" class="menu-item" data-page="mall-promotion"><i class="fas fa-ticket-alt"></i><span>优惠券</span></a>
            <a href="website-overview.html" class="menu-item" data-page="website-overview"><i class="fas fa-globe"></i><span>网站概况</span></a>
        </div>
    </div>

    <!-- ========== 投放管理 ========== -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)">
            <span>投放管理</span>
            <i class="fas fa-chevron-down menu-group-arrow"></i>
        </div>
        <div class="menu-group-items">
            <a href="promotion-campaigns.html" class="menu-item" data-page="promotion-campaigns"><i class="fas fa-bullhorn"></i><span>推广活动</span></a>
            <a href="ads-domains.html" class="menu-item" data-page="ads-domains"><i class="fas fa-globe"></i><span>域名配置</span></a>
            <a href="ads-templates.html" class="menu-item" data-page="ads-templates"><i class="fas fa-file-alt"></i><span>投放模版</span></a>
            <a href="ads-tracking-links.html" class="menu-item" data-page="ads-tracking-links"><i class="fas fa-link"></i><span>投放链接</span></a>
        </div>
    </div>

    <!-- ========== 商户管理 ========== -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)">
            <span>商户管理</span>
            <i class="fas fa-chevron-down menu-group-arrow"></i>
        </div>
        <div class="menu-group-items">
            <a href="merchant-management.html" class="menu-item" data-page="merchant-management"><i class="fas fa-store"></i><span>商户列表</span></a>
            <a href="merchant-product-auth.html" class="menu-item" data-page="merchant-product-auth"><i class="fas fa-check-double"></i><span>商品授权</span></a>
            <a href="merchant-orders.html" class="menu-item" data-page="merchant-orders"><i class="fas fa-file-invoice"></i><span>商户订单</span></a>
            <a href="recharge-management.html" class="menu-item" data-page="recharge-management"><i class="fas fa-wallet"></i><span>充值管理</span></a>
        </div>
    </div>

    <!-- ========== 经营方管理 ========== -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)">
            <span>经营方管理</span>
            <i class="fas fa-chevron-down menu-group-arrow"></i>
        </div>
        <div class="menu-group-items">
            <a href="product-auth-overview.html" class="menu-item" data-page="product-auth-overview"><i class="fas fa-check-circle"></i><span>商品授权</span></a>
            <a href="agent-management.html" class="menu-item" data-page="agent-management"><i class="fas fa-globe"></i><span>区域代理管理</span></a>
            <a href="distributor-management.html" class="menu-item" data-page="distributor-management"><i class="fas fa-store"></i><span>分销商管理</span></a>
            <a href="distributor-order-management.html" class="menu-item" data-page="distributor-order-management"><i class="fas fa-file-invoice-dollar"></i><span>分销订单管理</span></a>
            <a href="distributor-recharge.html" class="menu-item" data-page="distributor-recharge"><i class="fas fa-wallet"></i><span>分销商充值管理</span></a>
            <a href="distributor-purchase-orders.html" class="menu-item" data-page="distributor-purchase-orders"><i class="fas fa-shopping-cart"></i><span>分销商采购订单</span></a>
            <a href="operator-settlements.html" class="menu-item" data-page="operator-settlements"><i class="fas fa-file-invoice-dollar"></i><span>经营方结算管理</span></a>
            <a href="distributor-levels.html" class="menu-item" data-page="distributor-levels"><i class="fas fa-layer-group"></i><span>分销商等级设置</span></a>
            <a href="agent-levels.html" class="menu-item" data-page="agent-levels"><i class="fas fa-map-marked-alt"></i><span>区域代理等级设置</span></a>
            <a href="customer-management.html" class="menu-item" data-page="customer-management"><i class="fas fa-users"></i><span>客户管理</span></a>
            <a href="commission-management.html" class="menu-item" data-page="commission-management"><i class="fas fa-hand-holding-usd"></i><span>佣金管理</span></a>
        </div>
    </div>

    <!-- ========== 支付管理 ========== -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)">
            <span>支付管理</span>
            <i class="fas fa-chevron-down menu-group-arrow"></i>
        </div>
        <div class="menu-group-items">
            <a href="payment-routing.html" class="menu-item" data-page="payment-routing"><i class="fas fa-route"></i><span>路由总台</span></a>
            <a href="payment-methods.html" class="menu-item" data-page="payment-methods"><i class="fas fa-credit-card"></i><span>支付方式</span></a>
            <a href="payment-channels.html" class="menu-item" data-page="payment-channels"><i class="fas fa-exchange-alt"></i><span>支付渠道</span></a>
            <a href="payment-promotions.html" class="menu-item" data-page="payment-promotions"><i class="fas fa-gift"></i><span>支付活动</span></a>
            <a href="payment-risk.html" class="menu-item" data-page="payment-risk"><i class="fas fa-shield-alt"></i><span>支付风控</span></a>
            <a href="routing-monitor.html" class="menu-item" data-page="routing-monitor"><i class="fas fa-satellite-dish"></i><span>路由监控</span></a>
            <a href="payment-reconciliation.html" class="menu-item" data-page="payment-reconciliation"><i class="fas fa-file-invoice-dollar"></i><span>支付渠道对账</span></a>
        </div>
    </div>

    <!-- ========== 交易与订单 ========== -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)">
            <span>交易与订单</span>
            <i class="fas fa-chevron-down menu-group-arrow"></i>
        </div>
        <div class="menu-group-items">
            <a href="order-monitor.html" class="menu-item" data-page="order-monitor"><i class="fas fa-eye"></i><span>订单管理</span></a>
            <a href="allocation-log.html" class="menu-item" data-page="allocation-log"><i class="fas fa-history"></i><span>分配日志</span></a>
            <a href="distribution-log.html" class="menu-item" data-page="distribution-log"><i class="fas fa-code-branch"></i><span>分销日志</span></a>
            <a href="allocation-rule-list.html" class="menu-item" data-page="allocation-rule-list"><i class="fas fa-random"></i><span>分配规则管理</span></a>
            <a href="distribution-rules.html" class="menu-item" data-page="distribution-rules"><i class="fas fa-gavel"></i><span>分销规则管理</span></a>
            <a href="inventory-management.html" class="menu-item" data-page="inventory-management"><i class="fas fa-warehouse"></i><span>库存管理</span></a>
            <a href="fulfillment-monitor.html" class="menu-item" data-page="fulfillment-monitor"><i class="fas fa-tasks"></i><span>履约监控</span></a>
            <a href="circuit-breaker.html" class="menu-item" data-page="circuit-breaker"><i class="fas fa-bolt"></i><span>订单熔断机制</span></a>
            <a href="refund-management.html" class="menu-item" data-page="refund-management"><i class="fas fa-undo-alt"></i><span>退款管理</span></a>
        </div>
    </div>

    <!-- ========== 结算与财务 ========== -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)">
            <span>结算与财务</span>
            <i class="fas fa-chevron-down menu-group-arrow"></i>
        </div>
        <div class="menu-group-items">
            <a href="reconciliation.html" class="menu-item" data-page="reconciliation"><i class="fas fa-balance-scale"></i><span>对账管理</span></a>
            <a href="settlements.html" class="menu-item" data-page="settlements"><i class="fas fa-file-invoice-dollar"></i><span>结算管理</span></a>
            <a href="settlement-rules.html" class="menu-item" data-page="settlement-rules"><i class="fas fa-file-invoice"></i><span>结算规则</span></a>
            <a href="financial-reports.html" class="menu-item" data-page="financial-reports"><i class="fas fa-file-invoice"></i><span>财务报表</span></a>
            <a href="digital-report.html" class="menu-item" data-page="digital-report"><i class="fas fa-chart-bar"></i><span>数字报表</span></a>
        </div>
    </div>

    <!-- ========== 权限管理 ========== -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)">
            <span>权限管理</span>
            <i class="fas fa-chevron-down menu-group-arrow"></i>
        </div>
        <div class="menu-group-items">
            <a href="roles.html" class="menu-item" data-page="roles"><i class="fas fa-users-cog"></i><span>角色管理</span></a>
            <a href="operators.html" class="menu-item" data-page="operators"><i class="fas fa-user-tie"></i><span>操作员列表</span></a>
            <a href="permissions.html" class="menu-item" data-page="permissions"><i class="fas fa-key"></i><span>权限配置</span></a>
        </div>
    </div>

    <!-- ========== 系统管理 ========== -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)">
            <span>系统管理</span>
            <i class="fas fa-chevron-down menu-group-arrow"></i>
        </div>
        <div class="menu-group-items">
            <a href="notification.html" class="menu-item" data-page="notification"><i class="fas fa-bell"></i><span>通知管理</span></a>
            <a href="params.html" class="menu-item" data-page="params"><i class="fas fa-sliders-h"></i><span>参数管理</span></a>
            <a href="attribute-dictionary.html" class="menu-item" data-page="attribute-dictionary"><i class="fas fa-book"></i><span>属性字典</span></a>
            <a href="tag-library.html" class="menu-item" data-page="tag-library"><i class="fas fa-tags"></i><span>标签库</span></a>
            <a href="material-library.html" class="menu-item" data-page="material-library"><i class="fas fa-photo-film"></i><span>素材库</span></a>
            <a href="operation-log.html" class="menu-item" data-page="operation-log"><i class="fas fa-history"></i><span>操作日志</span></a>
        </div>
    </div>
</nav>`;

// 供应商端侧边栏（J1准入 → J3履约 → J4财务 → J5售后）
const supplierSidebarHTML = `
<nav class="sidebar-menu">
    <a href="dashboard.html" class="menu-item" data-page="dashboard"><i class="fas fa-tachometer-alt"></i><span>工作台</span></a>

    <!-- J1: 商品与库存 -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)">
            <span>商品与库存</span>
            <i class="fas fa-chevron-down menu-group-arrow"></i>
        </div>
        <div class="menu-group-items">
            <a href="products.html" class="menu-item" data-page="products"><i class="fas fa-box"></i><span>商品中心</span></a>
            <a href="inventory.html" class="menu-item" data-page="inventory"><i class="fas fa-warehouse"></i><span>库存管理</span></a>
        </div>
    </div>

    <!-- J3: 履约管理 -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)">
            <span>履约管理</span>
            <i class="fas fa-chevron-down menu-group-arrow"></i>
        </div>
        <div class="menu-group-items">
            <a href="fulfillment.html" class="menu-item" data-page="fulfillment"><i class="fas fa-tasks"></i><span>履约管理</span></a>
        </div>
    </div>

    <!-- J4: 财务管理 -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)">
            <span>财务管理</span>
            <i class="fas fa-chevron-down menu-group-arrow"></i>
        </div>
        <div class="menu-group-items">
            <a href="wallet.html" class="menu-item" data-page="wallet"><i class="fas fa-wallet"></i><span>我的钱包</span></a>
        </div>
    </div>

    <!-- J5: 售后与风控 -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)">
            <span>售后与风控</span>
            <i class="fas fa-chevron-down menu-group-arrow"></i>
        </div>
        <div class="menu-group-items">
            <a href="after-sales.html" class="menu-item" data-page="after-sales"><i class="fas fa-headset"></i><span>售后申请</span></a>
            <a href="refund-management.html" class="menu-item" data-page="refund-management"><i class="fas fa-undo-alt"></i><span>退款处理</span></a>
        </div>
    </div>

    <!-- 账户设置 -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)">
            <span>账户设置</span>
            <i class="fas fa-chevron-down menu-group-arrow"></i>
        </div>
        <div class="menu-group-items">
            <a href="profile-settings.html" class="menu-item" data-page="profile-settings"><i class="fas fa-user-cog"></i><span>基本信息</span></a>
            <a href="operation-log.html" class="menu-item" data-page="operation-log"><i class="fas fa-history"></i><span>操作日志</span></a>
        </div>
    </div>
</nav>`;

// 区域代理端侧边栏 v2.0（经营者角色：数据查看 + 财务管理）
const agentSidebarHTML = `
<nav class="sidebar-menu">
    <a href="dashboard.html" class="menu-item" data-page="dashboard"><i class="fas fa-tachometer-alt"></i><span>工作台</span></a>

    <!-- 订单管理（只读模式） -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)">
            <span>订单管理</span>
            <i class="fas fa-chevron-down menu-group-arrow"></i>
        </div>
        <div class="menu-group-items">
            <a href="orders.html" class="menu-item" data-page="orders"><i class="fas fa-file-invoice-dollar"></i><span>区域订单</span></a>
            <a href="order-report.html" class="menu-item" data-page="order-report"><i class="fas fa-chart-bar"></i><span>数字报表</span></a>
        </div>
    </div>

    <!-- 佣金与结算 -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)">
            <span>佣金与结算</span>
            <i class="fas fa-chevron-down menu-group-arrow"></i>
        </div>
        <div class="menu-group-items">
            <a href="wallet.html" class="menu-item" data-page="wallet"><i class="fas fa-wallet"></i><span>我的钱包</span></a>
        </div>
    </div>

    <!-- 账户设置 -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)">
            <span>账户设置</span>
            <i class="fas fa-chevron-down menu-group-arrow"></i>
        </div>
        <div class="menu-group-items">
            <a href="account-settings.html" class="menu-item" data-page="account-settings"><i class="fas fa-user-cog"></i><span>账号信息</span></a>
        </div>
    </div>
</nav>`;

// 分销商端侧边栏 v2.0（6模块：M0工作台→M1商品→M2资源→M3财务→M4通知→M5账户）
const distributorSidebarHTML = `
<nav class="sidebar-menu">
    <!-- M0: 工作台 -->
    <div class="menu-group">
        <div class="menu-group-items">
            <a href="dashboard.html" class="menu-item" data-page="dashboard">
                <i class="fas fa-tachometer-alt"></i><span>工作台</span></a>
        </div>
    </div>

    <!-- M1: 商品资源库 -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)">
            <span>商品资源库</span>
            <i class="fas fa-chevron-down menu-group-arrow"></i>
        </div>
        <div class="menu-group-items">
            <a href="purchase-center.html" class="menu-item" data-page="purchase-center">
                <i class="fas fa-shopping-cart"></i><span>采购中心</span></a>
            <a href="purchase-order.html" class="menu-item" data-page="purchase-order">
                <i class="fas fa-file-invoice-dollar"></i><span>采购订单</span></a>
            <a href="benefit-distribution.html" class="menu-item" data-page="benefit-distribution">
                <i class="fas fa-gift"></i><span>发放平台</span></a>
            <a href="benefit-management.html" class="menu-item" data-page="benefit-management">
                <i class="fas fa-clipboard-list"></i><span>发放管理</span></a>
            <a href="customers.html" class="menu-item" data-page="customers">
                <i class="fas fa-users"></i><span>客户管理</span></a>
        </div>
    </div>

    <!-- M2: 分销资源库 -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)">
            <span>分销资源库</span>
            <i class="fas fa-chevron-down menu-group-arrow"></i>
        </div>
        <div class="menu-group-items">
            <a href="authorized-products.html" class="menu-item" data-page="authorized-products">
                <i class="fas fa-certificate"></i><span>商品中心</span></a>
            <a href="distribution-platform.html" class="menu-item" data-page="distribution-platform">
                <i class="fas fa-bullhorn"></i><span>分销平台</span></a>
            <a href="activity-management.html" class="menu-item" data-page="activity-management">
                <i class="fas fa-calendar-star"></i><span>活动管理</span></a>
            <a href="orders.html" class="menu-item" data-page="orders">
                <i class="fas fa-file-invoice"></i><span>订单列表</span></a>
            <a href="distribution-users.html" class="menu-item" data-page="distribution-users">
                <i class="fas fa-user-friends"></i><span>用户列表</span></a>
        </div>
    </div>

    <!-- M3: 财务与结算 -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)">
            <span>财务与结算</span>
            <i class="fas fa-chevron-down menu-group-arrow"></i>
        </div>
        <div class="menu-group-items">
            <a href="settlements.html" class="menu-item" data-page="settlements">
                <i class="fas fa-wallet"></i><span>我的钱包</span></a>
            <a href="commission-details.html" class="menu-item" data-page="commission-details">
                <i class="fas fa-hand-holding-usd"></i><span>佣金明细</span></a>
        </div>
    </div>

    <!-- M4: 通知管理 -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)">
            <span>通知管理</span>
            <i class="fas fa-chevron-down menu-group-arrow"></i>
        </div>
        <div class="menu-group-items">
            <a href="notification.html" class="menu-item" data-page="notification">
                <i class="fas fa-bell"></i><span>通知列表</span></a>
        </div>
    </div>

    <!-- M5: 账户管理 -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)">
            <span>账户管理</span>
            <i class="fas fa-chevron-down menu-group-arrow"></i>
        </div>
        <div class="menu-group-items">
            <a href="profile.html" class="menu-item" data-page="profile">
                <i class="fas fa-user-circle"></i><span>企业信息</span></a>
            <a href="operation-log.html" class="menu-item" data-page="operation-log"><i class="fas fa-history"></i><span>操作日志</span></a>
        </div>
    </div>
</nav>`;

const merchantSidebarHTML = `
<nav class="sidebar-menu">
    <a href="dashboard.html" class="menu-item" data-page="dashboard"><i class="fas fa-tachometer-alt"></i><span>工作台</span></a>

    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)">
            <span>商品管理</span>
            <i class="fas fa-chevron-down menu-group-arrow"></i>
        </div>
        <div class="menu-group-items">
            <a href="products.html" class="menu-item" data-page="products"><i class="fas fa-box"></i><span>商品列表</span></a>
        </div>
    </div>

    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)">
            <span>订单管理</span>
            <i class="fas fa-chevron-down menu-group-arrow"></i>
        </div>
        <div class="menu-group-items">
            <a href="orders.html" class="menu-item" data-page="orders"><i class="fas fa-file-invoice"></i><span>订单列表</span></a>
        </div>
    </div>

    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)">
            <span>账号管理</span>
            <i class="fas fa-chevron-down menu-group-arrow"></i>
        </div>
        <div class="menu-group-items">
            <a href="account.html" class="menu-item" data-page="account"><i class="fas fa-wallet"></i><span>账户总览</span></a>
        </div>
    </div>

    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)">
            <span>财务管理</span>
            <i class="fas fa-chevron-down menu-group-arrow"></i>
        </div>
        <div class="menu-group-items">
            <a href="reconciliation.html" class="menu-item" data-page="reconciliation"><i class="fas fa-balance-scale"></i><span>对账单</span></a>
        </div>
    </div>

    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)">
            <span>权限管理</span>
            <i class="fas fa-chevron-down menu-group-arrow"></i>
        </div>
        <div class="menu-group-items">
            <a href="roles.html" class="menu-item" data-page="roles"><i class="fas fa-users-cog"></i><span>角色管理</span></a>
            <a href="operators.html" class="menu-item" data-page="operators"><i class="fas fa-user-tie"></i><span>操作员列表</span></a>
            <a href="operations-log.html" class="menu-item" data-page="operations-log"><i class="fas fa-history"></i><span>操作日志</span></a>
        </div>
    </div>
</nav>`;

function toggleMenuGroup(titleEl) {
    const group = titleEl.closest('.menu-group');
    const items = group.querySelector('.menu-group-items');
    const arrow = titleEl.querySelector('.menu-group-arrow');
    items.classList.toggle('open');
    arrow.classList.toggle('collapsed');
}

function getCurrentRole() {
    const path = location.pathname;
    if (path.includes('/admin/')) return 'admin';
    if (path.includes('/supplier/')) return 'supplier';
    if (path.includes('/distributor/')) return 'distributor';
    if (path.includes('/agent/')) return 'agent';
    if (path.includes('/merchant/')) return 'merchant';
    return null;
}

function initSidebar() {
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
        sidebar.className = 'sidebar';
        const role = getCurrentRole();
        let sidebarHTML = '';
        switch (role) {
            case 'admin': sidebarHTML = adminSidebarHTML; break;
            case 'supplier': sidebarHTML = supplierSidebarHTML; break;
            case 'agent': sidebarHTML = agentSidebarHTML; break;
            case 'distributor': sidebarHTML = distributorSidebarHTML; break;
            case 'merchant': sidebarHTML = merchantSidebarHTML; break;
            default: sidebarHTML = adminSidebarHTML;
        }
        sidebar.innerHTML = sidebarHTML;
        let currentPage = window.location.pathname.split('/').pop().replace('.html', '');
        const activeItem = sidebar.querySelector(`[data-page="${currentPage}"]`);
        if (activeItem) {
            activeItem.classList.add('active');
            const menuGroup = activeItem.closest('.menu-group');
            if (menuGroup) {
                const items = menuGroup.querySelector('.menu-group-items');
                if (items) items.classList.add('open');
            }
        }
    }
}

document.addEventListener('DOMContentLoaded', function() {
    initSidebar();
});