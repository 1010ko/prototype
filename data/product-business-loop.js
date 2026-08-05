/**
 * Consumer 端业务数据模型
 * 提供 consumer/products.html 所需的商品数据。
 *
 * 数据来源：data/razer-gold-catalog.js（Razer Gold 统一产品目录）
 *   - game_currency：MLBB / Free Fire / MARVEL Duel / Banishers
 *   - direct_topup：Razer Gold Direct Top-Up PIN
 *   - giftcard：Apple / Google Play / PlayStation / Steam
 *   - epin：Discord / NordVPN / Hulu
 *
 * 导出格式严格匹配 consumer/products.html 的消费方式：
 *   - getConsumerProducts() 返回 SPU 数组，每个 SPU 含多档 SKU（skus[].price 为最低价展示依据）
 *   - 字段：pCode（跳转详情）/ spuCode（排序）/ name+nameZh+nameEn / category+categoryZh+categoryEn
 *           / targetMarket（'global' → '$'，否则 '¥'）/ status（'approved'→New 标，'onshelf'→前 2 个 Hot 标）
 *           / skus[]（{price, stock}，stock 总和 ≤ 0 → 售罄遮罩）
 *   - 商品图由 products.html 按 category 渲染 images/prod-category-<category>.svg
 *
 * 定价说明：Razer Gold 为全球发行（多币种），此处统一以 USD 参考价展示（targetMarket='global' → '$'），
 *           真实采购成本以下单响应的 total_amount 为准。
 */

var CONSUMER_PRODUCTS = [
    {
        pCode: 'P001',
        spuCode: 'SPU-MLBB-DIAMONDS',
        name: 'MLBB Diamonds',
        nameZh: 'MLBB 钻石',
        nameEn: 'MLBB Diamonds',
        brand: 'Mobile Legends Bang Bang',
        category: 'game',
        categoryZh: '游戏充值',
        categoryEn: 'Game Top-up',
        targetMarket: 'global',
        status: 'onshelf',
        skus: [
            { spec: '50+5 Diamonds',  price: 0.99, stock: 500 },
            { spec: '250+30 Diamonds', price: 4.99, stock: 300 },
            { spec: '500+65 Diamonds', price: 9.99, stock: 200 }
        ]
    },
    {
        pCode: 'P002',
        spuCode: 'SPU-FF-DIAMONDS',
        name: 'Free Fire Diamonds',
        nameZh: 'Free Fire 钻石',
        nameEn: 'Free Fire Diamonds',
        brand: 'Free Fire',
        category: 'game',
        categoryZh: '游戏充值',
        categoryEn: 'Game Top-up',
        targetMarket: 'global',
        status: 'onshelf',
        skus: [
            { spec: '100+10 Diamonds',  price: 1.05, stock: 600 },
            { spec: '530+53 Diamonds',  price: 5.20, stock: 300 },
            { spec: '2200+220 Diamonds', price: 20.80, stock: 150 }
        ]
    },
    {
        pCode: 'P003',
        spuCode: 'SPU-MARVEL-STARDUST',
        name: 'MARVEL Duel Stardust',
        nameZh: 'MARVEL Duel 星尘',
        nameEn: 'MARVEL Duel Stardust',
        brand: 'MARVEL Duel',
        category: 'game',
        categoryZh: '游戏充值',
        categoryEn: 'Game Top-up',
        targetMarket: 'global',
        status: 'approved',
        skus: [
            { spec: '4 Stardust',  price: 0.60, stock: 400 },
            { spec: '28 Stardust + 10 Iso-Gems', price: 4.00, stock: 150 }
        ]
    },
    {
        pCode: 'P004',
        spuCode: 'SPU-BANISHERS-TOKEN',
        name: 'Banishers Tokens',
        nameZh: 'Banishers 代币',
        nameEn: 'Banishers Tokens',
        brand: 'Banishers',
        category: 'game',
        categoryZh: '游戏充值',
        categoryEn: 'Game Top-up',
        targetMarket: 'global',
        status: 'onshelf',
        skus: [
            { spec: '6 +1 Token',  price: 1.00, stock: 300 },
            { spec: '30 +5 Token', price: 5.00, stock: 120 }
        ]
    },
    {
        pCode: 'P005',
        spuCode: 'SPU-RZG-DTU',
        name: 'Razer Gold Direct Top-Up',
        nameZh: 'Razer Gold 直充',
        nameEn: 'Razer Gold Direct Top-Up',
        brand: 'Razer Gold',
        category: 'other',
        categoryZh: '数字礼品卡',
        categoryEn: 'Digital Gift Card',
        targetMarket: 'global',
        status: 'onshelf',
        skus: [
            { spec: '5 USD',  price: 5.00,  stock: 500 },
            { spec: '10 USD', price: 10.00, stock: 400 },
            { spec: '50 USD', price: 50.00, stock: 200 },
            { spec: '100 USD', price: 100.00, stock: 100 }
        ]
    },
    {
        pCode: 'P006',
        spuCode: 'SPU-APPLE-CARD',
        name: 'Apple Card',
        nameZh: 'Apple 礼品卡',
        nameEn: 'Apple Card',
        brand: 'Apple Card',
        category: 'other',
        categoryZh: '数字礼品卡',
        categoryEn: 'Digital Gift Card',
        targetMarket: 'global',
        status: 'onshelf',
        skus: [
            { spec: 'USD 10', price: 10.00, stock: 300 },
            { spec: 'USD 50', price: 50.00, stock: 150 }
        ]
    },
    {
        pCode: 'P007',
        spuCode: 'SPU-GOOGLE-PLAY',
        name: 'Google Play Gift Code',
        nameZh: 'Google Play 礼品卡',
        nameEn: 'Google Play Gift Code',
        brand: 'Google Play',
        category: 'other',
        categoryZh: '数字礼品卡',
        categoryEn: 'Digital Gift Card',
        targetMarket: 'global',
        status: 'approved',
        skus: [
            { spec: 'USD 10', price: 10.00, stock: 300 },
            { spec: 'USD 25', price: 25.00, stock: 200 }
        ]
    },
    {
        pCode: 'P008',
        spuCode: 'SPU-PSN-CARD',
        name: 'PlayStation Card',
        nameZh: 'PlayStation 礼品卡',
        nameEn: 'PlayStation Card',
        brand: 'PlayStation Store',
        category: 'other',
        categoryZh: '数字礼品卡',
        categoryEn: 'Digital Gift Card',
        targetMarket: 'global',
        status: 'onshelf',
        skus: [
            { spec: 'USD 10', price: 10.00, stock: 250 },
            { spec: 'USD 50', price: 50.00, stock: 150 }
        ]
    },
    {
        pCode: 'P009',
        spuCode: 'SPU-STEAM-WALLET',
        name: 'Steam Wallet',
        nameZh: 'Steam 钱包',
        nameEn: 'Steam Wallet',
        brand: 'Steam',
        category: 'other',
        categoryZh: '数字礼品卡',
        categoryEn: 'Digital Gift Card',
        targetMarket: 'global',
        status: 'onshelf',
        skus: [
            { spec: 'USD 10', price: 10.00, stock: 300 },
            { spec: 'USD 25', price: 25.00, stock: 200 }
        ]
    },
    {
        pCode: 'P010',
        spuCode: 'SPU-DISCORD-NITRO',
        name: 'Discord Nitro',
        nameZh: 'Discord Nitro',
        nameEn: 'Discord Nitro',
        brand: 'Discord',
        category: 'other',
        categoryZh: '电子卡密',
        categoryEn: 'E-PIN',
        targetMarket: 'global',
        status: 'onshelf',
        skus: [
            { spec: 'Nitro Basic Monthly', price: 4.99,  stock: 300 },
            { spec: 'Nitro Monthly',       price: 9.99,  stock: 250 },
            { spec: 'Nitro Yearly',         price: 99.99, stock: 30 }
        ]
    },
    {
        pCode: 'P011',
        spuCode: 'SPU-NORDVPN',
        name: 'NordVPN',
        nameZh: 'NordVPN 订阅',
        nameEn: 'NordVPN',
        brand: 'NordVPN',
        category: 'other',
        categoryZh: '电子卡密',
        categoryEn: 'E-PIN',
        targetMarket: 'global',
        status: 'approved',
        skus: [
            { spec: 'Standard 1-Month', price: 12.99, stock: 200 },
            { spec: 'Standard 1-Year',   price: 54.99, stock: 80 }
        ]
    },
    {
        pCode: 'P012',
        spuCode: 'SPU-HULU',
        name: 'Hulu Gift Card',
        nameZh: 'Hulu 礼品卡',
        nameEn: 'Hulu Gift Card',
        brand: 'Hulu',
        category: 'video',
        categoryZh: '视频会员',
        categoryEn: 'Video Membership',
        targetMarket: 'global',
        status: 'onshelf',
        skus: [
            { spec: 'USD 25', price: 25.00, stock: 180 },
            { spec: 'USD 50', price: 50.00, stock: 0 }
        ]
    }
];

/**
 * 取消费端可展示商品（已审核通过 approved 或已上架 onshelf）
 * @returns {Array} SPU 数组，每项含 skus[] 供 products.html 计算最低价 / 库存 / 售罄
 */
function getConsumerProducts() {
    // 返回副本，避免调用方排序/过滤污染源数据
    return CONSUMER_PRODUCTS.map(function (p) {
        return {
            pCode: p.pCode,
            spuCode: p.spuCode,
            name: p.name,
            nameZh: p.nameZh,
            nameEn: p.nameEn,
            brand: p.brand,
            category: p.category,
            categoryZh: p.categoryZh,
            categoryEn: p.categoryEn,
            targetMarket: p.targetMarket,
            status: p.status,
            skus: p.skus.map(function (s) {
                return { spec: s.spec, price: s.price, stock: s.stock };
            })
        };
    });
}

// 兼容 <script> 直接引入与 window 全局调用
if (typeof window !== 'undefined') {
    window.getConsumerProducts = getConsumerProducts;
    window.CONSUMER_PRODUCTS = CONSUMER_PRODUCTS;
}
