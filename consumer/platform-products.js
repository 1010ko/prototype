/* ============================================================
 * 消费端 · 平台端商品主数据（自动同步自平台端商城运营 › 商品管理）
 * 来源：prototype/admin/product-list.html → SEED_PRODUCTS
 * 生成：node .workbuddy/scripts/sync-platform-products.js
 * 字段与平台端一致：id/name/sku/category/template/cost/price/stock/region/currency/status/i18n/skus
 * ⚠ 本文件自动生成，请勿手工编辑；改商品请到 admin/product-list.html
 * ============================================================ */

var PLATFORM_PRODUCTS = [
    {
        "id": "SPU001",
        "name": "Mobile Legends Bang Bang 13+1 Diamonds",
        "sku": "RG-GM-MLBB-13",
        "category": "game_currency",
        "template": "c4",
        "cost": 1.1,
        "price": 1.18,
        "stock": 5200,
        "region": "my",
        "currency": "MYR",
        "status": "on",
        "i18n": [
            "zh-CN",
            "en-US",
            "zh-TW"
        ],
        "skus": [
            {
                "sku": "RG-GM-MLBB-13-01",
                "spec": "13+1 Diamonds",
                "cost": 1,
                "price": 1.18,
                "stock": 3000,
                "status": "on"
            },
            {
                "sku": "RG-GM-MLBB-13-02",
                "spec": "13+1 Diamonds (Promo)",
                "cost": 0.95,
                "price": 1.1,
                "stock": 2200,
                "status": "on"
            }
        ]
    },
    {
        "id": "SPU002",
        "name": "Mobile Legends Bang Bang 50+5 Diamonds (US)",
        "sku": "RG-GM-MLBB-US-50",
        "category": "game_currency",
        "template": "c4",
        "cost": 0.92,
        "price": 0.99,
        "stock": 1850,
        "region": "us",
        "currency": "USD",
        "status": "on",
        "i18n": [
            "zh-CN",
            "en-US",
            "zh-TW",
            "ja-JP"
        ],
        "skus": [
            {
                "sku": "RG-GM-MLBB-US-50-01",
                "spec": "50+5 Diamonds",
                "cost": 0.92,
                "price": 0.99,
                "stock": 1000,
                "status": "on"
            },
            {
                "sku": "RG-GM-MLBB-US-50-02",
                "spec": "50+5 Diamonds (Gift Box)",
                "cost": 0.88,
                "price": 0.95,
                "stock": 850,
                "status": "on"
            }
        ]
    },
    {
        "id": "SPU003",
        "name": "Free Fire 100 + 10 Diamonds",
        "sku": "RG-GM-FREEFIRE-100",
        "category": "game_currency",
        "template": "c4",
        "cost": 0.98,
        "price": 1.05,
        "stock": 120,
        "region": "us",
        "currency": "USD",
        "status": "on",
        "i18n": [
            "zh-CN",
            "en-US"
        ],
        "skus": [
            {
                "sku": "RG-GM-FREEFIRE-100-01",
                "spec": "100+10 Diamonds",
                "cost": 0.98,
                "price": 1.05,
                "stock": 80,
                "status": "on"
            },
            {
                "sku": "RG-GM-FREEFIRE-100-02",
                "spec": "100+10 Diamonds (Bonus)",
                "cost": 0.9,
                "price": 0.98,
                "stock": 40,
                "status": "off"
            }
        ]
    },
    {
        "id": "SPU004",
        "name": "Banishers 6 +1 Token",
        "sku": "RG-GM-BANISHERS-6",
        "category": "game_currency",
        "template": "c4",
        "cost": 4.6,
        "price": 4.99,
        "stock": 8,
        "region": "my",
        "currency": "MYR",
        "status": "on",
        "i18n": [
            "zh-CN"
        ],
        "skus": [
            {
                "sku": "RG-GM-BANISHERS-6-01",
                "spec": "6+1 Token",
                "cost": 4.6,
                "price": 4.99,
                "stock": 8,
                "status": "on"
            }
        ]
    },
    {
        "id": "SPU005",
        "name": "Apple Card USD 50 (US)",
        "sku": "RG-GFT-APPLE-US-50",
        "category": "giftcard",
        "template": "c1",
        "cost": 46,
        "price": 50,
        "stock": 3400,
        "region": "us",
        "currency": "USD",
        "status": "off",
        "i18n": [
            "zh-CN",
            "en-US",
            "zh-TW"
        ],
        "skus": [
            {
                "sku": "RG-GFT-APPLE-US-50-01",
                "spec": "USD 50 Digital",
                "cost": 46,
                "price": 50,
                "stock": 2000,
                "status": "off"
            },
            {
                "sku": "RG-GFT-APPLE-US-50-02",
                "spec": "USD 50 Physical",
                "cost": 47.5,
                "price": 51,
                "stock": 1400,
                "status": "off"
            }
        ]
    },
    {
        "id": "SPU006",
        "name": "Razer Gold Direct Top-Up PIN (MY) 50",
        "sku": "RG-DTU-RZGPIN-MY-50",
        "category": "direct_topup",
        "template": "c4",
        "cost": 47.5,
        "price": 50,
        "stock": 2100,
        "region": "my",
        "currency": "MYR",
        "status": "on",
        "i18n": [
            "zh-CN",
            "en-US"
        ],
        "skus": [
            {
                "sku": "RG-DTU-RZGPIN-MY-50-01",
                "spec": "PIN 50 MYR",
                "cost": 47.5,
                "price": 50,
                "stock": 1200,
                "status": "on"
            },
            {
                "sku": "RG-DTU-RZGPIN-MY-50-02",
                "spec": "PIN 50 MYR (Instant)",
                "cost": 46.8,
                "price": 49.5,
                "stock": 900,
                "status": "on"
            }
        ]
    },
    {
        "id": "SPU007",
        "name": "Discord Nitro Monthly",
        "sku": "RG-EP-DISCORD-MON",
        "category": "epin",
        "template": "c1",
        "cost": 9.3,
        "price": 9.99,
        "stock": 680,
        "region": "us",
        "currency": "USD",
        "status": "draft",
        "i18n": [
            "en-US",
            "zh-TW",
            "ja-JP"
        ],
        "skus": [
            {
                "sku": "RG-EP-DISCORD-MON-01",
                "spec": "Monthly (30 days)",
                "cost": 9.3,
                "price": 9.99,
                "stock": 380,
                "status": "draft"
            },
            {
                "sku": "RG-EP-DISCORD-MON-02",
                "spec": "Monthly Gift Code",
                "cost": 9.1,
                "price": 9.8,
                "stock": 300,
                "status": "draft"
            }
        ]
    }
];

/* 查询：支持 SPU id / sku / 子 SKU / 商品名 */
function findPlatformProduct(key) {
    if (!key) return null;
    var k = String(key);
    for (var i = 0; i < PLATFORM_PRODUCTS.length; i++) {
        var p = PLATFORM_PRODUCTS[i];
        if (p.id === k || p.sku === k || p.name === k) return p;
        for (var j = 0; j < (p.skus || []).length; j++) { if (p.skus[j].sku === k) return p; }
    }
    return null;
}

/* 消费端类目 → 平台端 category 映射 */
var PLATFORM_CATEGORY_MAP = { game: "game_currency", giftcard: "giftcard", epin: "epin", topup: "direct_topup" };

function platformProductsByCategory(cat) {
    var target = PLATFORM_CATEGORY_MAP[cat] || cat;
    return PLATFORM_PRODUCTS.filter(function (p) { return p.category === target; });
}

/* 转换为消费端商品视图模型（图由 FY.img.cover 按名称生成） */
function platformProductView(p) {
    if (!p) return null;
    var prices = (p.skus && p.skus.length ? p.skus : [p]).map(function (s) { return s.price; });
    var stock = p.stock != null ? p.stock : (p.skus || []).reduce(function (a, s) { return a + (s.stock || 0); }, 0);
    return {
        id: p.id,
        name: p.name,
        brand: String(p.name).split(" ").slice(0, 2).join(" "),
        category: p.category,
        price: Math.min.apply(null, prices),
        stock: stock,
        region: (p.region || "").toUpperCase(),
        currency: p.currency,
        status: p.status,
        img: FY.img.cover(p.name, p.category, { sub: p.category })
    };
}
