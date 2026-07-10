/**
 * FuloMax 简易通知系统
 * 版本: v2026.04.14
 * 用途: 多角色通知发送、未读计数、自动监听订单状态变更
 */

const NotificationSystem = (() => {
    const NOTIFICATIONS_KEY = 'fulomax_notifications';
    const READ_STATUS_KEY = 'fulomax_notification_read_status';
    
    const NOTIFICATION_TYPE = {
        ORDER_CREATED: 'order_created',
        ORDER_PAID: 'order_paid',
        ORDER_ALLOCATED: 'order_allocated',
        ORDER_SHIPPED: 'order_shipped',
        ORDER_DELIVERED: 'order_delivered',
        ORDER_COMPLETED: 'order_completed',
        ORDER_CANCELLED: 'order_cancelled',
        ORDER_REFUND_REQUESTED: 'order_refund_requested',
        ORDER_REFUNDED: 'order_refunded',
        
        PAYMENT_RECEIVED: 'payment_received',
        SETTLEMENT_READY: 'settlement_ready',
        
        INVENTORY_LOW: 'inventory_low',
        INVENTORY_OUT_OF_STOCK: 'inventory_out_of_stock',
        INVENTORY_REPLENISHED: 'inventory_replenished',
        
        SYSTEM_ALERT: 'system_alert',
        SYSTEM_MAINTENANCE: 'system_maintenance',
        
        CUSTOM: 'custom'
    };
    
    const NOTIFICATION_PRIORITY = {
        LOW: 'low',
        NORMAL: 'normal',
        HIGH: 'high',
        URGENT: 'urgent'
    };
    
    const ROLE_CONFIG = {
        admin: { label: '平台管理员', icon: '🛡️', color: '#e74c3c' },
        supplier: { label: '供应商', icon: '🏭', color: '#3498db' },
        distributor: { label: '企业用户', icon: '🏪', color: '#2ecc71' },
        agent: { label: '代理', icon: '👤', color: '#9b59b6' },
        consumer: { label: '消费者', icon: '🛒', color: '#f39c12' }
    };
    
    let eventListenersInitialized = false;
    let listeners = [];
    
    function getFromStorage(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            console.error(`[NotificationSystem] 读取 ${key} 失败:`, e);
            return [];
        }
    }
    
    function saveToStorage(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
        } catch (e) {
            console.error(`[NotificationSystem] 保存 ${key} 失败:`, e);
        }
    }
    
    function generateNotificationId() {
        return 'NOTIF' + Date.now() + Math.floor(Math.random() * 1000);
    }
    
    function emitEvent(eventType, data) {
        console.log(`[NotificationSystem] 🔔 内部事件: ${eventType}`, data);
        listeners.forEach(listener => {
            try {
                if (listener.eventType === eventType || listener.eventType === '*') {
                    listener.callback(data);
                }
            } catch (e) {
                console.error('[NotificationSystem] 监听器执行失败:', e);
            }
        });
    }
    
    function getNotificationTemplate(type, data) {
        const templates = {
            [NOTIFICATION_TYPE.ORDER_CREATED]: {
                title: '新订单创建',
                message: `订单 ${data.orderNo || ''} 已创建，等待支付`,
                icon: '📦'
            },
            [NOTIFICATION_TYPE.ORDER_PAID]: {
                title: '订单已支付',
                message: `订单 ${data.orderNo || ''} 支付成功，金额 $${(data.amount || 0).toFixed(2)}`,
                icon: '💰'
            },
            [NOTIFICATION_TYPE.ORDER_ALLOCATED]: {
                title: '订单已分配给您',
                message: `订单 ${data.orderNo || ''} 已分配给${data.supplierName || '您'}处理`,
                icon: '🎯'
            },
            [NOTIFICATION_TYPE.ORDER_SHIPPED]: {
                title: '订单已发货',
                message: `订单 ${data.orderNo || ''} 已发货，物流单号: ${data.trackingNo || '待更新'}`,
                icon: '🚚'
            },
            [NOTIFICATION_TYPE.ORDER_DELIVERED]: {
                title: '订单已送达',
                message: `订单 ${data.orderNo || ''} 已送达目的地`,
                icon: '✅'
            },
            [NOTIFICATION_TYPE.ORDER_COMPLETED]: {
                title: '订单已完成',
                message: `订单 ${data.orderNo || ''} 已完成，感谢您的支持`,
                icon: '🎉'
            },
            [NOTIFICATION_TYPE.ORDER_CANCELLED]: {
                title: '订单已取消',
                message: `订单 ${data.orderNo || ''} 已取消。原因: ${data.reason || '用户取消'}`,
                icon: '❌'
            },
            [NOTIFICATION_TYPE.PAYMENT_RECEIVED]: {
                title: '收到付款',
                message: `收到来自 ${data.payerName || '客户'} 的付款 $${(data.amount || 0).toFixed(2)}`,
                icon: '💵'
            },
            [NOTIFICATION_TYPE.SETTLEMENT_READY]: {
                title: '结算单已生成',
                message: `本期结算金额 $${(data.amount || 0).toFixed(2)}，预计 T+7 到账`,
                icon: '📊'
            },
            [NOTIFICATION_TYPE.INVENTORY_LOW]: {
                title: '库存预警',
                message: `${data.productName || '商品'} 库存不足，当前: ${data.currentStock || 0}`,
                icon: '⚠️'
            },
            [NOTIFICATION_TYPE.INVENTORY_OUT_OF_STOCK]: {
                title: '库存告急',
                message: `${data.productName || '商品'} 已售罄，请及时补货`,
                icon: '🚨'
            },
            [NOTIFICATION_TYPE.INVENTORY_REPLENISHED]: {
                title: '补货完成',
                message: `${data.productName || '商品'} 已完成补货，新增 +${data.quantity || 0} 件`,
                icon: '📦'
            },
            [NOTIFICATION_TYPE.SYSTEM_ALERT]: {
                title: '系统通知',
                message: data.message || '系统消息',
                icon: '⚙️'
            }
        };
        
        return templates[type] || {
            title: '新通知',
            message: data.message || '您有一条新消息',
            icon: '📢'
        };
    }
    
    function determineTargetRoles(notificationType, data) {
        switch (notificationType) {
            case NOTIFICATION_TYPE.ORDER_CREATED:
                return ['admin'];
            
            case NOTIFICATION_TYPE.ORDER_PAID:
                return ['admin', 'consumer'];
            
            case NOTIFICATION_TYPE.ORDER_ALLOCATED:
                return ['supplier', 'admin'];
            
            case NOTIFICATION_TYPE.ORDER_SHIPPED:
                return ['consumer', 'distributor', 'admin'];
            
            case NOTIFICATION_TYPE.ORDER_DELIVERED:
                return ['consumer', 'distributor'];
            
            case NOTIFICATION_TYPE.ORDER_COMPLETED:
                return ['consumer', 'distributor', 'agent', 'admin'];
            
            case NOTIFICATION_TYPE.PAYMENT_RECEIVED:
                return ['admin'];
            
            case NOTIFICATION_TYPE.SETTLEMENT_READY:
                if (data.targetRole) return [data.targetRole];
                return ['supplier', 'distributor', 'agent'];
            
            case NOTIFICATION_TYPE.INVENTORY_LOW:
            case NOTIFICATION_TYPE.INVENTORY_OUT_OF_STOCK:
                return ['supplier', 'admin'];
            
            case NOTIFICATION_TYPE.INVENTORY_REPLENISHED:
                return ['supplier', 'admin', 'distributor'];
            
            default:
                return data.targetRoles || ['admin'];
        }
    }
    
    return {
        NOTIFICATION_TYPE,
        NOTIFICATION_PRIORITY,
        ROLE_CONFIG,
        
        send(notificationData) {
            console.log('[NotificationSystem] 📤 发送通知...', notificationData);
            
            const type = notificationData.type || NOTIFICATION_TYPE.CUSTOM;
            const template = getNotificationTemplate(type, notificationData.data || {});
            
            const targetRoles = notificationData.targetRoles ||
                               determineTargetRoles(type, notificationData.data || {});
            
            const notification = {
                id: generateNotificationId(),
                
                type: type,
                priority: notificationData.priority || NOTIFICATION_PRIORITY.NORMAL,
                
                title: notificationData.title || template.title,
                message: notificationData.message || template.message,
                icon: notificationData.icon || template.icon,
                
                targetRoles: targetRoles,
                
                actionUrl: notificationData.actionUrl || null,
                actionLabel: notificationData.actionLabel || null,
                
                relatedOrderNo: notificationData.relatedOrderNo || 
                                (notificationData.data ? notificationData.data.orderNo : null),
                relatedEntityId: notificationData.relatedEntityId || null,
                
                data: notificationData.data || {},
                
                isRead: false,
                readAt: null,
                
                expiresAt: notificationData.expiresAt || null,
                
                createdAt: new Date().toISOString(),
                createdBy: notificationData.createdBy || 'system',
                
                metadata: notificationData.metadata || {}
            };
            
            const allNotifications = getFromStorage(NOTIFICATIONS_KEY);
            allNotifications.unshift(notification);
            
            if (allNotifications.length > 500) {
                allNotifications.pop();
            }
            
            saveToStorage(NOTIFICATIONS_KEY, allNotifications);
            
            emitEvent('notification.sent', notification);
            
            this.updateBadgeCount(targetRoles);
            
            console.log(`[NotificationSystem] ✅ 通知发送成功: ${notification.id} | 目标角色: ${targetRoles.join(', ')}`);
            
            return notification;
        },
        
        getByRole(role, filters = {}) {
            let notifications = getFromStorage(NOTIFICATIONS_KEY);
            
            notifications = notifications.filter(n => n.targetRoles.includes(role));
            
            if (filters.unreadOnly !== undefined && filters.unreadOnly) {
                notifications = notifications.filter(n => !n.isRead);
            }
            
            if (filters.type) {
                if (Array.isArray(filters.type)) {
                    notifications = notifications.filter(n => filters.type.includes(n.type));
                } else {
                    notifications = notifications.filter(n => n.type === filters.type);
                }
            }
            
            if (filters.priority) {
                notifications = notifications.filter(n => n.priority === filters.priority);
            }
            
            if (filters.relatedOrderNo) {
                notifications = notifications.filter(n => n.relatedOrderNo === filters.relatedOrderNo);
            }
            
            if (filters.dateFrom) {
                notifications = notifications.filter(n => n.createdAt >= filters.dateFrom);
            }
            
            if (filters.sortBy === 'createdAt') {
                notifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            } else if (filters.sortBy === 'priority') {
                const priorityOrder = { urgent: 4, high: 3, normal: 2, low: 1 };
                notifications.sort((a, b) => (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0));
            }
            
            if (filters.limit) {
                notifications = notifications.slice(0, filters.limit);
            }
            
            return notifications;
        },
        
        getById(notificationId) {
            const notifications = getFromStorage(NOTIFICATIONS_KEY);
            return notifications.find(n => n.id === notificationId) || null;
        },
        
        getUnreadCount(role) {
            const notifications = this.getByRole(role, { unreadOnly: true });
            return notifications.length;
        },
        
        getTotalUnreadCount() {
            const allNotifications = getFromStorage(NOTIFICATIONS_KEY);
            return allNotifications.filter(n => !n.isRead).length;
        },
        
        markAsRead(notificationId) {
            const allNotifications = getFromStorage(NOTIFICATIONS_KEY);
            const index = allNotifications.findIndex(n => n.id === notificationId);
            
            if (index === -1) {
                console.warn(`[NotificationSystem] ⚠️ 通知不存在: ${notificationId}`);
                return null;
            }
            
            allNotifications[index].isRead = true;
            allNotifications[index].readAt = new Date().toISOString();
            
            saveToStorage(NOTIFICATIONS_KEY, allNotifications);
            
            this.updateBadgeCount(allNotifications[index].targetRoles);
            
            emitEvent('notification.read', allNotifications[index]);
            
            return allNotifications[index];
        },
        
        markAllAsRead(role) {
            const allNotifications = getFromStorage(NOTIFICATIONS_KEY);
            let markedCount = 0;
            
            allNotifications.forEach(notif => {
                if (notif.targetRoles.includes(role) && !notif.isRead) {
                    notif.isRead = true;
                    notif.readAt = new Date().toISOString();
                    markedCount++;
                }
            });
            
            saveToStorage(NOTIFICATIONS_KEY, allNotifications);
            
            this.updateBadgeCount([role]);
            
            console.log(`[NotificationSystem] ✅ 标记 ${markedCount} 条通知为已读 (角色: ${role})`);
            
            return markedCount;
        },
        
        deleteNotification(notificationId) {
            let allNotifications = getFromStorage(NOTIFICATIONS_KEY);
            const index = allNotifications.findIndex(n => n.id === notificationId);
            
            if (index === -1) return false;
            
            allNotifications.splice(index, 1);
            saveToStorage(NOTIFICATIONS_KEY, allNotifications);
            
            emitEvent('notification.deleted', { id: notificationId });
            
            return true;
        },
        
        clearAllForRole(role) {
            let allNotifications = getFromStorage(NOTIFICATIONS_KEY);
            const beforeCount = allNotifications.length;
            
            allNotifications = allNotifications.filter(n => !n.targetRoles.includes(role));
            
            saveToStorage(NOTIFICATIONS_KEY, allNotifications);
            
            console.log(`[NotificationSystem] 🗑️ 清空角色 ${role} 的所有通知 (${beforeCount - allNotifications.length} 条)`);
            
            this.updateBadgeCount([role]);
            
            return beforeCount - allNotifications.length;
        },
        
        updateBadgeCount(roles = []) {
            roles.forEach(role => {
                const unreadCount = this.getUnreadCount(role);
                
                document.querySelectorAll(`[data-notification-badge="${role}"]`).forEach(el => {
                    el.textContent = unreadCount > 99 ? '99+' : unreadCount;
                    el.style.display = unreadCount > 0 ? 'inline-flex' : 'none';
                    
                    if (unreadCount > 10) {
                        el.classList.add('badge-urgent');
                    } else {
                        el.classList.remove('badge-urgent');
                    }
                });
                
                document.querySelectorAll(`[data-notification-count="${role}"]`).forEach(el => {
                    el.textContent = unreadCount;
                });
                
                emitEvent('badge.updated', { role, count: unreadCount });
            });
        },
        
        initOrderStatusListener() {
            if (eventListenersInitialized) {
                console.log('[NotificationSystem] ℹ️ 订单状态监听器已初始化');
                return;
            }
            
            console.log('[NotificationSystem] 🔌 初始化订单状态监听器...');
            
            if (window.OrderDataModel) {
                OrderDataModel.on('order.statusChanged', (data) => {
                    console.log('[NotificationSystem] 检测到订单状态变更:', data);
                    
                    const statusToNotifMap = {
                        'paid': {
                            type: NOTIFICATION_TYPE.ORDER_PAID,
                            targetRoles: ['admin', 'consumer'],
                            data: { orderNo: data.orderNo, amount: data.order?.totalAmount }
                        },
                        'allocated': {
                            type: NOTIFICATION_TYPE.ORDER_ALLOCATED,
                            targetRoles: ['supplier', 'admin'],
                            data: { orderNo: data.orderNo, supplierName: data.order?.allocationInfo?.supplierName }
                        },
                        'shipped': {
                            type: NOTIFICATION_TYPE.ORDER_SHIPPED,
                            targetRoles: ['consumer', 'distributor', 'admin'],
                            data: { orderNo: data.orderNo, trackingNo: data.order?.fulfillmentInfo?.trackingNo }
                        },
                        'delivered': {
                            type: NOTIFICATION_TYPE.ORDER_DELIVERED,
                            targetRoles: ['consumer', 'distributor'],
                            data: { orderNo: data.orderNo }
                        },
                        'completed': {
                            type: NOTIFICATION_TYPE.ORDER_COMPLETED,
                            targetRoles: ['consumer', 'distributor', 'agent', 'admin'],
                            data: { orderNo: data.orderNo }
                        },
                        'cancelled': {
                            type: NOTIFICATION_TYPE.ORDER_CANCELLED,
                            targetRoles: ['admin', 'consumer'],
                            data: { orderNo: data.orderNo, reason: data.order?.metadata?.cancelReason }
                        }
                    };
                    
                    const notifConfig = statusToNotifMap[data.newStatus];
                    if (notifConfig) {
                        this.send({
                            type: notifConfig.type,
                            targetRoles: notifConfig.targetRoles,
                            relatedOrderNo: data.orderNo,
                            data: notifConfig.data,
                            priority: NOTIFICATION_PRIORITY.NORMAL
                        });
                    }
                });
                
                OrderDataModel.on('order.created', (order) => {
                    this.send({
                        type: NOTIFICATION_TYPE.ORDER_CREATED,
                        targetRoles: ['admin'],
                        relatedOrderNo: order.orderNo,
                        data: { orderNo: order.orderNo, amount: order.totalAmount },
                        priority: NOTIFICATION_PRIORITY.NORMAL
                    });
                });
                
                OrderDataModel.on('order.paid', (order) => {
                    this.send({
                        type: NOTIFICATION_TYPE.PAYMENT_RECEIVED,
                        targetRoles: ['admin'],
                        data: { orderNo: order.orderNo, amount: order.totalAmount, payerName: order.customerInfo?.name },
                        priority: NOTIFICATION_PRIORITY.HIGH
                    });
                });
            }
            
            if (window.InventoryDataModel) {
                InventoryDataModel.on('inventory.alert', (alert) => {
                    const alertType = alert.severity === 'critical' ?
                        NOTIFICATION_TYPE.INVENTORY_OUT_OF_STOCK :
                        NOTIFICATION_TYPE.INVENTORY_LOW;
                    
                    this.send({
                        type: alertType,
                        targetRoles: ['supplier', 'admin'],
                        data: {
                            productName: alert.productName,
                            currentStock: alert.currentStock,
                            safetyStock: alert.safetyStock
                        },
                        priority: alert.severity === 'critical' ? NOTIFICATION_PRIORITY.URGENT : NOTIFICATION_PRIORITY.HIGH
                    });
                });
                
                InventoryDataModel.on('inventory.replenished', (data) => {
                    this.send({
                        type: NOTIFICATION_TYPE.INVENTORY_REPLENISHED,
                        targetRoles: ['supplier', 'admin', 'distributor'],
                        data: {
                            productName: data.productId,
                            quantity: data.quantity
                        },
                        priority: NOTIFICATION_PRIORITY.LOW
                    });
                });
            }
            
            if (window.FinanceDataModel) {
                FinanceDataModel.on('settlement.created', (settlement) => {
                    this.send({
                        type: NOTIFICATION_TYPE.SETTLEMENT_READY,
                        targetRoles: [settlement.partyType],
                        data: {
                            settlementId: settlement.settlementId,
                            amount: settlement.settleableAmount
                        },
                        priority: NOTIFICATION_PRIORITY.NORMAL
                    });
                });
            }
            
            eventListenersInitialized = true;
            console.log('[NotificationSystem] ✅ 订单状态监听器初始化完成');
        },
        
        sendBulk(notifications) {
            console.log(`[NotificationSystem] 批量发送 ${notifications.length} 条通知...`);
            
            const results = notifications.map(notifData => this.send(notifData));
            
            console.log(`[NotificationSystem] ✅ 批量发送完成`);
            
            return results;
        },
        
        getStatistics(role) {
            const allNotifs = this.getByRole(role);
            const unreadNotifs = allNotifs.filter(n => !n.isRead);
            
            const stats = {
                total: allNotifs.length,
                unread: unreadNotifs.length,
                read: allNotifs.length - unreadNotifs.length,
                
                byType: {},
                byPriority: {},
                
                recent24h: allNotifs.filter(n => {
                    const notifTime = new Date(n.createdAt).getTime();
                    const dayAgo = Date.now() - 24 * 60 * 60 * 1000;
                    return notifTime > dayAgo;
                }).length,
                
                recent7d: allNotifs.filter(n => {
                    const notifTime = new Date(n.createdAt).getTime();
                    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
                    return notifTime > weekAgo;
                }).length
            };
            
            allNotifs.forEach(notif => {
                stats.byType[notif.type] = (stats.byType[notif.type] || 0) + 1;
                stats.byPriority[notif.priority] = (stats.byPriority[notif.priority] || 0) + 1;
            });
            
            return stats;
        },
        
        on(eventType, callback) {
            listeners.push({ eventType, callback });
        },
        
        off(eventType, callback) {
            listeners = listeners.filter(
                listener => !(listener.eventType === eventType && listener.callback === callback)
            );
        },
        
        generateSampleData(count = 15) {
            console.log(`[NotificationSystem] 生成 ${count} 条示例通知...`);
            
            const types = Object.values(NOTIFICATION_TYPE);
            const roles = Object.keys(ROLE_CONFIG);
            const priorities = Object.values(NOTIFICATION_PRIORITY);
            
            for (let i = 0; i < count; i++) {
                const randomType = types[Math.floor(Math.random() * types.length)];
                const randomRole = roles[Math.floor(Math.random() * roles.length)];
                const randomPriority = priorities[Math.floor(Math.random() * priorities.length)];
                
                this.send({
                    type: randomType,
                    targetRoles: [randomRole],
                    priority: randomPriority,
                    data: {
                        orderNo: `ORD-C2026.04.14-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`
                    },
                    metadata: { sampleData: true }
                });
            }
            
            console.log('[NotificationSystem] ✅ 示例数据生成完成');
        },
        
        clearAllData() {
            console.warn('[NotificationSystem] ⚠️ 清空所有通知数据！');
            localStorage.removeItem(NOTIFICATIONS_KEY);
            localStorage.removeItem(READ_STATUS_KEY);
        },
        
        exportData() {
            return {
                exportTime: new Date().toISOString(),
                version: 'v2026.04.14',
                notifications: getFromStorage(NOTIFICATIONS_KEY),
                readStatus: getFromStorage(READ_STATUS_KEY)
            };
        },
        
        debugInfo() {
            const notifications = getFromStorage(NOTIFICATIONS_KEY);
            
            console.log('\n========== NotificationSystem 调试信息 ==========');
            console.log(`🔔 总通知数: ${notifications.length}`);
            console.log(`📖 未读数: ${notifications.filter(n => !n.isRead).length}`);
            console.log(`✅ 已读数: ${notifications.filter(n => n.isRead).length}`);
            console.log(`👂 监听器已初始化: ${eventListenersInitialized}`);
            
            const unreadByRole = {};
            Object.keys(ROLE_CONFIG).forEach(role => {
                unreadByRole[role] = this.getUnreadCount(role);
            });
            console.log('\n各角色未读数:', unreadByRole);
            
            if (notifications.length > 0) {
                console.log('\n最近5条通知:');
                notifications.slice(0, 5).forEach((n, i) => {
                    console.log(`${i+1}. [${n.type}] ${n.title} | ${n.targetRoles.join(',')} | ${n.isRead ? '✅已读' : '🔴未读'}`);
                });
            }
            
            console.log('==============================================\n');
            
            return {
                totalNotifications: notifications.length,
                unreadCount: notifications.filter(n => !n.isRead).length,
                readCount: notifications.filter(n => n.isRead).length,
                listenersInitialized: eventListenersInitialized,
                unreadByRole: unreadByRole,
                recentNotifications: notifications.slice(0, 5)
            };
        }
    };
})();

window.NotificationSystem = NotificationSystem;

console.log('✅ NotificationSystem 已加载');
console.log('🔔 可通过 window.NotificationSystem 访问');

if (typeof module !== 'undefined' && module.exports) {
    module.exports = NotificationSystem;
}
