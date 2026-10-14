/* ============================================================
 * 消费端 · 平台端商品主数据（自动同步自平台端商城运营 › 商品管理）
 * 来源：prototype/admin/product-list.html → SEED_PRODUCTS
 * 生成：node .workbuddy/scripts/sync-platform-products.js
 * 字段与平台端一致：id/name/sku/category/template/cost/price/region/currency/status/i18n/skus
 * 可选品牌字段：brandName/brandAssets{cardFront,header,footer}/brandCopy{externalName,marketing,redemption,terms,copyright}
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
                "status": "on"
            },
            {
                "sku": "RG-GM-MLBB-13-02",
                "spec": "13+1 Diamonds (Promo)",
                "cost": 0.95,
                "price": 1.1,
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
                "status": "on"
            },
            {
                "sku": "RG-GM-MLBB-US-50-02",
                "spec": "50+5 Diamonds (Gift Box)",
                "cost": 0.88,
                "price": 0.95,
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
                "status": "on"
            },
            {
                "sku": "RG-GM-FREEFIRE-100-02",
                "spec": "100+10 Diamonds (Bonus)",
                "cost": 0.9,
                "price": 0.98,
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
                "status": "off"
            },
            {
                "sku": "RG-GFT-APPLE-US-50-02",
                "spec": "USD 50 Physical",
                "cost": 47.5,
                "price": 51,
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
                "status": "on"
            },
            {
                "sku": "RG-DTU-RZGPIN-MY-50-02",
                "spec": "PIN 50 MYR (Instant)",
                "cost": 46.8,
                "price": 49.5,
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
                "status": "draft"
            },
            {
                "sku": "RG-EP-DISCORD-MON-02",
                "spec": "Monthly Gift Code",
                "cost": 9.1,
                "price": 9.8,
                "status": "draft"
            }
        ]
    },
    {
        "id": "SPU008",
        "name": "Roblox Digital Gift Card (MY)",
        "sku": "RG-GFT-ROBLOX-MY",
        "category": "giftcard",
        "template": "c1",
        "cost": 47.5,
        "price": 50,
        "region": "my",
        "currency": "MYR",
        "status": "on",
        "i18n": [
            "zh-CN",
            "en-US",
            "zh-TW",
            "ja-JP"
        ],
        "brandName": "Roblox",
        "brandAssets": {
            "cardFront": "assets/brand/roblox/card-front.png",
            "header": "assets/brand/roblox/header.png",
            "footer": "assets/brand/roblox/footer.png"
        },
        "brandCopy": {
            "externalName": "Roblox Digital Gift Card (Includes Free Virtual Item) (Redeem Worldwide)",
            "marketing": [
                "Get even more out of Roblox",
                "Deck out your avatar and unlock additional perks in your favorite experiences when you use Roblox Gift Cards to purchase Robux (Roblox's virtual currency).",
                "Or get exclusive access to virtual items, a monthly Robux stipend, and more by redeeming your gift card for a Roblox Premium subscription.",
                "Get a free virtual item with the redemption of a Roblox Gift Card Digital Code.",
                "Roblox is an immersive platform for connection and communication. Every day, millions of people come to Roblox to create, play, work, learn, and connect with each other in experiences built by our global community of creators."
            ],
            "redemption": [
                {
                    "text": "Go to Roblox.com/redeem from your browser",
                    "url": "https://roblox.com/redeem"
                },
                {
                    "text": "Log in or create an account"
                },
                {
                    "text": "Find your PIN and enter it on the website"
                },
                {
                    "text": "Spend your credit on Robux or a Roblox Premium subscription"
                }
            ],
            "terms": "By purchasing, accepting or redeeming this card, you (or your parent or guardian if you are under 18 years old) agree to these terms and conditions and the Roblox Terms of Use (available at www.roblox.com/termsofuse), which are both subject to change. This card may only be redeemed at www.roblox.com for Roblox credits, which may only be used to purchase Robux or a Roblox Premium Subscription (availability and pricing are subject to change — see www.roblox.com/upgrades/robux). This card is not refundable or redeemable for cash, except as required by law. To redeem this card and use Roblox credits, you must have Internet access and register for a Roblox account. Resale is prohibited. Roblox is not responsible if this card is used without your permission or if it is lost, stolen or damaged. This card is issued by and represents an obligation solely of Roblox Prepaid Company, LLC. For the complete terms and conditions including the arbitration agreement and class action waiver, please visit www.roblox.com/giftcardterms.",
            "copyright": "© 2026 Roblox Corporation. All rights reserved. Roblox, Robux, and the Roblox Tilt logo are trademarks of Roblox Corporation."
        },
        "skus": [
            {
                "sku": "RG-GFT-ROBLOX-MY-50",
                "spec": "50 MYR",
                "pid": "16561",
                "cost": 47.5,
                "price": 50,
                "status": "on"
            },
            {
                "sku": "RG-GFT-ROBLOX-MY-125",
                "spec": "125 MYR",
                "pid": "16562",
                "cost": 118.75,
                "price": 125,
                "status": "on"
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

/* 转换为消费端商品视图模型（普通商品图由 FY.img.cover 按名称生成；品牌商品优先官方素材） */
function platformProductView(p) {
    if (!p) return null;
    var prices = (p.skus && p.skus.length ? p.skus : [p]).map(function (s) { return s.price; });
    var v = {
        id: p.id,
        name: p.name,
        brand: p.brandName || String(p.name).split(" ").slice(0, 2).join(" "),
        category: p.category,
        price: Math.min.apply(null, prices),
        region: (p.region || "").toUpperCase(),
        currency: p.currency,
        status: p.status,
        img: (p.brandAssets && p.brandAssets.cardFront) || FY.img.cover(p.name, p.category, { sub: p.category })
    };
    if (p.brandAssets) v.brandAssets = p.brandAssets;
    if (p.brandCopy) v.brandCopy = p.brandCopy;
    return v;
}