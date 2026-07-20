/**
 * FuloMax 侧边栏配置文件 - prototype-v2026.05.13 (v3.0重构版)
 * 基于业务闭环导向设计（J1-J5），遵循"先列表后详情"原则
 *
 * 核心原则：列表-详情层级化
 * - 一级菜单 = 业务领域（闭环）
 * - 二级菜单 = 列表页或功能集合
 * - 详情页/子操作页不显示在侧边栏中（从列表点击进入）
 *
 * v3.0重构版（按端集中规划，平台端14模块+企业端7模块）
 */

// 平台端侧边栏（14模块）
const adminSidebarHTML = `
<nav class="sidebar-menu">
    <a href="dashboard.html" class="menu-item" data-page="dashboard"><i class="fas fa-tachometer-alt"></i><span>工作台</span></a>

    <!-- ========== 供应商管理 ========== -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)"><span>供应商管理</span><i class="fas fa-chevron-down menu-group-arrow"></i></div>
        <div class="menu-group-items">
            <a href="suppliers.html" class="menu-item" data-page="suppliers"><i class="fas fa-building"></i><span>供应商管理</span><span style="margin-left:auto;font-size:9px;padding:0 5px;border-radius:8px;background:#EDE9FE;color:#6D28D9;font-weight:700;">已裁决</span></a>
            <a href="supply-catalog.html" class="menu-item" data-page="supply-catalog"><i class="fas fa-boxes-stacked"></i><span>供货目录</span></a>
            <a href="supply-mapping.html" class="menu-item" data-page="supply-mapping"><i class="fas fa-project-diagram"></i><span>供货映射</span></a>
            <a href="product-audit.html" class="menu-item" data-page="product-audit"><i class="fas fa-clipboard-check"></i><span>供货变更审核</span><span style="margin-left:auto;font-size:9px;padding:0 5px;border-radius:8px;background:#FEF3C7;color:#92400E;font-weight:700;">未裁决</span></a>
            <a href="supplier-allocation.html" class="menu-item" data-page="supplier-allocation"><i class="fas fa-share"></i><span>供应商分配订单</span></a>
            <a href="fulfillment-monitor.html" class="menu-item" data-page="fulfillment-monitor"><i class="fas fa-tasks"></i><span>供应商履约监控</span></a>
            <a href="supplier-circuit-breaker.html" class="menu-item" data-page="supplier-circuit-breaker"><i class="fas fa-plug-circle-xmark"></i><span>供应商熔断机制</span></a>
        </div>
    </div>

    <!-- ========== 商品管理 ========== -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)"><span>商品管理</span><i class="fas fa-chevron-down menu-group-arrow"></i></div>
        <div class="menu-group-items">
            <a href="product-list.html" class="menu-item" data-page="product-list"><i class="fas fa-box"></i><span>商品列表</span><span style="margin-left:auto;font-size:9px;padding:0 5px;border-radius:8px;background:#DCFCE7;color:#15803D;font-weight:700;">✓完成</span></a>
            <a href="inventory-management.html" class="menu-item" data-page="inventory-management"><i class="fas fa-warehouse"></i><span>商品库存管理</span><span style="margin-left:auto;font-size:9px;padding:0 5px;border-radius:8px;background:#FEF3C7;color:#92400E;font-weight:700;">待定</span></a>
            <a href="product-sales.html" class="menu-item" data-page="product-sales"><i class="fas fa-chart-line"></i><span>商品销售</span><span style="margin-left:auto;font-size:9px;padding:0 5px;border-radius:8px;background:#FEF3C7;color:#92400E;font-weight:700;">待定</span></a>
            <a href="brand-management.html" class="menu-item" data-page="brand-management"><i class="fas fa-tag"></i><span>品牌管理</span><span style="margin-left:auto;font-size:9px;padding:0 5px;border-radius:8px;background:#FEF3C7;color:#92400E;font-weight:700;">待定</span></a>
            <a href="product-category.html" class="menu-item" data-page="product-category"><i class="fas fa-folder"></i><span>分类管理</span><span style="margin-left:auto;font-size:9px;padding:0 5px;border-radius:8px;background:#DCFCE7;color:#15803D;font-weight:700;">✓完成</span></a>
        </div>
    </div>

    <!-- ========== 商城运营 ========== -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)"><span>商城运营</span><i class="fas fa-chevron-down menu-group-arrow"></i></div>
        <div class="menu-group-items">
            <a href="mall-list.html" class="menu-item" data-page="mall-list"><i class="fas fa-bag-shopping"></i><span>商城商品管理</span><span style="margin-left:auto;font-size:9px;padding:0 5px;border-radius:8px;background:#DCFCE7;color:#15803D;font-weight:700;">✓完成</span></a>
            <a href="mall-recharge-orders.html" class="menu-item" data-page="mall-recharge-orders"><i class="fas fa-coins"></i><span>商城充值订单</span><span style="margin-left:auto;font-size:9px;padding:0 5px;border-radius:8px;background:#EDE9FE;color:#6D28D9;font-weight:700;">已裁决</span></a>
            <a href="mall-orders.html" class="menu-item" data-page="mall-orders"><i class="fas fa-file-invoice-dollar"></i><span>商城订单管理</span><span style="margin-left:auto;font-size:9px;padding:0 5px;border-radius:8px;background:#EDE9FE;color:#6D28D9;font-weight:700;">已裁决</span></a>
            <a href="refund-management.html" class="menu-item" data-page="refund-management"><i class="fas fa-gavel"></i><span>商城争议订单</span><span style="margin-left:auto;font-size:9px;padding:0 5px;border-radius:8px;background:#FEF3C7;color:#92400E;font-weight:700;">待定</span></a>
            <a href="user-management.html" class="menu-item" data-page="user-management"><i class="fas fa-users"></i><span>用户管理</span><span style="margin-left:auto;font-size:9px;padding:0 5px;border-radius:8px;background:#EDE9FE;color:#6D28D9;font-weight:700;">已裁决</span></a>
            <a href="tag-library.html" class="menu-item" data-page="tag-library"><i class="fas fa-tags"></i><span>标签库</span><span style="margin-left:auto;font-size:9px;padding:0 5px;border-radius:8px;background:#EDE9FE;color:#6D28D9;font-weight:700;">已裁决</span></a>
            <a href="mall-decoration.html" class="menu-item" data-page="mall-decoration"><i class="fas fa-image"></i><span>首页配置</span><span style="margin-left:auto;font-size:9px;padding:0 5px;border-radius:8px;background:#EDE9FE;color:#6D28D9;font-weight:700;">已裁决</span></a>
            <a href="mall-promotion.html" class="menu-item" data-page="mall-promotion"><i class="fas fa-ticket-alt"></i><span>优惠券</span><span style="margin-left:auto;font-size:9px;padding:0 5px;border-radius:8px;background:#EDE9FE;color:#6D28D9;font-weight:700;">已裁决</span></a>
            <a href="website-overview.html" class="menu-item" data-page="website-overview"><i class="fas fa-globe"></i><span>网站概览</span><span style="margin-left:auto;font-size:9px;padding:0 5px;border-radius:8px;background:#FEF3C7;color:#92400E;font-weight:700;">待定</span></a>
        </div>
    </div>

    <!-- ========== 商户管理 ========== -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)"><span>商户管理</span><i class="fas fa-chevron-down menu-group-arrow"></i></div>
        <div class="menu-group-items">
            <a href="merchant-management.html" class="menu-item" data-page="merchant-management"><i class="fas fa-store"></i><span>商户列表</span></a>
            <a href="merchant-product-auth.html" class="menu-item" data-page="merchant-product-auth"><i class="fas fa-check-double"></i><span>商品授权</span></a>
            <a href="merchant-orders.html" class="menu-item" data-page="merchant-orders"><i class="fas fa-file-invoice"></i><span>商户订单</span></a>
            <a href="recharge-management.html" class="menu-item" data-page="recharge-management"><i class="fas fa-wallet"></i><span>充值管理</span></a>
        </div>
    </div>

    <!-- ========== 企业用户管理 ========== -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)"><span>企业用户管理</span><i class="fas fa-chevron-down menu-group-arrow"></i></div>
        <div class="menu-group-items">
            <a href="product-auth-overview.html" class="menu-item" data-page="product-auth-overview"><i class="fas fa-check-circle"></i><span>商品采购授权</span></a>
            <a href="distributor-management.html" class="menu-item" data-page="distributor-management"><i class="fas fa-building"></i><span>企业用户列表</span></a>
            <a href="distributor-recharge.html" class="menu-item" data-page="distributor-recharge"><i class="fas fa-wallet"></i><span>企业用户充值管理</span></a>
            <a href="distributor-purchase-orders.html" class="menu-item" data-page="distributor-purchase-orders"><i class="fas fa-shopping-cart"></i><span>企业用户采购订单</span></a>
            <a href="customer-management.html" class="menu-item" data-page="customer-management"><i class="fas fa-users"></i><span>客户管理</span></a>
        </div>
    </div>

    <!-- ========== 支付管理 ========== -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)"><span>支付管理</span><i class="fas fa-chevron-down menu-group-arrow"></i></div>
        <div class="menu-group-items">
            <a href="payment-routing.html" class="menu-item" data-page="payment-routing"><i class="fas fa-route"></i><span>路由总台</span><span style="margin-left:auto;font-size:9px;padding:0 5px;border-radius:8px;background:#DCFCE7;color:#15803D;font-weight:700;">✓完成</span></a>
            <a href="routing-monitor.html" class="menu-item" data-page="routing-monitor"><i class="fas fa-satellite-dish"></i><span>路由监控</span></a>
            <a href="payment-methods.html" class="menu-item" data-page="payment-methods"><i class="fas fa-credit-card"></i><span>支付方式</span><span style="margin-left:auto;font-size:9px;padding:0 5px;border-radius:8px;background:#DCFCE7;color:#15803D;font-weight:700;">✓完成</span></a>
            <a href="payment-channels.html" class="menu-item" data-page="payment-channels"><i class="fas fa-exchange-alt"></i><span>支付渠道</span><span style="margin-left:auto;font-size:9px;padding:0 5px;border-radius:8px;background:#DCFCE7;color:#15803D;font-weight:700;">✓完成</span></a>
            <a href="payment-reconciliation.html" class="menu-item" data-page="payment-reconciliation"><i class="fas fa-file-invoice-dollar"></i><span>支付渠道对账</span></a>
            <a href="payment-promotions.html" class="menu-item" data-page="payment-promotions"><i class="fas fa-gift"></i><span>支付活动</span></a>
            <a href="payment-risk.html" class="menu-item" data-page="payment-risk"><i class="fas fa-shield-alt"></i><span>支付风控</span></a>
        </div>
    </div>

    <!-- ========== 订单风控 ========== -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)"><span>订单风控</span><i class="fas fa-chevron-down menu-group-arrow"></i></div>
        <div class="menu-group-items">
            <a href="order-management.html" class="menu-item" data-page="order-management"><i class="fas fa-file-invoice"></i><span>订单管理</span></a>
            <a href="refund-monitor.html" class="menu-item" data-page="refund-monitor"><i class="fas fa-undo-alt"></i><span>退款监控</span></a>
            <a href="allocation-log.html" class="menu-item" data-page="allocation-log"><i class="fas fa-history"></i><span>分配日志</span></a>
            <a href="allocation-rule-list.html" class="menu-item" data-page="allocation-rule-list"><i class="fas fa-random"></i><span>分配规则</span></a>
        </div>
    </div>

    <!-- ========== 财务管理 ========== -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)"><span>财务管理</span><i class="fas fa-chevron-down menu-group-arrow"></i></div>
        <div class="menu-group-items">
            <a href="reconciliation.html" class="menu-item" data-page="reconciliation"><i class="fas fa-balance-scale"></i><span>供应商结算对账</span></a>
            <a href="settlements.html" class="menu-item" data-page="settlements"><i class="fas fa-file-invoice-dollar"></i><span>供应商结算</span></a>
            <a href="settlement-rules.html" class="menu-item" data-page="settlement-rules"><i class="fas fa-file-invoice"></i><span>结算规则</span></a>
        </div>
    </div>

    <!-- ========== 统计 ========== -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)"><span>统计</span><i class="fas fa-chevron-down menu-group-arrow"></i></div>
        <div class="menu-group-items">
            <a href="digital-report.html" class="menu-item" data-page="digital-report"><i class="fas fa-chart-bar"></i><span>数字报表</span></a>
        </div>
    </div>

    <!-- ========== 投放管理 ========== -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)"><span>投放管理</span><i class="fas fa-chevron-down menu-group-arrow"></i></div>
        <div class="menu-group-items">
            <a href="ads-overview-new.html" class="menu-item" data-page="ads-overview-new"><i class="fas fa-chart-line"></i><span>投放概览</span></a>
            <a href="ads-channels-new.html" class="menu-item" data-page="ads-channels-new"><i class="fas fa-project-diagram"></i><span>渠道管理</span></a>
            <a href="ads-domains.html" class="menu-item" data-page="ads-domains"><i class="fas fa-globe"></i><span>域名配置</span></a>
            <a href="ads-tracking-links-new.html" class="menu-item" data-page="ads-tracking-links-new"><i class="fas fa-link"></i><span>投放链接</span></a>
        </div>
    </div>

    <!-- ========== 权限管理 ========== -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)"><span>权限管理</span><i class="fas fa-chevron-down menu-group-arrow"></i></div>
        <div class="menu-group-items">
            <a href="roles.html" class="menu-item" data-page="roles"><i class="fas fa-users-cog"></i><span>角色管理</span></a>
            <a href="operators.html" class="menu-item" data-page="operators"><i class="fas fa-user-tie"></i><span>操作员列表</span></a>
        </div>
    </div>

    <!-- ========== 系统管理 ========== -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)"><span>系统管理</span><i class="fas fa-chevron-down menu-group-arrow"></i></div>
        <div class="menu-group-items">
            <a href="notification.html" class="menu-item" data-page="notification"><i class="fas fa-bell"></i><span>通知管理</span></a>
            <a href="operation-log.html" class="menu-item" data-page="operation-log"><i class="fas fa-history"></i><span>操作日志</span></a>
            <a href="params.html" class="menu-item" data-page="params"><i class="fas fa-sliders-h"></i><span>系统参数</span></a>
            <a href="globalization-config.html" class="menu-item" data-page="globalization-config"><i class="fas fa-globe-americas"></i><span>全球化配置</span><span style="margin-left:auto;font-size:9px;padding:0 5px;border-radius:8px;background:#DCFCE7;color:#15803D;font-weight:700;">✓完成</span></a>
            <a href="upload-policy.html" class="menu-item" data-page="upload-policy"><i class="fas fa-cloud-upload-alt"></i><span>上传策略</span><span style="margin-left:auto;font-size:9px;padding:0 5px;border-radius:8px;background:#DCFCE7;color:#15803D;font-weight:700;">✓完成</span></a>
            <a href="storage-provider.html" class="menu-item" data-page="storage-provider"><i class="fas fa-database"></i><span>存储供应商</span><span style="margin-left:auto;font-size:9px;padding:0 5px;border-radius:8px;background:#DCFCE7;color:#15803D;font-weight:700;">✓完成</span></a>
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
            <a href="products.html" class="menu-item" data-page="products"><i class="fas fa-box"></i><span>我的供货项</span></a>
            <a href="inventory.html" class="menu-item" data-page="inventory"><i class="fas fa-warehouse"></i><span>库存管理</span></a>
        </div>
    </div>

    <!-- J2: 订单管理 -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)">
            <span>订单管理</span>
            <i class="fas fa-chevron-down menu-group-arrow"></i>
        </div>
        <div class="menu-group-items">
            <a href="orders.html" class="menu-item" data-page="orders"><i class="fas fa-file-invoice"></i><span>订单管理</span></a>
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
            <a href="circuit-breaker.html" class="menu-item" data-page="circuit-breaker"><i class="fas fa-bolt"></i><span>熔断状态</span></a>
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
            <a href="settlements.html" class="menu-item" data-page="settlements"><i class="fas fa-file-invoice-dollar"></i><span>结算管理</span></a>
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
            <a href="notification.html" class="menu-item" data-page="notification"><i class="fas fa-bell"></i><span>通知管理</span></a>
            <a href="operation-log.html" class="menu-item" data-page="operation-log"><i class="fas fa-history"></i><span>操作日志</span></a>
        </div>
    </div>
</nav>`;

// 企业端侧边栏（7模块）
const enterpriseSidebarHTML = `
<nav class="sidebar-menu">
    <!-- 采购管理 -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)"><span>采购管理</span><i class="fas fa-chevron-down menu-group-arrow"></i></div>
        <div class="menu-group-items">
            <a href="purchase-center.html" class="menu-item" data-page="purchase-center"><i class="fas fa-shopping-cart"></i><span>采购中心</span></a>
            <a href="purchase-order.html" class="menu-item" data-page="purchase-order"><i class="fas fa-file-invoice-dollar"></i><span>采购订单</span></a>
        </div>
    </div>

    <!-- 客户管理 -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)"><span>客户管理</span><i class="fas fa-chevron-down menu-group-arrow"></i></div>
        <div class="menu-group-items">
            <a href="customers.html" class="menu-item" data-page="customers"><i class="fas fa-users"></i><span>客户管理</span></a>
        </div>
    </div>

    <!-- 发放工具 -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)"><span>发放工具</span><i class="fas fa-chevron-down menu-group-arrow"></i></div>
        <div class="menu-group-items">
            <a href="balance-gift.html" class="menu-item" data-page="balance-gift"><i class="fas fa-coins"></i><span>余额发放</span></a>
            <a href="product-distribution.html" class="menu-item" data-page="product-distribution"><i class="fas fa-gift"></i><span>商品发放</span></a>
            <a href="email-distribution.html" class="menu-item" data-page="email-distribution"><i class="fas fa-envelope"></i><span>邮箱发放</span></a>
            <a href="lottery-blindbox.html" class="menu-item" data-page="lottery-blindbox"><i class="fas fa-box"></i><span>盲盒抽奖</span></a>
            <a href="lottery-wheel.html" class="menu-item" data-page="lottery-wheel"><i class="fas fa-circle-notch"></i><span>大转盘抽奖</span></a>
            <a href="lottery-egg.html" class="menu-item" data-page="lottery-egg"><i class="fas fa-egg"></i><span>砸金蛋抽奖</span></a>
            <a href="lottery-grid.html" class="menu-item" data-page="lottery-grid"><i class="fas fa-th"></i><span>九宫格抽奖</span></a>
        </div>
    </div>

    <!-- 财务管理 -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)"><span>财务管理</span><i class="fas fa-chevron-down menu-group-arrow"></i></div>
        <div class="menu-group-items">
            <a href="wallet-recharge.html" class="menu-item" data-page="wallet-recharge"><i class="fas fa-wallet"></i><span>充值订单</span></a>
        </div>
    </div>

    <!-- 通知管理 -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)"><span>通知管理</span><i class="fas fa-chevron-down menu-group-arrow"></i></div>
        <div class="menu-group-items">
            <a href="notification.html" class="menu-item" data-page="notification"><i class="fas fa-bell"></i><span>通知列表</span></a>
        </div>
    </div>

    <!-- 账号管理 -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)"><span>账号管理</span><i class="fas fa-chevron-down menu-group-arrow"></i></div>
        <div class="menu-group-items">
            <a href="profile.html" class="menu-item" data-page="profile"><i class="fas fa-user-circle"></i><span>企业信息</span></a>
        </div>
    </div>

    <!-- 权限管理 -->
    <div class="menu-group">
        <div class="menu-group-title" onclick="toggleMenuGroup(this)"><span>权限管理</span><i class="fas fa-chevron-down menu-group-arrow"></i></div>
        <div class="menu-group-items">
            <a href="operators.html" class="menu-item" data-page="operators"><i class="fas fa-user-tie"></i><span>操作员管理</span></a>
            <a href="roles.html" class="menu-item" data-page="roles"><i class="fas fa-users-cog"></i><span>角色管理</span></a>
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
            case 'distributor': sidebarHTML = enterpriseSidebarHTML; break;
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