/* ============================================================
 * FuloMax 消费端公共层 v2.0（FuloMa 风格重构）
 * 职责：顶栏/底栏注入、登录态、三语 i18n、地区切换、
 *       钱包、订单共享数据层（8 态）、toast/confirm/modal、工具函数
 * 规范依据：DESIGN-SYSTEM.md v2.0 / REDESIGN-PLAN.md v2.0
 * ============================================================ */

/* ---------- 1. 基础工具 ---------- */
var FY = {};

/* 平台级基础配置只读引用（唯一权威源 data/platform-info.js；未引入脚本时回退原型内置值） */
FY.pf = function (key, fallback) {
    var src = window.FuloMaPlatformInfo || {};
    return src[key] || fallback;
};

FY.store = {
    get: function (key, fallback) {
        try {
            var v = localStorage.getItem(key);
            return v === null ? fallback : JSON.parse(v);
        } catch (e) { return fallback; }
    },
    set: function (key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* 隐私模式忽略 */ }
    },
    raw: function (key) {
        try { return localStorage.getItem(key); } catch (e) { return null; }
    },
    setRaw: function (key, value) {
        try { localStorage.setItem(key, value); } catch (e) { /* ignore */ }
    },
    remove: function (key) {
        try { localStorage.removeItem(key); } catch (e) { /* ignore */ }
    }
};

FY.utils = {
    formatDate: function (date, fmt) {
        var d = new Date(date);
        if (isNaN(d.getTime())) return '';
        var y = d.getFullYear(),
            m = String(d.getMonth() + 1).padStart(2, '0'),
            day = String(d.getDate()).padStart(2, '0'),
            h = String(d.getHours()).padStart(2, '0'),
            min = String(d.getMinutes()).padStart(2, '0'),
            s = String(d.getSeconds()).padStart(2, '0');
        return (fmt || 'YYYY-MM-DD HH:mm')
            .replace('YYYY', y).replace('MM', m).replace('DD', day)
            .replace('HH', h).replace('mm', min).replace('ss', s);
    },
    formatMoney: function (amount, symbol) {
        /* 多租户：站点上下文存在时，货币一律随站点（忽略各页写死的 '$'/$），BR-63 */
        var hasTenant = window.TDB && FY.tenant && FY.tenant.currentSite && FY.tenant.currentSite();
        var sym = hasTenant ? FY.tenant.symbol() : (symbol || '$');
        return sym + Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    },
    maskName: function (name) {
        if (!name) return '***';
        return name.charAt(0) + '***';
    },
    randomOrderNo: function () {
        var d = new Date();
        var s = '' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
        s += String(Math.floor(Math.random() * 900000) + 100000);
        return 'FM' + s;
    },
    genCardCode: function () {
        var seg = function () {
            var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', out = '';
            for (var i = 0; i < 4; i++) out += chars.charAt(Math.floor(Math.random() * chars.length));
            return out;
        };
        return 'FM-' + seg() + '-' + seg() + '-' + seg();
    },
    escapeHtml: function (str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    },
    copyText: function (text, okMsg) {
        var done = function () { FY.toast.show(okMsg || FY.t('copied'), 'success'); };
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(done, function () { FY.utils._fallbackCopy(text, done); });
        } else {
            FY.utils._fallbackCopy(text, done);
        }
    },
    _fallbackCopy: function (text, done) {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.cssText = 'position:fixed;opacity:0;';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); } catch (e) { FY.toast.show(FY.t('copy_failed'), 'error'); }
        document.body.removeChild(ta);
    },
    qs: function (name) {
        var m = window.location.search.match(new RegExp('[?&]' + name + '=([^&]*)'));
        return m ? decodeURIComponent(m[1]) : '';
    }
};

/* ---------- 1.1 商品封面图：按商品名称稳定生成（模拟真实商品图） ----------
 * 同一商品名永远得到同一张封面（配色由名称散列决定），类目决定角标图标。
 */
FY.img = {
    /* 品牌色板（取自主流游戏/礼品卡视觉调性） */
    PALETTE: [
        ['#3B2A6B', '#7A5AF8'], ['#0B3D91', '#2E7CF6'], ['#7A1F2B', '#E5484D'],
        ['#0B4F3C', '#17A673'], ['#5A3200', '#F2A33C'], ['#4A0B4F', '#C247D6'],
        ['#123A4A', '#3AA7D8'], ['#3A0F2B', '#EC4899']
    ],
    CAT_ICON: {
        game_currency: '🎮', game: '🎮', giftcard: '🎁', direct_topup: '⚡',
        epin: '🔑', topup: '⚡', music: '🎵', video: '🎬', other: '🏷'
    },
    hash: function (s) {
        var h = 0;
        for (var i = 0; i < String(s).length; i++) h = (h * 31 + String(s).charCodeAt(i)) >>> 0;
        return h;
    },
    /* 名称缩写：优先取前两个单词首字母（Mobile Legends → ML） */
    initials: function (name) {
        var words = String(name || 'FM').replace(/[()（）]/g, ' ').split(/\s+/).filter(Boolean);
        if (!words.length) return 'FM';
        var w = words[0].replace(/\W/g, '');
        if (words.length === 1) return (w.slice(0, 2) || 'FM').toUpperCase();
        var w2 = words[1].replace(/\W/g, '');
        return ((w.charAt(0) || '') + (w2.charAt(0) || '')).toUpperCase();
    },
    /* 主图：深色底 + 斜置礼品卡（品牌名/芯片/点阵/金额）+ 底部商品名，参考真实电商卡片封面 */
    cover: function (name, category, opts) {
        opts = opts || {};
        var h = FY.img.hash(name);
        var pal = FY.img.PALETTE[h % FY.img.PALETTE.length];
        var w = opts.width || 320, ht = opts.height || 320;
        var esc = function (s) { return String(s || '').replace(/[<>&"]/g, ''); };
        /* 品牌名：取名称前 1-2 个单词大写（Mobile Legends Bang Bang → MOBILE LEGENDS） */
        var words = esc(name).split(/\s+/).filter(Boolean);
        var brand = (words.slice(0, 2).join(' ') || 'FuloMax').toUpperCase();
        /* 金额：优先取名称中的面额（USD 10 / $25），否则用价格 */
        var amount = (esc(name).match(/USD\s*[\d.]+/i) || esc(name).match(/\$\s*[\d.]+/) || [])[0];
        if (!amount && opts.price != null && opts.price !== '') amount = '$' + Number(opts.price).toFixed(2);
        amount = String(amount || '').toUpperCase();
        var title = esc(name).slice(0, 20);
        /* 卡片配色：亮色渐变（pal[1] → pal[0]），背景深色（pal[0] 系） */
        var cardTop = pal[1], cardBottom = pal[0];
        var dots = [];
        for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) {
            dots.push('<circle cx="' + (196 + c * 12) + '" cy="' + (52 + r * 12) + '" r="2" fill="#fff" opacity="0.55"/>');
        }
        var svg =
            '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + ht + '" viewBox="0 0 ' + w + ' ' + ht + '">' +
            '<defs>' +
            '<linearGradient id="bg" x1="0" y1="0" x2="0.9" y2="1"><stop offset="0" stop-color="#17181C"/><stop offset="1" stop-color="' + pal[0] + '"/></linearGradient>' +
            '<linearGradient id="card" x1="0" y1="0" x2="0.7" y2="1"><stop offset="0" stop-color="' + cardTop + '"/><stop offset="1" stop-color="' + cardBottom + '"/></linearGradient>' +
            '<radialGradient id="glow" cx="0.5" cy="0.42" r="0.62"><stop offset="0" stop-color="' + pal[1] + '" stop-opacity="0.28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>' +
            '</defs>' +
            '<rect width="' + w + '" height="' + ht + '" fill="url(#bg)"/>' +
            '<rect width="' + w + '" height="' + ht + '" fill="url(#glow)"/>' +
            /* 斜置礼品卡（带投影与高光斜条） */
            '<g transform="rotate(-7 160 130)">' +
            '<rect x="52" y="62" width="216" height="136" rx="16" fill="#000" opacity="0.35" transform="translate(4 10)"/>' +
            '<rect x="52" y="62" width="216" height="136" rx="16" fill="url(#card)"/>' +
            '<path d="M92 62 L150 62 L108 198 L60 198 Z" fill="#fff" opacity="0.10"/>' +
            '<text x="70" y="92" font-family="Helvetica,Arial,sans-serif" font-size="17" font-weight="800" fill="#fff">' + esc(brand.slice(0, 18)) + '</text>' +
            '<rect x="70" y="108" width="30" height="21" rx="5" fill="#E8E3DC" opacity="0.9"/>' +
            '<line x1="76" y1="115" x2="94" y2="115" stroke="#9a938a" stroke-width="2"/>' +
            '<line x1="76" y1="121" x2="94" y2="121" stroke="#9a938a" stroke-width="2"/>' +
            dots.join('') +
            '<text x="252" y="184" text-anchor="end" font-family="Helvetica,Arial,sans-serif" font-size="24" font-weight="800" fill="#fff">' + esc(amount) + '</text>' +
            '</g>' +
            /* 底部商品名 + 金色短条 */
            '<text x="24" y="' + (ht - 34) + '" font-family="PingFang SC,Helvetica,Arial,sans-serif" font-size="15" font-weight="700" fill="#fff">' + title + '</text>' +
            '<rect x="24" y="' + (ht - 26) + '" width="40" height="3" rx="2" fill="' + pal[1] + '"/>' +
            '</svg>';
        return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    },

    /* ---------- 统一商品图解析（所有商品渲染入口必须走这里） ----------
     * 历史脏数据 /img/products/*.png 在原型工程中并不存在，直接引用必然裂图；
     * 这里集中归一：能映射到本地 SVG 的用本地素材，http(s)/data URI 原样放行，
     * 其余一律回退到按名称生成的 SVG 封面（纯本地 data URI，永不依赖外网）。
     */
    LOCAL_SVG: {
        'mlbb': 'prod-game-mlbb.svg', 'mobile-legends': 'prod-game-mlbb.svg',
        'freefire': 'prod-game-ff.svg', 'free-fire': 'prod-game-ff.svg', 'ff': 'prod-game-ff.svg',
        'pubg': 'prod-game-pubg.svg',
        'google-play': 'prod-card-google.svg', 'google': 'prod-card-google.svg',
        'itunes': 'prod-card-itunes.svg', 'apple-card': 'prod-card-itunes.svg', 'apple': 'prod-card-itunes.svg',
        'psn': 'prod-card-psn.svg', 'playstation': 'prod-card-psn.svg',
        'steam': 'prod-card-steam.svg',
        'prod-game-mlbb': 'prod-game-mlbb.svg',
        'prod-game-ff': 'prod-game-ff.svg',
        'prod-game-pubg': 'prod-game-pubg.svg',
        'prod-card-google': 'prod-card-google.svg',
        'prod-card-itunes': 'prod-card-itunes.svg',
        'prod-card-psn': 'prod-card-psn.svg',
        'prod-card-steam': 'prod-card-steam.svg',
        'prod-category-game': 'prod-category-game.svg',
        'prod-category-music': 'prod-category-music.svg',
        'prod-category-video': 'prod-category-video.svg',
        'prod-category-other': 'prod-category-other.svg'
    },
    /* 从任意历史取值中提取可映射的本地素材名（无映射返回 null） */
    localOf: function (image) {
        if (!image) return null;
        var s = String(image);
        if (/^data:/i.test(s) || /^https?:\/\//i.test(s)) return null;
        /* 已指向 images/ 目录的相对路径直接可用 */
        if (/^images\//.test(s)) return s;
        var key = s.toLowerCase()
            .replace(/^.*\//, '')          /* 去目录：/img/products/mlbb-50.png → mlbb-50.png */
            .replace(/\.(png|jpe?g|gif|webp|svg)$/i, '')
            .replace(/[-_\s]*\d+([.-]\d+)*$/, '') /* 去面额尾号：mlbb-50 / google-play-10 → mlbb / google-play */
            .replace(/_/g, '-');
        if (this.LOCAL_SVG[key]) return 'images/' + this.LOCAL_SVG[key];
        return null;
    },
    /* 统一解析：返回可直接放进 <img src> 的安全地址 */
    src: function (image, name, category, price) {
        if (image) {
            var s = String(image);
            if (/^data:/i.test(s) || /^https?:\/\//i.test(s)) return s;
            var local = this.localOf(s);
            if (local) return local;
            /* assets/ 等工程内相对路径放行 */
            if (/^(assets|\.)\//.test(s)) return s;
        }
        return this.cover(name || 'FuloMax', category || 'other', { price: price });
    }
};

/* ---------- 全局图片容错：外链/历史路径加载失败时，统一回退本地生成封面 ---------- */
document.addEventListener('error', function (e) {
    var t = e.target;
    if (!t || t.tagName !== 'IMG' || t.getAttribute('data-fm-fb') === '1') return;
    t.setAttribute('data-fm-fb', '1');
    var n = t.getAttribute('data-img-name') || t.alt || 'FuloMax';
    var c = t.getAttribute('data-img-cat') || 'other';
    t.src = FY.img.cover(n, c, {});
}, true);

/* ---------- 2. 多语言（zh / en / ja） ---------- */
FY.i18n = {
    _lang: 'zh',
    dict: {
        zh: {
            nav_home: '首页', nav_products: '全部商品', nav_coupons: '优惠券',
            nav_group_mine: '我的', sb_giftcard: '礼品卡', sb_subscription: '会员订阅', sb_game: '游戏充值',
            sb_aftersale: '售后记录', sb_help: '帮助中心', sb_app: '安装 App', sb_app_soon: 'App 即将上线，敬请期待',
            login: '登录', register: '注册', logout: '退出登录',
            search_ph: '搜索游戏充值、礼品卡、电子卡密…',
            region_lang: '国家/地区与语言', region_tab: '国家/地区', lang_tab: '语言',
            balance: '余额', wallet: '钱包',
            menu_orders: '我的订单', menu_wallet: '余额钱包', menu_aftersale: '售后服务', menu_coupons: '优惠券',
            menu_profile: '个人中心', menu_service: '客服服务', menu_addr: '收货管理',
            menu_favorites: '我的收藏', menu_history: '足迹历史',
            nav_group_shop: '商城', nav_group_account: '账户', nav_group_support: '支持',
            sidebar_collapse: '收起边栏', sidebar_expand: '展开边栏',
            footer_slogan: '全球数字商品即时交付平台',
            footer_shop: '商城', footer_account: '账户', footer_support: '支持', footer_legal: '法务',
            footer_home: '首页', footer_products: '全部商品', footer_coupons: '优惠券',
            footer_orders: '我的订单', footer_wallet2: '钱包', footer_profile: '个人中心',
            footer_service: '客服中心', footer_agreement: '用户协议', footer_privacy: '隐私政策',
            footer_business: '商务合作', footer_copyright: FY.pf('copyright', '© 2026 FuloMax. All rights reserved.'),
            nav_invite: '邀请有礼',
            footer_business_supply: '供应合作', footer_business_agent: '商务代理', footer_business_enterprise: '企业合作',
            footer_contact: '联系客服', footer_email: '客服邮箱', footer_facebook: 'Facebook', footer_telegram: 'Telegram', footer_twitter: 'X (Twitter)',
            footer_blog: '博客', footer_sitemap: '网站地图',
            co_title: '商务合作申请', co_sub: '请填写以下信息，我们将在 1-2 个工作日内与您联系。',
            co_type: '合作类型', co_company: '公司名称', co_contact_name: '联系名称', co_contact_way: '联系方式（手机号码 / 邮件）',
            co_company_ph: '请输入公司全称', co_contact_name_ph: '请输入联系人姓名', co_contact_way_ph: '手机号或邮箱', co_remark: '合作诉求（选填）',
            co_submit: '提交申请', co_submitted: '申请已提交，客服将在 1-2 个工作日内与您联系',
            co_required_company: '请填写公司名称', co_required_name: '请填写联系名称', co_required_way: '请填写联系方式',
            co_required_way_invalid: '请填写有效的手机号或邮箱',
            confirm_title: '确认操作', ok: '确定', cancel: '取消',
            confirm_logout: '确定退出登录吗？', confirm_withdraw_dispute: '确定撤销售后申请吗？订单将恢复为已完成。',
            op_success: '操作成功', op_failed: '操作失败',
            copied: '已复制', copy_failed: '复制失败，请手动复制',
            no_data: '暂无数据', loading: '加载中…', back: '返回', more: '查看全部',
            st_pending_payment: '待付款', st_paid: '已支付', st_delivered: '已发货',
            st_completed: '已完成', st_cancelled: '已取消', st_dispute: '争议中',
            st_refunding: '退款中', st_refunded: '已退款',
            pay_method_balance: '余额支付', pay_method_online: '在线支付',
            tx_recharge: '充值', tx_consume: '消费', tx_withdraw: '提现', tx_refund: '退款', tx_commission: '佣金',
            fav_added: '已收藏', fav_removed: '已取消收藏',
            search_history: '搜索历史', search_hot: '热门搜索', search_clear: '清除', search_quick: '按回车搜索', help_updated: '更新于',
            login_first: '请先登录',
            region_changed: '地区已切换', lang_changed: '语言已切换',
            /* 代理体系：身份状态与申请页 */
            agent_apply: '成为代理', agent_earn: '推广赚佣金',
            agent_reviewing: '代理审核中', agent_center: '代理中心', agent_reapply: '重新申请代理',
            agent_no: '代理编号', agent_go_center: '进入代理中心',
            agent_status_pending: '申请已提交', agent_status_approved: '申请已通过', agent_status_rejected: '申请未通过',
            agent_pending_desc: '我们将在 1-3 个工作日内审核您的申请，审核结果将通过短信和邮件通知您。',
            agent_approved_desc: '恭喜！您已成为 FuloMax 代理，可前往代理中心查看收益与推广资源。',
            agent_rejected_desc: '很抱歉，您的代理申请未通过，可修改资料后重新申请。',
            agent_reject_reason: '拒绝原因', agent_submit: '提交申请', agent_back_edit: '返回修改',
            agent_submitted_toast: '申请已提交',
            agent_err_name: '请输入姓名（至少2个字符）', agent_err_phone: '请输入有效的手机号', agent_err_email: '请输入有效的邮箱',
            agent_sim_approve: '模拟通过', agent_sim_reject: '模拟拒绝'
        },
        en: {
            nav_home: 'Home', nav_products: 'All Products', nav_coupons: 'Coupons',
            nav_group_mine: 'My Account', sb_giftcard: 'Gift Cards', sb_subscription: 'Subscriptions', sb_game: 'Game Top-ups',
            sb_aftersale: 'After-sales', sb_help: 'Help Center', sb_app: 'Install App', sb_app_soon: 'App coming soon',
            login: 'Login', register: 'Register', logout: 'Log out',
            search_ph: 'Search game top-ups, gift cards, e-PINs…',
            region_lang: 'Region & Language', region_tab: 'Region', lang_tab: 'Language',
            balance: 'Balance', wallet: 'Wallet',
            menu_orders: 'My Orders', menu_wallet: 'Wallet', menu_aftersale: 'After-sales', menu_coupons: 'Coupons',
            menu_profile: 'Profile', menu_service: 'Customer Service', menu_addr: 'Delivery',
            menu_favorites: 'Favorites', menu_history: 'Browsing History',
            nav_group_shop: 'Shop', nav_group_account: 'Account', nav_group_support: 'Support',
            sidebar_collapse: 'Collapse', sidebar_expand: 'Expand',
            footer_slogan: 'Instant delivery platform for global digital goods',
            footer_shop: 'Shop', footer_account: 'Account', footer_support: 'Support', footer_legal: 'Legal',
            footer_home: 'Home', footer_products: 'All Products', footer_coupons: 'Coupons',
            footer_orders: 'My Orders', footer_wallet2: 'Wallet', footer_profile: 'Profile',
            footer_service: 'Support Center', footer_agreement: 'Terms of Service', footer_privacy: 'Privacy Policy',
            footer_business: 'Business Cooperation', footer_copyright: FY.pf('copyright', '© 2026 FuloMax. All rights reserved.'),
            nav_invite: 'Invite & Earn',
            footer_business_supply: 'Supply Partners', footer_business_agent: 'Business Agents', footer_business_enterprise: 'Enterprise',
            footer_contact: 'Contact Us', footer_email: 'Support Email', footer_facebook: 'Facebook', footer_telegram: 'Telegram', footer_twitter: 'X (Twitter)',
            footer_blog: 'Blog', footer_sitemap: 'Sitemap',
            co_title: 'Business Cooperation', co_sub: 'Fill in the form below and our team will contact you within 1-2 business days.',
            co_type: 'Cooperation Type', co_company: 'Company Name', co_contact_name: 'Contact Person', co_contact_way: 'Phone / Email',
            co_company_ph: 'Enter your company name', co_contact_name_ph: 'Enter contact name', co_contact_way_ph: 'Phone number or email', co_remark: 'Your requirements (optional)',
            co_submit: 'Submit', co_submitted: 'Submitted. Our team will reach out within 1-2 business days',
            co_required_company: 'Please enter company name', co_required_name: 'Please enter contact name', co_required_way: 'Please enter phone or email',
            co_required_way_invalid: 'Please enter a valid phone number or email',
            confirm_title: 'Confirm', ok: 'OK', cancel: 'Cancel',
            confirm_logout: 'Log out of your account?', confirm_withdraw_dispute: 'Withdraw this after-sales request? Order will be restored to Completed.',
            op_success: 'Success', op_failed: 'Failed',
            copied: 'Copied', copy_failed: 'Copy failed, please copy manually',
            no_data: 'No data', loading: 'Loading…', back: 'Back', more: 'View all',
            st_pending_payment: 'Pending', st_paid: 'Paid', st_delivered: 'Delivered',
            st_completed: 'Completed', st_cancelled: 'Cancelled', st_dispute: 'Dispute',
            st_refunding: 'Refunding', st_refunded: 'Refunded',
            pay_method_balance: 'Balance', pay_method_online: 'Online Payment',
            tx_recharge: 'Top-up', tx_consume: 'Purchase', tx_withdraw: 'Withdraw', tx_refund: 'Refund', tx_commission: 'Commission',
            fav_added: 'Added to favorites', fav_removed: 'Removed from favorites',
            search_history: 'History', search_hot: 'Hot Searches', search_clear: 'Clear', search_quick: 'Press Enter to search', help_updated: 'Updated',
            login_first: 'Please log in first',
            region_changed: 'Region switched', lang_changed: 'Language switched',
            /* Agent system: identity status & apply page */
            agent_apply: 'Become an Agent', agent_earn: 'Earn commission',
            agent_reviewing: 'Agent Under Review', agent_center: 'Agent Center', agent_reapply: 'Reapply as Agent',
            agent_no: 'Agent ID', agent_go_center: 'Go to Agent Center',
            agent_status_pending: 'Application Submitted', agent_status_approved: 'Application Approved', agent_status_rejected: 'Application Rejected',
            agent_pending_desc: 'We will review your application within 1-3 business days. Results will be notified via SMS and email.',
            agent_approved_desc: 'Congratulations! You are now a FuloMax agent. Visit the Agent Center for earnings and promotion resources.',
            agent_rejected_desc: 'Sorry, your agent application was rejected. You may update your information and reapply.',
            agent_reject_reason: 'Rejection Reason', agent_submit: 'Submit Application', agent_back_edit: 'Back to Edit',
            agent_submitted_toast: 'Application submitted',
            agent_err_name: 'Please enter your name (min 2 characters)', agent_err_phone: 'Please enter a valid phone number', agent_err_email: 'Please enter a valid email',
            agent_sim_approve: 'Simulate Approve', agent_sim_reject: 'Simulate Reject'
        },
        ja: {
            nav_home: 'ホーム', nav_products: 'すべての商品', nav_coupons: 'クーポン',
            nav_group_mine: 'マイアカウント', sb_giftcard: 'ギフトカード', sb_subscription: 'サブスクリプション', sb_game: 'ゲーム課金',
            sb_aftersale: 'アフター履歴', sb_help: 'ヘルプセンター', sb_app: 'アプリを入手', sb_app_soon: 'アプリは準備中です',
            login: 'ログイン', register: '新規登録', logout: 'ログアウト',
            search_ph: 'ゲーム課金、ギフトカード、E-PINを検索…',
            region_lang: '地域と言語', region_tab: '地域', lang_tab: '言語',
            balance: '残高', wallet: 'ウォレット',
            menu_orders: '注文履歴', menu_wallet: 'ウォレット', menu_aftersale: 'アフターサービス', menu_coupons: 'クーポン',
            menu_profile: 'マイページ', menu_service: 'カスタマーサービス', menu_addr: '受取管理',
            menu_favorites: 'お気に入り', menu_history: '閲覧履歴',
            nav_group_shop: 'ショップ', nav_group_account: 'アカウント', nav_group_support: 'サポート',
            sidebar_collapse: '折りたたむ', sidebar_expand: '展開',
            footer_slogan: 'グローバルデジタル商品の即時配信プラットフォーム',
            footer_shop: 'ショップ', footer_account: 'アカウント', footer_support: 'サポート', footer_legal: '法務',
            footer_home: 'ホーム', footer_products: 'すべての商品', footer_coupons: 'クーポン',
            footer_orders: '注文履歴', footer_wallet2: 'ウォレット', footer_profile: 'マイページ',
            footer_service: 'サポートセンター', footer_agreement: '利用規約', footer_privacy: 'プライバシーポリシー',
            footer_business: 'ビジネス連携',
            nav_invite: '招待特典',
            footer_business_supply: '供給提携', footer_business_agent: 'ビジネス代理', footer_business_enterprise: '企業提携',
            footer_contact: 'お問い合わせ', footer_email: 'サポートメール', footer_facebook: 'Facebook', footer_telegram: 'Telegram', footer_twitter: 'X (Twitter)',
            footer_blog: 'ブログ', footer_sitemap: 'サイトマップ',
            co_title: 'ビジネス提携のお申し込み', co_sub: '以下をご記入ください。1〜2 営業日以内にご連絡します。',
            co_type: '提携の種類', co_company: '会社名', co_contact_name: 'ご担当者名', co_contact_way: '連絡先（電話番号 / メール）',
            co_company_ph: '会社名をご入力ください', co_contact_name_ph: 'ご担当者名をご入力ください', co_contact_way_ph: '電話番号またはメール', co_remark: 'ご要望（任意）',
            co_submit: '送信する', co_submitted: '送信しました。1〜2 営業日以内にご連絡します',
            co_required_company: '会社名を入力してください', co_required_name: 'ご担当者名を入力してください', co_required_way: '連絡先を入力してください',
            co_required_way_invalid: '有効な電話番号またはメールを入力してください',
            footer_copyright: FY.pf('copyright', '© 2026 FuloMax. All rights reserved.'),
            confirm_title: '確認', ok: '確定', cancel: 'キャンセル',
            confirm_logout: 'ログアウトしますか？', confirm_withdraw_dispute: 'アフター申請を取り下げますか？',
            op_success: '成功しました', op_failed: '失敗しました',
            copied: 'コピーしました', copy_failed: 'コピーに失敗しました',
            no_data: 'データなし', loading: '読み込み中…', back: '戻る', more: 'すべて表示',
            st_pending_payment: '未払い', st_paid: '支払済み', st_delivered: '発送済み',
            st_completed: '完了', st_cancelled: 'キャンセル済み', st_dispute: '紛争中',
            st_refunding: '返金中', st_refunded: '返金済み',
            pay_method_balance: '残高払い', pay_method_online: 'オンライン決済',
            tx_recharge: 'チャージ', tx_consume: '購入', tx_withdraw: '出金', tx_refund: '返金', tx_commission: 'コミッション',
            fav_added: 'お気に入りに追加', fav_removed: 'お気に入りから削除',
            search_history: '検索履歴', search_hot: '人気検索', search_clear: 'クリア', search_quick: 'Enterで検索', help_updated: '更新日',
            login_first: '先にログインしてください',
            region_changed: '地域を切り替えました', lang_changed: '言語を切り替えました',
            /* 代理体系：身份状態と申請ページ */
            agent_apply: '代理になる', agent_earn: 'コミッション獲得',
            agent_reviewing: '代理審査中', agent_center: '代理センター', agent_reapply: '代理を再申請',
            agent_no: '代理番号', agent_go_center: '代理センターへ',
            agent_status_pending: '申請を送信しました', agent_status_approved: '申請が承認されました', agent_status_rejected: '申請が却下されました',
            agent_pending_desc: '1〜3 営業日以内に審査し、結果は SMS とメールで通知します。',
            agent_approved_desc: 'おめでとうございます！FuloMax 代理になりました。代理センターで収益と販促リソースをご確認いただけます。',
            agent_rejected_desc: '申し訳ありませんが、代理申請が却下されました。内容を修正して再申請できます。',
            agent_reject_reason: '却下理由', agent_submit: '申請を送信', agent_back_edit: '編集に戻る',
            agent_submitted_toast: '申請を送信しました',
            agent_err_name: '氏名を入力してください（2文字以上）', agent_err_phone: '有効な電話番号を入力してください', agent_err_email: '有効なメールを入力してください',
            agent_sim_approve: '承認をシミュレート', agent_sim_reject: '却下をシミュレート'
        }
    },
    init: function () {
        this._lang = FY.store.raw('fulomax_language') || 'zh';
        if (!this.dict[this._lang]) this._lang = 'zh';
        this.apply();
    },
    getCurrent: function () { return this._lang; },
    set: function (lang) {
        if (!this.dict[lang]) return;
        this._lang = lang;
        FY.store.setRaw('fulomax_language', lang);
        this.apply();
        document.dispatchEvent(new CustomEvent('fy:langchange', { detail: { lang: lang } }));
        FY.toast.show(FY.t('lang_changed'), 'success');
        if (!document.body.hasAttribute('data-standalone')) FY.shell.renderTopbar();
        if (!document.body.hasAttribute('data-standalone')) FY.shell.renderTabbar();
    },
    apply: function () {
        var lang = this._lang;
        document.documentElement.setAttribute('lang', lang === 'zh' ? 'zh-CN' : lang);
        document.querySelectorAll('[data-i18n]').forEach(function (el) {
            var key = el.getAttribute('data-i18n');
            var text = FY.i18n.dict[lang] && FY.i18n.dict[lang][key];
            if (text == null) text = FY.i18n.dict.zh[key];
            if (text == null) return;
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') el.placeholder = text;
            else el.textContent = text;
        });
        document.querySelectorAll('[data-i18n-' + lang + ']').forEach(function (el) {
            var text = el.getAttribute('data-i18n-' + lang);
            if (!text) return;
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') el.placeholder = text;
            else el.textContent = text;
        });
    }
};
FY.t = function (key) {
    var lang = FY.i18n.getCurrent();
    return (FY.i18n.dict[lang] && FY.i18n.dict[lang][key]) || FY.i18n.dict.zh[key] || key;
};

/* ---------- 3. 地区（12 地区，独立目录，无汇率换算） ---------- */
FY.region = {
    list: [
        { code: 'HK', flag: '🇭🇰', name: { zh: '中国香港', en: 'Hong Kong', ja: '香港' }, currency: 'HKD', symbol: 'HK$' },
        { code: 'CN', flag: '🇨🇳', name: { zh: '中国', en: 'China', ja: '中国' }, currency: 'USD', symbol: '$' },
        { code: 'TW', flag: '🇹🇼', name: { zh: '中国台湾', en: 'Taiwan', ja: '台湾' }, currency: 'TWD', symbol: 'NT$' },
        { code: 'MO', flag: '🇲🇴', name: { zh: '中国澳门', en: 'Macao', ja: 'マカオ' }, currency: 'MOP', symbol: 'MOP$' },
        { code: 'JP', flag: '🇯🇵', name: { zh: '日本', en: 'Japan', ja: '日本' }, currency: 'JPY', symbol: 'HK$' },
        { code: 'KR', flag: '🇰🇷', name: { zh: '韩国', en: 'South Korea', ja: '韓国' }, currency: 'KRW', symbol: '₩' },
        { code: 'ID', flag: '🇮🇩', name: { zh: '印度尼西亚', en: 'Indonesia', ja: 'インドネシア' }, currency: 'IDR', symbol: 'Rp' },
        { code: 'MY', flag: '🇲🇾', name: { zh: '马来西亚', en: 'Malaysia', ja: 'マレーシア' }, currency: 'MYR', symbol: 'RM' },
        { code: 'PH', flag: '🇵🇭', name: { zh: '菲律宾', en: 'Philippines', ja: 'フィリピン' }, currency: 'PHP', symbol: '₱' },
        { code: 'TH', flag: '🇹🇭', name: { zh: '泰国', en: 'Thailand', ja: 'タイ' }, currency: 'THB', symbol: '฿' },
        { code: 'VN', flag: '🇻🇳', name: { zh: '越南', en: 'Vietnam', ja: 'ベトナム' }, currency: 'VND', symbol: '₫' },
        { code: 'SG', flag: '🇸🇬', name: { zh: '新加坡', en: 'Singapore', ja: 'シンガポール' }, currency: 'SGD', symbol: 'S$' }
    ],
    /* 地区/币种由「所在商城站点」既定（BR-63），站点上下文存在时不取本地记忆 */
    getCurrent: function () {
        if (window.TDB && FY.tenant && FY.tenant.currentSite && FY.tenant.currentSite()) {
            var s = FY.tenant.currentSite();
            var label = s.region || s.name;
            return { code: s.currency, flag: '🏪', name: { zh: label, en: label, ja: label }, currency: s.currency, symbol: FY.tenant.symbol() };
        }
        var code = FY.store.raw('fulomax_region') || 'HK';
        return this.get(code) || this.list[0];
    },
    get: function (code) {
        for (var i = 0; i < this.list.length; i++) if (this.list[i].code === code) return this.list[i];
        return null;
    },
    set: function (code) {
        /* 多租户：地区=站点既定，不改币种，仅提示（BR-63） */
        if (window.TDB && FY.tenant && FY.tenant.currentSite && FY.tenant.currentSite()) {
            FY.toast.show('所在地区与币种由当前商城站点决定，不可切换', 'info');
            return;
        }
        if (!this.get(code)) return;
        FY.store.setRaw('fulomax_region', code);
        FY.toast.show(FY.t('region_changed') + '：' + this.get(code).flag + ' ' + this.get(code).name[FY.i18n.getCurrent()], 'success');
        document.dispatchEvent(new CustomEvent('fy:regionchange', { detail: { region: code } }));
        FY.shell.renderTopbar();
    },
    symbol: function () { return this.getCurrent().symbol; }
};

/* ---------- 3.5 多租户上下文 FY.tenant（2026-10-11 W3 消费端） ----------
 * 为什么要有这一层：
 *   之前各页用 localStorage 自建数据、地区与币种来自 FY.region（12 地区），
 *   与数据底座 tenant-db.js 的「商户 → 站点」口径不一致。
 * 口径（消费端 = 某个商户的某个商城/站点前台）：
 *   · 商城 = 站点 = 域名 = 地区 = 货币（地区既定，币种随站点，BR-63）
 *   · 站点切换器只列「同一 merchantId」下的站点（BR-11/BR-16），无商户模式概念
 *   · 登录态按「邮箱」命中 accounts，同商户跨站免登录（BR-10）
 *   · 站点级数据一律按 currentSiteId 过滤；余额取 balances(siteId+accountId)（BR-68）
 * 数据来源：window.TDB（sites/merchants/accounts/siteMembers/balances）
 * ------------------------------------------------------------ */
FY.tenant = {
    SITE_KEY: 'fuloma:tenant-site',
    SITE_NAME_KEY: 'fuloma:tenant-site-name',
    MERCHANT_KEY: 'fuloma:tenant-merchant',
    _ls: function (k, d) { try { var v = localStorage.getItem(k); return (v === null || v === undefined) ? d : v; } catch (e) { return d; } },
    _ss: function (k, d) { try { var v = sessionStorage.getItem(k); return (v === null || v === undefined) ? d : v; } catch (e) { return d; } },
    /* 当前商户 ID：演示覆盖(sessionStorage) → 本地记忆 → 首个「含 active 站点」的商户 */
    merchantId: function () {
        var s = this._ss('mockMerchantId', '');
        if (s) return s;
        var l = this._ls(this.MERCHANT_KEY, '');
        if (l) return l;
        var sites = (window.TDB && window.TDB.sites) || [];
        for (var i = 0; i < sites.length; i++) if (sites[i].status === 'active') return sites[i].merchantId;
        return sites.length ? sites[0].merchantId : 'm002';
    },
    merchant: function () {
        var mid = this.merchantId(), list = (window.TDB && window.TDB.merchants) || [];
        for (var i = 0; i < list.length; i++) if (list[i].id === mid) return list[i];
        return null;
    },
    merchantName: function () { var m = this.merchant(); return m ? m.name : 'FuloMax'; },
    /* 当前商户下的全部站点（仅同商户） */
    sites: function () {
        var mid = this.merchantId();
        return ((window.TDB && window.TDB.sites) || []).filter(function (s) { return s.merchantId === mid; });
    },
    defaultSiteId: function () {
        var list = this.sites();
        if (!list.length) return '';
        for (var i = 0; i < list.length; i++) if (list[i].status === 'active') return list[i].id;
        return list[0].id;
    },
    /* 当前站点 ID（带归属校验，避免切换商户后残留旧站点） */
    siteId: function () {
        var cand = this._ls(this.SITE_KEY, '') || this._ss('mockSiteId', '');
        if (cand) {
            var list = this.sites();
            for (var i = 0; i < list.length; i++) if (list[i].id === cand) return cand;
            if (!window.TDB) return cand;
        }
        return this.defaultSiteId();
    },
    currentSite: function () {
        var id = this.siteId(), list = this.sites();
        for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
        return null;
    },
    siteName: function () { var s = this.currentSite(); return s ? s.name : 'FuloMax 商城'; },
    region: function () { var s = this.currentSite(); return s ? (s.region || '—') : '—'; },
    language: function () { var s = this.currentSite(); return s ? (s.language || 'zh-CN') : 'zh-CN'; },
    /* 站点货币（地区既定，BR-63） */
    currency: function () { var s = this.currentSite(); return s ? s.currency : 'USD'; },
    symbol: function () {
        var c = this.currency();
        return c === 'USD' ? '$' : c === 'USD' ? '$' : c === 'EUR' ? '€' : c === 'GBP' ? '£'
            : c === 'HKD' ? 'HK$' : c === 'JPY' ? '¥' : c === 'KRW' ? '₩'
                : c === 'TWD' ? 'NT$' : c === 'SGD' ? 'S$' : (c + ' ');
    },
    /* 站点是否闭店（闭店站点不可下单，BR-07） */
    isClosed: function () { var s = this.currentSite(); return !!s && s.status === 'closed'; },
    /* 当前登录账号对象（accounts，按邮箱命中，BR-10） */
    account: function () {
        var u = (FY.auth && FY.auth.user) ? FY.auth.user() : null;
        if (!u) return null;
        /* 游客身份：直接返回游客对象（不查 TDB.accounts） */
        if (u.isGuest) return { id: u.id, email: u.email, name: u.nickname || '游客', isGuest: true };
        var email = u.email, name = u.nickname || u.name;
        var list = (window.TDB && window.TDB.accounts) || [];
        if (email) for (var i = 0; i < list.length; i++) if (list[i].email === email) return list[i];
        if (name) for (var j = 0; j < list.length; j++) if (list[j].name === name) return list[j];
        return null;
    },
    /* 当前账号在当前站点的代理档案（TDB.agents，按 accountId + siteId 命中）；enabled 即代理身份，无需再走申请 */
    agentRecord: function () {
        var a = this.account(), sid = this.siteId(), list = (window.TDB && window.TDB.agents) || [];
        for (var i = 0; a && i < list.length; i++) if (list[i].accountId === a.id && list[i].siteId === sid) return list[i];
        return null;
    },
    isAgent: function () { var r = this.agentRecord(); return !!r && r.status === 'enabled'; },
    /* 账号是否被封禁/注销（商户级封禁拦截、注销匿名化，BR-71/BR-58） */
    isBanned: function () { var a = this.account(); return !!a && (a.anonymized === true || a.banned === true); },
    /* 当前站点 + 当前账号的储值余额（BR-63/BR-68，无有效期）— 可用余额(可消费) */
    balance: function () {
        var a = this.account(), sid = this.siteId();
        if (!a) return 0;
        var list = (window.TDB && window.TDB.balances) || [];
        for (var i = 0; i < list.length; i++) if (list[i].accountId === a.id && list[i].siteId === sid) return list[i].balance;
        return 0;
    },
    /* 余额明细（对齐 F1 结算口径：去保证金、区分可用/待结算/合计） */
    balanceBreakdown: function () {
        var available = this.balance();
        /* 待结算佣金合计（agentCommissions status=settled 但未提现 → 冻结池） */
        var pending = 0;
        var a = this.account();
        if (a && window.TDB && window.TDB.agentCommissions) {
            for (var i = 0; i < window.TDB.agentCommissions.length; i++) {
                var c = window.TDB.agentCommissions[i];
                if (c.accountId === a.id && c.siteId === this.siteId() && c.status === 'settled') pending += (Number(c.amount) || 0);
            }
        }
        /* 分销待结算佣金 */
        if (a && window.TDB && window.TDB.distributionCommissions) {
            for (var j = 0; j < window.TDB.distributionCommissions.length; j++) {
                var dc = window.TDB.distributionCommissions[j];
                if (dc.accountId === a.id && dc.siteId === this.siteId() && dc.status === 'settled') pending += (Number(dc.amount) || 0);
            }
        }
        return { available: available, pending: pending, total: available + pending };
    },
    /* 站点经营模式（对齐商户端 FuloMaTenant.mode） */
    mode: function () {
        var s = this.currentSite();
        return s ? (s.mode || 'mall') : 'mall';
    },
    /* 消费端页面守卫：登录+站点可用+未封禁，返回 true=放行 */
    /* 页面守卫：默认强制登录；allowGuest=true 时游客可通行（购买支付流程），仅检查闭店和封禁 */
    guardConsumer: function (allowGuest) {
        if (!allowGuest && (!FY.auth || !FY.auth.isLogin || !FY.auth.isLogin())) {
            var mc = document.querySelector('.main-content') || document.body;
            if (mc) mc.innerHTML = '<div style="text-align:center;padding:80px 40px;"><h3>请先登录</h3><p>您需要登录后才能访问此页面</p><br><a class="fx-btn fx-btn--primary" href="login.html">前往登录</a></div>';
            return false;
        }
        if (this.isClosed()) {
            var mc2 = document.querySelector('.main-content') || document.body;
            if (mc2) mc2.innerHTML = '<div style="text-align:center;padding:80px 40px;"><h3>商城已关闭</h3><p>当前商城站点已停止服务，如有疑问请联系客服</p></div>';
            return false;
        }
        if (this.isBanned()) {
            var mc3 = document.querySelector('.main-content') || document.body;
            if (mc3) mc3.innerHTML = '<div style="text-align:center;padding:80px 40px;"><h3>账号受限</h3><p>您的账号已被限制访问，如有疑问请联系客服</p></div>';
            return false;
        }
        return true;
    },
    /* 切换站点：写本地记忆 → 同步 sessionStorage → 通知外壳重渲染 */
    setSite: function (id) {
        try {
            localStorage.setItem(this.SITE_KEY, id || '');
            var list = this.sites(), name = '';
            for (var i = 0; i < list.length; i++) if (list[i].id === id) name = list[i].name;
            if (name) localStorage.setItem(this.SITE_NAME_KEY, name); else localStorage.removeItem(this.SITE_NAME_KEY);
        } catch (e) { /* ignore */ }
        this.sync();
        if (FY.shell && FY.shell.renderTopbar) FY.shell.renderTopbar();
        document.dispatchEvent(new CustomEvent('fy:sitechange', { detail: { siteId: id, siteName: name } }));
        /* 消费端：地区切换自动切站点，不显示站点名称 */
        var r = this.region();
        FY.toast.show('已切换至：' + (r || '当前地区'), 'success');
    },
    /* 把解析结果回写 sessionStorage，使 TDBH.merchantId/siteId 生效（须在 boot 早期调用一次） */
    sync: function () {
        try { sessionStorage.setItem('mockMerchantId', this.merchantId()); } catch (e) { /* ignore */ }
        var sid = this.siteId();
        try {
            if (sid) sessionStorage.setItem('mockSiteId', sid);
            else sessionStorage.removeItem('mockSiteId');
        } catch (e2) { /* ignore */ }
        /* 派发 fuloma:site-change 事件，对齐商户端（供各页监听刷新数据） */
        var s = this.currentSite();
        document.dispatchEvent(new CustomEvent('fuloma:site-change', { detail: { siteId: sid, site: s } }));
    },
    /* 站点级数据过滤：filter(x => (!x.merchantId||==cur) && (!x.siteId||==cur)) */
    scoped: function (rows) {
        if (!Array.isArray(rows)) return [];
        var mid = this.merchantId(), sid = this.siteId();
        return rows.filter(function (r) {
            return (!r.merchantId || r.merchantId === mid) && (!r.siteId || r.siteId === sid);
        });
    },
    /* 币种格式化（随当前站点） */
    money: function (n) {
        var amt = Number(n) || 0;
        var parts = amt.toFixed(2).split('.');
        var ip = parts[0], sign = '';
        if (ip.charAt(0) === '-') { sign = '-'; ip = ip.slice(1); }
        var out = '';
        for (var i = 0; i < ip.length; i++) { if (i > 0 && (ip.length - i) % 3 === 0) out += ','; out += ip.charAt(i); }
        return sign + this.symbol() + out + '.' + parts[1];
    },
};

/* ---------- 3.6 站点级取数入口 FY.db（消费端统一读 window.TDB） ---------- */
FY.db = {
    /* 通用：按当前商户+站点过滤某实体 */
    list: function (name) { return FY.tenant.scoped((window.TDB && window.TDB[name]) || []); },
    /* 当前登录账号对应的 users[] 记录（TDB.orders.userId 关联 users，按 email 命中） */
    currentUser: function () {
        var a = FY.tenant.account();
        if (!a) return null;
        var us = (window.TDB && window.TDB.users) || [];
        for (var i = 0; i < us.length; i++) if (us[i].email === a.email) return us[i];
        return null;
    },
    /* 本人 + 本站点订单（types 缺省 = mall + entitlement） */
    myOrders: function (types) {
        var u = this.currentUser(), sid = FY.tenant.siteId();
        var want = types || ['mall', 'entitlement'];
        var arr = ((window.TDB && window.TDB.orders) || []).filter(function (o) {
            return o.siteId === sid && want.indexOf(o.type) > -1;
        });
        if (!u) return arr;
        return arr.filter(function (o) { return o.userId === u.id; });
    },
    /* 商品解析：pid 兼容平台 SPU（p001）与站点商品 id（sp001）。当前站点副本优先，其次任意站点副本，最后平台 SPU */
    productByAnyId: function (pid) {
        if (!pid) return null;
        var hit = function (p) { return p.productId === pid || p.id === pid; };
        var cur = this.siteProducts().filter(hit)[0];
        if (cur) return cur;
        var T = window.TDB || {};
        return (T.siteProducts || []).filter(hit)[0] || (T.products || []).filter(function (p) { return p.id === pid; })[0] || null;
    },
    /* 商品承接供应商：站点副本 supplierId，缺失时回落其平台 SPU；解析不到返回 '' */
    supplierIdOfProduct: function (pid) {
        var p = this.productByAnyId(pid);
        if (!p) return '';
        if (p.supplierId) return p.supplierId;
        var spu = ((window.TDB && window.TDB.products) || []).filter(function (x) { return x.id === p.productId; })[0];
        return (spu && spu.supplierId) || '';
    },
    /* 支付成功但解析不到供应商：不静默跳过，告警平台人工分配 */
    reportNoSupplier: function (orderId, pid) {
        try { console.warn('[order] 未解析到供应商', orderId, pid); } catch (e) {}
        try { if (window.FN) FN.emit('order.fulfill_failed', { order_no: orderId, reason: '商品 ' + (pid || '—') + ' 未解析到供应商，待平台人工分配' }, { scopes: ['platform'], to: { platform: '*' }, ref: orderId + '#no-supplier' }); } catch (e) {}
    },
    order: function (id) {
        var list = (window.TDB && window.TDB.orders) || [];
        for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
        /* Fall-through：新建订单存到了 localStorage（跨页面共享） */
        try {
            var pending = localStorage.getItem('fulomax_pending_order');
            if (pending) {
                var po = JSON.parse(pending);
                if (po && po.id === id) return po;
            }
            var recent = localStorage.getItem('fulomax_recent_orders');
            if (recent) {
                var arr = JSON.parse(recent);
                if (Array.isArray(arr)) {
                    for (var j = 0; j < arr.length; j++) if (arr[j].id === id) return arr[j];
                }
            }
        } catch (e) {}
        return null;
    },
    /* 本人 + 本站点权益核销单（BR-29/BR-38） */
    myEntitlements: function () {
        var a = FY.tenant.account();
        if (!a) return [];
        return ((window.TDB && window.TDB.entitlements) || []).filter(function (e) {
            return e.siteId === FY.tenant.siteId() && e.accountId === a.id;
        });
    },
    entitlement: function (id) {
        var list = (window.TDB && window.TDB.entitlements) || [];
        for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
        return null;
    },
    /* 本人 + 本站点核销订单（对齐商户端 enterprise-verify-orders.html 三态口径）
     * status: pending 待核销 ──▶ verified 已核销（终态）
     *         pending/已发放 ──▶ voided 已失效（终态，须填 voidReason）
     * 与商户端 VERIFY_STATUS = { pending:待核销, verified:已核销, voided:已失效 } 一致 */
    myVerifyOrders: function () {
        var a = FY.tenant.account();
        if (!a) return [];
        return FY.tenant.scoped((window.TDB && window.TDB.enterpriseVerifyOrders) || [])
            .filter(function (o) { return o.accountId === a.id; });
    },
    verifyOrder: function (id) {
        var list = this.myVerifyOrders();
        for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
        return null;
    },
    myBalance: function () { return FY.tenant.balance(); },
    /* 站点级实体快捷方式 */
    benefits: function () { return this.list('benefitGrants'); },
    coupons: function () { return this.list('coupons'); },
    userCoupons: function () {
        var a = FY.tenant.account();
        if (!a) return [];
        return ((window.TDB && window.TDB.userCoupons) || []).filter(function (c) {
            return c.siteId === FY.tenant.siteId() && c.accountId === a.id;
        });
    },
    agentApplications: function () { return this.list('agentApplications'); },
    agentOrders: function () { return this.list('agentOrders'); },
    agentCommissions: function () { return this.list('agentCommissions'); },
    favorites: function () {
        var a = FY.tenant.account();
        if (!a) return [];
        return ((window.TDB && window.TDB.favorites) || []).filter(function (f) {
            return f.siteId === FY.tenant.siteId() && f.accountId === a.id;
        });
    },
    footprint: function () {
        var a = FY.tenant.account();
        if (!a) return [];
        return ((window.TDB && window.TDB.footprint) || []).filter(function (f) {
            return f.siteId === FY.tenant.siteId() && f.accountId === a.id;
        });
    },
    memberLevels: function () { return this.list('memberLevels'); },
    userTags: function () {
        var a = FY.tenant.account();
        if (!a) return [];
        return ((window.TDB && window.TDB.userTags) || []).filter(function (t) {
            return t.siteId === FY.tenant.siteId() && t.accountId === a.id;
        });
    },
    siteProducts: function () {
        return ((window.TDB && window.TDB.siteProducts) || []).filter(function (p) { return p.siteId === FY.tenant.siteId(); });
    },
    /* 供应商主数据（W0/D-6：按 id 取，无则 null；displayStrategy real 实名 / anonymous 匿名） */
    supplier: function (id) {
        if (window.TDBH && typeof window.TDBH.supplier === 'function') return window.TDBH.supplier(id);
        var list = (window.TDB && window.TDB.suppliers) || [];
        for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
        return null;
    },
    /* 该供应商在当前站点的商品（经 FY.tenant.scoped 站点上下文；优先站点副本，
       当前站点无命中时回退平台 SPU），与 TDBH.productsBySupplier 等价 */
    productsBySupplier: function (id) {
        var sid = FY.tenant.siteId();
        if (window.TDBH && typeof window.TDBH.productsBySupplier === 'function') {
            return window.TDBH.productsBySupplier(id, sid);
        }
        var sp = ((window.TDB && window.TDB.siteProducts) || []).filter(function (p) {
            return p.supplierId === id && (sid ? p.siteId === sid : true);
        });
        if (sp.length) return sp;
        return ((window.TDB && window.TDB.products) || []).filter(function (p) { return p.supplierId === id; });
    },
    paymentMethods: function () { return this.list('paymentMethods'); }
};

/* ---------- 3.7 TDB 运行时覆盖层（佣金状态 / 提现单） ---------- */
/* 提现等操作修改了 window.TDB 的佣金状态和提现单，需持久化到 localStorage
   并在每个页面加载时回写，保证代理中心 → 钱包 等跨页面数据闭环 */
FY.tdb = {
    _applied: false,
    applyOverrides: function () {
        /* 回写逻辑统一在 data/tenant-db.js 的 TDBRT（商户端、平台端同样加载），这里保留调用入口 */
        if (window.TDBRT) window.TDBRT.apply();
    }
};

/* ---------- 4. 登录态（含游客身份） ---------- */
FY.auth = {
    GUEST_KEY: 'fulomax_guest',
    isLogin: function () { return FY.store.raw('fulomax_isLoggedIn') === '1'; },
    /* 游客身份：未登录时自动生成临时身份，用于购买支付流程免登录 */
    guest: function () {
        var g = FY.store.get(this.GUEST_KEY, null);
        if (!g) {
            g = {
                id: 'guest_' + Date.now(),
                email: 'guest_' + Date.now() + '@fuloma.com',
                nickname: '游客',
                isGuest: true
            };
            FY.store.set(this.GUEST_KEY, g);
        }
        return g;
    },
    user: function () {
        /* 已登录返回真实用户，未登录返回游客身份（购买支付免登录） */
        if (this.isLogin()) return FY.store.get('fulomax_user', null) || FY.store.get('fulomax_current_user', null);
        return this.guest();
    },
    login: function (user) {
        FY.store.set('fulomax_user', user);
        FY.store.setRaw('fulomax_isLoggedIn', '1');
        /* 登录后清除游客身份 */
        FY.store.remove(this.GUEST_KEY);
    },
    logout: function () {
        FY.confirm.show(FY.t('confirm_title'), FY.t('confirm_logout'), function () {
            FY.store.remove('fulomax_isLoggedIn');
            FY.store.remove('fulomax_user');
            FY.toast.show('Bye 👋', 'info');
            setTimeout(function () { window.location.href = 'login.html'; }, 400);
        });
    },
    require: function () {
        if (!this.isLogin()) {
            FY.toast.show(FY.t('login_first'), 'warning');
            setTimeout(function () { window.location.href = 'login.html'; }, 600);
            return false;
        }
        return true;
    }
};

/* ---------- 5. 钱包 ---------- */
FY.wallet = {
    _key: 'fulomax_balance',
    _txKey: 'fulomax_transactions',
    DEFAULT_BALANCE: 55454.00,
    balance: function () {
        /* 多租户：站点钱包余额取 balances(siteId+accountId)，随站点变化（BR-63/BR-68） */
        if (window.TDB && FY.tenant && FY.tenant.account && FY.tenant.account()) {
            return FY.tenant.balance();
        }
        var v = FY.store.raw(this._key);
        return v === null ? this.DEFAULT_BALANCE : Number(v);
    },
    setBalance: function (v) { FY.store.setRaw(this._key, String(v)); },
    addTxn: function (txn) {
        var list = FY.store.get(this._txKey, null);
        if (!list) { list = this._seedTxns(); }
        txn.time = txn.time || FY.utils.formatDate(new Date(), 'YYYY-MM-DD HH:mm');
        txn.txnNo = txn.txnNo || ('TX' + Date.now());
        list.unshift(txn);
        FY.store.set(this._txKey, list);
        return txn;
    },
    txns: function () {
        var list = FY.store.get(this._txKey, null);
        if (!list) { list = this._seedTxns(); FY.store.set(this._txKey, list); }
        return list;
    },
    _seedTxns: function () {
        var now = Date.now(), D = 86400000;
        return [
            { txnNo: 'TX900001', time: FY.utils.formatDate(now - 1 * D, 'YYYY-MM-DD HH:mm'), type: 'consume', title: 'MLBB 500+65 Diamonds', amount: -9.99, status: 'success', orderNo: 'FM20260905002' },
            { txnNo: 'TX900002', time: FY.utils.formatDate(now - 3 * D, 'YYYY-MM-DD HH:mm'), type: 'recharge', title: 'Wallet Top-up', amount: 500.00, status: 'success', orderNo: '' },
            { txnNo: 'TX900003', time: FY.utils.formatDate(now - 6 * D, 'YYYY-MM-DD HH:mm'), type: 'consume', title: 'Steam Wallet 10', amount: -10.00, status: 'success', orderNo: 'FM20260901004' },
            { txnNo: 'TX900004', time: FY.utils.formatDate(now - 9 * D, 'YYYY-MM-DD HH:mm'), type: 'refund', title: 'Hulu Gift Card 25', amount: 25.00, status: 'success', orderNo: 'FM20260828006' },
            /* 佣金：来自「邀请有礼」活动奖励，无 title 时渲染层回退为 i18n 的 tx_commission */
            { txnNo: 'TX900005', time: FY.utils.formatDate(now - 2 * D, 'YYYY-MM-DD HH:mm'), type: 'commission', amount: 18.00, status: 'success', orderNo: '' }
        ];
    }
};

/* ---------- 6. 订单共享数据层（8 态状态机） ---------- */
FY.orders = {
    _key: 'fulomax_orders',
    STATUS: {
        /* 多租户统一 8 态（与 data/tenant-db.js orders.status 一致，2026-10-11 W3） */
        pending: { zh: '待付款', en: 'Pending', ja: '未払い', tone: 'warning' },
        paid: { zh: '已支付', en: 'Paid', ja: '支払済み', tone: 'info' },
        fulfilling: { zh: '履约中', en: 'Fulfilling', ja: '処理中', tone: 'info' },
        fulfilled: { zh: '已发货', en: 'Delivered', ja: '発送済み', tone: 'info' },
        completed: { zh: '已完成', en: 'Completed', ja: '完了', tone: 'success' },
        refunding: { zh: '售后服务中', en: 'After-sales in Progress', ja: 'アフター対応中', tone: 'warning' },
        refunded: { zh: '已退款', en: 'Refunded', ja: '返金済み', tone: 'muted' },
        closed: { zh: '已关闭', en: 'Closed', ja: 'クローズ', tone: 'muted' },
        /* 兼容旧调用别名（页面历史写法） */
        pending_payment: { zh: '待付款', en: 'Pending', ja: '未払い', tone: 'warning' },
        delivered: { zh: '已发货', en: 'Delivered', ja: '発送済み', tone: 'info' },
        cancelled: { zh: '已关闭', en: 'Closed', ja: 'クローズ', tone: 'muted' },
        dispute: { zh: '售后服务中', en: 'After-sales in Progress', ja: 'アフター対応中', tone: 'danger' }
    },
    label: function (status) {
        var s = this.STATUS[status];
        return s ? s[FY.i18n.getCurrent()] || s.zh : status;
    },
    tone: function (status) {
        var s = this.STATUS[status];
        return s ? s.tone : 'muted';
    },
    list: function () {
        var list = FY.store.get(this._key, null);
        if (!list) { list = this._seed(); }
        this._normalize(list);
        FY.store.set(this._key, list);
        return list;
    },
    /* 旧状态名 → 8 态规范名，确保状态过滤/分支与页面一致（状态可达性） */
    _normalize: function (list) {
        if (!list || !list.length) return list;
        var NORM = { pending_payment: 'pending', delivered: 'fulfilled', cancelled: 'closed', dispute: 'refunding' };
        for (var i = 0; i < list.length; i++) {
            var o = list[i];
            if (o && NORM[o.status]) o.status = NORM[o.status];
            if (o && o.timeline) o.timeline.forEach(function (n) { if (NORM[n.status]) n.status = NORM[n.status]; });
        }
        return list;
    },
    save: function (list) { FY.store.set(this._key, list); },
    get: function (orderNo) {
        var list = this.list();
        for (var i = 0; i < list.length; i++) if (list[i].orderNo === orderNo) return list[i];
        return null;
    },
    /* 变更操作专用：返回「同一份 list 引用 + 目标订单引用」，修改后 save 同一份，避免深拷贝断裂 */
    _find: function (orderNo) {
        var list = this.list();
        for (var i = 0; i < list.length; i++) if (list[i].orderNo === orderNo) return { list: list, o: list[i] };
        return { list: list, o: null };
    },
    create: function (order) {
        var list = this.list();
        order.orderNo = order.orderNo || FY.utils.randomOrderNo();
        order.status = order.status || 'pending_payment';   /* 默认待付款（缺省会导致后续流转全部失效） */
        order.createTime = order.createTime || FY.utils.formatDate(new Date(), 'YYYY-MM-DD HH:mm');
        order.timeline = order.timeline || [{ status: 'pending_payment', time: order.createTime, desc: '' }];
        list.unshift(order);
        this.save(list);
        return order;
    },
    update: function (orderNo, patch) {
        var f = this._find(orderNo);
        if (!f.o) return null;
        for (var k in patch) if (Object.prototype.hasOwnProperty.call(patch, k)) f.o[k] = patch[k];
        this.save(f.list);
        return f.o;
    },
    pushTimeline: function (orderNo, status, desc) {
        var f = this._find(orderNo);
        if (!f.o) return;
        f.o.timeline = f.o.timeline || [];
        f.o.timeline.push({ status: status, time: FY.utils.formatDate(new Date(), 'YYYY-MM-DD HH:mm'), desc: desc || '' });
        this.save(f.list);
    },
    /* 待付款 → 已支付：生成卡密、余额支付时扣款记账 */
    pay: function (orderNo, payMethod) {
        var f = this._find(orderNo), o = f.o;
        if (!o || (o.status !== 'pending' && o.status !== 'pending_payment')) return null;
        var now = FY.utils.formatDate(new Date(), 'YYYY-MM-DD HH:mm');
        o.status = 'paid';
        o.payTime = now;
        o.payMethod = payMethod || o.payMethod || 'online';
        o.cardCodes = o.items.map(function (it) {
            var codes = [];
            for (var i = 0; i < (it.qty || 1); i++) codes.push(FY.utils.genCardCode());
            return { name: it.name, spec: it.spec, codes: codes };
        });
        o.timeline.push({ status: 'paid', time: now, desc: '' });
        if (payMethod === 'balance') {
            FY.wallet.setBalance(Math.max(0, FY.wallet.balance() - o.amount));
            FY.wallet.addTxn({ type: 'consume', title: o.items[0].name + (o.items.length > 1 ? ' …' : ''), amount: -o.amount, status: 'success', orderNo: o.orderNo });
        }
        this.save(f.list);
        return o;
    },
    /* 待付款 → 已关闭（取消） */
    cancel: function (orderNo) {
        var f = this._find(orderNo), o = f.o;
        if (!o || (o.status !== 'pending' && o.status !== 'pending_payment')) return null;
        o.status = 'closed';
        o.timeline.push({ status: 'closed', time: FY.utils.formatDate(new Date(), 'YYYY-MM-DD HH:mm'), desc: '' });
        this.save(f.list);
        return o;
    },
    /* 已发货 → 已完成（确认收货） */
    confirmReceive: function (orderNo) {
        var f = this._find(orderNo), o = f.o;
        if (!o || (o.status !== 'fulfilled' && o.status !== 'delivered')) return null;
        o.status = 'completed';
        o.timeline.push({ status: 'completed', time: FY.utils.formatDate(new Date(), 'YYYY-MM-DD HH:mm'), desc: '' });
        this.save(f.list);
        return o;
    },
    /* 已完成 → 争议中 */
    openDispute: function (orderNo, dispute) {
        var f = this._find(orderNo), o = f.o;
        if (!o || o.status !== 'completed') return null;
        o.status = 'refunding';
        var now = FY.utils.formatDate(new Date(), 'YYYY-MM-DD HH:mm');
        /* 对齐平台端争议单：生成消费端售后单号 AS+日期+3位序号 */
        var seq = 1;
        try {
            seq = f.list.filter(function (x) { return x.dispute || x.disputeResolved; }).length + 1;
        } catch (e) { /* 兜底序号 1 */ }
        dispute.disputeId = dispute.disputeId ||
            ('AS' + now.replace(/[^0-9]/g, '').slice(0, 8) + '-' + String(seq).padStart(3, '0'));
        dispute.status = 'processing';
        /* 举证沟通消息流：用户发起 + 平台自动受理回复（key 由页面 i18n 渲染） */
        dispute.messages = dispute.messages || [
            { role: 'user', time: now, content: dispute.desc || dispute.reason || '' },
            { role: 'platform', time: now, key: 'afm_auto_reply' }
        ];
        o.dispute = dispute;
        o.timeline.push({ status: 'refunding', time: now, desc: dispute.type || '' });
        this.save(f.list);
        return o;
    },
    /* 售后沟通：用户补充消息 + 平台模拟回复（对齐平台端举证沟通） */
    disputeMessage: function (orderNo, content) {
        var f = this._find(orderNo), o = f.o;
        if (!o || !o.dispute || !content) return null;
        var now = FY.utils.formatDate(new Date(), 'YYYY-MM-DD HH:mm');
        o.dispute.messages = o.dispute.messages || [];
        o.dispute.messages.push({ role: 'user', time: now, content: content });
        o.dispute.messages.push({ role: 'platform', time: now, key: 'afm_ack' });
        this.save(f.list);
        return o;
    },
    /* 售后服务中 → 已完成（撤销争议；售后单归档可追溯，不直接丢弃）
     * 兼容两种状态名：'dispute'（旧）/ 'refunding'（8 态，aftersale.html 写入） */
    withdrawDispute: function (orderNo) {
        var f = this._find(orderNo), o = f.o;
        if (!o || (o.status !== 'dispute' && o.status !== 'refunding')) return null;
        o.status = 'completed';
        o.disputeResolved = o.dispute || o.afterSale || null;   /* 归档本次售后单 */
        delete o.dispute; delete o.afterSale;
        o.timeline.push({ status: 'completed', time: FY.utils.formatDate(new Date(), 'YYYY-MM-DD HH:mm'), desc: 'withdraw' });
        this.save(f.list);
        return o;
    },
    _seed: function () {
        var now = Date.now(), D = 86400000;
        var t = function (daysAgo, hm) { return FY.utils.formatDate(now - daysAgo * D, 'YYYY-MM-DD ' + (hm || '10:24')); };
        /* 统一 8 态：pending / paid / fulfilling / fulfilled / completed / refunding / refunded / closed */
        return [
            {
                orderNo: 'FM20260908001', createTime: t(1, '09:12'), status: 'pending',
                items: [{ productId: 'P001', name: 'MLBB Diamonds', spec: '500+65 Diamonds', image: 'prod-game-mlbb', price: 9.99, qty: 1, currency: 'USD' }],
                amount: 9.99, discount: 0, payMethod: 'online', region: 'HK', email: 'demo@fulomax.com', phone: '',
                timeline: [{ status: 'pending', time: t(1, '09:12'), desc: '' }]
            },
            {
                orderNo: 'FM20260905002', createTime: t(4, '14:30'), status: 'paid', payTime: t(4, '14:32'), payMethod: 'balance',
                items: [{ productId: 'P001', name: 'MLBB Diamonds', spec: '500+65 Diamonds', image: 'prod-game-mlbb', price: 9.99, qty: 1, currency: 'USD' }],
                amount: 9.99, discount: 0, region: 'HK', email: 'demo@fulomax.com', phone: '',
                cardCodes: [{ name: 'MLBB Diamonds', spec: '500+65 Diamonds', codes: ['FM-K8PQ-2MZX-9WRT'] }],
                timeline: [{ status: 'pending', time: t(4, '14:30'), desc: '' }, { status: 'paid', time: t(4, '14:32'), desc: '' }]
            },
            {
                orderNo: 'FM20260903003', createTime: t(6, '20:05'), status: 'fulfilled', payTime: t(6, '20:06'), payMethod: 'online',
                items: [
                    { productId: 'P002', name: 'Free Fire Diamonds', spec: '530+53 Diamonds', image: 'prod-game-ff', price: 5.20, qty: 2, currency: 'USD' },
                    { productId: 'P009', name: 'Steam Wallet', spec: 'USD 10', image: 'prod-card-steam', price: 10.00, qty: 1, currency: 'USD' }
                ],
                amount: 20.40, discount: 0, region: 'HK', email: 'demo@fulomax.com', phone: '',
                cardCodes: [
                    { name: 'Free Fire Diamonds', spec: '530+53 Diamonds', codes: ['FM-AB12-CD34-EF56', 'FM-GH78-JK90-LM12'] },
                    { name: 'Steam Wallet', spec: 'USD 10', codes: ['FM-NP34-QR56-ST78'] }
                ],
                timeline: [{ status: 'pending', time: t(6, '20:05'), desc: '' }, { status: 'paid', time: t(6, '20:06'), desc: '' }, { status: 'fulfilled', time: t(6, '20:07'), desc: '' }]
            },
            {
                orderNo: 'FM20260901004', createTime: t(8, '11:48'), status: 'completed', payTime: t(8, '11:49'), payMethod: 'balance',
                items: [{ productId: 'P009', name: 'Steam Wallet', spec: 'USD 10', image: 'prod-card-steam', price: 10.00, qty: 1, currency: 'USD' }],
                amount: 10.00, discount: 0, region: 'HK', email: 'demo@fulomax.com', phone: '',
                cardCodes: [{ name: 'Steam Wallet', spec: 'USD 10', codes: ['FM-UV90-WX12-YZ34'] }],
                timeline: [{ status: 'pending', time: t(8, '11:48'), desc: '' }, { status: 'paid', time: t(8, '11:49'), desc: '' }, { status: 'fulfilled', time: t(8, '11:50'), desc: '' }, { status: 'completed', time: t(7, '09:00'), desc: '' }]
            },
            {
                orderNo: 'FM20260830005', createTime: t(10, '16:20'), status: 'closed',
                items: [{ productId: 'P010', name: 'Discord Nitro', spec: 'Nitro Monthly', image: 'prod-category-other', price: 9.99, qty: 1, currency: 'USD' }],
                amount: 9.99, discount: 0, region: 'HK', email: 'demo@fulomax.com', phone: '',
                timeline: [{ status: 'pending', time: t(10, '16:20'), desc: '' }, { status: 'closed', time: t(10, '16:50'), desc: '' }]
            },
            {
                orderNo: 'FM20260828006', createTime: t(12, '13:10'), status: 'refunded', payTime: t(12, '13:11'), payMethod: 'balance',
                items: [{ productId: 'P012', name: 'Hulu Gift Card', spec: 'USD 25', image: 'prod-category-video', price: 25.00, qty: 1, currency: 'USD' }],
                amount: 25.00, discount: 0, region: 'HK', email: 'demo@fulomax.com', phone: '',
                dispute: { disputeId: 'AS20260831-001', type: 'refund', reason: 'card_invalid', reasonLabel: '', reason2: 'Card code invalid', desc: 'Hulu gift card code shows "already redeemed" when entered.', evidence: 2, time: t(11, '10:00'), messages: [
                    { role: 'user', time: t(11, '10:00'), content: 'Hulu gift card code shows "already redeemed" when entered.' },
                    { role: 'platform', time: t(11, '12:00'), key: 'afm_auto_reply' },
                    { role: 'user', time: t(10, '09:30'), content: 'Screenshot of the error attached. Please check.' },
                    { role: 'platform', time: t(10, '15:00'), key: 'afm_ack' }
                ] },
                timeline: [
                    { status: 'pending', time: t(12, '13:10'), desc: '' }, { status: 'paid', time: t(12, '13:11'), desc: '' },
                    { status: 'fulfilled', time: t(12, '13:12'), desc: '' }, { status: 'completed', time: t(11, '09:00'), desc: '' },
                    { status: 'refunding', time: t(11, '10:00'), desc: 'refund' }, { status: 'refunded', time: t(9, '10:00'), desc: '' }
                ]
            },
            {
                orderNo: 'FM20260825007', createTime: t(15, '19:40'), status: 'refunded', payTime: t(15, '19:41'), payMethod: 'online',
                items: [{ productId: 'P006', name: 'Apple Card', spec: 'USD 10', image: 'prod-card-itunes', price: 10.00, qty: 1, currency: 'USD' }],
                amount: 10.00, discount: 0, region: 'HK', email: 'demo@fulomax.com', phone: '',
                dispute: { disputeId: 'AS20260829-001', type: 'code', reason: 'dup_charge', reason2: 'Duplicate charge', desc: 'Charged twice for the same Apple Card order.', evidence: 1, time: t(13, '09:20'), messages: [
                    { role: 'user', time: t(13, '09:20'), content: 'Charged twice for the same Apple Card order.' },
                    { role: 'platform', time: t(13, '11:00'), key: 'afm_auto_reply' }
                ] },
                timeline: [
                    { status: 'pending', time: t(15, '19:40'), desc: '' }, { status: 'paid', time: t(15, '19:41'), desc: '' },
                    { status: 'fulfilled', time: t(15, '19:42'), desc: '' }, { status: 'completed', time: t(14, '08:00'), desc: '' },
                    { status: 'refunding', time: t(13, '09:20'), desc: 'refund' }, { status: 'refunded', time: t(12, '18:00'), desc: '' }
                ]
            }
        ];
    }
};

/* ---------- 7. 反馈组件 ---------- */
FY.toast = {
    show: function (message, type, duration) {
        type = type || 'info';
        duration = duration || 2500;
        var container = document.getElementById('fxToastContainer');
        if (!container) {
            container = document.createElement('div');
            container.id = 'fxToastContainer';
            container.className = 'fx-toast-container';
            document.body.appendChild(container);
        }
        var toneMap = { success: 'success', error: 'error', warning: 'warning', info: 'info' };
        var toast = document.createElement('div');
        toast.className = 'fx-toast fx-toast--' + (toneMap[type] || 'info');
        var icons = { success: 'fa-circle-check', error: 'fa-circle-xmark', warning: 'fa-triangle-exclamation', info: 'fa-circle-info' };
        toast.innerHTML = '<i class="fa-solid ' + (icons[type] || icons.info) + '"></i><span></span>';
        toast.querySelector('span').textContent = message;
        container.appendChild(toast);
        setTimeout(function () {
            toast.classList.add('fx-toast--out');
            setTimeout(function () { toast.remove(); }, 260);
        }, duration);
    }
};
function showToast(message, type, duration) { FY.toast.show(message, type, duration); }

FY.confirm = {
    show: function (title, message, onConfirm, onCancel) {
        if (typeof message === 'function') { onCancel = onConfirm; onConfirm = message; message = title; title = FY.t('confirm_title'); }
        var overlay = document.createElement('div');
        overlay.className = 'fx-modal-overlay fx-confirm-overlay';
        overlay.id = 'fx-confirm-' + Date.now();
        overlay.innerHTML =
            '<div class="fx-modal fx-confirm" role="dialog" aria-modal="true">' +
            '  <div class="fx-confirm__title"></div>' +
            '  <div class="fx-confirm__body"></div>' +
            '  <div class="fx-confirm__actions">' +
            '    <button type="button" class="fx-btn fx-btn--ghost" data-act="cancel"></button>' +
            '    <button type="button" class="fx-btn fx-btn--primary" data-act="ok"></button>' +
            '  </div>' +
            '</div>';
        overlay.querySelector('.fx-confirm__title').textContent = title;
        overlay.querySelector('.fx-confirm__body').textContent = message;
        overlay.querySelector('[data-act="cancel"]').textContent = FY.t('cancel');
        overlay.querySelector('[data-act="ok"]').textContent = FY.t('ok');
        document.body.appendChild(overlay);
        document.body.classList.add('fx-lock');
        requestAnimationFrame(function () { overlay.classList.add('is-open'); });
        function close() {
            overlay.classList.remove('is-open');
            document.body.classList.remove('fx-lock');
            setTimeout(function () { overlay.remove(); }, 200);
        }
        overlay.querySelector('[data-act="ok"]').addEventListener('click', function () { close(); if (onConfirm) onConfirm(); });
        overlay.querySelector('[data-act="cancel"]').addEventListener('click', function () { close(); if (onCancel) onCancel(); });
        overlay.addEventListener('click', function (e) { if (e.target === overlay) { close(); if (onCancel) onCancel(); } });
    }
};

FY.modal = {
    open: function (modalId) {
        var overlay = document.getElementById(modalId);
        if (!overlay) return;
        overlay.style.display = 'flex';
        requestAnimationFrame(function () { overlay.classList.add('is-open'); });
        document.body.classList.add('fx-lock');
    },
    close: function (modalId) {
        var overlay = document.getElementById(modalId);
        if (!overlay) return;
        overlay.classList.remove('is-open');
        document.body.classList.remove('fx-lock');
        setTimeout(function () { overlay.style.display = 'none'; }, 200);
    }
};
function openModal(id) { FY.modal.open(id); }
function closeModal(id) { FY.modal.close(id); }

/* ---------- 7.1 商务合作申请 ----------
 * 页尾「商务合作 → 供应合作 / 商务代理 / 企业合作」弹窗；
 * 提交信息与平台端「商城运营 - 商务合作」的合作申请列表一致（序号 / 内容 / 类型）。
 */
FY.business = {
    types: ['供应合作', '商务代理', '企业合作'],
    openApply: function (type) {
        var overlay = document.getElementById('fxBizModal');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.className = 'fx-modal-overlay';
            overlay.id = 'fxBizModal';
            overlay.style.display = 'none';
            document.body.appendChild(overlay);
            overlay.addEventListener('click', function (e) {
                if (e.target === overlay || e.target.closest('[data-close]')) FY.modal.close('fxBizModal');
            });
        }
        overlay.innerHTML =
            '<div class="fx-modal" role="dialog" aria-modal="true">' +
            '  <div class="fx-modal__head">' +
            '    <div class="fx-modal__title" data-i18n="co_title">' + FY.t('co_title') + '</div>' +
            '    <button type="button" class="fx-modal__close" data-close aria-label="close"><i class="fa-solid fa-xmark"></i></button>' +
            '  </div>' +
            '  <div class="fx-modal__body">' +
            '    <p style="margin:0 0 16px;font-size:13px;color:var(--text-3);line-height:1.7" data-i18n="co_sub">' + FY.t('co_sub') + '</p>' +
            '    <div class="fx-field" style="margin-bottom:14px">' +
            '      <label class="fx-field__label" data-i18n="co_type">' + FY.t('co_type') + '</label>' +
            '      <div class="fx-select-wrap" style="width:100%"><select class="fx-input" id="fxBizType" style="width:100%">' +
            this.types.map(function (tp) {
                return '<option value="' + tp + '"' + (tp === type ? ' selected' : '') + '>' + tp + '</option>';
            }).join('') +
            '      </select></div>' +
            '    </div>' +
            '    <div class="fx-field" style="margin-bottom:14px">' +
            '      <label class="fx-field__label" for="fxBizCompany"><span data-i18n="co_company">' + FY.t('co_company') + '</span><em>*</em></label>' +
            '      <input class="fx-input" id="fxBizCompany" type="text" autocomplete="organization" placeholder="' + FY.t('co_company_ph') + '">' +
            '      <div class="fx-field__error" id="fxBizCompanyErr"></div>' +
            '    </div>' +
            '    <div class="fx-field" style="margin-bottom:14px">' +
            '      <label class="fx-field__label" for="fxBizName"><span data-i18n="co_contact_name">' + FY.t('co_contact_name') + '</span><em>*</em></label>' +
            '      <input class="fx-input" id="fxBizName" type="text" autocomplete="name" placeholder="' + FY.t('co_contact_name_ph') + '">' +
            '      <div class="fx-field__error" id="fxBizNameErr"></div>' +
            '    </div>' +
            '    <div class="fx-field" style="margin-bottom:14px">' +
            '      <label class="fx-field__label" for="fxBizWay"><span data-i18n="co_contact_way">' + FY.t('co_contact_way') + '</span><em>*</em></label>' +
            '      <input class="fx-input" id="fxBizWay" type="text" autocomplete="tel" placeholder="' + FY.t('co_contact_way_ph') + '">' +
            '      <div class="fx-field__error" id="fxBizWayErr"></div>' +
            '    </div>' +
            '    <div class="fx-field">' +
            '      <label class="fx-field__label" for="fxBizRemark" data-i18n="co_remark">' + FY.t('co_remark') + '</label>' +
            '      <textarea class="fx-input" id="fxBizRemark" rows="3" style="min-height:84px;resize:vertical;line-height:1.6"></textarea>' +
            '    </div>' +
            '  </div>' +
            '  <div class="fx-modal__foot">' +
            '    <button type="button" class="fx-btn fx-btn--ghost" data-close data-i18n="cancel">' + FY.t('cancel') + '</button>' +
            '    <button type="button" class="fx-btn fx-btn--primary" id="fxBizSubmit" data-i18n="co_submit">' + FY.t('co_submit') + '</button>' +
            '  </div>' +
            '</div>';
        FY.modal.open('fxBizModal');
        this.bindSubmit(overlay);
    },
    bindSubmit: function (overlay) {
        var btn = overlay.querySelector('#fxBizSubmit');
        if (!btn) return;
        btn.addEventListener('click', function () {
            var company = overlay.querySelector('#fxBizCompany');
            var name = overlay.querySelector('#fxBizName');
            var way = overlay.querySelector('#fxBizWay');
            var err1 = overlay.querySelector('#fxBizCompanyErr');
            var err2 = overlay.querySelector('#fxBizNameErr');
            var err3 = overlay.querySelector('#fxBizWayErr');
            err1.textContent = err2.textContent = err3.textContent = '';
            var ok = true;
            if (!company.value.trim()) { err1.textContent = FY.t('co_required_company'); ok = false; }
            if (!name.value.trim()) { err2.textContent = FY.t('co_required_name'); ok = false; }
            var wayVal = way.value.trim();
            if (!wayVal) {
                err3.textContent = FY.t('co_required_way'); ok = false;
            } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(wayVal) && !/^[+()\-\s\d]{6,20}$/.test(wayVal)) {
                err3.textContent = FY.t('co_required_way_invalid'); ok = false;
            }
            if (!ok) { err1.scrollIntoView({ block: 'nearest' }); return; }
            /* 原型：提交后信息进入平台端「商城运营 - 商务合作」列表 */
            var record = {
                id: 'AP' + Date.now().toString().slice(-8),
                type: overlay.querySelector('#fxBizType').value,
                company: company.value.trim(),
                contact: name.value.trim(),
                way: wayVal,
                remark: overlay.querySelector('#fxBizRemark').value.trim(),
                time: FY.utils.formatDate(Date.now(), 'YYYY-MM-DD HH:mm'),
                status: 'pending'
            };
            try {
                var buf = FY.store.get('fulomax_biz_applications', []);
                buf.push(record);
                FY.store.set('fulomax_biz_applications', buf);
            } catch (e) { /* 原型环境忽略持久化失败 */ }
            overlay.querySelector('#fxBizRemark').value = '';
            FY.modal.close('fxBizModal');
            FY.toast.show(FY.t('co_submitted'), 'success');
        });
    }
};

/* ---------- 8. 收藏 / 搜索历史 ---------- */
FY.favorite = {
    _key: 'fulomax_favorites',
    list: function () { return FY.store.get(this._key, []); },
    isFavorited: function (id) { return this.list().indexOf(id) >= 0; },
    toggle: function (id) {
        var favs = this.list(), idx = favs.indexOf(id);
        if (idx >= 0) { favs.splice(idx, 1); FY.toast.show(FY.t('fav_removed'), 'info'); }
        else { favs.push(id); FY.toast.show(FY.t('fav_added'), 'success'); }
        FY.store.set(this._key, favs);
        return idx < 0;
    }
};

/* ---------- 8.1 浏览足迹（独立于搜索历史；原型仅 localStorage 模拟，无云同步） ---------- */
FY.history = {
    _key: 'fulomax_history',
    _max: 50,
    add: function (id) {
        if (!id) return;
        var list = this.list().filter(function (h) { return h.id !== id; });
        list.unshift({ id: id, t: Date.now() });
        if (list.length > this._max) list = list.slice(0, this._max);
        FY.store.set(this._key, list);
    },
    list: function () { return FY.store.get(this._key, []); },
    remove: function (id) {
        FY.store.set(this._key, this.list().filter(function (h) { return h.id !== id; }));
    },
    clear: function () { FY.store.remove(this._key); },
    count: function () { return this.list().length; }
};

/* ---------- 8.2 商品解析（跨地区目录优先 → 平台主数据兜底 → 无则 null） ---------- */
FY.product = {
    resolve: function (id) {
        if (!id) return null;
        var found = (typeof findRegionProduct === 'function') ? findRegionProduct(id) : null;
        if (found && found.product) {
            var it = found.product;
            return {
                id: it.id, name: it.name, brand: it.brand,
                price: it.price, currency: it.currency,
                cat: it.cat || 'other', desc: it.desc,
                face: it.face, grad: it.grad, faceColor: it.faceColor,
                section: found.section, regionCode: found.region
            };
        }
        if (typeof findPlatformProduct === 'function') {
            var pp = findPlatformProduct(id);
            if (pp) {
                return {
                    id: pp.id, name: pp.name, brand: pp.brandName || pp.brand || '',
                    price: pp.price || (pp.skus && pp.skus[0] ? pp.skus[0].price : ''),
                    currency: 'USD', cat: 'other',
                    desc: pp.brandCopy ? pp.brandCopy.marketing : '',
                    section: pp.category || 'other', regionCode: '', platform: true
                };
            }
        }
        return null;
    }
};

FY.search = {
    _key: 'fulomax_search_history',
    addHistory: function (q) {
        if (!q || !q.trim()) return;
        q = q.trim();
        var list = this.getHistory().filter(function (h) { return h !== q; });
        list.unshift(q);
        FY.store.set(this._key, list.slice(0, 10));
    },
    getHistory: function () { return FY.store.get(this._key, []); },
    clearHistory: function () { FY.store.remove(this._key); },
    hot: ['Mobile Legends', 'PUBG UC', 'Netflix', 'Genshin Impact', 'Steam Gift Card', 'Google Play', 'Spotify', 'Free Fire']
};

/* ---------- 9. 外壳：侧边栏 / 顶栏 / 底栏 / 地区语言弹窗 ---------- */
FY.shell = {
    /* 页面通过 body[data-page] 标识；login/register 用 data-standalone 跳过注入 */
    boot: function () {
        FY.i18n.init();
        /* 多租户：解析当前商户/站点并回写 sessionStorage（须最早执行） */
        FY.tenant.sync();
        if (document.body.hasAttribute('data-standalone')) return;
        document.body.classList.add('fx-shell');
        if (FY.store.raw('fulomax_sidebar') === 'collapsed') document.body.classList.add('fx-sidebar-collapsed');
        this.renderSidebar();
        this.renderTopbar();
        this.renderSiteBanner();
        this.renderFooter();
        this.renderRegionModal();
        this.renderTabbar();
        this.bindTopbarEvents();
        this.bindSearchEvents();
        document.addEventListener('fy:regionchange', function () {
            var badge = document.getElementById('fxRegionBadge');
            if (badge) {
                var r = FY.region.getCurrent();
                badge.textContent = r.code;
                badge.previousElementSibling && (badge.previousElementSibling.textContent = r.flag);
            }
        });
    },
    navItems: function () {
        return [
            { key: 'index', href: 'index.html', i18n: 'nav_home' },
            { key: 'products', href: 'products.html', i18n: 'nav_products' },
            { key: 'coupons', href: 'coupons.html', i18n: 'nav_coupons' }
        ];
    },
    /* 当前页 → 边栏高亮 key（v4：home / shop / orders / wallet / favorites / history / coupons / invite / mine / help / service） */
    sidebarActive: function () {
        var page = document.body.getAttribute('data-page') || '';
        var map = {
            index: 'home', products: 'shop', 'product-detail': 'shop',
            'order-confirm': 'shop', 'payment-processing': 'shop', 'payment-result': 'shop',
            coupons: 'coupons', orders: 'orders', 'order-detail': 'orders',
            balance: 'wallet', aftersale: 'aftersale', profile: 'mine', 'customer-service': 'service',
            invite: 'invite',
            'agent-apply': 'mine', 'agent-center': 'mine',
            'agent-commission': 'mine', 'agent-orders': 'mine', 'agent-promote': 'mine',
            'supplier-shop': 'shop',
            'favorites': 'favorites', 'footprint': 'history', 'help': 'help',
            agreement: '', privacy: ''
        };
        return map[page] !== undefined ? map[page] : '';
    },
    renderSidebar: function () {
        var active = this.sidebarActive();
        var login = FY.auth.isLogin();
        var collapsedGroups = FY.store.get('fulomax_sidebar_groups', {});
        function link(key, href, icon, i18n) {
            return '<a class="fx-sidebar__link' + (active === key ? ' is-active' : '') + '" href="' + href + '" data-tip="' + FY.t(i18n) + '">' +
                '<i class="fa-solid ' + icon + ' fx-sidebar__icon"></i>' +
                '<span class="fx-sidebar__label" data-i18n="' + i18n + '">' + FY.t(i18n) + '</span></a>';
        }
        /* 可折叠分组卡片：组头（图标+标题+箭头）+ 子项 */
        function groupCard(key, headIcon, headI18n, linksHtml) {
            var isCollapsed = collapsedGroups[key] === 'collapsed';
            return '<div class="fx-sidebar__card' + (isCollapsed ? ' is-folded' : '') + '" data-group="' + key + '">' +
                '<button type="button" class="fx-sidebar__card-head" data-group-toggle="' + key + '" aria-expanded="' + (!isCollapsed) + '">' +
                '  <i class="fa-solid ' + headIcon + ' fx-sidebar__icon"></i>' +
                '  <span class="fx-sidebar__label" data-i18n="' + headI18n + '">' + FY.t(headI18n) + '</span>' +
                '  <i class="fa-solid fa-chevron-up fx-sidebar__chevron"></i>' +
                '</button>' +
                '<div class="fx-sidebar__card-body">' + linksHtml + '</div>' +
                '</div>';
        }

        var shopLinks = link('giftcard', 'products.html?cat=giftcard', 'fa-gift', 'sb_giftcard') +
            link('subscription', 'products.html?cat=epin', 'fa-tag', 'sb_subscription') +
            link('game', 'products.html?cat=game', 'fa-gamepad', 'sb_game');

        var mineLinks;
        if (login) {
            mineLinks = link('orders', 'orders.html', 'fa-file-lines', 'menu_orders') +
                link('wallet', 'balance.html', 'fa-wallet', 'menu_wallet') +
                link('aftersale', 'aftersale.html', 'fa-handshake-angle', 'menu_aftersale') +
                link('favorites', 'favorites.html', 'fa-heart', 'menu_favorites') +
                link('history', 'footprint.html', 'fa-clock-rotate-left', 'menu_history') +
                link('coupons', 'coupons.html', 'fa-ticket', 'nav_coupons') +
                link('invite', 'invite.html', 'fa-gift', 'nav_invite');
        } else {
            mineLinks = link('login', 'login.html', 'fa-right-to-bracket', 'login') +
                link('register', 'register.html', 'fa-user-plus', 'register');
        }

        var html =
            '<div class="fx-sidebar__brand">' +
            '  <a href="index.html" class="fx-sidebar__logo">' +
            '    <img class="fx-sidebar__logo-mark" src="assets/logo.png" alt="FuloMax"><span class="fx-sidebar__wordmark">FuloMax</span></a>' +
            '</div>' +
            '<nav class="fx-sidebar__nav">' +
            /* 首页独立项（金色渐变激活态） */
            '  <div class="fx-sidebar__home">' +
            link('home', 'index.html', 'fa-house', 'nav_home') +
            '  </div>' +
            /* 组 1：全部商品（可折叠） */
            groupCard('shop', 'fa-th-large', 'nav_products', shopLinks) +
            /* 组 2：我的（可折叠） */
            groupCard('mine', 'fa-user', 'nav_group_mine', mineLinks) +
            /* 组 3：帮助中心 + 客服服务 */
            '  <div class="fx-sidebar__card">' +
            '    <div class="fx-sidebar__card-body">' +
            link('help', 'help.html', 'fa-circle-question', 'sb_help') +
            link('service', 'customer-service.html', 'fa-headset', 'menu_service') +
            '    </div>' +
            '  </div>' +
            '</nav>' +
            '<div class="fx-sidebar__foot">' +
            '  <a href="javascript:void(0)" class="fx-sidebar__app" id="fxAppCard">' +
            '    <img class="fx-sidebar__app-logo" src="assets/logo.png" alt="">' +
            '    <span class="fx-sidebar__app-text"><b data-i18n="sb_app">' + FY.t('sb_app') + '</b></span>' +
            '    <i class="fa-solid fa-download"></i>' +
            '  </a>' +
            '  <button type="button" class="fx-sidebar__collapse" id="fxSidebarToggle" aria-label="toggle sidebar">' +
            '    <i class="fa-solid fa-angles-left"></i><span data-i18n="sidebar_collapse">' + FY.t('sidebar_collapse') + '</span></button>' +
            '</div>';

        var sidebar = document.getElementById('fxSidebar');
        if (!sidebar) {
            sidebar = document.createElement('aside');
            sidebar.id = 'fxSidebar';
            sidebar.className = 'fx-sidebar';
            document.body.insertBefore(sidebar, document.body.firstChild);
            var scrim = document.createElement('div');
            scrim.id = 'fxSidebarScrim';
            scrim.className = 'fx-sidebar-scrim';
            document.body.appendChild(scrim);
        }
        sidebar.innerHTML = html;
    },
    toggleGroup: function (key) {
        var card = document.querySelector('.fx-sidebar__card[data-group="' + key + '"]');
        if (!card) return;
        var folded = card.classList.toggle('is-folded');
        card.querySelector('.fx-sidebar__card-head').setAttribute('aria-expanded', String(!folded));
        var state = FY.store.get('fulomax_sidebar_groups', {});
        state[key] = folded ? 'collapsed' : 'expanded';
        FY.store.set('fulomax_sidebar_groups', state);
    },
    toggleSidebar: function () {
        var collapsed = document.body.classList.toggle('fx-sidebar-collapsed');
        FY.store.setRaw('fulomax_sidebar', collapsed ? 'collapsed' : 'expanded');
    },
    renderTopbar: function () {
        var page = document.body.getAttribute('data-page') || '';
        var activeMap = {
            index: 'index', products: 'products', 'product-detail': 'products',
            'order-confirm': 'products', 'payment-processing': 'products', 'payment-result': 'products',
            coupons: 'coupons'
        };
        var active = activeMap[page] || '';
        /* 侧栏已有品牌 + 三组导航（商城/账户/支持），顶栏不再重复 logo 与横向 nav */
        var nav = '';

        var right = '';
        /* 1) 搜索（收起：图标按钮；展开：输入框 + 历史/热门下拉） */
        right += '<div class="fx-topbar__search" id="fxTopbarSearch">' +
            '<button type="button" class="fx-topbar__icon-btn fx-topbar__search-toggle" id="fxSearchToggle" aria-label="search"><i class="fa-solid fa-magnifying-glass"></i></button>' +
            '<form class="fx-topbar__search-form" id="fxSearchForm" role="search" action="products.html" method="get">' +
            '  <i class="fa-solid fa-magnifying-glass fx-topbar__search-icon"></i>' +
            '  <input type="text" name="q" class="fx-topbar__search-input" id="fxSearchInput" placeholder="' + FY.t('search_ph') + '" autocomplete="off">' +
            '  <input type="hidden" name="focus" value="search">' +
            '  <button type="button" class="fx-topbar__search-close" id="fxSearchClose" aria-label="close"><i class="fa-solid fa-xmark"></i></button>' +
            '</form>' +
            '<div class="fx-topbar__search-panel" id="fxSearchPanel"></div>' +
            '</div>';
        var r = FY.region.getCurrent();
        right += '<button type="button" class="fx-topbar__icon-btn fx-topbar__region" id="fxRegionBtn" aria-label="region">' +
            '<span class="fx-topbar__flag">' + r.flag + '</span><span class="fx-topbar__region-code" id="fxRegionBadge">' + r.code + '</span></button>';

        /* 2026-11-06 通知域改造：消费端补齐顶栏铃铛（未登录也可查看系统公告），角标与通知中台同源 */
        right += '<a class="fx-topbar__icon-btn fx-topbar__notify" href="notification.html" aria-label="notifications" style="position:relative;text-decoration:none;">' +
            '<i class="fa-regular fa-bell"></i><span id="fxNotifyBadge" style="position:absolute;top:2px;right:2px;min-width:16px;height:16px;padding:0 3px;border-radius:8px;background:var(--danger,#ff5c5c);color:#fff;font-size:10px;line-height:16px;text-align:center;display:none;">0</span></a>';
        if (FY.auth.isLogin()) {
            right += '<a class="fx-topbar__balance" href="balance.html" title="' + FY.t('wallet') + '">' +
                '<i class="fa-solid fa-wallet"></i><span id="fxTopbarBalance">' + FY.tenant.money(FY.wallet.balance()) + '</span></a>';
            var u = FY.auth.user() || { nickname: 'Demo' };
            right += '<div class="fx-user-menu">' +
                '<button type="button" class="fx-topbar__avatar" id="fxUserBtn" aria-label="user menu">' + FY.utils.escapeHtml((u.nickname || 'D').charAt(0).toUpperCase()) + '</button>' +
                '<div class="fx-user-menu__panel" id="fxUserPanel">' +
                '  <div class="fx-user-menu__head"><div class="fx-user-menu__name">' + FY.utils.escapeHtml(u.nickname || 'Demo User') + '</div><div class="fx-user-menu__email">' + FY.utils.escapeHtml(u.email || 'demo@fulomax.com') + '</div></div>' +
                '  <a href="profile.html"><i class="fa-solid fa-user"></i>' + FY.t('menu_profile') + '</a>' +
                '  <a href="notification.html"><i class="fa-regular fa-bell"></i>消息通知</a>' +
                '  <a href="orders.html"><i class="fa-solid fa-bag-shopping"></i>' + FY.t('menu_orders') + '</a>' +
                '  <a href="balance.html"><i class="fa-solid fa-wallet"></i>' + FY.t('menu_wallet') + '</a>' +
                '  <a href="coupons.html"><i class="fa-solid fa-ticket"></i>' + FY.t('menu_coupons') + '</a>' +
                '  <a href="customer-service.html"><i class="fa-solid fa-headset"></i>' + FY.t('menu_service') + '</a>' +
                '  <div class="fx-user-menu__divider"></div>' +
                '  <a href="javascript:void(0)" id="fxLogoutBtn" class="is-danger"><i class="fa-solid fa-right-from-bracket"></i>' + FY.t('logout') + '</a>' +
                '</div></div>';
        } else {
            right += '<div class="fx-topbar__auth">' +
                '<a class="fx-btn fx-btn--tonal fx-btn--sm" href="login.html">' + FY.t('login') + '</a>' +
                '<a class="fx-btn fx-btn--primary fx-btn--sm" href="register.html">' + FY.t('register') + '</a></div>';
        }
        var topbar = document.getElementById('fxTopbar');
        if (!topbar) {
            topbar = document.createElement('header');
            topbar.id = 'fxTopbar';
            topbar.className = 'fx-topbar';
            document.body.insertBefore(topbar, document.body.firstChild);
        }
        topbar.innerHTML =
            '<div class="fx-topbar__inner">' +
            '  <div class="fx-topbar__left">' +
            '    <button type="button" class="fx-topbar__burger" id="fxBurger" aria-label="menu"><i class="fa-solid fa-bars"></i></button>' +
            '    <a class="fx-topbar__logo--mobile" href="index.html">' +
            '      <img src="assets/logo.png" alt="FuloMax">' +
            '      <span>FuloMax</span>' +
            '    </a>' +
            '  </div>' +
            '  <div class="fx-topbar__right">' + right + '</div>' +
            '</div>';
        fySyncNotifyBadge();
    },
    /* 站点状态提示条：闭店站点不可下单（BR-07）；未创建商城时提示 */
    renderSiteBanner: function () {
        var old = document.getElementById('fxSiteBanner');
        if (old) old.remove();
        var site = FY.tenant.currentSite();
        var msg = '';
        if (!site) {
            msg = '⚠️ 当前商户尚未创建商城站点，数据展示为空。';
        } else if (site.status === 'closed') {
            msg = '🔒 当前商城「' + FY.utils.escapeHtml(site.name) + '」已闭店，暂不可下单，仅可浏览。';
        }
        if (!msg) return;
        var bar = document.createElement('div');
        bar.id = 'fxSiteBanner';
        bar.className = 'fy-site-banner' + (site && site.status === 'closed' ? ' is-closed' : '');
        bar.textContent = msg;
        var topbar = document.getElementById('fxTopbar');
        if (topbar && topbar.parentNode) topbar.parentNode.insertBefore(bar, topbar.nextSibling);
        else document.body.insertBefore(bar, document.body.firstChild);
    },
    renderFooter: function () {
        if (document.getElementById('fxFooter')) return;
        var footer = document.createElement('footer');
        footer.id = 'fxFooter';
        footer.className = 'fx-footer';
        footer.innerHTML =
            '<div class="fx-footer__inner">' +
            '  <div class="fx-footer__brand">' +
            '    <div class="fx-topbar__logo"><img class="fx-topbar__logo-mark" src="assets/logo.png" alt="FuloMax"><span class="fx-topbar__logo-text">FuloMax</span></div>' +
            '    <p data-i18n="footer_slogan">' + FY.t('footer_slogan') + '</p>' +
            '  </div>' +
            '  <div class="fx-footer__cols">' +
            '    <div class="fx-footer__col"><h4 data-i18n="footer_shop">' + FY.t('footer_shop') + '</h4>' +
            '      <a href="index.html" data-i18n="footer_home">' + FY.t('footer_home') + '</a>' +
            '      <a href="products.html" data-i18n="footer_products">' + FY.t('footer_products') + '</a>' +
            '      <a href="coupons.html" data-i18n="footer_coupons">' + FY.t('footer_coupons') + '</a></div>' +
            '    <div class="fx-footer__col"><h4 data-i18n="footer_account">' + FY.t('footer_account') + '</h4>' +
            '      <a href="orders.html" data-i18n="footer_orders">' + FY.t('footer_orders') + '</a>' +
            '      <a href="balance.html" data-i18n="footer_wallet2">' + FY.t('footer_wallet2') + '</a>' +
            '      <a href="profile.html" data-i18n="footer_profile">' + FY.t('footer_profile') + '</a></div>' +
            /* 商务合作独立成列（三端入口 → 弹窗申请 → 平台端「商务合作」） */
            '    <div class="fx-footer__col"><h4 data-i18n="footer_business">' + FY.t('footer_business') + '</h4>' +
            '      <a href="javascript:void(0)" onclick="FY.business.openApply(\'供应合作\')" data-i18n="footer_business_supply">' + FY.t('footer_business_supply') + '</a>' +
            '      <a href="javascript:void(0)" onclick="FY.business.openApply(\'商务代理\')" data-i18n="footer_business_agent">' + FY.t('footer_business_agent') + '</a>' +
            '      <a href="javascript:void(0)" onclick="FY.business.openApply(\'企业合作\')" data-i18n="footer_business_enterprise">' + FY.t('footer_business_enterprise') + '</a></div>' +
            '    <div class="fx-footer__col"><h4 data-i18n="footer_contact">' + FY.t('footer_contact') + '</h4>' +
            '      <a href="mailto:' + FY.pf('contactEmail', 'support@fulomax.com') + '" data-i18n="footer_email">' + FY.t('footer_email') + '</a>' +
            '      <a href="' + FY.pf('socialFacebook', 'https://www.facebook.com/') + '" target="_blank" rel="noopener" data-i18n="footer_facebook">' + FY.t('footer_facebook') + '</a>' +
            '      <a href="' + FY.pf('socialTelegram', 'https://t.me/') + '" target="_blank" rel="noopener" data-i18n="footer_telegram">' + FY.t('footer_telegram') + '</a>' +
            '      <a href="' + FY.pf('socialX', 'https://x.com/') + '" target="_blank" rel="noopener" data-i18n="footer_twitter">' + FY.t('footer_twitter') + '</a></div>' +
            '    <div class="fx-footer__col"><h4 data-i18n="footer_support">' + FY.t('footer_support') + '</h4>' +
            '      <a href="customer-service.html" data-i18n="footer_service">' + FY.t('footer_service') + '</a></div>' +
            '    <div class="fx-footer__col"><h4 data-i18n="footer_legal">' + FY.t('footer_legal') + '</h4>' +
            '      <a href="agreement.html" data-i18n="footer_agreement">' + FY.t('footer_agreement') + '</a>' +
            '      <a href="privacy.html" data-i18n="footer_privacy">' + FY.t('footer_privacy') + '</a></div>' +
            '  </div>' +
            '</div>' +
            '<div class="fx-footer__bar">' +
            '  <div class="fx-footer__links">' +
            '    <a href="blog.html" data-i18n="footer_blog">' + FY.t('footer_blog') + '</a>' +
            '    <a href="sitemap.html" data-i18n="footer_sitemap">' + FY.t('footer_sitemap') + '</a>' +
            '  </div>' +
            '  <span data-i18n="footer_copyright">' + FY.t('footer_copyright') + '</span></div>';
        document.body.appendChild(footer);
    },
    /* 底部 Tab Bar（≤768px 显示，5 项主入口）。
     * 与侧栏一致用 data-page 驱动 is-active 高亮；
     * 沉浸式页面（login / register / 订单支付流程 / 法务）不渲染。 */
    tabbarActive: function () {
        var page = document.body.getAttribute('data-page') || '';
        var map = {
            index: 'index', products: 'products', 'product-detail': 'products',
            'order-confirm': 'products', 'payment-processing': 'products', 'payment-result': 'products',
            orders: 'orders', 'order-detail': 'orders', aftersale: 'orders',
            balance: 'profile', coupons: 'profile', profile: 'profile', 'customer-service': 'profile', invite: 'profile'
        };
        return map[page] || '';
    },
    renderTabbar: function () {
        var old = document.getElementById('fxTabbar');
        if (old) old.remove();
        var page = document.body.getAttribute('data-page') || '';
        var HIDDEN = { login: 1, register: 1, 'order-confirm': 1, 'payment-processing': 1, 'payment-result': 1, agreement: 1, privacy: 1 };
        if (HIDDEN[page]) return;
        var active = this.tabbarActive();
        var items = [
            { key: 'index',    href: 'index.html',     icon: 'fa-house',      i18n: 'nav_home' },
            { key: 'products', href: 'products.html',  icon: 'fa-grip',       i18n: 'nav_products' },
            { key: 'orders',   href: 'orders.html',    icon: 'fa-file-lines', i18n: 'menu_orders' },
            { key: 'profile',  href: 'profile.html',   icon: 'fa-user',       i18n: 'menu_profile' }
        ];
        var html = items.map(function (it) {
            return '<a class="fx-tabbar__item' + (active === it.key ? ' is-active' : '') + '" href="' + it.href + '" data-tab="' + it.key + '">' +
                '<i class="fa-solid ' + it.icon + '"></i>' +
                '<span>' + FY.t(it.i18n) + '</span>' +
                '</a>';
        }).join('');
        var tabbar = document.createElement('nav');
        tabbar.id = 'fxTabbar';
        tabbar.className = 'fx-tabbar';
        tabbar.setAttribute('aria-label', 'primary');
        tabbar.innerHTML = html;
        document.body.appendChild(tabbar);
    },
    renderRegionModal: function () {
        if (document.getElementById('fxRegionModal')) return;
        var overlay = document.createElement('div');
        overlay.id = 'fxRegionModal';
        overlay.className = 'fx-modal-overlay';
        overlay.style.display = 'none';
        var lang = FY.i18n.getCurrent();
        var regionBtns = FY.region.list.map(function (item) {
            return '<button type="button" class="fx-region-item' + (item.code === FY.region.getCurrent().code ? ' is-active' : '') + '" data-region="' + item.code + '">' +
                '<span class="fx-region-item__flag">' + item.flag + '</span>' +
                '<span class="fx-region-item__name">' + item.name[lang] + '</span>' +
                '<span class="fx-region-item__cur">' + item.currency + '</span></button>';
        }).join('');
        var langs = [
            { code: 'zh', label: '简体中文', sub: 'Chinese' },
            { code: 'en', label: 'English', sub: '英语' },
            { code: 'ja', label: '日本語', sub: '日语' }
        ];
        var langBtns = langs.map(function (l) {
            return '<button type="button" class="fx-region-item' + (l.code === lang ? ' is-active' : '') + '" data-lang="' + l.code + '">' +
                '<span class="fx-region-item__flag">🌐</span>' +
                '<span class="fx-region-item__name">' + l.label + '</span>' +
                '<span class="fx-region-item__cur">' + l.sub + '</span></button>';
        }).join('');
        overlay.innerHTML =
            '<div class="fx-modal fx-region-modal" role="dialog" aria-modal="true">' +
            '  <div class="fx-modal__head">' +
            '    <div class="fx-region-tabs">' +
            '      <button type="button" class="fx-region-tab is-active" data-tab="region" data-i18n="region_tab">' + FY.t('region_tab') + '</button>' +
            '      <button type="button" class="fx-region-tab" data-tab="language" data-i18n="lang_tab">' + FY.t('lang_tab') + '</button>' +
            '    </div>' +
            '    <button type="button" class="fx-modal__close" data-close aria-label="close"><i class="fa-solid fa-xmark"></i></button>' +
            '  </div>' +
            '  <div class="fx-region-panel" data-panel="region"><div class="fx-region-grid">' + regionBtns + '</div></div>' +
            '  <div class="fx-region-panel" data-panel="language" style="display:none"><div class="fx-region-grid">' + langBtns + '</div></div>' +
            '</div>';
        document.body.appendChild(overlay);
    },
    bindTopbarEvents: function () {
        var self = this;
        document.addEventListener('click', function (e) {
            /* 用户菜单开合 */
            var userBtn = e.target.closest('#fxUserBtn');
            if (userBtn) {
                var panel = document.getElementById('fxUserPanel');
                if (panel) panel.classList.toggle('is-open');
                e.stopPropagation();
                return;
            }
            if (!e.target.closest('.fx-user-menu')) {
                var openPanel = document.querySelector('.fx-user-menu__panel.is-open');
                if (openPanel) openPanel.classList.remove('is-open');
            }
            /* 退出登录 */
            if (e.target.closest('#fxLogoutBtn')) { FY.auth.logout(); return; }
            /* 侧栏收起/展开 */
            if (e.target.closest('#fxSidebarToggle')) { self.toggleSidebar(); return; }
            /* 侧栏分组折叠 */
            var groupToggle = e.target.closest('[data-group-toggle]');
            if (groupToggle) { self.toggleGroup(groupToggle.getAttribute('data-group-toggle')); return; }
            /* 安装 App 卡（原型：toast 提示） */
            if (e.target.closest('#fxAppCard')) { FY.toast.show(FY.t('sb_app_soon'), 'info'); return; }
            /* 移动端抽屉 */
            if (e.target.closest('#fxBurger')) {
                var sb = document.getElementById('fxSidebar');
                var sc = document.getElementById('fxSidebarScrim');
                if (sb) sb.classList.add('is-open');
                if (sc) sc.classList.add('is-open');
                return;
            }
            if (e.target.closest('#fxSidebarScrim')) {
                var sb2 = document.getElementById('fxSidebar');
                e.target.classList.remove('is-open');
                if (sb2) sb2.classList.remove('is-open');
                return;
            }
            /* 移动端点击导航后收起抽屉 */
            if (e.target.closest('.fx-sidebar__link') && window.innerWidth <= 768) {
                var sb3 = document.getElementById('fxSidebar');
                var sc3 = document.getElementById('fxSidebarScrim');
                if (sb3) sb3.classList.remove('is-open');
                if (sc3) sc3.classList.remove('is-open');
            }
            /* 地区弹窗 */
            if (e.target.closest('#fxRegionBtn')) { FY.modal.open('fxRegionModal'); return; }
            var overlay = e.target.closest('#fxRegionModal');
            if (overlay) {
                if (e.target === overlay || e.target.closest('[data-close]')) { FY.modal.close('fxRegionModal'); return; }
                var tab = e.target.closest('.fx-region-tab');
                if (tab) {
                    overlay.querySelectorAll('.fx-region-tab').forEach(function (b) { b.classList.remove('is-active'); });
                    tab.classList.add('is-active');
                    overlay.querySelectorAll('.fx-region-panel').forEach(function (p) {
                        p.style.display = p.getAttribute('data-panel') === tab.getAttribute('data-tab') ? '' : 'none';
                    });
                    return;
                }
                var regionItem = e.target.closest('[data-region]');
                if (regionItem) {
                    FY.region.set(regionItem.getAttribute('data-region'));
                    FY.modal.close('fxRegionModal');
                    return;
                }
                var langItem = e.target.closest('[data-lang]');
                if (langItem) {
                    FY.i18n.set(langItem.getAttribute('data-lang'));
                    FY.modal.close('fxRegionModal');
                    self.renderRegionModalRefresh();
                    return;
                }
            }
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                document.querySelectorAll('.fx-modal-overlay.is-open').forEach(function (ov) {
                    FY.modal.close(ov.id);
                });
                var confirmEl = document.querySelector('[id^="fx-confirm-"]');
                if (confirmEl) confirmEl.remove();
                document.body.classList.remove('fx-lock');
            }
        });
    },
    renderRegionModalRefresh: function () {
        var m = document.getElementById('fxRegionModal');
        if (m) m.remove();
        this.renderRegionModal();
    },

    /* ---------- 顶栏搜索：展开/收起/历史/热门 ---------- */
    bindSearchEvents: function () {
        var self = this;
        document.addEventListener('click', function (e) {
            if (e.target.closest('#fxSearchToggle')) { self.toggleSearch(true); return; }
            if (e.target.closest('#fxSearchClose')) { self.closeSearch(); return; }
            if (!document.body.classList.contains('fx-search-open')) return;
            if (e.target.closest('.fx-topbar__search')) return;
            self.closeSearch();
        });
        var form = document.getElementById('fxSearchForm');
        if (form) {
            form.addEventListener('submit', function (e) {
                e.preventDefault();
                var inp = document.getElementById('fxSearchInput');
                var q = (inp && inp.value || '').trim();
                if (!q) return;
                FY.search.addHistory(q);
                window.location.href = 'products.html?q=' + encodeURIComponent(q) + '&focus=search';
            });
        }
        var input = document.getElementById('fxSearchInput');
        if (input) {
            input.addEventListener('focus', function () {
                if (!input.value.trim()) self.renderSearchPanel('');
                document.body.classList.add('fx-search-open');
            });
            input.addEventListener('input', function () { self.renderSearchPanel(input.value); });
        }
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && document.body.classList.contains('fx-search-open')) {
                self.closeSearch();
            }
        });
        var panel = document.getElementById('fxSearchPanel');
        if (panel) {
            panel.addEventListener('click', function (e) {
                if (e.target.closest('[data-clear-history]')) {
                    FY.search.clearHistory();
                    self.renderSearchPanel('');
                    return;
                }
                var item = e.target.closest('[data-search-term]');
                if (item) {
                    var t = item.getAttribute('data-search-term');
                    var inp2 = document.getElementById('fxSearchInput');
                    if (inp2) inp2.value = t;
                    FY.search.addHistory(t);
                    window.location.href = 'products.html?q=' + encodeURIComponent(t) + '&focus=search';
                }
            });
        }
    },
    openSearch: function (focusInput) {
        document.body.classList.add('fx-search-open');
        var input = document.getElementById('fxSearchInput');
        if (input && focusInput !== false) setTimeout(function () { input.focus(); }, 30);
        this.renderSearchPanel(input && input.value || '');
    },
    closeSearch: function () {
        document.body.classList.remove('fx-search-open');
    },
    toggleSearch: function (open) {
        if (open) this.openSearch(); else this.closeSearch();
    },
    renderSearchPanel: function (q) {
        var panel = document.getElementById('fxSearchPanel');
        if (!panel) return;
        q = (q || '').trim();
        var history = FY.search.getHistory();
        var hot = FY.search.hot || [];
        var html = '';
        if (q) {
            html += '<div class="fx-search-panel__hint"><i class="fa-solid fa-arrow-right"></i><span>' + FY.t('search_quick') + '</span><b>' + FY.utils.escapeHtml(q) + '</b></div>';
            var match = history.filter(function (h) { return h.toLowerCase().indexOf(q.toLowerCase()) >= 0; }).slice(0, 5);
            if (match.length) {
                html += '<div class="fx-search-panel__section"><div class="fx-search-panel__label">' + FY.t('search_history') + '</div>' +
                    match.map(function (m) { return '<a class="fx-search-panel__item" data-search-term="' + FY.utils.escapeHtml(m) + '"><i class="fa-solid fa-clock-rotate-left"></i><span>' + FY.utils.escapeHtml(m) + '</span></a>'; }).join('') + '</div>';
            }
        } else {
            if (history.length) {
                html += '<div class="fx-search-panel__section">' +
                    '<div class="fx-search-panel__label"><span>' + FY.t('search_history') + '</span>' +
                    '<button type="button" class="fx-search-panel__clear" data-clear-history>' + FY.t('search_clear') + '</button></div>' +
                    history.slice(0, 6).map(function (h) { return '<a class="fx-search-panel__item" data-search-term="' + FY.utils.escapeHtml(h) + '"><i class="fa-solid fa-clock-rotate-left"></i><span>' + FY.utils.escapeHtml(h) + '</span></a>'; }).join('') + '</div>';
            }
            if (hot.length) {
                html += '<div class="fx-search-panel__section"><div class="fx-search-panel__label">' + FY.t('search_hot') + '</div><div class="fx-search-panel__chips">' +
                    hot.slice(0, 6).map(function (h) { return '<button type="button" class="fx-search-panel__chip" data-search-term="' + FY.utils.escapeHtml(h) + '">' + FY.utils.escapeHtml(h) + '</button>'; }).join('') + '</div></div>';
            }
        }
        if (!html) html = '<div class="fx-search-panel__empty">' + FY.t('no_data') + '</div>';
        panel.innerHTML = html;
    }
};

/* ---------- 10. 兼容旧调用（页面遗留） ---------- */
function goTo(url) { if (url) window.location.href = url; }

document.addEventListener('DOMContentLoaded', function () {
    FY.tdb.applyOverrides();
    FY.shell.boot();
});

/* ── 通知中台：消费端顶栏铃铛角标（跨页同源，2026-11-06） ── */
function fySyncNotifyBadge() {
    var b = document.getElementById('fxNotifyBadge');
    if (!b) return;
    var n = 0;
    try {
        if (window.FN && FN.unread) n = FN.unread('consumer');
        else {
            /* 2026-11-09：只计「发给当前账号或全体」的未读（账号 ID 取 FY.tenant.account().id） */
            var d = JSON.parse(localStorage.getItem('fuloma:notify:v1') || '{}'), a = FY.tenant && FY.tenant.account ? FY.tenant.account() : null, me = a ? String(a.id) : null;
            n = (d.messages || []).filter(function (m) {
                var all = !m.receiverId || m.receiverId === '*';
                if (m.scope !== 'consumer' || m.deferred || (me && !all && String(m.receiverId) !== me)) return false;
                return ((all && me && m.states && m.states[me]) || m.readState) === 'unread';
            }).length;
        }
    } catch (e) { }
    b.textContent = n > 99 ? '99+' : n;
    b.style.display = n ? 'flex' : 'none';
}
window.addEventListener('fuloma:notify:change', fySyncNotifyBadge);
window.addEventListener('storage', function (e) { if (e.key === 'fuloma:notify:v1') fySyncNotifyBadge(); });
