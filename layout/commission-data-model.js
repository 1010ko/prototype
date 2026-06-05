/**
 * FuloMax 佣金数据模型 (Commission Data Model)
 * 版本: v2026.04.16 (Phase 0 修正版)
 * 
 * 核心功能:
 * - 管理分销商推广佣金（3-5%）
 * - 管理区域代理商分成（10%）
 * - 支持7天佣金冻结机制
 * - 支持双账户体系（佣金账户 + 销售账户）
 * - 归因追踪（最后点击原则，7天窗口期）
 * 
 * 数据来源: FuloMax_全局参数字典_v1.0.md
 */

const CommissionDataModel = (() => {
    const COMMISSIONS_KEY = 'fulomax_commissions';
    const FREEZE_RECORDS_KEY = 'fulomax_freeze_records';
    const ATTRIBUTION_KEY = 'fulomax_attribution';
    const INCOME_SOURCES_KEY = 'fulomax_income_sources';

    // ========== 全局参数（来自全局参数字典 v1.0 + §2.3佣金规则 + §7.3代理商评级）==========
    const GLOBAL_PARAMS = {
        // 分销商基础佣金率范围
        distributor_base_rate: { min: 0.03, max: 0.05, default: 0.04, unit: '%' },

        // 分销商分层佣金率（§2.3 + §7.3，按年销售额评级）
        distributor_tier_rates: {
            diamond:   { name: '钻石级分销商', threshold: 2000000, rate: 0.05, diffBonusMax: 0.02, label: '年销售额≥¥200万' },
            platinum:  { name: '白金级分销商', threshold: 1000000, rate: 0.045, diffBonusMax: 0.015, label: '年销售额≥¥100万' },
            gold:      { name: '黄金级分销商', threshold: 500000, rate: 0.04, diffBonusMax: 0.01, label: '年销售额≥¥50万' },
            silver_bronze: { name: '银铜级分销商', threshold: 0, rate: 0.03, diffBonusMax: 0.005, label: '年销售额<¥50万' }
        },

        // 区域代理商分成（§2.4：固定10%，从下属分销商佣金中抽取）
        regional_agent_share: { rate: 0.10, unit: '%', note: '所有等级统一，从下属分销商佣金中抽取' },
        commission_freezing_period_days: 7,
        attribution_window_days: 7,
        settlement_cycle: 'T+7',
        supplier_settlement_rate: { min: 0.88, max: 0.95, unit: '%' },
        payment_fee_rate: 0.006,
        platform_margin: { min: 0.034, max: 0.064, unit: '%' },
        
        // 区域代理商三大收入来源（修正版 v2026.04.15）
        agent_income_sources: [
            { id: 'commission_share', name: '分销佣金分成', calc: '下属分销商佣金 × 10%', weight: '50-60%' },
            { id: 'api_service_fee', name: 'API技术服务费', calc: '调用量 × 0.5%-3%', weight: '20-30%' },
            { id: 'trading_profit', name: '自营差价利润', calc: '销售价 - 采购价', weight: '15-25%' }
        ],

        // 已废弃的收入来源（历史参考，严禁使用）
        deprecated_income_sources: ['supplier_referral'] // 供应商推荐分成

    };

    // ========== 佣金状态枚举 ==========
    const COMMISSION_STATUS = {
        PENDING: 'pending',           // 待结算（订单完成但未到结算日）
        FREEZING: 'freezing',         // 冻结中（7天冻结期内）
        AVAILABLE: 'available',       // 可提现（冻结期满且无争议）
        WITHDRAWN: 'withdrawn',       // 已提现
        DEDUCTED: 'deducted',         // 已扣除（争议退款等）
        REVERSED: 'reversed'          // 已冲回（异常订单回退）
    };

    // ========== 账户类型 ==========
    const ACCOUNT_TYPE = {
        COMMISSION: 'commission_account',   // 佣金账户（推广收入）
        SALES: 'sales_account'             // 销售账户（自营利润）
    };

    // ========== 佣金记录结构 ==========
    function createCommissionRecord(data) {
        return {
            id: 'COM' + Date.now() + Math.floor(Math.random() * 1000),
            
            // 订单信息
            orderId: data.orderId || null,
            orderAmount: data.orderAmount || 0,
            productType: data.productType || null,
            
            // 分销商信息
            distributorId: data.distributorId || null,
            distributorName: data.distributorName || '',
            
            // 佣金计算
            baseRate: data.baseRate || GLOBAL_PARAMS.distributor_base_rate.default,
            commissionAmount: 0,  // 稍后计算
            
            // 区域代理分成
            regionalAgentId: data.regionalAgentId || null,
            regionalAgentShare: 0,  // 稍后计算
            
            // 状态管理
            status: COMMISSION_STATUS.FREEZING,
            freezeStartAt: new Date().toISOString(),
            freezeEndAt: null,
            
            // 双账户归属
            accountType: data.accountType || ACCOUNT_TYPE.COMMISSION,
            
            // 归因追踪
            attribution: {
                clickTime: data.clickTime || new Date().toISOString(),
                sourceChannel: data.sourceChannel || null,
                deviceId: data.deviceId || null,
                ipAddress: data.ipAddress || null,
                windowValid: true,
                windowExpiresAt: null
            },
            
            // 时间戳
            createdAt: new Date().toISOString(),
            settledAt: null,
            updatedAt: new Date().toISOString(),
            
            // 元数据
            metadata: data.metadata || {}
        };
    }

    // ========== 核心方法 ==========

    function calculateCommission(orderAmount, baseRate) {
        const rate = baseRate || GLOBAL_PARAMS.distributor_base_rate.default;
        return parseFloat((orderAmount * rate).toFixed(2));
    }

    // 根据年销售额获取分销商等级佣金率（§7.3评级规则）
    function getDistributorTierRate(annualSales) {
        const tiers = GLOBAL_PARAMS.distributor_tier_rates;
        if (annualSales >= tiers.diamond.threshold)   return { ...tiers.diamond };
        if (annualSales >= tiers.platinum.threshold)  return { ...tiers.platinum };
        if (annualSales >= tiers.gold.threshold)      return { ...tiers.gold };
        return { ...tiers.silver_bronze };
    }

    // 按等级计算含商品差异化加成的佣金
    function calculateTieredCommission(orderAmount, annualSales, diffBonus = 0) {
        const tier = getDistributorTierRate(annualSales);
        const effectiveRate = Math.min(tier.rate + diffBonus, tier.rate + tier.diffBonusMax);
        return parseFloat((orderAmount * effectiveRate).toFixed(2));
    }

    function calculateAgentShare(commissionAmount) {
        return parseFloat((commissionAmount * GLOBAL_PARAMS.regional_agent_share.rate).toFixed(2));
    }

    function createAndSaveCommission(data) {
        console.log('[CommissionDataModel] 📝 创建佣金记录...', data);
        
        const record = createCommissionRecord(data);
        
        // 计算金额
        record.commissionAmount = calculateCommission(record.orderAmount, record.baseRate);
        record.regionalAgentShare = calculateAgentShare(record.commissionAmount);
        
        // 设置冻结结束时间
        const freezeEndDate = new Date();
        freezeEndDate.setDate(freezeEndDate.getDate() + GLOBAL_PARAMS.commission_freezing_period_days);
        record.freezeEndAt = freezeEndDate.toISOString();
        
        // 设置归因窗口过期时间
        if (record.attribution) {
            const attrExpireDate = new Date(record.attribution.clickTime);
            attrExpireDate.setDate(attrExpireDate.getDate() + GLOBAL_PARAMS.attribution_window_days);
            record.attribution.windowExpiresAt = attrExpireDate.toISOString();
        }
        
        // 保存到存储
        const commissions = getFromStorage(COMMISSIONS_KEY);
        commissions.unshift(record);
        saveToStorage(COMMISSIONS_KEY, commissions);
        
        emitEvent('commission.created', record);
        
        console.log(`[CommissionDataModel] ✅ 佣金记录创建成功: ${record.id}`);
        console.log(`  分销商佣金: ¥${record.commissionAmount} (${(record.baseRate * 100).toFixed(1)}%)`);
        console.log(`  区域代理分成: ¥${record.regionalAgentShare} (${GLOBAL_PARAMS.regional_agent_share.rate * 100}%)`);
        console.log(`  冻结期至: ${record.freezeEndAt}`);
        
        return record;
    }

    function checkAndReleaseFrozenCommissions() {
        console.log('[CommissionDataModel] 🔓 检查并释放已过冻结期的佣金...');
        
        const now = new Date();
        const commissions = getFromStorage(COMMISSIONS_KEY);
        let releasedCount = 0;
        
        commissions.forEach(record => {
            if (record.status === COMMISSION_STATUS.FREEZING && record.freezeEndAt) {
                const freezeEndTime = new Date(record.freezeEndAt);
                
                if (now >= freezeEndTime) {
                    record.status = COMMISSION_STATUS.AVAILABLE;
                    record.updatedAt = now.toISOString();
                    releasedCount++;
                    
                    emitEvent('commission.released', record);
                    console.log(`  ✅ 佣金 ${record.id} 已解冻，变为可提现状态`);
                }
            }
        });
        
        if (releasedCount > 0) {
            saveToStorage(COMMISSIONS_KEY, commissions);
        }
        
        console.log(`[CommissionDataModel] 本次解冻 ${releasedCount} 笔佣金`);
        return releasedCount;
    }

    function handleDisputeDeduction(orderId, deductionReason) {
        console.log(`[CommissionDataModel] ⚠️ 处理争议退款佣金扣减: ${orderId}`, deductionReason);
        
        const commissions = getFromStorage(COMMISSIONS_KEY);
        let totalDeducted = 0;
        let affectedRecords = [];
        
        commissions.forEach(record => {
            if (record.orderId === orderId && 
                [COMMISSION_STATUS.AVAILABLE, COMMISSION_STATUS.FREEZING].includes(record.status)) {
                
                const deductedAmount = record.commissionAmount;
                const agentShareDeduced = record.regionalAgentShare;
                
                record.status = COMMISSION_STATUS.DEDUCTED;
                record.updatedAt = new Date().toISOString();
                record.metadata.deductionReason = deductionReason;
                record.metadata.deductionDedAt = new Date().toISOString();
                record.metadata.originalStatus = record.status;
                
                totalDeducted += deductedAmount + agentShareDeduced;
                affectedRecords.push({
                    id: record.id,
                    commissionDeducted: deductedAmount,
                    agentShareDeducted: agentShareDeduced
                });
                
                emitEvent('commission.deducted', record);
            }
        });
        
        if (affectedRecords.length > 0) {
            saveToStorage(COMMISSIONS_KEY, commissions);
            console.log(`[CommissionDataModel] ✅ 扣减完成: ${affectedRecords.length}笔，总金额 ¥${totalDeducted.toFixed(2)}`);
        } else {
            console.log(`[CommissionDataModel] ℹ️ 未找到可扣减的佣金记录`);
        }
        
        return { totalDeducted, affectedRecords };
    }

    function getCommissionsByAccount(accountType) {
        const commissions = getFromStorage(COMMISSIONS_KEY);
        return commissions.filter(c => c.accountType === accountType);
    }

    function getCommissionSummary(distributorId) {
        const commissions = getFromStorage(COMMISSIONS_KEY);
        const filtered = distributorId 
            ? commissions.filter(c => c.distributorId === distributorId)
            : commissions;

        const summary = {
            totalRecords: filtered.length,
            byStatus: {},
            byAccount: {},
            totalCommission: 0,
            totalAgentShare: 0,
            availableBalance: 0,
            frozenBalance: 0,
            withdrawnTotal: 0
        };

        Object.keys(COMMISSION_STATUS).forEach(status => {
            summary.byStatus[status] = filtered.filter(c => c.status === status).length;
        });

        Object.values(ACCOUNT_TYPE).forEach(type => {
            summary.byAccount[type] = filtered.filter(c => c.accountType === type);
        });

        filtered.forEach(c => {
            summary.totalCommission += c.commissionAmount;
            summary.totalAgentShare += c.regionalAgentShare;
            
            switch (c.status) {
                case COMMISSION_STATUS.AVAILABLE:
                    summary.availableBalance += c.commissionAmount;
                    break;
                case COMMISSION_STATUS.FREEZING:
                    summary.frozenBalance += c.commissionAmount;
                    break;
                case COMMISSION_STATUS.WITHDRAWN:
                    summary.withdrawnTotal += c.commissionAmount;
                    break;
            }
        });

        return summary;
    }

    // ========== 存储辅助函数 ==========
    function getFromStorage(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            console.error(`[CommissionDataModel] 读取 ${key} 失败:`, e);
            return [];
        }
    }

    function saveToStorage(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
        } catch (e) {
            console.error(`[CommissionDataModel] 保存 ${key} 失败:`, e);
        }
    }

    let eventListeners = [];

    function emitEvent(eventType, data) {
        eventListeners.forEach(listener => {
            try {
                if (listener.eventType === eventType || listener.eventType === '*') {
                    listener.callback(data);
                }
            } catch (e) {
                console.error(`[CommissionDataModel] 事件监听器执行失败:`, e);
            }
        });
    }

    // ========== 公共API ==========
    return {
        VERSION: 'v2026.04.16',
        GLOBAL_PARAMS,
        COMMISSION_STATUS,
        ACCOUNT_TYPE,

        createCommission: createAndSaveCommission,
        releaseFrozenCommissions: checkAndReleaseFrozenCommissions,
        deductForDispute: handleDisputeDeduction,
        getCommissionsByAccount,
        getSummary: getCommissionSummary,
        getDistributorTierRate,
        calculateTieredCommission,

        on(eventType, callback) {
            eventListeners.push({ eventType, callback });
        },

        off(eventType, callback) {
            eventListeners = eventListeners.filter(
                l => !(l.eventType === eventType && l.callback === callback)
            );
        },

        generateSampleData(count = 15) {
            console.log(`[CommissionDataModel] 生成 ${count} 条示例佣金数据...`);
            
            const distributors = ['DIST001', 'DIST002', 'DIST003'];
            const agents = ['AGENT_CN', 'AGENT_JP', 'AGENT_KR'];
            const products = ['video_vip', 'game_points', 'music_member', 'office365'];

            for (let i = 0; i < count; i++) {
                this.createCommission({
                    orderId: `ORD-${Date.now()}-${i}`,
                    orderAmount: parseFloat((Math.random() * 500 + 50).toFixed(2)),
                    productType: products[Math.floor(Math.random() * products.length)],
                    distributorId: distributors[Math.floor(Math.random() * distributors.length)],
                    distributorName: `分销商${Math.floor(Math.random() * 3) + 1}`,
                    regionalAgentId: agents[Math.floor(Math.random() * agents.length)],
                    accountType: Math.random() > 0.3 ? ACCOUNT_TYPE.COMMISSION : ACCOUNT_TYPE.SALES,
                    sourceChannel: `渠道_${Math.floor(Math.random() * 5) + 1}`,
                    sampleData: true
                });
            }
            
            console.log('[CommissionDataModel] ✅ 示例数据生成完成');
        },

        clearAllData() {
            localStorage.removeItem(COMMISSIONS_KEY);
            localStorage.removeItem(FREEZE_RECORDS_KEY);
            localStorage.removeItem(ATTRIBUTION_KEY);
            localStorage.removeItem(INCOME_SOURCES_KEY);
            console.warn('[CommissionDataModel] ⚠️ 所有佣金数据已清空');
        },

        debugInfo() {
            const commissions = getFromStorage(COMMISSIONS_KEY);
            
            console.log('\n========== CommissionDataModel 调试信息 ==========');
            console.log(`📊 版本: ${this.VERSION}`);
            console.log(`💰 总佣金记录数: ${commissions.length}`);
            
            const summary = this.getSummary();
            console.log(`\n佣金汇总:`);
            console.log(`  总佣金金额: ¥${summary.totalCommission.toFixed(2)}`);
            console.log(`  代理分成总额: ¥${summary.totalAgentShare.toFixed(2)}`);
            console.log(`  可提现余额: ¥${summary.availableBalance.toFixed(2)}`);
            console.log(`  冻结中金额: ¥${summary.frozenBalance.toFixed(2)}`);
            console.log(`  已提现总额: ¥${summary.withdrawnTotal.toFixed(2)}`);
            
            console.log(`\n按状态分布:`);
            Object.entries(summary.byStatus).forEach(([status, count]) => {
                console.log(`  ${status}: ${count}条`);
            });
            
            console.log(`\n全局参数:`);
            console.log(`  分销商佣金率: ${(GLOBAL_PARAMS.distributor_base_rate.min * 100)}% - ${(GLOBAL_PARAMS.distributor_base_rate.max * 100)}%`);
            console.log(`  分销商分层佣金率:`);
            Object.entries(GLOBAL_PARAMS.distributor_tier_rates).forEach(([k, v]) => {
                console.log(`    ${v.name}: ${v.rate * 100}% (+差异化≤${v.diffBonusMax * 100}%) [${v.label}]`);
            });
            console.log(`  区域代理分成: ${GLOBAL_PARAMS.regional_agent_share.rate * 10}%（固定，${GLOBAL_PARAMS.regional_agent_share.note}）`);
            console.log(`  冻结期: ${GLOBAL_PARAMS.commission_freezing_period_days}天`);
            console.log(`  供应商结算: ${(GLOBAL_PARAMS.supplier_settlement_rate.min * 100)}% - ${(GLOBAL_PARAMS.supplier_settlement_rate.max * 100)}%`);
            console.log('==============================================\n');

            return summary;
        }
    };
})();

window.CommissionDataModel = CommissionDataModel;

console.log('✅ CommissionDataModel 已加载 (v2026.04.16)');
console.log('💰 可通过 window.CommissionDataModel 访问');
console.log('📖 数据来源: FuloMax_全局参数字典_v1.0.md');

if (typeof module !== 'undefined' && module.exports) {
    module.exports = CommissionDataModel;
}
