/* ============================================================
 * mall-versions.js — 商城版本共享数据源（版本 / 站点 / 模版）
 *
 * 口径（2026-10-12）：
 *   商城版本 = 一套消费端装修配置，可绑定 1~N 个站点；
 *   站点由「站点管理」维护，版本与站点的绑定关系由版本侧 siteIds 承载；
 *   版本状态机：draft（草稿·待装修）→ enabled（已上架）→ disabled（已下架）
 *               disabled / draft 均可再次「发布上架」回到 enabled。
 *   主流程：创建商城版本（基础信息 + 商城信息 + 选模版）
 *          → 选择站点 → 回到列表 → 装修 → 发布上架
 *
 * 用法：<script src="mall-versions.js"></script>
 *      FuloMaMall.load() / get(id) / add(item) / update(id, patch) / remove(id) / save(list)
 *      FuloMaMall.templates()               —— 商城模版（创建向导第①步 + 装修页展示）
 *      FuloMaSites.load() / get(id) / save(list)  —— 站点（创建向导第②步「选择站点」）
 *
 * 版本字段： id / name / siteIds / tpl / region / langs / defaultLang /
 *           mallName / intro / logo / agreement / privacy / phone / email /
 *           icp / status / updated
 * ============================================================ */
(function (global) {
  'use strict';

  /* key 带 v3（v3：种子新增「全球通用版」V1005，强制刷新旧缓存） */
  var KEY = 'fuloma:mall-versions:v3';
  var SITE_KEY = 'fuloma:sites:v2';

  /* ── 商城模版（创建向导第①步 + 商城模版页；装修页按模版加载对应功能模块）──
     字段：id / name / description / color（主题色） / region（适用地区） /
           tagline（消费端商城 banner 主张文案） / features（能力标签） */
  var TEMPLATES = [
    { id: 'tpl_sea_001', name: '东南亚游戏商城模版', description: '适合东南亚市场的游戏充值商城模版，支持多语言切换，内置优惠券与分销活动模块', color: '#0068e0', region: 'Southeast Asia', tagline: '东南亚游戏充值 · 多语言', features: ['多语言切换', '优惠券', '分销活动'] },
    { id: 'tpl_us_001', name: '北美游戏商城模版', description: '适合北美市场的游戏充值商城模版，英文界面，支持 Stripe / PayPal 支付接入', color: '#52c41a', region: 'North America', tagline: '北美游戏充值 · 极速交付', features: ['英文界面', 'Stripe', 'PayPal'] },
    { id: 'tpl_default_001', name: '通用商城模版', description: '通用商城模版，灵活可配，支持自定义首页布局与品牌 VI 配置', color: '#722ed1', region: 'Global', tagline: '通用商城 · 灵活可配', features: ['自定义首页', '品牌 VI', '多语言'] },
    { id: 'tpl_sea_002', name: '日韩游戏商城模版', description: '适合日韩市场的游戏充值商城模版，支持日语/韩语切换与本地化支付方式', color: '#fa8c16', region: 'East Asia', tagline: '日韩市场 · 本地化支付', features: ['日语/韩语', '本地支付', '多币种'] },
    { id: 'tpl_eu_001', name: '欧洲游戏商城模版', description: '适合欧洲市场的游戏充值商城模版，多语言与 GDPR 合规组件，支持 EUR 结算', color: '#13c2c2', region: 'Europe', tagline: '欧洲市场 · GDPR 合规', features: ['多语言', 'GDPR 组件', 'EUR 结算'] },
    { id: 'tpl_digital_001', name: '数码专营模版', description: '强调参数规格与筛选对比，适合数码 3C、家电等标准化商品品类', color: '#2f54eb', region: 'Global', tagline: '参数对比 · 专业选购', features: ['参数筛选', '对比功能', '分类导航'] },
    { id: 'tpl_group_001', name: '拼团集市模版', description: '内置拼团与秒杀倒计时组件，社交裂变导向，适合社群与团购业务', color: '#eb2f96', region: 'Southeast Asia', tagline: '拼团购 · 人越多越便宜', features: ['拼团', '倒计时', '分享裂变'] },
    { id: 'tpl_minimal_001', name: '极简精品模版', description: '大面积留白与克制配色，突出商品本身，适合精品与设计师品牌', color: '#595959', region: 'Global', tagline: '极简留白 · 突出商品', features: ['响应式', '双栏布局', '大图展示'] }
  ];

  /* ── 站点（与「站点管理」site-mall.html 同源，禁止各页自造）── */
  var SEED_SITES = [
    { id: 's001', name: '东南亚站', domain: 'sea.fuloma.com', lang: 'zh-CN', currency: 'USD', status: 'enabled', merchantId: 'm002' },
    { id: 's002', name: '北美站', domain: 'us.fuloma.com', lang: 'en-US', currency: 'USD', status: 'enabled', merchantId: 'm002' },
    { id: 's003', name: '日韩站', domain: 'jp.fuloma.com', lang: 'ja-JP', currency: 'JPY', status: 'enabled', merchantId: 'm002' },
    { id: 's004', name: '欧洲站', domain: 'eu.fuloma.com', lang: 'en-US', currency: 'EUR', status: 'enabled', merchantId: 'm002' },
    { id: 's005', name: '中东站', domain: 'me.fuloma.com', lang: 'en-US', currency: 'USD', status: 'enabled', merchantId: 'm002' }
  ];
  var SEED = [
    { id: 'V1001', name: '东南亚大促版', siteIds: ['s001'], tpl: 'tpl_sea_001', region: 'Southeast Asia', langs: ['zh-CN','en-US','zh-TW'], defaultLang: 'zh-CN', mallName: 'FuloMa 东南亚商城', intro: '东南亚游戏充值首选平台', logo: '', agreement: 'https://cdn.fuloma.com/docs/agreement-v1001.pdf', privacy: 'https://cdn.fuloma.com/docs/privacy-v1001.pdf', phone: '400-800-1234', email: 'service-sea@fuloma.com', icp: '港ICP备2024000001号-1', status: 'enabled', updated: '2026-10-12 14:30', onlineTime: '2026-09-15 10:00' },
    { id: 'V1002', name: '北美标准版', siteIds: ['s002'], tpl: 'tpl_us_001', region: 'North America', langs: ['en-US'], defaultLang: 'en-US', mallName: 'FuloMa US Store', intro: 'Premium game top-up service for North America', logo: '', agreement: '', privacy: '', phone: '1-800-FULOMA', email: 'us-support@fuloma.com', icp: '', status: 'enabled', updated: '2026-10-10 09:15', onlineTime: '2026-08-20 08:00' },
    { id: 'V1003', name: '日韩专版', siteIds: ['s003'], tpl: 'tpl_sea_002', region: 'East Asia', langs: ['ja-JP','ko-KR'], defaultLang: 'ja-JP', mallName: 'FuloMa 日韩商城', intro: '面向日韩市场的游戏充值商城，多语言本地化', logo: '', agreement: '', privacy: '', phone: '03-1234-5678', email: 'jp-support@fuloma.com', icp: '', status: 'draft', updated: '2026-10-08 16:45', onlineTime: '' },
    { id: 'V1004', name: '欧洲合规版', siteIds: ['s004'], tpl: 'tpl_eu_001', region: 'Europe', langs: ['en-US','zh-CN'], defaultLang: 'en-US', mallName: 'FuloMa Europe', intro: 'GDPR compliant game top-up marketplace for EU', logo: '', agreement: '', privacy: '', phone: '+44-20-1234-5678', email: 'eu-support@fuloma.com', icp: '', status: 'disabled', updated: '2026-10-05 11:20', onlineTime: '2026-07-01 00:00' },
    { id: 'V1005', name: '全球通用版', siteIds: [], tpl: 'tpl_default_001', region: 'Global', langs: ['zh-CN','en-US'], defaultLang: 'zh-CN', mallName: 'FuloMa 全球商城', intro: '通用版商城，待装修上线', logo: '', agreement: '', privacy: '', phone: '', email: 'global@fuloma.com', icp: '', status: 'draft', updated: '2026-10-12 08:00', onlineTime: '' }
  ];

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /** 读取全部版本：localStorage 优先；为空 / 不可用（file:// 被浏览器禁用）时回退种子副本 */
  function load() {
    try {
      var d = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (d && d.length) return d;
    } catch (e) {}
    return clone(SEED);
  }

  function save(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
  }

  function get(id) {
    var l = load();
    for (var i = 0; i < l.length; i++) { if (l[i].id === id) return l[i]; }
    return null;
  }

  function add(item) {
    var list = load();
    list.push(item);
    save(list);
    return item;
  }

  function update(id, patch) {
    var list = load();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) {
        for (var k in patch) { if (Object.prototype.hasOwnProperty.call(patch, k)) list[i][k] = patch[k]; }
        break;
      }
    }
    save(list);
    return get(id);
  }

  function remove(id) {
    var list = load().filter(function (v) { return v.id !== id; });
    save(list);
  }

  /** 下一个版本 ID：V1001 起顺序递增 */
  function nextId() {
    var list = load(), max = 1000;
    list.forEach(function (v) {
      var n = parseInt(String(v.id || '').replace(/^V/, ''), 10);
      if (!isNaN(n) && n > max) max = n;
    });
    return 'V' + (max + 1);
  }

  function templates() { return TEMPLATES; }
  function tplName(id) {
    for (var i = 0; i < TEMPLATES.length; i++) if (TEMPLATES[i].id === id) return TEMPLATES[i].name;
    return id || '—';
  }

  /* ── 自定义页面模版（商城模版页「自定义页面模版」Tab + 自定义列表新建/编辑；2026-10-19 新增）──
     类型：show=展示页面 / topic=专题页面 / land=落地页
     字段：id / type / name / description / color（主题色） / features（能力标签） */
  var PAGE_TEMPLATES = [
    { id: 'pt_show_001', type: 'show', name: '品牌展示模版', color: '#0068e0', description: '适合品牌形象与商城介绍的自定义页面模版，支持轮播图、图文模块与自定义页脚', features: ['轮播图', '图文模块', '自定义页脚'] },
    { id: 'pt_show_002', type: 'show', name: '关于我们模版', color: '#722ed1', description: '适合「关于我们 / 联系我们」类展示页面，内置团队介绍、时间线与联系方式模块', features: ['团队介绍', '时间线', '联系方式'] },
    { id: 'pt_topic_001', type: 'topic', name: '大促活动专题模版', color: '#fa8c16', description: '适合大促、节日营销的活动专题页面，内置倒计时、优惠券入口与爆款商品楼层', features: ['倒计时', '优惠券入口', '爆款楼层'] },
    { id: 'pt_topic_002', type: 'topic', name: '新品发布专题模版', color: '#13c2c2', description: '适合新品发布的专题页面，支持视频头图、卖点图文与预约/抢购按钮组件', features: ['视频头图', '卖点图文', '预约组件'] },
    { id: 'pt_land_001', type: 'land', name: '投放落地页模版', color: '#52c41a', description: '适合广告投放引流的落地页，首屏主张 + 转化按钮 + 信任背书，支持转化埋点', features: ['转化按钮', '信任背书', '转化埋点'] },
    { id: 'pt_land_002', type: 'land', name: '拉新注册落地页模版', color: '#eb2f96', description: '适合拉新裂变场景的注册落地页，内置新人礼包展示与注册引导表单', features: ['新人礼包', '注册引导', '分享组件'] }
  ];
  function pageTemplates() { return PAGE_TEMPLATES; }
  function pageTplName(id) {
    for (var i = 0; i < PAGE_TEMPLATES.length; i++) if (PAGE_TEMPLATES[i].id === id) return PAGE_TEMPLATES[i].name;
    return id || '—';
  }

  /* ── 站点（共享源：站点管理页与创建向导「选择站点」同源）── */
  function loadSites() {
    try {
      var d = JSON.parse(localStorage.getItem(SITE_KEY) || 'null');
      if (d && d.length) return d;
    } catch (e) {}
    return clone(SEED_SITES);
  }
  function saveSites(list) {
    try { localStorage.setItem(SITE_KEY, JSON.stringify(list)); } catch (e) {}
  }
  function getSite(id) {
    var l = loadSites();
    for (var i = 0; i < l.length; i++) { if (l[i].id === id) return l[i]; }
    return null;
  }
  /** 站点是否已被某个版本绑定（同一站点只允许绑定一个版本） */
  function siteOwner(siteId, exceptVersionId) {
    var list = load();
    for (var i = 0; i < list.length; i++) {
      if (exceptVersionId && list[i].id === exceptVersionId) continue;
      if ((list[i].siteIds || []).indexOf(siteId) > -1) return list[i];
    }
    return null;
  }

  global.FuloMaMall = {
    KEY: KEY, SEED: SEED, TEMPLATES: TEMPLATES,
    load: load, save: save, get: get, add: add, update: update, remove: remove, nextId: nextId,
    templates: templates, tplName: tplName, siteOwner: siteOwner,
    pageTemplates: pageTemplates, pageTplName: pageTplName
  };
  global.FuloMaSites = { KEY: SITE_KEY, SEED: SEED_SITES, load: loadSites, save: saveSites, get: getSite };
})(window);

/* ============================================================
 * 2026-10-19 末尾纯追加（卡B / OQ-02 裁决）：种子站点就近补 tz
 * - 仅对 SEED_SITES 中缺失 tz 的条目按站点 id 就近补齐，不改既有导出结构与字段；
 * - tz 取值与 site-mall.html「站点编辑-时区」下拉枚举一致（不扩枚举）；
 * - FuloMaSites.SEED 与内部 SEED_SITES 为同一数组引用，此处补齐后
 *   loadSites() 返回的种子副本即含 tz；
 * - 旧 localStorage（fuloma:sites:v2）缓存站点无 tz 时，由展示层以「—」兜底，
 *   其余页面（site-mall / mall-list / 四子页等）仅新增可选字段读取，不受影响。
 * ============================================================ */
(function (global) {
  var seed = global.FuloMaSites && global.FuloMaSites.SEED;
  if (!seed || !seed.length) return;
  var TZ_NEAR = {
    s001: '(UTC+07:00) 曼谷', /* 东南亚站 */
    s002: '(UTC-05:00) 纽约', /* 北美站 */
    s003: '(UTC+09:00) 东京', /* 日韩站 */
    s004: '(UTC+00:00) 伦敦', /* 欧洲站 */
    s005: '(UTC+08:00) 北京'  /* 中东站（枚举内就近取值） */
  };
  seed.forEach(function (s) {
    if (s && !s.tz && TZ_NEAR[s.id]) s.tz = TZ_NEAR[s.id];
  });
})(window);

/* ============================================================
 * 2026-10-22 末尾纯追加：种子站点就近补证书状态（certStatus / certExpiry）
 * - certStatus: verified=已校验 / unverified=未校验 / expired=已过期
 * - certExpiry: 证书到期日 (YYYY-MM-DD)，unverified 时为空
 * ============================================================ */
(function (global) {
  var seed = global.FuloMaSites && global.FuloMaSites.SEED;
  if (!seed || !seed.length) return;
  var CERT_MAP = {
    s001: { certStatus: 'verified', certExpiry: '2027-06-15' },
    s002: { certStatus: 'verified', certExpiry: '2027-03-20' },
    s003: { certStatus: 'expired', certExpiry: '2026-09-01' },
    s004: { certStatus: 'verified', certExpiry: '2027-08-10' },
    s005: { certStatus: 'unverified', certExpiry: '' }
  };
  seed.forEach(function (s) {
    if (s && CERT_MAP[s.id]) {
      if (s.certStatus === undefined) s.certStatus = CERT_MAP[s.id].certStatus;
      if (s.certExpiry === undefined) s.certExpiry = CERT_MAP[s.id].certExpiry;
    }
  });
})(window);
