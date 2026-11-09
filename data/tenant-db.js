/**
 * FuloMa Multi-Tenant Data Base
 *
 * Mounted on window.TDB, 35 entity collections, self-consistent with valid ID references.
 * Use with tdb-helpers.js to simulate admin/merchant/enterprise/consumer data views.
 *
 * Usage:
 *   <script src="tenant-db.js"></script>
 *   <script src="tdb-helpers.js"></script>
 *   <script>
 *     var mode = TDBH.mode();                       // 'admin'|'merchant'|'enterprise'|'consumer'
 *     var myMerchant = TDBH.currentMerchant();       // current merchant object
 *     var myProducts = TDBH.byMerchant(TDBH.merchantId())(TDB.products); // current merchant authorized products
 *   </script>
 */
window.TDB = {

  /* ================================================================
   * 1. merchant merchants[]
   *    mode: 'api' = APIAPI prepaid merchant | 'mall' = Mall settlement merchant
   *    settlementCycle: 'prepaid' | 'monthly' | 'quarterly'
   *      prepaid = API 预付（实时扣余额，不出结算单）；monthly = 月结（每月 1-5 日出上月账单，period 'YYYY-MM'）；
   *      quarterly = 季结（季后首月 1-10 日出上季账单，period 'YYYYQn'）。平台端统一按此展示，T+30 为冻结观察期而非出账周期。
   *    m004~m013 平台扩展商户见 data/merchant-registry.js（FMR，同一 ID 体系；旧编号 M10xx 的兼容映射也在该文件）
   *    Mall-required fields: bankName / bankAccount / bankHolder / bankAuditStatus
   * ================================================================ */
  merchants: [
    {
      id: 'm001',
      name: 'RapidGame Recharge',
      mode: 'api',
      status: 'active',
      contactName: 'William Tan',
      contactEmail: 'william@rapidgame.io',
      contactPhone: '+1-415-555-0101',
      settlementCycle: 'prepaid',
      settlementCurrency: 'USD',
      ipWhitelist: ['203.0.113.10', '203.0.113.11'],
      loginAccount: 'rapid_admin',
      loginPassword: 'pass123',
      /* 商户端登录页演示账号映射（merchant/login.html；平台端禁用本商户后该账号被拦截） */
      demoLoginAccount: 'api@fuloma.demo',
      demoLoginPassword: 'Api123456',
      googleSecret: 'JBSWY3DPEHPK3PXP',
      createdAt: '2024-03-15T08:00:00Z'
    },
    {
      id: 'm002',
      name: 'Global Arcade',
      mode: 'mall',
      status: 'active',
      contactName: 'Priya Sharma',
      contactEmail: 'priya@globalarcade.sg',
      contactPhone: '+65-8123-4567',
      settlementCycle: 'monthly',
      settlementCurrency: 'USD',
      ipWhitelist: [],
      loginAccount: 'arcade_admin',
      loginPassword: 'admin888',
      /* 商户端登录页演示账号映射（merchant/login.html；平台端禁用本商户后该账号被拦截） */
      demoLoginAccount: 'mall@fuloma.demo',
      demoLoginPassword: 'Mall123456',
      googleSecret: 'JBSWY3DPEHPK3PXP',
      /* Payment account — Mall-required */
      bankName: 'DBS Bank',
      bankAccount: '001-912345-6',
      bankHolder: 'Global Arcade Pte Ltd',
      bankAuditStatus: 'approved',
      createdAt: '2024-06-01T08:00:00Z'
    },
    {
      id: 'm003',
      name: 'Stellar Digital',
      mode: 'mall',
      status: 'disabled',
      contactName: 'Oliver Grant',
      contactEmail: 'oliver@stellardigital.co.uk',
      contactPhone: '+44-20-7946-0123',
      settlementCycle: 'quarterly',
      settlementCurrency: 'USD',
      ipWhitelist: [],
      loginAccount: 'stellar_admin',
      loginPassword: 'star2024',
      googleSecret: 'JBSWY3DPEHPK3PXP',
      /* Payment account — Mall-required */
      bankName: 'HSBC UK',
      bankAccount: '40123456',
      bankHolder: 'Stellar Digital Ltd',
      bankAuditStatus: 'pending',
      createdAt: '2025-01-10T08:00:00Z'
    }
  ],

  /* ================================================================
   * 2. Mall Sites sites[]
   *    Each mall merchant has 1-2  sites；API API prepaid merchants have none
   * ================================================================ */
  sites: [
    {
      id: 's001',
      merchantId: 'm002',
      name: 'Global Arcade - Southeast Asia',
      domain: 'shop.globalarcade.sg',
      cnameDomain: 'sea.globalarcade.sg',
      templateId: 'tpl_sea_001',
      region: 'Southeast Asia',
      /* 站点归属国家码（支付路由矩阵四级路由第一维；sg 站点以 USD 结算，路由表需有 sg+USD 组合） */
      countryCode: 'sg',
      language: 'zh-CN',
      currency: 'USD',
      status: 'active',
      /* OQ-2：绑定商城版本（真实记录见 merchant/mall-versions.js FuloMaMall SEED V1001，siteIds 含 s001）；上线时间取版本 onlineTime（ISO 日期） */
      mallId: 'V1001',
      launchedAt: '2026-09-15'
    },
    {
      id: 's002',
      merchantId: 'm002',
      name: 'Global Arcade - North America',
      domain: 'us.globalarcade.sg',
      cnameDomain: null,
      templateId: 'tpl_us_001',
      region: 'North America',
      countryCode: 'usa',
      language: 'en-US',
      currency: 'USD',
      status: 'active',
      /* OQ-2：绑定商城版本（FuloMaMall SEED V1002，siteIds 含 s002）；上线时间取版本 onlineTime */
      mallId: 'V1002',
      launchedAt: '2026-08-20'
    },
    {
      id: 's003',
      merchantId: 'm003',
      name: 'Stellar Digital - Main',
      domain: 'shop.stellardigital.co.uk',
      cnameDomain: null,
      templateId: 'tpl_default_001',
      region: 'Europe',
      countryCode: 'uk',
      language: 'zh-CN',
      currency: 'USD',
      status: 'closed',
      /* OQ-2：m003 已禁用，无真实商城版本绑定记录（mall-versions.js 站点种子均属 m002），置 null */
      mallId: null,
      launchedAt: null
    }
  ],

  /* ================================================================
   * 3. Platform Products products[]
   *    siteCount = distributed site count (derived from productAuths)
   * ================================================================ */
  products: [
    {
      id: 'p001',
      supplierId: 'SUP005',
      supplierName: 'PlayVault Direct Top-Up',
      name: 'Mobile Legends Bang Bang 50+5 Diamonds',
      category: 'Game Currency',
      costPrice: 3.50,
      supplyPrice: 4.63,
      retailPrice: 5.99,
      status: 'on',
      siteCount: 3,
      image: '/img/products/mlbb-50.png',
      validFrom: '2025-01-01',
      validTo: '2027-12-31',
      description: 'Mobile Legends Bang Bang 50+5 Diamonds direct top-up, instant delivery'
    },
    {
      id: 'p002',
      supplierId: 'SUP010',
      supplierName: 'SEA Digital Hub Pte Ltd',
      name: 'Free Fire 100+10 Diamonds',
      category: 'Game Currency',
      costPrice: 0.80,
      supplyPrice: 1.05,
      retailPrice: 1.50,
      status: 'on',
      siteCount: 2,
      image: '/img/products/freefire-100.png',
      validFrom: '2025-01-01',
      validTo: '2027-12-31',
      description: 'Free Fire 100+10 Diamonds, all servers universal'
    },
    {
      id: 'p003',
      supplierId: 'SUP008',
      supplierName: 'Razer Gold Digital',
      name: 'Razer Gold Direct Top-Up PIN 10 USD',
      category: 'Direct Top-Up',
      costPrice: 9.50,
      supplyPrice: 10.00,
      retailPrice: 10.99,
      status: 'on',
      siteCount: 2,
      image: '/img/products/razer-gold-10.png',
      validFrom: '2025-01-01',
      validTo: '2027-12-31',
      description: 'Razer Gold 10 USD direct top-up PIN, global region support'
    },
    {
      id: 'p004',
      supplierId: 'SUP007',
      supplierName: 'Giftaway Gift Card Platform',
      name: 'Apple Card USD 10 (US)',
      category: 'Gift Card',
      costPrice: 9.50,
      supplyPrice: 10.00,
      retailPrice: 11.50,
      status: 'off',
      siteCount: 0,
      image: '/img/products/apple-card-10.png',
      validFrom: '2025-01-01',
      validTo: '2026-06-30',
      description: 'Apple Gift Card 10 USD, US region only (delisted)'
    },
    {
      id: 'p005',
      supplierId: 'SUP004',
      supplierName: 'Kinguin Game Distribution',
      name: 'Nintendo eShop USD 10',
      category: 'Gift Card',
      costPrice: 9.80,
      supplyPrice: 10.12,
      retailPrice: 12.00,
      status: 'on',
      siteCount: 2,
      image: '/img/products/nintendo-eshop-10.png',
      validFrom: '2025-03-01',
      validTo: '2027-12-31',
      description: 'Nintendo eShop 10 USD gift card, US region'
    },
    {
      id: 'p006',
      supplierId: 'SUP001',
      supplierName: 'MOL Accessportal Sdn Bhd',
      name: 'Discord Nitro Monthly',
      category: 'E-PIN',
      costPrice: 9.00,
      supplyPrice: 9.99,
      retailPrice: 13.99,
      status: 'on',
      siteCount: 1,
      image: '/img/products/discord-nitro-monthly.png',
      validFrom: '2025-06-01',
      validTo: '2027-12-31',
      description: 'Discord Nitro Monthly subscription, activation code instant delivery'
    },
    {
      id: 'p007',
      supplierId: 'SUP003',
      supplierName: 'G2A Global Digital Marketplace',
      name: 'Google Play Gift Code 10 USD',
      category: 'Gift Card',
      costPrice: 9.55,
      supplyPrice: 10.00,
      retailPrice: 11.99,
      status: 'on',
      siteCount: 1,
      image: '/img/products/google-play-10.png',
      validFrom: '2025-01-01',
      validTo: '2027-12-31',
      description: 'Google Play 10 USD gift card, US region'
    },
    {
      id: 'p008',
      supplierId: 'SUP014',
      supplierName: 'Apex Virtual Goods Ltd',
      name: 'Tinder Gold 1 Month',
      category: 'E-PIN',
      costPrice: 32.00,
      supplyPrice: 37.00,
      retailPrice: 42.99,
      status: 'on',
      siteCount: 0,
      image: '/img/products/tinder-gold-1m.png',
      validFrom: '2025-06-01',
      validTo: '2027-12-31',
      description: 'Tinder Gold 1-month subscription, AUD region'
    }
  ],

  /* ================================================================
   * 4. Product Authorizations productAuths[]
   *    Records which merchant has distribution rights for which SPU  with pricing
   * ================================================================ */
  productAuths: [
    { id: 'pa001', productId: 'p001', merchantId: 'm002', supplyPrice: 4.63, retailPrice: 6.99, authTime: '2025-02-01T08:00:00Z' },
    { id: 'pa002', productId: 'p002', merchantId: 'm002', supplyPrice: 1.05, retailPrice: 1.80, authTime: '2025-02-01T08:00:00Z' },
    { id: 'pa003', productId: 'p003', merchantId: 'm002', supplyPrice: 10.00, retailPrice: 12.99, authTime: '2025-03-15T08:00:00Z' },
    { id: 'pa004', productId: 'p005', merchantId: 'm002', supplyPrice: 10.12, retailPrice: 14.00, authTime: '2025-03-15T08:00:00Z' },
    { id: 'pa005', productId: 'p006', merchantId: 'm002', supplyPrice: 9.99,  retailPrice: 15.99, authTime: '2025-06-10T08:00:00Z' },
    { id: 'pa006', productId: 'p007', merchantId: 'm002', supplyPrice: 10.00, retailPrice: 13.99, authTime: '2025-08-01T08:00:00Z' },
    { id: 'pa007', productId: 'p001', merchantId: 'm003', supplyPrice: 4.63,  retailPrice: 7.50,  authTime: '2025-02-15T08:00:00Z' },
    { id: 'pa008', productId: 'p003', merchantId: 'm003', supplyPrice: 10.00, retailPrice: 13.50, authTime: '2025-04-01T08:00:00Z' }
  ],

  /* ================================================================
   * 5. orders orders[]
   *    type: 'mall' | 'merchant-api' | 'enterprise' | 'entitlement'
   *    mall orders 8 states: pending > paid > fulfilling > fulfilled > completed
   *                   (refunding > refunded / closed)
   * ================================================================ */
  orders: [
    /* Mall orders — m002/s001 (USD) */
    { id: 'o001', type: 'mall', merchantId: 'm002', siteId: 's001', productId: 'p001', userId: 'u009', amount: 6.99,  currency: 'USD', status: 'paid',       createdAt: '2026-10-01T10:30:00Z' },
    { id: 'o002', type: 'mall', merchantId: 'm002', siteId: 's001', productId: 'p002', userId: 'u009', amount: 1.80,  currency: 'USD', status: 'fulfilled',   createdAt: '2026-10-01T14:00:00Z' },
    { id: 'o003', type: 'mall', merchantId: 'm002', siteId: 's001', productId: 'p005', userId: 'u009', amount: 14.00, currency: 'USD', status: 'completed',   createdAt: '2026-09-28T09:15:00Z' },
    /* OQ-8 修正：p003 为雷蛇直充（SUP008 source='Razer Gold' + Direct API），雷蛇单不可退，禁止 refunding/refunded；改 completed。ao002 仍为本单 settled 快照，语义一致 */
    { id: 'o004', type: 'mall', merchantId: 'm002', siteId: 's002', productId: 'p003', userId: 'u001', amount: 12.99, currency: 'USD', status: 'completed',   createdAt: '2026-10-02T16:00:00Z' },
    { id: 'o005', type: 'mall', merchantId: 'm002', siteId: 's001', productId: 'p006', userId: 'u009', amount: 15.99, currency: 'USD', status: 'pending',     createdAt: '2026-10-10T08:00:00Z' },
    { id: 'o006', type: 'mall', merchantId: 'm002', siteId: 's001', productId: 'p007', userId: 'u009', amount: 13.99, currency: 'USD', status: 'fulfilling',  createdAt: '2026-10-09T20:00:00Z' },
    { id: 'o007', type: 'mall', merchantId: 'm002', siteId: 's001', productId: 'p001', userId: 'u009', amount: 6.99,  currency: 'USD', status: 'refunded',    createdAt: '2026-09-20T11:00:00Z' },
    { id: 'o008', type: 'mall', merchantId: 'm002', siteId: 's001', productId: 'p001', userId: 'u009', amount: 6.99,  currency: 'USD', status: 'closed',      createdAt: '2026-09-15T12:00:00Z' },
    /* API orders — m001 (no site) */
    { id: 'o009', type: 'merchant-api', merchantId: 'm001', siteId: null, productId: 'p001', userId: 'u005', amount: 4.63,  currency: 'USD', status: 'fulfilled', createdAt: '2026-10-05T07:00:00Z' },
    { id: 'o010', type: 'merchant-api', merchantId: 'm001', siteId: null, productId: 'p003', userId: 'u005', amount: 10.00, currency: 'USD', status: 'fulfilled', createdAt: '2026-10-06T09:00:00Z' },
    /* Enterprise orders — m002/s001 */
    { id: 'o011', type: 'enterprise', merchantId: 'm002', siteId: 's001', productId: 'p002', userId: 'u006', amount: 1.50,  currency: 'USD', status: 'completed', createdAt: '2026-10-03T10:00:00Z' },
    { id: 'o012', type: 'enterprise', merchantId: 'm002', siteId: 's001', productId: 'p001', userId: 'u006', amount: 5.99,  currency: 'USD', status: 'paid',      createdAt: '2026-10-08T14:00:00Z' },
    /* Entitlement orders — m002/s001 */
    { id: 'o013', type: 'entitlement', merchantId: 'm002', siteId: 's001', productId: 'p001', userId: 'u007', amount: 0,     currency: 'USD', status: 'fulfilled', createdAt: '2026-10-04T08:00:00Z' },
    /* s001 refunding order（非雷蛇 p001）：m002 退款中态由本单承载；OQ-8 后 s002 雷蛇单 o004 已改 completed */
    { id: 'o014', type: 'mall', merchantId: 'm002', siteId: 's001', productId: 'p001', userId: 'u009', amount: 6.99, currency: 'USD', status: 'refunding', createdAt: '2026-10-08T10:00:00Z' }
  ],

  /* ================================================================
   * 6. Enterprise Customers enterprises[]
   *    Corporate benefit procurement clients，belong to a mall merchant
   * ================================================================ */
  enterprises: [
    { id: 'e001', name: 'NovaTech Solutions',   type: 'Technology', merchantId: 'm002', contactName: 'Ryan Cooper', contactEmail: 'ryan.cooper@novatech.com',  status: 'active' },
    { id: 'e002', name: 'Pacific Digital Group',   type: 'Entertainment', merchantId: 'm002', contactName: 'Mia Nakamura', contactEmail: 'mia.nakamura@pacificdigital.co', status: 'active' },
    { id: 'e003', name: 'Atlas Media Corp',   type: 'Entertainment', merchantId: 'm003', contactName: 'Daniel Krause', contactEmail: 'daniel@atlasmedia.de', status: 'active' }
  ],

  /* ================================================================
   * 7. Merchant Bills merchantBills[]
   *    status 7 states: pending | confirmed | disputed | auto_confirmed
   *                 | settled | frozen | written_off
   *    freezeAmount: frozen pool amount | debtAmount: debt amount
   * ================================================================ */
  merchantBills: [
    { id: 'b001', merchantId: 'm002', siteId: 's001', period: '2026-09', amountOrigin: 150000, currency: 'USD', exchangeRate: 1,    amountUSD: 150000, status: 'auto_confirmed', dueDate: '2026-10-15', freezeAmount: 0,     debtAmount: 0 },
    { id: 'b002', merchantId: 'm002', siteId: 's002', period: '2026-09', amountOrigin: 50000,  currency: 'USD', exchangeRate: 1,    amountUSD: 50000,    status: 'settled',        dueDate: '2026-10-20', freezeAmount: 0,     debtAmount: 0 },
    { id: 'b003', merchantId: 'm002', siteId: 's001', period: '2026-10', amountOrigin: 180000, currency: 'USD', exchangeRate: 1,    amountUSD: 180000,   status: 'pending',        dueDate: '2026-11-15', freezeAmount: 5000,  debtAmount: 0 },
    { id: 'b004', merchantId: 'm001', siteId: null,   period: '2026-09', amountOrigin: 30000,  currency: 'USD', exchangeRate: 1,    amountUSD: 30000,    status: 'settled',        dueDate: '2026-10-10', freezeAmount: 0,     debtAmount: 0 },
    { id: 'b005', merchantId: 'm003', siteId: 's003', period: '2026Q3',amountOrigin: 20000,  currency: 'USD', exchangeRate: 1,    amountUSD: 20000,    status: 'disputed',       dueDate: '2026-10-15', freezeAmount: 20000, debtAmount: 0 },
    { id: 'b006', merchantId: 'm002', siteId: 's001', period: '2026-08', amountOrigin: 120000, currency: 'USD', exchangeRate: 1,    amountUSD: 120000, status: 'frozen',          dueDate: '2026-09-15', freezeAmount: 120000, debtAmount: 0 },
    { id: 'b007', merchantId: 'm002', siteId: 's002', period: '2026-08', amountOrigin: 35000,  currency: 'USD', exchangeRate: 1,    amountUSD: 35000,    status: 'written_off',    dueDate: '2026-09-20', freezeAmount: 0,     debtAmount: 35000 }
  ],

  /* ================================================================
   * 8. API Recharge Orders rechargeOrders[]
   *    API prepaid merchant recharge records
   * ================================================================ */
  rechargeOrders: [
    { id: 'r001', merchantId: 'm001', amount: 5000,  currency: 'USD', status: 'completed', createdAt: '2026-09-01T08:00:00Z' },
    { id: 'r002', merchantId: 'm001', amount: 10000, currency: 'USD', status: 'completed', createdAt: '2026-09-15T08:00:00Z' },
    { id: 'r003', merchantId: 'm001', amount: 3000,  currency: 'USD', status: 'pending',   createdAt: '2026-10-08T10:00:00Z' }
  ],

  /* ================================================================
   * 8a. Global Payment Methods globalPaymentMethods[]（平台端定义）
   *     authLevel: platform 平台级 | merchant 商户级 | app 应用级
   *     status: active 启用 | inactive 禁用
   *     所有商户端/消费端从此读取全局支付方式定义
   * ================================================================ */
  globalPaymentMethods: [
    { id: 'gpm001', code: 'STRIPE',    nameI18n: { 'zh-CN': 'Stripe', 'en-US': 'Stripe' }, logo: 'S', status: 'active', authLevel: 'merchant', supportedCurrencies: ['USD','EUR','HKD','SGD','JPY'] },
    { id: 'gpm002', code: 'PAYPAL',    nameI18n: { 'zh-CN': 'PayPal', 'en-US': 'PayPal' }, logo: 'P', status: 'active', authLevel: 'merchant', supportedCurrencies: ['USD','EUR','HKD','SGD'] },
    { id: 'gpm003', code: 'VISA',      nameI18n: { 'zh-CN': 'Visa', 'en-US': 'Visa' },     logo: 'V', status: 'active', authLevel: 'platform', supportedCurrencies: ['USD','EUR','HKD','SGD','JPY','GBP'] },
    { id: 'gpm004', code: 'MASTERCARD',nameI18n: { 'zh-CN': 'Mastercard', 'en-US': 'Mastercard' }, logo: 'M', status: 'active', authLevel: 'platform', supportedCurrencies: ['USD','EUR','HKD','SGD','JPY','GBP'] },
    { id: 'gpm005', code: 'APPLE_PAY', nameI18n: { 'zh-CN': 'Apple Pay', 'en-US': 'Apple Pay' }, logo: 'A', status: 'active', authLevel: 'merchant', supportedCurrencies: ['USD','EUR','GBP'] },
    { id: 'gpm006', code: 'GOOGLE_PAY',nameI18n: { 'zh-CN': 'Google Pay', 'en-US': 'Google Pay' }, logo: 'G', status: 'inactive', authLevel: 'merchant', supportedCurrencies: ['USD','SGD'] },
    { id: 'gpm007', code: 'HSBC',      nameI18n: { 'zh-CN': 'HSBC 汇丰', 'en-US': 'HSBC' },   logo: 'H', status: 'active', authLevel: 'app', supportedCurrencies: ['USD','HKD'] },
    { id: 'gpm008', code: 'ADYEN',     nameI18n: { 'zh-CN': 'Adyen', 'en-US': 'Adyen' },     logo: 'D', status: 'active', authLevel: 'merchant', supportedCurrencies: ['USD','EUR','HKD','SGD'] }
  ],

  /* ================================================================
   * 8b. Payment Channels payChannels[]（平台端管理）
   *     health: healthy | degraded | abnormal | offline
   *     lifecycle: active | paused | disabled
   *     fuseLevel: NORMAL | WARNING | LEVEL_1 | LEVEL_2 | LEVEL_3
   * ================================================================ */
  payChannels: [
    { id: 'pc001', methodCode: 'STRIPE',    name: 'Stripe-HK',   provider: 'stripe', health: 'healthy',  lifecycle: 'active',   fuseLevel: 'NORMAL',  rate: 2.9, singleLimit: 50000, dailyLimit: 500000, supportedCurrencies: ['HKD','USD'], avgResponse: 320, successRate: 99.2 },
    { id: 'pc002', methodCode: 'STRIPE',    name: 'Stripe-SG',   provider: 'stripe', health: 'healthy',  lifecycle: 'active',   fuseLevel: 'NORMAL',  rate: 3.0, singleLimit: 40000, dailyLimit: 400000, supportedCurrencies: ['SGD','USD'], avgResponse: 380, successRate: 98.8 },
    { id: 'pc003', methodCode: 'STRIPE',    name: 'Stripe-US',   provider: 'stripe', health: 'degraded', lifecycle: 'active',   fuseLevel: 'WARNING', rate: 2.9, singleLimit: 50000, dailyLimit: 500000, supportedCurrencies: ['USD'],       avgResponse: 850, successRate: 96.5 },
    { id: 'pc004', methodCode: 'PAYPAL',    name: 'PayPal-HK',   provider: 'paypal', health: 'healthy',  lifecycle: 'active',   fuseLevel: 'NORMAL',  rate: 3.4, singleLimit: 30000, dailyLimit: 300000, supportedCurrencies: ['HKD','USD'], avgResponse: 410, successRate: 99.0 },
    { id: 'pc005', methodCode: 'PAYPAL',    name: 'PayPal-US',   provider: 'paypal', health: 'healthy',  lifecycle: 'active',   fuseLevel: 'NORMAL',  rate: 3.4, singleLimit: 30000, dailyLimit: 300000, supportedCurrencies: ['USD'],       avgResponse: 390, successRate: 99.1 },
    { id: 'pc006', methodCode: 'VISA',      name: 'Visa-全球',   provider: 'visa',   health: 'healthy',  lifecycle: 'active',   fuseLevel: 'NORMAL',  rate: 2.5, singleLimit: 100000,dailyLimit: 1000000,supportedCurrencies: ['USD','EUR','HKD','SGD','JPY','GBP'], avgResponse: 280, successRate: 99.5 },
    { id: 'pc007', methodCode: 'MASTERCARD',name: 'MC-全球',     provider: 'mc',     health: 'healthy',  lifecycle: 'active',   fuseLevel: 'NORMAL',  rate: 2.5, singleLimit: 100000,dailyLimit: 1000000,supportedCurrencies: ['USD','EUR','HKD','SGD','JPY','GBP'], avgResponse: 290, successRate: 99.4 },
    { id: 'pc008', methodCode: 'APPLE_PAY', name: 'ApplePay-US', provider: 'apple',  health: 'healthy',  lifecycle: 'active',   fuseLevel: 'NORMAL',  rate: 3.0, singleLimit: 50000, dailyLimit: 500000, supportedCurrencies: ['USD'],       avgResponse: 350, successRate: 99.3 }
  ],

  /* ================================================================
   * 8c. Payment Routing paymentRouting[]（平台端路由矩阵）
   *     四级路由：国家 → 币种 → 支付方式 → 渠道(主/备1/备2)
   *     渠道状态变化时自动降级（由业务逻辑处理）
   * ================================================================ */
  paymentRouting: [
    { id: 'rt001', countryCode: 'hk', currency: 'HKD', methodCode: 'STRIPE',    primaryChannelId: 'pc001', backupChannelId1: 'pc002', backupChannelId2: null, timeoutThreshold: 3000, failRateThreshold: 5, weight: 100, status: 'active' },
    { id: 'rt002', countryCode: 'hk', currency: 'HKD', methodCode: 'PAYPAL',    primaryChannelId: 'pc004', backupChannelId1: 'pc005', backupChannelId2: null, timeoutThreshold: 3000, failRateThreshold: 5, weight: 100, status: 'active' },
    { id: 'rt003', countryCode: 'hk', currency: 'HKD', methodCode: 'VISA',      primaryChannelId: 'pc006', backupChannelId1: null,     backupChannelId2: null, timeoutThreshold: 3000, failRateThreshold: 5, weight: 100, status: 'active' },
    { id: 'rt004', countryCode: 'hk', currency: 'HKD', methodCode: 'MASTERCARD',primaryChannelId: 'pc007', backupChannelId1: null,     backupChannelId2: null, timeoutThreshold: 3000, failRateThreshold: 5, weight: 100, status: 'active' },
    { id: 'rt005', countryCode: 'usa',currency: 'USD', methodCode: 'STRIPE',    primaryChannelId: 'pc003', backupChannelId1: 'pc001', backupChannelId2: null, timeoutThreshold: 3000, failRateThreshold: 5, weight: 100, status: 'active' },
    { id: 'rt006', countryCode: 'usa',currency: 'USD', methodCode: 'PAYPAL',    primaryChannelId: 'pc005', backupChannelId1: 'pc004', backupChannelId2: null, timeoutThreshold: 3000, failRateThreshold: 5, weight: 100, status: 'active' },
    { id: 'rt007', countryCode: 'usa',currency: 'USD', methodCode: 'VISA',      primaryChannelId: 'pc006', backupChannelId1: null,     backupChannelId2: null, timeoutThreshold: 3000, failRateThreshold: 5, weight: 100, status: 'active' },
    { id: 'rt008', countryCode: 'usa',currency: 'USD', methodCode: 'APPLE_PAY', primaryChannelId: 'pc008', backupChannelId1: null,     backupChannelId2: null, timeoutThreshold: 3000, failRateThreshold: 5, weight: 100, status: 'active' },
    { id: 'rt009', countryCode: 'sg', currency: 'SGD', methodCode: 'STRIPE',    primaryChannelId: 'pc002', backupChannelId1: 'pc001', backupChannelId2: null, timeoutThreshold: 3000, failRateThreshold: 5, weight: 100, status: 'active' },
    { id: 'rt010', countryCode: 'sg', currency: 'SGD', methodCode: 'VISA',      primaryChannelId: 'pc006', backupChannelId1: null,     backupChannelId2: null, timeoutThreshold: 3000, failRateThreshold: 5, weight: 100, status: 'active' },
    /* sg 站点 USD 结算路由（s001 站点：东南亚站以 USD 收单，覆盖 STRIPE/PAYPAL/VISA 与商户 s001 启用配置对齐） */
    { id: 'rt011', countryCode: 'sg', currency: 'USD', methodCode: 'STRIPE',    primaryChannelId: 'pc002', backupChannelId1: 'pc001', backupChannelId2: null, timeoutThreshold: 3000, failRateThreshold: 5, weight: 100, status: 'active' },
    { id: 'rt012', countryCode: 'sg', currency: 'USD', methodCode: 'PAYPAL',    primaryChannelId: 'pc004', backupChannelId1: 'pc005', backupChannelId2: null, timeoutThreshold: 3000, failRateThreshold: 5, weight: 100, status: 'active' },
    { id: 'rt013', countryCode: 'sg', currency: 'USD', methodCode: 'VISA',      primaryChannelId: 'pc006', backupChannelId1: null,     backupChannelId2: null, timeoutThreshold: 3000, failRateThreshold: 5, weight: 100, status: 'active' }
  ],

  /* ================================================================
   * 9. Merchant Payment Settings merchantPaymentSettings[]（商户端配置）
   *     siteId = 0 表示商户级默认配置，其他为站点级覆盖
   *     status: active 启用 | inactive 已授权未启用 | unauthorized 未授权
   * ================================================================ */
  merchantPaymentSettings: [
    { id: 'mps001', merchantId: 'm002', siteId: '0',     methodCode: 'VISA',      status: 'inactive',      isDefault: true },
    { id: 'mps002', merchantId: 'm002', siteId: '0',     methodCode: 'MASTERCARD',status: 'inactive',      isDefault: true },
    { id: 'mps003', merchantId: 'm002', siteId: '0',     methodCode: 'STRIPE',    status: 'inactive',      isDefault: true },
    { id: 'mps004', merchantId: 'm002', siteId: '0',     methodCode: 'PAYPAL',    status: 'inactive',      isDefault: true },
    { id: 'mps005', merchantId: 'm002', siteId: 's001',  methodCode: 'STRIPE',    status: 'active',        isDefault: false },
    { id: 'mps006', merchantId: 'm002', siteId: 's001',  methodCode: 'PAYPAL',    status: 'active',        isDefault: false },
    { id: 'mps007', merchantId: 'm002', siteId: 's001',  methodCode: 'VISA',      status: 'active',        isDefault: false },
    { id: 'mps008', merchantId: 'm002', siteId: 's002',  methodCode: 'STRIPE',    status: 'active',        isDefault: false },
    { id: 'mps009', merchantId: 'm002', siteId: 's002',  methodCode: 'VISA',      status: 'active',        isDefault: false }
  ],

  /* ================================================================
   * 9b. Payment Authorization Applications payAuthApps[]
   *     商户支付方式开通申请记录
   *     status: pending 待审核 | approved 已通过 | rejected 已驳回
   * ================================================================ */
  payAuthApps: [
    { id: 'pa001', merchantId: 'm002', siteId: 's001', methodCode: 'STRIPE', methodName: 'Stripe', reason: '东南亚站点消费者习惯使用 Stripe 支付，申请开通以提升转化率', status: 'pending',  createdAt: '2026-06-10 14:30', reviewedAt: null,             reviewer: null,       reviewRemark: null },
    { id: 'pa002', merchantId: 'm002', siteId: 's002', methodCode: 'PAYPAL', methodName: 'PayPal', reason: '北美站点用户习惯使用 PayPal 支付',                                   status: 'approved', createdAt: '2026-06-08 09:15', reviewedAt: '2026-06-09 10:00', reviewer: '运营管理员', reviewRemark: '资质齐全，审核通过' },
    { id: 'pa003', merchantId: 'm003', siteId: 's003', methodCode: 'STRIPE', methodName: 'Stripe', reason: '新站点上线需开通支付通道',                                             status: 'rejected', createdAt: '2026-06-05 16:20', reviewedAt: '2026-06-06 11:30', reviewer: '运营管理员', reviewRemark: '商户资质审核未通过，请补充银行账户材料后重新申请' }
  ],

  /* ================================================================
   * 10. Marketing Activities marketingActivities[]
   *     type: 'coupon' | 'invite' | 'distribution'
   * ================================================================ */
  marketingActivities: [
    { id: 'ma001', merchantId: 'm002', siteId: 's001', type: 'coupon',       name: 'New User First Order Discount',    status: 'active',     terminatedReason: null },
    { id: 'ma002', merchantId: 'm002', siteId: 's001', type: 'invite',       name: 'Referral Cashback Campaign',  status: 'active',     terminatedReason: null },
    { id: 'ma003', merchantId: 'm002', siteId: 's002', type: 'coupon',       name: 'Holiday Season Sale',        status: 'terminated', terminatedReason: 'Seasonal campaign ended' },
    { id: 'ma004', merchantId: 'm002', siteId: 's001', type: 'distribution', name: 'Affiliate Ambassador Program',      status: 'active',     terminatedReason: null },
    { id: 'ma005', merchantId: 'm003', siteId: 's003', type: 'coupon',       name: 'Grand Opening Promotion',          status: 'terminated', terminatedReason: 'Merchant disabled' }
  ],

  /* ================================================================
   * 11. Agents agents[]（D-03：无等级，只有推荐层级，不限层数）
   *     parentId: 上级代理（null = 一级/根代理；二级 parentId = 一级 ID） | depth: 层级深度（根代理 = 1，逐级 +1，不设上限；演示数据恰好只到 2 层）
   *     commissionBalance: 佣金余额（USD）| status: enabled 启用 / disabled 禁用
   *     佣金比例不再挂在代理上，改为站点级 agentCommissionConfigs
   * ================================================================ */
  agents: [
    /* accountId：代理本人的消费者账号（accounts.id，提现单 agentId 反查 / 通知定向用）。2026-11-09 按现有数据推断：
       a001→acc003（wd001 + 6 条佣金）、a002→acc002（wd003 + 5 条佣金）、a003→acc001（wd002 + 5 条佣金）、
       a009→acc009（7 条佣金，演示账号 zhangsan）、a013→acc006（agentApplications aga003：s002 已通过）；
       其余推断不出（佣金 / 代理订单上的 accountId 与上述代理冲突或为下单人），置 null，待补真实账号 */
    /* ── 站点 s001（Global Arcade - SEA）── */
    { id: 'a001', merchantId: 'm002', siteId: 's001', accountId: 'acc003', name: 'Kevin Lee',     parentId: null,  depth: 1, commissionBalance: 1280.50, status: 'enabled' },
    { id: 'a002', merchantId: 'm002', siteId: 's001', accountId: 'acc002', name: 'Sophia Tan',    parentId: 'a001', depth: 2, commissionBalance: 642.30,  status: 'enabled' },
    { id: 'a004', merchantId: 'm002', siteId: 's001', accountId: null, name: 'Rachel Kim',    parentId: 'a001', depth: 2, commissionBalance: 0.00,    status: 'disabled' },
    /* 历史：OQ-6 曾按「严格 2 级」把原 parentId=a002/depth=3 上提到 a001 名下（D-03 后不限层级，此处保留演示数据现状），id 与订单快照（ao004 等）不动 */
    { id: 'a005', merchantId: 'm002', siteId: 's001', accountId: null, name: 'Daniel Wong',   parentId: 'a001', depth: 2, commissionBalance: 218.60,  status: 'enabled' },
    /* 历史：同 a005（OQ-6 上提，D-03 后保留现状）（ao005 快照 agentId=a008 不动） */
    { id: 'a008', merchantId: 'm002', siteId: 's001', accountId: null, name: 'Mia Zhang',     parentId: 'a001', depth: 2, commissionBalance: 512.40,  status: 'enabled' },
    { id: 'a009', merchantId: 'm002', siteId: 's001', accountId: 'acc009', name: 'Lucas Park',    parentId: null,  depth: 1, commissionBalance: 1500.00, status: 'enabled' },
    { id: 'a010', merchantId: 'm002', siteId: 's001', accountId: null, name: 'Grace Huang',   parentId: 'a009', depth: 2, commissionBalance: 430.90,  status: 'enabled' },
    { id: 'a011', merchantId: 'm002', siteId: 's001', accountId: null, name: 'Henry Liu',     parentId: 'a009', depth: 2, commissionBalance: 85.50,   status: 'disabled' },
    { id: 'a012', merchantId: 'm002', siteId: 's001', accountId: null, name: 'Zara Kwon',     parentId: null,  depth: 1, commissionBalance: 320.00,  status: 'enabled' },
    /* ── 站点 s002（Global Arcade - NA）── */
    { id: 'a003', merchantId: 'm002', siteId: 's002', accountId: 'acc001', name: 'James Chen',    parentId: null,  depth: 1, commissionBalance: 890.00,  status: 'enabled' },
    { id: 'a006', merchantId: 'm002', siteId: 's002', accountId: null, name: 'Nora Sato',     parentId: 'a003', depth: 2, commissionBalance: 356.80,  status: 'enabled' },
    { id: 'a007', merchantId: 'm002', siteId: 's002', accountId: null, name: 'Leo Ferreira',  parentId: null,  depth: 1, commissionBalance: 74.20,   status: 'disabled' },
    { id: 'a013', merchantId: 'm002', siteId: 's002', accountId: 'acc006', name: 'Alice Yamamoto',parentId: null,  depth: 1, commissionBalance: 2450.30, status: 'enabled' },
    { id: 'a014', merchantId: 'm002', siteId: 's002', accountId: null, name: 'Tommy Nguyen',  parentId: 'a003', depth: 2, commissionBalance: 176.50,  status: 'disabled' },
    { id: 'a015', merchantId: 'm002', siteId: 's002', accountId: null, name: 'Priya Das',     parentId: 'a013', depth: 2, commissionBalance: 928.75,  status: 'enabled' },
    { id: 'a016', merchantId: 'm002', siteId: 's002', accountId: null, name: 'Carlos Rivera', parentId: 'a013', depth: 2, commissionBalance: 189.20,  status: 'enabled' }
  ],

  /* ================================================================
   * 11b. Agent Commission Configs agentCommissionConfigs[]（站点级佣金配置）
   *      directRate 直接佣金 | gapRate 间距佣金（间接，仅向上传导一层）
   *      referralBonus 发展奖励（USD，下级审核通过一次性）
   * ================================================================ */
  agentCommissionConfigs: [
    { id: 'ac001', merchantId: 'm002', siteId: 's001', directRate: 0.20, gapRate: 0.05, referralBonus: 50, currency: 'USD', updatedAt: '2026-09-24' },
    { id: 'ac002', merchantId: 'm002', siteId: 's002', directRate: 0.15, gapRate: 0.04, referralBonus: 30, currency: 'USD', updatedAt: '2026-10-02' }
  ],

  /* ================================================================
   * 12. Users users[]
   *     banScope: 'merchant' = banned within merchant | 'global' = global ban
   * ================================================================ */
  users: [
    { id: 'u001', name: 'James Wilson',       email: 'jwilson@example.com',    merchantId: 'm002', status: 'active',  banScope: null },
    { id: 'u002', name: 'Sarah Chen',       email: 'schen@example.com',        merchantId: 'm002', status: 'active',  banScope: null },
    { id: 'u003', name: 'Michael Brown',       email: 'mbrown@example.com',      merchantId: 'm002', status: 'active',  banScope: null },
    { id: 'u004', name: 'Emma Davis',       email: 'edavis@example.com',     merchantId: 'm002', status: 'banned',  banScope: 'merchant' },
    { id: 'u005', name: 'Bob Smith',  email: 'bob@rapidgame.io',        merchantId: 'm001', status: 'active',  banScope: null },
    { id: 'u006', name: 'Alice Nakamura', email: 'alice@pacificdigital.co',     merchantId: 'm002', status: 'active',  banScope: null },
    { id: 'u007', name: 'David Park',     email: 'dpark@example.com',    merchantId: 'm002', status: 'active',  banScope: null },
    { id: 'u008', name: 'Alex Liu',   email: 'alex.liu@spammer.com',    merchantId: null,  status: 'banned',  banScope: 'global' },
    /* 演示账号：zhangsan@example.com（任意密码） */
    { id: 'u009', name: 'Zhang San',        email: 'zhangsan@example.com',   merchantId: 'm002', status: 'active',  banScope: null },
    /* 受限账号：zhaoliu@example.com（商户级封禁，登录即拦截） */
    { id: 'u010', name: 'Zhao Liu',         email: 'zhaoliu@example.com',    merchantId: 'm002', status: 'banned',  banScope: 'merchant' }
  ],

  /* ================================================================
   * 13. Enterprise Customers (benefit recipients) enterpriseCustomers[]
   *     Employees of an enterprise, entitled to corporate benefit procurement
   * ================================================================ */
  enterpriseCustomers: [
    { id: 'ec001', enterpriseId: 'e001', email: 'emp1@novatech.com',  status: 'active' },
    { id: 'ec002', enterpriseId: 'e001', email: 'emp2@novatech.com',  status: 'active' },
    { id: 'ec003', enterpriseId: 'e002', email: 'emp1@pacificdigital.co', status: 'active' },
    { id: 'ec004', enterpriseId: 'e002', email: 'emp2@pacificdigital.co', status: 'active' },
    { id: 'ec005', enterpriseId: 'e003', email: 'emp1@atlasmedia.de',  status: 'inactive' }
  ],

  /* ================================================================
   * 14. Exchange Rates exchangeRates[]  (BR-64 payment currency conversion / BR-46 settlement to USD)
   *     Base date 2026-10-10; USD as base, rates = 1 USD → target currencies
   *     Static preset, no time-travel controls (BR-75)
   * ================================================================ */
  exchangeRates: [
    {
      base: 'USD',
      baseDate: '2026-10-10',
      rates: { USD: 1, EUR: 0.92, GBP: 0.78, JPY: 150.00, KRW: 1370.00 },
      note: 'Platform base rate, used for checkout/settlement (USD $ / EUR € / GBP £ / JPY ¥ / KRW ₩)'
    }
  ],

  /* ================================================================
   * 15. API Credentials apiCredentials[]  (BR-03 / BR-05)
   *     AppKey / Secret / IP whitelist, linked to merchantId (required for API prepaid merchants)
   * ================================================================ */
  apiCredentials: [
    { id: 'acr001', merchantId: 'm001', appKey: 'M20260728001', appSecret: 's3cr3t_jisu_a1b2c3', ipWhitelist: ['203.0.113.10', '203.0.113.11'], status: 'active', createdAt: '2024-03-15T08:00:00Z' },
    { id: 'acr002', merchantId: 'm002', appKey: 'M20260601099', appSecret: 's3cr3t_huanqiu_x9y8z7', ipWhitelist: [], status: 'active', createdAt: '2024-06-01T08:00:00Z' }
  ],

  /* ================================================================
   * 16. Mall Site Product Copies siteProducts[]  (BR-19/BR-20/BR-22)
   *     Derived from products + productAuths; siteId+productId+name+image+detail
   *     + sitePrice+supplyPrice+status(on/off)+platformOff(platform delisted)+locked
   *     Covers m002 s001/s002 with 4 entries each
   * ================================================================ */
  siteProducts: [
    /* —— s001 (SEA, USD) —— */
    { id: 'sp001', siteId: 's001', merchantId: 'm002', productId: 'p001', supplierId: 'SUP005', supplierName: 'PlayVault Direct Top-Up', name: 'MLBB 50+5 Diamonds', image: '/img/products/mlbb-50.png', detail: 'Mobile Legends Bang Bang 50+5 Diamonds direct top-up, instant delivery', sitePrice: 6.99, supplyPrice: 4.63, status: 'on', platformOff: false, locked: false },
    { id: 'sp002', siteId: 's001', merchantId: 'm002', productId: 'p002', supplierId: 'SUP010', supplierName: 'SEA Digital Hub Pte Ltd', name: 'Free Fire 100+10 Diamonds', image: '/img/products/freefire-100.png', detail: 'Free Fire 100+10 Diamonds, all servers universal', sitePrice: 1.80, supplyPrice: 1.05, status: 'on', platformOff: false, locked: false },
    { id: 'sp003', siteId: 's001', merchantId: 'm002', productId: 'p005', supplierId: 'SUP004', supplierName: 'Kinguin Game Distribution', name: 'Nintendo eShop USD 10', image: '/img/products/nintendo-eshop-10.png', detail: 'Nintendo eShop 10 USD gift card, US region', sitePrice: 14.00, supplyPrice: 10.12, status: 'on', platformOff: false, locked: false },
    { id: 'sp004', siteId: 's001', merchantId: 'm002', productId: 'p006', supplierId: 'SUP001', supplierName: 'MOL Accessportal Sdn Bhd', name: 'Discord Nitro Monthly', image: '/img/products/discord-nitro-monthly.png', detail: 'Discord Nitro Monthly subscription, activation code instant delivery', sitePrice: 15.99, supplyPrice: 9.99, status: 'off', platformOff: true, locked: true },
    /* —— s002 (NA, USD) —— */
    { id: 'sp005', siteId: 's002', merchantId: 'm002', productId: 'p003', supplierId: 'SUP008', supplierName: 'Razer Gold Digital', name: 'Razer Gold 10 USD PIN', image: '/img/products/razer-gold-10.png', detail: 'Razer Gold 10 USD direct top-up PIN, global region support', sitePrice: 12.99, supplyPrice: 10.00, status: 'on', platformOff: false, locked: false },
    { id: 'sp006', siteId: 's002', merchantId: 'm002', productId: 'p007', supplierId: 'SUP003', supplierName: 'G2A Global Digital Marketplace', name: 'Google Play 10 USD Gift Card', image: '/img/products/google-play-10.png', detail: 'Google Play 10 USD gift card, US region', sitePrice: 13.99, supplyPrice: 10.00, status: 'on', platformOff: false, locked: false },
    { id: 'sp007', siteId: 's002', merchantId: 'm002', productId: 'p002', supplierId: 'SUP010', supplierName: 'SEA Digital Hub Pte Ltd', name: 'Free Fire 100+10 Diamonds', image: '/img/products/freefire-100.png', detail: 'Free Fire 100+10 Diamonds, all servers universal', sitePrice: 1.80, supplyPrice: 1.05, status: 'on', platformOff: false, locked: false },
    { id: 'sp008', siteId: 's002', merchantId: 'm002', productId: 'p006', supplierId: 'SUP001', supplierName: 'MOL Accessportal Sdn Bhd', name: 'Discord Nitro Monthly', image: '/img/products/discord-nitro-monthly.png', detail: 'Discord Nitro Monthly subscription, activation code instant delivery', sitePrice: 15.99, supplyPrice: 9.99, status: 'on', platformOff: false, locked: false }
  ],

  /* ================================================================
   * 17. Consumer Accounts accounts[]  (BR-10/BR-13/BR-58/BR-71)
   *     email is primary account, phone optional; merchantId + banned(banScope merchant/global)
   *     + anonymized (consumer deactivation → anonymous retention)
   * ================================================================ */
  accounts: [
    { id: 'acc001', merchantId: 'm002', email: 'jwilson@example.com',    phone: '+1-415-555-0201', name: 'James Wilson',       banned: false, banScope: null,        anonymized: false, createdAt: '2026-08-01T08:00:00Z' },
    { id: 'acc002', merchantId: 'm002', email: 'schen@example.com',        phone: null,               name: 'Sarah Chen',       banned: false, banScope: null,        anonymized: false, createdAt: '2026-08-02T08:00:00Z' },
    { id: 'acc003', merchantId: 'm002', email: 'mbrown@example.com',      phone: null,               name: 'Michael Brown',       banned: false, banScope: null,        anonymized: false, createdAt: '2026-08-03T08:00:00Z' },
    { id: 'acc004', merchantId: 'm002', email: 'edavis@example.com',     phone: null,               name: 'Emma Davis',       banned: true,  banScope: 'merchant', anonymized: false, createdAt: '2026-08-04T08:00:00Z' },
    { id: 'acc005', merchantId: 'm001', email: 'bob@rapidgame.io',        phone: null,               name: 'Bob Smith',  banned: false, banScope: null,        anonymized: false, createdAt: '2026-08-05T08:00:00Z' },
    { id: 'acc006', merchantId: 'm002', email: 'alice@pacificdigital.co',     phone: null,               name: 'Alice Nakamura', banned: false, banScope: null,        anonymized: false, createdAt: '2026-08-06T08:00:00Z' },
    { id: 'acc007', merchantId: 'm002', email: 'dpark@example.com',    phone: null,               name: 'David Park',     banned: false, banScope: null,        anonymized: false, createdAt: '2026-08-07T08:00:00Z' },
    { id: 'acc008', merchantId: null,  email: 'alex.liu@spammer.com',     phone: null,               name: 'Alex Liu',   banned: true,  banScope: 'global',    anonymized: true,  createdAt: '2026-08-08T08:00:00Z' },
    /* 演示账号：zhangsan@example.com（任意密码） */
    { id: 'acc009', merchantId: 'm002', email: 'zhangsan@example.com',   phone: null,               name: 'Zhang San',      banned: false, banScope: null,        anonymized: false, createdAt: '2026-08-09T08:00:00Z' },
    /* 受限账号：zhaoliu@example.com（商户级封禁） */
    { id: 'acc010', merchantId: 'm002', email: 'zhaoliu@example.com',    phone: null,               name: 'Zhao Liu',       banned: true,  banScope: 'merchant', anonymized: false, createdAt: '2026-08-10T08:00:00Z' }
  ],

  /* ================================================================
   * 18. Consumer-Site Member Relations siteMembers[]  (BR-10/BR-71)
   *     merchantId/siteId/accountId/role; cross-site shared identity within same merchant (one account, multiple site members)
   * ================================================================ */
  siteMembers: [
    { id: 'sm001', merchantId: 'm002', siteId: 's001', accountId: 'acc001', role: 'member', joinedAt: '2026-08-01T08:00:00Z' },
    { id: 'sm002', merchantId: 'm002', siteId: 's002', accountId: 'acc001', role: 'member', joinedAt: '2026-08-01T08:00:00Z' },
    { id: 'sm003', merchantId: 'm002', siteId: 's001', accountId: 'acc002', role: 'member', joinedAt: '2026-08-02T08:00:00Z' },
    { id: 'sm004', merchantId: 'm002', siteId: 's002', accountId: 'acc002', role: 'member', joinedAt: '2026-08-02T08:00:00Z' },
    { id: 'sm005', merchantId: 'm002', siteId: 's001', accountId: 'acc003', role: 'member', joinedAt: '2026-08-03T08:00:00Z' },
    { id: 'sm006', merchantId: 'm002', siteId: 's002', accountId: 'acc003', role: 'member', joinedAt: '2026-08-03T08:00:00Z' },
    { id: 'sm007', merchantId: 'm002', siteId: 's001', accountId: 'acc006', role: 'member', joinedAt: '2026-08-06T08:00:00Z' },
    { id: 'sm008', merchantId: 'm002', siteId: 's002', accountId: 'acc006', role: 'member', joinedAt: '2026-08-06T08:00:00Z' },
    { id: 'sm009', merchantId: 'm002', siteId: 's001', accountId: 'acc007', role: 'member', joinedAt: '2026-08-07T08:00:00Z' },
    { id: 'sm010', merchantId: 'm002', siteId: 's001', accountId: 'acc004', role: 'member', joinedAt: '2026-08-04T08:00:00Z' },
    /* 演示账号 zhangsan 的站点成员关系（s001 + s002） */
    { id: 'sm011', merchantId: 'm002', siteId: 's001', accountId: 'acc009', role: 'member', joinedAt: '2026-08-09T08:00:00Z' },
    { id: 'sm012', merchantId: 'm002', siteId: 's002', accountId: 'acc009', role: 'member', joinedAt: '2026-08-09T08:00:00Z' }
  ],

  /* ================================================================
   * 19. Coupons coupons[]（site-level）  (BR-54)
   * ================================================================ */
  coupons: [
    { id: 'cp001', merchantId: 'm002', siteId: 's001', name: 'New User First Order Discount', type: 'full_reduction', threshold: 0,    amount: 5,    currency: 'USD', status: 'active',     totalCount: 1000, claimedCount: 320, validFrom: '2026-09-01', expireAt: '2026-12-31' },
    { id: 'cp002', merchantId: 'm002', siteId: 's001', name: 'Spend $100 Save $20',  type: 'full_reduction', threshold: 100,  amount: 20,   currency: 'USD', status: 'active',     totalCount: 500,  claimedCount: 180, validFrom: '2026-09-15', expireAt: '2026-11-30' },
    { id: 'cp003', merchantId: 'm002', siteId: 's002', name: 'Holiday $3 Off', type: 'full_reduction', threshold: 15,   amount: 3,    currency: 'USD', status: 'terminated', totalCount: 400,  claimedCount: 90,  validFrom: '2026-09-01', expireAt: '2026-10-08' },
    { id: 'cp004', merchantId: 'm002', siteId: 's002', name: 'Welcome $1 Off', type: 'full_reduction', threshold: 0,    amount: 1,    currency: 'USD', status: 'active',     totalCount: 800,  claimedCount: 260, validFrom: '2026-08-20', expireAt: '2026-12-31' }
  ],

  /* ================================================================
   * 20. User Coupons userCoupons[] (site-level)
   * ================================================================ */
  userCoupons: [
    { id: 'uc001', merchantId: 'm002', siteId: 's001', couponId: 'cp001', accountId: 'acc001', status: 'unused', claimedAt: '2026-09-10T08:00:00Z', usedAt: null },
    { id: 'uc002', merchantId: 'm002', siteId: 's001', couponId: 'cp002', accountId: 'acc001', status: 'used',   claimedAt: '2026-09-12T08:00:00Z', usedAt: '2026-10-01T10:30:00Z' },
    { id: 'uc003', merchantId: 'm002', siteId: 's002', couponId: 'cp004', accountId: 'acc006', status: 'unused', claimedAt: '2026-09-20T08:00:00Z', usedAt: null },
    { id: 'uc004', merchantId: 'm002', siteId: 's002', couponId: 'cp003', accountId: 'acc002', status: 'expired',claimedAt: '2026-09-05T08:00:00Z', usedAt: null },
    /* 演示账号 zhangsan 的优惠券（s001） */
    { id: 'uc005', merchantId: 'm002', siteId: 's001', couponId: 'cp001', accountId: 'acc009', status: 'unused', claimedAt: '2026-10-09T08:00:00Z', usedAt: null },
    { id: 'uc006', merchantId: 'm002', siteId: 's001', couponId: 'cp002', accountId: 'acc009', status: 'unused', claimedAt: '2026-10-09T08:00:00Z', usedAt: null }
  ],

  /* ================================================================
   * 21. Site Wallet Balances balances[] (Stored Value, No expiry BR-68 / site-level BR-11)
   *     ⚠ Consumer-side planned siteWallets map to this entity TDB.balances
   * ================================================================ */
  balances: [
    { id: 'bal001', merchantId: 'm002', siteId: 's001', accountId: 'acc001', balance: 200.00, currency: 'USD', source: 'recharge',      status: 'active', lastUpdated: '2026-10-05T08:00:00Z' },
    { id: 'bal002', merchantId: 'm002', siteId: 's002', accountId: 'acc001', balance: 15.00,  currency: 'USD', source: 'recharge',      status: 'active', lastUpdated: '2026-10-05T08:00:00Z' },
    { id: 'bal003', merchantId: 'm002', siteId: 's001', accountId: 'acc006', balance: 500.00, currency: 'USD', source: 'enterprise_gift',status: 'active', lastUpdated: '2026-10-04T08:00:00Z' },
    { id: 'bal004', merchantId: 'm002', siteId: 's001', accountId: 'acc003', balance: 88.00,  currency: 'USD', source: 'recharge',      status: 'active', lastUpdated: '2026-10-06T08:00:00Z' },
    { id: 'bal005', merchantId: 'm002', siteId: 's002', accountId: 'acc002', balance: 10.00,  currency: 'USD', source: 'recharge',      status: 'active', lastUpdated: '2026-10-07T08:00:00Z' },
    /* 演示账号 zhangsan 的站点余额（s001） */
    { id: 'bal006', merchantId: 'm002', siteId: 's001', accountId: 'acc009', balance: 128.50, currency: 'USD', source: 'recharge',      status: 'active', lastUpdated: '2026-10-09T08:00:00Z' }
  ],

  /* ================================================================
   * 22. Entitlements entitlements[] ($0 BR-29 / State machine BR-38)
   *     status: Pending Claim/Claimed/In Use/Completed/Failed；orderId links to orders(entitlement)
   * ================================================================ */
  entitlements: [
    { id: 'en001', merchantId: 'm002', siteId: 's001', accountId: 'acc007', type: 'goods',  productId: 'p001', amount: 0,    currency: 'USD', status: 'In Use',   grantId: 'bg001', orderId: 'o013', claimedAt: '2026-10-04T08:00:00Z', usedAt: null,        completedAt: null,     failReason: null },
    { id: 'en002', merchantId: 'm002', siteId: 's001', accountId: 'acc001', type: 'goods',  productId: 'p002', amount: 0,    currency: 'USD', status: 'Pending Claim',   grantId: 'bg004', orderId: null,     claimedAt: null,                 usedAt: null,        completedAt: null,     failReason: null },
    { id: 'en003', merchantId: 'm002', siteId: 's001', accountId: 'acc006', type: 'goods',  productId: 'p005', amount: 0,    currency: 'USD', status: 'Claimed',   grantId: 'bg001', orderId: null,     claimedAt: '2026-10-03T08:00:00Z', usedAt: null,        completedAt: null,     failReason: null },
    { id: 'en004', merchantId: 'm002', siteId: 's002', accountId: 'acc003', type: 'balance', productId: null,  amount: 20.00, currency: 'USD', status: 'completed',   grantId: 'bg003', orderId: null,     claimedAt: '2026-09-28T08:00:00Z', usedAt: '2026-09-28T09:00:00Z', completedAt: '2026-09-28T09:30:00Z', failReason: null },
    { id: 'en005', merchantId: 'm002', siteId: 's001', accountId: 'acc002', type: 'goods',  productId: 'p007', amount: 0,    currency: 'USD', status: 'failed',     grantId: 'bg002', orderId: null,     claimedAt: '2026-10-02T08:00:00Z', usedAt: null,        completedAt: null,     failReason: 'Game account verification failed, please retry' }
  ],

  /* ================================================================
   * 23. Agent Applications agentApplications[] (site-level, 2-tier BR-14/BR-53)
   * ================================================================ */
  /* 代理申请：不限级层级，无等级字段；referrerId 为推荐人（本租户已启用代理）
     status: pending 待审核 | approved 已通过 | rejected 已驳回 | expired 已过期（pending 超 7 天自动） */
  agentApplications: [
    { id: 'aga001', merchantId: 'm002', siteId: 's001', accountId: 'acc001', name: 'Kevin Promo',  phone: '+65-8123-0001', referrerId: 'a001', material: '身份证 · 推广渠道截图', status: 'pending',  applyAt: '2026-10-11T08:00:00Z', reviewedAt: null, reviewer: null, reason: '' },
    { id: 'aga002', merchantId: 'm002', siteId: 's001', accountId: 'acc003', name: 'William Dist', phone: '+65-8123-0002', referrerId: null,  material: '营业执照 · 站点链接', status: 'pending',  applyAt: '2026-10-12T09:30:00Z', reviewedAt: null, reviewer: null, reason: '' },
    { id: 'aga003', merchantId: 'm002', siteId: 's002', accountId: 'acc006', name: 'Alice Promo',  phone: '+1-415-555-0203', referrerId: 'a003', material: '身份证 · 社交媒体主页', status: 'approved', applyAt: '2026-10-02T08:00:00Z', reviewedAt: '2026-10-03T08:00:00Z', reviewer: '张经理', reason: '' },
    { id: 'aga004', merchantId: 'm002', siteId: 's001', accountId: 'acc004', name: 'Emma Affiliate', phone: '+65-8123-0004', referrerId: 'a002', material: '身份证（模糊不清）', status: 'rejected', applyAt: '2026-09-30T08:00:00Z', reviewedAt: '2026-10-01T08:00:00Z', reviewer: '张经理', reason: '资质材料模糊无法辨认，请重新上传清晰的身份证件后再次提交申请。' },
    { id: 'aga005', merchantId: 'm002', siteId: 's002', accountId: 'acc007', name: 'David Referral', phone: '+65-8123-0005', referrerId: 'a003', material: '身份证 · 推广计划', status: 'expired',  applyAt: '2026-09-20T08:00:00Z', reviewedAt: null, reviewer: null, reason: '' }
  ],

  /* ================================================================
   * 24. Agent Orders agentOrders[] (site-level, offline payment BR-53/BR-26)
   *     agentId links to agents; orderId links to standard mall order
   * ================================================================ */
  /* 代理订单：归属代理快照在下单时固化，后续层级/佣金配置变更不影响历史订单
     status: pending 待处理 | paid 已支付 | settled 已结算 | refunded 已退款 | closed 已关闭（OQ-7：超时未支付系统关闭，终态） */
  agentOrders: [
    { id: 'ao001', merchantId: 'm002', siteId: 's001', agentId: 'a002', accountId: 'acc002', productId: 'p001', orderId: 'o001', amount: 6.99,  currency: 'USD', commissionRate: 0.20, commissionAmount: 1.40, gapRate: 0.05, gapAmount: 0.35, status: 'paid',    createdAt: '2026-10-01T10:30:00Z', paidAt: '2026-10-02T10:00:00Z' },
    { id: 'ao002', merchantId: 'm002', siteId: 's002', agentId: 'a003', accountId: 'acc001', productId: 'p003', orderId: 'o004', amount: 12.99, currency: 'USD', commissionRate: 0.15, commissionAmount: 1.95, gapRate: 0.04, gapAmount: 0.52, status: 'settled', createdAt: '2026-10-02T16:00:00Z', paidAt: '2026-10-03T16:00:00Z' },
    { id: 'ao003', merchantId: 'm002', siteId: 's001', agentId: 'a001', accountId: 'acc003', productId: 'p002', orderId: 'o002', amount: 1.80,  currency: 'USD', commissionRate: 0.20, commissionAmount: 0.36, gapRate: 0.05, gapAmount: 0.09, status: 'pending', createdAt: '2026-10-01T14:00:00Z', paidAt: null },
    { id: 'ao004', merchantId: 'm002', siteId: 's001', agentId: 'a005', accountId: 'acc002', productId: 'p001', orderId: 'o005', amount: 15.99, currency: 'USD', commissionRate: 0.20, commissionAmount: 3.20, gapRate: 0.05, gapAmount: 0.80, status: 'paid',    createdAt: '2026-10-08T09:20:00Z', paidAt: '2026-10-09T09:00:00Z' },
    { id: 'ao005', merchantId: 'm002', siteId: 's001', agentId: 'a008', accountId: 'acc006', productId: 'p005', orderId: 'o003', amount: 14.00, currency: 'USD', commissionRate: 0.20, commissionAmount: 2.80, gapRate: 0.05, gapAmount: 0.70, status: 'settled', createdAt: '2026-10-05T11:10:00Z', paidAt: '2026-10-06T11:00:00Z' },
    { id: 'ao006', merchantId: 'm002', siteId: 's002', agentId: 'a006', accountId: 'acc007', productId: 'p007', orderId: 'o006', amount: 13.99, currency: 'USD', commissionRate: 0.15, commissionAmount: 2.10, gapRate: 0.04, gapAmount: 0.56, status: 'pending', createdAt: '2026-10-09T20:00:00Z', paidAt: null },
    { id: 'ao007', merchantId: 'm002', siteId: 's001', agentId: 'a002', accountId: 'acc004', productId: 'p006', orderId: 'o007', amount: 6.99,  currency: 'USD', commissionRate: 0.20, commissionAmount: 0.00, gapRate: 0.05, gapAmount: 0.00, status: 'refunded', createdAt: '2026-10-04T15:40:00Z', paidAt: null },
    { id: 'ao008', merchantId: 'm002', siteId: 's002', agentId: 'a003', accountId: 'acc001', productId: 'p003', orderId: 'o008', amount: 25.98, currency: 'USD', commissionRate: 0.15, commissionAmount: 3.90, gapRate: 0.04, gapAmount: 1.04, status: 'paid',    createdAt: '2026-10-11T08:30:00Z', paidAt: '2026-10-12T08:00:00Z' },
    /* OQ-7 追加：pending→closed 超时未支付系统关闭（终态）；未成交无商城订单，orderId=null，佣金不计 */
    { id: 'ao009', merchantId: 'm002', siteId: 's001', agentId: 'a002', accountId: 'acc003', productId: 'p002', orderId: null,    amount: 1.80,  currency: 'USD', commissionRate: 0.20, commissionAmount: 0.00, gapRate: 0.05, gapAmount: 0.00, status: 'closed',  createdAt: '2026-10-05T09:00:00Z', paidAt: null }
  ],

  /* ================================================================
   * 25. Agent Commissions agentCommissions[] (site-level, auto settle/refund by rule BR-69)
   * ================================================================ */
  /* 代理佣金：系统按站点佣金规则自动结算（过售后期自动计入可提现佣金余额）/ 自动回退（全额退款）
     type: direct 直接佣金 | gap 间距佣金（仅向上传导一层）| referral 发展奖励
     status: pending 待结算（售后期内）| settled 已结算（可提现）| withdraw_pending 提现冻结中（已发起提现，待商户审核/打款；驳回即解冻回 settled）| withdrawn 已提现（提现单 paid，商户已打款）| refunded 已回退（订单全额退款）
     withdrawOrderId: 回链提现单（status=withdraw_pending/withdrawn 时填写） */
  agentCommissions: [
    { id: 'acm001', merchantId: 'm002', siteId: 's001', agentId: 'a002', agentOrderId: 'ao001', accountId: 'acc002', type: 'direct',   amount: 1.40, currency: 'USD', status: 'pending',         payMethod: 'offline', createdAt: '2026-10-02T10:00:00Z', withdrawOrderId: '' },
    { id: 'acm002', merchantId: 'm002', siteId: 's002', agentId: 'a003', agentOrderId: 'ao002', accountId: 'acc001', type: 'direct',   amount: 1.95, currency: 'USD', status: 'settled',         payMethod: 'offline', createdAt: '2026-10-03T16:00:00Z', withdrawOrderId: '' },
    { id: 'acm003', merchantId: 'm002', siteId: 's001', agentId: 'a001', agentOrderId: 'ao003', accountId: 'acc003', type: 'gap',      amount: 0.09, currency: 'USD', status: 'pending',         payMethod: 'offline', createdAt: '2026-10-01T14:00:00Z', withdrawOrderId: '' },
    { id: 'acm004', merchantId: 'm002', siteId: 's001', agentId: 'a001', agentOrderId: '',      accountId: 'acc002', type: 'referral', amount: 50.00, currency: 'USD', status: 'settled',         payMethod: 'offline', createdAt: '2026-09-05T10:00:00Z', withdrawOrderId: '' },
    { id: 'acm005', merchantId: 'm002', siteId: 's001', agentId: 'a002', agentOrderId: 'ao001', accountId: 'acc002', type: 'direct',   amount: 0.00, currency: 'USD', status: 'refunded',        payMethod: 'offline', createdAt: '2026-10-02T10:00:00Z', withdrawOrderId: '' },
    { id: 'acm006', merchantId: 'm002', siteId: 's002', agentId: 'a006', agentOrderId: 'ao002', accountId: 'acc001', type: 'gap',      amount: 0.52, currency: 'USD', status: 'settled',         payMethod: 'offline', createdAt: '2026-10-03T16:00:00Z', withdrawOrderId: '' },
    { id: 'acm007', merchantId: 'm002', siteId: 's001', agentId: 'a005', agentOrderId: 'ao001', accountId: 'acc002', type: 'direct',   amount: 2.10, currency: 'USD', status: 'pending',         payMethod: 'offline', createdAt: '2026-10-08T11:00:00Z', withdrawOrderId: '' },
    { id: 'acm008', merchantId: 'm002', siteId: 's001', agentId: 'a001', agentOrderId: 'ao004', accountId: 'acc003', type: 'direct',   amount: 30.00, currency: 'USD', status: 'withdraw_pending', payMethod: 'offline', createdAt: '2026-09-28T09:00:00Z', withdrawOrderId: 'wd001' },
    { id: 'acm009', merchantId: 'm002', siteId: 's001', agentId: 'a001', agentOrderId: 'ao005', accountId: 'acc003', type: 'direct',   amount: 20.00, currency: 'USD', status: 'withdrawn',       payMethod: 'offline', createdAt: '2026-09-15T10:00:00Z', withdrawOrderId: 'wd004' },
    /* ── 演示账号 acc009（zhangsan@example.com）佣金数据，含可提现 settled 记录供提现演示 ── */
    { id: 'acm010', merchantId: 'm002', siteId: 's001', agentId: 'a009', agentOrderId: 'ao010', accountId: 'acc009', type: 'direct',   amount: 12.50, currency: 'USD', status: 'settled',         payMethod: 'offline', createdAt: '2026-10-10T09:00:00Z', withdrawOrderId: '' },
    { id: 'acm011', merchantId: 'm002', siteId: 's001', agentId: 'a009', agentOrderId: 'ao011', accountId: 'acc009', type: 'direct',   amount: 8.30,  currency: 'USD', status: 'settled',         payMethod: 'offline', createdAt: '2026-10-12T14:00:00Z', withdrawOrderId: '' },
    { id: 'acm012', merchantId: 'm002', siteId: 's001', agentId: 'a009', agentOrderId: '',      accountId: 'acc009', type: 'referral', amount: 30.00, currency: 'USD', status: 'settled',         payMethod: 'offline', createdAt: '2026-10-08T11:00:00Z', withdrawOrderId: '' },
    { id: 'acm013', merchantId: 'm002', siteId: 's001', agentId: 'a009', agentOrderId: 'ao012', accountId: 'acc009', type: 'direct',   amount: 5.60,  currency: 'USD', status: 'pending',         payMethod: 'offline', createdAt: '2026-10-20T10:00:00Z', withdrawOrderId: '' },
    { id: 'acm014', merchantId: 'm002', siteId: 's001', agentId: 'a009', agentOrderId: '',      accountId: 'acc009', type: 'gap',      amount: 1.20,  currency: 'USD', status: 'pending',         payMethod: 'offline', createdAt: '2026-10-22T08:30:00Z', withdrawOrderId: '' },
    { id: 'acm015', merchantId: 'm002', siteId: 's001', agentId: 'a009', agentOrderId: 'ao013', accountId: 'acc009', type: 'direct',   amount: 15.00, currency: 'USD', status: 'withdraw_pending', payMethod: 'offline', createdAt: '2026-10-05T13:00:00Z', withdrawOrderId: 'wd007' }
  ],

  /* ================================================================
   * 25b. Withdrawals withdrawals[]（统一提现单模型，跨端权威源）
   *      覆盖来源：commission 代理佣金提现（储值余额不可提现，提现入口仅在消费端代理中心）
   *      出款裁决 D-01（2026-11-09）：商户审核后自行打款并回填打款信息，平台仅监测记录，不参与审核与出款
   *      五态状态机：merchant_review（待商户审核）→ payout_pending（待打款）→ paid（已打款，终态）
   *                  异常：rejected（已驳回，终态，佣金解冻回 settled）| failed（打款失败，商户登记失败原因 → 重新打款 → paid）
   *      审核字段：merchantReviewer / merchantReviewAt / merchantSkip（小额免审，仍需商户打款）/ rejectReason
   *      风控字段：riskHits（命中风控规则，只读）
   *      出款字段（商户回填）：payoutMethod（card|paypal|offline）/ payoutProof / payoutAt / failReason / failAt
   *                settledFlag（佣金已兑付：paid 时置 true，关联佣金同步 withdrawn；商户自行打款，不再从结算账单扣减）
   *      佣金来源：commissionIds（回链 agentCommissions）/ agentId
   *      收款信息：payAccount（卡号末四位或 PayPal 账号）
   * ================================================================ */
  withdrawals: [
    /* source=commission 代理佣金提现（唯一提现来源） */
    { id: 'wd001', merchantId: 'm002', siteId: 's001', source: 'commission', agentId: 'a001', accountId: 'acc003', commissionIds: ['acm008'], amount: 80.00,  currency: 'USD', status: 'merchant_review', applyAt: '2026-10-11T09:00:00Z', merchantReviewer: '', merchantReviewAt: null, merchantSkip: false, riskHits: [], payoutMethod: 'card', payAccount: '**** 4321', payoutAt: null, payoutProof: '', settledFlag: false, rejectReason: '' },
    { id: 'wd002', merchantId: 'm002', siteId: 's001', source: 'commission', agentId: 'a003', accountId: 'acc001', commissionIds: [],          amount: 50.00,  currency: 'USD', status: 'payout_pending',  applyAt: '2026-10-09T14:20:00Z', merchantReviewer: '张经理', merchantReviewAt: '2026-10-10T10:00:00Z', merchantSkip: false, riskHits: [], payoutMethod: 'paypal', payAccount: 'user@paypal.com', payoutAt: null, payoutProof: '', settledFlag: false, rejectReason: '' },
    { id: 'wd003', merchantId: 'm002', siteId: 's002', source: 'commission', agentId: 'a002', accountId: 'acc002', commissionIds: [],          amount: 120.00, currency: 'USD', status: 'rejected',        applyAt: '2026-10-08T11:30:00Z', merchantReviewer: '张经理', merchantReviewAt: '2026-10-08T15:00:00Z', merchantSkip: false, riskHits: [], payoutMethod: 'card', payAccount: '**** 8888', payoutAt: null, payoutProof: '', settledFlag: false, rejectReason: '提现金额超出可提现佣金余额' },
    { id: 'wd004', merchantId: 'm002', siteId: 's001', source: 'commission', agentId: 'a001', accountId: 'acc003', commissionIds: ['acm009'], amount: 20.00,  currency: 'USD', status: 'paid',            applyAt: '2026-10-05T10:10:00Z', merchantReviewer: '张经理', merchantReviewAt: '2026-10-06T09:00:00Z', merchantSkip: false, riskHits: [], payoutMethod: 'offline', payAccount: '招商银行 **** 6666', payoutAt: '2026-10-07T09:30:00Z', payoutProof: '转账凭证_20261007.png', settledFlag: true, rejectReason: '' },
    { id: 'wd005', merchantId: 'm002', siteId: 's001', source: 'commission', agentId: 'a002', accountId: 'acc002', commissionIds: [], amount: 200.00, currency: 'USD', status: 'payout_pending', applyAt: '2026-10-12T08:30:00Z', merchantReviewer: '张经理', merchantReviewAt: '2026-10-12T09:00:00Z', merchantSkip: true, riskHits: [], payoutMethod: 'card', payAccount: '**** 1234', payoutAt: null, payoutProof: '', settledFlag: false, rejectReason: '' },
    { id: 'wd006', merchantId: 'm002', siteId: 's001', source: 'commission', agentId: 'a003', accountId: 'acc001', commissionIds: [], amount: 500.00, currency: 'USD', status: 'paid',             applyAt: '2026-10-01T11:00:00Z', merchantReviewer: '张经理', merchantReviewAt: '2026-10-01T12:00:00Z', merchantSkip: false, riskHits: [], payoutMethod: 'paypal', payAccount: 'acc001@paypal.com', payoutAt: '2026-10-02T09:00:00Z', payoutProof: 'PayPal打款回执_20261002.png', settledFlag: true, rejectReason: '' },
    /* 演示账号 acc009 的提现冻结单（对应 acm015 withdraw_pending） */
    { id: 'wd007', merchantId: 'm002', siteId: 's001', source: 'commission', agentId: 'a009', accountId: 'acc009', commissionIds: ['acm015'], amount: 15.00, currency: 'USD', status: 'merchant_review', applyAt: '2026-10-18T10:00:00Z', merchantReviewer: '', merchantReviewAt: null, merchantSkip: false, riskHits: [], payoutMethod: 'card', payAccount: '**** 4321', payoutAt: null, payoutProof: '', settledFlag: false, rejectReason: '' }
  ],
  /* 兼容旧调用：页面历史写法 agentWithdrawals 指向统一提现单 */
  get agentWithdrawals() { return this.withdrawals; },

  /* ================================================================
   * 26. Guests guest[] (site-level)
   * ================================================================ */
  guest: [
    { id: 'g001', merchantId: 'm002', siteId: 's001', sessionId: 'sess_8f3a', source: 'direct',   visitAt: '2026-10-09T09:12:00Z' },
    { id: 'g002', merchantId: 'm002', siteId: 's002', sessionId: 'sess_2b7c', source: 'campaign', visitAt: '2026-10-09T11:40:00Z' },
    { id: 'g003', merchantId: 'm002', siteId: 's001', sessionId: 'sess_5d1e', source: 'social',   visitAt: '2026-10-10T08:05:00Z' }
  ],

  /* ================================================================
   * 27. Member Levels memberLevels[]（商户级统一 + 归属站点 siteScope，BR-12/BR-63）
   *     siteScope: ['ALL'] = 全部站点共用；或 ['s001','s002'] 指定站点
   *     upThreshold / downThreshold：升级 / 降价阈值（累计消费 total、每月 monthly、每季度 quarterly）
   *     threshold：== upThreshold.total，兼容消费端等级卡片读取
   * ================================================================ */
  memberLevels: [
    {
      id: 'ml001', merchantId: 'm002', level: 1, name: '普通会员', siteScope: ['ALL'], currency: 'USD',
      threshold: 0, upThreshold: { total: 0, monthly: 0, quarterly: 0 }, downThreshold: { total: 0, monthly: 0, quarterly: 0 },
      benefits: '基础积分', benefitItems: [{ type: 'discount', value: 0 }]
    },
    {
      id: 'ml002', merchantId: 'm002', level: 2, name: '白银会员', siteScope: ['ALL'], currency: 'USD',
      threshold: 1000, upThreshold: { total: 1000, monthly: 200, quarterly: 500 }, downThreshold: { total: 500, monthly: 80, quarterly: 200 },
      benefits: '商品折扣 2% · 生日券', benefitItems: [{ type: 'discount', value: 2 }, { type: 'coupon', couponName: '生日券', qty: 1 }]
    },
    {
      id: 'ml003', merchantId: 'm002', level: 3, name: '黄金会员', siteScope: ['ALL'], currency: 'USD',
      threshold: 5000, upThreshold: { total: 5000, monthly: 800, quarterly: 2000 }, downThreshold: { total: 3000, monthly: 400, quarterly: 1000 },
      benefits: '商品折扣 4% · 优先发货', benefitItems: [{ type: 'discount', value: 4 }, { type: 'coupon', couponName: '满减券 $10', qty: 2 }]
    },
    {
      id: 'ml004', merchantId: 'm002', level: 4, name: '铂金会员', siteScope: ['ALL'], currency: 'USD',
      threshold: 20000, upThreshold: { total: 20000, monthly: 2500, quarterly: 6000 }, downThreshold: { total: 12000, monthly: 1200, quarterly: 3000 },
      benefits: '商品折扣 6% · 1v1 客户经理', benefitItems: [{ type: 'discount', value: 6 }, { type: 'coupon', couponName: '满减券 $30', qty: 3 }]
    },
    {
      id: 'ml005', merchantId: 'm002', level: 5, name: '钻石会员', siteScope: ['ALL'], currency: 'USD',
      threshold: 50000, upThreshold: { total: 50000, monthly: 6000, quarterly: 15000 }, downThreshold: { total: 30000, monthly: 3000, quarterly: 8000 },
      benefits: '商品折扣 8% · 专属活动', benefitItems: [{ type: 'discount', value: 8 }, { type: 'coupon', couponName: '满减券 $80', qty: 5 }]
    }
  ],

  /* ================================================================
   * 27b. Members members[]（会员档案，站点级归属，商户级等级体系）
   *      status: enabled 启用 | disabled 禁用（禁用后不参与升降级计算，保留等级）
   * ================================================================ */
  members: [
    { id: 'MB20260315001', merchantId: 'm002', siteId: 's001', accountId: 'acc001', levelId: 'ml003', status: 'enabled', totalSpend: 6820.00, monthSpend: 860.00, quarterSpend: 2140.00, joinedAt: '2026-03-15' },
    { id: 'MB20260402002', merchantId: 'm002', siteId: 's001', accountId: 'acc002', levelId: 'ml002', status: 'enabled', totalSpend: 1240.00, monthSpend: 120.00, quarterSpend: 430.00, joinedAt: '2026-04-02' },
    { id: 'MB20251220003', merchantId: 'm002', siteId: 's001', accountId: 'acc006', levelId: 'ml004', status: 'enabled', totalSpend: 23860.00, monthSpend: 2680.00, quarterSpend: 6420.00, joinedAt: '2025-12-20' },
    { id: 'MB20260610004', merchantId: 'm002', siteId: 's001', accountId: 'acc003', levelId: 'ml001', status: 'disabled', totalSpend: 320.00, monthSpend: 0.00, quarterSpend: 80.00, joinedAt: '2026-06-10' },
    { id: 'MB20250601005', merchantId: 'm002', siteId: 's001', accountId: 'acc007', levelId: 'ml003', status: 'enabled', totalSpend: 5480.00, monthSpend: 260.00, quarterSpend: 980.00, joinedAt: '2025-06-01' },
    { id: 'MB20260110006', merchantId: 'm002', siteId: 's002', accountId: 'acc004', levelId: 'ml002', status: 'enabled', totalSpend: 1680.00, monthSpend: 310.00, quarterSpend: 720.00, joinedAt: '2026-01-10' },
    { id: 'MB20260901007', merchantId: 'm002', siteId: 's002', accountId: 'acc007', levelId: 'ml002', status: 'disabled', totalSpend: 1120.00, monthSpend: 0.00, quarterSpend: 260.00, joinedAt: '2026-09-01' },
    { id: 'MB20260715008', merchantId: 'm002', siteId: 's001', accountId: 'acc004', levelId: 'ml001', status: 'enabled', totalSpend: 460.00, monthSpend: 90.00, quarterSpend: 210.00, joinedAt: '2026-07-15' },
    { id: 'MB20260220009', merchantId: 'm002', siteId: 's002', accountId: 'acc002', levelId: 'ml003', status: 'enabled', totalSpend: 5260.00, monthSpend: 420.00, quarterSpend: 1320.00, joinedAt: '2026-02-20' },
    { id: 'MB20260808010', merchantId: 'm002', siteId: 's001', accountId: 'acc006', levelId: 'ml002', status: 'enabled', totalSpend: 1390.00, monthSpend: 180.00, quarterSpend: 520.00, joinedAt: '2026-08-08' },
    { id: 'MB20260303011', merchantId: 'm002', siteId: 's002', accountId: 'acc001', levelId: 'ml005', status: 'enabled', totalSpend: 62480.00, monthSpend: 6420.00, quarterSpend: 15860.00, joinedAt: '2026-03-03' },
    { id: 'MB20260720012', merchantId: 'm002', siteId: 's001', accountId: 'acc007', levelId: 'ml001', status: 'enabled', totalSpend: 260.00, monthSpend: 60.00, quarterSpend: 140.00, joinedAt: '2026-07-20' },
    { id: 'MB20260505013', merchantId: 'm002', siteId: 's002', accountId: 'acc003', levelId: 'ml004', status: 'enabled', totalSpend: 21450.00, monthSpend: 1980.00, quarterSpend: 5240.00, joinedAt: '2026-05-05' },
    { id: 'MB20261001014', merchantId: 'm002', siteId: 's001', accountId: 'acc002', levelId: 'ml001', status: 'disabled', totalSpend: 180.00, monthSpend: 0.00, quarterSpend: 40.00, joinedAt: '2026-10-01' }
  ],

  /* ================================================================
   * 28. User Tags userTags[]（site-level）
   * ================================================================ */
  userTags: [
    { id: 'ut001', merchantId: 'm002', siteId: 's001', accountId: 'acc001', tag: 'High Value',   createdAt: '2026-10-01T08:00:00Z' },
    { id: 'ut002', merchantId: 'm002', siteId: 's001', accountId: 'acc006', tag: 'Enterprise Benefit', createdAt: '2026-10-02T08:00:00Z' },
    { id: 'ut003', merchantId: 'm002', siteId: 's002', accountId: 'acc003', tag: 'Active',     createdAt: '2026-10-03T08:00:00Z' },
    { id: 'ut004', merchantId: 'm002', siteId: 's001', accountId: 'acc002', tag: 'Newcomer',     createdAt: '2026-10-04T08:00:00Z' }
  ],

  /* ================================================================
   * 29. Favorites favorites[] (site-level)
   * ================================================================ */
  favorites: [
    { id: 'fav001', merchantId: 'm002', siteId: 's001', accountId: 'acc001', productId: 'p001', createdAt: '2026-10-01T08:00:00Z' },
    { id: 'fav002', merchantId: 'm002', siteId: 's001', accountId: 'acc006', productId: 'p005', createdAt: '2026-10-02T08:00:00Z' },
    { id: 'fav003', merchantId: 'm002', siteId: 's002', accountId: 'acc003', productId: 'p003', createdAt: '2026-10-03T08:00:00Z' }
  ],

  /* ================================================================
   * 30. Footprint footprint[] (site-level)
   * ================================================================ */
  footprint: [
    { id: 'fp001', merchantId: 'm002', siteId: 's001', accountId: 'acc001', productId: 'p001', visitedAt: '2026-10-01T09:00:00Z' },
    { id: 'fp002', merchantId: 'm002', siteId: 's001', accountId: 'acc001', productId: 'p002', visitedAt: '2026-10-01T09:05:00Z' },
    { id: 'fp003', merchantId: 'm002', siteId: 's001', accountId: 'acc006', productId: 'p005', visitedAt: '2026-10-02T10:00:00Z' },
    { id: 'fp004', merchantId: 'm002', siteId: 's002', accountId: 'acc002', productId: 'p003', visitedAt: '2026-10-03T11:00:00Z' }
  ],

  /* ================================================================
   * 31. Enterprise Benefit Grants benefitGrants[] (site-level BR-35/BR-36/BR-39)
   *     type: Product Benefit goods / Stored Value Balance
   *     status: created/sent/claimed/in_use/fulfilled
   *     validDays default 30; pendingCount = Pending Claim count
   * ================================================================ */
  benefitGrants: [
    { id: 'bg001', merchantId: 'm002', enterpriseId: 'e001', siteId: 's001', type: 'goods',  title: 'Gaming Welcome Pack',  totalQuota: 100, claimedCount: 30, usedCount: 20, status: 'sent',    validDays: 30, createdAt: '2026-09-20T08:00:00Z', sentAt: '2026-09-21T08:00:00Z', expireAt: '2026-10-21', pendingCount: 70 },
    { id: 'bg002', merchantId: 'm002', enterpriseId: 'e001', siteId: 's001', type: 'balance', title: 'Employee Wallet Top-Up',  totalQuota: 50,  claimedCount: 50, usedCount: 45, status: 'in_use',  validDays: 30, createdAt: '2026-09-15T08:00:00Z', sentAt: '2026-09-16T08:00:00Z', expireAt: '2026-10-16', pendingCount: 0 },
    { id: 'bg003', merchantId: 'm002', enterpriseId: 'e002', siteId: 's002', type: 'goods',  title: 'NA Employee Perks',  totalQuota: 80,  claimedCount: 10, usedCount: 5,  status: 'sent',    validDays: 30, createdAt: '2026-09-25T08:00:00Z', sentAt: '2026-09-26T08:00:00Z', expireAt: '2026-10-26', pendingCount: 70 },
    { id: 'bg004', merchantId: 'm002', enterpriseId: 'e001', siteId: 's001', type: 'goods',  title: 'New Hire Benefits',      totalQuota: 20,  claimedCount: 0,  usedCount: 0,  status: 'created', validDays: 30, createdAt: '2026-10-08T08:00:00Z', sentAt: null,                   expireAt: '2026-11-07', pendingCount: 20 },
    { id: 'bg005', merchantId: 'm002', enterpriseId: 'e001', siteId: 's001', type: 'balance', title: 'Q3 Performance Bonus', totalQuota: 30, claimedCount: 30, usedCount: 28, status: 'fulfilled', validDays: 30, createdAt: '2026-08-25T08:00:00Z', sentAt: '2026-08-26T08:00:00Z', expireAt: '2026-09-25', pendingCount: 0 },
    { id: 'bg006', merchantId: 'm002', enterpriseId: 'e001', siteId: 's001', type: 'balance', title: 'October Birthday Benefits', totalQuota: 15, claimedCount: 6, usedCount: 3, status: 'claimed', validDays: 30, createdAt: '2026-10-01T08:00:00Z', sentAt: '2026-10-02T08:00:00Z', expireAt: '2026-11-01', pendingCount: 9 },
    { id: 'bg007', merchantId: 'm002', enterpriseId: 'e001', siteId: 's001', type: 'balance', title: 'VIP Client Retention Fund', totalQuota: 60, claimedCount: 22, usedCount: 8, status: 'sent', validDays: 30, createdAt: '2026-10-05T08:00:00Z', sentAt: '2026-10-06T08:00:00Z', expireAt: '2026-11-05', pendingCount: 38 },
    { id: 'bg008', merchantId: 'm002', enterpriseId: 'e001', siteId: 's001', type: 'balance', title: 'Referral Reward Top-Up', totalQuota: 40, claimedCount: 0, usedCount: 0, status: 'created', validDays: 30, createdAt: '2026-10-09T08:00:00Z', sentAt: null, expireAt: '2026-11-09', pendingCount: 40 },
    { id: 'bg009', merchantId: 'm002', enterpriseId: 'e001', siteId: 's001', type: 'goods', title: 'Black Friday Client Gift Pack', totalQuota: 300, claimedCount: 120, usedCount: 60, status: 'claimed', validDays: 30, createdAt: '2026-10-10T08:00:00Z', sentAt: '2026-10-11T08:00:00Z', expireAt: '2026-11-10', pendingCount: 180 },
    { id: 'bg010', merchantId: 'm002', enterpriseId: 'e001', siteId: 's001', type: 'goods', title: 'Q4 Partner Reward Bundle', totalQuota: 120, claimedCount: 120, usedCount: 45, status: 'in_use', validDays: 30, createdAt: '2026-10-02T08:00:00Z', sentAt: '2026-10-03T08:00:00Z', expireAt: '2026-11-02', pendingCount: 0 },
    { id: 'bg011', merchantId: 'm002', enterpriseId: 'e001', siteId: 's001', type: 'goods', title: 'Holiday Season Voucher', totalQuota: 50, claimedCount: 50, usedCount: 50, status: 'fulfilled', validDays: 30, createdAt: '2026-09-28T08:00:00Z', sentAt: '2026-09-29T08:00:00Z', expireAt: '2026-10-29', pendingCount: 0 },
  ],

  /* ================================================================
   * 32. Enterprise Purchase Price Rules enterprisePriceRules[]（BR-67）
   *     enterpriseId+siteId+productId+price; can be lower than site price, ≥ supply price; empty fallback to site price
   * ================================================================ */
  enterprisePriceRules: [
    { id: 'epr001', merchantId: 'm002', enterpriseId: 'e001', siteId: 's001', productId: 'p001', price: 6.50, currency: 'USD', createdAt: '2026-09-10T08:00:00Z', updatedAt: '2026-09-20T08:00:00Z' },
    { id: 'epr002', merchantId: 'm002', enterpriseId: 'e001', siteId: 's001', productId: 'p002', price: null,  currency: 'USD', createdAt: '2026-09-10T08:00:00Z', updatedAt: null },
    { id: 'epr003', merchantId: 'm002', enterpriseId: 'e002', siteId: 's002', productId: 'p003', price: 12.00, currency: 'USD', createdAt: '2026-09-12T08:00:00Z', updatedAt: '2026-09-22T08:00:00Z' },
    { id: 'epr004', merchantId: 'm002', enterpriseId: 'e001', siteId: 's001', productId: 'p005', price: 13.50, currency: 'USD', createdAt: '2026-09-14T08:00:00Z', updatedAt: '2026-09-24T08:00:00Z' }
  ],

  /* ================================================================
   * 33. Enterprise Purchase Orders enterprisePurchaseOrders[] (BR-28/BR-72)
   *     Non-refundable (isReturnable=false); share = purchase qty; recipient merchant; can reference orders(enterprise)
   * ================================================================ */
  enterprisePurchaseOrders: [
    { id: 'epo001', merchantId: 'm002', enterpriseId: 'e001', siteId: 's001', productId: 'p002', quantity: 100, unitPrice: 1.50,  amount: 150.00,  currency: 'USD', status: 'completed', isReturnable: false, orderRef: 'o011', createdAt: '2026-10-03T10:00:00Z' },
    { id: 'epo002', merchantId: 'm002', enterpriseId: 'e001', siteId: 's001', productId: 'p001', quantity: 50,  unitPrice: 5.99,  amount: 299.50,  currency: 'USD', status: 'paid',      isReturnable: false, orderRef: 'o012', createdAt: '2026-10-08T14:00:00Z' },
    { id: 'epo003', merchantId: 'm002', enterpriseId: 'e002', siteId: 's002', productId: 'p003', quantity: 30,  unitPrice: 10.99, amount: 329.70,  currency: 'USD', status: 'completed', isReturnable: false, orderRef: null,   createdAt: '2026-10-05T09:00:00Z' },
    { id: 'epo004', merchantId: 'm002', enterpriseId: 'e001', siteId: 's001', productId: 'p001', quantity: 200, unitPrice: 5.99,  amount: 1198.00, currency: 'USD', status: 'fulfilled', isReturnable: false, orderRef: null,   createdAt: '2026-10-07T11:00:00Z' }
  ],

  /* ================================================================
   * 34. Enterprise Site Stored Value Wallet enterpriseWallet[] (No expiry BR-68)
   * ================================================================ */
  enterpriseWallet: [
    { id: 'ew001', merchantId: 'm002', enterpriseId: 'e001', siteId: 's001', balance: 5000.00, currency: 'USD', status: 'active', lastUpdated: '2026-10-06T08:00:00Z' },
    { id: 'ew002', merchantId: 'm002', enterpriseId: 'e002', siteId: 's002', balance: 2000.00, currency: 'USD', status: 'active', lastUpdated: '2026-10-07T08:00:00Z' }
  ],

  /* ================================================================
   * 36. Enterprise Verify Orders enterpriseVerifyOrders[]
   *     企业端通过「发放工具」发放给客户 → 客户在消费端领取并完成核销的订单
   *     客户名称口径：领用客户（accountId），即企业发放到的、在消费端实际领取核销的客户；
   *                  采购方企业（enterpriseId）在详情页展示
   *     status 三态：pending 待核销 ──▶ verified 已核销（终态）
   *                  pending/已发放 ──▶ voided 已失效（终态，发放撤销或权益作废，须填 voidReason）
   *     外键：enterpriseId→enterprises；accountId→accounts；grantId→benefitGrants；
   *           productId→products（type=goods）；couponId→coupons（type=coupon）
   * ================================================================ */
  enterpriseVerifyOrders: [
    { id: 'VO20261001001', merchantId: 'm002', siteId: 's001', enterpriseId: 'e001', accountId: 'acc001', grantId: 'bg001', type: 'goods',   productId: 'p001', couponId: null,   quantity: 1, unitValue: 6.99,  value: 6.99,  currency: 'USD', status: 'verified', sentAt: '2026-09-21T08:00:00Z', claimedAt: '2026-10-02T09:10:00Z', verifiedAt: '2026-10-02T09:40:00Z', voidReason: null, createdAt: '2026-09-21T08:00:00Z' },
    { id: 'VO20261001002', merchantId: 'm002', siteId: 's001', enterpriseId: 'e001', accountId: 'acc002', grantId: 'bg001', type: 'goods',   productId: 'p002', couponId: null,   quantity: 2, unitValue: 1.80,  value: 3.60,  currency: 'USD', status: 'verified', sentAt: '2026-09-21T08:00:00Z', claimedAt: '2026-10-02T14:20:00Z', verifiedAt: '2026-10-02T15:05:00Z', voidReason: null, createdAt: '2026-09-21T08:00:00Z' },
    { id: 'VO20261003001', merchantId: 'm002', siteId: 's001', enterpriseId: 'e001', accountId: 'acc003', grantId: 'bg002', type: 'balance', productId: null,   couponId: null,   quantity: 1, unitValue: 20.00, value: 20.00, currency: 'USD', status: 'verified', sentAt: '2026-09-16T08:00:00Z', claimedAt: '2026-10-03T10:00:00Z', verifiedAt: '2026-10-03T10:30:00Z', voidReason: null, createdAt: '2026-09-16T08:00:00Z' },
    { id: 'VO20261005001', merchantId: 'm002', siteId: 's001', enterpriseId: 'e001', accountId: 'acc007', grantId: 'bg001', type: 'goods',   productId: 'p005', couponId: null,   quantity: 1, unitValue: 14.00, value: 14.00, currency: 'USD', status: 'verified', sentAt: '2026-09-21T08:00:00Z', claimedAt: '2026-10-05T11:15:00Z', verifiedAt: '2026-10-05T11:40:00Z', voidReason: null, createdAt: '2026-09-21T08:00:00Z' },
    { id: 'VO20261008001', merchantId: 'm002', siteId: 's001', enterpriseId: 'e001', accountId: 'acc004', grantId: 'bg001', type: 'coupon',  productId: null,   couponId: 'cp001', quantity: 1, unitValue: 5.00,  value: 5.00,  currency: 'USD', status: 'pending',  sentAt: '2026-09-21T08:00:00Z', claimedAt: '2026-10-08T09:20:00Z', verifiedAt: null, voidReason: null, createdAt: '2026-09-21T08:00:00Z' },
    { id: 'VO20261009001', merchantId: 'm002', siteId: 's001', enterpriseId: 'e001', accountId: 'acc006', grantId: 'bg001', type: 'goods',   productId: 'p007', couponId: null,   quantity: 1, unitValue: 13.99, value: 13.99, currency: 'USD', status: 'pending',  sentAt: '2026-09-21T08:00:00Z', claimedAt: '2026-10-09T16:40:00Z', verifiedAt: null, voidReason: null, createdAt: '2026-09-21T08:00:00Z' },
    { id: 'VO20261010001', merchantId: 'm002', siteId: 's002', enterpriseId: 'e002', accountId: 'acc006', grantId: 'bg003', type: 'goods',   productId: 'p003', couponId: null,   quantity: 1, unitValue: 12.99, value: 12.99, currency: 'USD', status: 'verified', sentAt: '2026-09-26T08:00:00Z', claimedAt: '2026-10-10T08:50:00Z', verifiedAt: '2026-10-10T09:15:00Z', voidReason: null, createdAt: '2026-09-26T08:00:00Z' },
    { id: 'VO20261010002', merchantId: 'm002', siteId: 's002', enterpriseId: 'e002', accountId: 'acc007', grantId: 'bg003', type: 'goods',   productId: 'p007', couponId: null,   quantity: 2, unitValue: 13.99, value: 27.98, currency: 'USD', status: 'verified', sentAt: '2026-09-26T08:00:00Z', claimedAt: '2026-10-10T13:30:00Z', verifiedAt: '2026-10-10T14:00:00Z', voidReason: null, createdAt: '2026-09-26T08:00:00Z' },
    { id: 'VO20261011001', merchantId: 'm002', siteId: 's002', enterpriseId: 'e002', accountId: 'acc002', grantId: 'bg003', type: 'coupon',  productId: null,   couponId: 'cp003', quantity: 1, unitValue: 3.00,  value: 3.00,  currency: 'USD', status: 'pending',  sentAt: '2026-09-26T08:00:00Z', claimedAt: '2026-10-11T10:05:00Z', verifiedAt: null, voidReason: null, createdAt: '2026-09-26T08:00:00Z' },
    { id: 'VO20261012001', merchantId: 'm002', siteId: 's002', enterpriseId: 'e002', accountId: 'acc006', grantId: 'bg003', type: 'balance', productId: null,   couponId: null,   quantity: 1, unitValue: 15.00, value: 15.00, currency: 'USD', status: 'verified', sentAt: '2026-09-26T08:00:00Z', claimedAt: '2026-10-12T09:00:00Z', verifiedAt: '2026-10-12T09:25:00Z', voidReason: null, createdAt: '2026-09-26T08:00:00Z' },
    { id: 'VO20260928001', merchantId: 'm002', siteId: 's001', enterpriseId: 'e001', accountId: 'acc003', grantId: 'bg002', type: 'balance', productId: null,   couponId: null,   quantity: 1, unitValue: 20.00, value: 20.00, currency: 'USD', status: 'voided',   sentAt: '2026-09-16T08:00:00Z', claimedAt: '2026-09-28T08:10:00Z', verifiedAt: null, voidReason: '发放撤销：员工离职，企业回收未使用权益', createdAt: '2026-09-16T08:00:00Z' },
    { id: 'VO20261004001', merchantId: 'm002', siteId: 's001', enterpriseId: 'e001', accountId: 'acc007', grantId: 'bg001', type: 'goods',   productId: 'p001', couponId: null,   quantity: 1, unitValue: 6.99,  value: 6.99,  currency: 'USD', status: 'voided',   sentAt: '2026-09-21T08:00:00Z', claimedAt: '2026-10-04T15:20:00Z', verifiedAt: null, voidReason: '权益作废：超出发放批次 30 天有效期未核销', createdAt: '2026-09-21T08:00:00Z' }
  ],

  /* ================================================================
   * 35. Suppliers suppliers[] (W0 Data Base / D-6 Display Strategy)
   *     Fields aligned with admin/suppliers.html SEED_SUPPLIERS:
   *     id/name/code/contact/phone/source/entityType/supplyMode/status/health/createdAt
   *     displayStrategy: 'real' — shows real-name store (consumer sees supplier name + store page)
   *                    | 'anonymous' — shows as Marketplace Seller (major channel/G2A mode)
   *     rating: consumer store-page display rating (5-point scale)
   *     Distribution: 14 total — 9 real (self-built/vertical micro-supplier), 5 anonymous (G2A/Kinguin/
   *           CodesWholesale/Giftaway/Razer Gold etc. major channel platforms)
   * ================================================================ */
  suppliers: [
    { id: 'SUP001', name: 'MOL Accessportal Sdn Bhd', code: 'CMCC_OFFICIAL', contact: 'Ahmad Razak', phone: '+60-3-7890-1234', source: 'real', entityType: 'Enterprise', supplyMode: 'PIN Pool', status: 'normal', health: 95, rating: 4.8, displayStrategy: 'real', createdAt: '2025-08-12 10:23', description: 'Established Southeast Asian prepaid card & digital goods distributor, ample PIN pool inventory, specializing in game top-up & subscription codes, reliable fulfillment.' },
    { id: 'SUP002', name: 'Razer Online Pte Ltd', code: 'TENCENT_VIDEO', contact: 'Jennifer Lee', phone: '+65-8234-4455', source: 'real', entityType: 'Enterprise', supplyMode: 'PIN Pool', status: 'normal', health: 88, rating: 4.6, displayStrategy: 'real', createdAt: '2025-09-05 14:45', description: 'Long-term digital entertainment PIN supplier, specializing in video subscriptions & game top-up cards, strong bulk supply capability.' },
    { id: 'SUP003', name: 'G2A Global Digital Marketplace', code: 'G2A_GLOBAL', contact: 'Michał Nowak', phone: '+48 602 123 210', source: 'G2A', entityType: 'Enterprise', supplyMode: 'Direct API', status: 'normal', health: 72, rating: 4.2, displayStrategy: 'anonymous', createdAt: '2025-10-22 09:18', description: 'Global large-scale digital goods marketplace, API direct-connect to massive game keys & platform gift cards, displayed anonymously as marketplace seller on consumer side.' },
    { id: 'SUP004', name: 'Kinguin Game Distribution', code: 'KINGUIN_GLOBAL', contact: 'Kowalski Jan', phone: '+48 698 331 880', source: 'Kinguin', entityType: 'Enterprise', supplyMode: 'Direct API', status: 'normal', health: 91, rating: 4.5, displayStrategy: 'anonymous', createdAt: '2025-11-08 16:32', description: 'Leading European game key distribution platform, full range of API direct top-up & PIN categories, anonymous supply via major channel.' },
    { id: 'SUP005', name: 'PlayVault Direct Top-Up', code: 'PLAYVAULT_DTU', contact: 'Thomas Berg', phone: '+1-650-555-0199', source: 'real', entityType: 'Enterprise', supplyMode: 'No PIN Pool', status: 'normal', health: 55, rating: 3.9, displayStrategy: 'real', createdAt: '2026-07-15 11:08', description: 'Game publisher direct top-up partner, specializing in popular mobile game diamond/point direct top-up, instant delivery without PIN pool.' },
    { id: 'SUP006', name: 'CodesWholesale Digital', code: 'CW_GLOBAL', contact: 'Piotr Wiśniewski', phone: '+48 512 660 552', source: 'CodesWholesale', entityType: 'Enterprise', supplyMode: 'Direct API', status: 'terminated', health: 38, rating: 3.2, displayStrategy: 'anonymous', createdAt: '2026-01-20 13:55', description: 'European automated game key wholesale platform, partnership terminated due to substandard fulfillment rate (legacy major channel, anonymous).' },
    { id: 'SUP007', name: 'Giftaway Gift Card Platform', code: 'GIFTAWAY_US', contact: 'Emily Clark', phone: '+1 415 220 4477', source: 'Giftaway', entityType: 'Enterprise', supplyMode: 'Direct API', status: 'normal', health: 86, rating: 4.4, displayStrategy: 'anonymous', createdAt: '2026-02-14 08:42', description: 'Major North American gift card B2B platform, API supply for Apple/Google premium stored-value cards, displayed anonymously on consumer side.' },
    { id: 'SUP008', name: 'Razer Gold Digital', code: 'RAZER_GOLD', contact: 'Daniel Tan', phone: '+65 8123 9911', source: 'Razer Gold', entityType: 'Enterprise', supplyMode: 'Direct API', status: 'disabled', health: 60, rating: 4.0, displayStrategy: 'anonymous', createdAt: '2026-03-30 15:28', description: 'Global mainstream game stored-value channel Razer Gold PIN direct-connect, temporarily suspended for compliance review (major channel, anonymous).' },
    { id: 'SUP009', name: 'Marco Rossi (Individual)', code: 'INDV_MARCO', contact: 'Marco Rossi', phone: '+39-347-123-4567', source: 'real', entityType: 'Individual', supplyMode: 'PIN Pool', status: 'normal', health: 82, rating: 4.3, displayStrategy: 'real', createdAt: '2026-07-28 16:40', description: 'Individual PIN micro-supplier, specializing in niche game top-up cards, real-name shop, small volume but timely fulfillment.' },
    { id: 'SUP010', name: 'SEA Digital Hub Pte Ltd', code: 'SEA_DIGITAL_HUB', contact: 'Kenji Nakamura', phone: '+65-9123-7788', source: 'real', entityType: 'Enterprise', supplyMode: 'PIN Pool', status: 'normal', health: 76, rating: 4.1, displayStrategy: 'real', createdAt: '2026-05-19 09:47', description: 'Cross-border digital goods enterprise based in Singapore, specializing in SEA mobile game top-up cards/diamond PIN, real-name supply with broad category coverage.' },
    { id: 'SUP011', name: 'Carlos Mendez (Individual)', code: 'INDV_CARLOS', contact: 'Carlos Mendez', phone: '+34-612-345-678', source: 'real', entityType: 'Individual', supplyMode: 'No PIN Pool', status: 'disabled', health: 0, rating: 2.8, displayStrategy: 'real', createdAt: '2026-06-03 20:15', description: 'Individual PIN supplier, disabled & circuit-broken due to repeated late delivery, archive retained.' },
    { id: 'SUP012', name: 'Global Digital Distribution FZE', code: 'GDD_DUBAI', contact: 'Ahmed Al Farsi', phone: '+971 50 664 2210', source: 'real', entityType: 'Enterprise', supplyMode: 'Direct API', status: 'normal', health: 100, rating: 4.9, displayStrategy: 'real', createdAt: '2025-06-18 07:52', description: 'Dubai-registered self-built digital goods distribution enterprise, platform-direct API with perfect SLA, real-name flagship supplier.' },
    { id: 'SUP013', name: 'Animate Digital (Tokyo)', code: 'ANIMATE_JP', contact: 'Kenji Sato', phone: '+81-90-1234-5678', source: 'G2A', entityType: 'Enterprise', supplyMode: 'Direct API', status: 'normal', health: 68, rating: 4.0, displayStrategy: 'real', createdAt: '2026-04-27 10:06', description: 'Japanese anime & gaming vertical small supplier, settled via G2A channel but operated under own real-name store, specializing in JP-region games & subscription codes.' },
    { id: 'SUP014', name: 'Apex Virtual Goods Ltd', code: 'APEX_LONDON', contact: 'William Huang', phone: '+44-7900-123-456', source: 'Giftaway', entityType: 'Enterprise', supplyMode: 'PIN Pool', status: 'normal', health: 79, rating: 4.2, displayStrategy: 'real', createdAt: '2026-08-30 18:33', description: 'London-based virtual goods trader, gift card/subscription PIN pool supply, rich niche subscription categories, real-name display.' }
  ],

  /* ================================================================
   * 37. Distribution Orders distributionOrders[]（OQ-5 卡B 末尾纯追加）
   *     带分享标识成交的 mall 订单佣金视角；平台端跨商户只读监管
   *     activityStatus 为下单快照：active 进行中 / paused 已暂停 / ended 已结束 / terminated 平台终止
   *       （终止态运行时由 localStorage['fuloma:admin-activity-term'] 覆盖合并，快照不再改写）
   *     status: pending 待结算 / settled 已结算（终态）/ invalid 已失效（全额退款，终态）
   *     razerFlag: 雷蛇 Direct API 直充单（派生口径 OQ-8：siteProducts→suppliers
   *                source='Razer Gold' 且 supplyMode='Direct API'），不可退，invalid 不可达
   *     m001 为 API 预付商户无站点，siteId=null；m003 为禁用商户，保留 2 条历史单
   * ================================================================ */
  distributionOrders: [
    /* —— m002 / s001 / ma004 进行中（marketingActivities 真实分销活动，4 条供终止联动演示，含在途 pending）—— */
    { id: 'DO20261008001', orderNo: 'MO20261008091', merchantId: 'm002', siteId: 's001', activityId: 'ma004', activityName: 'Affiliate Ambassador Program', activityStatus: 'active', distributor: 'Hoshino Lin', distributorCode: 'A8K2QM', buyer: 'James Wilson',     productId: 'p001', productName: 'MLBB 50+5 Diamonds',          amount: 6.99,  rate: 0.10, currency: 'USD', status: 'pending', createTime: '2026-10-08T10:30:00Z', finishTime: null,                 razerFlag: false, refundFlag: false },
    { id: 'DO20260920002', orderNo: 'MO20260920114', merchantId: 'm002', siteId: 's001', activityId: 'ma004', activityName: 'Affiliate Ambassador Program', activityStatus: 'active', distributor: 'Mu Zili',    distributorCode: 'F3X9ZP', buyer: 'Sarah Chen',      productId: 'p001', productName: 'MLBB 50+5 Diamonds',          amount: 6.99,  rate: 0.10, currency: 'USD', status: 'settled', createTime: '2026-09-20T11:14:00Z', finishTime: '2026-09-28T10:00:00Z', razerFlag: false, refundFlag: false },
    { id: 'DO20260925003', orderNo: 'MO20260925077', merchantId: 'm002', siteId: 's001', activityId: 'ma004', activityName: 'Affiliate Ambassador Program', activityStatus: 'active', distributor: 'A Jie',      distributorCode: 'K7M2WD', buyer: 'Michael Brown',    productId: 'p005', productName: 'Nintendo eShop USD 10',       amount: 14.00, rate: 0.08, currency: 'USD', status: 'settled', createTime: '2026-09-25T09:05:00Z', finishTime: '2026-10-03T08:00:00Z', razerFlag: false, refundFlag: false },
    { id: 'DO20261010004', orderNo: 'MO20261010033', merchantId: 'm002', siteId: 's001', activityId: 'ma004', activityName: 'Affiliate Ambassador Program', activityStatus: 'active', distributor: 'Ning Meng',   distributorCode: 'Q4T8YN', buyer: 'Alice Nakamura',   productId: 'p002', productName: 'Free Fire 100+10 Diamonds',    amount: 1.80,  rate: 0.12, currency: 'USD', status: 'pending', createTime: '2026-10-10T14:22:00Z', finishTime: null,                 razerFlag: false, refundFlag: false },

    /* —— m002 / s002 / DS002 已暂停（快照，对齐商户端分销活动种子；含 1 条雷蛇 settled 不可退行）—— */
    { id: 'DO20261006005', orderNo: 'MO20261006058', merchantId: 'm002', siteId: 's002', activityId: 'DS002', activityName: '会员专区高佣',                       activityStatus: 'paused', distributor: 'Da Xiong',   distributorCode: 'H5R3BC', buyer: 'James Wilson',     productId: 'p003', productName: 'Razer Gold 10 USD PIN',        amount: 12.99, rate: 0.15, currency: 'USD', status: 'settled', createTime: '2026-10-06T16:40:00Z', finishTime: '2026-10-13T16:40:00Z', razerFlag: true,  refundFlag: false },
    { id: 'DO20261009006', orderNo: 'MO20261009120', merchantId: 'm002', siteId: 's002', activityId: 'DS002', activityName: '会员专区高佣',                       activityStatus: 'paused', distributor: 'Rhea Koh',   distributorCode: 'R2P6LK', buyer: 'David Park',       productId: 'p007', productName: 'Google Play 10 USD Gift Card', amount: 13.99, rate: 0.12, currency: 'USD', status: 'pending', createTime: '2026-10-09T20:15:00Z', finishTime: null,                 razerFlag: false, refundFlag: false },
    { id: 'DO20261002007', orderNo: 'MO20261002045', merchantId: 'm002', siteId: 's002', activityId: 'DS002', activityName: '会员专区高佣',                       activityStatus: 'paused', distributor: 'Tariq Aziz', distributorCode: 'T9N4VE', buyer: 'Sarah Chen',       productId: 'p006', productName: 'Discord Nitro Monthly',        amount: 15.99, rate: 0.10, currency: 'USD', status: 'settled', createTime: '2026-10-02T11:30:00Z', finishTime: '2026-10-10T11:30:00Z', razerFlag: false, refundFlag: false },
    { id: 'DO20261001008', orderNo: 'MO20261001208', merchantId: 'm002', siteId: 's002', activityId: 'DS002', activityName: '会员专区高佣',                       activityStatus: 'paused', distributor: 'Hoshino Lin', distributorCode: 'A8K2QM', buyer: 'David Park',       productId: 'p002', productName: 'Free Fire 100+10 Diamonds',    amount: 1.80,  rate: 0.12, currency: 'USD', status: 'settled', createTime: '2026-10-01T18:05:00Z', finishTime: '2026-10-09T18:05:00Z', razerFlag: false, refundFlag: false },

    /* —— m002 / s001 / DS004 已结束（快照，对齐商户端暑期大促分销；含 1 条非雷蛇 invalid 全额退款）—— */
    { id: 'DO20260610009', orderNo: 'MO20260610066', merchantId: 'm002', siteId: 's001', activityId: 'DS004', activityName: '暑期大促分销',                       activityStatus: 'ended',  distributor: 'Mu Zili',    distributorCode: 'F3X9ZP', buyer: 'Michael Brown',    productId: 'p001', productName: 'MLBB 50+5 Diamonds',          amount: 6.99,  rate: 0.20, currency: 'USD', status: 'settled', createTime: '2026-06-10T09:40:00Z', finishTime: '2026-06-18T09:40:00Z', razerFlag: false, refundFlag: false },
    { id: 'DO20260618010', orderNo: 'MO20260618130', merchantId: 'm002', siteId: 's001', activityId: 'DS004', activityName: '暑期大促分销',                       activityStatus: 'ended',  distributor: 'A Jie',      distributorCode: 'K7M2WD', buyer: 'Emma Davis',       productId: 'p002', productName: 'Free Fire 100+10 Diamonds',    amount: 1.80,  rate: 0.12, currency: 'USD', status: 'invalid', createTime: '2026-06-18T13:02:00Z', finishTime: '2026-06-22T10:00:00Z', razerFlag: false, refundFlag: true  },

    /* —— m001 API 预付商户（无站点 siteId=null，历史分销合作快照活动，跨商户出数演示）—— */
    { id: 'DO20261005011', orderNo: 'MO20261005001', merchantId: 'm001', siteId: null,  activityId: 'DA-RAPID-01', activityName: 'RapidGame Partner Share', activityStatus: 'ended', distributor: 'Tariq Aziz', distributorCode: 'T9N4VE', buyer: 'Bob Smith',        productId: 'p001', productName: 'MLBB 50+5 Diamonds',          amount: 4.63,  rate: 0.08, currency: 'USD', status: 'settled', createTime: '2026-10-05T07:00:00Z', finishTime: '2026-10-12T07:00:00Z', razerFlag: false, refundFlag: false },
    { id: 'DO20261006012', orderNo: 'MO20261006002', merchantId: 'm001', siteId: null,  activityId: 'DA-RAPID-01', activityName: 'RapidGame Partner Share', activityStatus: 'ended', distributor: 'Da Xiong',   distributorCode: 'H5R3BC', buyer: 'Bob Smith',        productId: 'p001', productName: 'MLBB 50+5 Diamonds',          amount: 4.63,  rate: 0.08, currency: 'USD', status: 'pending', createTime: '2026-10-06T09:00:00Z', finishTime: null,                 razerFlag: false, refundFlag: false },

    /* —— m003 禁用商户历史单（s003 已关闭；1 条 settled 平台终止活动 + 1 条非雷蛇 invalid，禁用后无任何处置入口）—— */
    { id: 'DO20250220013', orderNo: 'MO20250220018', merchantId: 'm003', siteId: 's003', activityId: 'DA-STELLAR-01', activityName: 'Stellar Launch Share',   activityStatus: 'terminated', distributor: 'Rhea Koh',  distributorCode: 'R2P6LK', buyer: 'U80031',           productId: 'p001', productName: 'MLBB 50+5 Diamonds',          amount: 7.50,  rate: 0.10, currency: 'USD', status: 'settled', createTime: '2025-02-20T10:00:00Z', finishTime: '2025-02-28T10:00:00Z', razerFlag: false, refundFlag: false },
    { id: 'DO20250302014', orderNo: 'MO20250302027', merchantId: 'm003', siteId: 's003', activityId: 'DA-STELLAR-02', activityName: 'Spring Referral Reward', activityStatus: 'ended',  distributor: 'Ning Meng',  distributorCode: 'Q4T8YN', buyer: 'U80042',           productId: 'p001', productName: 'MLBB 50+5 Diamonds',          amount: 7.50,  rate: 0.10, currency: 'USD', status: 'invalid', createTime: '2025-03-02T15:20:00Z', finishTime: '2025-03-10T11:00:00Z', razerFlag: false, refundFlag: true  }
  ]

};

/* ================================================================
 * 运行时持久化覆盖层 window.TDBRT（2026-11-09）：原型无后端，跨页 / 跨端写操作落 localStorage，
 * 本文件加载时回写到 TDB，消费端、商户端、平台端读到同一份订单 / 提现单 / 佣金：
 *   fulomax_orders_extra           消费端下单新建的订单（状态取 fuloma_order_v2 叠加层）
 *   fulomax_withdrawals_extra      消费端提交的提现单
 *   fulomax_withdrawal_overrides   提现单审核 / 打款 / 失败 / 驳回后的字段（{ 提现单 ID: 字段 }）
 *   fulomax_commission_overrides   佣金状态 / 金额（[{ id, status, withdrawOrderId, amount }]）
 *   fulomax_commission_splits      提现拆分出的佣金子记录（splitFrom = 原佣金 ID）
 * 规则：提现只冻结申请金额，整条不够扣时拆分；驳回时子记录并回原佣金（原佣金已不在可提现状态时，子记录自身解冻）
 * ================================================================ */
(function () {
  var K = { orders: 'fulomax_orders_extra', orderOv: 'fuloma_order_v2', wds: 'fulomax_withdrawals_extra', wdPatch: 'fulomax_withdrawal_overrides', comm: 'fulomax_commission_overrides', split: 'fulomax_commission_splits' };
  var applied = false;
  function read(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v === null || v === undefined ? d : v; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function round(n) { return Math.round(Number(n || 0) * 100) / 100; }
  function comms() { return window.TDB.agentCommissions || []; }
  function commById(id) { return comms().filter(function (c) { return c.id === id; })[0] || null; }
  function linked(w) {
    var ids = (w && w.commissionIds) || [];
    return comms().filter(function (c) { return ids.indexOf(c.id) >= 0 || (c.withdrawOrderId && c.withdrawOrderId === w.id); });
  }
  function saveComm(c) {
    var list = read(K.comm, []).filter(function (o) { return o.id !== c.id; });
    list.push({ id: c.id, status: c.status, withdrawOrderId: c.withdrawOrderId || '', amount: c.amount });
    write(K.comm, list);
  }
  function dropComm(c) {
    window.TDB.agentCommissions = comms().filter(function (x) { return x.id !== c.id; });
    write(K.split, read(K.split, []).filter(function (x) { return x.id !== c.id; }));
    write(K.comm, read(K.comm, []).filter(function (x) { return x.id !== c.id; }));
  }
  var RT = {
    apply: function () {
      if (applied || !window.TDB) return;
      applied = true;
      var T = window.TDB, seen = {};
      var ov = read(K.orderOv, {});
      (T.orders || []).forEach(function (o) { seen[o.id] = true; });
      read(K.orders, []).forEach(function (o) {
        if (!o || !o.id || seen[o.id]) return;
        seen[o.id] = true;
        if (ov[o.id] && ov[o.id].status) o.status = ov[o.id].status;
        T.orders.push(o);
      });
      seen = {};
      comms().forEach(function (c) { seen[c.id] = true; });
      read(K.split, []).forEach(function (c) { if (c && c.id && !seen[c.id]) { seen[c.id] = true; comms().push(c); } });
      var cmap = {};
      read(K.comm, []).forEach(function (o) { cmap[o.id] = o; });
      comms().forEach(function (c) {
        var o = cmap[c.id];
        if (!o) return;
        c.status = o.status;
        c.withdrawOrderId = o.withdrawOrderId || '';
        if (o.amount !== undefined && o.amount !== null) c.amount = o.amount;
      });
      seen = {};
      (T.withdrawals || []).forEach(function (w) { seen[w.id] = true; });
      read(K.wds, []).forEach(function (w) { if (w && w.id && !seen[w.id]) { seen[w.id] = true; T.withdrawals.unshift(w); } });
      var wmap = read(K.wdPatch, {});
      (T.withdrawals || []).forEach(function (w) { if (wmap[w.id]) Object.assign(w, wmap[w.id]); });
    },
    addOrder: function (order) {
      var T = window.TDB;
      if (!(T.orders || []).some(function (o) { return o.id === order.id; })) T.orders.push(order);
      var list = read(K.orders, []).filter(function (o) { return o.id !== order.id; });
      list.push(order);
      return write(K.orders, list);
    },
    /* 先进先出冻结 amount：candidates 为页面算出的可提现佣金；不够整条时拆分，返回提现单 commissionIds */
    freezeCommissions: function (candidates, amount, wdId) {
      var remain = round(amount), ids = [];
      (candidates || []).slice().sort(function (a, b) { return (a.createdAt || '').localeCompare(b.createdAt || ''); }).forEach(function (x) {
        if (remain <= 0) return;
        var c = commById(x.id);
        if (!c || c.status !== 'settled') return;
        var a = round(c.amount);
        if (a <= remain) {
          c.status = 'withdraw_pending'; c.withdrawOrderId = wdId;
          saveComm(c); ids.push(c.id); remain = round(remain - a);
        } else {
          var child = Object.assign({}, c, { id: c.id + '-' + wdId, amount: remain, status: 'withdraw_pending', withdrawOrderId: wdId, splitFrom: c.id });
          c.amount = round(a - remain);
          comms().push(child);
          var sp = read(K.split, []); sp.push(child); write(K.split, sp);
          saveComm(c); ids.push(child.id); remain = 0;
        }
      });
      return ids;
    },
    addWithdrawal: function (wd) {
      window.TDB.withdrawals.unshift(wd);
      var list = read(K.wds, []); list.unshift(wd);
      return write(K.wds, list);
    },
    saveWithdrawal: function (w) {
      var map = read(K.wdPatch, {});
      map[w.id] = Object.assign({}, w);
      return write(K.wdPatch, map);
    },
    /* 已打款：关联佣金 → withdrawn */
    settleCommissions: function (w) {
      linked(w).forEach(function (c) { c.status = 'withdrawn'; c.withdrawOrderId = w.id; saveComm(c); });
    },
    /* 驳回：关联佣金解冻回 settled；拆分子记录并回原佣金 */
    releaseCommissions: function (w) {
      linked(w).forEach(function (c) {
        if (c.status !== 'withdraw_pending') return;
        var p = c.splitFrom ? commById(c.splitFrom) : null;
        if (p && p.status === 'settled') {
          p.amount = round(Number(p.amount) + Number(c.amount));
          saveComm(p); dropComm(c);
          return;
        }
        c.status = 'settled'; c.withdrawOrderId = '';
        saveComm(c);
      });
    }
  };
  window.TDBRT = RT;
  RT.apply();
})();

/* ================================================================
 * Site persistence merge — merchant 'Create Mall' new sites stored in localStorage
 * localStorage['fuloma:extra-sites'], deduplicated by id merged into TDB.sites,
 * so newly created malls remain visible after navigating to decoration page etc（prototype demo）。
 * ================================================================ */
(function(){
  try {
    var extra = JSON.parse(localStorage.getItem('fuloma:extra-sites') || '[]');
    if (!Array.isArray(extra) || !extra.length) return;
    var seen = {};
    window.TDB.sites.forEach(function(s){ seen[s.id] = true; });
    extra.forEach(function(s){
      if (s && s.id && !seen[s.id]) { window.TDB.sites.push(s); seen[s.id] = true; }
    });
  } catch(e) {}
})();