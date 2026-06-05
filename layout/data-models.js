/**
 * FuloMax 数据模型统一入口
 * 版本: v2026.04.14
 * 
 * 使用方法:
 * 在HTML页面中添加: <script src="../layout/data-models.js"></script>
 * 然后即可使用:
 *   - window.OrderDataModel (订单模型)
 *   - window.FinanceDataModel (财务模型)
 *   - window.InventoryDataModel (库存模型)
 *   - window.NotificationSystem (通知系统)
 */

(function() {
    console.log('🚀 FuloMax 数据模型加载中...');
    
    const models = [
        { name: 'OrderDataModel', file: 'order-data-model.js', loaded: false },
        { name: 'FinanceDataModel', file: 'finance-data-model.js', loaded: false },
        { name: 'CommissionDataModel', file: 'commission-data-model.js', loaded: false },
        { name: 'InventoryDataModel', file: 'inventory-data-model.js', loaded: false },
        { name: 'NotificationSystem', file: 'notification-system.js', loaded: false }
    ];
    
    let loadCount = 0;
    const totalModels = models.length;
    
    function checkAllLoaded() {
        loadCount++;
        
        if (loadCount === totalModels) {
            console.log('\n========================================');
            console.log('✅ 所有FuloMax数据模型加载完成！');
            console.log('========================================\n');
            console.log('可用的全局对象:');
            console.log('  📦 OrderDataModel      - 订单管理');
            console.log('  💰 FinanceDataModel    - 财务管理');
            console.log('  💵 CommissionDataModel - 佣金管理(双账户)');
            console.log('  📊 InventoryDataModel  - 库存管理');
            console.log('  🔔 NotificationSystem  - 通知系统');
            console.log('\n使用示例:');
            console.log('  OrderDataModel.createOrder({...})');
            console.log('  FinanceDataModel.recordTransaction({...})');
            console.log('  CommissionDataModel.createCommission({...})');
            console.log('  InventoryDataModel.reserveStockForOrder(...)');
            console.log('  NotificationSystem.send({...})');
            console.log('\n调试命令:');
            console.log('  OrderDataModel.debugInfo()');
            console.log('  FinanceDataModel.debugInfo()');
            console.log('  InventoryDataModel.debugInfo()');
            console.log('  NotificationSystem.debugInfo()');
            console.log('========================================\n');
            
            if (window.NotificationSystem) {
                setTimeout(() => {
                    NotificationSystem.initOrderStatusListener();
                }, 500);
            }
            
            document.dispatchEvent(new CustomEvent('fulomax-data-models-ready'));
        }
    }
    
    const basePath = (() => {
        const scripts = document.getElementsByTagName('script');
        const currentScript = scripts[scripts.length - 1];
        if (currentScript && currentScript.src) {
            return currentScript.src.substring(0, currentScript.lastIndexOf('/') + 1);
        }
        return './layout/';
    })();
    
    models.forEach(model => {
        try {
            const script = document.createElement('script');
            script.type = 'text/javascript';
            script.src = basePath + model.file;
            script.onload = () => {
                model.loaded = true;
                console.log(`  ✅ ${model.name} 已加载`);
                checkAllLoaded();
            };
            script.onerror = () => {
                console.error(`  ❌ ${model.name} 加载失败: ${model.file}`);
                checkAllLoaded();
            };
            document.head.appendChild(script);
        } catch (e) {
            console.error(`  ❌ ${model.name} 加载异常:`, e);
            checkAllLoaded();
        }
    });
    
    window.FuloMaxDataModels = {
        isReady: () => loadCount === totalModels,
        getStatus: () => ({
            total: totalModels,
            loaded: loadCount,
            models: models.map(m => ({ name: m.name, loaded: m.loaded }))
        }),
        generateSampleData: () => {
            if (window.OrderDataModel) OrderDataModel.generateSampleData(20);
            if (window.FinanceDataModel) FinanceDataModel.generateSampleData(30);
            if (window.InventoryDataModel) InventoryDataModel.generateSampleData('SUP001', 8);
            if (window.NotificationSystem) NotificationSystem.generateSampleData(15);
            console.log('✅ 示例数据生成完成！');
        },
        clearAllData: () => {
            if (window.OrderDataModel) OrderDataModel.clearAllData();
            if (window.FinanceDataModel) FinanceDataModel.clearAllData();
            if (window.InventoryDataModel) InventoryDataModel.clearAllData();
            if (window.NotificationSystem) NotificationSystem.clearAllData();
            console.log('⚠️ 所有数据已清空！');
        },
        debugAll: () => {
            console.log('\n========== FuloMax 全局调试信息 ==========\n');
            if (window.OrderDataModel) OrderDataModel.debugInfo();
            if (window.FinanceDataModel) FinanceDataModel.debugInfo();
            if (window.InventoryDataModel) InventoryDataModel.debugInfo();
            if (window.NotificationSystem) NotificationSystem.debugInfo();
            console.log('==============================================\n');
        }
    };
})();
