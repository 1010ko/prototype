// 实时数据支持 - 轮询机制

class RealTimeData {
    constructor() {
        this.interval = null;
        this.data = {
            sales: [12000, 19000, 30000, 50000, 65000, 80000],
            orders: [120, 80, 150, 60, 40],
            metrics: {
                health: 98.5,
                growth: 15.2,
                risk: 10000,
                balance: 100000
            }
        };
    }
    
    // 启动轮询
    startPolling(interval = 5000) {
        this.stopPolling(); // 先停止之前的轮询
        
        this.interval = setInterval(() => {
            this.updateData();
            this.notifyListeners();
        }, interval);
        
        console.log('实时数据轮询已启动，间隔：', interval, 'ms');
    }
    
    // 停止轮询
    stopPolling() {
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
            console.log('实时数据轮询已停止');
        }
    }
    
    // 更新数据（模拟）
    updateData() {
        const now = new Date();
        const hour = now.getHours();
        
        // 模拟销售额数据更新 - 根据时间调整变化幅度
        this.data.sales = this.data.sales.map((value, index) => {
            // 模拟不同时间段的销售波动
            let baseChange = 0;
            if (hour >= 8 && hour <= 12) {
                baseChange = Math.random() * 1500 - 500; // 上午销售增长
            } else if (hour >= 12 && hour <= 18) {
                baseChange = Math.random() * 2000 - 800; // 下午销售波动较大
            } else if (hour >= 18 && hour <= 22) {
                baseChange = Math.random() * 1800 - 600; // 晚上销售较好
            } else {
                baseChange = Math.random() * 500 - 250; // 凌晨销售较少
            }
            return Math.max(0, value + baseChange);
        });
        
        // 模拟订单量数据更新 - 与销售额相关联
        this.data.orders = this.data.orders.map((value, index) => {
            const salesChange = this.data.sales[index] - (this.data.sales[index] / 100); // 简单关联销售额变化
            const change = Math.floor(Math.random() * 15) - 3; // -3 到 12 的随机变化
            return Math.max(0, value + change);
        });
        
        // 模拟核心指标更新
        this.data.metrics = {
            health: Math.max(85, Math.min(100, this.data.metrics.health + (Math.random() * 0.8 - 0.3))),
            growth: Math.max(5, Math.min(30, this.data.metrics.growth + (Math.random() * 0.8 - 0.3))),
            risk: Math.max(5000, Math.min(50000, this.data.metrics.risk + (Math.random() * 1500 - 700))),
            balance: Math.max(50000, Math.min(200000, this.data.metrics.balance + (Math.random() * 8000 - 3000)))
        };
        
        // 添加更多模拟数据
        this.data.orderStatus = {
            pending: Math.floor(Math.random() * 500) + 800,
            processing: Math.floor(Math.random() * 800) + 2500,
            completed: Math.floor(Math.random() * 1000) + 15000,
            failed: Math.floor(Math.random() * 50) + 700,
            refunded: Math.floor(Math.random() * 30) + 120
        };
        
        this.data.supplierPerformance = [
            { name: 'SUP001', successRate: Math.max(90, Math.min(100, 98 + (Math.random() * 2 - 1))), responseTime: Math.max(500, Math.min(2000, 1200 + (Math.random() * 300 - 150))) },
            { name: 'SUP002', successRate: Math.max(85, Math.min(99, 95 + (Math.random() * 2 - 1))), responseTime: Math.max(800, Math.min(2500, 1500 + (Math.random() * 400 - 200))) },
            { name: 'SUP003', successRate: Math.max(80, Math.min(98, 92 + (Math.random() * 2 - 1))), responseTime: Math.max(600, Math.min(2200, 1300 + (Math.random() * 350 - 175))) },
            { name: 'SUP007', successRate: Math.max(60, Math.min(85, 75 + (Math.random() * 3 - 1.5))), responseTime: Math.max(1500, Math.min(5000, 3000 + (Math.random() * 800 - 400))) }
        ];
    }
    
    // 获取当前数据
    getData() {
        return JSON.parse(JSON.stringify(this.data));
    }
    
    // 通知监听器
    notifyListeners() {
        if (window.realTimeDataListeners) {
            window.realTimeDataListeners.forEach(listener => {
                try {
                    listener(this.getData());
                } catch (error) {
                    console.error('实时数据监听器执行错误:', error);
                }
            });
        }
    }
    
    // 添加监听器
    addListener(listener) {
        if (!window.realTimeDataListeners) {
            window.realTimeDataListeners = [];
        }
        window.realTimeDataListeners.push(listener);
    }
    
    // 移除监听器
    removeListener(listener) {
        if (window.realTimeDataListeners) {
            window.realTimeDataListeners = window.realTimeDataListeners.filter(l => l !== listener);
        }
    }
}

// 全局实例
window.realTimeData = new RealTimeData();

// 页面加载时启动轮询
window.addEventListener('DOMContentLoaded', function() {
    // 启动实时数据轮询
    window.realTimeData.startPolling();
    
    // 示例：更新图表数据
    if (typeof Chart !== 'undefined') {
        // 监听数据更新
        window.realTimeData.addListener(function(data) {
            // 更新销售额图表
            const salesChart = window.salesChart;
            if (salesChart) {
                salesChart.data.datasets[0].data = data.sales;
                salesChart.update();
            }
            
            // 更新订单量图表
            const orderChart = window.orderChart;
            if (orderChart) {
                orderChart.data.datasets[0].data = data.orders;
                orderChart.update();
            }
            
            // 更新核心指标
            updateMetrics(data.metrics);
        });
    }
});

// 更新核心指标
function updateMetrics(metrics) {
    const healthElement = document.querySelector('.stat-card:nth-child(1) .stat-value');
    const growthElement = document.querySelector('.stat-card:nth-child(2) .stat-value');
    const riskElement = document.querySelector('.stat-card:nth-child(3) .stat-value');
    const balanceElement = document.querySelector('.stat-card:nth-child(4) .stat-value');
    
    if (healthElement) {
        healthElement.textContent = metrics.health.toFixed(1) + '%';
    }
    
    if (growthElement) {
        growthElement.textContent = metrics.growth.toFixed(1) + '%';
    }
    
    if (riskElement) {
        riskElement.textContent = '$' + Math.round(metrics.risk).toLocaleString();
    }
    
    if (balanceElement) {
        balanceElement.textContent = '$' + Math.round(metrics.balance).toLocaleString();
    }
}