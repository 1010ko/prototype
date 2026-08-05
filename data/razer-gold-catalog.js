/**
 * Razer Gold 统一产品目录
 * 数据来源：Razer Gold 产品清单（中文翻译版）
 * 覆盖：直充(DTU)、电子卡密(Epin)、礼品卡(Gift Card)、游戏货币(Game Currency)
 * 结算实体：MOLAP（MOL Accessportal Sdn Bhd，MYR）/ ROPL（Razer Online Pte Ltd，多币种）
 * 注意：浮动价商品（原表标注"随汇率设置浮动"）以面值(face value)作为目录价，
 *       真实采购成本以下单响应的 total_amount 为准（汇率每天 12:00 GMT+8 更新）。
 */
window.RAZER_GOLD_PRODUCTS = [
  { id: 1, name: 'Banishers 6 +1 Token', sku: 'RG-GM-BANISHERS-6', category: 'game_currency', brand: 'Banishers', denomination: '6 +1 Token', currency: 'MYR', price: 4.99, status: 'on_sale' },  // MOLAP | PID 23069
  { id: 2, name: 'Banishers 30 +5 Token', sku: 'RG-GM-BANISHERS-30', category: 'game_currency', brand: 'Banishers', denomination: '30 +5 Token', currency: 'MYR', price: 24.99, status: 'on_sale' },  // MOLAP | PID 23070
  { id: 3, name: 'Mobile Legends Bang Bang 13+1 Diamonds', sku: 'RG-GM-MLBB-13', category: 'game_currency', brand: 'Mobile Legends Bang Bang', denomination: '13+1 Diamonds', currency: 'MYR', price: 1.18, status: 'on_sale' },  // MOLAP | PID 12674
  { id: 4, name: 'Mobile Legends Bang Bang 50+5 Diamonds', sku: 'RG-GM-MLBB-50', category: 'game_currency', brand: 'Mobile Legends Bang Bang', denomination: '50+5 Diamonds', currency: 'MYR', price: 4.63, status: 'on_sale' },  // MOLAP | PID 18351
  { id: 5, name: 'MARVEL Duel 4 Stardust', sku: 'RG-GM-MARVEL-4', category: 'game_currency', brand: 'MARVEL Duel', denomination: '4 Stardust', currency: 'MYR', price: 2.83, status: 'on_sale' },  // MOLAP | PID 8419
  { id: 6, name: 'MARVEL Duel 28 Stardust + 10 Iso-Gems', sku: 'RG-GM-MARVEL-28', category: 'game_currency', brand: 'MARVEL Duel', denomination: '28 Stardust + 10 Iso-Gems', currency: 'MYR', price: 18.87, status: 'on_sale' },  // MOLAP | PID 8429
  { id: 7, name: 'Mobile Legends Bang Bang 50+5 Diamonds (US)', sku: 'RG-GM-MLBB-US-50', category: 'game_currency', brand: 'Mobile Legends Bang Bang', denomination: '50+5 Diamonds (US)', currency: 'USD', price: 0.99, status: 'on_sale' },  // ROPL | PID 19317
  { id: 8, name: 'Mobile Legends Bang Bang 500+65 Diamonds (US)', sku: 'RG-GM-MLBB-US-500', category: 'game_currency', brand: 'Mobile Legends Bang Bang', denomination: '500+65 Diamonds (US)', currency: 'USD', price: 9.99, status: 'on_sale' },  // ROPL | PID 19319
  { id: 9, name: 'Mobile Legends Bang Bang 50+5 Diamonds (SG)', sku: 'RG-GM-MLBB-SG-50', category: 'game_currency', brand: 'Mobile Legends Bang Bang', denomination: '50+5 Diamonds (SG)', currency: 'SGD', price: 1.50, status: 'on_sale' },  // ROPL | PID 18422
  { id: 10, name: 'Free Fire 100 + 10 Diamonds', sku: 'RG-GM-FREEFIRE-100', category: 'game_currency', brand: 'Free Fire', denomination: '100 + 10 Diamonds', currency: 'USD', price: 1.05, status: 'on_sale' },  // ROPL | PID 9184
  { id: 11, name: 'Free Fire 530 + 53 Diamonds', sku: 'RG-GM-FREEFIRE-530', category: 'game_currency', brand: 'Free Fire', denomination: '530 + 53 Diamonds', currency: 'USD', price: 5.20, status: 'on_sale' },  // ROPL | PID 9186
  { id: 12, name: 'Free Fire 2200 + 220 Diamonds', sku: 'RG-GM-FREEFIRE-2200', category: 'game_currency', brand: 'Free Fire', denomination: '2200 + 220 Diamonds', currency: 'USD', price: 20.80, status: 'on_sale' },  // ROPL | PID 9188
  { id: 13, name: 'Razer Gold PINless Reload', sku: 'RG-DTU-PINLESS-MYR', category: 'direct_topup', brand: 'Razer Gold', denomination: 'PINless Reload', currency: 'MYR', price: 1.00, status: 'on_sale' },  // MOLAP | PID 6373
  { id: 14, name: 'Razer Gold Direct Top-Up PIN (MY) 5', sku: 'RG-DTU-RZGPIN-MY-5', category: 'direct_topup', brand: 'Razer Gold', denomination: '5 MYR', currency: 'MYR', price: 5.00, status: 'on_sale' },  // MOLAP | PID 4759
  { id: 15, name: 'Razer Gold Direct Top-Up PIN (MY) 10', sku: 'RG-DTU-RZGPIN-MY-10', category: 'direct_topup', brand: 'Razer Gold', denomination: '10 MYR', currency: 'MYR', price: 10.00, status: 'on_sale' },  // MOLAP | PID 3753
  { id: 16, name: 'Razer Gold Direct Top-Up PIN (MY) 50', sku: 'RG-DTU-RZGPIN-MY-50', category: 'direct_topup', brand: 'Razer Gold', denomination: '50 MYR', currency: 'MYR', price: 50.00, status: 'on_sale' },  // MOLAP | PID 3760
  { id: 17, name: 'Razer Gold Direct Top-Up PIN (MY) 100', sku: 'RG-DTU-RZGPIN-MY-100', category: 'direct_topup', brand: 'Razer Gold', denomination: '100 MYR', currency: 'MYR', price: 100.00, status: 'on_sale' },  // MOLAP | PID 3754
  { id: 18, name: 'Razer Gold PINless Reload', sku: 'RG-DTU-PINLESS-USD', category: 'direct_topup', brand: 'Razer Gold', denomination: 'PINless Reload', currency: 'USD', price: 1.00, status: 'on_sale' },  // ROPL | PID 6373
  { id: 19, name: 'Razer Gold Direct Top-Up PIN (USD) 5', sku: 'RG-DTU-RZGPIN-USD-5', category: 'direct_topup', brand: 'Razer Gold', denomination: '5 USD', currency: 'USD', price: 5.00, status: 'on_sale' },  // ROPL | PID 4317
  { id: 20, name: 'Razer Gold Direct Top-Up PIN (USD) 10', sku: 'RG-DTU-RZGPIN-USD-10', category: 'direct_topup', brand: 'Razer Gold', denomination: '10 USD', currency: 'USD', price: 10.00, status: 'on_sale' },  // ROPL | PID 4318
  { id: 21, name: 'Razer Gold Direct Top-Up PIN (SGD) 10', sku: 'RG-DTU-RZGPIN-SGD-10', category: 'direct_topup', brand: 'Razer Gold', denomination: '10 SGD', currency: 'SGD', price: 10.00, status: 'on_sale' },  // ROPL | PID 4035
  { id: 22, name: 'Razer Gold Direct Top-Up PIN (SGD) 50', sku: 'RG-DTU-RZGPIN-SGD-50', category: 'direct_topup', brand: 'Razer Gold', denomination: '50 SGD', currency: 'SGD', price: 50.00, status: 'on_sale' },  // ROPL | PID 4039
  { id: 23, name: 'Apple Card USD 5 (US)', sku: 'RG-GFT-APPLE-MYR-5', category: 'giftcard', brand: 'Apple Card', denomination: 'USD $5', currency: 'MYR', price: 23.00, status: 'on_sale' },  // MOLAP | PID 13113
  { id: 24, name: 'Apple Card USD 10 (US)', sku: 'RG-GFT-APPLE-MYR-10', category: 'giftcard', brand: 'Apple Card', denomination: 'USD $10', currency: 'MYR', price: 46.00, status: 'on_sale' },  // MOLAP | PID 13114
  { id: 25, name: 'GC Card (MY) 80 Points', sku: 'RG-GFT-GCCARD-80', category: 'giftcard', brand: 'GC Card', denomination: '80 Points', currency: 'MYR', price: 10.00, status: 'on_sale' },  // MOLAP | PID 1915
  { id: 26, name: 'PlayStation Prepaid Voucher MYR 50', sku: 'RG-GFT-PSN-MYR-50', category: 'giftcard', brand: 'PlayStation Store', denomination: 'MYR 50', currency: 'MYR', price: 50.00, status: 'on_sale' },  // MOLAP | PID 19276
  { id: 27, name: 'Battle.net Card USD 5 (RM 20)', sku: 'RG-GFT-BNET-MYR-5', category: 'giftcard', brand: 'Battle.net', denomination: 'USD 5', currency: 'MYR', price: 25.00, status: 'on_sale' },  // MOLAP | PID 16076
  { id: 28, name: 'Apple Card USD 10 (US)', sku: 'RG-GFT-APPLE-US-10', category: 'giftcard', brand: 'Apple Card', denomination: 'USD 10', currency: 'USD', price: 10.00, status: 'on_sale' },  // ROPL | PID 13114
  { id: 29, name: 'Apple Card USD 50 (US)', sku: 'RG-GFT-APPLE-US-50', category: 'giftcard', brand: 'Apple Card', denomination: 'USD 50', currency: 'USD', price: 50.00, status: 'on_sale' },  // ROPL | PID 13116
  { id: 30, name: 'Google Play Gift Code 10 USD', sku: 'RG-GFT-GOOGLE-US-10', category: 'giftcard', brand: 'Google Play', denomination: 'USD 10', currency: 'USD', price: 10.00, status: 'on_sale' },  // ROPL | PID 24706
  { id: 31, name: 'Google Play Gift Code 25 USD', sku: 'RG-GFT-GOOGLE-US-25', category: 'giftcard', brand: 'Google Play', denomination: 'USD 25', currency: 'USD', price: 25.00, status: 'on_sale' },  // ROPL | PID 24708
  { id: 32, name: 'Battle.net Card USD 5 (SGD 5)', sku: 'RG-GFT-BNET-SG-5', category: 'giftcard', brand: 'Battle.net', denomination: 'USD 5', currency: 'SGD', price: 5.00, status: 'on_sale' },  // ROPL | PID 16082
  { id: 33, name: 'Battle.net Card USD 10 (SGD 15)', sku: 'RG-GFT-BNET-SG-10', category: 'giftcard', brand: 'Battle.net', denomination: 'USD 10', currency: 'SGD', price: 15.00, status: 'on_sale' },  // ROPL | PID 16083
  { id: 34, name: 'Nintendo eShop USD 10', sku: 'RG-GFT-NINTENDO-US-10', category: 'giftcard', brand: 'Nintendo', denomination: 'USD 10', currency: 'USD', price: 10.12, status: 'on_sale' },  // ROPL | PID 12011
  { id: 35, name: 'Nintendo eShop USD 50', sku: 'RG-GFT-NINTENDO-US-50', category: 'giftcard', brand: 'Nintendo', denomination: 'USD 50', currency: 'USD', price: 50.60, status: 'on_sale' },  // ROPL | PID 12013
  { id: 36, name: 'Discord Nitro Monthly', sku: 'RG-EP-DISCORD-MON', category: 'epin', brand: 'Discord', denomination: 'Nitro Monthly', currency: 'USD', price: 9.99, status: 'on_sale' },  // MOLAP | PID 13506
  { id: 37, name: 'Discord Nitro Basic Monthly', sku: 'RG-EP-DISCORD-BASIC', category: 'epin', brand: 'Discord', denomination: 'Nitro Basic Monthly', currency: 'USD', price: 4.99, status: 'on_sale' },  // MOLAP | PID 13508
  { id: 38, name: 'NordVPN Standard 1-Month', sku: 'RG-EP-NORDVPN-1M', category: 'epin', brand: 'NordVPN', denomination: 'Standard 1-Month', currency: 'USD', price: 12.99, status: 'on_sale' },  // MOLAP | PID 15584
  { id: 39, name: 'NordVPN Standard 1-Year', sku: 'RG-EP-NORDVPN-1Y', category: 'epin', brand: 'NordVPN', denomination: 'Standard 1-Year', currency: 'USD', price: 54.99, status: 'on_sale' },  // MOLAP | PID 15586
  { id: 40, name: 'Hulu USD 25', sku: 'RG-EP-HULU-25', category: 'epin', brand: 'Hulu', denomination: 'USD 25', currency: 'USD', price: 25.00, status: 'on_sale' },  // MOLAP | PID 14189
  { id: 41, name: 'IMVU 10 USD', sku: 'RG-EP-IMVU-10', category: 'epin', brand: 'IMVU', denomination: '10 USD', currency: 'USD', price: 10.00, status: 'on_sale' },  // MOLAP | PID 13808
  { id: 42, name: 'Discord Nitro Yearly', sku: 'RG-EP-DISCORD-YR', category: 'epin', brand: 'Discord', denomination: 'Nitro Yearly', currency: 'USD', price: 99.99, status: 'on_sale' },  // ROPL | PID 13507
  { id: 43, name: 'Tango 120 Coin', sku: 'RG-EP-TANGO-120', category: 'epin', brand: 'Tango', denomination: '120 Coin', currency: 'USD', price: 1.00, status: 'on_sale' },  // ROPL | PID 10663
  { id: 44, name: 'Tango 1200 Coin', sku: 'RG-EP-TANGO-1200', category: 'epin', brand: 'Tango', denomination: '1200 Coin', currency: 'USD', price: 10.00, status: 'on_sale' },  // ROPL | PID 10665
  { id: 45, name: 'IMVU 25 USD', sku: 'RG-EP-IMVU-25', category: 'epin', brand: 'IMVU', denomination: '25 USD', currency: 'USD', price: 25.00, status: 'on_sale' },  // ROPL | PID 13809
  { id: 46, name: 'IMVU 50 USD', sku: 'RG-EP-IMVU-50', category: 'epin', brand: 'IMVU', denomination: '50 USD', currency: 'USD', price: 50.00, status: 'on_sale' },  // ROPL | PID 13810
  { id: 47, name: 'Tinder Gold 1 Month', sku: 'RG-EP-TINDER-GOLD-1M', category: 'epin', brand: 'Tinder', denomination: 'Gold 1 Month', currency: 'AUD', price: 37.00, status: 'on_sale' },  // ROPL | PID 18446
  { id: 48, name: 'Tinder Plus 1 Month', sku: 'RG-EP-TINDER-PLUS-1M', category: 'epin', brand: 'Tinder', denomination: 'Plus 1 Month', currency: 'AUD', price: 23.00, status: 'on_sale' }  // ROPL | PID 18430
];

// 分类映射
window.RAZER_GOLD_CATEGORIES = {
  'direct_topup': '直充',
  'epin': '电子卡密',
  'giftcard': '礼品卡',
  'game_currency': '游戏货币'
};
