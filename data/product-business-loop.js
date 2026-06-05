/**
 * FuloMax 商品业务闭环数据模型
 * 版本: v1.0
 * 描述: 统一管理平台端-消费端-分销商的商品数据流转
 */

// ==================== 全局商品数据存储 ====================

const FuloMaxProductData = {
    // 平台端商品库 (SPU级别)
    platformProducts: [
        {
            spuCode: 'SPU001',
            nameZh: '中国移动话费充值',
            nameEn: 'China Mobile Top-Up',
            category: 'phone',
            categoryZh: '话费充值',
            categoryEn: 'Mobile Top-Up',
            targetMarket: 'global',
            status: 'approved',  // draft/pending/approved/rejected/onshelf/offshelf
            supplier: '中国移动',
            supplierId: 'SUP001',
            skus: [
                { skuCode: 'SKU-SPU001-001', nameZh: '10元话费', nameEn: 'CNY 10 Top-Up', price: 10, cost: 9.8, stock: 1000, region: 'cn', status: 'active' },
                { skuCode: 'SKU-SPU001-002', nameZh: '20元话费', nameEn: 'CNY 20 Top-Up', price: 20, cost: 19.6, stock: 800, region: 'cn', status: 'active' },
                { skuCode: 'SKU-SPU001-003', nameZh: '50元话费', nameEn: 'CNY 50 Top-Up', price: 50, cost: 49, stock: 500, region: 'cn', status: 'active' },
                { skuCode: 'SKU-SPU001-004', nameZh: '100元话费', nameEn: 'CNY 100 Top-Up', price: 100, cost: 98, stock: 300, region: 'cn', status: 'active' }
            ],
            distributionAuth: [],  // 已授权的分销商列表
            salesCount: 1286,
            createdAt: '2026-04-20 14:32',
            updatedAt: '2026-04-20 14:32'
        },
        {
            spuCode: 'SPU002',
            nameZh: '腾讯视频VIP月卡',
            nameEn: 'Tencent Video VIP Monthly',
            category: 'video',
            categoryZh: '视频会员',
            categoryEn: 'Video Membership',
            targetMarket: 'global',
            status: 'approved',
            supplier: '腾讯视频',
            supplierId: 'SUP002',
            skus: [
                { skuCode: 'SKU-SPU002-001', nameZh: '黄金VIP月卡', nameEn: 'Gold VIP Monthly', price: 19, cost: 17, stock: 500, region: 'cn', status: 'active' },
                { skuCode: 'SKU-SPU002-002', nameZh: '铂金VIP月卡', nameEn: 'Platinum VIP Monthly', price: 38, cost: 35, stock: 400, region: 'cn', status: 'active' },
                { skuCode: 'SKU-SPU002-003', nameZh: '钻石VIP年卡', nameEn: 'Diamond VIP Yearly', price: 68, cost: 62, stock: 200, region: 'cn', status: 'active' }
            ],
            distributionAuth: [],
            salesCount: 892,
            createdAt: '2026-04-19 09:15',
            updatedAt: '2026-04-19 09:15'
        },
        {
            spuCode: 'SPU003',
            nameZh: '王者荣耀点券',
            nameEn: 'Honor of Kings Diamonds',
            category: 'game',
            categoryZh: '游戏充值',
            categoryEn: 'Game Top-Up',
            targetMarket: 'global-cn',
            status: 'approved',  // 待审核
            supplier: '王者荣耀官方',
            supplierId: 'SUP003',
            skus: [
                { skuCode: 'SKU-SPU003-001', nameZh: '80点券', nameEn: '80 Diamonds', price: 8, cost: 7.5, stock: 2000, region: 'cn', status: 'active' },
                { skuCode: 'SKU-SPU003-002', nameZh: '400点券', nameEn: '400 Diamonds', price: 40, cost: 37, stock: 1500, region: 'cn', status: 'active' },
                { skuCode: 'SKU-SPU003-003', nameZh: '800点券', nameEn: '800 Diamonds', price: 80, cost: 74, stock: 1000, region: 'cn', status: 'active' },
                { skuCode: 'SKU-SPU003-004', nameZh: '2000点券', nameEn: '2000 Diamonds', price: 200, cost: 185, stock: 500, region: 'cn', status: 'active' }
            ],
            distributionAuth: [],
            salesCount: 0,
            createdAt: '2026-04-21 11:20',
            updatedAt: '2026-04-21 11:20'
        },
        {
            spuCode: 'SPU004',
            nameZh: 'Spotify Premium会员',
            nameEn: 'Spotify Premium Membership',
            category: 'music',
            categoryZh: '音乐会员',
            categoryEn: 'Music Membership',
            targetMarket: 'global',
            status: 'approved',
            supplier: 'Spotify官方',
            supplierId: 'SUP004',
            skus: [
                { skuCode: 'SKU-SPU004-001', nameZh: '个人版月卡', nameEn: 'Individual Monthly', price: 15.88, cost: 14, stock: 500, region: 'global', status: 'active' },
                { skuCode: 'SKU-SPU004-002', nameZh: '家庭版月卡', nameEn: 'Family Monthly', price: 24.88, cost: 22, stock: 300, region: 'global', status: 'active' },
                { skuCode: 'SKU-SPU004-003', nameZh: '学生版月卡', nameEn: 'Student Monthly', price: 5.99, cost: 5, stock: 200, region: 'global', status: 'active' }
            ],
            distributionAuth: [],
            salesCount: 456,
            createdAt: '2026-04-18 16:45',
            updatedAt: '2026-04-20 10:30'
        },
        {
            spuCode: 'SPU005',
            nameZh: '爱奇艺VIP会员',
            nameEn: 'iQIYI VIP Membership',
            category: 'video',
            categoryZh: '视频会员',
            categoryEn: 'Video Membership',
            targetMarket: 'global',
            status: 'approved',
            supplier: '爱奇艺',
            supplierId: 'SUP005',
            skus: [
                { skuCode: 'SKU-SPU005-001', nameZh: '黄金VIP月卡', nameEn: 'Gold VIP Monthly', price: 15, cost: 13.5, stock: 800, region: 'cn', status: 'active' },
                { skuCode: 'SKU-SPU005-002', nameZh: '钻石VIP年卡', nameEn: 'Diamond VIP Yearly', price: 198, cost: 178, stock: 200, region: 'cn', status: 'active' }
            ],
            distributionAuth: [],
            salesCount: 1245,
            createdAt: '2026-04-15 09:00',
            updatedAt: '2026-04-20 14:00'
        },
        {
            spuCode: 'SPU006',
            nameZh: '网易云音乐会员',
            nameEn: 'NetEase Cloud Music VIP',
            category: 'music',
            categoryZh: '音乐会员',
            categoryEn: 'Music Membership',
            targetMarket: 'global',
            status: 'approved',
            supplier: '网易云音乐',
            supplierId: 'SUP006',
            skus: [
                { skuCode: 'SKU-SPU006-001', nameZh: '黑胶VIP月卡', nameEn: 'Black Vinyl Monthly', price: 12, cost: 10.8, stock: 600, region: 'cn', status: 'active' },
                { skuCode: 'SKU-SPU006-002', nameZh: '黑胶VIP年卡', nameEn: 'Black Vinyl Yearly', price: 108, cost: 98, stock: 150, region: 'cn', status: 'active' }
            ],
            distributionAuth: [],
            salesCount: 678,
            createdAt: '2026-04-14 11:20',
            updatedAt: '2026-04-19 16:30'
        },
        {
            spuCode: 'SPU007',
            nameZh: '优酷VIP会员',
            nameEn: 'Youku VIP Membership',
            category: 'video',
            categoryZh: '视频会员',
            categoryEn: 'Video Membership',
            targetMarket: 'global',
            status: 'approved',
            supplier: '优酷',
            supplierId: 'SUP007',
            skus: [
                { skuCode: 'SKU-SPU007-001', nameZh: 'VIP月卡', nameEn: 'VIP Monthly', price: 19.9, cost: 18, stock: 400, region: 'cn', status: 'active' },
                { skuCode: 'SKU-SPU007-002', nameZh: 'VIP年卡', nameEn: 'VIP Yearly', price: 199, cost: 180, stock: 100, region: 'cn', status: 'active' }
            ],
            distributionAuth: [],
            salesCount: 534,
            createdAt: '2026-04-13 14:15',
            updatedAt: '2026-04-18 09:45'
        },
        {
            spuCode: 'SPU008',
            nameZh: '原神游戏充值',
            nameEn: 'Genshin Impact Top-Up',
            category: 'game',
            categoryZh: '游戏充值',
            categoryEn: 'Game Top-Up',
            targetMarket: 'global-cn',
            status: 'approved',
            supplier: '米哈游',
            supplierId: 'SUP008',
            skus: [
                { skuCode: 'SKU-SPU008-001', nameZh: '60原石', nameEn: '60 Genesis', price: 6, cost: 5.5, stock: 9999, region: 'cn', status: 'active' },
                { skuCode: 'SKU-SPU008-002', nameZh: '300原石', nameEn: '300 Genesis', price: 30, cost: 28, stock: 5000, region: 'cn', status: 'active' },
                { skuCode: 'SKU-SPU008-003', nameZh: '980原石', nameEn: '980 Genesis', price: 98, cost: 92, stock: 2000, region: 'cn', status: 'active' },
                { skuCode: 'SKU-SPU008-004', nameZh: '1980原石', nameEn: '1980 Genesis', price: 198, cost: 185, stock: 1000, region: 'cn', status: 'active' }
            ],
            distributionAuth: [],
            salesCount: 2567,
            createdAt: '2026-04-12 08:00',
            updatedAt: '2026-04-21 11:20'
        },
        {
            spuCode: 'SPU009',
            nameZh: 'QQ音乐VIP',
            nameEn: 'QQ Music VIP',
            category: 'music',
            categoryZh: '音乐会员',
            categoryEn: 'Music Membership',
            targetMarket: 'global',
            status: 'approved',
            supplier: 'QQ音乐',
            supplierId: 'SUP009',
            skus: [
                { skuCode: 'SKU-SPU009-001', nameZh: '豪华绿钻月卡', nameEn: 'Luxury Green Monthly', price: 13, cost: 11.7, stock: 700, region: 'cn', status: 'active' },
                { skuCode: 'SKU-SPU009-002', nameZh: '豪华绿钻年卡', nameEn: 'Luxury Green Yearly', price: 138, cost: 125, stock: 180, region: 'cn', status: 'active' }
            ],
            distributionAuth: [],
            salesCount: 890,
            createdAt: '2026-04-11 10:30',
            updatedAt: '2026-04-17 15:00'
        },
        {
            spuCode: 'SPU010',
            nameZh: 'B站大会员',
            nameEn: 'Bilibili Grand Membership',
            category: 'video',
            categoryZh: '视频会员',
            categoryEn: 'Video Membership',
            targetMarket: 'global-cn',
            status: 'approved',
            supplier: 'Bilibili',
            supplierId: 'SUP010',
            skus: [
                { skuCode: 'SKU-SPU010-001', nameZh: '大会员月卡', nameEn: 'Grand Monthly', price: 25, cost: 23, stock: 300, region: 'cn', status: 'active' },
                { skuCode: 'SKU-SPU010-002', nameZh: '大会员年卡', nameEn: 'Grand Yearly', price: 233, cost: 215, stock: 80, region: 'cn', status: 'active' }
            ],
            distributionAuth: [],
            salesCount: 1023,
            createdAt: '2026-04-10 09:15',
            updatedAt: '2026-04-16 14:30'
        },
        {
            spuCode: 'SPU011',
            nameZh: '中国联通话费充值',
            nameEn: 'China Unicom Top-Up',
            category: 'phone',
            categoryZh: '话费充值',
            categoryEn: 'Mobile Top-Up',
            targetMarket: 'global',
            status: 'approved',
            supplier: '中国联通',
            supplierId: 'SUP011',
            skus: [
                { skuCode: 'SKU-SPU011-001', nameZh: '10元话费', nameEn: 'CNY 10 Top-Up', price: 10, cost: 9.8, stock: 1000, region: 'cn', status: 'active' },
                { skuCode: 'SKU-SPU011-002', nameZh: '30元话费', nameEn: 'CNY 30 Top-Up', price: 30, cost: 29.4, stock: 800, region: 'cn', status: 'active' },
                { skuCode: 'SKU-SPU011-003', nameZh: '50元话费', nameEn: 'CNY 50 Top-Up', price: 50, cost: 49, stock: 500, region: 'cn', status: 'active' },
                { skuCode: 'SKU-SPU011-004', nameZh: '100元话费', nameEn: 'CNY 100 Top-Up', price: 100, cost: 98, stock: 300, region: 'cn', status: 'active' }
            ],
            distributionAuth: [],
            salesCount: 756,
            createdAt: '2026-04-09 11:00',
            updatedAt: '2026-04-15 16:45'
        },
        {
            spuCode: 'SPU012',
            nameZh: '中国电信话费充值',
            nameEn: 'China Telecom Top-Up',
            category: 'phone',
            categoryZh: '话费充值',
            categoryEn: 'Mobile Top-Up',
            targetMarket: 'global',
            status: 'approved',
            supplier: '中国电信',
            supplierId: 'SUP012',
            skus: [
                { skuCode: 'SKU-SPU012-001', nameZh: '10元话费', nameEn: 'CNY 10 Top-Up', price: 10, cost: 9.8, stock: 1000, region: 'cn', status: 'active' },
                { skuCode: 'SKU-SPU012-002', nameZh: '30元话费', nameEn: 'CNY 30 Top-Up', price: 30, cost: 29.4, stock: 800, region: 'cn', status: 'active' },
                { skuCode: 'SKU-SPU012-003', nameZh: '50元话费', nameEn: 'CNY 50 Top-Up', price: 50, cost: 49, stock: 500, region: 'cn', status: 'active' },
                { skuCode: 'SKU-SPU012-004', nameZh: '100元话费', nameEn: 'CNY 100 Top-Up', price: 100, cost: 98, stock: 300, region: 'cn', status: 'active' }
            ],
            distributionAuth: [],
            salesCount: 623,
            createdAt: '2026-04-08 14:20',
            updatedAt: '2026-04-14 10:15'
        }
    ],

    // 消费端商品映射表 (SPU ↔ P编码)
    consumerProductMapping: {
        'SPU001': 'P001',  // 中国移动话费充值
        'SPU002': 'P002',  // 腾讯视频VIP
        'SPU003': 'P003',  // 王者荣耀点券
        'SPU004': 'P004',  // Spotify Premium
        'SPU005': 'P005',  // 爱奇艺VIP
        'SPU006': 'P006',  // 网易云音乐
        'SPU007': 'P007',  // 优酷VIP
        'SPU008': 'P008',  // 原神充值
        'SPU009': 'P009',  // QQ音乐
        'SPU010': 'P010',  // B站大会员
        'SPU011': 'P011',  // 中国联通
        'SPU012': 'P012'   // 中国电信
    },

    // 分销商列表
    distributors: [
        { id: 'DIST001', name: '张三数码店', level: 'gold', commissionRate: 15, authorizedProducts: ['SPU001', 'SPU002'], status: 'active', regions: ['cn'], type: 'distributor' },
        { id: 'DIST002', name: '李四游戏代充', level: 'silver', commissionRate: 12, authorizedProducts: ['SPU003'], status: 'active', regions: ['cn', 'sea'], type: 'distributor' },
        { id: 'DIST003', name: '王五全球购', level: 'bronze', commissionRate: 8, authorizedProducts: [], status: 'pending', regions: ['global'], type: 'distributor' },
        { id: 'DIST004', name: '东南亚区域代理', level: 'gold', commissionRate: 18, authorizedProducts: [], status: 'active', regions: ['sea'], type: 'regional_agent' },
        { id: 'DIST005', name: '北美区域代理', level: 'silver', commissionRate: 14, authorizedProducts: [], status: 'active', regions: ['na'], type: 'regional_agent' },
        { id: 'DIST006', name: '欧洲区域代理', level: 'gold', commissionRate: 20, authorizedProducts: [], status: 'active', regions: ['eu'], type: 'regional_agent' },
        { id: 'DIST007', name: '海外专营店', level: 'bronze', commissionRate: 10, authorizedProducts: ['SPU001'], status: 'active', regions: ['sea', 'na'], type: 'distributor' },
        { id: 'DIST008', name: '跨境电商联盟', level: 'silver', commissionRate: 13, authorizedProducts: [], status: 'active', regions: ['global'], type: 'distributor' }
    ],

    // 供应商列表
    suppliers: [
        { id: 'SUP001', name: '中国移动', type: 'telecom', contact: '400-100-86', status: 'active' },
        { id: 'SUP002', name: '腾讯视频', type: 'video', contact: 'service@tencent.com', status: 'active' },
        { id: 'SUP003', name: '王者荣耀官方', type: 'game', contact: 'game@tencent.com', status: 'active' },
        { id: 'SUP004', name: 'Spotify官方', type: 'music', contact: 'support@spotify.com', status: 'active' },
        { id: 'SUP005', name: '爱奇艺', type: 'video', contact: 'vip@iqiyi.com', status: 'active' },
        { id: 'SUP006', name: '网易云音乐', type: 'music', contact: 'music@163.com', status: 'active' },
        { id: 'SUP007', name: '优酷', type: 'video', contact: 'vip@youku.com', status: 'active' },
        { id: 'SUP008', name: '米哈游', type: 'game', contact: 'game@mihoyo.com', status: 'active' },
        { id: 'SUP009', name: 'QQ音乐', type: 'music', contact: 'music@qq.com', status: 'active' },
        { id: 'SUP010', name: 'Bilibili', type: 'video', contact: 'vip@bilibili.com', status: 'active' },
        { id: 'SUP011', name: '中国联通', type: 'telecom', contact: '400-100-11', status: 'active' },
        { id: 'SUP012', name: '中国电信', type: 'telecom', contact: '400-100-00', status: 'active' }
    ]
};

// ==================== 通用状态机基类 ====================

function createStateMachine(name, statesDef) {
    var states = {};
    var labels = {};
    var colors = {};
    var nextMap = {};
    var terminalStates = [];
    var initialState = null;

    for (var k in statesDef) {
        var s = statesDef[k];
        states[k] = s.value;
        labels[s.value] = s.label;
        colors[s.value] = s.color || '#9CA3AF';
        nextMap[s.value] = s.next || [];
        if (s.terminal) terminalStates.push(s.value);
        if (s.initial) initialState = s.value;
    }

    return {
        name: name,
        states: states,
        labels: labels,
        colors: colors,
        nextMap: nextMap,
        terminalStates: terminalStates,
        initialState: initialState,

        canTransition: function(currentState, targetState) {
            if (!currentState || !targetState) return false;
            var allowed = this.nextMap[currentState];
            if (!allowed) return false;
            if (this.terminalStates.indexOf(currentState) !== -1) return false;
            return allowed.indexOf(targetState) !== -1;
        },

        getNextStates: function(currentState) {
            return this.nextMap[currentState] || [];
        },

        isTerminal: function(state) {
            return this.terminalStates.indexOf(state) !== -1;
        },

        isValidState: function(state) {
            return this.labels.hasOwnProperty(state);
        },

        getLabel: function(state) {
            return this.labels[state] || state;
        },

        getColor: function(state) {
            return this.colors[state] || '#9CA3AF';
        }
    };
}

// ==================== 业务状态机定义 ====================

var ProductStatusMachine = createStateMachine('商品生命周期', {
    DRAFT:    { value: 'draft',    label: '草稿',    color: '#9CA3AF', next: ['pending'],                     initial: true },
    PENDING:  { value: 'pending',  label: '待审核',  color: '#F59E0B', next: ['approved', 'rejected']                        },
    APPROVED: { value: 'approved', label: '已通过',  color: '#10B981', next: ['onshelf']                                      },
    REJECTED: { value: 'rejected', label: '已驳回',  color: '#F43F5E', next: ['draft']                                       },
    ONSHELF:  { value: 'onshelf',  label: '已上架',  color: '#2563EB', next: ['offshelf']                                    },
    OFFSHELF: { value: 'offshelf', label: '已下架',  color: '#6B7280', next: ['onshelf']                                     }
});

var OrderFulfillStatusMachine = createStateMachine('订单履约状态', {
    UNASSIGNED:        { value: 'unassigned',        label: '未分配',   color: '#9CA3AF', next: ['assigned', 'cancelled']                },
    ASSIGNED:          { value: 'assigned',          label: '已分配',   color: '#3B82F6', next: ['shipped', 'cancelled']                  },
    SHIPPED:           { value: 'shipped',           label: '已发货',   color: '#8B5CF6', next: ['pending_complete', 'fulfill_failed']    },
    PENDING_COMPLETE:  { value: 'pending_complete',  label: '待完成',   color: '#F59E0B', next: ['completed', 'fulfill_failed']           },
    COMPLETED:         { value: 'completed',         label: '已完成',   color: '#10B981', next: ['refunding'],                 terminal: true },
    CANCELLED:         { value: 'cancelled',         label: '已取消',   color: '#F43F5E', next: [],                            terminal: true },
    FULFILL_FAILED:    { value: 'fulfill_failed',    label: '履约失败', color: '#EF4444', next: ['assigned', 'cancelled']                   },
    REFUNDING:         { value: 'refunding',         label: '退款中',   color: '#F97316', next: ['refunded']                                },
    REFUNDED:          { value: 'refunded',          label: '已退款',   color: '#6B7280', next: [],                            terminal: true }
});

var SettlementStatusMachine = createStateMachine('结算审核', {
    PENDING_SUBMIT:   { value: 'pending_submit',   label: '待提交申请', color: '#9CA3AF', next: ['received', 'voided'],              initial: true },
    RECEIVED:         { value: 'received',         label: '已接收',     color: '#3B82F6', next: ['financial_review', 'pending_submit']              },
    FINANCIAL_REVIEW: { value: 'financial_review', label: '财务审核中', color: '#F59E0B', next: ['pending_payment', 'pending_submit', 'voided']     },
    PENDING_PAYMENT:  { value: 'pending_payment',  label: '待支付',     color: '#8B5CF6', next: ['paid', 'payment_failed']                       },
    PAID:             { value: 'paid',              label: '已支付',     color: '#10B981', next: ['disputed'],                   terminal: true    },
    VOIDED:           { value: 'voided',            label: '已作废',     color: '#F43F5E', next: [],                            terminal: true    },
    DISPUTED:         { value: 'disputed',          label: '争议中',     color: '#EF4444', next: ['paid', 'voided']                              },
    PAYMENT_FAILED:   { value: 'payment_failed',    label: '支付失败',   color: '#EF4444', next: ['pending_payment', 'voided']                   }
});

var CommissionStatusMachine = createStateMachine('佣金状态', {
    WAITING:   { value: 'waiting',   label: '待发放', color: '#3B82F6', next: ['released', 'frozen'],          initial: true },
    RELEASED:  { value: 'released',  label: '已发放', color: '#10B981', next: ['adjusted'],       terminal: true    },
    FROZEN:    { value: 'frozen',    label: '已冻结', color: '#9CA3AF', next: ['waiting', 'released']                         },
    ADJUSTED:  { value: 'adjusted',  label: '已调整', color: '#F59E0B', next: ['waiting', 'released']                         }
});

var WithdrawalStatusMachine = createStateMachine('提现状态', {
    PENDING:   { value: 'pending',   label: '待处理', color: '#3B82F6', next: ['approved', 'rejected'],    initial: true },
    APPROVED:  { value: 'approved',  label: '已批准', color: '#F59E0B', next: ['completed', 'failed']                     },
    COMPLETED: { value: 'completed', label: '已完成', color: '#10B981', next: [],              terminal: true            },
    REJECTED:  { value: 'rejected',  label: '已驳回', color: '#F43F5E', next: [],              terminal: true            },
    FAILED:    { value: 'failed',    label: '打款失败', color: '#EF4444', next: ['approved']                                }
});

var ReconciliationStatusMachine = createStateMachine('对账状态', {
    PENDING:    { value: 'pending',    label: '待对账',     color: '#9CA3AF', next: ['processing'],           initial: true },
    PROCESSING: { value: 'processing', label: '差异处理中', color: '#F59E0B', next: ['completed', 'pending']                 },
    COMPLETED:  { value: 'completed',  label: '已完成',     color: '#10B981', next: [],          terminal: true            }
});

// ==================== 核心业务函数 ====================

var _orderIdCounter = 0;
function _generateOrderId() {
    _orderIdCounter++;
    var now = new Date();
    var y = now.getFullYear();
    var m = String(now.getMonth() + 1).padStart(2, '0');
    var d = String(now.getDate()).padStart(2, '0');
    var n = String(_orderIdCounter).padStart(3, '0');
    return 'ORD-' + y + m + d + '-' + n;
}

/**
 * 创建新商品 (Step 1)
 */
function createProduct(productData) {
    const newSPU = 'SPU' + String(FuloMaxProductData.platformProducts.length + 1).padStart(3, '0');
    
    const categoryNames = {
        'phone': { zh: '话费充值', en: 'Mobile Top-Up' },
        'video': { zh: '视频会员', en: 'Video Membership' },
        'game': { zh: '游戏充值', en: 'Game Top-Up' },
        'music': { zh: '音乐会员', en: 'Music Membership' }
    };
    const categoryInfo = categoryNames[productData.category] || { zh: productData.category, en: productData.category };

    const newProduct = {
        spuCode: newSPU,
        category: productData.category,
        categoryZh: categoryInfo.zh,
        categoryEn: categoryInfo.en,
        brand: productData.brand || '',
        targetMarkets: productData.targetMarkets || ['cn'],
        regionalSpus: productData.regionalSpus || {},
        status: 'draft',
        supplier: '',
        supplierId: '',
        skus: [],
        distributionAuth: [],
        salesCount: 0,
        createdAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
        updatedAt: new Date().toISOString().slice(0, 19).replace('T', ' ')
    };

    const regionalSkus = productData.regionalSkus || {};
    let skuIndex = 1;
    productData.targetMarkets.forEach(market => {
        if (regionalSkus[market]) {
            regionalSkus[market].forEach(sku => {
                newProduct.skus.push({
                    skuCode: sku.skuCode || `SKU-${newSPU}-${String(skuIndex).padStart(3, '0')}`,
                    nameZh: market === 'cn' ? sku.name : '',
                    nameEn: market !== 'cn' ? sku.name : '',
                    nameLocal: sku.nameLocal || '',
                    price: sku.price,
                    cost: sku.cost || 0,
                    stock: sku.stock || 0,
                    region: market,
                    status: sku.status || 'active',
                    currency: newProduct.regionalSpus[market]?.currency || 'CNY'
                });
                skuIndex++;
            });
        }
    });

    const firstMarket = productData.targetMarkets[0];
    const firstSpu = newProduct.regionalSpus[firstMarket];
    newProduct.nameZh = firstSpu?.nameZh || '';
    newProduct.nameEn = firstSpu?.nameEn || firstSpu?.nameZh || '';
    newProduct.targetMarket = productData.targetMarkets.join(',');

    FuloMaxProductData.platformProducts.push(newProduct);
    
    console.log(`✅ 多语言商品创建成功: ${newSPU}`);
    showToast(`📦 多语言商品 ${newSPU} 创建成功！已配置 ${productData.targetMarkets.length} 个目标市场`, 'success');
    
    return newProduct;
}

/**
 * 关联供应商 (Step 2)
 */
function linkSupplier(spuCode, supplierId) {
    const product = FuloMaxProductData.platformProducts.find(p => p.spuCode === spuCode);
    const supplier = FuloMaxProductData.suppliers.find(s => s.id === supplierId);
    
    if (!product) {
        showToast('❌ 商品不存在', 'error');
        return false;
    }
    
    if (!supplier) {
        showToast('❌ 供应商不存在', 'error');
        return false;
    }

    if (product.status !== 'draft') {
        showToast('⚠️ 只有草稿状态的商品可以关联供应商', 'warning');
        return false;
    }

    product.supplierId = supplierId;
    product.supplier = supplier.name;
    product.updatedAt = new Date().toISOString().slice(0, 19).replace('T', ' ');
    
    console.log(`✅ 供应商关联成功: ${spuCode} → ${supplier.name}`);
    showToast(`🔗 已关联供应商: ${supplier.name}`, 'success');
    
    return true;
}

/**
 * 提交审核 (Step 3)
 */
function submitForReview(spuCode) {
    const product = FuloMaxProductData.platformProducts.find(p => p.spuCode === spuCode);
    
    if (!product) {
        showToast('❌ 商品不存在', 'error');
        return false;
    }

    if (!ProductStatusMachine.canTransition(product.status, 'pending')) {
        showToast(`⚠️ 当前状态(${product.status})无法提交审核`, 'warning');
        return false;
    }

    if (!product.supplierId) {
        showToast('⚠️ 请先关联供应商再提交审核', 'warning');
        return false;
    }

    if (product.skus.length === 0) {
        showToast('⚠️ 请至少添加一个SKU再提交审核', 'warning');
        return false;
    }

    product.status = 'pending';
    product.updatedAt = new Date().toISOString().slice(0, 19).replace('T', ' ');
    
    console.log(`✅ 已提交审核: ${spuCode}`);
    showToast(`📋 商品 ${spuCode} 已提交审核，请等待管理员审批`, 'info');
    
    return true;
}

/**
 * 审核通过 (Step 4 - 平台管理员操作)
 */
function approveProduct(spuCode) {
    const product = FuloMaxProductData.platformProducts.find(p => p.spuCode === spuCode);
    
    if (!product) return false;

    if (!ProductStatusMachine.canTransition(product.status, 'approved')) {
        return false;
    }

    product.status = 'approved';
    product.updatedAt = new Date().toISOString().slice(0, 19).replace('T', ' ');
    
    // 自动同步到消费端
    syncToConsumer(spuCode);
    
    console.log(`✅ 审核通过: ${spuCode} → 已同步到消费端`);
    showToast(`✅ 商品 ${product.nameZh} 审核通过！已自动上架到商城`, 'success');
    
    return true;
}

/**
 * 驳回商品
 */
function rejectProduct(spuCode, reason = '') {
    const product = FuloMaxProductData.platformProducts.find(p => p.spuCode === spuCode);
    
    if (!product) return false;

    if (!ProductStatusMachine.canTransition(product.status, 'rejected')) {
        return false;
    }

    product.status = 'rejected';
    product.updatedAt = new Date().toISOString().slice(0, 19).replace('T', ' ');
    
    console.log(`❌ 已驳回: ${spuCode} - 原因: ${reason}`);
    showToast(`❌ 商品 ${spuCode} 已驳回: ${reason || '信息不完整'}`, 'error');
    
    return true;
}

/**
 * 同步到消费端 (内部函数)
 */
function syncToConsumer(spuCode) {
    const product = FuloMaxProductData.platformProducts.find(p => p.spuCode === spuCode);
    if (!product || product.status !== 'approved') return;

    // 生成消费端P编码（如果还没有）
    if (!FuloMaxProductData.consumerProductMapping[spuCode]) {
        const pCode = 'P' + String(Object.keys(FuloMaxProductData.consumerProductMapping).length + 1).padStart(3, '0');
        FuloMaxProductData.consumerProductMapping[spuCode] = pCode;
        
        console.log(`🔄 数据同步: ${spuCode} → ${pCode} (${product.nameEn})`);
    }
}

/**
 * 上架到商城 (Step 5)
 */
function listOnMall(spuCode) {
    const product = FuloMaxProductData.platformProducts.find(p => p.spuCode === spuCode);
    
    if (!product) return false;

    if (!ProductStatusMachine.canTransition(product.status, 'onshelf')) {
        showToast(`⚠️ 当前状态(${product.status})无法上架`, 'warning');
        return false;
    }

    product.status = 'onshelf';
    product.updatedAt = new Date().toISOString().slice(0, 19).replace('T', ' ');
    
    console.log(`🛒 已上架: ${spuCode}`);
    showToast(`🛒 商品 ${product.nameZh} 已成功上架到商城！`, 'success');
    
    return true;
}

/**
 * 获取商品的分销授权列表
 */
function getDistributionAuthList(spuCode) {
    const product = FuloMaxProductData.platformProducts.find(p => p.spuCode === spuCode);
    if (!product) return [];
    
    return product.distributionAuth.map(distId => {
        const distributor = FuloMaxProductData.distributors.find(d => d.id === distId);
        return distributor ? {
            id: distributor.id,
            name: distributor.name,
            type: distributor.type,
            typeLabel: distributor.type === 'regional_agent' ? '区域代理' : '分销商',
            level: distributor.level,
            levelLabel: { gold: '金牌', silver: '银牌', bronze: '铜牌' }[distributor.level] || distributor.level,
            commissionRate: distributor.commissionRate,
            regions: distributor.regions,
            regionLabels: getRegionLabels(distributor.regions),
            status: distributor.status
        } : null;
    }).filter(Boolean);
}

function getRegionLabels(regions) {
    const regionNames = {
        'cn': '中国大陆',
        'sea': '东南亚',
        'na': '北美',
        'eu': '欧洲',
        'other': '其他地区',
        'global': '全球'
    };
    return regions.map(r => regionNames[r] || r).join(', ');
}

/**
 * 获取可授权的分销商列表（排除已授权的）
 */
function getAvailableDistributors(spuCode) {
    const product = FuloMaxProductData.platformProducts.find(p => p.spuCode === spuCode);
    if (!product) return [];
    
    const authorizedIds = product.distributionAuth;
    return FuloMaxProductData.distributors
        .filter(d => d.status === 'active' && !authorizedIds.includes(d.id))
        .map(d => ({
            id: d.id,
            name: d.name,
            type: d.type,
            typeLabel: d.type === 'regional_agent' ? '区域代理' : '分销商',
            level: d.level,
            levelLabel: { gold: '金牌', silver: '银牌', bronze: '铜牌' }[d.level] || d.level,
            commissionRate: d.commissionRate,
            regions: d.regions,
            regionLabels: getRegionLabels(d.regions)
        }));
}

/**
 * 分销授权
 */
function authorizeDistributor(spuCode, distributorId) {
    const product = FuloMaxProductData.platformProducts.find(p => p.spuCode === spuCode);
    const distributor = FuloMaxProductData.distributors.find(d => d.id === distributorId);
    
    if (!product || !distributor) {
        showToast('❌ 商品或分销商不存在', 'error');
        return false;
    }

    if (product.status !== 'onshelf') {
        showToast('⚠️ 只有已上架的商品才能授权分销', 'warning');
        return false;
    }

    if (distributor.status !== 'active') {
        showToast('⚠️ 只能授权状态为活跃的分销商', 'warning');
        return false;
    }

    if (product.distributionAuth.includes(distributorId)) {
        showToast('⚠️ 该分销商已被授权', 'warning');
        return false;
    }

    product.distributionAuth.push(distributorId);
    distributor.authorizedProducts.push(spuCode);
    
    const typeLabel = distributor.type === 'regional_agent' ? '区域代理' : '分销商';
    console.log(`✅ 分销授权: ${spuCode} → ${distributor.name} (${typeLabel}, 佣金率: ${distributor.commissionRate}%)`);
    showToast(`🤝 已授权 ${distributor.name} (${typeLabel}) 分销此商品 (佣金${distributor.commissionRate}%)`, 'success');
    
    return true;
}

/**
 * 取消分销授权
 */
function revokeDistributionAuth(spuCode, distributorId) {
    const product = FuloMaxProductData.platformProducts.find(p => p.spuCode === spuCode);
    const distributor = FuloMaxProductData.distributors.find(d => d.id === distributorId);
    
    if (!product || !distributor) {
        showToast('❌ 商品或分销商不存在', 'error');
        return false;
    }

    if (!product.distributionAuth.includes(distributorId)) {
        showToast('⚠️ 该分销商未被授权', 'warning');
        return false;
    }

    product.distributionAuth = product.distributionAuth.filter(id => id !== distributorId);
    distributor.authorizedProducts = distributor.authorizedProducts.filter(code => code !== spuCode);
    
    const typeLabel = distributor.type === 'regional_agent' ? '区域代理' : '分销商';
    showToast(`❌ 已取消 ${distributor.name} (${typeLabel}) 的分销授权`, 'info');
    return true;
}

/**
 * 消费者下单购买 (Step 12)
 */
function consumerPurchase(skuCode, quantity = 1) {
    // 查找SKU所属的SPU
    const product = FuloMaxProductData.platformProducts.find(p => 
        p.skus.some(s => s.skuCode === skuCode)
    );
    
    if (!product) {
        showToast('❌ 商品不存在或已下架', 'error');
        return null;
    }

    if (product.status !== 'onshelf') {
        showToast('❌ 该商品当前未上架', 'error');
        return null;
    }

    const sku = product.skus.find(s => s.skuCode === skuCode);
    if (!sku || sku.status !== 'active') {
        showToast('❌ SKU不存在或已停售', 'error');
        return null;
    }

    if (sku.stock < quantity) {
        showToast('❌ 库存不足', 'error');
        return null;
    }

    // 扣减库存
    sku.stock -= quantity;
    product.salesCount += quantity;
    
    // 计算价格
    const totalPrice = sku.price * quantity;
    const pCode = FuloMaxProductData.consumerProductMapping[product.spuCode];
    
    const order = {
        orderId: _generateOrderId(),
        spuCode: product.spuCode,
        pCode: pCode,
        skuCode: skuCode,
        productName: `${product.nameZh} / ${product.nameEn}`,
        skuName: `${sku.nameZh} / ${sku.nameEn}`,
        quantity: quantity,
        unitPrice: sku.price,
        totalPrice: totalPrice,
        currency: product.targetMarket === 'global' ? '$' : '¥',
        distributorCommission: totalPrice * 0.12,  // 假设12%佣金
        timestamp: new Date().toISOString()
    };

    console.log(`💰 订单生成: ${order.orderId} - ${order.productName} ×${quantity}`);
    showToast(`🎉 下单成功！订单号: ${order.orderId}`, 'success');
    
    return order;
}

/**
 * 获取消费端可展示的商品列表
 */
function getConsumerProducts() {
    return FuloMaxProductData.platformProducts
        .filter(p => p.status === 'onshelf' || p.status === 'approved')
        .map(product => ({
            ...product,
            pCode: FuloMaxProductData.consumerProductMapping[product.spuCode],
            displayPrice: product.skus.length > 0 ? Math.min(...product.skus.map(s => s.price)) : 0
        }));
}

/**
 * 获取分销商可分销的商品列表
 */
function getDistributorProducts(distributorId) {
    const distributor = FuloMaxProductData.distributors.find(d => d.id === distributorId);
    if (!distributor) return [];

    return FuloMaxProductData.platformProducts
        .filter(p => 
            p.status === 'onshelf' && 
            distributor.authorizedProducts.includes(p.spuCode)
        )
        .map(product => ({
            ...product,
            commissionRate: distributor.commissionRate,
            authorizedAt: product.updatedAt
        }));
}

/**
 * Toast提示工具函数
 */
function showToast(message, type = 'info') {
    console.log(`[${type.toUpperCase()}] ${message}`);
    
    // 如果在浏览器环境中，显示视觉Toast
    if (typeof document !== 'undefined') {
        let container = document.getElementById('toastContainer');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toastContainer';
            container.style.cssText = `
                position: fixed; top: 20px; right: 20px; z-index: 99999;
                display: flex; flex-direction: column; gap: 8px;
            `;
            document.body.appendChild(container);
        }

        const toast = document.createElement('div');
        const colors = {
            success: { bg: 'rgba(16,185,129,0.95)', icon: '✅' },
            error: { bg: 'rgba(244,63,94,0.95)', icon: '❌' },
            warning: { bg: 'rgba(245,158,11,0.95)', icon: '⚠️' },
            info: { bg: 'rgba(37,99,235,0.95)', icon: 'ℹ️' }
        };
        const color = colors[type] || colors.info;
        
        toast.style.cssText = `
            padding: 12px 20px; border-radius: 8px; color: white;
            font-size: 14px; font-weight: 500; box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            animation: slideInRight 0.3s ease; cursor: pointer;
            background: ${color.bg};
        `;
        toast.innerHTML = `${color.icon} ${message}`;
        toast.onclick = () => toast.remove();
        
        container.appendChild(toast);
        
        setTimeout(() => {
            if (toast.parentNode) toast.remove();
        }, 3500);
    }
}

// 导出全局对象
window.FuloMaxProductData = FuloMaxProductData;
window.ProductStatusMachine = ProductStatusMachine;
window.OrderFulfillStatusMachine = OrderFulfillStatusMachine;
window.SettlementStatusMachine = SettlementStatusMachine;
window.CommissionStatusMachine = CommissionStatusMachine;
window.WithdrawalStatusMachine = WithdrawalStatusMachine;
window.ReconciliationStatusMachine = ReconciliationStatusMachine;
window.createStateMachine = createStateMachine;
window.createProduct = createProduct;
window.linkSupplier = linkSupplier;
window.submitForReview = submitForReview;
window.approveProduct = approveProduct;
window.rejectProduct = rejectProduct;
window.listOnMall = listOnMall;
window.authorizeDistributor = authorizeDistributor;
window.revokeDistributionAuth = revokeDistributionAuth;
window.getDistributionAuthList = getDistributionAuthList;
window.getAvailableDistributors = getAvailableDistributors;
window.consumerPurchase = consumerPurchase;
window.getConsumerProducts = getConsumerProducts;
window.getDistributorProducts = getDistributorProducts;
window.showToast = showToast;

// ============================================================
// 🔗 分销商业务状态管理中心（跨页面数据联动）
// ============================================================
const DistributorBusinessState = {
    // 当前登录的分销商ID
    currentDistributorId: 'DIST001',
    
    // 分销商本地库存（采购入库后的商品）
    inventory: {},
    
    // 分销商定价记录 { pCode: salePrice }
    pricing: {},
    
    // 分销商上架状态 { pCode: 'on_sale'|'off_sale' }
    shelfStatus: {},
    
    // 订单数据
    orders: [],
    
    // 结算/佣金数据
    settlements: {
        totalCommission: 0,
        settledAmount: 0,
        pendingAmount: 0,
        withdrawable: 0,
        history: []
    },
    
    // 推广链接追踪
    promotionLinks: [],
    
    // 销售统计
    salesStats: {
        totalOrders: 0,
        totalRevenue: 0,
        totalProfit: 0,
        todayOrders: 0,
        todayRevenue: 0
    }
};

// ===== 1. 采购入库 =====
function distributorPurchaseItem(spuCode, skuCode, quantity) {
    const product = FuloMaxProductData.platformProducts.find(p => p.spuCode === spuCode);
    if (!product) return { success: false, message: '商品不存在' };
    
    const sku = product.skus.find(s => s.skuCode === skuCode);
    if (!sku) return { success: false, message: 'SKU不存在' };
    if (sku.stock < quantity) return { success: false, message: '库存不足' };
    
    const pCode = FuloMaxProductData.consumerProductMapping[spuCode];
    const cost = sku.cost || sku.price;
    const totalCost = cost * quantity;
    
    // 更新或创建库存记录
    if (!DistributorBusinessState.inventory[pCode]) {
        DistributorBusinessState.inventory[pCode] = {
            spuCode: spuCode,
            pCode: pCode,
            nameZh: product.nameZh,
            nameEn: product.nameEn,
            category: product.category,
            categoryZh: product.categoryZh,
            skus: {},
            totalStock: 0,
            totalCost: 0,
            purchaseTime: new Date().toISOString()
        };
    }
    
    // 更新SKU库存
    if (!DistributorBusinessState.inventory[pCode].skus[skuCode]) {
        DistributorBusinessState.inventory[pCode].skus[skuCode] = {
            skuCode: skuCode,
            nameZh: sku.nameZh,
            cost: cost,
            stock: 0
        };
    }
    
    DistributorBusinessState.inventory[pCode].skus[skuCode].stock += quantity;
    DistributorBusinessState.inventory[pCode].totalStock += quantity;
    DistributorBusinessState.inventory[pCode].totalCost += totalCost;
    
    // 扣减平台库存
    sku.stock -= quantity;
    
    console.log(`✅ [采购入库] ${product.nameZh} x${quantity}, 成本: ¥${totalCost}`);
    
    return { 
        success: true, 
        message: `采购成功：${product.nameZh} x${quantity}`,
        item: DistributorBusinessState.inventory[pCode]
    };
}

// ===== 2. 定价管理 =====
function setDistributorPrice(pCode, salePrice) {
    const invItem = DistributorBusinessState.inventory[pCode];
    if (!invItem) return { success: false, message: '商品未在库存中，请先采购' };
    
    const firstSkuKey = Object.keys(invItem.skus)[0];
    const cost = invItem.skus[firstSkuKey]?.cost || 0;
    const marketPrice = cost * 1.2; // 市场价=成本×120%
    
    if (salePrice < marketPrice) {
        return { success: false, message: `售价不能低于市场价 ¥${marketPrice.toFixed(2)}` };
    }
    
    DistributorBusinessState.pricing[pCode] = salePrice;
    
    console.log(`✅ [定价完成] ${invItem.nameZh} → ¥${salePrice}, 利润: ¥${(salePrice - cost).toFixed(2)}`);
    
    return { 
        success: true, 
        message: `定价成功`,
        price: salePrice,
        profit: salePrice - cost,
        profitRate: ((salePrice - cost) / salePrice * 100).toFixed(1)
    };
}

function getDistributorPrice(pCode) {
    return DistributorBusinessState.pricing[pCode] || null;
}

// ===== 3. 上架/下架管理 =====
function setShelfStatus(pCode, status) {
    const validStatuses = ['on_sale', 'off_sale'];
    if (!validStatuses.includes(status)) return { success: false, message: '无效状态' };
    
    const invItem = DistributorBusinessState.inventory[pCode];
    if (!invItem) return { success: false, message: '商品不在库存中' };
    
    const price = DistributorBusinessState.pricing[pCode];
    if (status === 'on_sale' && !price) {
        return { success: false, message: '请先设置销售价格后再上架' };
    }
    
    DistributorBusinessState.shelfStatus[pCode] = status;
    
    console.log(`✅ [${status === 'on_sale' ? '上架' : '下架'}] ${invItem.nameZh}`);
    
    return { success: true, status: status };
}

function getShelfStatus(pCode) {
    return DistributorBusinessState.shelfStatus[pCode] || 'off_sale';
}

// ===== 4. 订单管理 =====
function createDistributorOrder(orderData) {
    const orderId = _generateOrderId();
    const order = {
        id: orderId,
        orderNo: orderId,
        pCode: orderData.pCode,
        spuCode: orderData.spuCode,
        productName: orderData.productName,
        skuCode: orderData.skuCode,
        quantity: orderData.quantity,
        unitPrice: orderData.unitPrice,
        totalPrice: orderData.totalPrice,
        costPrice: orderData.costPrice,
        profit: orderData.profit,
        customerName: orderData.customerName || '匿名用户',
        customerPhone: orderData.customerPhone || '—',
        status: 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        commissionRate: orderData.commissionRate || 0.15,
        commission: (orderData.profit || 0) * (orderData.commissionRate || 0.15)
    };
    
    DistributorBusinessState.orders.push(order);
    
    // 扣减库存
    const invItem = DistributorBusinessState.inventory[orderData.pCode];
    if (invItem && invItem.skus[orderData.skuCode]) {
        invItem.skus[orderData.skuCode].stock -= orderData.quantity;
        invItem.totalStock -= orderData.quantity;
    }
    
    // 更新销售统计
    DistributorBusinessState.salesStats.totalOrders++;
    DistributorBusinessState.salesStats.totalRevenue += orderData.totalPrice;
    DistributorBusinessState.salesStats.totalProfit += (orderData.profit || 0);
    DistributorBusinessState.salesStats.todayOrders++;
    DistributorBusinessState.salesStats.todayRevenue += orderData.totalPrice;
    
    // 累加待结算佣金
    DistributorBusinessState.settlements.pendingAmount += order.commission;
    DistributorBusinessState.settlements.withdrawable += order.commission;
    DistributorBusinessState.settlements.totalCommission += order.commission;
    
    console.log(`✅ [订单创建] ${orderId} - ${order.productName} x${order.quantity}`);
    
    return { success: true, order: order };
}

function getDistributorOrders(filters) {
    let orders = [...DistributorBusinessState.orders];
    
    if (filters?.status) {
        orders = orders.filter(o => o.status === filters.status);
    }
    if (filters?.pCode) {
        orders = orders.filter(o => o.pCode === filters.pCode);
    }
    
    return orders;
}

function updateOrderStatus(orderId, newStatus) {
    const order = DistributorBusinessState.orders.find(o => o.id === orderId);
    if (!order) return { success: false, message: '订单不存在' };

    if (!OrderFulfillStatusMachine.isValidState(newStatus)) {
        return { success: false, message: '无效的目标状态: ' + newStatus };
    }

    const oldStatus = order.status;
    if (!OrderFulfillStatusMachine.canTransition(oldStatus, newStatus)) {
        return {
            success: false,
            message: '不允许从 ' + OrderFulfillStatusMachine.getLabel(oldStatus) +
                     ' 转换到 ' + OrderFulfillStatusMachine.getLabel(newStatus)
        };
    }

    if (OrderFulfillStatusMachine.isTerminal(oldStatus)) {
        return { success: false, message: '订单已处于终态 [' + OrderFulfillStatusMachine.getLabel(oldStatus) + ']，不可再变更' };
    }

    order.status = newStatus;
    order.updatedAt = new Date().toISOString();

    if (OrderFulfillStatusMachine.isTerminal(newStatus) && (newStatus === 'cancelled' || newStatus === 'refunded')) {
        const invItem = DistributorBusinessState.inventory[order.pCode];
        if (invItem && invItem.skus[order.skuCode]) {
            invItem.skus[order.skuCode].stock += order.quantity;
            invItem.totalStock += order.quantity;
        }

        DistributorBusinessState.settlements.pendingAmount -= order.commission;
        DistributorBusinessState.settlements.withdrawable =
            Math.max(0, DistributorBusinessState.settlements.withdrawable - order.commission);
    }

    return { success: true, order: order };
}

// ===== 5. 结算/佣金管理 =====
function calculateSettlement() {
    const pendingOrders = DistributorBusinessState.orders.filter(
        function(o) { return OrderFulfillStatusMachine.isTerminal(o.status) && o.status !== 'cancelled' && o.status !== 'refunded'; }
    );
    
    const totalPending = pendingOrders.reduce((sum, o) => sum + o.commission, 0);
    
    DistributorBusinessState.settlements = {
        ...DistributorBusinessState.settlements,
        pendingAmount: totalPending,
        totalCommission: DistributorBusinessState.orders.reduce((s, o) => s + o.commission, 0),
        settledAmount: DistributorBusinessState.settlements.history.reduce((s, h) => s + h.amount, 0),
        withdrawable: totalPending - DistributorBusinessState.settlements.history.reduce((s, h) => s + h.amount, 0)
    };
    
    return DistributorBusinessState.settlements;
}

function requestWithdrawal(amount, idempotencyKey) {
    if (amount <= 0) return { success: false, message: '提现金额必须大于0' };
    if (amount > DistributorBusinessState.settlements.withdrawable) {
        return { success: false, message: '可提现余额不足，当前可提现: ¥' + DistributorBusinessState.settlements.withdrawable.toFixed(2) };
    }

    if (idempotencyKey) {
        var existing = DistributorBusinessState.settlements.history.find(function(h) {
            return h.idempotencyKey === idempotencyKey;
        });
        if (existing) {
            return { success: true, record: existing, message: '提现已处理，请勿重复提交' };
        }
    }

    var pendingCount = DistributorBusinessState.settlements.history.filter(function(h) {
        return h.type === 'withdrawal' && (h.status === 'pending' || h.status === 'approved');
    }).length;
    if (pendingCount >= 3) {
        return { success: false, message: '您有 ' + pendingCount + ' 笔提现在处理中，请等待完成后再提交' };
    }

    var withdrawalRecord = {
        id: 'WTH-' + Date.now().toString(36).toUpperCase(),
        amount: amount,
        type: 'withdrawal',
        status: 'pending',
        idempotencyKey: idempotencyKey || null,
        createdAt: new Date().toISOString()
    };

    DistributorBusinessState.settlements.withdrawable -= amount;
    DistributorBusinessState.settlements.history.push(withdrawalRecord);

    return { success: true, record: withdrawalRecord };
}

function processWithdrawal(withdrawalId, newStatus) {
    var record = DistributorBusinessState.settlements.history.find(function(h) {
        return h.id === withdrawalId && h.type === 'withdrawal';
    });
    if (!record) return { success: false, message: '提现记录不存在' };

    if (!WithdrawalStatusMachine.canTransition(record.status, newStatus)) {
        return {
            success: false,
            message: '不允许从 ' + WithdrawalStatusMachine.getLabel(record.status) +
                     ' 转换到 ' + WithdrawalStatusMachine.getLabel(newStatus)
        };
    }

    if (WithdrawalStatusMachine.isTerminal(record.status)) {
        return { success: false, message: '提现已处于终态，不可再变更' };
    }

    record.status = newStatus;

    if (newStatus === 'rejected') {
        DistributorBusinessState.settlements.withdrawable += record.amount;
    }

    return { success: true, record: record };
}

function getSettlementSummary() {
    calculateSettlement();
    return DistributorBusinessState.settlements;
}

// ===== 6. 推广链接管理 =====
function createPromotionLink(linkData) {
    const linkId = 'LNK-' + Date.now().toString(36).toUpperCase();
    const link = {
        id: linkId,
        code: linkId.replace('LNK-', ''),
        name: linkData.name || '推广链接',
        targetPCode: linkData.targetPCode,
        targetUrl: linkData.targetUrl || `https://fulomax.shop/p/${linkData.targetPCode}?ref=${linkId}`,
        clickCount: 0,
        conversionCount: 0,
        commissionEarned: 0,
        status: 'active',
        createdAt: new Date().toISOString()
    };
    
    DistributorBusinessState.promotionLinks.push(link);
    
    console.log(`✅ [推广链接创建] ${linkId} -> ${link.targetPCode}`);
    
    return { success: true, link: link };
}

function trackPromotionClick(linkId) {
    const link = DistributorBusinessState.promotionLinks.find(l => l.id === linkId);
    if (link) {
        link.clickCount++;
        return { success: true, clicks: link.clickCount };
    }
    return { success: false };
}

function trackPromotionConversion(linkId, orderId, commission) {
    const link = DistributorBusinessState.promotionLinks.find(l => l.id === linkId);
    if (link) {
        link.conversionCount++;
        link.commissionEarned += commission;
        return { success: true };
    }
    return { success: false };
}

function getPromotionLinks() {
    return DistributorBusinessState.promotionLinks;
}

// ===== 7. 获取分销商完整商品视图 =====
function getDistributorFullProducts() {
    const distributor = FuloMaxProductData.distributors.find(d => d.id === DistributorBusinessState.currentDistributorId);
    if (!distributor) return [];
    
    // 合并授权商品和已采购库存
    const products = [];
    
    // 先添加授权但未采购的商品（只读）
    distributor.authorizedProducts.forEach(spuCode => {
        const product = FuloMaxProductData.platformProducts.find(p => p.spuCode === spuCode);
        if (product) {
            const pCode = FuloMaxProductData.consumerProductMapping[spuCode];
            const firstSku = product.skus[0] || {};
            
            // 检查是否已在库存中
            const inInventory = !!DistributorBusinessState.inventory[pCode];
            
            products.push({
                spuCode: spuCode,
                pCode: pCode,
                nameZh: product.nameZh,
                nameEn: product.nameEn,
                category: product.category,
                categoryZh: product.categoryZh,
                purchasePrice: firstSku.cost || firstSku.price,
                marketPrice: (firstSku.cost || firstSku.price) * 1.2,
                salePrice: DistributorBusinessState.pricing[pCode] || null,
                stock: inInventory ? DistributorBusinessState.inventory[pCode].totalStock : 0,
                shelfStatus: DistributorBusinessState.shelfStatus[pCode] || 'off_sale',
                inInventory: inInventory,
                authorizedAt: product.updatedAt
            });
        }
    });
    
    return products;
}

// ===== 8. 获取统计概览 =====
function getDistributorDashboardStats() {
    const fullProducts = getDistributorFullProducts();
    const onshelfCount = fullProducts.filter(p => p.shelfStatus === 'on_sale').length;
    const lowStockCount = fullProducts.filter(p => p.inInventory && p.stock > 0 && p.stock <= 100).length;
    const pricedCount = fullProducts.filter(p => p.salePrice).length;
    
    let avgProfitRate = '—';
    if (pricedCount > 0) {
        const totalRate = fullProducts.filter(p => p.salePrice).reduce((sum, p) => {
            return sum + ((p.salePrice - p.purchasePrice) / p.salePrice * 100);
        }, 0);
        avgProfitRate = (totalRate / pricedCount).toFixed(1);
    }
    
    return {
        authorizedProducts: fullProducts.length,
        onshelfProducts: onshelfCount,
        lowStockProducts: lowStockCount,
        avgProfitRate: avgProfitRate,
        totalInventoryValue: Object.values(DistributorBusinessState.inventory).reduce((sum, i) => sum + i.totalCost, 0),
        sales: DistributorBusinessState.salesStats,
        settlement: getSettlementSummary(),
        promotionLinks: DistributorBusinessState.promotionLinks.length
    };
}

// 暴露到全局
window.DistributorBusinessState = DistributorBusinessState;
window.distributorPurchaseItem = distributorPurchaseItem;
window.setDistributorPrice = setDistributorPrice;
window.getDistributorPrice = getDistributorPrice;
window.setShelfStatus = setShelfStatus;
window.getShelfStatus = getShelfStatus;
window.createDistributorOrder = createDistributorOrder;
window.getDistributorOrders = getDistributorOrders;
window.updateOrderStatus = updateOrderStatus;
window.calculateSettlement = calculateSettlement;
window.requestWithdrawal = requestWithdrawal;
window.processWithdrawal = processWithdrawal;
window.getSettlementSummary = getSettlementSummary;
window.createPromotionLink = createPromotionLink;
window.trackPromotionClick = trackPromotionClick;
window.trackPromotionConversion = trackPromotionConversion;
window.getPromotionLinks = getPromotionLinks;
window.getDistributorFullProducts = getDistributorFullProducts;
window.getDistributorDashboardStats = getDistributorDashboardStats;

console.log('🔗 分销商业务状态管理中心加载完成！');
console.log(`   库存商品数: ${Object.keys(DistributorBusinessState.inventory).length}`);
console.log(`   已定价商品数: ${Object.keys(DistributorBusinessState.pricing).length}`);
console.log(`   已上架商品数: ${Object.values(DistributorBusinessState.shelfStatus).filter(s => s === 'on_sale').length}`);
console.log(`   订单总数: ${DistributorBusinessState.orders.length}`);

console.log('🚀 FuloMax 商品业务闭环数据模型加载完成！');
console.log(`📦 平台商品数: ${FuloMaxProductData.platformProducts.length}`);
console.log(`🤝 分销商数: ${FuloMaxProductData.distributors.length}`);
console.log(`🏭 供应商数: ${FuloMaxProductData.suppliers.length}`);