/* ========== FuloMax 投放管理 · 共享数据层 ========== */
/* localStorage 跨页面持久化，支持：渠道 → 链接 → 概览 全链路联动 */
(function() {
    'use strict';

    var K = {
        CH: 'fulomax_ads_channels',
        LK: 'fulomax_ads_links',
        DM: 'fulomax_ads_domains',
        NC: 'fulomax_ads_nid_ch',
        NL: 'fulomax_ads_nid_lk',
        ND: 'fulomax_ads_nid_dm',
        FLAG: 'fulomax_ads_init_v2'
    };

    function _s(k,d){ localStorage.setItem(k, JSON.stringify(d)); }
    function _l(k){ try{ return JSON.parse(localStorage.getItem(k)); }catch(e){ return null; } }

    /* ---- 默认渠道数据（与 channels 页面格式一致） ---- */
    var D_CH = [
        {id:1,name:'Facebook',code:'facebook',type:'builtin',icon:'facebook',adTypes:['信息流广告','快拍广告','视频广告','轮播广告'],appTypes:['website','app'],pixelName:'Facebook Pixel',pixelCode:"<!-- Facebook Pixel Code -->\n<script>\nfbq('init', '{PIXEL_ID}');\nfbq('track', 'PageView');\n<\/script>",apiUrl:'',apiKey:'',status:'active',remark:'Meta旗下Facebook社交平台广告渠道',linkCount:28,createTime:'2026-01-10 09:00',updateTime:'2026-06-15 14:30'},
        {id:2,name:'Google Ads',code:'google_ads',type:'builtin',icon:'google',adTypes:['搜索广告','展示广告','购物广告','视频广告','App广告'],appTypes:['website','app'],pixelName:'Google Tag',pixelCode:"<!-- Google Tag Manager -->\n<script>\ngtag('config', '{MEASUREMENT_ID}');\n<\/script>",apiUrl:'',apiKey:'',status:'active',remark:'Google搜索与展示广告平台',linkCount:35,createTime:'2026-01-10 09:05',updateTime:'2026-06-14 10:20'},
        {id:3,name:'TikTok',code:'tiktok',type:'builtin',icon:'tiktok',adTypes:['信息流广告','品牌开屏','TopView','挑战赛'],appTypes:['website','app'],pixelName:'TikTok Pixel',pixelCode:"<!-- TikTok Pixel Code -->\n<script>\nttq.load('{PIXEL_ID}');\nttq.page();\n<\/script>",apiUrl:'',apiKey:'',status:'active',remark:'TikTok短视频广告平台',linkCount:18,createTime:'2026-01-12 11:00',updateTime:'2026-06-13 16:45'},
        {id:4,name:'Apple Search Ads',code:'apple_search_ads',type:'builtin',icon:'apple',adTypes:['搜索广告','搜索标签'],appTypes:['app'],pixelName:'',pixelCode:'',apiUrl:'',apiKey:'',status:'active',remark:'Apple App Store搜索广告，仅支持App推广',linkCount:12,createTime:'2026-01-15 14:00',updateTime:'2026-06-10 09:30'},
        {id:5,name:'Unity Ads',code:'unity_ads',type:'thirdparty',icon:'unity',adTypes:['激励视频','插屏广告'],appTypes:['app'],pixelName:'Unity SDK',pixelCode:"<!-- Unity Ads SDK -->\n<script>\nUnityAds.initialize('{GAME_ID}');\n<\/script>",apiUrl:'https://api.unityads.unity3d.com/v1',apiKey:'ua_sk_***************',status:'active',remark:'Unity游戏内广告平台',linkCount:6,createTime:'2026-03-20 10:30',updateTime:'2026-06-08 15:00'},
        {id:6,name:'AppLovin',code:'applovin',type:'thirdparty',icon:'applovin',adTypes:['激励视频','原生广告'],appTypes:['app'],pixelName:'AppLovin SDK',pixelCode:"<!-- AppLovin SDK -->\n<script>\nAppLovinSdk.initializeSdk('{SDK_KEY}');\n<\/script>",apiUrl:'https://api.applovin.com/v1',apiKey:'al_sk_***************',status:'disabled',remark:'AppLovin移动广告与营销平台（已停用）',linkCount:3,createTime:'2026-04-05 13:45',updateTime:'2026-05-25 11:20'}
    ];

    /* ---- 默认追踪链接数据（与 tracking-links 页面格式一致） ---- */
    var D_LK = [
        {id:'LNK001',name:'618大促-首页',channel:'facebook',appType:'website',adType:'信息流广告',originalUrl:'https://www.fulomax.com/products/618-sale',fullUrl:'https://www.fulomax.com/products/618-sale?utm_source=facebook&utm_medium=cpc&utm_campaign=618_sale_2026',utm:{source:'facebook',medium:'cpc',campaign:'618_sale_2026',content:'',term:''},pixelInherited:'Facebook Pixel',customParams:[],startDate:'2026-06-01',endDate:'2026-07-01',clickCount:12450,convertCount:589,status:'active',createTime:'2026-06-01 10:00'},
        {id:'LNK002',name:'暑期App推广',channel:'google_ads',appType:'app',adType:'搜索广告',originalUrl:'https://www.fulomax.com/app/download',fullUrl:'https://www.fulomax.com/app/download?utm_source=google_ads&utm_medium=cpa&utm_campaign=summer_app&utm_content=banner_top&utm_term=app_download',utm:{source:'google_ads',medium:'cpa',campaign:'summer_app',content:'banner_top',term:'app_download'},pixelInherited:'Google Tag (gtag.js)',customParams:[{key:'adgroup',value:'summer_app_group1'}],startDate:'2026-06-15',endDate:'2026-08-15',clickCount:18920,convertCount:834,status:'active',createTime:'2026-06-15 14:30'},
        {id:'LNK003',name:'品牌曝光-TikTok',channel:'tiktok',appType:'website',adType:'品牌开屏',originalUrl:'https://www.fulomax.com/brand',fullUrl:'https://www.fulomax.com/brand?utm_source=tiktok&utm_medium=cpm&utm_campaign=brand_awareness',utm:{source:'tiktok',medium:'cpm',campaign:'brand_awareness',content:'',term:''},pixelInherited:'TikTok Pixel',customParams:[],startDate:'2026-06-10',endDate:'2026-06-30',clickCount:3456,convertCount:166,status:'paused',createTime:'2026-06-10 09:00'},
        {id:'LNK004',name:'ASA-关键词包1',channel:'apple_search_ads',appType:'app',adType:'搜索广告',originalUrl:'https://www.fulomax.com/app/download',fullUrl:'https://www.fulomax.com/app/download?utm_source=apple_search_ads&utm_medium=cpa&utm_campaign=aso_keywords&utm_term=%E5%85%85%E5%80%BC',utm:{source:'apple_search_ads',medium:'cpa',campaign:'aso_keywords',content:'',term:'充值'},pixelInherited:'无（使用Apple原生归因）',customParams:[{key:'keyword_pack',value:'pack_1'}],startDate:'2026-06-01',endDate:'2026-09-01',clickCount:5123,convertCount:289,status:'active',createTime:'2026-06-01 08:00'},
        {id:'LNK005',name:'新品上市-FB',channel:'facebook',appType:'website',adType:'视频广告',originalUrl:'https://www.fulomax.com/products/new-launch',fullUrl:'https://www.fulomax.com/products/new-launch?utm_source=facebook&utm_medium=cpc&utm_campaign=new_product&utm_content=variant_a',utm:{source:'facebook',medium:'cpc',campaign:'new_product',content:'variant_a',term:''},pixelInherited:'Facebook Pixel',customParams:[],startDate:'2026-06-20',endDate:'2026-07-20',clickCount:14560,convertCount:674,status:'active',createTime:'2026-06-20 16:00'},
        {id:'LNK006',name:'老链接-已过期',channel:'google_ads',appType:'app',adType:'展示广告',originalUrl:'https://www.fulomax.com/old-promo',fullUrl:'https://www.fulomax.com/old-promo?utm_source=google_ads&utm_medium=cpc&utm_campaign=old_test',utm:{source:'google_ads',medium:'cpc',campaign:'old_test',content:'',term:''},pixelInherited:'Google Tag (gtag.js)',customParams:[],startDate:'2026-05-01',endDate:'2026-06-01',clickCount:0,convertCount:0,status:'expired',createTime:'2026-05-01 10:00'},
        {id:'LNK007',name:'Unity激励视频',channel:'unity_ads',appType:'app',adType:'激励视频',originalUrl:'https://www.fulomax.com/app/download',fullUrl:'https://www.fulomax.com/app/download?utm_source=unity_ads&utm_medium=cpv&utm_campaign=unity_test',utm:{source:'unity_ads',medium:'cpv',campaign:'unity_test',content:'',term:''},pixelInherited:'Unity SDK',customParams:[],startDate:'2026-06-18',endDate:'2026-07-18',clickCount:2340,convertCount:98,status:'active',createTime:'2026-06-18 11:00'},
        {id:'LNK008',name:'AppLovin测试',channel:'applovin',appType:'app',adType:'原生广告',originalUrl:'https://www.fulomax.com/app/download',fullUrl:'https://www.fulomax.com/app/download?utm_source=applovin&utm_medium=cpm&utm_campaign=applovin_test',utm:{source:'applovin',medium:'cpm',campaign:'applovin_test',content:'',term:''},pixelInherited:'AppLovin SDK',customParams:[],startDate:'2026-06-22',endDate:'2026-07-22',clickCount:890,convertCount:23,status:'active',createTime:'2026-06-22 09:30'}
    ];

    /* ---- 默认域名数据 ---- */
    var D_DM = [
        {id:1,domain:'ads.fulomax.com',domainType:'primary',productType:'website',boundLinkCount:12,status:'active',remark:'主站广告投放域名',campaigns:['618大促活动','暑期特惠','新品首发','会员日专享'],logs:[{time:'2026-06-10 14:30',text:'域名启用'},{time:'2026-05-20 09:15',text:'绑定活动「618大促活动」'},{time:'2026-04-01 11:00',text:'域名添加'}]},
        {id:2,domain:'promo.fulomax.cn',domainType:'primary',productType:'website',boundLinkCount:8,status:'active',remark:'促销活动专用域名',campaigns:['限时秒杀','满减活动','新用户专享'],logs:[{time:'2026-06-05 16:45',text:'绑定活动「限时秒杀」'},{time:'2026-03-15 10:20',text:'域名启用'}]},
        {id:3,domain:'track.fulomax.com',domainType:'sub',productType:'app',boundLinkCount:5,status:'active',remark:'广告追踪与归因域名',campaigns:['渠道归因A','渠道归因B'],logs:[{time:'2026-06-12 08:30',text:'域名启用'},{time:'2026-06-11 15:00',text:'域名添加'}]},
        {id:4,domain:'clk.adpartner.net',domainType:'short',productType:'both',boundLinkCount:3,status:'active',remark:'外部合作短链域名',campaigns:['渠道合作A','渠道合作B'],logs:[{time:'2026-05-01 10:00',text:'域名启用'},{time:'2026-04-28 09:00',text:'域名添加'}]},
        {id:5,domain:'cdn.fulomax.com',domainType:'sub',productType:'website',boundLinkCount:0,status:'disabled',remark:'广告素材CDN加速域名（已停用）',campaigns:[],logs:[{time:'2026-06-14 11:20',text:'域名停用'},{time:'2026-06-01 10:00',text:'域名启用'},{time:'2026-05-20 09:00',text:'域名添加'}]},
        {id:6,domain:'m.ads.fulomax.com',domainType:'sub',productType:'app',boundLinkCount:0,status:'disabled',remark:'移动端广告投放域名（已停用）',campaigns:[],logs:[{time:'2026-06-08 09:00',text:'域名停用'},{time:'2026-05-10 14:30',text:'域名启用'},{time:'2026-05-10 10:00',text:'域名添加'}]}
    ];

    /* ---- 统一渠道元数据（图标、颜色、CSS 类名、utm_source） ---- */
    var CH_META = {
        facebook:         {name:'Facebook',         icon:'fab fa-facebook-f',  cls:'ch-facebook',   color:'#1877F2', source:'facebook'},
        google_ads:       {name:'Google Ads',       icon:'fab fa-google',      cls:'ch-google',     color:'#4285F4', source:'google_ads'},
        tiktok:           {name:'TikTok',           icon:'fab fa-tiktok',      cls:'ch-tiktok',     color:'#000000', source:'tiktok'},
        apple_search_ads: {name:'Apple Search Ads', icon:'fab fa-apple',       cls:'ch-apple',      color:'#555555', source:'apple_search_ads'},
        unity_ads:        {name:'Unity Ads',        icon:'fas fa-cube',        cls:'ch-unity',      color:'#E44E2E', source:'unity_ads'},
        applovin:         {name:'AppLovin',         icon:'fas fa-bolt',        cls:'ch-applovin',   color:'#FFD700', source:'applovin'}
    };

    /* ---- 渠道/地区占比系数 ---- */
    var CH_RATIO = {facebook:0.35,google_ads:0.32,tiktok:0.13,apple_search_ads:0.11,unity_ads:0.06,applovin:0.03};
    var GEO_RATIO = {cn:0.39,sea:0.26,us:0.22,eu:0.10,other:0.03};
    var GEO_REV   = {cn:0.34,sea:0.27,us:0.28,eu:0.12,other:0.02};
    var GEO_LABEL = {cn:'中国大陆',sea:'东南亚',us:'美国',eu:'欧洲',other:'其他'};
    var TIME_SCALE = {today:0.14,yesterday:0.13,'3d':0.40,'7d':1.0,'30d':3.6};

    /* ---- 渠道图标库（与 channels 页面一致） ---- */
    var ICON_LIB = {
        facebook:{icon:'fab fa-facebook-f',color:'#1877F2',label:'Facebook'},
        google:{icon:'fab fa-google',color:'#4285F4',label:'Google'},
        tiktok:{icon:'fab fa-tiktok',color:'#000000',label:'TikTok'},
        apple:{icon:'fab fa-apple',color:'#555555',label:'Apple'},
        unity:{icon:'fas fa-cube',color:'#E44E2E',label:'Unity'},
        applovin:{icon:'fas fa-bolt',color:'#FFD700',label:'AppLovin'},
        twitter:{icon:'fab fa-twitter',color:'#1DA1F2',label:'Twitter/X'},
        linkedin:{icon:'fab fa-linkedin-in',color:'#0A66C2',label:'LinkedIn'},
        snapchat:{icon:'fab fa-snapchat',color:'#FFFC00',label:'Snapchat'},
        reddit:{icon:'fab fa-reddit-alien',color:'#FF4500',label:'Reddit'},
        custom:{icon:'fas fa-bullhorn',color:'#6B7280',label:'自定义'}
    };

    /* ---- 初始化 localStorage ---- */
    function init() {
        if (!localStorage.getItem(K.FLAG)) {
            _s(K.CH, D_CH); _s(K.LK, D_LK); _s(K.DM, D_DM);
            localStorage.setItem(K.NC, '7');
            localStorage.setItem(K.NL, '9');
            localStorage.setItem(K.ND, '7');
            localStorage.setItem(K.FLAG, '1');
        }
    }

    /* ---- 从渠道数据派生追踪链接页所需的 CHANNELS 对象 ---- */
    function deriveChannelLookup() {
        var chs = _l(K.CH) || [];
        var result = {};
        chs.forEach(function(ch) {
            var meta = CH_META[ch.code] || {icon:'fas fa-question',color:'#6B7280',source:ch.code};
            result[ch.code] = {
                name: ch.name,
                icon: meta.icon,
                color: meta.color,
                source: meta.source,
                pixel: ch.pixelName || '无',
                adTypes: ch.adTypes || [],
                appTypes: ch.appTypes || []
            };
        });
        return result;
    }

    /* ---- 从链接数据聚合渠道统计（概览页使用） ---- */
    function aggregateChannels(timeRange) {
        var links = _l(K.LK) || [];
        var scale = TIME_SCALE[timeRange] || 1;
        var chMap = {};
        links.forEach(function(lk) {
            if (!chMap[lk.channel]) chMap[lk.channel] = {clicks:0,conversions:0,links:0};
            chMap[lk.channel].clicks += lk.clickCount || 0;
            chMap[lk.channel].conversions += lk.convertCount || 0;
            chMap[lk.channel].links++;
        });
        var result = [];
        Object.keys(chMap).forEach(function(ch) {
            var s = chMap[ch];
            /* 展示量=点击×3.4（模拟），花费=点击×1.2（模拟） */
            result.push({
                channel: ch,
                impressions: Math.round(s.clicks * 3.4 * scale),
                clicks: Math.round(s.clicks * scale),
                spend: Math.round(s.clicks * 1.2 * scale),
                conversions: Math.round(s.conversions * scale)
            });
        });
        return result;
    }

    /* ---- 从链接数据派生归因明细（概览页使用） ---- */
    function aggregateAttribution(timeRange) {
        var links = _l(K.LK) || [];
        var scale = TIME_SCALE[timeRange] || 1;
        var result = [];
        links.forEach(function(lk) {
            result.push({
                model:'last-click', modelLabel:'末次点击',
                channel: lk.channel,
                utmSource: lk.utm.source,
                utmMedium: lk.utm.medium,
                utmCampaign: lk.utm.campaign,
                impressions: Math.round((lk.clickCount||0) * 3.4 * scale),
                clicks: Math.round((lk.clickCount||0) * scale),
                spend: Math.round((lk.clickCount||0) * 1.2 * scale),
                conversions: Math.round((lk.convertCount||0) * scale)
            });
        });
        return result;
    }

    /* ---- 从链接数据计算概览页指标 ---- */
    function computeOverviewMetrics(timeRange, channel, geo) {
        var links = _l(K.LK) || [];
        var scale = TIME_SCALE[timeRange] || 1;
        var chMul = channel ? CH_RATIO[channel] : 1;
        var geoMul = geo ? GEO_RATIO[geo] : 1;
        var geoRev = geo ? GEO_REV[geo] : 1;

        /* 从链接聚合真实点击与转化 */
        var totalClicks = 0, totalConvs = 0, activeLinks = 0;
        links.forEach(function(lk) {
            if (lk.status === 'active') activeLinks++;
            if (channel && lk.channel !== channel) return;
            totalClicks += lk.clickCount || 0;
            totalConvs += lk.convertCount || 0;
        });
        totalClicks = Math.round(totalClicks * scale * geoMul);
        totalConvs = Math.round(totalConvs * scale * geoMul);

        /* 模拟指标（未来需对接 ad platform API / order system） */
        var SIM = {
            today:    {newVisits:1780,regUsers:470,returnVisits:1230,totalVisits:3010,ipCount:2170,launches:640,pv:22400,purchases:127,payments:108,revenue:40800},
            yesterday:{newVisits:1680,regUsers:420,returnVisits:1280,totalVisits:2960,ipCount:2120,launches:620,pv:22100,purchases:118,payments:100,revenue:38200},
            '3d':     {newVisits:5340,regUsers:1410,returnVisits:3720,totalVisits:9060,ipCount:6510,launches:1880,pv:66500,purchases:355,payments:308,revenue:114600},
            '7d':     {newVisits:12450,regUsers:3280,returnVisits:8630,totalVisits:21080,ipCount:15230,launches:4520,pv:156800,purchases:890,payments:756,revenue:285600},
            '30d':    {newVisits:53200,regUsers:14080,returnVisits:36900,totalVisits:90100,ipCount:64700,launches:19200,pv:668000,purchases:3780,payments:3210,revenue:1215000}
        };
        var SIM_T = {
            today:    {newVisits:5.2,regUsers:8.5,returnVisits:-1.8,totalVisits:3.1,ipCount:2.5,launches:4.2,pv:5.1,purchases:10.2,payments:9.8,revenue:12.5},
            yesterday:{newVisits:-3.1,regUsers:-2.5,returnVisits:1.2,totalVisits:-0.8,ipCount:-1.5,launches:-1.8,pv:-1.4,purchases:-4.2,payments:-3.8,revenue:-5.1},
            '3d':     {newVisits:6.8,regUsers:10.5,returnVisits:-1.5,totalVisits:4.2,ipCount:3.2,launches:5.8,pv:4.3,purchases:12.8,payments:10.5,revenue:15.2},
            '7d':     {newVisits:8.2,regUsers:12.5,returnVisits:-2.1,totalVisits:5.4,ipCount:3.8,launches:6.0,pv:4.7,purchases:15.3,payments:11.8,revenue:18.2},
            '30d':    {newVisits:12.5,regUsers:18.2,returnVisits:3.8,totalVisits:8.5,ipCount:6.2,launches:10.5,pv:9.2,purchases:22.8,payments:19.5,revenue:28.5}
        };
        var base = SIM[timeRange] || SIM['7d'];
        var trends = SIM_T[timeRange] || SIM_T['7d'];

        /* 合成：模拟指标 × 渠道/地区系数 + 真实指标覆盖 */
        var keys = ['newVisits','regUsers','returnVisits','totalVisits','ipCount','clicks','launches','pv','purchases','payments','revenue'];
        var result = {};
        keys.forEach(function(k) {
            var val, tr;
            if (k === 'clicks') {
                val = totalClicks;
                tr = trends.clicks * (channel ? 0.85 + CH_RATIO[channel] : 1) * (geo ? 0.80 + GEO_RATIO[geo] : 1);
            } else if (k === 'purchases') {
                val = totalConvs;
                tr = trends.purchases * (channel ? 0.85 + CH_RATIO[channel] : 1) * (geo ? 0.80 + GEO_RATIO[geo] : 1);
            } else if (k === 'revenue') {
                val = Math.round(base.revenue * chMul * geoRev);
                tr = trends.revenue * (channel ? 0.85 + CH_RATIO[channel] : 1) * (geo ? 0.80 + GEO_RATIO[geo] : 1);
            } else {
                val = Math.round(base[k] * chMul * geoMul);
                tr = trends[k] * (channel ? 0.85 + CH_RATIO[channel] : 1) * (geo ? 0.80 + GEO_RATIO[geo] : 1);
            }
            result[k] = {value: Math.round(val), trend: Math.round(tr * 10) / 10};
        });
        /* 补充链接专属指标 */
        result.linkCount = {value: links.length, trend: 0};
        result.activeLinkCount = {value: activeLinks, trend: 0};
        return result;
    }

    /* ---- 公开接口 ---- */
    window.ADS = {
        init: init,

        /* 读写 */
        channels:    function(){ return _l(K.CH) || []; },
        saveChannels: function(d){ _s(K.CH, d); },
        links:       function(){ return _l(K.LK) || []; },
        saveLinks:    function(d){ _s(K.LK, d); },
        domains:     function(){ return _l(K.DM) || []; },
        saveDomains:  function(d){ _s(K.DM, d); },

        /* 自增 ID */
        nextChId: function(){ var id=parseInt(localStorage.getItem(K.NC)||'7'); localStorage.setItem(K.NC,String(id+1)); return id; },
        nextLkNum: function(){ var n=parseInt(localStorage.getItem(K.NL)||'9'); localStorage.setItem(K.NL,String(n+1)); return n; },
        nextDmId: function(){ var id=parseInt(localStorage.getItem(K.ND)||'7'); localStorage.setItem(K.ND,String(id+1)); return id; },

        /* 重置 */
        reset: function(){ Object.values(K).forEach(function(k){localStorage.removeItem(k);}); init(); },

        /* 共用元数据 */
        CH_META: CH_META,
        CH_RATIO: CH_RATIO,
        GEO_RATIO: GEO_RATIO,
        GEO_REV: GEO_REV,
        GEO_LABEL: GEO_LABEL,
        TIME_SCALE: TIME_SCALE,
        ICON_LIB: ICON_LIB,

        /* 派生函数 */
        deriveChannelLookup: deriveChannelLookup,
        aggregateChannels: aggregateChannels,
        aggregateAttribution: aggregateAttribution,
        computeOverviewMetrics: computeOverviewMetrics
    };

    init();
})();
