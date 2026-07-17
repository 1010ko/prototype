/**
 * 消费端地区商品目录（mock 数据）
 *
 * 铁律①（PRD 全局原则 P02，prd/docs/rules/_preset.yaml:12-17）：
 *   每件商品只属于一个地区、只用一种货币定价；不存在"同一商品跨地区按汇率换算展示价格"的模式，
 *   切换地区等价于切换到该地区对应的独立商品。
 *
 * 因此这里每个地区都是一份**独立的商品目录**：商品ID互不相同、名称按当地语言、价格按当地货币直接标价，
 * 不存在任何汇率换算逻辑；各地区的板块构成也可以不同（例如中国内地不发行境外礼品卡 → giftcard 为空，该板块隐藏）。
 *
 * 条目字段：
 *   id/name/desc/price     商品ID（地区内唯一，跨地区不复用）/名称/副标题/当地货币价格（纯数字字符串，不带千分位）
 *   img/cat                商品图（images/<img>.svg）与分类；无 img 时用 face/grad/faceColor 渲染色块卡（兑换码）
 *   tag                    角标，可省略
 */

// 各地区默认货币（对应 platform-front 的地区 defaultCurrency，币种由地区推导，非商品自带多币种价格表）
var REGION_CURRENCY = {
    HK: { code: 'HKD', symbol: 'HK$' },
    CN: { code: 'CNY', symbol: '¥' },
    TW: { code: 'TWD', symbol: 'NT$' },
    MO: { code: 'MOP', symbol: 'MOP$' },
    JP: { code: 'JPY', symbol: '¥' },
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

// 兑换码色块卡渐变（沿用首页既有的四种）
var GRAD_GOLD = 'linear-gradient(135deg, #ffd700 0%, #ffaa00 100%)';
var GRAD_RED = 'linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)';
var GRAD_PURPLE = 'linear-gradient(135deg, #a29bfe 0%, #6c5ce7 100%)';
var GRAD_GREEN = 'linear-gradient(135deg, #00b894 0%, #00cec9 100%)';

var REGION_CATALOGS = {
    // ==================== 香港 HKD ====================
    HK: {
        new: [
            { id: 'HK-N01', name: 'MLBB 鑽石 500', desc: 'Mobile Legends: Bang Bang', price: '78.00', img: 'prod-game-mlbb', cat: 'game', tag: 'Hot' },
            { id: 'HK-N02', name: 'Free Fire 鑽石 600', desc: '即時到賬', price: '99.00', img: 'prod-game-ff', cat: 'game' },
            { id: 'HK-N03', name: 'PUBG Mobile 60 UC', desc: 'UC 點數充值', price: '62.00', img: 'prod-game-pubg', cat: 'game' },
            { id: 'HK-N04', name: '原神 1000 創世結晶', desc: 'Genesis Crystals', price: '78.00', img: 'prod-game-genshin', cat: 'game', tag: 'New' }
        ],
        game: [
            { id: 'HK-G01', name: 'Valorant 1000 VP', desc: 'Riot 官方點數', price: '88.00', img: 'prod-game-valorant', cat: 'game' },
            { id: 'HK-G02', name: '英雄聯盟 1380 RP', desc: 'League of Legends', price: '108.00', img: 'prod-game-lol', cat: 'game' },
            { id: 'HK-G03', name: 'Roblox 800 Robux', desc: '官方直充', price: '78.00', img: 'prod-game-roblox', cat: 'game' },
            { id: 'HK-G04', name: '崩壞：星穹鐵道 980 星瓊', desc: 'HoYoverse 官方', price: '78.00', img: 'prod-game-honkai', cat: 'game' }
        ],
        hot: [
            { id: 'HK-H01', name: 'MLBB 鑽石 2500', desc: '大額優惠檔位', price: '388.00', img: 'prod-game-mlbb', cat: 'game', tag: '熱賣' },
            { id: 'HK-H02', name: 'Free Fire 鑽石 1080', desc: '即時到賬', price: '168.00', img: 'prod-game-ff', cat: 'game' },
            { id: 'HK-H03', name: 'PUBG Mobile 325 UC', desc: 'UC 點數充值', price: '298.00', img: 'prod-game-pubg', cat: 'game' },
            { id: 'HK-H04', name: '原神 3280 創世結晶', desc: 'Genesis Crystals', price: '388.00', img: 'prod-game-genshin', cat: 'game' }
        ],
        phone: [
            { id: 'HK-P01', name: '中國移動香港 儲值卡 HK$100', desc: '即時充值', price: '100.00', img: 'prod-category-phone', cat: 'phone' },
            { id: 'HK-P02', name: 'csl. 儲值卡 HK$50', desc: '本地通話 / 數據', price: '50.00', img: 'prod-category-phone', cat: 'phone' },
            { id: 'HK-P03', name: 'SmarTone 數據卡 HK$150', desc: '30 日數據組合', price: '150.00', img: 'prod-category-phone', cat: 'phone' },
            { id: 'HK-P04', name: '3HK 儲值卡 HK$100', desc: '即時充值', price: '100.00', img: 'prod-category-phone', cat: 'phone' }
        ],
        redeem: [
            { id: 'HK-R01', name: 'HK$40 優惠兌換碼', desc: '充值卡通用，滿 HK$400 可用', price: '0.00', face: 'HK$40', grad: GRAD_GOLD, faceColor: '#0a0a0f', tag: '熱銷' },
            { id: 'HK-R02', name: 'HK$80 優惠兌換碼', desc: '遊戲充值專享，滿 HK$800 可用', price: '0.00', face: 'HK$80', grad: GRAD_RED, faceColor: '#fff', tag: '限時' },
            { id: 'HK-R03', name: 'HK$160 優惠兌換碼', desc: '禮品卡專享，滿 HK$1600 可用', price: '0.00', face: 'HK$160', grad: GRAD_PURPLE, faceColor: '#fff', tag: '超值' },
            { id: 'HK-R04', name: '85折優惠兌換碼', desc: '新用戶專享，首單立減', price: '0.00', face: '15%', grad: GRAD_GREEN, faceColor: '#fff', tag: '新用戶' }
        ],
        giftcard: [
            { id: 'HK-C01', name: 'Google Play 禮品卡 HK$200', desc: '送給遊戲愛好者的好禮', price: '200.00', img: 'prod-card-google', cat: 'other', tag: '禮品' },
            { id: 'HK-C02', name: 'Apple 禮品卡 HK$500', desc: 'App Store & iTunes 通用', price: '500.00', img: 'prod-card-itunes', cat: 'other' },
            { id: 'HK-C03', name: 'Steam 錢包 HK$200', desc: 'PC 遊戲玩家的完美禮物', price: '200.00', img: 'prod-card-steam', cat: 'other', tag: '熱門' },
            { id: 'HK-C04', name: 'PSN 禮品卡 HK$400', desc: 'PlayStation 玩家必備', price: '400.00', img: 'prod-card-psn', cat: 'other' }
        ]
    },

    // ==================== 中国内地 CNY（不发行境外礼品卡 → giftcard 板块为空）====================
    CN: {
        new: [
            { id: 'CN-N01', name: '王者荣耀 1380 点券', desc: 'QQ / 微信区通用', price: '138.00', img: 'prod-category-game', cat: 'game', tag: '新品' },
            { id: 'CN-N02', name: '和平精英 1980 UC', desc: 'UC 点券充值', price: '198.00', img: 'prod-game-pubg', cat: 'game' },
            { id: 'CN-N03', name: '原神 980 创世结晶', desc: '米哈游官方', price: '98.00', img: 'prod-game-genshin', cat: 'game', tag: 'Hot' },
            { id: 'CN-N04', name: '崩坏：星穹铁道 980 星琼', desc: '米哈游官方', price: '98.00', img: 'prod-game-honkai', cat: 'game' }
        ],
        game: [
            { id: 'CN-G01', name: '英雄联盟 1380 点券', desc: '腾讯官方直充', price: '138.00', img: 'prod-game-lol', cat: 'game' },
            { id: 'CN-G02', name: '王者荣耀 8088 点券', desc: '大额档位', price: '808.00', img: 'prod-category-game', cat: 'game' },
            { id: 'CN-G03', name: '和平精英 660 UC', desc: 'UC 点券充值', price: '66.00', img: 'prod-game-pubg', cat: 'game' },
            { id: 'CN-G04', name: '原神 3280 创世结晶', desc: '米哈游官方', price: '328.00', img: 'prod-game-genshin', cat: 'game' }
        ],
        hot: [
            { id: 'CN-H01', name: '腾讯视频 VIP 年卡', desc: '12 个月会员', price: '253.00', img: 'prod-category-video', cat: 'video', tag: '热卖' },
            { id: 'CN-H02', name: '爱奇艺黄金VIP 年卡', desc: '12 个月会员', price: '248.00', img: 'prod-category-video', cat: 'video' },
            { id: 'CN-H03', name: 'QQ音乐绿钻 年卡', desc: '豪华绿钻 12 个月', price: '168.00', img: 'prod-category-music', cat: 'music' },
            { id: 'CN-H04', name: '网易云音乐黑胶VIP 年卡', desc: '12 个月会员', price: '128.00', img: 'prod-category-music', cat: 'music' }
        ],
        phone: [
            { id: 'CN-P01', name: '中国移动 100元话费', desc: '实时到账', price: '100.00', img: 'prod-category-phone', cat: 'phone' },
            { id: 'CN-P02', name: '中国联通 50元话费', desc: '实时到账', price: '50.00', img: 'prod-category-phone', cat: 'phone' },
            { id: 'CN-P03', name: '中国电信 100元话费', desc: '实时到账', price: '100.00', img: 'prod-category-phone', cat: 'phone' },
            { id: 'CN-P04', name: '中国移动 30元流量包', desc: '10GB 全国流量', price: '30.00', img: 'prod-category-phone', cat: 'phone' }
        ],
        redeem: [
            { id: 'CN-R01', name: '¥10 优惠兑换码', desc: '话费充值专享，满 ¥100 可用', price: '0.00', face: '¥10', grad: GRAD_GOLD, faceColor: '#0a0a0f', tag: '热销' },
            { id: 'CN-R02', name: '¥30 优惠兑换码', desc: '游戏充值专享，满 ¥300 可用', price: '0.00', face: '¥30', grad: GRAD_RED, faceColor: '#fff', tag: '限时' },
            { id: 'CN-R03', name: '88折优惠兑换码', desc: '新用户专享，首单立减', price: '0.00', face: '12%', grad: GRAD_GREEN, faceColor: '#fff', tag: '新用户' }
        ],
        giftcard: []
    },

    // ==================== 台湾 TWD ====================
    TW: {
        new: [
            { id: 'TW-N01', name: '《傳說對決》1380 鑽', desc: 'Garena 官方儲值', price: '750.00', img: 'prod-category-game', cat: 'game', tag: '新品' },
            { id: 'TW-N02', name: '原神 980 創世結晶', desc: 'HoYoverse 官方', price: '590.00', img: 'prod-game-genshin', cat: 'game', tag: 'Hot' },
            { id: 'TW-N03', name: 'PUBG Mobile 660 UC', desc: 'UC 點數充值', price: '320.00', img: 'prod-game-pubg', cat: 'game' },
            { id: 'TW-N04', name: 'Free Fire 1080 鑽石', desc: '即時到賬', price: '490.00', img: 'prod-game-ff', cat: 'game' }
        ],
        game: [
            { id: 'TW-G01', name: '英雄聯盟 1380 RP', desc: 'Riot 官方點數', price: '640.00', img: 'prod-game-lol', cat: 'game' },
            { id: 'TW-G02', name: 'Valorant 1000 VP', desc: 'Riot 官方點數', price: '500.00', img: 'prod-game-valorant', cat: 'game' },
            { id: 'TW-G03', name: 'Roblox 800 Robux', desc: '官方直充', price: '490.00', img: 'prod-game-roblox', cat: 'game' },
            { id: 'TW-G04', name: '崩壞：星穹鐵道 1980 星瓊', desc: 'HoYoverse 官方', price: '1090.00', img: 'prod-game-honkai', cat: 'game' }
        ],
        hot: [
            { id: 'TW-H01', name: 'MLBB 2500 鑽石', desc: '大額優惠檔位', price: '1490.00', img: 'prod-game-mlbb', cat: 'game', tag: '熱賣' },
            { id: 'TW-H02', name: '原神 6480 創世結晶', desc: 'HoYoverse 官方', price: '3290.00', img: 'prod-game-genshin', cat: 'game' },
            { id: 'TW-H03', name: 'PUBG Mobile 1800 UC', desc: 'UC 點數充值', price: '890.00', img: 'prod-game-pubg', cat: 'game' },
            { id: 'TW-H04', name: 'Free Fire 2200 鑽石', desc: '即時到賬', price: '990.00', img: 'prod-game-ff', cat: 'game' }
        ],
        phone: [
            { id: 'TW-P01', name: '中華電信 儲值卡 NT$300', desc: '即時充值', price: '300.00', img: 'prod-category-phone', cat: 'phone' },
            { id: 'TW-P02', name: '台灣大哥大 儲值卡 NT$500', desc: '即時充值', price: '500.00', img: 'prod-category-phone', cat: 'phone' },
            { id: 'TW-P03', name: '遠傳電信 上網卡 NT$300', desc: '30 日上網方案', price: '300.00', img: 'prod-category-phone', cat: 'phone' },
            { id: 'TW-P04', name: '亞太電信 儲值卡 NT$200', desc: '即時充值', price: '200.00', img: 'prod-category-phone', cat: 'phone' }
        ],
        redeem: [
            { id: 'TW-R01', name: 'NT$100 優惠兌換碼', desc: '充值卡通用，滿 NT$1000 可用', price: '0.00', face: 'NT$100', grad: GRAD_GOLD, faceColor: '#0a0a0f', tag: '熱銷' },
            { id: 'TW-R02', name: 'NT$300 優惠兌換碼', desc: '遊戲充值專享，滿 NT$3000 可用', price: '0.00', face: 'NT$300', grad: GRAD_PURPLE, faceColor: '#fff', tag: '超值' },
            { id: 'TW-R03', name: '9折優惠兌換碼', desc: '新用戶專享，首單立減', price: '0.00', face: '10%', grad: GRAD_GREEN, faceColor: '#fff', tag: '新用戶' }
        ],
        giftcard: [
            { id: 'TW-C01', name: 'Google Play 禮品卡 NT$500', desc: '送給遊戲愛好者的好禮', price: '500.00', img: 'prod-card-google', cat: 'other', tag: '禮品' },
            { id: 'TW-C02', name: 'Apple 禮品卡 NT$1000', desc: 'App Store & iTunes 通用', price: '1000.00', img: 'prod-card-itunes', cat: 'other' },
            { id: 'TW-C03', name: 'Steam 錢包 NT$500', desc: 'PC 遊戲玩家的完美禮物', price: '500.00', img: 'prod-card-steam', cat: 'other', tag: '熱門' },
            { id: 'TW-C04', name: 'PSN 禮品卡 NT$1000', desc: 'PlayStation 玩家必備', price: '1000.00', img: 'prod-card-psn', cat: 'other' }
        ]
    },

    // ==================== 澳门 MOP ====================
    MO: {
        new: [
            { id: 'MO-N01', name: 'MLBB 鑽石 500', desc: 'Mobile Legends: Bang Bang', price: '80.00', img: 'prod-game-mlbb', cat: 'game', tag: 'Hot' },
            { id: 'MO-N02', name: '原神 1000 創世結晶', desc: 'HoYoverse 官方', price: '80.00', img: 'prod-game-genshin', cat: 'game', tag: 'New' },
            { id: 'MO-N03', name: 'PUBG Mobile 60 UC', desc: 'UC 點數充值', price: '64.00', img: 'prod-game-pubg', cat: 'game' },
            { id: 'MO-N04', name: 'Free Fire 鑽石 600', desc: '即時到賬', price: '102.00', img: 'prod-game-ff', cat: 'game' }
        ],
        game: [
            { id: 'MO-G01', name: 'Valorant 1000 VP', desc: 'Riot 官方點數', price: '90.00', img: 'prod-game-valorant', cat: 'game' },
            { id: 'MO-G02', name: '英雄聯盟 1380 RP', desc: 'League of Legends', price: '111.00', img: 'prod-game-lol', cat: 'game' },
            { id: 'MO-G03', name: 'Roblox 800 Robux', desc: '官方直充', price: '80.00', img: 'prod-game-roblox', cat: 'game' },
            { id: 'MO-G04', name: '崩壞：星穹鐵道 980 星瓊', desc: 'HoYoverse 官方', price: '80.00', img: 'prod-game-honkai', cat: 'game' }
        ],
        hot: [
            { id: 'MO-H01', name: 'MLBB 鑽石 2500', desc: '大額優惠檔位', price: '400.00', img: 'prod-game-mlbb', cat: 'game', tag: '熱賣' },
            { id: 'MO-H02', name: '原神 3280 創世結晶', desc: 'HoYoverse 官方', price: '400.00', img: 'prod-game-genshin', cat: 'game' },
            { id: 'MO-H03', name: 'PUBG Mobile 325 UC', desc: 'UC 點數充值', price: '307.00', img: 'prod-game-pubg', cat: 'game' }
        ],
        phone: [
            { id: 'MO-P01', name: 'CTM 儲值卡 MOP$100', desc: '即時充值', price: '100.00', img: 'prod-category-phone', cat: 'phone' },
            { id: 'MO-P02', name: 'SmarTone 澳門 儲值卡 MOP$50', desc: '本地通話 / 數據', price: '50.00', img: 'prod-category-phone', cat: 'phone' },
            { id: 'MO-P03', name: '中國電信（澳門） 數據卡 MOP$150', desc: '30 日數據組合', price: '150.00', img: 'prod-category-phone', cat: 'phone' }
        ],
        redeem: [
            { id: 'MO-R01', name: 'MOP$40 優惠兌換碼', desc: '充值卡通用，滿 MOP$400 可用', price: '0.00', face: '40', grad: GRAD_GOLD, faceColor: '#0a0a0f', tag: '熱銷' },
            { id: 'MO-R02', name: 'MOP$80 優惠兌換碼', desc: '遊戲充值專享，滿 MOP$800 可用', price: '0.00', face: '80', grad: GRAD_RED, faceColor: '#fff', tag: '限時' }
        ],
        giftcard: [
            { id: 'MO-C01', name: 'Google Play 禮品卡 MOP$200', desc: '送給遊戲愛好者的好禮', price: '200.00', img: 'prod-card-google', cat: 'other', tag: '禮品' },
            { id: 'MO-C02', name: 'Apple 禮品卡 MOP$500', desc: 'App Store & iTunes 通用', price: '500.00', img: 'prod-card-itunes', cat: 'other' },
            { id: 'MO-C03', name: 'Steam 錢包 MOP$200', desc: 'PC 遊戲玩家的完美禮物', price: '200.00', img: 'prod-card-steam', cat: 'other', tag: '熱門' }
        ]
    },

    // ==================== 日本 JPY ====================
    JP: {
        new: [
            { id: 'JP-N01', name: 'モンスターストライク 5000オーブ', desc: 'XFLAG 公式チャージ', price: '6100', img: 'prod-category-game', cat: 'game', tag: '新着' },
            { id: 'JP-N02', name: '原神 980 創世結晶', desc: 'HoYoverse 公式', price: '1600', img: 'prod-game-genshin', cat: 'game', tag: 'Hot' },
            { id: 'JP-N03', name: 'パズル&ドラゴンズ 85 魔法石', desc: 'ガンホー公式', price: '5000', img: 'prod-category-game', cat: 'game' },
            { id: 'JP-N04', name: '崩壊：スターレイル 1980 星玉', desc: 'HoYoverse 公式', price: '3200', img: 'prod-game-honkai', cat: 'game' }
        ],
        game: [
            { id: 'JP-G01', name: '荒野行動 5000ダイヤ', desc: 'NetEase 公式', price: '5000', img: 'prod-category-game', cat: 'game' },
            { id: 'JP-G02', name: 'Apex Legends 2150 コイン', desc: 'EA 公式', price: '2000', img: 'prod-game-valorant', cat: 'game' },
            { id: 'JP-G03', name: 'Roblox 800 Robux', desc: '公式チャージ', price: '1200', img: 'prod-game-roblox', cat: 'game' },
            { id: 'JP-G04', name: 'PUBG MOBILE 660 UC', desc: 'UC チャージ', price: '1220', img: 'prod-game-pubg', cat: 'game' }
        ],
        hot: [
            { id: 'JP-H01', name: 'モンスト 10000オーブ', desc: '大口パック', price: '12000', img: 'prod-category-game', cat: 'game', tag: '人気' },
            { id: 'JP-H02', name: '原神 3280 創世結晶', desc: 'HoYoverse 公式', price: '4900', img: 'prod-game-genshin', cat: 'game' },
            { id: 'JP-H03', name: 'PUBG MOBILE 1800 UC', desc: 'UC チャージ', price: '3060', img: 'prod-game-pubg', cat: 'game' },
            { id: 'JP-H04', name: 'ウマ娘 9800 ジュエル', desc: 'Cygames 公式', price: '10000', img: 'prod-category-game', cat: 'game' }
        ],
        phone: [
            { id: 'JP-P01', name: 'NTTドコモ プリペイドカード ¥3,000', desc: '即時チャージ', price: '3000', img: 'prod-category-phone', cat: 'phone' },
            { id: 'JP-P02', name: 'au プリペイドカード ¥3,000', desc: '即時チャージ', price: '3000', img: 'prod-category-phone', cat: 'phone' },
            { id: 'JP-P03', name: 'SoftBank データカード ¥5,000', desc: '30日データプラン', price: '5000', img: 'prod-category-phone', cat: 'phone' }
        ],
        redeem: [
            { id: 'JP-R01', name: '¥500 クーポン', desc: 'チャージカード全般、¥5,000以上で利用可', price: '0', face: '¥500', grad: GRAD_GOLD, faceColor: '#0a0a0f', tag: '人気' },
            { id: 'JP-R02', name: '¥1,000 クーポン', desc: 'ゲームチャージ限定、¥10,000以上で利用可', price: '0', face: '¥1000', grad: GRAD_RED, faceColor: '#fff', tag: '期間限定' },
            { id: 'JP-R03', name: '10%OFF クーポン', desc: '新規ユーザー限定、初回注文で割引', price: '0', face: '10%', grad: GRAD_GREEN, faceColor: '#fff', tag: '新規' }
        ],
        giftcard: [
            { id: 'JP-C01', name: 'PSN カード ¥3,000', desc: 'PlayStation Network', price: '3000', img: 'prod-card-psn', cat: 'other', tag: 'ギフト' },
            { id: 'JP-C02', name: 'iTunes カード ¥3,000', desc: 'App Store & iTunes', price: '3000', img: 'prod-card-itunes', cat: 'other' },
            { id: 'JP-C03', name: 'Google Play カード ¥3,000', desc: 'ゲーム好きへのギフト', price: '3000', img: 'prod-card-google', cat: 'other', tag: '人気' },
            { id: 'JP-C04', name: 'Steam ウォレット ¥3,000', desc: 'PC ゲーマー向け', price: '3000', img: 'prod-card-steam', cat: 'other' }
        ]
    },

    // ==================== 韩国 KRW ====================
    KR: {
        new: [
            { id: 'KR-N01', name: '배틀그라운드 모바일 660 UC', desc: 'UC 충전', price: '12000', img: 'prod-game-pubg', cat: 'game', tag: '신상' },
            { id: 'KR-N02', name: '원신 980 창세결정', desc: 'HoYoverse 공식', price: '22000', img: 'prod-game-genshin', cat: 'game', tag: 'Hot' },
            { id: 'KR-N03', name: '메이플스토리 10000 캐시', desc: '넥슨 공식', price: '10000', img: 'prod-category-game', cat: 'game' },
            { id: 'KR-N04', name: '붕괴: 스타레일 1980 성옥', desc: 'HoYoverse 공식', price: '44000', img: 'prod-game-honkai', cat: 'game' }
        ],
        game: [
            { id: 'KR-G01', name: '리그 오브 레전드 1380 RP', desc: 'Riot 공식', price: '14000', img: 'prod-game-lol', cat: 'game' },
            { id: 'KR-G02', name: '발로란트 1000 VP', desc: 'Riot 공식', price: '11000', img: 'prod-game-valorant', cat: 'game' },
            { id: 'KR-G03', name: '로블록스 800 로벅스', desc: '공식 충전', price: '12000', img: 'prod-game-roblox', cat: 'game' },
            { id: 'KR-G04', name: '프리파이어 720 다이아', desc: '즉시 충전', price: '13000', img: 'prod-game-ff', cat: 'game' }
        ],
        hot: [
            { id: 'KR-H01', name: '배그 모바일 1800 UC', desc: '대용량 패키지', price: '32000', img: 'prod-game-pubg', cat: 'game', tag: '인기' },
            { id: 'KR-H02', name: '원신 3280 창세결정', desc: 'HoYoverse 공식', price: '65000', img: 'prod-game-genshin', cat: 'game' },
            { id: 'KR-H03', name: '프리파이어 2180 다이아', desc: '즉시 충전', price: '38000', img: 'prod-game-ff', cat: 'game' },
            { id: 'KR-H04', name: 'MLBB 2500 다이아', desc: '대용량 패키지', price: '52000', img: 'prod-game-mlbb', cat: 'game' }
        ],
        phone: [
            { id: 'KR-P01', name: 'SKT 선불 충전 ₩30,000', desc: '즉시 충전', price: '30000', img: 'prod-category-phone', cat: 'phone' },
            { id: 'KR-P02', name: 'KT 선불 충전 ₩20,000', desc: '즉시 충전', price: '20000', img: 'prod-category-phone', cat: 'phone' },
            { id: 'KR-P03', name: 'LG U+ 데이터 충전 ₩30,000', desc: '30일 데이터', price: '30000', img: 'prod-category-phone', cat: 'phone' }
        ],
        redeem: [
            { id: 'KR-R01', name: '₩5,000 쿠폰', desc: '충전카드 공용, ₩50,000 이상 사용 가능', price: '0', face: '₩5000', grad: GRAD_GOLD, faceColor: '#0a0a0f', tag: '인기' },
            { id: 'KR-R02', name: '₩10,000 쿠폰', desc: '게임 충전 전용, ₩100,000 이상 사용 가능', price: '0', face: '₩10000', grad: GRAD_PURPLE, faceColor: '#fff', tag: '알뜰' }
        ],
        giftcard: [
            { id: 'KR-C01', name: 'Google Play 기프트카드 ₩30,000', desc: '게이머를 위한 선물', price: '30000', img: 'prod-card-google', cat: 'other', tag: '선물' },
            { id: 'KR-C02', name: 'Apple 기프트카드 ₩50,000', desc: 'App Store & iTunes', price: '50000', img: 'prod-card-itunes', cat: 'other' },
            { id: 'KR-C03', name: 'Steam 지갑 ₩30,000', desc: 'PC 게이머용', price: '30000', img: 'prod-card-steam', cat: 'other', tag: '인기' },
            { id: 'KR-C04', name: 'PSN 기프트카드 ₩50,000', desc: 'PlayStation Network', price: '50000', img: 'prod-card-psn', cat: 'other' }
        ]
    },

    // ==================== 印尼 IDR ====================
    ID: {
        new: [
            { id: 'ID-N01', name: 'MLBB 500 Diamond', desc: 'Mobile Legends: Bang Bang', price: '130000', img: 'prod-game-mlbb', cat: 'game', tag: 'Baru' },
            { id: 'ID-N02', name: 'Free Fire 720 Diamond', desc: 'Pengiriman instan', price: '100000', img: 'prod-game-ff', cat: 'game', tag: 'Hot' },
            { id: 'ID-N03', name: 'PUBG Mobile 660 UC', desc: 'Top-up UC', price: '130000', img: 'prod-game-pubg', cat: 'game' },
            { id: 'ID-N04', name: 'Genshin 980 Genesis Crystal', desc: 'HoYoverse resmi', price: '250000', img: 'prod-game-genshin', cat: 'game' }
        ],
        game: [
            { id: 'ID-G01', name: 'Valorant 1000 VP', desc: 'Riot resmi', price: '135000', img: 'prod-game-valorant', cat: 'game' },
            { id: 'ID-G02', name: 'Roblox 800 Robux', desc: 'Top-up resmi', price: '130000', img: 'prod-game-roblox', cat: 'game' },
            { id: 'ID-G03', name: 'LOL Wild Rift 1380 Wild Core', desc: 'Riot resmi', price: '150000', img: 'prod-game-lol', cat: 'game' },
            { id: 'ID-G04', name: 'Honkai: Star Rail 1980 Oneiric', desc: 'HoYoverse resmi', price: '450000', img: 'prod-game-honkai', cat: 'game' }
        ],
        hot: [
            { id: 'ID-H01', name: 'MLBB 2500 Diamond', desc: 'Paket besar', price: '630000', img: 'prod-game-mlbb', cat: 'game', tag: 'Terlaris' },
            { id: 'ID-H02', name: 'Free Fire 2180 Diamond', desc: 'Pengiriman instan', price: '300000', img: 'prod-game-ff', cat: 'game' },
            { id: 'ID-H03', name: 'PUBG Mobile 1800 UC', desc: 'Top-up UC', price: '350000', img: 'prod-game-pubg', cat: 'game' },
            { id: 'ID-H04', name: 'Genshin 3280 Genesis Crystal', desc: 'HoYoverse resmi', price: '800000', img: 'prod-game-genshin', cat: 'game' }
        ],
        phone: [
            { id: 'ID-P01', name: 'Telkomsel Pulsa Rp100.000', desc: 'Isi ulang instan', price: '100000', img: 'prod-category-phone', cat: 'phone' },
            { id: 'ID-P02', name: 'Indosat Pulsa Rp50.000', desc: 'Isi ulang instan', price: '50000', img: 'prod-category-phone', cat: 'phone' },
            { id: 'ID-P03', name: 'XL Axiata Paket Data 25GB', desc: 'Masa aktif 30 hari', price: '90000', img: 'prod-category-phone', cat: 'phone' },
            { id: 'ID-P04', name: 'Tri Pulsa Rp50.000', desc: 'Isi ulang instan', price: '50000', img: 'prod-category-phone', cat: 'phone' }
        ],
        redeem: [
            { id: 'ID-R01', name: 'Voucher Rp20.000', desc: 'Semua kartu isi ulang, min. Rp200.000', price: '0', face: '20K', grad: GRAD_GOLD, faceColor: '#0a0a0f', tag: 'Terlaris' },
            { id: 'ID-R02', name: 'Voucher Rp50.000', desc: 'Khusus top-up game, min. Rp500.000', price: '0', face: '50K', grad: GRAD_RED, faceColor: '#fff', tag: 'Terbatas' },
            { id: 'ID-R03', name: 'Diskon 10%', desc: 'Khusus pengguna baru, potongan order pertama', price: '0', face: '10%', grad: GRAD_GREEN, faceColor: '#fff', tag: 'Baru' }
        ],
        giftcard: [
            { id: 'ID-C01', name: 'Google Play Gift Card Rp150.000', desc: 'Hadiah untuk gamer', price: '150000', img: 'prod-card-google', cat: 'other', tag: 'Hadiah' },
            { id: 'ID-C02', name: 'Steam Wallet Rp120.000', desc: 'Untuk gamer PC', price: '120000', img: 'prod-card-steam', cat: 'other', tag: 'Populer' },
            { id: 'ID-C03', name: 'PSN Gift Card Rp250.000', desc: 'PlayStation Network', price: '250000', img: 'prod-card-psn', cat: 'other' },
            { id: 'ID-C04', name: 'Apple Gift Card Rp150.000', desc: 'App Store & iTunes', price: '150000', img: 'prod-card-itunes', cat: 'other' }
        ]
    },

    // ==================== 马来西亚 MYR ====================
    MY: {
        new: [
            { id: 'MY-N01', name: 'MLBB 500 Diamond', desc: 'Mobile Legends: Bang Bang', price: '39.00', img: 'prod-game-mlbb', cat: 'game', tag: 'Baru' },
            { id: 'MY-N02', name: 'Free Fire 720 Diamond', desc: 'Penghantaran segera', price: '32.00', img: 'prod-game-ff', cat: 'game' },
            { id: 'MY-N03', name: 'PUBG Mobile 660 UC', desc: 'Tambah nilai UC', price: '42.00', img: 'prod-game-pubg', cat: 'game' },
            { id: 'MY-N04', name: 'Genshin 980 Genesis Crystal', desc: 'HoYoverse rasmi', price: '79.00', img: 'prod-game-genshin', cat: 'game', tag: 'Hot' }
        ],
        game: [
            { id: 'MY-G01', name: 'Valorant 1000 VP', desc: 'Riot rasmi', price: '43.00', img: 'prod-game-valorant', cat: 'game' },
            { id: 'MY-G02', name: 'Roblox 800 Robux', desc: 'Tambah nilai rasmi', price: '39.00', img: 'prod-game-roblox', cat: 'game' },
            { id: 'MY-G03', name: 'LOL Wild Rift 1380 Wild Core', desc: 'Riot rasmi', price: '45.00', img: 'prod-game-lol', cat: 'game' },
            { id: 'MY-G04', name: 'Honkai: Star Rail 1980 Oneiric', desc: 'HoYoverse rasmi', price: '145.00', img: 'prod-game-honkai', cat: 'game' }
        ],
        hot: [
            { id: 'MY-H01', name: 'MLBB 2500 Diamond', desc: 'Pakej besar', price: '189.00', img: 'prod-game-mlbb', cat: 'game', tag: 'Terlaris' },
            { id: 'MY-H02', name: 'Free Fire 2180 Diamond', desc: 'Penghantaran segera', price: '95.00', img: 'prod-game-ff', cat: 'game' },
            { id: 'MY-H03', name: 'PUBG Mobile 1800 UC', desc: 'Tambah nilai UC', price: '112.00', img: 'prod-game-pubg', cat: 'game' },
            { id: 'MY-H04', name: 'Genshin 3280 Genesis Crystal', desc: 'HoYoverse rasmi', price: '259.00', img: 'prod-game-genshin', cat: 'game' }
        ],
        phone: [
            { id: 'MY-P01', name: 'Maxis Hotlink RM50', desc: 'Tambah nilai segera', price: '50.00', img: 'prod-category-phone', cat: 'phone' },
            { id: 'MY-P02', name: 'Celcom Xpax RM30', desc: 'Tambah nilai segera', price: '30.00', img: 'prod-category-phone', cat: 'phone' },
            { id: 'MY-P03', name: 'Digi Prepaid RM50', desc: 'Tambah nilai segera', price: '50.00', img: 'prod-category-phone', cat: 'phone' },
            { id: 'MY-P04', name: 'U Mobile Data RM35', desc: 'Pelan data 30 hari', price: '35.00', img: 'prod-category-phone', cat: 'phone' }
        ],
        redeem: [
            { id: 'MY-R01', name: 'Baucar RM10', desc: 'Semua kad tambah nilai, min. RM100', price: '0.00', face: 'RM10', grad: GRAD_GOLD, faceColor: '#0a0a0f', tag: 'Terlaris' },
            { id: 'MY-R02', name: 'Baucar RM25', desc: 'Khusus tambah nilai game, min. RM250', price: '0.00', face: 'RM25', grad: GRAD_PURPLE, faceColor: '#fff', tag: 'Berbaloi' }
        ],
        giftcard: [
            { id: 'MY-C01', name: 'Google Play Gift Card RM50', desc: 'Hadiah untuk gamer', price: '50.00', img: 'prod-card-google', cat: 'other', tag: 'Hadiah' },
            { id: 'MY-C02', name: 'Steam Wallet RM50', desc: 'Untuk gamer PC', price: '50.00', img: 'prod-card-steam', cat: 'other', tag: 'Popular' },
            { id: 'MY-C03', name: 'PSN Gift Card RM100', desc: 'PlayStation Network', price: '100.00', img: 'prod-card-psn', cat: 'other' },
            { id: 'MY-C04', name: 'Apple Gift Card RM50', desc: 'App Store & iTunes', price: '50.00', img: 'prod-card-itunes', cat: 'other' }
        ]
    },

    // ==================== 菲律宾 PHP ====================
    PH: {
        new: [
            { id: 'PH-N01', name: 'MLBB 500 Diamonds', desc: 'Mobile Legends: Bang Bang', price: '500.00', img: 'prod-game-mlbb', cat: 'game', tag: 'Bago' },
            { id: 'PH-N02', name: 'Free Fire 720 Diamonds', desc: 'Instant delivery', price: '420.00', img: 'prod-game-ff', cat: 'game' },
            { id: 'PH-N03', name: 'PUBG Mobile 660 UC', desc: 'UC top-up', price: '550.00', img: 'prod-game-pubg', cat: 'game' },
            { id: 'PH-N04', name: 'Genshin 980 Genesis Crystals', desc: 'HoYoverse official', price: '990.00', img: 'prod-game-genshin', cat: 'game', tag: 'Hot' }
        ],
        game: [
            { id: 'PH-G01', name: 'Valorant 1000 VP', desc: 'Riot official', price: '550.00', img: 'prod-game-valorant', cat: 'game' },
            { id: 'PH-G02', name: 'Roblox 800 Robux', desc: 'Official top-up', price: '500.00', img: 'prod-game-roblox', cat: 'game' },
            { id: 'PH-G03', name: 'LOL Wild Rift 1380 Wild Core', desc: 'Riot official', price: '580.00', img: 'prod-game-lol', cat: 'game' },
            { id: 'PH-G04', name: 'Honkai: Star Rail 1980 Oneiric', desc: 'HoYoverse official', price: '1900.00', img: 'prod-game-honkai', cat: 'game' }
        ],
        hot: [
            { id: 'PH-H01', name: 'MLBB 2500 Diamonds', desc: 'Large package', price: '2450.00', img: 'prod-game-mlbb', cat: 'game', tag: 'Sikat' },
            { id: 'PH-H02', name: 'Free Fire 2180 Diamonds', desc: 'Instant delivery', price: '1250.00', img: 'prod-game-ff', cat: 'game' },
            { id: 'PH-H03', name: 'PUBG Mobile 1800 UC', desc: 'UC top-up', price: '1450.00', img: 'prod-game-pubg', cat: 'game' },
            { id: 'PH-H04', name: 'Genshin 3280 Genesis Crystals', desc: 'HoYoverse official', price: '3290.00', img: 'prod-game-genshin', cat: 'game' }
        ],
        phone: [
            { id: 'PH-P01', name: 'Globe Load ₱300', desc: 'Instant load', price: '300.00', img: 'prod-category-phone', cat: 'phone' },
            { id: 'PH-P02', name: 'Smart Load ₱300', desc: 'Instant load', price: '300.00', img: 'prod-category-phone', cat: 'phone' },
            { id: 'PH-P03', name: 'DITO Data 25GB', desc: '30-day data plan', price: '199.00', img: 'prod-category-phone', cat: 'phone' },
            { id: 'PH-P04', name: 'TNT Load ₱100', desc: 'Instant load', price: '100.00', img: 'prod-category-phone', cat: 'phone' }
        ],
        redeem: [
            { id: 'PH-R01', name: '₱100 Voucher', desc: 'All load cards, min. spend ₱1,000', price: '0.00', face: '₱100', grad: GRAD_GOLD, faceColor: '#0a0a0f', tag: 'Sikat' },
            { id: 'PH-R02', name: '₱250 Voucher', desc: 'Game top-up only, min. spend ₱2,500', price: '0.00', face: '₱250', grad: GRAD_RED, faceColor: '#fff', tag: 'Limited' }
        ],
        giftcard: [
            { id: 'PH-C01', name: 'Google Play Gift Card ₱500', desc: 'A gift for gamers', price: '500.00', img: 'prod-card-google', cat: 'other', tag: 'Gift' },
            { id: 'PH-C02', name: 'Steam Wallet ₱500', desc: 'For PC gamers', price: '500.00', img: 'prod-card-steam', cat: 'other', tag: 'Popular' },
            { id: 'PH-C03', name: 'PSN Gift Card ₱1,000', desc: 'PlayStation Network', price: '1000.00', img: 'prod-card-psn', cat: 'other' },
            { id: 'PH-C04', name: 'Apple Gift Card ₱500', desc: 'App Store & iTunes', price: '500.00', img: 'prod-card-itunes', cat: 'other' }
        ]
    },

    // ==================== 泰国 THB ====================
    TH: {
        new: [
            { id: 'TH-N01', name: 'RoV 1380 คูปอง', desc: 'Garena Thailand', price: '500.00', img: 'prod-category-game', cat: 'game', tag: 'ใหม่' },
            { id: 'TH-N02', name: 'Free Fire 720 เพชร', desc: 'เติมทันที', price: '250.00', img: 'prod-game-ff', cat: 'game', tag: 'Hot' },
            { id: 'TH-N03', name: 'PUBG Mobile 660 UC', desc: 'เติม UC', price: '330.00', img: 'prod-game-pubg', cat: 'game' },
            { id: 'TH-N04', name: 'Genshin 980 ปฐมมณี', desc: 'HoYoverse ทางการ', price: '590.00', img: 'prod-game-genshin', cat: 'game' }
        ],
        game: [
            { id: 'TH-G01', name: 'Valorant 1000 VP', desc: 'Riot ทางการ', price: '340.00', img: 'prod-game-valorant', cat: 'game' },
            { id: 'TH-G02', name: 'Roblox 800 Robux', desc: 'เติมทางการ', price: '300.00', img: 'prod-game-roblox', cat: 'game' },
            { id: 'TH-G03', name: 'LOL Wild Rift 1380 Wild Core', desc: 'Riot ทางการ', price: '350.00', img: 'prod-game-lol', cat: 'game' },
            { id: 'TH-G04', name: 'Honkai: Star Rail 1980 Oneiric', desc: 'HoYoverse ทางการ', price: '1150.00', img: 'prod-game-honkai', cat: 'game' }
        ],
        hot: [
            { id: 'TH-H01', name: 'RoV 5000 คูปอง', desc: 'แพ็กใหญ่', price: '1800.00', img: 'prod-category-game', cat: 'game', tag: 'ขายดี' },
            { id: 'TH-H02', name: 'Free Fire 2180 เพชร', desc: 'เติมทันที', price: '750.00', img: 'prod-game-ff', cat: 'game' },
            { id: 'TH-H03', name: 'PUBG Mobile 1800 UC', desc: 'เติม UC', price: '890.00', img: 'prod-game-pubg', cat: 'game' },
            { id: 'TH-H04', name: 'Genshin 3280 ปฐมมณี', desc: 'HoYoverse ทางการ', price: '1990.00', img: 'prod-game-genshin', cat: 'game' }
        ],
        phone: [
            { id: 'TH-P01', name: 'AIS เติมเงิน ฿300', desc: 'เติมทันที', price: '300.00', img: 'prod-category-phone', cat: 'phone' },
            { id: 'TH-P02', name: 'TrueMove H เติมเงิน ฿300', desc: 'เติมทันที', price: '300.00', img: 'prod-category-phone', cat: 'phone' },
            { id: 'TH-P03', name: 'dtac เน็ต 20GB', desc: 'แพ็กเกจ 30 วัน', price: '250.00', img: 'prod-category-phone', cat: 'phone' }
        ],
        redeem: [
            { id: 'TH-R01', name: 'คูปอง ฿50', desc: 'บัตรเติมเงินทั่วไป ขั้นต่ำ ฿500', price: '0.00', face: '฿50', grad: GRAD_GOLD, faceColor: '#0a0a0f', tag: 'ขายดี' },
            { id: 'TH-R02', name: 'คูปอง ฿100', desc: 'เฉพาะเติมเกม ขั้นต่ำ ฿1,000', price: '0.00', face: '฿100', grad: GRAD_PURPLE, faceColor: '#fff', tag: 'คุ้ม' }
        ],
        giftcard: [
            { id: 'TH-C01', name: 'Google Play Gift Card ฿500', desc: 'ของขวัญสำหรับเกมเมอร์', price: '500.00', img: 'prod-card-google', cat: 'other', tag: 'ของขวัญ' },
            { id: 'TH-C02', name: 'Steam Wallet ฿500', desc: 'สำหรับเกมเมอร์ PC', price: '500.00', img: 'prod-card-steam', cat: 'other', tag: 'ยอดนิยม' },
            { id: 'TH-C03', name: 'PSN Gift Card ฿1,000', desc: 'PlayStation Network', price: '1000.00', img: 'prod-card-psn', cat: 'other' },
            { id: 'TH-C04', name: 'Apple Gift Card ฿500', desc: 'App Store & iTunes', price: '500.00', img: 'prod-card-itunes', cat: 'other' }
        ]
    },

    // ==================== 越南 VND ====================
    VN: {
        new: [
            { id: 'VN-N01', name: 'Liên Quân Mobile 1380 Quân Huy', desc: 'Garena chính thức', price: '250000', img: 'prod-category-game', cat: 'game', tag: 'Mới' },
            { id: 'VN-N02', name: 'Free Fire 720 Kim Cương', desc: 'Nạp tức thì', price: '200000', img: 'prod-game-ff', cat: 'game', tag: 'Hot' },
            { id: 'VN-N03', name: 'PUBG Mobile 660 UC', desc: 'Nạp UC', price: '260000', img: 'prod-game-pubg', cat: 'game' },
            { id: 'VN-N04', name: 'Genshin 980 Nguyên Thạch', desc: 'HoYoverse chính thức', price: '470000', img: 'prod-game-genshin', cat: 'game' }
        ],
        game: [
            { id: 'VN-G01', name: 'Valorant 1000 VP', desc: 'Riot chính thức', price: '265000', img: 'prod-game-valorant', cat: 'game' },
            { id: 'VN-G02', name: 'Roblox 800 Robux', desc: 'Nạp chính thức', price: '250000', img: 'prod-game-roblox', cat: 'game' },
            { id: 'VN-G03', name: 'LOL Tốc Chiến 1380 Wild Core', desc: 'Riot chính thức', price: '275000', img: 'prod-game-lol', cat: 'game' },
            { id: 'VN-G04', name: 'Honkai: Star Rail 1980 Oneiric', desc: 'HoYoverse chính thức', price: '900000', img: 'prod-game-honkai', cat: 'game' }
        ],
        hot: [
            { id: 'VN-H01', name: 'Liên Quân 5000 Quân Huy', desc: 'Gói lớn', price: '900000', img: 'prod-category-game', cat: 'game', tag: 'Bán chạy' },
            { id: 'VN-H02', name: 'Free Fire 2180 Kim Cương', desc: 'Nạp tức thì', price: '590000', img: 'prod-game-ff', cat: 'game' },
            { id: 'VN-H03', name: 'PUBG Mobile 1800 UC', desc: 'Nạp UC', price: '700000', img: 'prod-game-pubg', cat: 'game' },
            { id: 'VN-H04', name: 'Genshin 3280 Nguyên Thạch', desc: 'HoYoverse chính thức', price: '1560000', img: 'prod-game-genshin', cat: 'game' }
        ],
        phone: [
            { id: 'VN-P01', name: 'Viettel Thẻ nạp 200.000₫', desc: 'Nạp tức thì', price: '200000', img: 'prod-category-phone', cat: 'phone' },
            { id: 'VN-P02', name: 'Vinaphone Thẻ nạp 100.000₫', desc: 'Nạp tức thì', price: '100000', img: 'prod-category-phone', cat: 'phone' },
            { id: 'VN-P03', name: 'Mobifone Data 30GB', desc: 'Gói 30 ngày', price: '150000', img: 'prod-category-phone', cat: 'phone' }
        ],
        redeem: [
            { id: 'VN-R01', name: 'Voucher 50.000₫', desc: 'Mọi thẻ nạp, đơn từ 500.000₫', price: '0', face: '50K', grad: GRAD_GOLD, faceColor: '#0a0a0f', tag: 'Bán chạy' },
            { id: 'VN-R02', name: 'Voucher 100.000₫', desc: 'Chỉ nạp game, đơn từ 1.000.000₫', price: '0', face: '100K', grad: GRAD_RED, faceColor: '#fff', tag: 'Có hạn' }
        ],
        giftcard: [
            { id: 'VN-C01', name: 'Google Play Gift Card 200.000₫', desc: 'Quà cho game thủ', price: '200000', img: 'prod-card-google', cat: 'other', tag: 'Quà tặng' },
            { id: 'VN-C02', name: 'Steam Wallet 250.000₫', desc: 'Dành cho game thủ PC', price: '250000', img: 'prod-card-steam', cat: 'other', tag: 'Phổ biến' },
            { id: 'VN-C03', name: 'Apple Gift Card 200.000₫', desc: 'App Store & iTunes', price: '200000', img: 'prod-card-itunes', cat: 'other' }
        ]
    },

    // ==================== 新加坡 SGD ====================
    SG: {
        new: [
            { id: 'SG-N01', name: 'MLBB 500 Diamonds', desc: 'Mobile Legends: Bang Bang', price: '13.90', img: 'prod-game-mlbb', cat: 'game', tag: 'New' },
            { id: 'SG-N02', name: 'Free Fire 720 Diamonds', desc: 'Instant delivery', price: '11.90', img: 'prod-game-ff', cat: 'game' },
            { id: 'SG-N03', name: 'PUBG Mobile 660 UC', desc: 'UC top-up', price: '14.90', img: 'prod-game-pubg', cat: 'game' },
            { id: 'SG-N04', name: 'Genshin 980 Genesis Crystals', desc: 'HoYoverse official', price: '26.90', img: 'prod-game-genshin', cat: 'game', tag: 'Hot' }
        ],
        game: [
            { id: 'SG-G01', name: 'Valorant 1000 VP', desc: 'Riot official', price: '14.90', img: 'prod-game-valorant', cat: 'game' },
            { id: 'SG-G02', name: 'Roblox 800 Robux', desc: 'Official top-up', price: '13.90', img: 'prod-game-roblox', cat: 'game' },
            { id: 'SG-G03', name: 'League of Legends 1380 RP', desc: 'Riot official', price: '15.90', img: 'prod-game-lol', cat: 'game' },
            { id: 'SG-G04', name: 'Honkai: Star Rail 1980 Oneiric', desc: 'HoYoverse official', price: '49.90', img: 'prod-game-honkai', cat: 'game' }
        ],
        hot: [
            { id: 'SG-H01', name: 'MLBB 2500 Diamonds', desc: 'Large package', price: '65.90', img: 'prod-game-mlbb', cat: 'game', tag: 'Top' },
            { id: 'SG-H02', name: 'Free Fire 2180 Diamonds', desc: 'Instant delivery', price: '33.90', img: 'prod-game-ff', cat: 'game' },
            { id: 'SG-H03', name: 'PUBG Mobile 1800 UC', desc: 'UC top-up', price: '39.90', img: 'prod-game-pubg', cat: 'game' },
            { id: 'SG-H04', name: 'Genshin 3280 Genesis Crystals', desc: 'HoYoverse official', price: '88.90', img: 'prod-game-genshin', cat: 'game' }
        ],
        phone: [
            { id: 'SG-P01', name: 'Singtel hi!Card S$18', desc: 'Instant top-up', price: '18.00', img: 'prod-category-phone', cat: 'phone' },
            { id: 'SG-P02', name: 'StarHub Prepaid S$20', desc: 'Instant top-up', price: '20.00', img: 'prod-category-phone', cat: 'phone' },
            { id: 'SG-P03', name: 'M1 Prepaid Data S$15', desc: '30-day data plan', price: '15.00', img: 'prod-category-phone', cat: 'phone' }
        ],
        redeem: [
            { id: 'SG-R01', name: 'S$5 Voucher', desc: 'All top-up cards, min. spend S$50', price: '0.00', face: 'S$5', grad: GRAD_GOLD, faceColor: '#0a0a0f', tag: 'Popular' },
            { id: 'SG-R02', name: 'S$10 Voucher', desc: 'Game top-up only, min. spend S$100', price: '0.00', face: 'S$10', grad: GRAD_PURPLE, faceColor: '#fff', tag: 'Value' }
        ],
        giftcard: [
            { id: 'SG-C01', name: 'Google Play Gift Card S$20', desc: 'A gift for gamers', price: '20.00', img: 'prod-card-google', cat: 'other', tag: 'Gift' },
            { id: 'SG-C02', name: 'Steam Wallet S$20', desc: 'For PC gamers', price: '20.00', img: 'prod-card-steam', cat: 'other', tag: 'Popular' },
            { id: 'SG-C03', name: 'PSN Gift Card S$50', desc: 'PlayStation Network', price: '50.00', img: 'prod-card-psn', cat: 'other' },
            { id: 'SG-C04', name: 'Apple Gift Card S$20', desc: 'App Store & iTunes', price: '20.00', img: 'prod-card-itunes', cat: 'other' }
        ]
    }
};

var REGION_SECTION_KEYS = ['new', 'game', 'hot', 'phone', 'redeem', 'giftcard'];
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
