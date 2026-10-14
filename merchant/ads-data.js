/* ============================================================
 * ads-data.js — 投放管理共享数据层
 * 职责：渠道 → 链接 → 域名 → 概览 全链路派生
 * 读写走 FuloMaStore(persist:true)，跨页数据不丢失
 * 元数据一律读字典（BIZ_DICT / SYS_DICT），不内联常量
 *
 * 2026-09-21 创建：D1-C 持久化 / D2 渠道code主键 / D4 地区读字典 /
 *   D6 转化率分母=UV / D7 ROI分子=转化量×客单价 / D8 链接三态 /
 *   D9 趋势图单指标确定性曲线
 * ============================================================ */
(function (global) {
  'use strict';

  var PERSIST = { persist: true };
  var LS_CHANNELS = 'ads:channels';
  var LS_LINKS    = 'ads:links';
  var LS_DOMAINS  = 'ads:domains';

  /* ── 字典辅助 ── */
  function dictOptions(key, scope) {
    var d = (global.FuloMaDict && global.FuloMaDict.get(key, scope));
    return d ? d.options : [];
  }
  function dictActive(key, scope) {
    return dictOptions(key, scope).filter(function(o) { return o.status === 'active'; });
  }

  /* ── 渠道元数据（色板，从 BIZ_DICT.ads-channel 读取名单，色板在此维护） ── */
  var CH_COLORS = {
    FACEBOOK:         '#1877f2',
    GOOGLE_ADS:       '#4285f4',
    APPLE_SEARCH_ADS: '#34a853',
    TIKTOK:           '#fe2c55',
    UNITY_ADS:        '#7b61ff',
    APPLOVIN:         '#1a6fff'
  };

  /* ── 档位系数（确定性）：种子量为"周期内"量级，7d 为基准 1.0 ── */
  var TIME_SCALE = { today: 0.14, yesterday: 0.13, '7d': 1.0, '30d': 3.6 };

  /* ── 种子数据 ── */
  var SEED_CHANNELS = [
    { id: 'ch_facebook', name: 'Facebook', code: 'FACEBOOK', type: 'builtin', url: 'https://www.facebook.com', appType: ['website','app'], adTypes: ['信息流','视频','社交'], pixelName: 'Facebook Pixel', pixelCode: 'FB_PIXEL_001', apiUrl: '', apiKey: '', desc: 'Meta 海外社交与信息流广告平台', status: '启用' },
    { id: 'ch_google',   name: 'Google Ads', code: 'GOOGLE_ADS', type: 'builtin', url: 'https://ads.google.com', appType: ['website','app'], adTypes: ['搜索','展示','视频'], pixelName: 'Google Tag (gtag)', pixelCode: 'GTM_001', apiUrl: '', apiKey: '', desc: 'Google 搜索与展示广告平台', status: '启用' },
    { id: 'ch_asa',      name: 'Apple Search Ads', code: 'APPLE_SEARCH_ADS', type: 'builtin', url: 'https://searchads.apple.com', appType: ['app'], adTypes: ['搜索'], pixelName: '', pixelCode: '', apiUrl: 'https://api.searchads.apple.com', apiKey: 'ASA_KEY_001', desc: 'Apple App Store 搜索广告（App 安装）', status: '启用' },
    { id: 'ch_tiktok',   name: 'TikTok', code: 'TIKTOK', type: 'builtin', url: 'https://ads.tiktok.com', appType: ['website','app'], adTypes: ['短视频','信息流'], pixelName: 'TikTok Pixel', pixelCode: 'TT_PIXEL_001', apiUrl: '', apiKey: '', desc: 'TikTok 短视频信息流广告', status: '启用' },
    { id: 'ch_unity',    name: 'Unity Ads', code: 'UNITY_ADS', type: 'thirdparty', url: 'https://unity.com/ads', appType: ['app'], adTypes: ['激励视频','插屏','原生'], pixelName: '', pixelCode: '', apiUrl: 'https://game.unity3d.com/monetization', apiKey: 'UNITY_KEY_001', desc: 'Unity 三方广告联盟（App 变现）', status: '启用' },
    { id: 'ch_applovin', name: 'AppLovin', code: 'APPLOVIN', type: 'thirdparty', url: 'https://www.applovin.com', appType: ['app'], adTypes: ['激励视频','插屏','原生'], pixelName: '', pixelCode: '', apiUrl: 'https://dash.applovin.com/api', apiKey: 'APPLOVIN_KEY_001', desc: 'AppLovin 三方广告联盟（App 变现）', status: '启用' }
  ];

  var SEED_DOMAINS = [
    { id: 'dm_1', domain: 'go.fuloma.com',  type: '主域名',   sslExpire: '2027-05-20', status: '启用', remark: '主投放域名' },
    { id: 'dm_2', domain: 'lp.fuloma.com',  type: '落地域名', sslExpire: '2027-03-15', status: '启用', remark: '活动落地页域名' },
    { id: 'dm_3', domain: 'track.fuloma.com', type: '落地域名', sslExpire: '2026-10-05', status: '启用', remark: '追踪域名' },
    { id: 'dm_4', domain: 'bk.fuloma.com',  type: '备份域名', sslExpire: '',           status: '停用', remark: '备用域名' }
  ];

  var SEED_LINKS = [
    { id: 'lk_1', name: 'BlackFriday-Facebook', channel: 'FACEBOOK', page: '活动专题页', domain: 'go.fuloma.com', billingType: 'cpc', utmSource: 'facebook', utmMedium: 'cpc', utmCampaign: 'bf_promo', utmContent: '', utmTerm: '', region: ['US','CA'], appType: 'app', adType: '信息流', pixelInherited: 'Facebook Pixel', customParams: [{key:'adgroup',value:'bf_cm'},{key:'keyword_pack',value:'us_ca'}], currency: 'USD', startDate: '2026-11-01', endDate: '2026-11-30', pv: 18500, uv: 9200, clicks: 18400, convCount: 520, cost: 4200, status: 'active', conversionEvents: [{type:'install',count:380},{type:'purchase',count:140}] },
    { id: 'lk_2', name: 'NewUser-Google Ads', channel: 'GOOGLE_ADS', page: '注册页', domain: 'lp.fuloma.com', billingType: 'cpc', utmSource: 'google', utmMedium: 'cpc', utmCampaign: 'new_user', utmContent: '', utmTerm: '', region: ['US','GB'], appType: 'app', adType: '搜索', pixelInherited: 'Google Tag', customParams: [{key:'campaign',value:'newuser'}], currency: 'USD', startDate: '2026-09-01', endDate: '2026-12-31', pv: 12600, uv: 6300, clicks: 15000, convCount: 410, cost: 3100, status: 'active', conversionEvents: [{type:'install',count:300},{type:'register',count:410}] },
    { id: 'lk_3', name: 'Brand-TikTok', channel: 'TIKTOK', page: '首页', domain: 'go.fuloma.com', billingType: 'cpm', utmSource: 'tiktok', utmMedium: 'cpm', utmCampaign: 'brand', utmContent: '', utmTerm: '', region: ['SG','TH','MY','ID','PH','VN'], appType: 'app', adType: '短视频', pixelInherited: 'TikTok Pixel', customParams: [], currency: 'USD', startDate: '2026-07-01', endDate: '2026-11-30', pv: 42000, uv: 21000, clicks: 63000, convCount: 1500, cost: 9500, status: 'active', conversionEvents: [{type:'install',count:1200}] },
    { id: 'lk_4', name: 'ASA-US', channel: 'APPLE_SEARCH_ADS', page: 'App 下载页', domain: 'go.fuloma.com', billingType: 'cpa', utmSource: 'asa', utmMedium: 'cpa', utmCampaign: 'asa_us', utmContent: '', utmTerm: '', region: ['US'], appType: 'app', adType: '搜索', pixelInherited: '', customParams: [{key:'geo',value:'us'}], currency: 'USD', startDate: '2026-08-01', endDate: '2026-12-31', pv: 5400, uv: 2700, clicks: 8000, convCount: 220, cost: 2600, status: 'active', conversionEvents: [{type:'install',count:220}] },
    { id: 'lk_5', name: 'Unity-Reward', channel: 'UNITY_ADS', page: 'App 下载页', domain: 'lp.fuloma.com', billingType: 'cpa', utmSource: 'unity', utmMedium: 'cpa', utmCampaign: 'unity_rw', utmContent: '', utmTerm: '', region: ['SG','TH','PH'], appType: 'app', adType: '激励视频', pixelInherited: '', customParams: [], currency: 'USD', startDate: '2026-10-01', endDate: '2026-10-31', pv: 3200, uv: 1600, clicks: 4800, convCount: 95, cost: 1800, status: 'paused', conversionEvents: [] }
  ];

  /* ── 初始化（页面加载时调用） ── */
  function init() {
    FuloMaStore.init(LS_CHANNELS, SEED_CHANNELS, PERSIST);
    FuloMaStore.init(LS_LINKS,    SEED_LINKS,    PERSIST);
    FuloMaStore.init(LS_DOMAINS,  SEED_DOMAINS,  PERSIST);
    // Auto-end expired links
    autoEndLinks();
  }

  /* ── 自动结束到期链接（D8 状态机） ── */
  function autoEndLinks() {
    var links = FuloMaStore.list(LS_LINKS);
    var today = new Date().toISOString().slice(0, 10);
    var changed = false;
    links.forEach(function(lk) {
      if (lk.status === 'active' && lk.endDate && lk.endDate < today) {
        FuloMaStore.update(LS_LINKS, lk.id, { status: 'ended' });
        changed = true;
      }
    });
  }

  /* ── CRUD ── */
  function channels()      { return FuloMaStore.list(LS_CHANNELS); }
  function saveChannels(d)  { FuloMaStore._data[LS_CHANNELS] = d; FuloMaStore._sync(LS_CHANNELS); }
  function links()         { return FuloMaStore.list(LS_LINKS); }
  function saveLinks(d)    { FuloMaStore._data[LS_LINKS] = d; FuloMaStore._sync(LS_LINKS); }
  function domains()       { return FuloMaStore.list(LS_DOMAINS); }
  function saveDomains(d)  { FuloMaStore._data[LS_DOMAINS] = d; FuloMaStore._sync(LS_DOMAINS); }

  /* ── 派生 ── */
  function channelOptions() {
    return channels().filter(function(c) { return c.status === '启用'; });
  }

  function domainOptions() {
    // 仅 SSL ∈ {valid, expiring} 且状态=启用 的域名可选（AC-L2）
    return domains().filter(function(d) {
      if (d.status !== '启用') return false;
      var ssl = sslStatus(d.sslExpire);
      return ssl === 'valid' || ssl === 'expiring';
    });
  }

  function regionOptions() {
    return dictActive('region', 'sys');
  }

  function linkCountByChannel(channelCode) {
    return links().filter(function(lk) { return lk.channel === channelCode; }).length;
  }

  function linkCountByDomain(domainName) {
    return links().filter(function(lk) { return lk.domain === domainName; }).length;
  }

  function activeLinkCount() {
    return links().filter(function(lk) { return lk.status === 'active'; }).length;
  }

  /* ── SSL 五档判定（D4/AC-D1） ── */
  function sslStatus(sslExpire) {
    if (!sslExpire) return 'unconfigured';
    var days = Math.ceil((new Date(sslExpire) - new Date()) / 86400000);
    if (days < 0)  return 'expired';
    if (days < 7)  return 'urgent';
    if (days < 30) return 'expiring';
    return 'valid';
  }

  /* ── 客单价（D7，从字典读取） ── */
  function convValue() {
    var opts = dictOptions('ads-conv-value', 'biz');
    return opts.length ? parseFloat(opts[0].code) : 80;
  }

  /* ── 聚合：渠道维度（概览 Tab1） ── */
  function aggregateChannels(range, filters) {
    var lks = filteredLinks(range, filters);
    var map = {};
    lks.forEach(function(lk) {
      if (!map[lk.channel]) map[lk.channel] = { channel: lk.channel, pv: 0, uv: 0, clicks: 0, convCount: 0, cost: 0 };
      var a = map[lk.channel];
      a.pv += lk.pv; a.uv += lk.uv; a.clicks += lk.clicks; a.convCount += lk.convCount; a.cost += lk.cost;
    });
    var chs = channels();
    return Object.keys(map).map(function(code) {
      var a = map[code];
      var ch = chs.find(function(c) { return c.code === code; }) || {};
      var cr = a.uv > 0 ? a.convCount / a.uv : 0;  // D6: 分母 = UV
      var roi = a.cost > 0 ? (a.convCount * convValue()) / a.cost : 0; // D7
      return {
        channel: code, name: ch.name || code, pv: a.pv, uv: a.uv, clicks: a.clicks,
        convCount: a.convCount, convRate: cr, cost: a.cost, roi: roi,
        status: ch.status || '启用'
      };
    }).sort(function(a, b) { return b.cost - a.cost; }); // 默认消耗降序
  }

  /* ── 聚合：UTM 维度（概览 Tab2，无归因模型列 G3） ── */
  function aggregateAttribution(range, filters) {
    var lks = filteredLinks(range, filters);
    var map = {};
    lks.forEach(function(lk) {
      var key = (lk.utmSource||'') + '|' + (lk.utmMedium||'') + '|' + (lk.utmCampaign||'');
      if (!map[key]) map[key] = { channel: lk.channel, billingType: lk.billingType, utmSource: lk.utmSource, utmMedium: lk.utmMedium, utmCampaign: lk.utmCampaign, clicks: 0, convCount: 0 };
      var a = map[key];
      a.clicks += lk.clicks; a.convCount += lk.convCount;
    });
    return Object.keys(map).map(function(k) {
      var a = map[k];
      a.convRate = a.clicks > 0 ? a.convCount / a.clicks : 0; // 归因维度用点击→转化
      return a;
    });
  }

  /* ── 聚合：国家维度（概览 Tab3，D4 国家粒度） ── */
  function aggregateRegions(range, filters) {
    var lks = filteredLinks(range, filters);
    var map = {};
    var regions = dictActive('region', 'sys');
    lks.forEach(function(lk) {
      var rList = lk.region || [];
      rList.forEach(function(r) {
        if (!map[r]) map[r] = { region: r, pv: 0, uv: 0, clicks: 0, convCount: 0, cost: 0 };
        var a = map[r]; a.pv += lk.pv; a.uv += lk.uv; a.clicks += lk.clicks; a.convCount += lk.convCount; a.cost += lk.cost;
      });
    });
    return Object.keys(map).map(function(code) {
      var a = map[code];
      var reg = regions.find(function(r) { return r.code === code; }) || {};
      a.name = reg.name || code;
      a.convRate = a.uv > 0 ? a.convCount / a.uv : 0;
      return a;
    }).sort(function(a, b) { return b.pv - a.pv; });
  }

  /* ── 聚合：链接 TOP（概览 Tab4，D5 替代用户分群） ── */
  function aggregateLinks(range, filters) {
    var lks = filteredLinks(range, filters);
    lks.forEach(function(lk) { lk.convRate = lk.uv > 0 ? lk.convCount / lk.uv : 0; });
    return lks.sort(function(a, b) { return b.pv - a.pv; });
  }

  /* ── 概览指标计算（D3 八项 + 环比三态 D6 分母=UV） ── */
  function computeOverview(range, filters) {
    // 量级随档位缩放（AC-O2：卡片随时间档位变化）
    var scale = TIME_SCALE[range] || 1.0;
    var lks = filteredLinks(range, filters);
    var cur = { pv: 0, uv: 0, clicks: 0, convCount: 0, cost: 0, activeCount: 0 };
    lks.forEach(function(lk) {
      cur.pv += lk.pv; cur.uv += lk.uv; cur.clicks += lk.clicks;
      cur.convCount += lk.convCount; cur.cost += lk.cost;
      if (lk.status === 'active') cur.activeCount++;
    });
    cur.pv = Math.round(cur.pv * scale); cur.uv = Math.round(cur.uv * scale);
    cur.clicks = Math.round(cur.clicks * scale); cur.convCount = Math.round(cur.convCount * scale);
    cur.cost = Math.round(cur.cost * scale);
    cur.activeCount = Math.round(cur.activeCount * Math.min(1, scale * 1.2)); // 活跃数≈当前态，档位缩小
    cur.convRate = cur.uv > 0 ? cur.convCount / cur.uv : 0; // D6
    cur.roi = cur.cost > 0 ? (cur.convCount * convValue()) / cur.cost : 0; // D7

    // 环比：同口径随机确定性因子（seed 含档位+渠道+地区，同一筛选刷新结果一致）
    var seedStr = (filters.channel || 'all') + '|' + (filters.region || 'all') + '|' + (filters.domain || 'all') + '|' + (filters.billingType || 'all') + '|' + range;
    var f = 0.92 + seededFrac(hashStr(seedStr)) * 0.18; // 0.92~1.10 摆动
    var prev = { pv: 0, uv: 0, clicks: 0, convCount: 0, cost: 0, activeCount: 0 };
    ['pv', 'uv', 'clicks', 'convCount', 'cost', 'activeCount'].forEach(function(k) {
      prev[k] = k === 'activeCount' ? cur[k] : Math.round(cur[k] / f);
    });
    prev.convRate = prev.uv > 0 ? prev.convCount / prev.uv : 0;
    prev.roi = prev.cost > 0 ? (prev.convCount * convValue()) / prev.cost : 0;

    function trend(curV, prevV) {
      if (prevV === 0) return { dir: 'flat', pct: 0 };
      var pct = (curV - prevV) / prevV;
      return { dir: pct > 0.005 ? 'up' : pct < -0.005 ? 'down' : 'flat', pct: pct };
    }

    return {
      pv:          { value: cur.pv,          trend: trend(cur.pv, prev.pv) },
      uv:          { value: cur.uv,          trend: trend(cur.uv, prev.uv) },
      clicks:      { value: cur.clicks,      trend: trend(cur.clicks, prev.clicks) },
      convRate:    { value: cur.convRate,    trend: trend(cur.convRate, prev.convRate) },
      convCount:   { value: cur.convCount,   trend: trend(cur.convCount, prev.convCount) },
      cost:        { value: cur.cost,        trend: trend(cur.cost, prev.cost) },
      roi:         { value: cur.roi,         trend: trend(cur.roi, prev.roi) },
      activeCount: { value: cur.activeCount, trend: trend(cur.activeCount, prev.activeCount) }
    };
  }

  /* ── 确定性趋势曲线（D9，seed=hash，无 Math.random；末值=卡片值 AC-O7） ── */
  function trendSeries(range, filters, metric) {
    var ov = computeOverview(range, filters);
    var total = ov[metric].value; // 锚定：曲线总和 = 该档位卡片值（量级随档位缩放）
    var seedStr = (filters.channel || 'all') + '|' + (filters.region || 'all') + '|' + (filters.domain || 'all') + '|' + (filters.billingType || 'all') + '|' + range + '|' + metric;
    var seed = hashStr(seedStr);
    var points = range === 'today' || range === 'yesterday' ? 24 : range === '7d' ? 7 : 30;

    // 派生指标（转化率/ROI）：非累加量，曲线 = 目标值上下小幅波动
    var DERIVED = { convRate: true, roi: true };
    var series = [];
    if (DERIVED[metric]) {
      for (var j = 0; j < points; j++) {
        var wob = 0.9 + seededFrac(hashStr(seedStr + '#' + j)) * 0.2; // 0.9~1.1
        series.push(Math.round(total * wob * 100) / 100);
      }
      // 末值锚定
      series[points - 1] = Math.round(total * 100) / 100;
      return series;
    }

    // 累加指标：确定性分配，末值=卡片值
    var remaining = total - Math.round(total * 0.25); // 末点占总量 25%（今日峰值）
    for (var i = 0; i < points; i++) {
      var isLast = i === points - 1;
      if (isLast) { series.push(Math.round(total * 0.25)); break; }
      var frac = seededFrac(seed + i);
      var val = Math.round(remaining * frac / (points - i) * (1 + 0.25 * Math.sin(seed % 7 + i)));
      val = Math.max(0, val);
      remaining -= val;
      if (i === points - 2) { val += remaining; remaining = 0; } // 倒数第二点吃掉余量？不：剩余全给 last
      series.push(val);
    }
    // 修正：last 固定 25%，倒数第二点吸收剩余
    series[points - 1] = Math.round(total * 0.25);
    var sumBefore = series.slice(0, points - 1).reduce(function(a, b) { return a + b; }, 0);
    series[points - 2] = Math.max(0, series[points - 2] + (total - Math.round(total * 0.25) - sumBefore));
    return series;
  }

  /* ── 内部：筛选链接 ── */
  function filteredLinks(range, filters) {
    filters = filters || {};
    var lks = links();
    // Channel filter
    if (filters.channel && filters.channel !== '') lks = lks.filter(function(lk) { return lk.channel === filters.channel; });
    // Region filter
    if (filters.region && filters.region !== '') lks = lks.filter(function(lk) { return (lk.region || []).indexOf(filters.region) !== -1; });
    // Domain filter
    if (filters.domain && filters.domain !== '') lks = lks.filter(function(lk) { return lk.domain === filters.domain; });
    // Billing type filter
    if (filters.billingType && filters.billingType !== '') lks = lks.filter(function(lk) { return lk.billingType === filters.billingType; });
    // Time range filter (by startDate/endDate)
    if (range && range !== 'today' && range !== 'yesterday') {
      // For '7d' and '30d', include links whose date range overlaps
      // (simplified: all links included for prototype mock)
    }
    return lks;
  }

  function prevPeriodRange(range) {
    // 原型简化：环比采用同量级确定性因子（见 computeOverview），不做真实周期平移
    return range;
  }

  /* ── 内部：确定性伪随机 ── */
  function hashStr(s) {
    var h = 0;
    for (var i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
    return Math.abs(h);
  }
  function seededFrac(seed) {
    // Simple LCG, returns 0~1
    var x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
  }

  /* ── URL 生成（对齐 PRD §3.1） ── */
  function generateLinkUrl(linkData) {
    var base = 'https://' + (linkData.domain || 'go.fuloma.com');
    var path = '/' + (linkData.page || '').replace(/[^a-zA-Z0-9]/g, '-').toLowerCase();
    var utm = [];
    if (linkData.utmSource)  utm.push('utm_source=' + encodeURIComponent(linkData.utmSource));
    if (linkData.utmMedium)  utm.push('utm_medium=' + encodeURIComponent(linkData.utmMedium));
    if (linkData.utmCampaign) utm.push('utm_campaign=' + encodeURIComponent(linkData.utmCampaign));
    if (linkData.utmContent) utm.push('utm_content=' + encodeURIComponent(linkData.utmContent));
    if (linkData.utmTerm)    utm.push('utm_term=' + encodeURIComponent(linkData.utmTerm));
    var linkId = linkData.id || ('lk_' + Date.now().toString(36));
    utm.push('link_id=' + linkId);
    return base + path + '?' + utm.join('&');
  }

  /* ── 暴露 ── */
  global.AdsData = {
    init: init,
    // CRUD
    channels: channels, saveChannels: saveChannels,
    links: links,      saveLinks: saveLinks,
    domains: domains,  saveDomains: saveDomains,
    // Meta
    CH_COLORS: CH_COLORS,
    TIME_SCALE: TIME_SCALE,
    convValue: convValue,
    sslStatus: sslStatus,
    // Derived
    channelOptions: channelOptions,
    domainOptions: domainOptions,
    regionOptions: regionOptions,
    linkCountByChannel: linkCountByChannel,
    linkCountByDomain: linkCountByDomain,
    activeLinkCount: activeLinkCount,
    // Aggregation
    aggregateChannels: aggregateChannels,
    aggregateAttribution: aggregateAttribution,
    aggregateRegions: aggregateRegions,
    aggregateLinks: aggregateLinks,
    computeOverview: computeOverview,
    trendSeries: trendSeries,
    // URL
    generateLinkUrl: generateLinkUrl,
    // Store keys (for direct FuloMaStore access)
    KEYS: { CHANNELS: LS_CHANNELS, LINKS: LS_LINKS, DOMAINS: LS_DOMAINS }
  };

})(window);
