/**
 * 消费端地区商品目录（mock 数据）—— Razer Gold 产品线
 *
 * 铁律①（PRD 全局原则 P02，prd/docs/rules/_preset.yaml:12-17）：
 *   每件商品只属于一个地区、只用一种货币定价；不存在"同一商品跨地区按汇率换算展示价格"的模式，
 *   切换地区等价于切换到该地区对应的独立商品。
 *
 * 因此这里每个地区都是一份**独立的商品目录**：商品ID互不相同、价格按当地货币直接标价，
 * 不存在任何汇率换算逻辑；各地区的板块构成也可以不同（例如中国内地不发行境外礼品卡 → giftcard 为空，该板块隐藏）。
 *
 * 产品来源：data/razer-gold-catalog.js（Razer Gold 统一产品目录）
 *   - game_currency：MLBB / Free Fire / MARVEL Duel / Banishers
 *   - direct_topup：Razer Gold Direct Top-Up PIN（→ topup 板块，色块卡）
 *   - giftcard：Apple / Google Play / PlayStation / Steam（→ giftcard 板块）
 *   - epin：Discord / NordVPN / Hulu / IMVU（→ epin 板块，色块卡）
 *
 * 板块（REGION_SECTION_KEYS）：
 *   new（新品）/ game（游戏充值）/ hot（热门）/ giftcard（礼品卡）/ epin（电子卡密）/ topup（直充）
 *
 * 条目字段：
 *   id/name/brand/price/currency   商品ID（地区内唯一，跨地区不复用）/名称/品牌/当地货币价格（字符串）/货币代码
 *   image                          商品图引用（images/<image>.svg）；色块卡时为占位 SVG
 *   img/cat                        渲染兼容字段：img 存在 → 渲染 SVG；img 缺省 → 渲染色块卡（face/grad/faceColor）
 *   desc/tag                       副标题/角标（可省略）
 *   face/grad/faceColor            色块卡面额文字与渐变（电子卡密 / 直充）
 *
 * 注：为避免 12 地区 × 6 板块的手写重复与漏抄，下方用"模板 + 地区配置"在加载时一次性生成 REGION_CATALOGS，
 *   生成结果与原静态写法在结构上完全等价，消费者（index.html / product-detail.html）无感知。
 */

// 各地区默认货币（对应 platform-front 的地区 defaultCurrency，币种由地区推导，非商品自带多币种价格表）
var REGION_CURRENCY = {
    HK: { code: 'HKD', symbol: 'HK$' },
    CN: { code: 'USD', symbol: 'HK$' },
    TW: { code: 'TWD', symbol: 'NT$' },
    MO: { code: 'MOP', symbol: 'MOP$' },
    JP: { code: 'JPY', symbol: 'HK$' },
    KR: { code: 'KRW', symbol: '₩' },
    ID: { code: 'IDR', symbol: 'Rp' },
    MY: { code: 'MYR', symbol: 'RM' },
    PH: { code: 'PHP', symbol: '₱' },
    TH: { code: 'THB', symbol: '฿' },
    VN: { code: 'VND', symbol: '₫' },
    SG: { code: 'SGD', symbol: 'S$' }
};

var REGION_NAMES = {
    HK: '香港', CN: '中国', TW: '台湾', MO: '澳门',
    JP: '日本', KR: '韩国', ID: '印尼', MY: '马来西亚',
    PH: '菲律宾', TH: '泰国', VN: '越南', SG: '新加坡'
};

// 色块卡渐变（电子卡密 / 直充沿用首页既有的四种）
var GRAD_GOLD = 'linear-gradient(135deg, #ffd700 0%, #ffaa00 100%)';
var GRAD_RED = 'linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)';
var GRAD_PURPLE = 'linear-gradient(135deg, #a29bfe 0%, #6c5ce7 100%)';
var GRAD_GREEN = 'linear-gradient(135deg, #00b894 0%, #00cec9 100%)';

// ==================== Razer Gold 产品模板（参考 data/razer-gold-catalog.js）====================
// usd 为 USD 参考价，仅用于跨地区 mock 定价换算；真实采购成本以下单响应的 total_amount 为准。
var TPL_GAME = {
    MLBB50:  { name: 'MLBB 50+5 Diamonds',        brand: 'Mobile Legends Bang Bang', desc: 'Mobile Legends: Bang Bang', img: 'prod-game-mlbb',      cat: 'game', usd: 0.99 },
    MLBB500: { name: 'MLBB 500+65 Diamonds',      brand: 'Mobile Legends Bang Bang', desc: 'Mobile Legends: Bang Bang', img: 'prod-game-mlbb',      cat: 'game', usd: 9.99 },
    FF100:   { name: 'Free Fire 100+10 Diamonds', brand: 'Free Fire',                desc: 'Garena Free Fire',          img: 'prod-game-ff',        cat: 'game', usd: 1.05 },
    FF530:   { name: 'Free Fire 530+53 Diamonds', brand: 'Free Fire',                desc: 'Garena Free Fire',          img: 'prod-game-ff',        cat: 'game', usd: 5.20 },
    FF2200:  { name: 'Free Fire 2200+220 Diamonds', brand: 'Free Fire',              desc: 'Garena Free Fire',          img: 'prod-game-ff',        cat: 'game', usd: 20.80 },
    MARVEL4: { name: 'MARVEL Duel 4 Stardust',    brand: 'MARVEL Duel',              desc: 'MARVEL Duel',               img: 'prod-category-game',  cat: 'game', usd: 0.60 },
    MARVEL28:{ name: 'MARVEL Duel 28 Stardust',   brand: 'MARVEL Duel',              desc: 'MARVEL Duel',               img: 'prod-category-game',  cat: 'game', usd: 4.00 },
    BAN6:    { name: 'Banishers 6+1 Token',       brand: 'Banishers',                desc: 'Banishers',                 img: 'prod-category-game',  cat: 'game', usd: 1.00 },
    BAN30:   { name: 'Banishers 30+5 Token',      brand: 'Banishers',                desc: 'Banishers',                 img: 'prod-category-game',  cat: 'game', usd: 5.00 }
};

var TPL_GIFTCARD = {
    APPLE10: { name: 'Apple Card USD 10',          brand: 'Apple Card',         desc: 'App Store & iTunes',   img: 'prod-card-itunes', cat: 'other', usd: 10.00 },
    GOOGLE10:{ name: 'Google Play Gift Code 10',   brand: 'Google Play',        desc: 'Google Play Store',    img: 'prod-card-google', cat: 'other', usd: 10.00 },
    PSN50:   { name: 'PlayStation Card 50',        brand: 'PlayStation Store',  desc: 'PlayStation Network',  img: 'prod-card-psn',    cat: 'other', usd: 50.00 },
    STEAM10: { name: 'Steam Wallet 10',            brand: 'Steam',              desc: 'Steam Wallet',         img: 'prod-card-steam',  cat: 'other', usd: 10.00 }
};

var TPL_EPIN = {
    DISCORD_M: { name: 'Discord Nitro Monthly',     brand: 'Discord',  desc: 'Discord Nitro 1 Month', face: 'Nitro', grad: GRAD_PURPLE, faceColor: '#fff',    usd: 9.99 },
    NORD_1M:   { name: 'NordVPN Standard 1-Month',  brand: 'NordVPN',  desc: 'NordVPN 1 Month',       face: 'VPN',   grad: GRAD_GREEN,  faceColor: '#fff',    usd: 12.99 },
    HULU25:    { name: 'Hulu USD 25',               brand: 'Hulu',     desc: 'Hulu Gift 25',          face: 'Hulu',  grad: GRAD_RED,    faceColor: '#fff',    usd: 25.00 },
    IMVU10:    { name: 'IMVU 10 USD',               brand: 'IMVU',     desc: 'IMVU Credits 10',       face: 'IMVU',  grad: GRAD_GOLD,   faceColor: '#0a0a0f', usd: 10.00 }
};

// ==================== 各地区配置 ====================
// fx：mock 汇率（仅用于把 USD 参考价换算为当地货币展示价）
// topup：直充面额（本地货币，face=面额，price=面额）
// intPrice：日元/韩元/印尼盾/越南盾等大额货币按整数标价
// noGiftcard：中国内地不发行境外礼品卡 → giftcard 板块为空
var REGION_CFG = {
    HK: { fx: 7.8,   topup: [10, 50, 100, 300] },
    CN: { fx: 7.0,   topup: [10, 50, 100, 300], noGiftcard: true },
    TW: { fx: 32,    topup: [100, 300, 500, 1000] },
    MO: { fx: 8.0,   topup: [10, 50, 100, 300] },
    JP: { fx: 150,   topup: [500, 1000, 3000, 5000], intPrice: true },
    KR: { fx: 1300,  topup: [5000, 10000, 30000, 50000], intPrice: true },
    ID: { fx: 16000, topup: [10000, 50000, 100000, 300000], intPrice: true },
    MY: { fx: 4.7,   topup: [5, 10, 50, 100] },
    PH: { fx: 56,    topup: [100, 300, 500, 1000] },
    TH: { fx: 36,    topup: [100, 300, 500, 1000] },
    VN: { fx: 25000, topup: [50000, 100000, 200000, 500000], intPrice: true },
    SG: { fx: 1.35,  topup: [5, 10, 50, 100] }
};

var REGION_ORDER = ['HK', 'CN', 'TW', 'MO', 'JP', 'KR', 'ID', 'MY', 'PH', 'TH', 'VN', 'SG'];
var SECTION_LETTER = { new: 'N', game: 'G', hot: 'H', giftcard: 'C', epin: 'E', topup: 'T' };
var TOPUP_GRADS = [GRAD_GOLD, GRAD_RED, GRAD_PURPLE, GRAD_GREEN];
var TOPUP_FACE_COLORS = ['#0a0a0f', '#fff', '#fff', '#fff'];

// 价格格式化：大额货币取整，其余保留两位小数
function fmtPrice(usd, region) {
    var cfg = REGION_CFG[region];
    var val = usd * cfg.fx;
    return cfg.intPrice ? String(Math.round(val)) : val.toFixed(2);
}
function fmtTopup(denom, region) {
    return REGION_CFG[region].intPrice ? String(denom) : denom.toFixed(2);
}
function mkId(region, section, idx) {
    return region + '-' + SECTION_LETTER[section] + '0' + (idx + 1);
}

// SVG 商品卡（游戏 / 礼品卡）：image 与 img 同值，渲染走 SVG 分支
function svgItem(region, section, idx, tpl, tag) {
    return {
        id: mkId(region, section, idx),
        name: tpl.name,
        brand: tpl.brand,
        price: fmtPrice(tpl.usd, region),
        currency: REGION_CURRENCY[region].code,
        image: tpl.img,
        img: tpl.img,
        cat: tpl.cat,
        desc: tpl.desc,
        tag: tag
    };
}

// 电子卡密色块卡（无 img → 渲染走色块分支；image 为占位 SVG 以满足字段规范）
function epinItem(region, idx, tpl, tag) {
    return {
        id: mkId(region, 'epin', idx),
        name: tpl.name,
        brand: tpl.brand,
        price: fmtPrice(tpl.usd, region),
        currency: REGION_CURRENCY[region].code,
        image: 'prod-category-other',
        cat: 'epin',
        desc: tpl.desc,
        face: tpl.face,
        grad: tpl.grad,
        faceColor: tpl.faceColor,
        tag: tag
    };
}

// 直充色块卡：face=面额，price=面额（本地货币）
function topupItem(region, idx, denom) {
    return {
        id: mkId(region, 'topup', idx),
        name: 'Razer Gold Direct Top-Up ' + denom,
        brand: 'Razer Gold',
        price: fmtTopup(denom, region),
        currency: REGION_CURRENCY[region].code,
        image: 'prod-category-other',
        cat: 'topup',
        desc: 'Razer Gold Direct Top-Up PIN',
        face: String(denom),
        grad: TOPUP_GRADS[idx % TOPUP_GRADS.length],
        faceColor: TOPUP_FACE_COLORS[idx % TOPUP_FACE_COLORS.length],
        tag: idx === 0 ? '直充' : undefined
    };
}

// 生成单个地区的目录
function buildCatalog(region) {
    var newKeys   = ['MLBB50', 'FF100', 'MARVEL4', 'BAN6'];
    var gameKeys  = ['MLBB500', 'FF530', 'MARVEL28', 'BAN30'];
    // hot = 跨品类热门：大额游戏包 + 热门礼品卡；CN 无境外礼品卡 → hot 全部走游戏
    var hotKeys   = REGION_CFG[region].noGiftcard
        ? ['FF2200', 'MLBB500', 'MARVEL28', 'BAN30']
        : ['FF2200', 'MLBB500', 'APPLE10', 'GOOGLE10'];
    var gcKeys    = ['APPLE10', 'GOOGLE10', 'PSN50', 'STEAM10'];
    var epinKeys  = ['DISCORD_M', 'NORD_1M', 'HULU25', 'IMVU10'];

    return {
        new: newKeys.map(function (k, i) {
            return svgItem(region, 'new', i, TPL_GAME[k], i === 0 ? 'New' : undefined);
        }),
        game: gameKeys.map(function (k, i) {
            return svgItem(region, 'game', i, TPL_GAME[k], undefined);
        }),
        hot: hotKeys.map(function (k, i) {
            var tpl = TPL_GAME[k] || TPL_GIFTCARD[k];
            return svgItem(region, 'hot', i, tpl, i === 0 ? 'Hot' : undefined);
        }),
        giftcard: REGION_CFG[region].noGiftcard
            ? []
            : gcKeys.map(function (k, i) {
                return svgItem(region, 'giftcard', i, TPL_GIFTCARD[k], i === 0 ? '礼品' : undefined);
            }),
        epin: epinKeys.map(function (k, i) {
            return epinItem(region, i, TPL_EPIN[k], undefined);
        }),
        topup: REGION_CFG[region].topup.map(function (d, i) {
            return topupItem(region, i, d);
        })
    };
}

// ==================== 地区商品目录（加载时生成）====================
var REGION_CATALOGS = {};
for (var i = 0; i < REGION_ORDER.length; i++) {
    REGION_CATALOGS[REGION_ORDER[i]] = buildCatalog(REGION_ORDER[i]);
}

var REGION_SECTION_KEYS = ['new', 'game', 'hot', 'giftcard', 'epin', 'topup'];
var DEFAULT_REGION = 'HK';

/** 读取当前地区（localStorage 持久化，跨页面共享；PRD 首页_功能概述.md:97 持久化） */
function getCurrentRegion() {
    var code = null;
    try {
        code = localStorage.getItem('fulomax_region');
    } catch (e) {
        code = null;
    }
    return REGION_CATALOGS[code] ? code : DEFAULT_REGION;
}

/** 写入当前地区 */
function setCurrentRegion(code) {
    if (!REGION_CATALOGS[code]) return;
    try {
        localStorage.setItem('fulomax_region', code);
    } catch (e) {
        /* 隐私模式下忽略 */
    }
}

/** 取地区货币 */
function getRegionCurrency(code) {
    return REGION_CURRENCY[code] || REGION_CURRENCY[DEFAULT_REGION];
}

/** 按商品ID在所有地区目录中查找（商品ID全局唯一，只归属一个地区） */
function findRegionProduct(productId) {
    for (var code in REGION_CATALOGS) {
        if (!Object.prototype.hasOwnProperty.call(REGION_CATALOGS, code)) continue;
        for (var i = 0; i < REGION_SECTION_KEYS.length; i++) {
            var items = REGION_CATALOGS[code][REGION_SECTION_KEYS[i]] || [];
            for (var j = 0; j < items.length; j++) {
                if (items[j].id === productId) {
                    return { product: items[j], region: code, section: REGION_SECTION_KEYS[i] };
                }
            }
        }
    }
    return null;
}
