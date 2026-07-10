/**
 * Header增强组件 - 消息/语言切换/用户菜单
 * 使用方式：在页面中引入 <script src="../layout/header-enhanced.js"></script>
 */

(function() {
    'use strict';

    // 当前语言
    let currentLanguage = localStorage.getItem('fulomax_language') || 'zh';

    // 用户角色配置
    const userRoles = {
        admin: {
            name: '管理员',
            avatar: '管',
            role: '平台管理员',
            email: 'admin@fulomax.com',
            phone: '+86 138****8888',
            userId: 'ADM001',
            createTime: '2025-01-15',
            lastLogin: '2026-04-13 10:30:00',
            color: 'linear-gradient(135deg, #667eea, #764ba2)'
        },
        distributor: {
            name: '企业用户',
            avatar: '企',
            role: '企业用户',
            email: 'enterprise@fulomax.com',
            phone: '+86 139****6666',
            userId: 'DIS002',
            createTime: '2025-03-20',
            lastLogin: '2026-04-13 09:45:00',
            color: 'linear-gradient(135deg, #10b981, #056669)'
        },
        supplier: {
            name: '供应商',
            avatar: '供',
            role: '供应商',
            email: 'supplier@fulomax.com',
            phone: '+86 137****9999',
            userId: 'SUP003',
            createTime: '2025-02-10',
            lastLogin: '2026-04-13 11:20:00',
            color: 'linear-gradient(135deg, #f59e0b, #d97706)'
        },
        merchant: {
            name: '商户',
            avatar: '商',
            role: '商户',
            email: 'merchant@fulomax.com',
            phone: '+86 136****7777',
            userId: 'MER004',
            createTime: '2025-04-05',
            lastLogin: '2026-04-13 08:10:00',
            color: 'linear-gradient(135deg, #3b82f6, #1d4ed8)'
        }
    };

    // 获取当前角色（根据URL路径判断）
    function getCurrentRole() {
        const path = window.location.pathname;
        if (path.includes('/admin/')) return 'admin';
        if (path.includes('/distributor/')) return 'distributor';
        if (path.includes('/supplier/')) return 'supplier';
        if (path.includes('/merchant/')) return 'merchant';
        return 'admin';
    }

    // 模拟消息数据
    const mockMessages = [
        { id: 1, title: '新订单通知', content: '您有3个新订单待处理', time: '5分钟前', read: false, icon: 'fa-shopping-cart', type: 'order' },
        { id: 2, title: '系统公告', content: '系统将于今晚22:00进行维护', time: '1小时前', read: false, icon: 'fa-bullhorn', type: 'system' },
        { id: 3, title: '结算提醒', content: '您的结算申请已通过', time: '2小时前', read: true, icon: 'fa-check-circle', type: 'finance' },
        { id: 4, title: '库存预警', content: '商品"iPhone 15 Pro"库存不足', time: '3小时前', read: true, icon: 'fa-exclamation-triangle', type: 'warning' },
        { id: 5, title: '采购订单更新', content: '本月采购订单已更新', time: '昨天', read: true, icon: 'fa-file-invoice', type: 'finance' }
    ];

    // 创建下拉面板样式
    function createStyles() {
        if (document.getElementById('header-enhanced-styles')) return;

        const style = document.createElement('style');
        style.id = 'header-enhanced-styles';
        style.textContent = `
            /* Header增强组件样式 */
            
            /* 下拉面板通用样式 */
            .dropdown-panel {
                position: absolute;
                top: calc(100% + 8px);
                right: 0;
                width: 360px;
                max-height: 480px;
                background: white;
                border-radius: 12px;
                box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12), 0 2px 8px rgba(0, 0, 0, 0.08);
                border: 1px solid #e5e7eb;
                z-index: 1000;
                display: none;
                opacity: 0;
                transform: translateY(-10px);
                transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
                overflow: hidden;
            }

            .dropdown-panel.show {
                display: block;
                opacity: 1;
                transform: translateY(0);
            }

            .dropdown-header {
                padding: 16px 20px;
                border-bottom: 1px solid #f0f0f0;
                display: flex;
                justify-content: space-between;
                align-items: center;
                background: #fafafa;
            }

            .dropdown-title {
                font-size: 15px;
                font-weight: 600;
                color: #111827;
                display: flex;
                align-items: center;
                gap: 8px;
            }

            .dropdown-title i {
                color: #1890ff;
            }

            .dropdown-action {
                font-size: 13px;
                color: #1890ff;
                cursor: pointer;
                text-decoration: none;
                transition: color 0.2s;
            }

            .dropdown-action:hover {
                color: #096dd9;
                text-decoration: underline;
            }

            .dropdown-content {
                max-height: 380px;
                overflow-y: auto;
                padding: 8px 0;
            }

            .dropdown-content::-webkit-scrollbar {
                width: 6px;
            }

            .dropdown-content::-webkit-scrollbar-track {
                background: transparent;
            }

            .dropdown-content::-webkit-scrollbar-thumb {
                background: #d1d5db;
                border-radius: 3px;
            }

            .dropdown-content::-webkit-scrollbar-thumb:hover {
                background: #9ca3af;
            }

            .dropdown-empty {
                text-align: center;
                padding: 40px 20px;
                color: #9ca3af;
            }

            .dropdown-empty i {
                font-size: 48px;
                margin-bottom: 12px;
                opacity: 0.3;
            }

            .dropdown-footer {
                padding: 12px 20px;
                border-top: 1px solid #f0f0f0;
                text-align: center;
                background: #fafafa;
            }

            /* 消息项样式 */
            .message-item {
                padding: 14px 20px;
                cursor: pointer;
                transition: background 0.2s;
                border-left: 3px solid transparent;
                display: flex;
                gap: 12px;
                align-items: flex-start;
            }

            .message-item:hover {
                background: #f9fafb;
            }

            .message-item.unread {
                background: #eff6ff;
                border-left-color: #1890ff;
            }

            .message-icon {
                width: 36px;
                height: 36px;
                border-radius: 10px;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 14px;
                flex-shrink: 0;
                margin-top: 2px;
            }

            .message-icon.order { background: #dbeafe; color: #2563eb; }
            .message-icon.system { background: #fef3c7; color: #d97706; }
            .message-icon.finance { background: #d1fae5; color: #059669; }
            .message-icon.warning { background: #fee2e2; color: #dc2626; }

            .message-content {
                flex: 1;
                min-width: 0;
            }

            .message-title {
                font-size: 14px;
                font-weight: 500;
                color: #111827;
                margin-bottom: 4px;
                line-height: 1.4;
            }

            .message-text {
                font-size: 13px;
                color: #6b7280;
                line-height: 1.4;
                margin-bottom: 4px;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
            }

            .message-time {
                font-size: 12px;
                color: #9ca3af;
            }

            /* 语言选择器 */
            .lang-dropdown-panel {
                position: absolute;
                top: calc(100% + 8px);
                right: 0;
                min-width: 140px;
                background: white;
                border-radius: 10px;
                box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12), 0 2px 8px rgba(0, 0, 0, 0.08);
                border: 1px solid #e5e7eb;
                z-index: 1000;
                display: none;
                opacity: 0;
                transform: translateY(-10px);
                transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
                overflow: hidden;
                padding: 6px;
            }

            .lang-dropdown-panel.show {
                display: block;
                opacity: 1;
                transform: translateY(0);
            }

            .lang-option-item {
                padding: 10px 14px;
                border-radius: 8px;
                cursor: pointer;
                display: flex;
                align-items: center;
                gap: 10px;
                font-size: 14px;
                color: #374151;
                transition: all 0.2s;
            }

            .lang-option-item:hover {
                background: #f3f4f6;
            }

            .lang-option-item.active {
                background: #eff6ff;
                color: #1890ff;
                font-weight: 500;
            }

            .lang-flag {
                font-size: 18px;
            }

            /* 用户菜单 */
            .user-menu-panel {
                position: absolute;
                top: calc(100% + 8px);
                right: 0;
                min-width: 240px;
                background: white;
                border-radius: 12px;
                box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12), 0 2px 8px rgba(0, 0, 0, 0.08);
                border: 1px solid #e5e7eb;
                z-index: 1000;
                display: none;
                opacity: 0;
                transform: translateY(-10px);
                transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
                overflow: hidden;
                padding: 8px 0;
            }

            .user-menu-panel.show {
                display: block;
                opacity: 1;
                transform: translateY(0);
            }

            .user-info-section {
                padding: 16px 20px;
                border-bottom: 1px solid #f0f0f0;
                background: #fafafa;
                display: flex;
                align-items: center;
                gap: 12px;
            }

            .user-menu-avatar {
                width: 44px;
                height: 44px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 16px;
                font-weight: 700;
                color: white;
                flex-shrink: 0;
            }

            .user-menu-details {
                flex: 1;
                min-width: 0;
            }

            .user-menu-name {
                font-size: 14px;
                font-weight: 600;
                color: #111827;
                margin-bottom: 2px;
            }

            .user-menu-role {
                font-size: 12px;
                color: #6b7280;
            }

            .user-menu-divider {
                height: 1px;
                background: #f0f0f0;
                margin: 6px 0;
            }

            .menu-item-link {
                padding: 11px 20px;
                display: flex;
                align-items: center;
                gap: 10px;
                font-size: 14px;
                color: #374151;
                cursor: pointer;
                transition: all 0.2s;
                text-decoration: none;
            }

            .menu-item-link:hover {
                background: #f9fafb;
                color: #1890ff;
            }

            .menu-item-link i {
                width: 18px;
                text-align: center;
                font-size: 15px;
            }

            .menu-item-link.danger {
                color: #dc2626;
            }

            .menu-item-link.danger:hover {
                background: #fef2f2;
                color: #dc2626;
            }

            /* 未读标记 */
            .unread-dot {
                width: 8px;
                height: 8px;
                background: #ef4444;
                border-radius: 50%;
                flex-shrink: 0;
                margin-top: 6px;
            }

            /* 账号信息弹窗样式 */
            .account-info-overlay {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.5);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 10001;
                opacity: 0;
                visibility: hidden;
                transition: all 0.25s ease;
            }

            .account-info-overlay.show {
                opacity: 1;
                visibility: visible;
            }

            .account-info-modal {
                background: white;
                border-radius: 16px;
                width: 480px;
                max-width: 90vw;
                max-height: 85vh;
                overflow-y: auto;
                box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
                animation: accountModalSlide 0.3s ease;
            }

            @keyframes accountModalSlide {
                from {
                    opacity: 0;
                    transform: scale(0.95) translateY(-20px);
                }
                to {
                    opacity: 1;
                    transform: scale(1) translateY(0);
                }
            }

            .account-info-header {
                padding: 24px 28px 20px;
                border-bottom: 1px solid #f0f0f0;
                display: flex;
                align-items: center;
                justify-content: space-between;
            }

            .account-info-header h3 {
                font-size: 18px;
                font-weight: 600;
                color: #111827;
                margin: 0;
                display: flex;
                align-items: center;
                gap: 10px;
            }

            .account-info-header h3 i {
                color: #1890ff;
            }

            .account-info-close {
                width: 32px;
                height: 32px;
                border: none;
                background: #f3f4f6;
                border-radius: 8px;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 16px;
                color: #6b7280;
                transition: all 0.2s;
            }

            .account-info-close:hover {
                background: #e5e7eb;
                color: #111827;
            }

            .account-info-body {
                padding: 24px 28px;
            }

            .account-profile-section {
                display: flex;
                align-items: center;
                gap: 20px;
                padding: 20px;
                background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
                border-radius: 12px;
                margin-bottom: 24px;
            }

            .account-profile-avatar {
                width: 72px;
                height: 72px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 28px;
                font-weight: 700;
                color: white;
                flex-shrink: 0;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            }

            .account-profile-info {
                flex: 1;
            }

            .account-profile-name {
                font-size: 20px;
                font-weight: 600;
                color: #111827;
                margin-bottom: 4px;
            }

            .account-profile-role {
                font-size: 14px;
                color: #6b7280;
                margin-bottom: 8px;
            }

            .account-profile-status {
                display: inline-flex;
                align-items: center;
                gap: 6px;
                padding: 4px 12px;
                background: #d1fae5;
                color: #059669;
                border-radius: 20px;
                font-size: 12px;
                font-weight: 500;
            }

            .account-profile-status::before {
                content: '';
                width: 6px;
                height: 6px;
                background: #059669;
                border-radius: 50%;
            }

            .account-info-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 16px;
                margin-bottom: 20px;
            }

            .account-info-item {
                padding: 16px;
                background: #f9fafb;
                border-radius: 10px;
                border: 1px solid #f0f0f0;
            }

            .account-info-label {
                font-size: 12px;
                color: #6b7280;
                margin-bottom: 6px;
                font-weight: 500;
                text-transform: uppercase;
                letter-spacing: 0.5px;
            }

            .account-info-value {
                font-size: 14px;
                color: #111827;
                font-weight: 500;
                word-break: break-all;
            }

            .account-info-footer {
                padding: 16px 28px 24px;
                border-top: 1px solid #f0f0f0;
                display: flex;
                justify-content: flex-end;
                gap: 12px;
            }

            /* 修改密码弹窗样式 */
            .change-pwd-overlay {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.5);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 10001;
                opacity: 0;
                visibility: hidden;
                transition: all 0.25s ease;
            }

            .change-pwd-overlay.show {
                opacity: 1;
                visibility: visible;
            }

            .change-pwd-modal {
                background: white;
                border-radius: 16px;
                width: 420px;
                max-width: 90vw;
                box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
                animation: accountModalSlide 0.3s ease;
            }

            .change-pwd-header {
                padding: 24px 28px 20px;
                border-bottom: 1px solid #f0f0f0;
                display: flex;
                align-items: center;
                justify-content: space-between;
            }

            .change-pwd-header h3 {
                font-size: 18px;
                font-weight: 600;
                color: #111827;
                margin: 0;
                display: flex;
                align-items: center;
                gap: 10px;
            }

            .change-pwd-header h3 i {
                color: #1890ff;
            }

            .change-pwd-close {
                width: 32px;
                height: 32px;
                border: none;
                background: #f3f4f6;
                border-radius: 8px;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 16px;
                color: #6b7280;
                transition: all 0.2s;
            }

            .change-pwd-close:hover {
                background: #e5e7eb;
                color: #111827;
            }

            .change-pwd-body {
                padding: 24px 28px;
            }

            .change-pwd-field {
                margin-bottom: 18px;
            }

            .change-pwd-field label {
                display: block;
                font-size: 13px;
                font-weight: 500;
                color: #374151;
                margin-bottom: 6px;
            }

            .change-pwd-field input {
                width: 100%;
                padding: 10px 14px;
                border: 1px solid #e5e7eb;
                border-radius: 8px;
                font-size: 14px;
                color: #111827;
                box-sizing: border-box;
                transition: border-color 0.2s, box-shadow 0.2s;
                outline: none;
            }

            .change-pwd-field input:focus {
                border-color: #1890ff;
                box-shadow: 0 0 0 3px rgba(24, 144, 255, 0.12);
            }

            .change-pwd-field input::placeholder {
                color: #9ca3af;
            }

            .change-pwd-field .pwd-hint {
                font-size: 12px;
                color: #9ca3af;
                margin-top: 4px;
            }

            .change-pwd-footer {
                padding: 16px 28px 24px;
                display: flex;
                justify-content: flex-end;
                gap: 12px;
            }

            .change-pwd-footer .btn-cancel {
                padding: 9px 22px;
                border: 1px solid #e5e7eb;
                background: white;
                border-radius: 8px;
                font-size: 14px;
                color: #374151;
                cursor: pointer;
                transition: all 0.2s;
            }

            .change-pwd-footer .btn-cancel:hover {
                background: #f9fafb;
                border-color: #d1d5db;
            }

            .change-pwd-footer .btn-confirm {
                padding: 9px 22px;
                border: none;
                background: #1890ff;
                border-radius: 8px;
                font-size: 14px;
                color: white;
                cursor: pointer;
                font-weight: 500;
                transition: all 0.2s;
            }

            .change-pwd-footer .btn-confirm:hover {
                background: #096dd9;
            }

            /* 响应式优化 */
            @media (max-width: 768px) {
                .dropdown-panel,
                .lang-dropdown-panel,
                .user-menu-panel {
                    width: 320px;
                    right: -60px;
                }

                .account-info-modal {
                    width: 95vw;
                }

                .account-info-grid {
                    grid-template-columns: 1fr;
                }
            }
        `;
        document.head.appendChild(style);
    }

    // 初始化消息面板
    function initMessagePanel(btn) {
        const panel = document.createElement('div');
        panel.className = 'dropdown-panel message-panel';
        panel.innerHTML = `
            <div class="dropdown-header">
                <div class="dropdown-title">
                    <i class="fas fa-bell"></i>
                    <span>消息通知</span>
                </div>
                <a href="javascript:;" class="dropdown-action" onclick="markAllAsRead('message')">全部已读</a>
            </div>
            <div class="dropdown-content">
                ${mockMessages.map(msg => `
                    <div class="message-item ${msg.read ? '' : 'unread'}" data-id="${msg.id}">
                        ${!msg.read ? '<div class="unread-dot"></div>' : ''}
                        <div class="message-icon ${msg.type}">
                            <i class="fas ${msg.icon}"></i>
                        </div>
                        <div class="message-content">
                            <div class="message-title">${msg.title}</div>
                            <div class="message-text">${msg.content}</div>
                            <div class="message-time">${msg.time}</div>
                        </div>
                    </div>
                `).join('')}
            </div>
            <div class="dropdown-footer">
                <a href="notification.html" class="dropdown-action">查看全部消息</a>
            </div>
        `;
        
        btn.parentNode.style.position = 'relative';
        btn.parentNode.appendChild(panel);

        // 点击事件 - 显示下拉面板（快速预览）
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            togglePanel(panel);
            closeOtherPanels(panel);
        });

        // 双击事件 - 跳转到通知管理页面
        btn.addEventListener('dblclick', function(e) {
            e.preventDefault();
            e.stopPropagation();
            window.location.href = 'notification.html';
        });

        // 消息项点击事件
        panel.querySelectorAll('.message-item').forEach(item => {
            item.addEventListener('click', function() {
                const id = this.dataset.id;
                this.classList.remove('unread');
                const dot = this.querySelector('.unread-dot');
                if (dot) dot.remove();
                
                App.toast('消息已查看', 'success');
            });
        });
    }

    // 初始化语言切换
    function initLanguageSwitch(langSwitch) {
        const panel = document.createElement('div');
        panel.className = 'lang-dropdown-panel lang-panel';
        panel.innerHTML = `
            <div class="lang-option-item active" data-lang="zh">
                <span class="lang-flag">🇨🇳</span>
                <span>简体中文</span>
            </div>
            <div class="lang-option-item" data-lang="en">
                <span class="lang-flag">🇺🇸</span>
                <span>English</span>
            </div>
            <div class="lang-option-item" data-lang="ja">
                <span class="lang-flag">🇯🇵</span>
                <span>日本語</span>
            </div>
            <div class="lang-option-item" data-lang="ko">
                <span class="lang-flag">🇰🇷</span>
                <span>한국어</span>
            </div>
        `;

        langSwitch.style.position = 'relative';
        langSwitch.appendChild(panel);

        // 更新当前语言显示
        updateLanguageDisplay(langSwitch);

        // 点击事件
        langSwitch.addEventListener('click', function(e) {
            e.stopPropagation();
            togglePanel(panel);
            closeOtherPanels(panel);
        });

        // 语言选项点击
        panel.querySelectorAll('.lang-option-item').forEach(option => {
            option.addEventListener('click', function(e) {
                e.stopPropagation();
                const lang = this.dataset.lang;
                currentLanguage = lang;
                localStorage.setItem('fulomax_language', lang);

                // 更新选中状态
                panel.querySelectorAll('.lang-option-item').forEach(opt => {
                    opt.classList.remove('active');
                });
                this.classList.add('active');

                // 更新显示文本
                updateLanguageDisplay(langSwitch);

                // 关闭面板
                panel.classList.remove('show');

                // 显示提示
                const langNames = {
                    zh: '中文',
                    en: 'English',
                    ja: '日本語',
                    ko: '한국어'
                };
                App.toast(`语言已切换为${langNames[lang]}`, 'success');
            });
        });
    }

    // 更新语言显示
    function updateLanguageDisplay(langSwitch) {
        const span = langSwitch.querySelector('span:first-child');
        if (span) {
            const langNames = {
                zh: '中文',
                en: 'EN',
                ja: '日本語',
                ko: '한국어'
            };
            span.textContent = langNames[currentLanguage] || '中文';
        }
    }

    // 显示账号信息弹窗
    window.showAccountInfoModal = function() {
        const role = getCurrentRole();
        const userInfo = userRoles[role];

        // 创建弹窗容器
        let overlay = document.querySelector('.account-info-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.className = 'account-info-overlay';
            document.body.appendChild(overlay);
        }

        // 设置弹窗内容
        overlay.innerHTML = `
            <div class="account-info-modal">
                <div class="account-info-header">
                    <h3>
                        <i class="fas fa-user-circle"></i>
                        <span>账号信息</span>
                    </h3>
                    <button class="account-info-close" onclick="closeAccountInfoModal()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                
                <div class="account-info-body">
                    <!-- 用户资料卡片 -->
                    <div class="account-profile-section">
                        <div class="account-profile-avatar" style="background: ${userInfo.color};">
                            ${userInfo.avatar}
                        </div>
                        <div class="account-profile-info">
                            <div class="account-profile-name">${userInfo.name}</div>
                            <div class="account-profile-role">${userInfo.role}</div>
                            <div class="account-profile-status">在线</div>
                        </div>
                    </div>

                    <!-- 详细信息网格 -->
                    <div class="account-info-grid">
                        <div class="account-info-item">
                            <div class="account-info-label">用户ID</div>
                            <div class="account-info-value">${userInfo.userId}</div>
                        </div>
                        <div class="account-info-item">
                            <div class="account-info-label">邮箱地址</div>
                            <div class="account-info-value">${userInfo.email}</div>
                        </div>
                        <div class="account-info-item">
                            <div class="account-info-label">手机号码</div>
                            <div class="account-info-value">${userInfo.phone}</div>
                        </div>
                        <div class="account-info-item">
                            <div class="account-info-label">注册时间</div>
                            <div class="account-info-value">${userInfo.createTime}</div>
                        </div>
                        <div class="account-info-item" style="grid-column: span 2;">
                            <div class="account-info-label">最后登录时间</div>
                            <div class="account-info-value">${userInfo.lastLogin}</div>
                        </div>
                    </div>
                </div>

                <div class="account-info-footer">
                    <button class="btn btn-default" onclick="closeAccountInfoModal()">关闭</button>
                </div>
            </div>
        `;

        // 显示弹窗
        setTimeout(() => {
            overlay.classList.add('show');
        }, 10);

        // 点击背景关闭
        overlay.addEventListener('click', function(e) {
            if (e.target === overlay) {
                closeAccountInfoModal();
            }
        });

        // ESC键关闭
        document.addEventListener('keydown', function escHandler(e) {
            if (e.key === 'Escape' && overlay.classList.contains('show')) {
                closeAccountInfoModal();
                document.removeEventListener('keydown', escHandler);
            }
        });

        // 关闭所有下拉面板
        closeAllPanels();
    }

    // 关闭账号信息弹窗
    window.closeAccountInfoModal = function() {
        const overlay = document.querySelector('.account-info-overlay');
        if (overlay) {
            overlay.classList.remove('show');
            setTimeout(() => {
                if (overlay.parentNode) {
                    overlay.parentNode.removeChild(overlay);
                }
            }, 250);
        }
    };

    // 显示修改密码弹窗
    window.showChangePasswordModal = function() {
        closeAllPanels();

        let overlay = document.querySelector('.change-pwd-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.className = 'change-pwd-overlay';
            document.body.appendChild(overlay);
        }

        overlay.innerHTML = `
            <div class="change-pwd-modal">
                <div class="change-pwd-header">
                    <h3>
                        <i class="fas fa-lock"></i>
                        <span>修改密码</span>
                    </h3>
                    <button class="change-pwd-close" onclick="closeChangePasswordModal()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="change-pwd-body">
                    <div class="change-pwd-field">
                        <label>当前密码</label>
                        <input type="password" id="currentPwd" placeholder="请输入当前密码" autocomplete="current-password">
                    </div>
                    <div class="change-pwd-field">
                        <label>新密码</label>
                        <input type="password" id="newPwd" placeholder="请输入新密码（至少6位）" autocomplete="new-password">
                        <div class="pwd-hint">密码长度至少6位，建议包含字母和数字</div>
                    </div>
                    <div class="change-pwd-field">
                        <label>确认新密码</label>
                        <input type="password" id="confirmPwd" placeholder="请再次输入新密码" autocomplete="new-password">
                    </div>
                </div>
                <div class="change-pwd-footer">
                    <button class="btn-cancel" onclick="closeChangePasswordModal()">取消</button>
                    <button class="btn-confirm" onclick="submitChangePassword()">确认修改</button>
                </div>
            </div>
        `;

        setTimeout(() => {
            overlay.classList.add('show');
        }, 10);

        overlay.addEventListener('click', function(e) {
            if (e.target === overlay) {
                closeChangePasswordModal();
            }
        });

        document.addEventListener('keydown', function escHandler(e) {
            if (e.key === 'Escape' && overlay.classList.contains('show')) {
                closeChangePasswordModal();
                document.removeEventListener('keydown', escHandler);
            }
        });
    }

    // 关闭修改密码弹窗
    window.closeChangePasswordModal = function() {
        const overlay = document.querySelector('.change-pwd-overlay');
        if (overlay) {
            overlay.classList.remove('show');
            setTimeout(() => {
                if (overlay.parentNode) {
                    overlay.parentNode.removeChild(overlay);
                }
            }, 250);
        }
    };

    // 提交修改密码
    window.submitChangePassword = function() {
        const currentPwd = document.getElementById('currentPwd').value.trim();
        const newPwd = document.getElementById('newPwd').value.trim();
        const confirmPwd = document.getElementById('confirmPwd').value.trim();

        if (!currentPwd) {
            App.toast('请输入当前密码', 'error');
            return;
        }
        if (!newPwd || newPwd.length < 6) {
            App.toast('新密码长度至少6位', 'error');
            return;
        }
        if (newPwd !== confirmPwd) {
            App.toast('两次输入的新密码不一致', 'error');
            return;
        }
        if (currentPwd === newPwd) {
            App.toast('新密码不能与当前密码相同', 'error');
            return;
        }

        if (typeof App !== 'undefined' && App.confirm && App.confirm.show) {
            App.confirm.show({
                title: '确认修改密码',
                message: '密码修改后需要使用新密码重新登录，确认修改？',
                confirmText: '确认修改',
                cancelText: '取消',
                onConfirm: function() {
                    closeChangePasswordModal();
                    App.toast('密码修改成功，请使用新密码重新登录', 'success');
                    setTimeout(() => {
                        var role = getCurrentRole();
                        window.location.href = '../' + role + '/login.html';
                    }, 1500);
                }
            });
        } else {
            if (window.confirm('密码修改后需要使用新密码重新登录，确认修改？')) {
                closeChangePasswordModal();
                App.toast('密码修改成功', 'success');
                setTimeout(() => {
                    var role = getCurrentRole();
                    window.location.href = '../' + role + '/login.html';
                }, 1500);
            }
        }
    };

    // 初始化用户菜单
    function initUserMenu(avatarBtn) {
        const role = getCurrentRole();
        const userInfo = userRoles[role];

        const panel = document.createElement('div');
        panel.className = 'user-menu-panel';
        panel.innerHTML = `
            <div class="user-info-section">
                <div class="user-menu-avatar" style="background: ${userInfo.color};">${userInfo.avatar}</div>
                <div class="user-menu-details">
                    <div class="user-menu-name">${userInfo.name}</div>
                    <div class="user-menu-role">${userInfo.role}</div>
                </div>
            </div>
            <div class="user-menu-divider"></div>
            <a href="javascript:;" class="menu-item-link" id="menuAccountInfo">
                <i class="fas fa-id-card"></i>
                <span>账号信息</span>
            </a>
            <a href="javascript:;" class="menu-item-link" id="menuChangePwd">
                <i class="fas fa-lock"></i>
                <span>修改密码</span>
            </a>
            <div class="user-menu-divider"></div>
            <a href="../${role}/login.html" class="menu-item-link danger" id="menuLogout">
                <i class="fas fa-sign-out-alt"></i>
                <span>退出登录</span>
            </a>
        `;

        avatarBtn.style.position = 'relative';
        avatarBtn.style.cursor = 'pointer';
        avatarBtn.parentNode.appendChild(panel);

        // 绑定菜单项事件
        panel.querySelector('#menuAccountInfo').addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            closeAllPanels();
            window.showAccountInfoModal();
        });

        panel.querySelector('#menuChangePwd').addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            closeAllPanels();
            window.showChangePasswordModal();
        });

        panel.querySelector('#menuLogout').addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            closeAllPanels();
            window.handleLogout(e);
        });

        // 点击事件
        avatarBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            togglePanel(panel);
            closeOtherPanels(panel);
        });
    }

    // 切换面板显示
    function togglePanel(panel) {
        const isShowing = panel.classList.contains('show');
        
        // 先关闭所有面板
        closeAllPanels();

        if (!isShowing) {
            panel.classList.add('show');
        }
    }

    // 关闭其他面板
    function closeOtherPanels(currentPanel) {
        document.querySelectorAll('.dropdown-panel, .lang-dropdown-panel, .user-menu-panel').forEach(panel => {
            if (panel !== currentPanel) {
                panel.classList.remove('show');
            }
        });
    }

    // 关闭所有面板
    function closeAllPanels() {
        document.querySelectorAll('.dropdown-panel, .lang-dropdown-panel, .user-menu-panel').forEach(panel => {
            panel.classList.remove('show');
        });
    }

    // 全部标为已读
    window.markAllAsRead = function(type) {
        if (type === 'message') {
            document.querySelectorAll('.message-item.unread').forEach(item => {
                item.classList.remove('unread');
                const dot = item.querySelector('.unread-dot');
                if (dot) dot.remove();
            });
            // 清除badge
            const badge = document.querySelector('.header-icon-btn:first-child .badge');
            if (badge) badge.style.display = 'none';
            App.toast('所有消息已标记为已读', 'success');
        }
    };

    // 处理登出
    window.handleLogout = function(e) {
        e.preventDefault();

        const confirmLogout = () => {
            if (typeof App !== 'undefined' && App.toast) {
                App.toast('正在退出...', 'info');
            }
            setTimeout(() => {
                var role = getCurrentRole();
                window.location.href = '../' + role + '/login.html';
            }, 800);
        };

        if (typeof App !== 'undefined' && App.confirm && App.confirm.show) {
            App.confirm.show({
                title: '退出登录',
                message: '确定要退出当前账号吗？',
                confirmText: '确认退出',
                cancelText: '取消',
                danger: true,
                onConfirm: confirmLogout
            });
        } else {
            if (window.confirm('确定要退出当前账号吗？')) {
                confirmLogout();
            }
        }

        return false;
    };

    // 初始化函数
    function init() {
        // 等待DOM加载完成
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', setupHeader);
        } else {
            setupHeader();
        }

        // 点击外部关闭面板
        document.addEventListener('click', function(e) {
            if (!e.target.closest('.header-right') && !e.target.closest('.account-info-overlay') && !e.target.closest('.change-pwd-overlay')) {
                closeAllPanels();
            }
        });
    }

    // 设置Header功能
    function setupHeader() {
        createStyles();

        // 查找header元素
        const headerRight = document.querySelector('.header-right');
        if (!headerRight) {
            console.warn('未找到 .header-right 元素');
            return;
        }

        // 确保header-right是相对定位的容器
        headerRight.style.position = 'relative';

        // 初始化消息按钮（只保留铃铛图标）
        const messageBtn = headerRight.querySelector('.header-icon-btn:first-child');
        if (messageBtn && messageBtn.querySelector('.fa-bell')) {
            initMessagePanel(messageBtn);
        }

        // 初始化语言切换
        const langSwitch = headerRight.querySelector('.lang-switch');
        if (langSwitch) {
            initLanguageSwitch(langSwitch);
        }

        // 初始化用户菜单
        const avatar = headerRight.querySelector('.admin-avatar');
        if (avatar) {
            // 根据当前角色动态更新头像文字和样式
            const role = getCurrentRole();
            const userInfo = userRoles[role];
            
            // 更新头像文字
            avatar.textContent = userInfo.avatar;
            
            // 更新头像title属性
            avatar.title = userInfo.name;
            
            // 更新头像背景渐变色（移除旧的class，添加新的inline style）
            avatar.style.background = userInfo.color;
            
            console.log(`✓ 头像已更新为: ${userInfo.avatar} (${userInfo.role})`);
            
            initUserMenu(avatar);
        }

        console.log('✓ Header增强组件初始化完成（已移除站内信功能）');
    }

    // 启动
    init();

})();
