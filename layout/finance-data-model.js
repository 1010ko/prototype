/**
 * FuloMax 全局财务数据模型
 * 版本: v2026.04.14
 * 用途: 管理交易流水、余额、分润计算
 */

const FinanceDataModel = (() => {
    const TRANSACTIONS_KEY = 'fulomax_transactions';
    const BALANCES_KEY = 'fulomax_balances';
    const PROFIT_RECORDS_KEY = 'fulomax_profit_records';
    const SETTLEMENTS_KEY = 'fulomax_settlements';
    
    const TRANSACTION_TYPE = {
        INCOME: 'income',
        EXPENSE: 'expense',
        SETTLEMENT_IN: 'settlement_in',
        SETTLEMENT_OUT: 'settlement_out',
        REFUND: 'refund',
        ADJUSTMENT: 'adjustment'
    };
    
    const TRANSACTION_CATEGORY = {
        ORDER_PAYMENT: 'order_payment',
        PLATFORM_FEE: 'platform_fee',
        SUPPLIER_PAYMENT: 'supplier_payment',
        DISTRIBUTOR_COMMISSION: 'distributor_commission',
        AGENT_REBATE: 'agent_rebate',
        REFUND_ISSUED: 'refund_issued',
        REFUND_RECEIVED: 'refund_received',
        SYSTEM_ADJUSTMENT: 'system_adjustment'
    };
    
    const PARTY_TYPES = {
        PLATFORM: 'platform',
        SUPPLIER: 'supplier',
        DISTRIBUTOR: 'distributor',
        AGENT: 'agent',
        CONSUMER: 'consumer'
    };
    
    const DEFAULT_SHARING_RULES = {
        platform: { rate: 0.055, label: '平台技术服务费与利润' },
        supplier: { rate: 0.915, label: '供应商货款', settlementCycle: 'T+7' },
        distributor: { rate: 0.04, label: '分销商佣金(3-5%)', settlementCycle: '周结' },
        agent: { rate: 0.004, label: '区域代理分成(10%×佣金)', settlementCycle: 'T+7' },
        reserve: { rate: 0.006, label: '支付渠道手续费' }
    };
    
    let eventListeners = [];
    
    function generateTransactionId() {
        return 'TXN' + Date.now() + Math.floor(Math.random() * 1000);
    }
    
    function getFromStorage(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            console.error(`[FinanceDataModel] 读取 ${key} 失败:`, e);
            return [];
        }
    }
    
    function saveToStorage(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
        } catch (e) {
            console.error(`[FinanceDataModel] 保存 ${key} 失败:`, e);
        }
    }
    
    function emitEvent(eventType, data) {
        console.log(`[FinanceDataModel] 💰 事件触发: ${eventType}`, data);
        eventListeners.forEach(listener => {
            try {
                if (listener.eventType === eventType || listener.eventType === '*') {
                    listener.callback(data);
                }
            } catch (e) {
                console.error('[FinanceDataModel] 事件监听器执行失败:', e);
            }
        });
    }
    
    function initBalance(partyId, partyType) {
        const balances = getFromStorage(BALANCES_KEY);
        if (!balances.find(b => b.partyId === partyId)) {
            balances.push({
                partyId: partyId,
                partyType: partyType,
                availableBalance: 0,
                frozenBalance: 0,
                totalIncome: 0,
                totalExpense: 0,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            });
            saveToStorage(BALANCES_KEY, balances);
        }
    }
    
    return {
        TRANSACTION_TYPE,
        TRANSACTION_CATEGORY,
        PARTY_TYPES,
        DEFAULT_SHARING_RULES,
        
        recordTransaction(txData) {
            console.log('[FinanceDataModel] 📝 记录交易流水...', txData);
            
            const transaction = {
                txnId: generateTransactionId(),
                type: txData.type || TRANSACTION_TYPE.INCOME,
                category: txData.category || TRANSACTION_CATEGORY.ORDER_PAYMENT,
                
                amount: txData.amount || 0,
                currency: txData.currency || 'USD',
                
                partyId: txData.partyId || 'platform',
                partyType: txData.partyType || PARTY_TYPES.PLATFORM,
                
                relatedOrderNo: txData.relatedOrderNo || null,
                relatedTransactionId: txData.relatedTransactionId || null,
                
                paymentMethod: txData.paymentMethod || null,
                channel: txData.channel || null,
                
                status: txData.status || 'completed',
                remark: txData.remark || '',
                
                metadata: txData.metadata || {},
                
                createdAt: new Date().toISOString(),
                createdBy: txData.createdBy || 'system'
            };
            
            const transactions = getFromStorage(TRANSACTIONS_KEY);
            transactions.unshift(transaction);
            saveToStorage(TRANSACTIONS_KEY, transactions);
            
            this.updateBalance(transaction.partyId, transaction.amount, transaction.type);
            
            emitEvent('transaction.recorded', transaction);
            
            console.log(`[FinanceDataModel] ✅ 交易记录成功: ${transaction.txnId} | $${transaction.amount}`);
            return transaction;
        },
        
        updateBalance(partyId, amount, type) {
            const balances = getFromStorage(BALANCES_KEY);
            let balance = balances.find(b => b.partyId === partyId);
            
            if (!balance) {
                console.warn(`[FinanceDataModel] ⚠️ 余额账户不存在，自动创建: ${partyId}`);
                initBalance(partyId, PARTY_TYPES.PLATFORM);
                balance = balances.find(b => b.partyId === partyId);
            }
            
            if (type === TRANSACTION_TYPE.INCOME || type === TRANSACTION_TYPE.SETTLEMENT_IN) {
                balance.availableBalance += amount;
                balance.totalIncome += amount;
            } else if (type === TRANSACTION_TYPE.EXPENSE || type === TRANSACTION_TYPE.SETTLEMENT_OUT || type === TRANSACTION_TYPE.REFUND) {
                balance.availableBalance -= amount;
                balance.totalExpense += amount;
            }
            
            balance.updatedAt = new Date().toISOString();
            
            const index = balances.findIndex(b => b.partyId === partyId);
            balances[index] = balance;
            saveToStorage(BALANCES_KEY, balances);
            
            emitEvent('balance.updated', balance);
            
            return balance;
        },
        
        getBalance(partyId) {
            const balances = getFromStorage(BALANCES_KEY);
            return balances.find(b => b.partyId === partyId) || null;
        },
        
        getAllBalances() {
            return getFromStorage(BALANCES_KEY);
        },
        
        triggerProfitSharing(orderNo) {
            console.log(`[FinanceDataModel] 🎯 触发分润计算: ${orderNo}`);
            
            if (!window.OrderDataModel) {
                console.error('[FinanceDataModel] ❌ OrderDataModel 未加载');
                return null;
            }
            
            const order = OrderDataModel.getOrder(orderNo);
            if (!order) {
                console.error(`[FinanceDataModel] ❌ 订单不存在: ${orderNo}`);
                return null;
            }
            
            const netAmount = order.totalAmount - (order.discount || 0);
            
            const sharingCalculation = {
                orderId: orderNo,
                grossAmount: order.totalAmount,
                discount: order.discount || 0,
                netAmount: netAmount,
                currency: order.currency,
                
                breakdown: [],
                
                calculatedAt: new Date().toISOString(),
                status: 'pending_settlement'
            };
            
            Object.keys(DEFAULT_SHARING_RULES).forEach(partyKey => {
                const rule = DEFAULT_SHARING_RULES[partyKey];
                const shareAmount = parseFloat((netAmount * rule.rate).toFixed(2));
                
                let targetPartyId = 'platform';
                if (partyKey === 'supplier') targetPartyId = order.allocationInfo?.supplierId || 'supplier_default';
                if (partyKey === 'distributor') targetPartyId = order.metadata?.distributorId || 'distributor_default';
                if (partyKey === 'agent') targetPartyId = order.metadata?.agentId || 'agent_default';
                
                const shareRecord = {
                    party: partyKey,
                    partyId: targetPartyId,
                    rate: rule.rate,
                    label: rule.label,
                    amount: shareAmount,
                    percentage: ((shareAmount / netAmount) * 100).toFixed(2) + '%',
                    settlementCycle: rule.settlementCycle || null,
                    status: 'pending_settlement',
                    settledAt: null
                };
                
                sharingCalculation.breakdown.push(shareRecord);
                
                this.recordTransaction({
                    type: TRANSACTION_TYPE.EXPENSE,
                    category: `profit_share_${partyKey}`,
                    amount: shareAmount,
                    partyId: 'platform',
                    partyType: PARTY_TYPES.PLATFORM,
                    relatedOrderNo: orderNo,
                    remark: `${rule.label}: ${rule.rate * 100}%`,
                    metadata: { profitSharing: true, party: partyKey }
                });
            });
            
            const profitRecords = getFromStorage(PROFIT_RECORDS_KEY);
            profitRecords.unshift(sharingCalculation);
            saveToStorage(PROFIT_RECORDS_KEY, profitRecords);
            
            emitEvent('profit.calculated', sharingCalculation);
            
            console.log('[FinanceDataModel] ✅ 分润计算完成:', sharingCalculation.breakdown);
            
            return sharingCalculation;
        },
        
        getTransactions(filters = {}) {
            let transactions = getFromStorage(TRANSACTIONS_KEY);
            
            if (filters.type) {
                transactions = transactions.filter(t => t.type === filters.type);
            }
            
            if (filters.category) {
                transactions = transactions.filter(t => t.category === filters.category);
            }
            
            if (filters.partyId) {
                transactions = transactions.filter(t => t.partyId === filters.partyId);
            }
            
            if (filters.relatedOrderNo) {
                transactions = transactions.filter(t => t.relatedOrderNo === filters.relatedOrderNo);
            }
            
            if (filters.status) {
                transactions = transactions.filter(t => t.status === filters.status);
            }
            
            if (filters.dateFrom) {
                transactions = transactions.filter(t => t.createdAt >= filters.dateFrom);
            }
            
            if (filters.dateTo) {
                transactions = transactions.filter(t => t.createdAt <= filters.dateTo);
            }
            
            if (filters.minAmount !== undefined) {
                transactions = transactions.filter(t => t.amount >= filters.minAmount);
            }
            
            if (filters.maxAmount !== undefined) {
                transactions = transactions.filter(t => t.amount <= filters.maxAmount);
            }
            
            if (filters.sortBy) {
                const field = filters.sortBy;
                const direction = filters.sortOrder || 'desc';
                transactions.sort((a, b) => {
                    if (direction === 'asc') {
                        return a[field] > b[field] ? 1 : -1;
                    } else {
                        return a[field] < b[field] ? 1 : -1;
                    }
                });
            }
            
            if (filters.limit) {
                transactions = transactions.slice(0, filters.limit);
            }
            
            return transactions;
        },
        
        getProfitRecords(filters = {}) {
            let records = getFromStorage(PROFIT_RECORDS_KEY);
            
            if (filters.orderId) {
                records = records.filter(r => r.orderId === filters.orderId);
            }
            
            if (filters.status) {
                records = records.filter(r => r.status === filters.status);
            }
            
            if (filters.dateFrom) {
                records = records.filter(r => r.calculatedAt >= filters.dateFrom);
            }
            
            return records;
        },
        
        getSettlements(filters = {}) {
            let settlements = getFromStorage(SETTLEMENTS_KEY);
            
            if (filters.partyId) {
                settlements = settlements.filter(s => s.partyId === filters.partyId);
            }
            
            if (filters.status) {
                settlements = settlements.filter(s => s.status === filters.status);
            }
            
            return settlements;
        },
        
        createSettlement(settlementData) {
            console.log('[FinanceDataModel] 📋 创建结算单...', settlementData);
            
            const settlement = {
                settlementId: 'SET' + Date.now(),
                
                partyId: settlementData.partyId,
                partyType: settlementData.partyType,
                partyName: settlementData.partyName || '',
                
                periodStart: settlementData.periodStart,
                periodEnd: settlementData.periodEnd,
                
                orderCount: settlementData.orderCount || 0,
                totalGrossAmount: settlementData.totalGrossAmount || 0,
                totalNetAmount: settlementData.totalNetAmount || 0,
                feeDeduction: settlementData.feeDeduction || 0,
                settleableAmount: settlementData.settleableAmount || 0,
                
                orders: settlementData.orders || [],
                
                status: 'pending',
                createdAt: new Date().toISOString(),
                expectedSettleDate: settlementData.expectedSettleDate || null,
                settledAt: null,
                
                bankAccount: settlementData.bankAccount || {},
                remark: settlementData.remark || ''
            };
            
            const settlements = getFromStorage(SETTLEMENTS_KEY);
            settlements.unshift(settlement);
            saveToStorage(SETTLEMENTS_KEY, settlements);
            
            emitEvent('settlement.created', settlement);
            
            console.log(`[FinanceDataModel] ✅ 结算单创建成功: ${settlement.settlementId}`);
            return settlement;
        },
        
        processRefund(refundData) {
            console.log('[FinanceDataModel] 💸 处理退款...', refundData);
            
            const refundTxn = this.recordTransaction({
                type: TRANSACTION_TYPE.REFUND,
                category: TRANSACTION_CATEGORY.REFUND_ISSUED,
                amount: refundData.amount,
                partyId: 'platform',
                partyType: PARTY_TYPES.PLATFORM,
                relatedOrderNo: refundData.orderNo,
                remark: `退款原因: ${refundData.reason}`,
                metadata: { 
                    refundReason: refundData.reason,
                    refundMethod: refundData.refundMethod,
                    originalPaymentMethod: refundData.originalPaymentMethod
                }
            });
            
            if (window.OrderDataModel) {
                OrderDataModel.updateOrderStatus(refundData.orderNo, 'refunding', {
                    operator: 'refund_system',
                    remark: `退款金额: $${refundData.amount}`
                });
            }
            
            setTimeout(() => {
                if (window.OrderDataModel) {
                    OrderDataModel.updateOrderStatus(refundData.orderNo, 'refunded', {
                        operator: 'refund_system',
                        remark: '退款已完成'
                    });
                    
                    this.recordTransaction({
                        type: TRANSACTION_TYPE.EXPENSE,
                        category: TRANSACTION_CATEGORY.REFUND_RECEIVED,
                        amount: refundData.amount,
                        partyId: refundData.consumerPartyId || 'consumer_refund',
                        partyType: PARTY_TYPES.CONSUMER,
                        relatedOrderNo: refundData.orderNo,
                        relatedTransactionId: refundTxn.txnId,
                        remark: '退款已到账消费者'
                    });
                }
                
                emitEvent('refund.completed', { orderNo: refundData.orderNo, amount: refundData.amount });
            }, 2000);
            
            emitEvent('refund.initiated', refundTxn);
            
            return refundTxn;
        },
        
        getFinancialSummary(dateRange = 'today') {
            const transactions = this.getTransactions({});
            let filtered = transactions;
            
            const now = new Date();
            const today = now.toISOString().split('T')[0];
            
            switch (dateRange) {
                case 'today':
                    filtered = transactions.filter(t => t.createdAt.startsWith(today));
                    break;
                case 'week':
                    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                    filtered = transactions.filter(t => t.createdAt >= weekAgo.toISOString());
                    break;
                case 'month':
                    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                    filtered = transactions.filter(t => t.createdAt >= monthAgo.toISOString());
                    break;
            }
            
            const summary = {
                totalTransactions: filtered.length,
                totalIncome: filtered
                    .filter(t => [TRANSACTION_TYPE.INCOME, TRANSACTION_TYPE.SETTLEMENT_IN].includes(t.type))
                    .reduce((sum, t) => sum + t.amount, 0),
                totalExpense: filtered
                    .filter(t => [TRANSACTION_TYPE.EXPENSE, TRANSACTION_TYPE.SETTLEMENT_OUT, TRANSACTION_TYPE.REFUND].includes(t.type))
                    .reduce((sum, t) => sum + t.amount, 0),
                netProfit: 0,
                
                byCategory: {},
                byType: {},
                
                pendingSettlements: 0,
                completedSettlements: 0
            };
            
            summary.netProfit = summary.totalIncome - summary.totalExpense;
            
            filtered.forEach(txn => {
                summary.byCategory[txn.category] = (summary.byCategory[txn.category] || 0) + txn.amount;
                summary.byType[txn.type] = (summary.byType[txn.type] || 0) + txn.amount;
            });
            
            const settlements = this.getSettlements({ status: 'pending' });
            summary.pendingSettlements = settlements.reduce((sum, s) => sum + s.settleableAmount, 0);
            
            const completedSettlements = this.getSettlements({ status: 'completed' });
            summary.completedSettlements = completedSettlements.length;
            
            return summary;
        },
        
        on(eventType, callback) {
            eventListeners.push({ eventType, callback });
        },
        
        off(eventType, callback) {
            eventListeners = eventListeners.filter(
                listener => !(listener.eventType === eventType && listener.callback === callback)
            );
        },
        
        generateSampleData(count = 30) {
            console.log(`[FinanceDataModel] 生成 ${count} 条示例交易数据...`);
            
            const categories = Object.values(TRANSACTION_CATEGORY);
            const types = [TRANSACTION_TYPE.INCOME, TRANSACTION_TYPE.EXPENSE];
            
            for (let i = 0; i < count; i++) {
                this.recordTransaction({
                    type: types[Math.floor(Math.random() * types.length)],
                    category: categories[Math.floor(Math.random() * categories.length)],
                    amount: parseFloat((Math.random() * 500 + 10).toFixed(2)),
                    partyId: ['platform', 'supplier_001', 'distributor_001', 'agent_001'][Math.floor(Math.random() * 4)],
                    relatedOrderNo: `ORD-C20260414-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`,
                    remark: '示例交易数据',
                    metadata: { sampleData: true }
                });
            }
            
            console.log('[FinanceDataModel] ✅ 示例数据生成完成');
        },
        
        clearAllData() {
            console.warn('[FinanceDataModel] ⚠️ 清空所有财务数据！');
            localStorage.removeItem(TRANSACTIONS_KEY);
            localStorage.removeItem(BALANCES_KEY);
            localStorage.removeItem(PROFIT_RECORDS_KEY);
            localStorage.removeItem(SETTLEMENTS_KEY);
        },
        
        exportData() {
            return {
                exportTime: new Date().toISOString(),
                version: 'v2026.04.14',
                transactions: getFromStorage(TRANSACTIONS_KEY),
                balances: getFromStorage(BALANCES_KEY),
                profitRecords: getFromStorage(PROFIT_RECORDS_KEY),
                settlements: getFromStorage(SETTLEMENTS_KEY)
            };
        },
        
        debugInfo() {
            const transactions = getFromStorage(TRANSACTIONS_KEY);
            const balances = getFromStorage(BALANCES_KEY);
            const profitRecords = getFromStorage(PROFIT_RECORDS_KEY);
            
            console.log('\n========== FinanceDataModel 调试信息 ==========');
            console.log(`💰 总交易数: ${transactions.length}`);
            console.log(`🏦 余额账户数: ${balances.length}`);
            console.log(`📊 分润记录数: ${profitRecords.length}`);
            
            if (transactions.length > 0) {
                const income = transactions
                    .filter(t => t.type === 'income')
                    .reduce((sum, t) => sum + t.amount, 0);
                const expense = transactions
                    .filter(t => t.type === 'expense')
                    .reduce((sum, t) => sum + t.amount, 0);
                
                console.log(`\n财务摘要:`);
                console.log(`  总收入: $${income.toFixed(2)}`);
                console.log(`  总支出: $${expense.toFixed(2)}`);
                console.log(`  净利润: $${(income - expense).toFixed(2)}`);
            }
            
            console.log('==============================================\n');
            
            return {
                totalTransactions: transactions.length,
                totalBalances: balances.length,
                totalProfitRecords: profitRecords.length,
                financialSummary: this.getFinancialSummary('all')
            };
        }
    };
})();

window.FinanceDataModel = FinanceDataModel;

console.log('✅ FinanceDataModel 已加载');
console.log('💰 可通过 window.FinanceDataModel 访问');

if (typeof module !== 'undefined' && module.exports) {
    module.exports = FinanceDataModel;
}
