/**
 * FuloMax 全局订单数据模型
 * 版本: v2026.04.14
 * 用途: 统一管理所有角色的订单数据，提供标准化的CRUD接口
 */

const OrderDataModel = (() => {
    // ==================== 常量定义 ====================
    
    const STORAGE_KEY = 'fulomax_all_orders';
    const STATUS_LOG_KEY = 'fulomax_order_status_logs';
    
    const ORDER_PREFIX = {
        CONSUMER: 'ORD-C',
        DISTRIBUTOR: 'ORD-D',
        AGENT: 'ORD-A',
        BATCH: 'ORD-B',
        API: 'ORD-API'
    };
    
    const ORDER_SOURCE = {
        CONSUMER_WEB: 'consumer_web',
        CONSUMER_APP: 'consumer_app',
        DISTRIBUTOR_PURCHASE: 'distributor_purchase',
        API_THIRDPARTY: 'api_thirdparty',
        BATCH_IMPORT: 'batch_import',
        ADMIN_MANUAL: 'admin_manual'
    };
    
    const ORDER_STATUS = {
        PENDING_PAYMENT: 'pending_payment',
        PAID: 'paid',
        PROCESSING: 'processing',
        ALLOCATED: 'allocated',
        FULFILLING: 'fulfilling',
        SHIPPED: 'shipped',
        DELIVERED: 'delivered',
        COMPLETED: 'completed',
        CANCELLED: 'cancelled',
        REFUNDING: 'refunding',
        REFUNDED: 'refunded'
    };
    
    const STATUS_FLOW = {
        [ORDER_STATUS.PENDING_PAYMENT]: [ORDER_STATUS.PAID, ORDER_STATUS.CANCELLED],
        [ORDER_STATUS.PAID]: [ORDER_STATUS.PROCESSING, ORDER_STATUS.REFUNDING, ORDER_STATUS.CANCELLED],
        [ORDER_STATUS.PROCESSING]: [ORDER_STATUS.ALLOCATED],
        [ORDER_STATUS.ALLOCATED]: [ORDER_STATUS.FULFILLING],
        [ORDER_STATUS.FULFILLING]: [ORDER_STATUS.SHIPPED],
        [ORDER_STATUS.SHIPPED]: [ORDER_STATUS.DELIVERED, ORDER_STATUS.RETURNING],
        [ORDER_STATUS.DELIVERED]: [ORDER_STATUS.COMPLETED, ORDER_STATUS.AFTER_SALES],
        [ORDER_STATUS.COMPLETED]: [ORDER_STATUS.AFTER_SALES],
        [ORDER_STATUS.REFUNDING]: [ORDER_STATUS.REFUNDED]
    };
    
    const STATUS_LABELS = {
        [ORDER_STATUS.PENDING_PAYMENT]: { zh: '待支付', en: 'Pending Payment', color: '#ff9800' },
        [ORDER_STATUS.PAID]: { zh: '已支付', en: 'Paid', color: '#4caf50' },
        [ORDER_STATUS.PROCESSING]: { zh: '处理中', en: 'Processing', color: '#2196f3' },
        [ORDER_STATUS.ALLOCATED]: { zh: '已分配', en: 'Allocated', color: '#9c27b0' },
        [ORDER_STATUS.FULFILLING]: { zh: '履约中', en: 'Fulfilling', color: '#00bcd4' },
        [ORDER_STATUS.SHIPPED]: { zh: '已发货', en: 'Shipped', color: '#3f51b5' },
        [ORDER_STATUS.DELIVERED]: { zh: '已送达', en: 'Delivered', color: '#8bc34a' },
        [ORDER_STATUS.COMPLETED]: { zh: '已完成', en: 'Completed', color: '#4caf50' },
        [ORDER_STATUS.CANCELLED]: { zh: '已取消', en: 'Cancelled', color: '#9e9e9e' },
        [ORDER_STATUS.REFUNDING]: { zh: '退款中', en: 'Refunding', color: '#ff5722' },
        [ORDER_STATUS.REFUNDED]: { zh: '已退款', en: 'Refunded', color: '#f44336' }
    };
    
    let eventListeners = [];
    
    // ==================== 私有方法 ====================
    
    function generateOrderNo(prefix) {
        const now = new Date();
        const dateStr = now.getFullYear().toString() +
            String(now.getMonth() + 1).padStart(2, '0') +
            String(now.getDate()).padStart(2, '0');
        const random = String(Math.floor(Math.random() * 10000)).padStart(4, '0');
        return `${prefix}${dateStr}-${random}`;
    }
    
    function getAllOrdersFromStorage() {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            console.error('[OrderDataModel] 读取订单数据失败:', e);
            return [];
        }
    }
    
    function saveOrdersToStorage(orders) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
            console.log(`[OrderDataModel] 已保存 ${orders.length} 条订单`);
        } catch (e) {
            console.error('[OrderDataModel] 保存订单数据失败:', e);
        }
    }
    
    function addStatusLog(orderNo, fromStatus, toStatus, operator, remark) {
        try {
            const logs = JSON.parse(localStorage.getItem(STATUS_LOG_KEY) || '[]');
            logs.push({
                orderNo: orderNo,
                fromStatus: fromStatus,
                toStatus: toStatus,
                operator: operator || 'system',
                remark: remark || '',
                timestamp: new Date().toISOString()
            });
            localStorage.setItem(STATUS_LOG_KEY, JSON.stringify(logs));
        } catch (e) {
            console.error('[OrderDataModel] 记录状态日志失败:', e);
        }
    }
    
    function emitEvent(eventType, data) {
        console.log(`[OrderDataModel] 📢 事件触发: ${eventType}`, data);
        eventListeners.forEach(listener => {
            try {
                if (listener.eventType === eventType || listener.eventType === '*') {
                    listener.callback(data);
                }
            } catch (e) {
                console.error('[OrderDataModel] 事件监听器执行失败:', e);
            }
        });
    }
    
    function validateStatusTransition(currentStatus, newStatus) {
        if (!STATUS_FLOW[currentStatus]) {
            console.warn(`[OrderDataModel] 未知状态: ${currentStatus}`);
            return false;
        }
        if (!STATUS_FLOW[currentStatus].includes(newStatus)) {
            console.warn(`[OrderDataModel] 非法状态转换: ${currentStatus} → ${newStatus}`);
            return false;
        }
        return true;
    }
    
    // ==================== 公共API ====================
    
    return {
        ORDER_PREFIX,
        ORDER_SOURCE,
        ORDER_STATUS,
        STATUS_LABELS,
        
        createOrder(orderData) {
            console.log('[OrderDataModel] 📦 创建新订单...', orderData);
            
            const prefix = ORDER_PREFIX[orderData.type?.toUpperCase()] || ORDER_PREFIX.CONSUMER;
            const orderNo = generateOrderNo(prefix);
            
            const now = new Date().toISOString();
            
            const newOrder = {
                orderNo: orderNo,
                source: orderData.source || ORDER_SOURCE.CONSUMER_WEB,
                channel: orderData.channel || 'web',
                
                customerInfo: orderData.customerInfo || {},
                items: orderData.items || [],
                
                subtotal: orderData.subtotal || 0,
                discount: orderData.discount || 0,
                shippingFee: orderData.shippingFee || 0,
                tax: orderData.tax || 0,
                totalAmount: orderData.totalAmount || 0,
                currency: orderData.currency || 'USD',
                
                paymentMethod: null,
                paymentDiscount: null,
                
                status: ORDER_STATUS.PENDING_PAYMENT,
                statusHistory: [{
                    status: ORDER_STATUS.PENDING_PAYMENT,
                    timestamp: now,
                    operator: 'system',
                    remark: '订单创建'
                }],
                
                shippingAddress: orderData.shippingAddress || {},
                country: orderData.country || '',
                
                allocationInfo: {
                    supplierId: null,
                    supplierName: null,
                    allocatedAt: null,
                    allocatedBy: null
                },
                
                fulfillmentInfo: {
                    trackingNo: null,
                    carrier: null,
                    shippedAt: null,
                    deliveredAt: null
                },
                
                createdBy: orderData.createdBy || 'consumer',
                createdAt: now,
                updatedAt: now,
                
                metadata: orderData.metadata || {}
            };
            
            const orders = getAllOrdersFromStorage();
            orders.unshift(newOrder);
            saveOrdersToStorage(orders);
            
            addStatusLog(orderNo, null, ORDER_STATUS.PENDING_PAYMENT, 'system', '订单创建');
            
            emitEvent('order.created', newOrder);
            
            console.log(`[OrderDataModel] ✅ 订单创建成功: ${orderNo}`);
            return newOrder;
        },
        
        updateOrderStatus(orderNo, newStatus, options = {}) {
            console.log(`[OrderDataModel] 📊 更新订单状态: ${orderNo} → ${newStatus}`);
            
            const orders = getAllOrdersFromStorage();
            const orderIndex = orders.findIndex(o => o.orderNo === orderNo);
            
            if (orderIndex === -1) {
                console.error(`[OrderDataModel] ❌ 订单不存在: ${orderNo}`);
                return null;
            }
            
            const order = orders[orderIndex];
            const oldStatus = order.status;
            
            if (!validateStatusTransition(oldStatus, newStatus)) {
                console.error(`[OrderDataModel] ❌ 非法状态转换: ${oldStatus} → ${newStatus}`);
                return null;
            }
            
            order.status = newStatus;
            order.updatedAt = new Date().toISOString();
            
            order.statusHistory.push({
                status: newStatus,
                timestamp: order.updatedAt,
                operator: options.operator || 'system',
                remark: options.remark || `状态变更为: ${newStatus}`
            });
            
            if (options.extraData) {
                Object.assign(order, options.extraData);
            }
            
            orders[orderIndex] = order;
            saveOrdersToStorage(orders);
            
            addStatusLog(orderNo, oldStatus, newStatus, options.operator || 'system', options.remark);
            
            emitEvent('order.statusChanged', {
                orderNo: orderNo,
                oldStatus: oldStatus,
                newStatus: newStatus,
                order: order
            });
            
            console.log(`[OrderDataModel] ✅ 状态更新成功: ${oldStatus} → ${newStatus}`);
            return order;
        },
        
        setOrderPayment(orderNo, paymentData) {
            console.log(`[OrderDataModel] 💳 设置支付信息: ${orderNo}`, paymentData);
            
            const orders = getAllOrdersFromStorage();
            const order = orders.find(o => o.orderNo === orderNo);
            
            if (!order) {
                console.error(`[OrderDataModel] ❌ 订单不存在: ${orderNo}`);
                return null;
            }
            
            order.paymentMethod = paymentData.method;
            order.paymentDiscount = paymentData.discount || null;
            order.transactionId = paymentData.transactionId || null;
            order.paidAt = new Date().toISOString();
            
            const index = orders.findIndex(o => o.orderNo === orderNo);
            orders[index] = order;
            saveOrdersToStorage(orders);
            
            this.updateOrderStatus(orderNo, ORDER_STATUS.PAID, {
                operator: 'payment_system',
                remark: `支付方式: ${paymentData.method}`
            });
            
            emitEvent('order.paid', order);
            
            return order;
        },
        
        setOrderAllocation(orderNo, allocationData) {
            console.log(`[OrderDataModel] 🎯 设置分配信息: ${orderNo}`, allocationData);
            
            const order = this.updateOrderStatus(orderNo, ORDER_STATUS.ALLOCATED, {
                operator: 'allocation_engine',
                remark: `分配给供应商: ${allocationData.supplierName}`,
                extraData: {
                    allocationInfo: {
                        supplierId: allocationData.supplierId,
                        supplierName: allocationData.supplierName,
                        allocatedAt: new Date().toISOString(),
                        allocatedBy: allocationData.allocatedBy || 'auto'
                    }
                }
            });
            
            emitEvent('order.allocated', order);
            return order;
        },
        
        setOrderShipment(orderNo, shipmentData) {
            console.log(`[OrderDataModel] 🚚 设置发货信息: ${orderNo}`, shipmentData);
            
            const order = this.updateOrderStatus(orderNo, ORDER_STATUS.SHIPPED, {
                operator: shipmentData.supplierId || 'supplier',
                remark: `物流单号: ${shipmentData.trackingNo}`,
                extraData: {
                    fulfillmentInfo: {
                        trackingNo: shipmentData.trackingNo,
                        carrier: shipmentData.carrier,
                        shippedAt: new Date().toISOString()
                    }
                }
            });
            
            emitEvent('order.shipped', order);
            return order;
        },
        
        getOrder(orderNo) {
            const orders = getAllOrdersFromStorage();
            return orders.find(o => o.orderNo === orderNo) || null;
        },
        
        getAllOrders(filters = {}) {
            let orders = getAllOrdersFromStorage();
            
            if (filters.status && filters.status !== 'all') {
                if (Array.isArray(filters.status)) {
                    orders = orders.filter(o => filters.status.includes(o.status));
                } else {
                    orders = orders.filter(o => o.status === filters.status);
                }
            }
            
            if (filters.source) {
                orders = orders.filter(o => o.source === filters.source);
            }
            
            if (filters.country) {
                orders = orders.filter(o => o.country === filters.country);
            }
            
            if (filters.supplierId) {
                orders = orders.filter(o => 
                    o.allocationInfo && o.allocationInfo.supplierId === filters.supplierId
                );
            }
            
            if (filters.distributorId) {
                orders = orders.filter(o => 
                    o.createdBy === filters.distributorId || 
                    o.metadata.distributorId === filters.distributorId
                );
            }
            
            if (filters.agentId) {
                orders = orders.filter(o => 
                    o.metadata.agentId === filters.agentId
                );
            }
            
            if (filters.dateFrom) {
                orders = orders.filter(o => o.createdAt >= filters.dateFrom);
            }
            
            if (filters.dateTo) {
                orders = orders.filter(o => o.createdAt <= filters.dateTo);
            }
            
            if (filters.minAmount) {
                orders = orders.filter(o => o.totalAmount >= filters.minAmount);
            }
            
            if (filters.searchKeyword) {
                const keyword = filters.searchKeyword.toLowerCase();
                orders = orders.filter(o => 
                    o.orderNo.toLowerCase().includes(keyword) ||
                    (o.customerInfo.name && o.customerInfo.name.toLowerCase().includes(keyword)) ||
                    (o.customerInfo.phone && o.customerInfo.phone.includes(keyword))
                );
            }
            
            if (filters.sortBy) {
                const field = filters.sortBy;
                const direction = filters.sortOrder || 'desc';
                orders.sort((a, b) => {
                    const aVal = a[field] || '';
                    const bVal = b[field] || '';
                    if (direction === 'asc') {
                        return aVal > bVal ? 1 : -1;
                    } else {
                        return aVal < bVal ? 1 : -1;
                    }
                });
            }
            
            if (filters.limit) {
                orders = orders.slice(0, filters.limit);
            }
            
            if (filters.offset) {
                orders = orders.slice(filters.offset);
            }
            
            return orders;
        },
        
        getStatistics(dateRange = 'today') {
            const orders = getAllOrdersFromStorage();
            let filteredOrders = orders;
            
            const now = new Date();
            const today = now.toISOString().split('T')[0];
            
            switch (dateRange) {
                case 'today':
                    filteredOrders = orders.filter(o => o.createdAt.startsWith(today));
                    break;
                case 'week':
                    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                    filteredOrders = orders.filter(o => o.createdAt >= weekAgo.toISOString());
                    break;
                case 'month':
                    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                    filteredOrders = orders.filter(o => o.createdAt >= monthAgo.toISOString());
                    break;
                default:
                    break;
            }
            
            const stats = {
                totalOrders: filteredOrders.length,
                totalAmount: filteredOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0),
                
                byStatus: {},
                bySource: {},
                byCountry: {},
                
                paidOrders: filteredOrders.filter(o => o.status === ORDER_STATUS.PAID).length,
                processingOrders: filteredOrders.filter(o => 
                    [ORDER_STATUS.PROCESSING, ORDER_STATUS.ALLOCATED, ORDER_STATUS.FULFILLING].includes(o.status)
                ).length,
                completedOrders: filteredOrders.filter(o => o.status === ORDER_STATUS.COMPLETED).length,
                cancelledOrders: filteredOrders.filter(o => o.status === ORDER_STATUS.CANCELLED).length,
                
                avgOrderValue: 0,
                paymentSuccessRate: 0
            };
            
            filteredOrders.forEach(order => {
                stats.byStatus[order.status] = (stats.byStatus[order.status] || 0) + 1;
                stats.bySource[order.source] = (stats.bySource[order.source] || 0) + 1;
                if (order.country) {
                    stats.byCountry[order.country] = (stats.byCountry[order.country] || 0) + 1;
                }
            });
            
            if (filteredOrders.length > 0) {
                stats.avgOrderValue = stats.totalAmount / filteredOrders.length;
                const paidCount = filteredOrders.filter(o => 
                    [ORDER_STATUS.PAID, ORDER_STATUS.PROCESSING, ORDER_STATUS.ALLOCATED, 
                     ORDER_STATUS.FULFILLING, ORDER_STATUS.SHIPPED, ORDER_STATUS.DELIVERED, 
                     ORDER_STATUS.COMPLETED].includes(o.status)
                ).length;
                stats.paymentSuccessRate = (paidCount / filteredOrders.length * 100).toFixed(1);
            }
            
            return stats;
        },
        
        getStatusLabel(status, lang = 'zh') {
            const label = STATUS_LABELS[status];
            if (!label) return status;
            return label[lang] || label.zh || status;
        },
        
        getStatusColor(status) {
            const label = STATUS_LABELS[status];
            return label ? label.color : '#999';
        },
        
        on(eventType, callback) {
            eventListeners.push({ eventType, callback });
            console.log(`[OrderDataModel] 👂 注册事件监听: ${eventType}`);
        },
        
        off(eventType, callback) {
            eventListeners = eventListeners.filter(
                listener => !(listener.eventType === eventType && listener.callback === callback)
            );
        },
        
        validateConsistency() {
            const issues = [];
            const orders = getAllOrdersFromStorage();
            
            orders.forEach(order => {
                if (!order.orderNo) issues.push({ order: order.orderNo, issue: '缺少订单号' });
                if (!order.status) issues.push({ order: order.orderNo, issue: '缺少状态' });
                if (!order.items || order.items.length === 0) issues.push({ order: order.orderNo, issue: '缺少商品项' });
                if (!order.statusHistory || order.statusHistory.length === 0) {
                    issues.push({ order: order.orderNo, issue: '缺少状态历史' });
                }
            });
            
            const orderNos = orders.map(o => o.orderNo);
            const duplicates = orderNos.filter((no, idx) => orderNos.indexOf(no) !== idx);
            if (duplicates.length > 0) {
                issues.push({ issue: '重复订单号', details: duplicates });
            }
            
            return {
                isHealthy: issues.length === 0,
                totalOrders: orders.length,
                issues: issues,
                healthScore: Math.max(0, 100 - issues.length * 10)
            };
        },
        
        generateSampleData(count = 20) {
            console.log(`[OrderDataModel] 生成 ${count} 条示例订单数据...`);
            
            const sources = Object.values(ORDER_SOURCE);
            const statuses = Object.values(ORDER_STATUS);
            const countries = ['ID', 'PH', 'MY', 'TH', 'VN', 'SG', 'CN', 'KR', 'JP'];
            const names = ['张三', '李四', '王五', '赵六', 'John Doe', 'Maria Garcia', 'Ahmad Ibrahim'];
            
            for (let i = 0; i < count; i++) {
                const type = ['CONSUMER', 'DISTRIBUTOR', 'AGENT'][Math.floor(Math.random() * 3)];
                const prefix = ORDER_PREFIX[type];
                
                const orderData = {
                    type: type,
                    source: sources[Math.floor(Math.random() * sources.length)],
                    customerInfo: {
                        name: names[Math.floor(Math.random() * names.length)],
                        phone: `+${Math.floor(Math.random() * 10000000000)}`,
                        email: `user${i}@example.com`
                    },
                    items: [
                        {
                            productId: 'P001',
                            name: '智能手表 Pro',
                            price: 29.99,
                            quantity: Math.floor(Math.random() * 3) + 1,
                            subtotal: 29.99 * (Math.floor(Math.random() * 3) + 1)
                        }
                    ],
                    subtotal: 29.99 * (Math.floor(Math.random() * 3) + 1),
                    discount: Math.random() > 0.7 ? Math.floor(Math.random() * 5) : 0,
                    shippingFee: Math.floor(Math.random() * 10),
                    tax: 0,
                    totalAmount: 0,
                    country: countries[Math.floor(Math.random() * countries.length)],
                    metadata: {
                        sampleData: true,
                        generatedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString()
                    }
                };
                
                orderData.totalAmount = orderData.subtotal - orderData.discount + orderData.shippingFee;
                
                const order = this.createOrder(orderData);
                
                if (Math.random() > 0.3) {
                    const randomStatus = statuses[Math.floor(Math.random() * (statuses.length - 2))];
                    this.updateOrderStatus(order.orderNo, randomStatus, {
                        operator: 'demo_generator',
                        remark: '示例数据生成'
                    });
                }
            }
            
            console.log(`[OrderDataModel] ✅ 示例数据生成完成`);
        },
        
        clearAllData() {
            console.warn('[OrderDataModel] ⚠️ 清空所有订单数据！');
            localStorage.removeItem(STORAGE_KEY);
            localStorage.removeItem(STATUS_LOG_KEY);
            console.log('[OrderDataModel] 数据已清空');
        },
        
        exportData() {
            const orders = getAllOrdersFromStorage();
            const logs = JSON.parse(localStorage.getItem(STATUS_LOG_KEY) || '[]');
            
            return {
                exportTime: new Date().toISOString(),
                version: 'v2026.04.14',
                totalOrders: orders.length,
                orders: orders,
                statusLogs: logs
            };
        },
        
        debugInfo() {
            const orders = getAllOrdersFromStorage();
            const logs = JSON.parse(localStorage.getItem(STATUS_LOG_KEY) || '[]');
            
            console.log('\n========== OrderDataModel 调试信息 ==========');
            console.log(`📦 总订单数: ${orders.length}`);
            console.log(`📋 状态日志数: ${logs.length}`);
            console.log(`👂 事件监听器数: ${eventListeners.length}`);
            
            if (orders.length > 0) {
                console.log('\n最近5笔订单:');
                orders.slice(0, 5).forEach((o, i) => {
                    console.log(`${i+1}. ${o.orderNo} | ${this.getStatusLabel(o.status)} | $${o.totalAmount.toFixed(2)} | ${o.source}`);
                });
            }
            
            const stats = this.getStatistics('all');
            console.log('\n统计摘要:');
            console.log(stats);
            
            console.log('==============================================\n');
            
            return {
                totalOrders: orders.length,
                totalLogs: logs.length,
                listenersCount: eventListeners.length,
                recentOrders: orders.slice(0, 5),
                statistics: stats
            };
        }
    };
})();

window.OrderDataModel = OrderDataModel;

console.log('✅ OrderDataModel 已加载');
console.log('📦 可通过 window.OrderDataModel 访问');

if (typeof module !== 'undefined' && module.exports) {
    module.exports = OrderDataModel;
}
