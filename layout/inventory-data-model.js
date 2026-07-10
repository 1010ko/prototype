/**
 * FuloMax 全局库存数据模型
 * 版本: v2026.04.14
 * 用途: 管理供应商实物库存、预占机制、库存预警
 */

const InventoryDataModel = (() => {
    const INVENTORY_KEY = 'fulomax_supplier_inventory';
    const INVENTORY_LOGS_KEY = 'fulomax_inventory_logs';
    const INVENTORY_ALERTS_KEY = 'fulomax_inventory_alerts';
    
    const INVENTORY_OPERATION = {
        INITIALIZE: 'initialize',
        REPLENISH: 'replenish',
        RESERVE: 'reserve',
        CONFIRM_SHIPMENT: 'confirm_shipment',
        CANCEL_RESERVATION: 'cancel_reservation',
        ADJUSTMENT: 'adjustment',
        RETURN: 'return'
    };
    
    let eventListeners = [];
    
    function getFromStorage(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            console.error(`[InventoryDataModel] 读取 ${key} 失败:`, e);
            return [];
        }
    }
    
    function saveToStorage(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
        } catch (e) {
            console.error(`[InventoryDataModel] 保存 ${key} 失败:`, e);
        }
    }
    
    function emitEvent(eventType, data) {
        console.log(`[InventoryDataModel] 📦 事件触发: ${eventType}`, data);
        eventListeners.forEach(listener => {
            try {
                if (listener.eventType === eventType || listener.eventType === '*') {
                    listener.callback(data);
                }
            } catch (e) {
                console.error('[InventoryDataModel] 事件监听器执行失败:', e);
            }
        });
    }
    
    function addInventoryLog(operation, data) {
        const logs = getFromStorage(INVENTORY_LOGS_KEY);
        logs.unshift({
            operation: operation,
            supplierId: data.supplierId,
            productId: data.productId,
            productName: data.productName,
            
            quantityChange: data.quantityChange || 0,
            beforeStock: data.beforeStock || 0,
            afterStock: data.afterStock || 0,
            
            reason: data.reason || '',
            relatedOrderNo: data.relatedOrderNo || null,
            operator: data.operator || 'system',
            
            timestamp: new Date().toISOString()
        });
        
        if (logs.length > 1000) {
            logs.pop();
        }
        
        saveToStorage(INVENTORY_LOGS_KEY, logs);
    }
    
    function checkAndCreateAlert(supplierId, productId, product, currentStock, safetyStock) {
        if (currentStock <= safetyStock) {
            const alerts = getFromStorage(INVENTORY_ALERTS_KEY);
            
            const existingAlert = alerts.find(
                a => a.supplierId === supplierId && 
                     a.productId === productId && 
                     a.status === 'active'
            );
            
            if (!existingAlert) {
                const alert = {
                    alertId: `ALERT-${Date.now()}`,
                    supplierId: supplierId,
                    productId: productId,
                    productName: product?.name || 'Unknown Product',
                    
                    currentStock: currentStock,
                    safetyStock: safetyStock,
                    shortageQuantity: safetyStock - currentStock,
                    
                    severity: currentStock === 0 ? 'critical' : 'warning',
                    status: 'active',
                    
                    createdAt: new Date().toISOString(),
                    resolvedAt: null,
                    resolvedBy: null
                };
                
                alerts.unshift(alert);
                saveToStorage(INVENTORY_ALERTS_KEY, alerts);
                
                emitEvent('inventory.alert', alert);
                
                console.warn(`[InventoryDataModel] ⚠️ 库存预警: ${product?.name} | 当前: ${currentStock} | 安全线: ${safetyStock}`);
                
                return alert;
            }
        }
        
        return null;
    }
    
    return {
        INVENTORY_OPERATION,
        
        initSupplierInventory(supplierId, products) {
            console.log(`[InventoryDataModel] 初始化供应商库存: ${supplierId}`, products);
            
            const allInventory = getFromStorage(INVENTORY_KEY);
            
            products.forEach(product => {
                const existingIndex = allInventory.findIndex(
                    item => item.supplierId === supplierId && item.productId === product.productId
                );
                
                const inventoryItem = {
                    supplierId: supplierId,
                    productId: product.productId,
                    name: product.name || 'Unknown Product',
                    sku: product.sku || `SKU-${product.productId}`,
                    category: product.category || 'default',
                    
                    totalStock: product.stock || 0,
                    availableStock: product.stock || 0,
                    reservedStock: 0,
                    
                    safetyStock: product.safetyStock || Math.floor((product.stock || 10) * 0.2),
                    minOrderQuantity: product.minOrderQuantity || 1,
                    
                    unitCost: product.unitCost || 0,
                    sellingPrice: product.sellingPrice || 0,
                    
                    warehouseLocation: product.warehouseLocation || 'Default Warehouse',
                    
                    lastRestockedAt: new Date().toISOString(),
                    lastUpdated: new Date().toISOString(),
                    
                    metadata: product.metadata || {}
                };
                
                if (existingIndex >= 0) {
                    allInventory[existingIndex] = inventoryItem;
                    addInventoryLog(INVENTORY_OPERATION.INITIALIZE, {
                        supplierId: supplierId,
                        productId: product.productId,
                        productName: inventoryItem.name,
                        beforeStock: 0,
                        afterStock: inventoryItem.totalStock,
                        quantityChange: inventoryItem.totalStock,
                        reason: '重新初始化库存'
                    });
                } else {
                    allInventory.push(inventoryItem);
                    addInventoryLog(INVENTORY_OPERATION.INITIALIZE, {
                        supplierId: supplierId,
                        productId: product.productId,
                        productName: inventoryItem.name,
                        beforeStock: 0,
                        afterStock: inventoryItem.totalStock,
                        quantityChange: inventoryItem.totalStock,
                        reason: '初始化库存'
                    });
                }
            });
            
            saveToStorage(INVENTORY_KEY, allInventory);
            
            emitEvent('inventory.initialized', { supplierId, count: products.length });
            
            console.log(`[InventoryDataModel] ✅ 库存初始化完成: ${products.length} 个商品`);
            
            this.checkAllSafetyLevels(supplierId);
            
            return true;
        },
        
        reserveStockForOrder(supplierId, productId, quantity, orderNo) {
            console.log(`[InventoryDataModel] 预占库存: ${productId} ×${quantity} | 订单: ${orderNo}`);
            
            const allInventory = getFromStorage(INVENTORY_KEY);
            const index = allInventory.findIndex(
                item => item.supplierId === supplierId && item.productId === productId
            );
            
            if (index === -1) {
                console.error(`[InventoryDataModel] ❌ 库存项不存在: ${supplierId}/${productId}`);
                return { success: false, error: '库存项不存在' };
            }
            
            const item = allInventory[index];
            
            if (item.availableStock < quantity) {
                console.error(`[InventoryDataModel] ❌ 库存不足: 需要${quantity}, 可用${item.availableStock}`);
                emitEvent('inventory.insufficient', {
                    supplierId, productId, orderNo,
                    requested: quantity, available: item.availableStock
                });
                return { success: false, error: '库存不足', available: item.availableStock };
            }
            
            const beforeAvailable = item.availableStock;
            
            item.availableStock -= quantity;
            item.reservedStock += quantity;
            item.lastUpdated = new Date().toISOString();
            
            allInventory[index] = item;
            saveToStorage(INVENTORY_KEY, allInventory);
            
            addInventoryLog(INVENTORY_OPERATION.RESERVE, {
                supplierId: supplierId,
                productId: productId,
                productName: item.name,
                quantityChange: -quantity,
                beforeStock: beforeAvailable,
                afterStock: item.availableStock,
                relatedOrderNo: orderNo,
                reason: `订单预占: ${orderNo}`
            });
            
            this.checkAndCreateAlert(supplierId, productId, item, item.availableStock, item.safetyStock);
            
            emitEvent('inventory.reserved', {
                supplierId, productId, orderNo,
                quantity, remaining: item.availableStock
            });
            
            console.log(`[InventoryDataModel] ✅ 库存预占成功 | 剩余可用: ${item.availableStock}`);
            
            return { success: true, item };
        },
        
        confirmShipment(supplierId, productId, quantity, orderNo) {
            console.log(`[InventoryDataModel] 确认发货扣减: ${productId} ×${quantity} | 订单: ${orderNo}`);
            
            const allInventory = getFromStorage(INVENTORY_KEY);
            const index = allInventory.findIndex(
                item => item.supplierId === supplierId && item.productId === productId
            );
            
            if (index === -1) {
                return { success: false, error: '库存项不存在' };
            }
            
            const item = allInventory[index];
            
            if (item.reservedStock < quantity) {
                return { success: false, error: '预占库存不足', reserved: item.reservedStock };
            }
            
            item.reservedStock -= quantity;
            item.totalStock -= quantity;
            item.lastUpdated = new Date().toISOString();
            
            allInventory[index] = item;
            saveToStorage(INVENTORY_KEY, allInventory);
            
            addInventoryLog(INVENTORY_OPERATION.CONFIRM_SHIPMENT, {
                supplierId: supplierId,
                productId: productId,
                productName: item.name,
                quantityChange: -quantity,
                beforeStock: item.totalStock + quantity,
                afterStock: item.totalStock,
                relatedOrderNo: orderNo,
                reason: `发货扣减: ${orderNo}`
            });
            
            this.checkAndCreateAlert(supplierId, productId, item, item.availableStock, item.safetyStock);
            
            emitEvent('inventory.shipped', {
                supplierId, productId, orderNo,
                quantity, remainingTotal: item.totalStock
            });
            
            console.log(`[InventoryDataModel] ✅ 发货扣减成功 | 总库存: ${item.totalStock}`);
            
            return { success: true, item };
        },
        
        replenishStock(supplierId, productId, quantity, sourceInfo = {}) {
            console.log(`[InventoryDataModel] 补货入库: ${productId} +${quantity}`);
            
            const allInventory = getFromStorage(INVENTORY_KEY);
            const index = allInventory.findIndex(
                item => item.supplierId === supplierId && item.productId === productId
            );
            
            if (index === -1) {
                console.warn(`[InventoryDataModel] ⚠️ 库存项不存在，自动创建`);
                
                const newItem = {
                    supplierId: supplierId,
                    productId: productId,
                    name: sourceInfo.name || 'New Product',
                    
                    totalStock: quantity,
                    availableStock: quantity,
                    reservedStock: 0,
                    
                    safetyStock: Math.floor(quantity * 0.2),
                    minOrderQuantity: 1,
                    
                    lastRestockedAt: new Date().toISOString(),
                    lastUpdated: new Date().toISOString()
                };
                
                allInventory.push(newItem);
                saveToStorage(INVENTORY_KEY, allInventory);
                
                addInventoryLog(INVENTORY_OPERATION.REPLENISH, {
                    supplierId: supplierId,
                    productId: productId,
                    productName: newItem.name,
                    quantityChange: quantity,
                    beforeStock: 0,
                    afterStock: quantity,
                    reason: `新商品入库: ${sourceInfo.reason || '首次补货'}`
                });
                
                return { success: true, item: newItem };
            }
            
            const item = allInventory[index];
            const beforeTotal = item.totalStock;
            
            item.totalStock += quantity;
            item.availableStock += quantity;
            item.lastRestockedAt = new Date().toISOString();
            item.lastUpdated = new Date().toISOString();
            
            allInventory[index] = item;
            saveToStorage(INVENTORY_KEY, allInventory);
            
            addInventoryLog(INVENTORY_OPERATION.REPLENISH, {
                supplierId: supplierId,
                productId: productId,
                productName: item.name,
                quantityChange: quantity,
                beforeStock: beforeTotal,
                afterStock: item.totalStock,
                reason: sourceInfo.reason || '补货入库',
                metadata: sourceInfo.metadata
            });
            
            this.resolveAlertIfResolved(supplierId, productId, item);
            
            emitEvent('inventory.replenished', {
                supplierId, productId,
                quantity, newTotal: item.totalStock
            });
            
            console.log(`[InventoryDataModel] ✅ 补货成功 | 新总库存: ${item.totalStock}`);
            
            return { success: true, item };
        },
        
        cancelReservation(supplierId, productId, quantity, orderNo, reason = '') {
            console.log(`[InventoryDataModel] 取消预占: ${productId} +${quantity} | 订单: ${orderNo}`);
            
            const allInventory = getFromStorage(INVENTORY_KEY);
            const index = allInventory.findIndex(
                item => item.supplierId === supplierId && item.productId === productId
            );
            
            if (index === -1) {
                return { success: false, error: '库存项不存在' };
            }
            
            const item = allInventory[index];
            
            item.reservedStock -= quantity;
            item.availableStock += quantity;
            item.lastUpdated = new Date().toISOString();
            
            allInventory[index] = item;
            saveToStorage(INVENTORY_KEY, allInventory);
            
            addInventoryLog(INVENTORY_OPERATION.CANCEL_RESERVATION, {
                supplierId: supplierId,
                productId: productId,
                productName: item.name,
                quantityChange: quantity,
                beforeStock: item.availableStock - quantity,
                afterStock: item.availableStock,
                relatedOrderNo: orderNo,
                reason: reason || `取消订单释放预占: ${orderNo}`
            });
            
            emitEvent('inventory.cancelled', {
                supplierId, productId, orderNo,
                quantity, released: item.availableStock
            });
            
            return { success: true, item };
        },
        
        getInventoryBySupplier(supplierId) {
            const allInventory = getFromStorage(INVENTORY_KEY);
            return allInventory.filter(item => item.supplierId === supplierId);
        },
        
        getInventoryItem(supplierId, productId) {
            const allInventory = getFromStorage(INVENTORY_KEY);
            return allInventory.find(
                item => item.supplierId === supplierId && item.productId === productId
            ) || null;
        },
        
        getAllInventory() {
            return getFromStorage(INVENTORY_KEY);
        },
        
        syncToDistributorView(distributorId, filters = {}) {
            console.log(`[InventoryDataModel] 同步库存到企业用户视图: ${distributorId}`);
            
            const allInventory = getFromStorage(INVENTORY_KEY);
            let distributorView = allInventory.map(item => ({
                ...item,
                isAvailable: item.availableStock > 0,
                canFulfillMinOrder: item.availableStock >= item.minOrderQuantity,
                stockStatus: item.availableStock === 0 ? 'out_of_stock' :
                              item.availableStock <= item.safetyStock ? 'low_stock' :
                              'in_stock'
            }));
            
            if (filters.category) {
                distributorView = distributorView.filter(item => item.category === filters.category);
            }
            
            if (filters.onlyAvailable) {
                distributorView = distributorView.filter(item => item.isAvailable);
            }
            
            emitEvent('inventory.synced', { distributorId, itemCount: distributorView.length });
            
            return distributorView;
        },
        
        checkAllSafetyLevels(supplierId) {
            console.log(`[InventoryDataModel] 检查安全库存水平: ${supplierId}`);
            
            const items = this.getInventoryBySupplier(supplierId);
            const alerts = [];
            
            items.forEach(item => {
                const alert = checkAndCreateAlert(
                    supplierId, item.productId, item, item.availableStock, item.safetyStock
                );
                if (alert) {
                    alerts.push(alert);
                }
            });
            
            return alerts;
        },
        
        resolveAlertIfResolved(supplierId, productId, updatedItem) {
            const alerts = getFromStorage(INVENTORY_ALERTS_KEY);
            const alertIndex = alerts.findIndex(
                a => a.supplierId === supplierId &&
                     a.productId === productId &&
                     a.status === 'active'
            );
            
            if (alertIndex >= 0 && updatedItem.availableStock > updatedItem.safetyStock) {
                alerts[alertIndex].status = 'resolved';
                alerts[alertIndex].resolvedAt = new Date().toISOString();
                alerts[alertIndex].resolvedBy = 'auto';
                
                saveToStorage(INVENTORY_ALERTS_KEY, alerts);
                
                emitEvent('inventory.alert.resolved', alerts[alertIndex]);
                
                console.log(`[InventoryDataModel] ✅ 预警已解除: ${updatedItem.name}`);
            }
        },
        
        getActiveAlerts(filters = {}) {
            let alerts = getFromStorage(INVENTORY_ALERTS_KEY).filter(a => a.status === 'active');
            
            if (filters.supplierId) {
                alerts = alerts.filter(a => a.supplierId === filters.supplierId);
            }
            
            if (filters.severity) {
                alerts = alerts.filter(a => a.severity === filters.severity);
            }
            
            return alerts;
        },
        
        getInventoryLogs(filters = {}) {
            let logs = getFromStorage(INVENTORY_LOGS_KEY);
            
            if (filters.supplierId) {
                logs = logs.filter(l => l.supplierId === filters.supplierId);
            }
            
            if (filters.productId) {
                logs = logs.filter(l => l.productId === filters.productId);
            }
            
            if (filters.operation) {
                logs = logs.filter(l => l.operation === filters.operation);
            }
            
            if (filters.limit) {
                logs = logs.slice(0, filters.limit);
            }
            
            return logs;
        },
        
        getInventoryStatistics(supplierId) {
            const items = this.getInventoryBySupplier(supplierId);
            const alerts = this.getActiveAlerts({ supplierId });
            
            const stats = {
                totalProducts: items.length,
                totalStock: items.reduce((sum, item) => sum + item.totalStock, 0),
                totalAvailable: items.reduce((sum, item) => sum + item.availableStock, 0),
                totalReserved: items.reduce((sum, item) => sum + item.reservedStock, 0),
                
                inStockCount: items.filter(i => i.availableStock > i.safetyStock).length,
                lowStockCount: items.filter(i => i.availableStock > 0 && i.availableStock <= i.safetyStock).length,
                outOfStockCount: items.filter(i => i.availableStock === 0).length,
                
                activeAlerts: alerts.length,
                criticalAlerts: alerts.filter(a => a.severity === 'critical').length,
                warningAlerts: alerts.filter(a => a.severity === 'warning').length,
                
                totalValue: items.reduce((sum, item) => sum + (item.totalStock * item.unitCost), 0)
            };
            
            stats.healthScore = Math.max(0, 100 - (stats.lowStockCount * 5) - (stats.outOfStockCount * 15) - (stats.criticalAlerts * 10));
            
            return stats;
        },
        
        on(eventType, callback) {
            eventListeners.push({ eventType, callback });
        },
        
        off(eventType, callback) {
            eventListeners = eventListeners.filter(
                listener => !(listener.eventType === eventType && listener.callback === callback)
            );
        },
        
        generateSampleData(supplierId = 'SUP001', productCount = 8) {
            console.log(`[InventoryDataModel] 为供应商 ${supplierId} 生成 ${productCount} 个商品的示例库存...`);
            
            const sampleProducts = [
                { productId: 'P001', name: '智能手表 Pro Max', category: 'electronics', stock: 150, unitCost: 85, sellingPrice: 168 },
                { productId: 'P002', name: '无线蓝牙耳机 V5', category: 'electronics', stock: 280, unitCost: 25, sellingPrice: 59 },
                { productId: 'P003', name: '便携式充电宝 20000mAh', category: 'accessories', stock: 95, unitCost: 18, sellingPrice: 45 },
                { productId: 'P004', name: '手机保护壳 (通用款)', category: 'accessories', stock: 520, unitCost: 3, sellingPrice: 12 },
                { productId: 'P005', name: 'USB-C 快充数据线', category: 'accessories', stock: 340, unitCost: 4, sellingPrice: 9.99 },
                { productId: 'P006', name: '智能手环 Fitness Tracker', category: 'wearables', stock: 75, unitCost: 35, sellingPrice: 79 },
                { productId: 'P007', name: '迷你投影仪 Portable', category: 'electronics', stock: 30, unitCost: 120, sellingPrice: 299 },
                { productId: 'P008', name: '机械键盘 RGB背光', category: 'peripherals', stock: 120, unitCost: 45, sellingPrice: 98 }
            ];
            
            this.initSupplierInventory(supplierId, sampleProducts.slice(0, productCount));
            
            console.log('[InventoryDataModel] ✅ 示例库存数据生成完成');
        },
        
        clearAllData() {
            console.warn('[InventoryDataModel] ⚠️ 清空所有库存数据！');
            localStorage.removeItem(INVENTORY_KEY);
            localStorage.removeItem(INVENTORY_LOGS_KEY);
            localStorage.removeItem(INVENTORY_ALERTS_KEY);
        },
        
        exportData() {
            return {
                exportTime: new Date().toISOString(),
                version: 'v2026.04.14',
                inventory: getFromStorage(INVENTORY_KEY),
                logs: getFromStorage(INVENTORY_LOGS_KEY),
                alerts: getFromStorage(INVENTORY_ALERTS_KEY)
            };
        },
        
        debugInfo() {
            const inventory = getFromStorage(INVENTORY_KEY);
            const logs = getFromStorage(INVENTORY_LOGS_KEY);
            const alerts = getFromStorage(INVENTORY_ALERTS_KEY);
            
            console.log('\n========== InventoryDataModel 调试信息 ==========');
            console.log(`📦 库存项总数: ${inventory.length}`);
            console.log(`📋 操作日志数: ${logs.length}`);
            console.log(`⚠️ 活跃预警数: ${alerts.length}`);
            
            if (inventory.length > 0) {
                const totalStock = inventory.reduce((sum, item) => sum + item.totalStock, 0);
                const totalAvailable = inventory.reduce((sum, item) => sum + item.availableStock, 0);
                const totalReserved = inventory.reduce((sum, item) => sum + item.reservedStock, 0);
                
                console.log('\n库存汇总:');
                console.log(`  总库存量: ${totalStock}`);
                console.log(`  可用量: ${totalAvailable}`);
                console.log(`  已预占: ${totalReserved}`);
                
                console.log('\n库存明细 (前5个):');
                inventory.slice(0, 5).forEach((item, i) => {
                    console.log(`${i+1}. ${item.name}: 总${item.totalStock} | 可用${item.availableStock} | 预占${item.reservedStock}`);
                });
            }
            
            if (alerts.length > 0) {
                console.log('\n活跃预警:');
                alerts.filter(a => a.status === 'active').slice(0, 5).forEach((alert, i) => {
                    console.log(`${i+1}. [${alert.severity.toUpperCase()}] ${alert.productName}: ${alert.currentStock}/${alert.safetyStock}`);
                });
            }
            
            console.log('==============================================\n');
            
            return {
                totalItems: inventory.length,
                totalLogs: logs.length,
                activeAlerts: alerts.filter(a => a.status === 'active').length,
                summary: {
                    totalStock: inventory.reduce((sum, item) => sum + item.totalStock, 0),
                    totalAvailable: inventory.reduce((sum, item) => sum + item.availableStock, 0)
                }
            };
        }
    };
})();

window.InventoryDataModel = InventoryDataModel;

console.log('✅ InventoryDataModel 已加载');
console.log('📦 可通过 window.InventoryDataModel 访问');

if (typeof module !== 'undefined' && module.exports) {
    module.exports = InventoryDataModel;
}
