/**
 * FuloMa 基础配置 — 平台级唯一权威源
 * PRD: 01-PRD/01-平台端/11-系统管理/06-平台信息设置.md v2.0（显示名「基础配置」）
 * 原型: admin/params.html「基本配置」Tab（原 admin/platform-info-settings.html，2026-11-20 迁入并删除独立页）
 *
 * 契约（键名固定，勿随意改名；既有消费方依赖 holder / bankName / bankAccount / contactEmail）：
 *   window.FuloMaPlatformInfo = {
 *     platformName, platformNameEn, companyName, logoUrl, copyright,
 *     contactEmail, servicePhone, serviceHours, serviceTimezone, businessEmail,
 *     socialX, socialTelegram, socialFacebook,
 *     holder, bankName, bankAccount, swiftCode, bankCountry,
 *     settlementCurrency, termsUrl, privacyUrl, helpCenterUrl, updatedAt
 *   }
 *
 * 用途：
 *   - admin/params.html「基本配置」Tab 读写本源的对公收款账户字段（保存即生效，BR-05）。
 *     2026-11-20 起独立页 platform-info-settings.html 删除，对公收款账户迁入本 Tab；
 *     平台身份与品牌（platformName/platformNameEn/companyName/logoUrl/copyright）不再提供编辑入口，
 *     连同联系与客服、协议/隐私等合规链接，相关键作为平台级默认值静态保留，仅供消费方兜底引用。
 *   - 消费方只读引用（BR-01），禁止本地硬编码：
 *     ①充值管理 ②商户结算 ③供应商结算 ④企业充值 ⑤商户端资金账户说明（对公账户信息）
 *     ⑥商户端登录页（客服电话/客服邮箱/版权/帮助中心）
 *     ⑦消费端客服页（客服邮箱/工作时间/服务时区/社交账号）
 *     ⑧消费端页脚（版权声明/客服邮箱，经 common.js 下发）
 *     ⑨各端协议页/页脚（运营主体、平台名称、用户协议与隐私政策链接）
 *   - 变更留痕统一由「操作日志」页承载，本源不保存更新记录列表。
 *
 * 配置边界（避免双源）：运行参数与阈值→系统配置 params.html；语言/币种/区域时区→全球化配置；
 *   SMTP 与通知渠道→通知管理；消息模板→通知模版；客服与协议/隐私链接→商户端商城工作台；
 *   租户级商城信息→商户端商城设置。
 * 币种口径：平台对公收款 USD（settlementCurrency 只读，值由全球化配置下发）。
 * 初始值口径：与既有原型硬编码自洽（平台名 FuloMax；客服邮箱 support@fulomax.com；
 *   客服电话 400-888-0000；版权 © 2026 FuloMax. All rights reserved.）。
 */
window.FuloMaPlatformInfo = {
  // 一、平台身份与品牌
  platformName: 'FuloMax',
  platformNameEn: 'FuloMax',
  companyName: 'FuloMax Digital Technology Co., Ltd.',
  logoUrl: 'https://www.fulomax.com/brand/logo.svg',
  copyright: '© 2026 FuloMax. All rights reserved.',
  // 联系与客服（平台级默认值；2026-11-07 起平台页不再维护，商户级入口：商城工作台 客服配置/商城基础配置）
  contactEmail: 'support@fulomax.com',
  servicePhone: '400-888-0000',
  serviceHours: '每日 09:00 - 23:00',
  serviceTimezone: 'GMT+8',
  businessEmail: 'bd@fulomax.com',
  socialX: 'https://x.com/FuloMax',
  socialTelegram: 'https://t.me/FuloMaxSupport',
  socialFacebook: 'https://facebook.com/FuloMax',
  // 二、对公收款账户（USD 国际电汇）
  holder: 'FuloMax Digital Technology Co., Ltd.',
  bankName: 'DBS Bank (Singapore)',
  bankAccount: '6886 5521 0973 4102',
  swiftCode: 'DBSSSGSGXXX',
  bankCountry: 'Singapore',
  settlementCurrency: 'USD',
  // 平台服务链接（平台级默认值；2026-11-07 起平台页不再维护，商户级入口：商城基础配置 协议/隐私）
  termsUrl: 'https://www.fulomax.com/agreement',
  privacyUrl: 'https://www.fulomax.com/privacy',
  helpCenterUrl: 'https://www.fulomax.com/help',
  updatedAt: '2026-11-06 09:30'
};
