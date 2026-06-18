(() => {
    const FY = window.FY || (window.FY = {});

    const storage = {
        get(key, fallback = null) {
            try {
                const raw = localStorage.getItem(key);
                if (raw === null) return fallback;
                return JSON.parse(raw);
            } catch {
                return fallback;
            }
        },
        set(key, value) {
            localStorage.setItem(key, JSON.stringify(value));
        },
        remove(key) {
            localStorage.removeItem(key);
        }
    };

    const nowISO = () => new Date().toISOString();
    const safeId = () => {
        if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
        return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    };

    const keys = {
        db: 'fy:db:v1',
        session: 'fy:session:v1'
    };

    const db = {
        load() {
            return storage.get(keys.db, null);
        },
        save(state) {
            storage.set(keys.db, state);
        },
        ensureSeed() {
            const existing = this.load();
            if (existing && existing.meta) {
                const v = Number(existing.meta.version || 0);
                if (v >= 2) return existing;
                if (v === 1) {
                    const migratedAt = nowISO();
                    const state = {
                        ...existing,
                        meta: { ...(existing.meta || {}), version: 2, migratedAt }
                    };

                    const orders = Array.isArray(state.orders) ? state.orders : [];
                    const transactions = Array.isArray(state.transactions) ? state.transactions : [];

                    const orderExists = (id, orderNo) => orders.some((o) => Number(o.id) === Number(id) || String(o.orderNo || '') === String(orderNo || ''));
                    const txnExists = (id, orderId) => transactions.some((t) => Number(t.id) === Number(id) || Number(t.orderId) === Number(orderId));

                    const extraOrders = [
                        { id: 10003, orderNo: 'ORD-20260407-0001', distributorId: 1, productId: 1, qty: 1, amount: 100, currency: 'CNY', channelId: 1, status: 'PAID', createdAt: '2026-04-07T09:25:33Z', updatedAt: '2026-04-07T09:25:33Z' },
                        { id: 10004, orderNo: 'ORD-20260407-0002', distributorId: 1, productId: 2, qty: 1, amount: 500, currency: 'CNY', channelId: 2, status: 'PAID', createdAt: '2026-04-07T09:24:18Z', updatedAt: '2026-04-07T09:24:18Z' },
                        { id: 10005, orderNo: 'ORD-20260407-0003', distributorId: 1, productId: 1, qty: 1, amount: 50, currency: 'CNY', channelId: 1, status: 'FULFILL_PENDING', createdAt: '2026-04-07T09:23:45Z', updatedAt: '2026-04-07T09:23:45Z' },
                        { id: 10006, orderNo: 'ORD-20260407-0004', distributorId: 1, productId: 2, qty: 1, amount: 1000, currency: 'CNY', channelId: 2, status: 'PAYING', fulfillError: '支付失败：余额不足', createdAt: '2026-04-07T09:22:11Z', updatedAt: '2026-04-07T09:22:11Z' },
                        { id: 10007, orderNo: 'ORD-20260407-0005', distributorId: 1, productId: 1, qty: 1, amount: 200, currency: 'CNY', channelId: 3, status: 'REFUNDED', refundStatus: 'DONE', createdAt: '2026-04-07T09:20:55Z', updatedAt: '2026-04-07T09:20:55Z' },
                        { id: 10008, orderNo: 'ORD-20260407-0006', distributorId: 1, productId: 2, qty: 1, amount: 88, currency: 'CNY', channelId: 1, status: 'PAID', createdAt: '2026-04-07T09:18:30Z', updatedAt: '2026-04-07T09:18:30Z' },
                        { id: 10009, orderNo: 'ORD-20260407-0007', distributorId: 1, productId: 1, qty: 1, amount: 299, currency: 'CNY', channelId: 2, status: 'PAID', createdAt: '2026-04-07T09:15:22Z', updatedAt: '2026-04-07T09:15:22Z' },
                        { id: 10010, orderNo: 'ORD-20260407-0008', distributorId: 1, productId: 2, qty: 1, amount: 30, currency: 'CNY', channelId: 1, status: 'PAID', createdAt: '2026-04-07T09:12:08Z', updatedAt: '2026-04-07T09:12:08Z' }
                    ].filter((o) => !orderExists(o.id, o.orderNo));

                    const extraTxns = [
                        { id: 2, orderId: 10003, channelId: 1, amount: 100, currency: 'CNY', status: 'SUCCESS', createdAt: '2026-04-07T09:25:33Z' },
                        { id: 3, orderId: 10004, channelId: 2, amount: 500, currency: 'CNY', status: 'SUCCESS', createdAt: '2026-04-07T09:24:18Z' },
                        { id: 4, orderId: 10005, channelId: 1, amount: 50, currency: 'CNY', status: 'PENDING', createdAt: '2026-04-07T09:23:45Z' },
                        { id: 5, orderId: 10006, channelId: 2, amount: 1000, currency: 'CNY', status: 'FAILED', createdAt: '2026-04-07T09:22:11Z' },
                        { id: 6, orderId: 10007, channelId: 3, amount: 200, currency: 'CNY', status: 'REFUNDED', createdAt: '2026-04-07T09:20:55Z' },
                        { id: 7, orderId: 10008, channelId: 1, amount: 88, currency: 'CNY', status: 'SUCCESS', createdAt: '2026-04-07T09:18:30Z' },
                        { id: 8, orderId: 10009, channelId: 2, amount: 299, currency: 'CNY', status: 'SUCCESS', createdAt: '2026-04-07T09:15:22Z' },
                        { id: 9, orderId: 10010, channelId: 1, amount: 30, currency: 'CNY', status: 'SUCCESS', createdAt: '2026-04-07T09:12:08Z' }
                    ].filter((t) => !txnExists(t.id, t.orderId));

                    state.orders = [...orders, ...extraOrders];
                    state.transactions = [...transactions, ...extraTxns];

                    this.save(state);
                    return state;
                }
            }
            const seededAt = nowISO();
            const state = {
                meta: { version: 2, seededAt },
                seq: {},
                categories: [
                    { id: 1, name: '游戏充值', desc: '各类游戏充值服务', parentId: null, sort: 1, status: 'active', createdAt: '2026-01-15' },
                    { id: 2, name: '手游充值', desc: '手机游戏充值', parentId: 1, sort: 1, status: 'active', createdAt: '2026-01-15' },
                    { id: 3, name: '端游充值', desc: 'PC/主机游戏充值', parentId: 1, sort: 2, status: 'active', createdAt: '2026-01-16' },
                    { id: 4, name: '礼品卡', desc: '各类礼品卡产品', parentId: null, sort: 2, status: 'active', createdAt: '2026-01-17' },
                    { id: 5, name: '会员订阅', desc: '视频、音乐等会员服务', parentId: null, sort: 3, status: 'active', createdAt: '2026-01-18' },
                    { id: 6, name: '话费流量', desc: '手机话费和流量充值', parentId: null, sort: 4, status: 'active', createdAt: '2026-01-19' },
                    { id: 7, name: '生活服务', desc: '各类生活服务类商品', parentId: null, sort: 5, status: 'inactive', createdAt: '2026-01-20' }
                ],
                regions: [
                    { id: 1, country: '中国', region: 'CN', currency: 'CNY', status: 'active', createdAt: '2026-01-01' },
                    { id: 2, country: '美国', region: 'US', currency: 'USD', status: 'active', createdAt: '2026-01-01' },
                    { id: 3, country: '日本', region: 'JP', currency: 'JPY', status: 'active', createdAt: '2026-01-01' }
                ],
                paymentChannels: [
                    { id: 1, name: 'Stripe', type: 'card', status: 'active', feeRate: 0.029, createdAt: '2026-02-01' },
                    { id: 2, name: 'PayPal', type: 'wallet', status: 'active', feeRate: 0.034, createdAt: '2026-02-01' },
                    { id: 3, name: 'Adyen', type: 'card', status: 'inactive', feeRate: 0.028, createdAt: '2026-02-10' }
                ],
                paymentRoutes: [
                    { id: 1, name: '默认路由', scope: 'global', rules: [{ region: 'US', channelId: 1, weight: 70 }, { region: 'US', channelId: 2, weight: 30 }], status: 'active', createdAt: '2026-02-12' }
                ],
                riskRules: [
                    { id: 1, name: '高频支付拦截', type: 'velocity', threshold: 5, windowMin: 3, action: 'challenge', status: 'active', createdAt: '2026-02-15' }
                ],
                templates: [
                    { id: 1, name: '手游直充模板', categoryId: 2, fields: ['账号', '区服', '面值'], status: 'active', createdAt: '2026-02-05' },
                    { id: 2, name: '礼品卡卡密模板', categoryId: 4, fields: ['面值', '卡密'], status: 'active', createdAt: '2026-02-06' }
                ],
                products: [
                    { id: 1, name: '王者荣耀 60点券', templateId: 1, regionId: 1, price: 6, supplierId: 1, status: 'published', stock: 9999, createdAt: '2026-03-01' },
                    { id: 2, name: 'Steam $10 礼品卡', templateId: 2, regionId: 2, price: 10, supplierId: 1, status: 'published', stock: 5000, createdAt: '2026-03-02' }
                ],
                suppliers: [
                    { id: 1, name: '上游供应商A', contact: 'supplier-a@example.com', status: 'active', createdAt: '2026-01-10' }
                ],
                distributors: [
                    { id: 1, name: '分销商X', regionId: 1, level: 'A', status: 'active', createdAt: '2026-01-12' }
                ],
                agents: [
                    { id: 1, name: '区域代理华东', regionId: 1, status: 'active', createdAt: '2026-01-20' }
                ],
                customers: [
                    { id: 1, distributorId: 1, name: '客户1', phone: '13800000000', status: 'active', createdAt: '2026-03-05' }
                ],
                catalogItems: [
                    { id: 1, distributorId: 1, productId: 1, salePrice: 7, status: 'online', createdAt: '2026-03-05', updatedAt: '2026-03-05' },
                    { id: 2, distributorId: 1, productId: 2, salePrice: 11, status: 'online', createdAt: '2026-03-06', updatedAt: '2026-03-06' }
                ],
                orders: [
                    { id: 10001, distributorId: 1, productId: 1, qty: 1, amount: 6, currency: 'CNY', channelId: 1, status: 'PAID', createdAt: '2026-03-10T09:12:00Z', updatedAt: '2026-03-10T09:12:00Z' },
                    { id: 10002, distributorId: 1, productId: 2, qty: 1, amount: 10, currency: 'USD', channelId: 2, status: 'FULFILL_PENDING', createdAt: '2026-03-11T03:20:00Z', updatedAt: '2026-03-11T03:20:00Z' },
                    { id: 10003, orderNo: 'ORD-20260407-0001', distributorId: 1, productId: 1, qty: 1, amount: 100, currency: 'CNY', channelId: 1, status: 'PAID', createdAt: '2026-04-07T09:25:33Z', updatedAt: '2026-04-07T09:25:33Z' },
                    { id: 10004, orderNo: 'ORD-20260407-0002', distributorId: 1, productId: 2, qty: 1, amount: 500, currency: 'CNY', channelId: 2, status: 'PAID', createdAt: '2026-04-07T09:24:18Z', updatedAt: '2026-04-07T09:24:18Z' },
                    { id: 10005, orderNo: 'ORD-20260407-0003', distributorId: 1, productId: 1, qty: 1, amount: 50, currency: 'CNY', channelId: 1, status: 'FULFILL_PENDING', createdAt: '2026-04-07T09:23:45Z', updatedAt: '2026-04-07T09:23:45Z' },
                    { id: 10006, orderNo: 'ORD-20260407-0004', distributorId: 1, productId: 2, qty: 1, amount: 1000, currency: 'CNY', channelId: 2, status: 'PAYING', fulfillError: '支付失败：余额不足', createdAt: '2026-04-07T09:22:11Z', updatedAt: '2026-04-07T09:22:11Z' },
                    { id: 10007, orderNo: 'ORD-20260407-0005', distributorId: 1, productId: 1, qty: 1, amount: 200, currency: 'CNY', channelId: 3, status: 'REFUNDED', refundStatus: 'DONE', createdAt: '2026-04-07T09:20:55Z', updatedAt: '2026-04-07T09:20:55Z' },
                    { id: 10008, orderNo: 'ORD-20260407-0006', distributorId: 1, productId: 2, qty: 1, amount: 88, currency: 'CNY', channelId: 1, status: 'PAID', createdAt: '2026-04-07T09:18:30Z', updatedAt: '2026-04-07T09:18:30Z' },
                    { id: 10009, orderNo: 'ORD-20260407-0007', distributorId: 1, productId: 1, qty: 1, amount: 299, currency: 'CNY', channelId: 2, status: 'PAID', createdAt: '2026-04-07T09:15:22Z', updatedAt: '2026-04-07T09:15:22Z' },
                    { id: 10010, orderNo: 'ORD-20260407-0008', distributorId: 1, productId: 2, qty: 1, amount: 30, currency: 'CNY', channelId: 1, status: 'PAID', createdAt: '2026-04-07T09:12:08Z', updatedAt: '2026-04-07T09:12:08Z' }
                ],
                orderSplits: [
                    { id: 1, orderId: 10001, type: 'platform', party: '平台', rate: 0.02, amount: 0.12, status: 'CREATED', createdAt: '2026-03-10T09:20:00Z' }
                ],
                transactions: [
                    { id: 1, orderId: 10001, channelId: 1, amount: 6, currency: 'CNY', status: 'SUCCESS', createdAt: '2026-03-10T09:12:30Z' },
                    { id: 2, orderId: 10003, channelId: 1, amount: 100, currency: 'CNY', status: 'SUCCESS', createdAt: '2026-04-07T09:25:33Z' },
                    { id: 3, orderId: 10004, channelId: 2, amount: 500, currency: 'CNY', status: 'SUCCESS', createdAt: '2026-04-07T09:24:18Z' },
                    { id: 4, orderId: 10005, channelId: 1, amount: 50, currency: 'CNY', status: 'PENDING', createdAt: '2026-04-07T09:23:45Z' },
                    { id: 5, orderId: 10006, channelId: 2, amount: 1000, currency: 'CNY', status: 'FAILED', createdAt: '2026-04-07T09:22:11Z' },
                    { id: 6, orderId: 10007, channelId: 3, amount: 200, currency: 'CNY', status: 'REFUNDED', createdAt: '2026-04-07T09:20:55Z' },
                    { id: 7, orderId: 10008, channelId: 1, amount: 88, currency: 'CNY', status: 'SUCCESS', createdAt: '2026-04-07T09:18:30Z' },
                    { id: 8, orderId: 10009, channelId: 2, amount: 299, currency: 'CNY', status: 'SUCCESS', createdAt: '2026-04-07T09:15:22Z' },
                    { id: 9, orderId: 10010, channelId: 1, amount: 30, currency: 'CNY', status: 'SUCCESS', createdAt: '2026-04-07T09:12:08Z' }
                ],
                settlements: [
                    { id: 1, cycle: '2026-03', partyType: 'supplier', partyId: 1, amount: 5.5, currency: 'CNY', status: 'GENERATED', createdAt: '2026-03-31T00:00:00Z' }
                ],
                reconciliations: [
                    { id: 1, channelId: 1, day: '2026-03-10', matched: 120, mismatched: 2, status: 'DONE', createdAt: '2026-03-11T00:10:00Z' }
                ],
                promotions: [
                    { id: 1, distributorId: 1, name: '新客立减', type: 'discount', value: 1, status: 'active', createdAt: '2026-03-01' }
                ],
                commissions: [
                    { id: 1, agentId: 1, orderId: 10001, amount: 0.3, currency: 'CNY', status: 'PENDING', createdAt: '2026-03-10T09:30:00Z' }
                ],
                operators: [
                    { id: 1, name: '经营方A', level: 'S', status: 'active', domains: ['op-a.example.com'], createdAt: '2026-02-01' }
                ],
                quotas: [
                    { id: 1, partyType: 'operator', partyId: 1, metric: 'salesAmountMonthly', limit: 100000, used: 25000, currency: 'CNY', status: 'active', createdAt: '2026-03-01' }
                ],
                disputes: [
                    { id: 1, orderId: 10002, type: 'reconciliation', amount: 10, currency: 'USD', reason: '渠道对账差异', status: 'OPEN', createdAt: '2026-03-12T02:00:00Z', updatedAt: '2026-03-12T02:00:00Z' }
                ],
                config: {
                    threeDS: { enabled: true, challengeThreshold: 300, regions: ['US'] },
                    reg: { enabled: true, dailyLimit: 200000, watchListEnabled: true }
                },
                notifications: [
                    { id: 1, scope: 'admin', title: '系统初始化完成', content: '已生成演示数据，可直接进行业务模拟。', level: 'info', read: false, createdAt: seededAt }
                ],
                logs: [
                    { id: 1, level: 'INFO', module: 'system', action: 'seed', operator: 'system', createdAt: seededAt, detail: 'seeded' }
                ]
            };
            const initialSeq = {
                categories: 8,
                regions: 4,
                paymentChannels: 4,
                paymentRoutes: 2,
                riskRules: 2,
                templates: 3,
                products: 3,
                suppliers: 2,
                distributors: 2,
                agents: 2,
                customers: 2,
                catalogItems: 3,
                orders: 10011,
                orderSplits: 2,
                transactions: 10,
                settlements: 2,
                reconciliations: 2,
                promotions: 2,
                commissions: 2,
                operators: 2,
                quotas: 2,
                disputes: 2,
                notifications: 2,
                logs: 2
            };
            state.seq = initialSeq;
            this.save(state);
            return state;
        },
        withState(fn) {
            const state = this.ensureSeed();
            const next = fn(state) || state;
            this.save(next);
            return next;
        },
        nextId(state, collection) {
            state.seq[collection] = (state.seq[collection] || 1) + 1;
            return state.seq[collection] - 1;
        }
    };

    const ui = {
        ensureToastContainer() {
            let container = document.querySelector('.toast-container') || document.getElementById('toastContainer');
            if (!container) {
                container = document.createElement('div');
                container.className = 'toast-container';
                container.id = 'toastContainer';
                document.body.appendChild(container);
            } else {
                if (!container.classList.contains('toast-container')) container.classList.add('toast-container');
                if (!container.id) container.id = 'toastContainer';
            }
            return container;
        },
        toast(message, type = 'success', duration = 3000) {
            const container = this.ensureToastContainer();
            const toast = document.createElement('div');
            toast.className = `toast ${type} toast-${type}`;
            const icons = { success: '✓', error: '✕', warning: '⚠', info: 'ℹ' };
            const icon = icons[type] || icons.info;
            toast.innerHTML = `<span class="toast-icon">${icon}</span><span class="toast-message">${message}</span>`;
            container.appendChild(toast);

            const maxToasts = 5;
            while (container.children.length > maxToasts) {
                container.removeChild(container.firstElementChild);
            }

            setTimeout(() => {
                toast.classList.add('toast-exit');
                setTimeout(() => toast.remove(), 220);
            }, duration);
        },
        modalShow(modalId) {
            const modal = document.getElementById(modalId);
            if (!modal) return;
            modal.classList.add('show');
            modal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
            const onClick = (e) => {
                if (e.target === modal || e.target.classList.contains('modal-close')) {
                    ui.modalHide(modalId);
                }
            };
            modal.addEventListener('click', onClick, { once: true });
        },
        modalHide(modalId) {
            const modal = document.getElementById(modalId);
            if (!modal) return;
            modal.classList.remove('show');
            setTimeout(() => {
                modal.style.display = 'none';
            }, 180);
            document.body.style.overflow = '';
        }
    };

    const auth = {
        getSession() {
            // 严格按当前路径读取对应 role 的 session，禁止回退到统一 key
            // 避免跨端登录时读到其他端的 session 导致跳转错乱
            const role = this.roleFromPath();
            if (role) {
                return storage.get(`fy:session:${role}:v1`, null);
            }
            // 非业务页面（如首页、登录页）才读统一 key
            return storage.get(keys.session, null);
        },
        setSession(session) {
            // 严格按当前路径写入对应 role 的 session
            // 不再写入统一 key，避免跨端污染
            const role = this.roleFromPath();
            if (role) {
                storage.set(`fy:session:${role}:v1`, session);
            } else {
                storage.set(keys.session, session);
            }
        },
        clearSession() {
            // 严格按当前路径清除对应 role 的 session
            const role = this.roleFromPath();
            if (role) {
                storage.remove(`fy:session:${role}:v1`);
            } else {
                storage.remove(keys.session);
            }
        },
        roleFromPath() {
            const path = location.pathname;
            if (path.includes('/admin/')) return 'admin';
            if (path.includes('/supplier/')) return 'supplier';
            if (path.includes('/distributor/')) return 'distributor';
            if (path.includes('/agent/')) return 'agent';
            return null;
        },
        isLoginPage() {
            return location.pathname.includes('/login/');
        },
        isConsumer() {
            return location.pathname.includes('/consumer/');
        },
        isPortal() {
            const file = location.pathname.split('/').pop() || '';
            return file === 'index.html' && !location.pathname.includes('/admin/') && !location.pathname.includes('/supplier/') && !location.pathname.includes('/distributor/') && !location.pathname.includes('/agent/') && !location.pathname.includes('/consumer/') && !location.pathname.includes('/login/');
        },
        login(role, username) {
            const session = {
                id: safeId(),
                role,
                user: { id: 1, name: username || '用户' },
                permissions: this.getRolePermissions(role),
                loginAt: nowISO()
            };
            this.setSession(session);
            db.withState((s) => {
                const logId = db.nextId(s, 'logs');
                s.logs.push({ id: logId, level: 'INFO', module: 'auth', action: 'login', operator: username || '用户', createdAt: nowISO(), detail: role });
                const nId = db.nextId(s, 'notifications');
                s.notifications.unshift({ id: nId, scope: role, title: '登录成功', content: `欢迎回来，${username || '用户'}。`, level: 'success', read: false, createdAt: nowISO() });
                return s;
            });
            return session;
        },
        logout() {
            const session = this.getSession();
            this.clearSession();
            if (session) {
                db.withState((s) => {
                    const logId = db.nextId(s, 'logs');
                    s.logs.push({ id: logId, level: 'INFO', module: 'auth', action: 'logout', operator: session.user?.name || '用户', createdAt: nowISO(), detail: session.role });
                    return s;
                });
            }
        },
        loginUrlForRole(role) {
            if (!role) return null;
            const currentDir = location.pathname.split('/').slice(0, -1).join('/');
            const base = currentDir.replace(/\/(admin|supplier|distributor|agent)$/, '');
            return `${base}/login/${role}.html`;
        },
        guard() {
            if (this.isConsumer() || this.isPortal() || this.isLoginPage()) return;
            const requiredRole = this.roleFromPath();
            const session = this.getSession();
            if (!session || !session.role) {
                const url = this.loginUrlForRole(requiredRole) || '../login/admin.html';
                location.href = url;
                return;
            }
            // 如果 session.role 和当前路径要求的 role 不匹配，跳转到 requiredRole 的登录页
            if (requiredRole && session.role !== requiredRole) {
                const url = this.loginUrlForRole(requiredRole);
                if (url) location.href = url;
            }
        },
        getRolePermissions(role) {
            const permissions = {
                admin: {
                    dashboard: ['view'],
                    orders: ['view', 'edit', 'delete', 'batch'],
                    products: ['view', 'edit', 'delete', 'create'],
                    categories: ['view', 'edit', 'delete', 'create'],
                    suppliers: ['view', 'edit', 'delete', 'create'],
                    distributors: ['view', 'edit', 'delete', 'create'],
                    agents: ['view', 'edit', 'delete', 'create'],
                    payment: ['view', 'edit'],
                    reports: ['view', 'export']
                },
                supplier: {
                    dashboard: ['view'],
                    orders: ['view', 'edit'],
                    products: ['view'],
                    reports: ['view']
                },
                distributor: {
                    dashboard: ['view'],
                    orders: ['view', 'edit'],
                    products: ['view', 'create'],
                    reports: ['view', 'export']
                },
                agent: {
                    dashboard: ['view'],
                    orders: ['view'],
                    distributors: ['view'],
                    reports: ['view']
                }
            };
            return permissions[role] || {};
        },
        hasPermission(resource, action) {
            const session = this.getSession();
            if (!session || !session.permissions) return false;
            const resourcePerms = session.permissions[resource];
            return resourcePerms ? resourcePerms.includes(action) : false;
        },
        checkPermission(resource, action) {
            if (!this.hasPermission(resource, action)) {
                ui.toast('权限不足，无法执行此操作', 'error');
                return false;
            }
            return true;
        }
    };

    const nav = {
        activate() {
            const current = location.pathname.split('/').pop();
            const links = Array.from(document.querySelectorAll('.nav-menu a[href]'));
            links.forEach((a) => {
                const href = a.getAttribute('href');
                if (!href || href.startsWith('javascript:') || href === '#') return;
                const normalized = href.split('?')[0].split('#')[0];
                if (normalized === current) {
                    const navItem = a.closest('.nav-item');
                    if (navItem) navItem.classList.add('active');
                    const parentItem = a.closest('.nav-item');
                    if (parentItem && parentItem.querySelector('.submenu')) parentItem.classList.add('open');
                }
            });

            const items = Array.from(document.querySelectorAll('.nav-item'));
            items.forEach((item) => {
                const submenu = item.querySelector('.submenu');
                const headLink = item.querySelector(':scope > a');
                if (!submenu || !headLink) return;
                headLink.addEventListener('click', (e) => {
                    const href = headLink.getAttribute('href') || '';
                    if (href && href !== '#' && !href.startsWith('javascript:')) return;
                    e.preventDefault();
                    item.classList.toggle('open');
                });
            });
            this.rewireDisabledLinks();
        }
        ,
        rewireDisabledLinks() {
            if (window.__fyNavRewired) return;
            window.__fyNavRewired = true;

            const resolve = (text) => {
                const t = String(text || '').replace(/\s+/g, '');
                if (t.includes('支付路由策略')) return 'payment-strategy.html#routes';
                if (t.includes('风控规则配置')) return 'payment-strategy.html#risk';
                if (t.includes('3DS') || t.includes('挑战机制')) return 'payment-strategy.html#3ds';
                if (t.includes('监管中控')) return 'payment-strategy.html#reg';
                if (t.includes('争议与调账')) return 'dispute-adjust.html';
                if (t.includes('供应商合作') || t.includes('供应商管理') || t.includes('供应商配置') || t.includes('健康度与SLA') || t.includes('成本与库存') || t.includes('补偿与回退') || t.includes('API对接管理') || t.includes('路由策略')) return 'suppliers.html';
                if (t.includes('经营方管理') || t.includes('经营方准入审核') || t.includes('经营方分级') || t.includes('经营方列表') || t.includes('价格与授权发布') || t.includes('域名管理') || t.includes('等级升降级预警')) return 'operators.html';
                if (t.includes('配额管理') || t.includes('销售配额') || t.includes('席位') || t.includes('国家配额')) return 'quotas.html';
                return null;
            };

            document.addEventListener('click', (e) => {
                const link = e.target?.closest?.('.nav-menu a');
                if (!link) return;
                if (!link.classList.contains('disabled')) return;
                const to = resolve(link.textContent || '');
                if (!to) return;
                e.preventDefault();
                e.stopPropagation();
                location.href = to;
            }, true);

            const role = location.pathname.includes('/admin/') ? 'admin' : null;
            if (role !== 'admin') return;
            const disabledLinks = Array.from(document.querySelectorAll('.nav-menu a.disabled'));
            disabledLinks.forEach((a) => {
                const to = resolve(a.textContent || '');
                if (!to) return;
                a.classList.remove('disabled');
                a.removeAttribute('onclick');
                a.setAttribute('href', to);
            });
        }
    };

    const i18n = {
        lang: 'zh',
        messages: {
            zh: {
                'dashboard': '仪表盘',
                'orders': '订单',
                'products': '商品',
                'suppliers': '供应商',
                'distributors': '分销商',
                'agents': '区域代理',
                'reports': '报表',
                'logout': '退出登录',
                'export': '导出',
                'view': '查看',
                'edit': '编辑',
                'delete': '删除',
                'create': '创建',
                'confirm': '确认',
                'cancel': '取消',
                'save': '保存',
                'search': '搜索',
                'reset': '重置',
                'submit': '提交',
                'back': '返回',
                'success': '成功',
                'error': '错误',
                'warning': '警告',
                'info': '信息',
                'loading': '加载中...',
                'noData': '暂无数据',
                'pleaseSelect': '请选择',
                'pleaseInput': '请输入',
                'orderNo': '订单号',
                'amount': '金额',
                'status': '状态',
                'createdAt': '创建时间',
                'updatedAt': '更新时间',
                'action': '操作',
                'name': '名称',
                'description': '描述',
                'price': '价格',
                'stock': '库存',
                'category': '分类',
                'region': '区域',
                'currency': '货币',
                'channel': '渠道',
                'payment': '支付',
                'fulfillment': '履约',
                'refund': '退款',
                'settlement': '结算',
                'reconciliation': '对账',
                'promotion': '促销',
                'commission': '佣金',
                'operator': '操作人',
                'risk': '风险',
                'config': '配置',
                'notification': '通知',
                'log': '日志',
                'sales': '销售',
                'performance': '业绩',
                'health': '健康度',
                'growth': '增长率',
                'exposure': '风险敞口',
                'balance': '余额',
                'monitoring': '监控',
                'warning': '预警',
                'recent': '最近',
                'total': '总计',
                'today': '今日',
                'yesterday': '昨日',
                'week': '本周',
                'month': '本月',
                'quarter': '本季度',
                'year': '本年',
                'trend': '趋势',
                'distribution': '分布',
                'top': 'Top',
                'detail': '详情',
                'list': '列表',
                'add': '添加',
                'batch': '批量',
                'import': '导入',
                'export': '导出',
                'generate': '生成',
                'process': '处理',
                'approve': '审批',
                'reject': '拒绝',
                'reset': '重置',
                'filter': '筛选',
                'sort': '排序',
                'asc': '升序',
                'desc': '降序',
                'page': '页',
                'perPage': '每页',
                'totalCount': '总条数',
                'first': '首页',
                'last': '末页',
                'prev': '上一页',
                'next': '下一页',
                'login': '登录',
                'register': '注册',
                'username': '用户名',
                'password': '密码',
                'confirmPassword': '确认密码',
                'forgotPassword': '忘记密码',
                'rememberMe': '记住我',
                'dashboardTitle': '运营中枢看板',
                'dashboardSubtitle': '实时监控系统运行状态',
                'exportReport': '导出报告',
                'supplyHealth': '供给侧健康度',
                'distributionGrowth': '分销侧增长率',
                'riskExposure': '风险敞口规模',
                'fundBalance': '资金池结算余额',
                'realtimeMonitoring': '实时监控',
                'salesTrend': '今日交易额趋势',
                'orderDistribution': '订单量分布',
                'riskWarning': '风险订单预警',
                'recentOrders': '最近订单',
                'viewAll': '查看全部',
                'orderDetail': '订单详情',
                'paymentException': '支付异常',
                'fulfillException': '履约异常',
                'refundException': '退款异常',
                'fraudSuspected': '疑似欺诈',
                'stockShortage': '库存不足',
                'gameCard': '游戏点卡',
                'giftCard': '礼品卡',
                'membership': '会员订阅',
                'completed': '已完成',
                'fulfilling': '履约中',
                'pending': '待处理',
                'highRisk': '高风险',
                'balanceWarning': '余额预警',
                'accountBalance': '账户可用余额',
                'todaySales': '今日成交总额',
                'marketShare': '区域市场份额',
                'distributorCount': '下级分销商数量',
                'salesAnalysis': '销售分析',
                'regionSales': '区域销售额统计',
                'distributorRanking': '分销商贡献排行',
                'exceptionWarning': '异常单预警',
                'exceptionType': '异常类型',
                'distributorActivity': '下级分销商动态',
                'distributorName': '分销商名称',
                'level': '等级',
                'todaySalesAmount': '今日销售额',
                'active': '活跃',
                'pendingActivation': '待激活',
                'diamond': '钻石',
                'gold': '黄金',
                'silver': '白银',
                'bronze': '青铜',
                'rechargeNow': '立即充值',
                'accountBalanceLow': '您的账户余额不足，当前余额为 $5,000，建议及时充值。',
                'regionAgentDashboard': '区域代理看板',
                'realtimeMonitoringRegion': '实时监控区域业务运行状态',
                'platformSystem': 'Star Benefits Platform',
                'notifications': '通知',
                'messages': '消息',
                'language': '语言',
                'chinese': '中文',
                'english': 'English',
                'logoutConfirm': '确认退出登录？'
            },
            en: {
                'dashboard': 'Dashboard',
                'orders': 'Orders',
                'products': 'Products',
                'suppliers': 'Suppliers',
                'distributors': 'Distributors',
                'agents': 'Agents',
                'reports': 'Reports',
                'logout': 'Logout',
                'export': 'Export',
                'view': 'View',
                'edit': 'Edit',
                'delete': 'Delete',
                'create': 'Create',
                'confirm': 'Confirm',
                'cancel': 'Cancel',
                'save': 'Save',
                'search': 'Search',
                'reset': 'Reset',
                'submit': 'Submit',
                'back': 'Back',
                'success': 'Success',
                'error': 'Error',
                'warning': 'Warning',
                'info': 'Info',
                'loading': 'Loading...',
                'noData': 'No data',
                'pleaseSelect': 'Please select',
                'pleaseInput': 'Please input',
                'orderNo': 'Order No.',
                'amount': 'Amount',
                'status': 'Status',
                'createdAt': 'Created At',
                'updatedAt': 'Updated At',
                'action': 'Action',
                'name': 'Name',
                'description': 'Description',
                'price': 'Price',
                'stock': 'Stock',
                'category': 'Category',
                'region': 'Region',
                'currency': 'Currency',
                'channel': 'Channel',
                'payment': 'Payment',
                'fulfillment': 'Fulfillment',
                'refund': 'Refund',
                'settlement': 'Settlement',
                'reconciliation': 'Reconciliation',
                'promotion': 'Promotion',
                'commission': 'Commission',
                'operator': 'Operator',
                'risk': 'Risk',
                'config': 'Config',
                'notification': 'Notification',
                'log': 'Log',
                'sales': 'Sales',
                'performance': 'Performance',
                'health': 'Health',
                'growth': 'Growth',
                'exposure': 'Exposure',
                'balance': 'Balance',
                'monitoring': 'Monitoring',
                'warning': 'Warning',
                'recent': 'Recent',
                'total': 'Total',
                'today': 'Today',
                'yesterday': 'Yesterday',
                'week': 'Week',
                'month': 'Month',
                'quarter': 'Quarter',
                'year': 'Year',
                'trend': 'Trend',
                'distribution': 'Distribution',
                'top': 'Top',
                'detail': 'Detail',
                'list': 'List',
                'add': 'Add',
                'batch': 'Batch',
                'import': 'Import',
                'export': 'Export',
                'generate': 'Generate',
                'process': 'Process',
                'approve': 'Approve',
                'reject': 'Reject',
                'reset': 'Reset',
                'filter': 'Filter',
                'sort': 'Sort',
                'asc': 'Ascending',
                'desc': 'Descending',
                'page': 'Page',
                'perPage': 'Per Page',
                'totalCount': 'Total Count',
                'first': 'First',
                'last': 'Last',
                'prev': 'Previous',
                'next': 'Next',
                'login': 'Login',
                'register': 'Register',
                'username': 'Username',
                'password': 'Password',
                'confirmPassword': 'Confirm Password',
                'forgotPassword': 'Forgot Password',
                'rememberMe': 'Remember Me',
                'dashboardTitle': 'Operation Hub Dashboard',
                'dashboardSubtitle': 'Real-time monitoring of system operation status',
                'exportReport': 'Export Report',
                'supplyHealth': 'Supply Side Health',
                'distributionGrowth': 'Distribution Side Growth Rate',
                'riskExposure': 'Risk Exposure Scale',
                'fundBalance': 'Fund Pool Settlement Balance',
                'realtimeMonitoring': 'Real-time Monitoring',
                'salesTrend': 'Today\'s Sales Trend',
                'orderDistribution': 'Order Quantity Distribution',
                'riskWarning': 'Risk Order Warning',
                'recentOrders': 'Recent Orders',
                'viewAll': 'View All',
                'orderDetail': 'Order Detail',
                'paymentException': 'Payment Exception',
                'fulfillException': 'Fulfillment Exception',
                'refundException': 'Refund Exception',
                'fraudSuspected': 'Suspected Fraud',
                'stockShortage': 'Stock Shortage',
                'gameCard': 'Game Card',
                'giftCard': 'Gift Card',
                'membership': 'Membership',
                'completed': 'Completed',
                'fulfilling': 'Fulfilling',
                'pending': 'Pending',
                'highRisk': 'High Risk',
                'balanceWarning': 'Balance Warning',
                'accountBalance': 'Available Account Balance',
                'todaySales': 'Today\'s Total Sales',
                'marketShare': 'Regional Market Share',
                'distributorCount': 'Number of Sub-distributors',
                'salesAnalysis': 'Sales Analysis',
                'regionSales': 'Regional Sales Statistics',
                'distributorRanking': 'Distributor Contribution Ranking',
                'exceptionWarning': 'Exception Order Warning',
                'exceptionType': 'Exception Type',
                'distributorActivity': 'Sub-distributor Activity',
                'distributorName': 'Distributor Name',
                'level': 'Level',
                'todaySalesAmount': 'Today\'s Sales Amount',
                'active': 'Active',
                'pendingActivation': 'Pending Activation',
                'diamond': 'Diamond',
                'gold': 'Gold',
                'silver': 'Silver',
                'bronze': 'Bronze',
                'rechargeNow': 'Recharge Now',
                'accountBalanceLow': 'Your account balance is insufficient, current balance is $5,000, please recharge in time.',
                'regionAgentDashboard': 'Regional Agent Dashboard',
                'realtimeMonitoringRegion': 'Real-time monitoring of regional business operation status',
                'platformSystem': 'Star Benefits Platform',
                'notifications': 'Notifications',
                'messages': 'Messages',
                'language': 'Language',
                'chinese': '中文',
                'english': 'English',
                'logoutConfirm': 'Confirm logout?'
            }
        },
        init() {
            this.lang = storage.get('fy:lang', 'zh');
            document.documentElement.lang = this.lang;
            this.updateLangSwitch();
            this.bindEvents();
            this.updatePageContent();
        },
        t(key) {
            return this.messages[this.lang][key] || key;
        },
        switchLang(lang) {
            this.lang = lang;
            storage.set('fy:lang', lang);
            document.documentElement.lang = lang;
            this.updateLangSwitch();
            this.updatePageContent();
            ui.toast(`Language switched to ${lang === 'zh' ? '中文' : 'English'}`, 'success');
        },
        updateLangSwitch() {
            const langSwitch = document.querySelector('.lang-switch');
            if (langSwitch) {
                const span = langSwitch.querySelector('span');
                if (span) {
                    span.textContent = this.lang === 'zh' ? '中文' : 'English';
                }
            }
        },
        bindEvents() {
            const langSwitch = document.querySelector('.lang-switch');
            if (langSwitch) {
                langSwitch.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.showLangMenu(langSwitch);
                });
            }
            document.addEventListener('click', () => {
                this.hideLangMenu();
            });
        },
        showLangMenu(trigger) {
            this.hideLangMenu();
            const menu = document.createElement('div');
            menu.className = 'fy-lang-menu';
            menu.style.position = 'absolute';
            menu.style.top = 'calc(100% + 8px)';
            menu.style.right = '0';
            menu.style.background = 'var(--bg-primary)';
            menu.style.border = '1px solid var(--border-primary)';
            menu.style.borderRadius = 'var(--radius-md)';
            menu.style.boxShadow = 'var(--shadow-lg)';
            menu.style.minWidth = '120px';
            menu.style.padding = '4px';
            menu.innerHTML = `
                <button class="btn btn-sm btn-outline ${this.lang === 'zh' ? 'active' : ''}" data-lang="zh" style="width:100%; justify-content:flex-start; padding-left:12px;">中文</button>
                <button class="btn btn-sm btn-outline ${this.lang === 'en' ? 'active' : ''}" data-lang="en" style="width:100%; justify-content:flex-start; padding-left:12px;">English</button>
            `;
            trigger.style.position = 'relative';
            trigger.appendChild(menu);
            const buttons = menu.querySelectorAll('button');
            buttons.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const lang = btn.getAttribute('data-lang');
                    if (lang) {
                        this.switchLang(lang);
                    }
                    this.hideLangMenu();
                });
            });
        },
        hideLangMenu() {
            const menu = document.querySelector('.fy-lang-menu');
            if (menu) {
                menu.remove();
            }
        },
        updatePageContent() {
            // 更新页面标题
            const title = document.querySelector('title');
            if (title) {
                if (title.textContent.includes('平台端')) {
                    title.textContent = this.lang === 'zh' ? '平台端 - 运营中枢看板' : 'Platform - Operation Hub Dashboard';
                } else if (title.textContent.includes('区域代理')) {
                    title.textContent = this.lang === 'zh' ? '区域代理 - 仪表盘' : 'Regional Agent - Dashboard';
                }
            }
            // 更新页面内容 - 注意：page-title和page-subtitle由各页面自行定义，不在此处统一覆盖
            // this.updateElementByClass('page-title', 'dashboardTitle');
            // this.updateElementByClass('page-subtitle', 'dashboardSubtitle');
            this.updateElementByText('导出报告', 'exportReport');
            this.updateElementByText('供给侧健康度', 'supplyHealth');
            this.updateElementByText('分销侧增长率', 'distributionGrowth');
            this.updateElementByText('风险敞口规模', 'riskExposure');
            this.updateElementByText('资金池结算余额', 'fundBalance');
            this.updateElementByText('实时监控', 'realtimeMonitoring');
            this.updateElementByText('今日交易额趋势', 'salesTrend');
            this.updateElementByText('订单量分布', 'orderDistribution');
            this.updateElementByText('风险订单预警', 'riskWarning');
            this.updateElementByText('最近订单', 'recentOrders');
            this.updateElementByText('查看全部', 'viewAll');
            this.updateElementByText('处理', 'process');
            this.updateElementByText('查看', 'view');
            this.updateElementByText('订单号', 'orderNo');
            this.updateElementByText('金额', 'amount');
            this.updateElementByText('状态', 'status');
            this.updateElementByText('风险类型', 'risk');
            this.updateElementByText('操作', 'action');
            this.updateElementByText('商品', 'name');
            this.updateElementByText('时间', 'createdAt');
            this.updateElementByText('支付异常', 'paymentException');
            this.updateElementByText('履约异常', 'fulfillException');
            this.updateElementByText('退款异常', 'refundException');
            this.updateElementByText('疑似欺诈', 'fraudSuspected');
            this.updateElementByText('库存不足', 'stockShortage');
            this.updateElementByText('游戏点卡', 'gameCard');
            this.updateElementByText('礼品卡', 'giftCard');
            this.updateElementByText('会员订阅', 'membership');
            this.updateElementByText('已完成', 'completed');
            this.updateElementByText('履约中', 'fulfilling');
            this.updateElementByText('待处理', 'pending');
            this.updateElementByText('高风险', 'highRisk');
            this.updateElementByText('余额预警', 'balanceWarning');
            this.updateElementByText('您的账户余额不足，当前余额为 $5,000，建议及时充值。', 'accountBalanceLow');
            this.updateElementByText('立即充值', 'rechargeNow');
            this.updateElementByText('账户可用余额', 'accountBalance');
            this.updateElementByText('今日成交总额', 'todaySales');
            this.updateElementByText('区域市场份额', 'marketShare');
            this.updateElementByText('下级分销商数量', 'distributorCount');
            this.updateElementByText('销售分析', 'salesAnalysis');
            this.updateElementByText('区域销售额统计', 'regionSales');
            this.updateElementByText('分销商贡献排行', 'distributorRanking');
            this.updateElementByText('异常单预警', 'exceptionWarning');
            this.updateElementByText('异常类型', 'exceptionType');
            this.updateElementByText('下级分销商动态', 'distributorActivity');
            this.updateElementByText('分销商名称', 'distributorName');
            this.updateElementByText('等级', 'level');
            this.updateElementByText('今日销售额', 'todaySalesAmount');
            this.updateElementByText('活跃', 'active');
            this.updateElementByText('待激活', 'pendingActivation');
            this.updateElementByText('钻石', 'diamond');
            this.updateElementByText('黄金', 'gold');
            this.updateElementByText('白银', 'silver');
            this.updateElementByText('青铜', 'bronze');
            this.updateElementByText('区域代理看板', 'regionAgentDashboard');
            this.updateElementByText('实时监控区域业务运行状态', 'realtimeMonitoringRegion');
            this.updateElementByText('权益服务系统', 'platformSystem');
        },
        updateElementByClass(className, key) {
            const elements = document.querySelectorAll(`.${className}`);
            elements.forEach(el => {
                el.textContent = this.t(key);
            });
        },
        updateElementByText(text, key) {
            const elements = document.querySelectorAll('*');
            elements.forEach(el => {
                if (el.textContent === text) {
                    el.textContent = this.t(key);
                }
            });
        }
    };

    const header = {
        initUserMenu() {
            const userInfo = document.querySelector('.header-right .user-info');
            if (!userInfo) return;
            userInfo.style.cursor = 'pointer';
            const existing = userInfo.querySelector('.fy-user-menu');
            if (existing) return;
            const menu = document.createElement('div');
            menu.className = 'fy-user-menu';
            menu.style.position = 'absolute';
            menu.style.top = 'calc(100% + 8px)';
            menu.style.right = '0';
            menu.style.background = 'var(--bg-primary)';
            menu.style.border = '1px solid var(--border-primary)';
            menu.style.borderRadius = 'var(--radius-md)';
            menu.style.boxShadow = 'var(--shadow-lg)';
            menu.style.minWidth = '160px';
            menu.style.padding = '8px';
            menu.style.display = 'none';
            menu.innerHTML = `
                <button class="btn btn-sm btn-outline" style="width:100%; justify-content:center;">${i18n.t('logout')}</button>
            `;
            userInfo.style.position = 'relative';
            userInfo.appendChild(menu);

            const toggle = (show) => {
                menu.style.display = show ? 'block' : 'none';
            };

            userInfo.addEventListener('click', (e) => {
                e.stopPropagation();
                toggle(menu.style.display === 'none');
            });
            document.addEventListener('click', () => toggle(false));
            const btn = menu.querySelector('button');
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                if (confirm(i18n.t('logoutConfirm'))) {
                    auth.logout();
                    const role = auth.roleFromPath();
                    const url = auth.loginUrlForRole(role) || '../index.html';
                    location.href = url;
                }
            });
        },
        initNotificationButton() {
            const btn = Array.from(document.querySelectorAll('.header-right .btn-outline')).find((b) => (b.textContent || '').includes('通知') || (b.textContent || '').includes('🔔'));
            if (!btn) return;
            btn.addEventListener('click', () => {
                const session = auth.getSession();
                const scope = session?.role || auth.roleFromPath() || 'admin';
                const state = db.ensureSeed();
                const unread = (state.notifications || []).filter((n) => (n.scope === scope || n.scope === 'admin') && !n.read).slice(0, 5);
                if (unread.length === 0) {
                    ui.toast(i18n.t('noData'), 'info');
                    return;
                }
                ui.toast(unread[0].title, unread[0].level || 'info');
            });
        }
    };

    window.showToast = (message, type = 'success') => ui.toast(message, type);
    window.openModal = (modalId) => {
        if (modalId) ui.modalShow(modalId);
        else {
            const modal = document.querySelector('.modal.show') || document.querySelector('.modal[style*="display: flex"]');
            if (modal && modal.id) ui.modalShow(modal.id);
        }
    };
    window.closeModal = (modalId) => {
        if (modalId) ui.modalHide(modalId);
        else {
            const modal = document.querySelector('.modal.show') || document.querySelector('.modal[style*="display: flex"]');
            if (modal && modal.id) ui.modalHide(modal.id);
        }
    };
    window.formatCurrency = (amount, currency = 'USD') => new Intl.NumberFormat('zh-CN', { style: 'currency', currency, minimumFractionDigits: 2 }).format(amount);
    window.formatDate = (dateString) => new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).format(new Date(dateString));
    window.viewOrder = (orderNoOrId) => {
        const state = db.ensureSeed();
        const input = String(orderNoOrId || '').trim();
        const numId = Number(input.replace(/\D/g, '')) || null;
        const order = (state.orders || []).find((o) => {
            if (numId && Number(o.id) === numId) return true;
            const on = String(o.orderNo || '');
            if (on && input && on.includes(input)) return true;
            return false;
        }) || null;

        if (!document.getElementById('fyGenericOrderModal')) {
            const modal = document.createElement('div');
            modal.className = 'modal';
            modal.id = 'fyGenericOrderModal';
            modal.innerHTML = `
                <div class="modal-content" style="max-width:760px;">
                    <div class="modal-header">
                        <h3 class="modal-title">${i18n.t('orderDetail')}</h3>
                        <button class="modal-close" onclick="closeModal('fyGenericOrderModal')">&times;</button>
                    </div>
                    <div class="modal-body" id="fyGenericOrderBody"></div>
                    <div class="modal-footer">
                        <button class="btn btn-outline" onclick="closeModal('fyGenericOrderModal')">${i18n.t('back')}</button>
                        <button class="btn btn-primary" onclick="location.href='order-monitor.html'">${i18n.t('view')} ${i18n.t('orders')}</button>
                        <button class="btn btn-outline" onclick="location.href='dispute-adjust.html'">${i18n.t('create')} ${i18n.t('reconciliation')}</button>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
        }

        const body = document.getElementById('fyGenericOrderBody');
        if (!body) return;
        if (order) {
            const product = (state.products || []).find((p) => Number(p.id) === Number(order.productId)) || {};
            body.innerHTML = `
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                    <div><strong>${i18n.t('orderNo')}：</strong>#${order.id}</div>
                    <div><strong>${i18n.t('orderNo')}：</strong>${order.orderNo || '-'}</div>
                    <div><strong>${i18n.t('name')}：</strong>${product.name || '-'}</div>
                    <div><strong>数量：</strong>${order.qty || 1}</div>
                    <div><strong>${i18n.t('amount')}：</strong>${order.currency || 'CNY'} ${Number(order.amount || 0).toFixed(2)}</div>
                    <div><strong>${i18n.t('status')}：</strong>${order.status || '-'}</div>
                    <div><strong>${i18n.t('createdAt')}：</strong>${order.createdAt ? formatDate(order.createdAt) : '-'}</div>
                    <div><strong>${i18n.t('updatedAt')}：</strong>${order.updatedAt ? formatDate(order.updatedAt) : '-'}</div>
                </div>
            `;
        } else {
            body.innerHTML = `
                <div class="alert alert-info" style="margin-bottom:0;">
                    ${i18n.t('noData')}（${i18n.t('input')}：${input || '-'}）。${i18n.t('please')} ${i18n.t('view')} ${i18n.t('orders')} ${i18n.t('list')}。
                </div>
            `;
        }
        openModal('fyGenericOrderModal');
    };

    window.requestRefund = (orderNo) => {
        const reason = prompt(`${i18n.t('pleaseInput')} ${i18n.t('refund')} ${i18n.t('reason')}：\n\n${i18n.t('example')}：${i18n.t('customerMistake')} / ${i18n.t('fulfillmentTimeout')} / ${i18n.t('stockShortage')}`);
        if (!reason) return;
        db.withState((s) => {
            const state = db.ensureSeed();
            const idx = (s.orders || []).findIndex((o) => orderUtil.normalize(o, state).orderNo === orderNo);
            if (idx < 0) return s;
            const now = nowISO();
            s.orders[idx] = { ...s.orders[idx], status: 'REFUNDING', refundStatus: 'REQUESTED', refundReason: reason, updatedAt: now };
            const logId = db.nextId(s, 'logs');
            s.logs.push({ id: logId, level: 'INFO', module: 'refund', action: 'request', operator: auth.getSession()?.user?.name || '用户', createdAt: now, detail: orderNo });
            const nId = db.nextId(s, 'notifications');
            s.notifications.unshift({ id: nId, scope: 'admin', title: i18n.t('refund') + i18n.t('request'), content: `${orderNo}：${reason}`, level: 'warning', read: false, createdAt: now });
            const n2 = db.nextId(s, 'notifications');
            s.notifications.unshift({ id: n2, scope: 'supplier', title: i18n.t('refund') + i18n.t('pending'), content: `${orderNo}：${reason}`, level: 'warning', read: false, createdAt: now });
            return s;
        });
        ui.toast(i18n.t('refund') + i18n.t('success'), 'success');
        emitOrderUpdated();
    };

    window.approveRefund = (orderNo) => {
        if (!confirm(`${i18n.t('confirm')} ${i18n.t('approve')} ${i18n.t('refund')}：${orderNo}？`)) return;
        db.withState((s) => {
            const state = db.ensureSeed();
            const idx = (s.orders || []).findIndex((o) => orderUtil.normalize(o, state).orderNo === orderNo);
            if (idx < 0) return s;
            const now = nowISO();
            s.orders[idx] = { ...s.orders[idx], status: 'REFUNDED', refundStatus: 'APPROVED', supplierStatus: 'CANCELLED', updatedAt: now };
            const logId = db.nextId(s, 'logs');
            s.logs.push({ id: logId, level: 'INFO', module: 'refund', action: 'approve', operator: auth.getSession()?.user?.name || '用户', createdAt: now, detail: orderNo });
            const nId = db.nextId(s, 'notifications');
            s.notifications.unshift({ id: nId, scope: 'distributor', title: i18n.t('refund') + i18n.t('completed'), content: `${orderNo} ${i18n.t('refund')} ${i18n.t('completed')}。`, level: 'success', read: false, createdAt: now });
            return s;
        });
        ui.toast(i18n.t('refund') + i18n.t('approved'), 'success');
        emitOrderUpdated();
    };

    window.rejectRefund = (orderNo) => {
        const reason = prompt(`${i18n.t('pleaseInput')} ${i18n.t('reject')} ${i18n.t('reason')}：`);
        if (!reason) return;
        db.withState((s) => {
            const state = db.ensureSeed();
            const idx = (s.orders || []).findIndex((o) => orderUtil.normalize(o, state).orderNo === orderNo);
            if (idx < 0) return s;
            const now = nowISO();
            s.orders[idx] = { ...s.orders[idx], status: 'PROCESSING', refundStatus: 'REJECTED', refundRejectReason: reason, updatedAt: now };
            const logId = db.nextId(s, 'logs');
            s.logs.push({ id: logId, level: 'INFO', module: 'refund', action: 'reject', operator: auth.getSession()?.user?.name || '用户', createdAt: now, detail: `${orderNo}:${reason}` });
            const nId = db.nextId(s, 'notifications');
            s.notifications.unshift({ id: nId, scope: 'distributor', title: i18n.t('refund') + i18n.t('rejected'), content: `${orderNo}：${reason}`, level: 'warning', read: false, createdAt: now });
            return s;
        });
        ui.toast(i18n.t('refund') + i18n.t('rejected'), 'warning');
        emitOrderUpdated();
    };

    window.confirmDelivery = (orderNo) => {
        if (!confirm(`${i18n.t('confirm')} ${i18n.t('delivery')}：${orderNo}？`)) return;
        db.withState((s) => {
            const state = db.ensureSeed();
            const idx = (s.orders || []).findIndex((o) => orderUtil.normalize(o, state).orderNo === orderNo);
            if (idx < 0) return s;
            const now = nowISO();
            s.orders[idx] = { ...s.orders[idx], status: 'COMPLETED', supplierStatus: 'COMPLETED', deliveredAt: now, updatedAt: now };
            const logId = db.nextId(s, 'logs');
            s.logs.push({ id: logId, level: 'INFO', module: 'order', action: 'complete', operator: auth.getSession()?.user?.name || '用户', createdAt: now, detail: orderNo });
            const nId = db.nextId(s, 'notifications');
            s.notifications.unshift({ id: nId, scope: 'admin', title: i18n.t('order') + i18n.t('completed'), content: `${orderNo} ${i18n.t('delivery')} ${i18n.t('completed')}。`, level: 'success', read: false, createdAt: now });
            return s;
        });
        ui.toast(i18n.t('delivery') + i18n.t('confirmed'), 'success');
        emitOrderUpdated();
    };

    window.markFulfillFailed = (purchaseNo) => {
        const reason = prompt(`${i18n.t('pleaseInput')} ${i18n.t('fulfillment')} ${i18n.t('failed')} ${i18n.t('reason')}：\n\n${i18n.t('example')}：${i18n.t('stockShortage')} / ${i18n.t('rechargeTimeout')} / ${i18n.t('cardPoolShortage')}`);
        if (!reason) return;
        db.withState((s) => {
            const state = db.ensureSeed();
            const idx = (s.orders || []).findIndex((o) => orderUtil.normalize(o, state).purchaseNo === purchaseNo);
            if (idx < 0) return s;
            const now = nowISO();
            s.orders[idx] = { ...s.orders[idx], supplierStatus: 'FAILED', status: 'FULFILL_FAILED', fulfillError: reason, updatedAt: now };
            const logId = db.nextId(s, 'logs');
            s.logs.push({ id: logId, level: 'WARN', module: 'fulfillment', action: 'failed', operator: auth.getSession()?.user?.name || '用户', createdAt: now, detail: `${purchaseNo}:${reason}` });
            const orderNo = orderUtil.normalize(s.orders[idx], state).orderNo;
            const nId = db.nextId(s, 'notifications');
            s.notifications.unshift({ id: nId, scope: 'distributor', title: i18n.t('fulfillment') + i18n.t('failed'), content: `${orderNo}：${reason}`, level: 'warning', read: false, createdAt: now });
            return s;
        });
        ui.toast(i18n.t('fulfillment') + i18n.t('markedFailed'), 'warning');
        emitOrderUpdated();
    };

    window.retryFulfill = (orderNo) => {
        db.withState((s) => {
            const state = db.ensureSeed();
            const idx = (s.orders || []).findIndex((o) => orderUtil.normalize(o, state).orderNo === orderNo);
            if (idx < 0) return s;
            const now = nowISO();
            s.orders[idx] = { ...s.orders[idx], status: 'PROCESSING', supplierStatus: 'READY_TO_SHIP', fulfillError: '', updatedAt: now };
            const logId = db.nextId(s, 'logs');
            s.logs.push({ id: logId, level: 'INFO', module: 'fulfillment', action: 'retry', operator: auth.getSession()?.user?.name || '用户', createdAt: now, detail: orderNo });
            const nId = db.nextId(s, 'notifications');
            s.notifications.unshift({ id: nId, scope: 'supplier', title: i18n.t('retry') + i18n.t('fulfillment'), content: `${orderNo} ${i18n.t('retry')} ${i18n.t('fulfillment')}。`, level: 'info', read: false, createdAt: now });
            return s;
        });
        ui.toast(i18n.t('retry') + i18n.t('fulfillment') + i18n.t('success'), 'info');
        emitOrderUpdated();
    };

    window.shipAndWriteback = (purchaseNo) => {
        db.withState((s) => {
            const state = db.ensureSeed();
            const idx = (s.orders || []).findIndex((o) => orderUtil.normalize(o, state).purchaseNo === purchaseNo);
            if (idx < 0) return s;
            const normalized = orderUtil.normalize(s.orders[idx], state);
            const now = nowISO();
            const codes = orderUtil.generateCodes(normalized.qty);
            const delivery = { method: 'code', shippedAt: now, items: codes.map((c) => ({ code: c, status: 'ACTIVE' })) };
            s.orders[idx] = { ...s.orders[idx], supplierStatus: 'SHIPPED', status: 'PROCESSING', delivery, updatedAt: now };
            const logId = db.nextId(s, 'logs');
            s.logs.push({ id: logId, level: 'INFO', module: 'supplier-order', action: 'ship', operator: auth.getSession()?.user?.name || '用户', createdAt: now, detail: purchaseNo });
            const nId = db.nextId(s, 'notifications');
            s.notifications.unshift({ id: nId, scope: 'distributor', title: i18n.t('supplier') + i18n.t('delivered'), content: `${normalized.orderNo} ${i18n.t('delivery')} ${i18n.t('completed')}。`, level: 'success', read: false, createdAt: now });
            return s;
        });
        ui.toast(i18n.t('fulfillment') + i18n.t('success'), 'success');
        emitOrderUpdated();
    };

    const distributorOrderDetailPage = () => {
        const root = document.getElementById('fyDistributorOrderDetailPage');
        if (!root) return;
        const state = db.ensureSeed();
        const key = query.get('orderNo') || query.get('order') || query.get('id');
        const normalized = (state.orders || []).map((o) => orderUtil.normalize(o, state));
        const order = normalized.find((o) => o.orderNo === key || String(o.id) === key) || null;

        if (!order) {
            root.innerHTML = `<div class="alert alert-info">${i18n.t('noData')}（${key || '-'}）。${i18n.t('please')} ${i18n.t('view')} <a href="orders.html">${i18n.t('orders')} ${i18n.t('list')}</a>。</div>`;
            return;
        }

        const statusMeta = orderUtil.statusView(order.status);
        const supplierMeta = orderUtil.supplierStatusView(order.supplierStatus);
        const delivery = order.delivery;
        const canRequestRefund = ['PAID', 'PROCESSING', 'FULFILLED', 'COMPLETED'].includes(order.status) && order.refundStatus === 'NONE';
        const canConfirmDelivery = order.supplierStatus === 'SHIPPED' && (order.status === 'PROCESSING' || order.status === 'PAID');
        const canRetryFulfill = order.status === 'FULFILL_FAILED';

        root.innerHTML = `
            <div class="page-header">
                <div class="page-title">
                    <h3>${i18n.t('order')} ${order.orderNo}</h3>
                    <p>${i18n.t('order')}→${i18n.t('fulfillment')}→${i18n.t('delivery')}→${i18n.t('afterSales')}</p>
                </div>
                <div class="page-actions">
                    <button class="btn btn-outline" onclick="location.href='orders.html'">${i18n.t('back')} ${i18n.t('list')}</button>
                    ${canConfirmDelivery ? `<button class="btn btn-success" onclick="confirmDelivery('${order.orderNo}'); fyRefreshView()">${i18n.t('confirm')} ${i18n.t('delivery')}</button>` : ''}
                    ${canRetryFulfill ? `<button class="btn btn-warning" onclick="retryFulfill('${order.orderNo}'); fyRefreshView()">${i18n.t('retry')} ${i18n.t('fulfillment')}</button>` : ''}
                    ${canRequestRefund ? `<button class="btn btn-danger" onclick="requestRefund('${order.orderNo}'); fyRefreshView()">${i18n.t('request')} ${i18n.t('refund')}</button>` : ''}
                </div>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
                <div class="card"><div class="card-body">
                    <div><strong>${i18n.t('orderNo')}：</strong><span class="font-mono">${order.orderNo}</span></div>
                    <div><strong>${i18n.t('purchaseNo')}：</strong><span class="font-mono">${order.purchaseNo}</span></div>
                    <div><strong>${i18n.t('status')}：</strong><span class="status-badge ${statusMeta.cls}">${statusMeta.text}</span></div>
                    <div><strong>${i18n.t('supplier')}：</strong><span class="status-badge ${supplierMeta.cls}">${supplierMeta.text}</span></div>
                    <div><strong>${i18n.t('refund')} ${i18n.t('status')}：</strong>${order.refundStatus}</div>
                    <div><strong>${i18n.t('createdAt')}：</strong>${formatDate(order.createdAt)}</div>
                    <div><strong>${i18n.t('updatedAt')}：</strong>${formatDate(order.updatedAt)}</div>
                </div></div>
                <div class="card"><div class="card-body">
                    <div><strong>${i18n.t('name')}：</strong>${order.productName}</div>
                    <div><strong>数量：</strong>${order.qty}</div>
                    <div><strong>${i18n.t('amount')}：</strong>¥${Number(order.amount || 0).toFixed(2)}</div>
                    <div><strong>${i18n.t('customer')}：</strong>${order.customerName || '-'}</div>
                    <div><strong>${i18n.t('phone')}：</strong>${order.customerPhone || '-'}</div>
                    <div><strong>${i18n.t('remark')}：</strong>${order.remark || '-'}</div>
                </div></div>
            </div>
            <div class="card" style="margin-top:16px;"><div class="card-header"><div class="card-title">${i18n.t('delivery')} ${i18n.t('info')}</div></div><div class="card-body">
                ${delivery ? `
                    <div><strong>${i18n.t('delivery')} ${i18n.t('method')}：</strong>${delivery.method || 'code'}</div>
                    <div><strong>${i18n.t('delivery')} ${i18n.t('time')}：</strong>${delivery.shippedAt ? formatDate(delivery.shippedAt) : '-'}</div>
                    <div><strong>${i18n.t('delivery')} ${i18n.t('detail')}：</strong></div>
                    <pre style="background:var(--bg-secondary); padding:12px; border-radius:var(--radius-md); overflow:auto;">${JSON.stringify(delivery.items || delivery, null, 2)}</pre>
                ` : `<div class="text-text-secondary">${i18n.t('noData')}（${i18n.t('waiting')} ${i18n.t('supplier')} ${i18n.t('fulfillment')}）。</div>`}
                ${order.fulfillError ? `<div class="alert alert-warning" style="margin-top:12px; margin-bottom:0;">${i18n.t('fulfillment')} ${i18n.t('failed')} ${i18n.t('reason')}：${order.fulfillError}</div>` : ''}
            </div></div>
        `;
    };

    const supplierOrderDetailPage = () => {
        const root = document.getElementById('fySupplierOrderDetailPage');
        if (!root) return;
        const state = db.ensureSeed();
        const key = query.get('purchaseNo') || query.get('order') || query.get('id');
        const normalized = (state.orders || []).map((o) => orderUtil.normalize(o, state));
        const order = normalized.find((o) => o.purchaseNo === key || o.orderNo === key || String(o.id) === key) || null;

        if (!order) {
            root.innerHTML = `<div class="alert alert-info">${i18n.t('noData')}（${key || '-'}）。${i18n.t('please')} ${i18n.t('view')} <a href="orders.html">${i18n.t('orders')} ${i18n.t('list')}</a>。</div>`;
            return;
        }

        const supplierMeta = orderUtil.supplierStatusView(order.supplierStatus);
        const statusMeta = orderUtil.statusView(order.status);
        const canConfirm = order.supplierStatus === 'NEW';
        const canShip = order.supplierStatus === 'READY_TO_SHIP';
        const canMarkFail = order.supplierStatus === 'READY_TO_SHIP';
        const canApproveRefund = order.refundStatus === 'REQUESTED' && order.status === 'REFUNDING';

        root.innerHTML = `
            <div class="page-header">
                <div class="page-title">
                    <h3>${i18n.t('purchase')} ${order.purchaseNo}</h3>
                    <p>${i18n.t('confirm')}→${i18n.t('fulfillment')}→${i18n.t('delivery')}</p>
                </div>
                <div class="page-actions">
                    <button class="btn btn-outline" onclick="location.href='orders.html'">${i18n.t('back')} ${i18n.t('list')}</button>
                    ${canConfirm ? `<button class="btn btn-success" onclick="confirmOrder('${order.purchaseNo}'); fyRefreshView()">${i18n.t('confirm')}</button>` : ''}
                    ${canShip ? `<button class="btn btn-primary" onclick="shipAndWriteback('${order.purchaseNo}'); fyRefreshView()">${i18n.t('fulfillment')} ${i18n.t('writeback')}</button>` : ''}
                    ${canMarkFail ? `<button class="btn btn-warning" onclick="markFulfillFailed('${order.purchaseNo}'); fyRefreshView()">标记履约失败</button>` : ''}
                    ${canApproveRefund ? `<button class="btn btn-danger" onclick="approveRefund('${order.orderNo}'); fyRefreshView()">同意退款</button>` : ''}
                    ${canApproveRefund ? `<button class="btn btn-outline" onclick="rejectRefund('${order.orderNo}'); fyRefreshView()">拒绝退款</button>` : ''}
                </div>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
                <div class="card"><div class="card-body">
                    <div><strong>采购单号：</strong><span class="font-mono">${order.purchaseNo}</span></div>
                    <div><strong>分销订单：</strong><span class="font-mono">${order.orderNo}</span></div>
                    <div><strong>供应商状态：</strong><span class="status-badge ${supplierMeta.cls}">${supplierMeta.text}</span></div>
                    <div><strong>订单状态：</strong><span class="status-badge ${statusMeta.cls}">${statusMeta.text}</span></div>
                    <div><strong>退款状态：</strong>${order.refundStatus}</div>
                    <div><strong>创建：</strong>${formatDate(order.createdAt)}</div>
                </div></div>
                <div class="card"><div class="card-body">
                    <div><strong>商品：</strong>${order.productName}</div>
                    <div><strong>数量：</strong>${order.qty}</div>
                    <div><strong>金额：</strong>${order.currency} ${Number(order.amount || 0).toFixed(2)}</div>
                    <div><strong>备注：</strong>${order.remark || '-'}</div>
                    ${order.fulfillError ? `<div class="alert alert-warning" style="margin-top:12px; margin-bottom:0;">履约失败原因：${order.fulfillError}</div>` : ''}
                </div></div>
            </div>
            <div class="card" style="margin-top:16px;"><div class="card-header"><div class="card-title">回写与交付</div></div><div class="card-body">
                ${order.delivery ? `
                    <div><strong>交付方式：</strong>${order.delivery.method || 'code'}</div>
                    <div><strong>回写时间：</strong>${order.delivery.shippedAt ? formatDate(order.delivery.shippedAt) : '-'}</div>
                    <pre style="background:var(--bg-secondary); padding:12px; border-radius:var(--radius-md); overflow:auto;">${JSON.stringify(order.delivery.items || order.delivery, null, 2)}</pre>
                ` : `<div class="text-text-secondary">未回写交付信息。</div>`}
            </div></div>
        `;
    };

    const adminOrderDetailPage = () => {
        const root = document.getElementById('fyAdminOrderDetailPage');
        if (!root) return;
        const state = db.ensureSeed();
        const key = query.get('order') || query.get('orderNo') || query.get('id');
        const normalized = (state.orders || []).map((o) => orderUtil.normalize(o, state));
        const order = normalized.find((o) => o.orderNo === key || o.purchaseNo === key || String(o.id) === key) || null;

        if (!order) {
            root.innerHTML = `<div class="alert alert-info">未找到订单（${key || '-'}）。请从 <a href="order-monitor.html">订单监控</a> 进入。</div>`;
            return;
        }

        const statusMeta = orderUtil.statusView(order.status);
        const supplierMeta = orderUtil.supplierStatusView(order.supplierStatus);
        const relatedLogs = (state.logs || [])
            .filter((l) => String(l.detail || '').includes(order.orderNo) || String(l.detail || '').includes(String(order.id)) || String(l.detail || '').includes(order.purchaseNo))
            .slice(-30)
            .reverse();

        root.innerHTML = `
            <div class="page-header">
                <div class="page-title">
                    <h3>订单全链路追踪</h3>
                    <p>平台视角：支付/风控/履约/售后/调账（模拟）</p>
                </div>
                <div class="page-actions">
                    <button class="btn btn-outline" onclick="location.href='order-monitor.html'">返回监控</button>
                    <button class="btn btn-outline" onclick="location.href='dispute-adjust.html'">争议调账</button>
                </div>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
                <div class="card"><div class="card-body">
                    <div><strong>订单：</strong><span class="font-mono">${order.orderNo}</span> / <span class="font-mono">${order.purchaseNo}</span></div>
                    <div><strong>状态：</strong><span class="status-badge ${statusMeta.cls}">${statusMeta.text}</span></div>
                    <div><strong>上游：</strong><span class="status-badge ${supplierMeta.cls}">${supplierMeta.text}</span></div>
                    <div><strong>退款：</strong>${order.refundStatus}</div>
                    <div><strong>创建：</strong>${formatDate(order.createdAt)}</div>
                    <div><strong>更新：</strong>${formatDate(order.updatedAt)}</div>
                </div></div>
                <div class="card"><div class="card-body">
                    <div><strong>商品：</strong>${order.productName}</div>
                    <div><strong>数量：</strong>${order.qty}</div>
                    <div><strong>金额：</strong>${order.currency} ${Number(order.amount || 0).toFixed(2)}</div>
                    <div><strong>分销商ID：</strong>${order.distributorId || '-'}</div>
                    <div><strong>渠道ID：</strong>${order.channelId || '-'}</div>
                </div></div>
            </div>
            <div class="card" style="margin-top:16px;"><div class="card-header"><div class="card-title">轨迹日志（最近30条）</div></div><div class="card-body">
                ${relatedLogs.length ? `
                    <div class="table-container">
                        <table>
                            <thead><tr><th>时间</th><th>级别</th><th>模块</th><th>动作</th><th>详情</th></tr></thead>
                            <tbody>
                                ${relatedLogs.map((l) => `
                                    <tr>
                                        <td>${l.createdAt ? formatDate(l.createdAt) : '-'}</td>
                                        <td>${l.level || '-'}</td>
                                        <td>${l.module || '-'}</td>
                                        <td>${l.action || '-'}</td>
                                        <td class="font-mono">${String(l.detail || '')}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                ` : `<div class="text-text-secondary">暂无轨迹日志。</div>`}
            </div></div>
        `;
    };

    window.fyRefreshView = () => {
        const role = page.role();
        const file = page.file();
        if (role === 'distributor' && file === 'order-detail.html') distributorOrderDetailPage();
        if (role === 'supplier' && file === 'order-detail.html') supplierOrderDetailPage();
        if (role === 'admin' && file === 'order-detail.html') adminOrderDetailPage();
    };

    FY.storage = storage;
    FY.db = db;
    FY.ui = ui;
    FY.auth = auth;

    const page = {
        file() {
            return location.pathname.split('/').pop() || '';
        },
        role() {
            return auth.roleFromPath();
        }
    };

    const query = {
        get(name, fallback = '') {
            try {
                const url = new URL(location.href);
                return url.searchParams.get(name) ?? fallback;
            } catch {
                return fallback;
            }
        }
    };

    const orderUtil = {
        generateCodes(qty) {
            const count = Math.max(1, Number(qty || 1));
            const codes = [];
            for (let i = 0; i < count; i += 1) {
                const rand = Math.random().toString(16).slice(2, 10).toUpperCase();
                codes.push(`FY-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${rand}`);
            }
            return codes;
        },
        normalize(order, state) {
            const products = new Map((state.products || []).map((p) => [p.id, p]));
            const product = products.get(order.productId) || {};
            const createdAt = order.createdAt || nowISO();
            const day = new Date(createdAt);
            const datePart = `${day.getFullYear()}${String(day.getMonth() + 1).padStart(2, '0')}${String(day.getDate()).padStart(2, '0')}`;
            const orderNo = order.orderNo || `ORD-D${datePart}-${String(order.id).padStart(3, '0')}`;
            const purchaseNo = order.purchaseNo || `PO-S${datePart}-${String(order.id).padStart(3, '0')}`;
            const statusRaw = order.status || 'PAID';
            const status = statusRaw === 'FULFILL_PENDING' ? 'PROCESSING' : statusRaw;
            const supplierStatus = order.supplierStatus || (status === 'PAID' ? 'NEW' : 'READY_TO_SHIP');
            const refundStatus = order.refundStatus || 'NONE';
            return {
                ...order,
                createdAt,
                updatedAt: order.updatedAt || createdAt,
                orderNo,
                purchaseNo,
                productName: order.productName || product.name || '未知商品',
                qty: Number(order.qty || 1),
                amount: Number(order.amount || product.price || 0),
                currency: order.currency || 'CNY',
                status,
                supplierStatus,
                refundStatus,
                delivery: order.delivery || null,
                fulfillError: order.fulfillError || ''
            };
        },
        statusView(status) {
            if (status === 'COMPLETED') return { text: '已完成', cls: 'status-active' };
            if (status === 'FULFILLED') return { text: '履约成功', cls: 'status-active' };
            if (status === 'PROCESSING') return { text: '履约中', cls: 'status-info' };
            if (status === 'FULFILL_FAILED') return { text: '履约失败', cls: 'status-warning' };
            if (status === 'PENDING_PAYMENT' || status === 'PENDING') return { text: '待支付', cls: 'status-pending' };
            if (status === 'PAYING') return { text: '支付中', cls: 'status-info' };
            if (status === 'PAID') return { text: '支付成功', cls: 'status-info' };
            if (status === 'REFUNDING') return { text: '退款中', cls: 'status-warning' };
            if (status === 'REFUNDED') return { text: '已退款', cls: 'status-inactive' };
            if (status === 'CANCELLED') return { text: '已取消', cls: 'status-inactive' };
            return { text: status, cls: 'status-info' };
        },
        supplierStatusView(status) {
            if (status === 'NEW') return { text: '待确认', cls: 'status-new' };
            if (status === 'READY_TO_SHIP') return { text: '待履约', cls: 'status-processing' };
            if (status === 'SHIPPED') return { text: '已交付', cls: 'status-processing' };
            if (status === 'COMPLETED') return { text: '已完成', cls: 'status-completed' };
            if (status === 'FAILED') return { text: '履约失败', cls: 'status-cancelled' };
            if (status === 'REJECTED' || status === 'CANCELLED') return { text: '已取消', cls: 'status-cancelled' };
            return { text: status, cls: 'status-processing' };
        }
    };

    const emitOrderUpdated = () => {
        try {
            window.dispatchEvent(new Event('fy:order-updated'));
        } catch {
        }
    };

    const exportUtil = {
        exportData(data, options = {}) {
            const defaults = {
                filename: `export_${new Date().toISOString().slice(0, 10)}`,
                format: 'xlsx',
                title: '导出数据',
                includeHeaders: true
            };
            
            const config = { ...defaults, ...options };
            
            if (config.format === 'csv') {
                this.exportCSV(data, config);
            } else if (config.format === 'xlsx') {
                this.exportXLSX(data, config);
            } else if (config.format === 'pdf') {
                this.exportPDF(data, config);
            }
        },
        
        exportCSV(data, config) {
            const headers = Object.keys(data[0] || {});
            const csvContent = [
                config.includeHeaders ? headers.join(',') : '',
                ...data.map(row => headers.map(header => {
                    const value = row[header];
                    const isString = typeof value === 'string';
                    return isString && (value.includes(',') || value.includes('"') || value.includes('\n')) 
                        ? `"${value.replace(/"/g, '""')}"` 
                        : value;
                }).join(','))
            ].join('\n');
            
            this.downloadFile(csvContent, `${config.filename}.csv`, 'text/csv');
        },
        
        exportXLSX(data, config) {
            // 模拟Excel导出
            ui.toast(`正在导出 ${config.title} 为 Excel 格式...`, 'info');
            setTimeout(() => {
                ui.toast(`${config.title} 导出成功！`, 'success');
            }, 1500);
        },
        
        exportPDF(data, config) {
            // 模拟PDF导出
            ui.toast(`正在生成 ${config.title} PDF 报表...`, 'info');
            setTimeout(() => {
                ui.toast(`${config.title} PDF 导出成功！`, 'success');
            }, 2000);
        },
        
        downloadFile(content, filename, contentType) {
            const blob = new Blob([content], { type: contentType });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        },
        
        showExportOptions(callback) {
            const modal = document.createElement('div');
            modal.className = 'modal';
            modal.id = 'exportOptionsModal';
            modal.innerHTML = `
                <div class="modal-content">
                    <div class="modal-header">
                        <h3 class="modal-title">导出选项</h3>
                        <button class="modal-close" onclick="closeExportModal()">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div class="form-group">
                            <label class="form-label">时间范围</label>
                            <select class="form-select" id="exportPeriod">
                                <option value="7">近7天</option>
                                <option value="30" selected>近30天</option>
                                <option value="90">近90天</option>
                                <option value="custom">自定义</option>
                            </select>
                        </div>
                        <div class="form-group" id="dateRange" style="display: none;">
                            <label class="form-label">自定义日期</label>
                            <div style="display: flex; gap: 12px;">
                                <input type="date" class="date-picker" id="startDate" value="${new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)}">
                                <span>至</span>
                                <input type="date" class="date-picker" id="endDate" value="${new Date().toISOString().slice(0, 10)}">
                            </div>
                        </div>
                        <div class="form-group">
                            <label class="form-label">导出格式</label>
                            <select class="form-select" id="exportFormat">
                                <option value="xlsx" selected>Excel (.xlsx)</option>
                                <option value="csv">CSV (.csv)</option>
                                <option value="pdf">PDF (.pdf)</option>
                            </select>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-outline" onclick="closeExportModal()">取消</button>
                        <button class="btn btn-primary" onclick="confirmExport()">确认导出</button>
                    </div>
                </div>
            `;
            
            document.body.appendChild(modal);
            ui.modalShow('exportOptionsModal');
            
            // 处理时间范围选择
            document.getElementById('exportPeriod').addEventListener('change', function() {
                document.getElementById('dateRange').style.display = this.value === 'custom' ? 'block' : 'none';
            });
            
            window.closeExportModal = function() {
                ui.modalHide('exportOptionsModal');
                setTimeout(() => {
                    if (modal.parentNode) {
                        modal.parentNode.removeChild(modal);
                    }
                }, 200);
            };
            
            window.confirmExport = function() {
                const period = document.getElementById('exportPeriod').value;
                const format = document.getElementById('exportFormat').value;
                let startDate, endDate;
                
                if (period === 'custom') {
                    startDate = document.getElementById('startDate').value;
                    endDate = document.getElementById('endDate').value;
                }
                
                closeExportModal();
                callback({ period, format, startDate, endDate });
            };
        }
    };

    FY.exportUtil = exportUtil;

    FY.page = {
        goTo: function(url) {
            if (!url) return;
            location.href = url;
        }
    };

    if (typeof window.goTo !== 'function') {
        window.goTo = function(url) {
            if (!url) return;
            location.href = url;
        };
    }

    window.goOrderDetail = (key) => {
        const role = auth.roleFromPath();
        const value = String(key || '').trim();
        if (!role) return;
        if (role === 'distributor') location.href = `order-detail.html?orderNo=${encodeURIComponent(value)}`;
        if (role === 'supplier') location.href = `order-detail.html?purchaseNo=${encodeURIComponent(value)}`;
        if (role === 'admin') location.href = `order-detail.html?order=${encodeURIComponent(value)}`;
        if (role === 'agent') location.href = `orders.html#detail`;
    };

    const setStatValueByLabel = (labelText, value) => {
        const cards = Array.from(document.querySelectorAll('.stat-card'));
        const card = cards.find((c) => (c.querySelector('.stat-label')?.textContent || '').trim() === labelText);
        if (!card) return;
        const v = card.querySelector('.stat-value');
        if (v) v.textContent = String(value);
    };

    const adminProductCategory = () => {
        const tbody = document.getElementById('categoryTableBody');
        if (!tbody) return;

        if (!window.__fyCategoryState) {
            window.__fyCategoryState = { keyword: '', collapseChildren: false, editId: null };
        }

        const getState = () => db.ensureSeed();

        const computeCategoryProductCount = (state) => {
            const templateById = new Map((state.templates || []).map((t) => [t.id, t]));
            const directCount = new Map();
            (state.products || []).forEach((p) => {
                const t = templateById.get(p.templateId);
                if (!t) return;
                directCount.set(t.categoryId, (directCount.get(t.categoryId) || 0) + 1);
            });

            const childrenByParent = new Map();
            (state.categories || []).forEach((c) => {
                const key = c.parentId === null ? 'root' : String(c.parentId);
                if (!childrenByParent.has(key)) childrenByParent.set(key, []);
                childrenByParent.get(key).push(c);
            });
            childrenByParent.forEach((arr) => arr.sort((a, b) => (a.sort || 0) - (b.sort || 0) || a.id - b.id));

            const totalCount = new Map();
            const dfs = (cat) => {
                const key = String(cat.id);
                const children = childrenByParent.get(key) || [];
                let sum = directCount.get(cat.id) || 0;
                children.forEach((child) => {
                    sum += dfs(child);
                });
                totalCount.set(cat.id, sum);
                return sum;
            };
            (childrenByParent.get('root') || []).forEach((root) => dfs(root));
            return totalCount;
        };

        const render = () => {
            const state = getState();
            const categories = (state.categories || []).slice();
            const byId = new Map(categories.map((c) => [c.id, c]));
            const childrenByParent = new Map();
            categories.forEach((c) => {
                const key = c.parentId === null ? 'root' : String(c.parentId);
                if (!childrenByParent.has(key)) childrenByParent.set(key, []);
                childrenByParent.get(key).push(c);
            });
            childrenByParent.forEach((arr) => arr.sort((a, b) => (a.sort || 0) - (b.sort || 0) || a.id - b.id));

            const countMap = computeCategoryProductCount(state);
            const keyword = (window.__fyCategoryState.keyword || '').trim().toLowerCase();
            const collapseChildren = !!window.__fyCategoryState.collapseChildren;

            const rows = [];
            const visit = (parentKey, level) => {
                const list = childrenByParent.get(parentKey) || [];
                list.forEach((c) => {
                    const parent = c.parentId ? byId.get(c.parentId) : null;
                    const nameText = c.name || '';
                    const match = !keyword || nameText.toLowerCase().includes(keyword) || (c.desc || '').toLowerCase().includes(keyword);
                    const hideByCollapse = collapseChildren && level > 0;
                    if (match || keyword) {
                        rows.push({ c, parent, level, hidden: hideByCollapse && !keyword });
                    } else {
                        rows.push({ c, parent, level, hidden: hideByCollapse });
                    }
                    visit(String(c.id), level + 1);
                });
            };
            visit('root', 0);

            const filtered = keyword
                ? rows.filter((r) => !r.hidden && ((r.c.name || '').toLowerCase().includes(keyword) || (r.c.desc || '').toLowerCase().includes(keyword)))
                : rows;

            tbody.innerHTML = filtered
                .map(({ c, parent, level, hidden }) => {
                    const indent = level === 0 ? `<strong>${c.name}</strong>` : `${'&nbsp;'.repeat(level * 4)}└ ${c.name}`;
                    const statusText = c.status === 'active' ? '启用' : '禁用';
                    const statusClass = c.status === 'active' ? 'status-active' : 'status-inactive';
                    const toggleText = c.status === 'active' ? '禁用' : '启用';
                    const count = countMap.get(c.id) || 0;
                    const countClass = count > 0 ? 'status-active' : 'status-inactive';
                    const parentName = parent ? parent.name : '-';
                    const style = hidden ? 'style="display:none;"' : '';
                    return `
                        <tr ${style} data-id="${c.id}" data-parent="${c.parentId === null ? '' : c.parentId}" data-level="${level}">
                            <td>${c.id}</td>
                            <td>${indent}</td>
                            <td>${c.desc || '-'}</td>
                            <td>${parentName}</td>
                            <td>${c.sort ?? 0}</td>
                            <td><span class="status-badge ${countClass}">${count}</span></td>
                            <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                            <td>${c.createdAt || '-'}</td>
                            <td>
                                <div class="action-btns">
                                    <button class="btn btn-sm btn-outline" onclick="editCategory(${c.id})">编辑</button>
                                    <button class="btn btn-sm btn-outline" onclick="toggleStatus(${c.id})">${toggleText}</button>
                                    <button class="btn btn-sm btn-danger" onclick="deleteCategory(${c.id})">删除</button>
                                </div>
                            </td>
                        </tr>
                    `;
                })
                .join('');

            const total = categories.length;
            const active = categories.filter((c) => c.status === 'active').length;
            const inactive = total - active;
            const topLevel = categories.filter((c) => c.parentId === null).length;
            setStatValueByLabel('总分类数', total);
            setStatValueByLabel('启用状态', active);
            setStatValueByLabel('禁用状态', inactive);
            setStatValueByLabel('一级分类', topLevel);

            const info = document.querySelector('.pagination-info');
            if (info) info.textContent = `共 ${keyword ? filtered.length : total} 条记录，每页显示 10 条`;
        };

        const fillParentOptions = (editingId = null) => {
            const state = getState();
            const categories = (state.categories || []).slice();
            const select = document.getElementById('parentCategory');
            if (!select) return;

            const childrenByParent = new Map();
            categories.forEach((c) => {
                const key = c.parentId === null ? 'root' : String(c.parentId);
                if (!childrenByParent.has(key)) childrenByParent.set(key, []);
                childrenByParent.get(key).push(c);
            });

            const excluded = new Set();
            if (editingId) {
                excluded.add(editingId);
                const stack = [editingId];
                while (stack.length) {
                    const id = stack.pop();
                    const kids = childrenByParent.get(String(id)) || [];
                    kids.forEach((k) => {
                        if (!excluded.has(k.id)) {
                            excluded.add(k.id);
                            stack.push(k.id);
                        }
                    });
                }
            }

            const tops = categories.filter((c) => c.parentId === null && !excluded.has(c.id)).sort((a, b) => (a.sort || 0) - (b.sort || 0) || a.id - b.id);
            const current = select.value;
            select.innerHTML = `<option value="">无（顶级分类）</option>` + tops.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');
            if (current) select.value = current;
        };

        window.openAddModal = () => {
            window.__fyCategoryState.editId = null;
            const title = document.getElementById('modalTitle');
            if (title) title.textContent = '添加分类';
            const name = document.getElementById('categoryName');
            const desc = document.getElementById('categoryDesc');
            const sort = document.getElementById('sortOrder');
            const status = document.getElementById('categoryStatus');
            if (name) name.value = '';
            if (desc) desc.value = '';
            if (sort) sort.value = '0';
            if (status) status.value = 'active';
            const parent = document.getElementById('parentCategory');
            if (parent) parent.value = '';
            fillParentOptions(null);
            openModal('categoryModal');
        };

        window.editCategory = (id) => {
            const state = getState();
            const category = (state.categories || []).find((c) => c.id === id);
            if (!category) {
                ui.toast('未找到分类', 'error');
                return;
            }
            window.__fyCategoryState.editId = id;
            const title = document.getElementById('modalTitle');
            if (title) title.textContent = '编辑分类';
            const name = document.getElementById('categoryName');
            const desc = document.getElementById('categoryDesc');
            const sort = document.getElementById('sortOrder');
            const status = document.getElementById('categoryStatus');
            const parent = document.getElementById('parentCategory');
            if (name) name.value = category.name || '';
            if (desc) desc.value = category.desc || '';
            if (sort) sort.value = String(category.sort ?? 0);
            if (status) status.value = category.status || 'active';
            fillParentOptions(id);
            if (parent) parent.value = category.parentId === null ? '' : String(category.parentId);
            openModal('categoryModal');
        };

        window.saveCategory = () => {
            const name = document.getElementById('categoryName')?.value || '';
            const desc = document.getElementById('categoryDesc')?.value || '';
            const parentRaw = document.getElementById('parentCategory')?.value || '';
            const sortRaw = document.getElementById('sortOrder')?.value || '0';
            const status = document.getElementById('categoryStatus')?.value || 'active';
            if (!name.trim()) {
                ui.toast('请输入分类名称！', 'error');
                return;
            }
            const parentId = parentRaw ? Number(parentRaw) : null;
            const sort = Number(sortRaw) || 0;
            const editId = window.__fyCategoryState.editId;

            db.withState((s) => {
                if (editId) {
                    const idx = (s.categories || []).findIndex((c) => c.id === editId);
                    if (idx >= 0) {
                        s.categories[idx] = { ...s.categories[idx], name: name.trim(), desc: desc.trim(), parentId, sort, status };
                    }
                    const logId = db.nextId(s, 'logs');
                    s.logs.push({ id: logId, level: 'INFO', module: 'category', action: 'update', operator: auth.getSession()?.user?.name || '用户', createdAt: nowISO(), detail: String(editId) });
                } else {
                    const id = db.nextId(s, 'categories');
                    s.categories.push({ id, name: name.trim(), desc: desc.trim(), parentId, sort, status, createdAt: new Date().toISOString().slice(0, 10) });
                    const logId = db.nextId(s, 'logs');
                    s.logs.push({ id: logId, level: 'INFO', module: 'category', action: 'create', operator: auth.getSession()?.user?.name || '用户', createdAt: nowISO(), detail: String(id) });
                }
                return s;
            });

            closeModal('categoryModal');
            ui.toast('保存成功', 'success');
            render();
        };

        window.deleteCategory = (id) => {
            const state = getState();
            const hasChild = (state.categories || []).some((c) => c.parentId === id);
            if (hasChild) {
                ui.toast('请先删除子分类', 'warning');
                return;
            }
            if (!confirm('确定要删除该分类吗？删除后不可恢复！')) return;

            db.withState((s) => {
                s.categories = (s.categories || []).filter((c) => c.id !== id);
                const logId = db.nextId(s, 'logs');
                s.logs.push({ id: logId, level: 'WARN', module: 'category', action: 'delete', operator: auth.getSession()?.user?.name || '用户', createdAt: nowISO(), detail: String(id) });
                return s;
            });

            ui.toast('分类已删除', 'success');
            render();
        };

        window.toggleStatus = (id) => {
            db.withState((s) => {
                const idx = (s.categories || []).findIndex((c) => c.id === id);
                if (idx >= 0) {
                    const next = s.categories[idx].status === 'active' ? 'inactive' : 'active';
                    s.categories[idx] = { ...s.categories[idx], status: next };
                    const logId = db.nextId(s, 'logs');
                    s.logs.push({ id: logId, level: 'INFO', module: 'category', action: 'toggle', operator: auth.getSession()?.user?.name || '用户', createdAt: nowISO(), detail: `${id}:${next}` });
                }
                return s;
            });
            render();
        };

        window.searchCategory = () => {
            const keyword = document.getElementById('searchInput')?.value || '';
            window.__fyCategoryState.keyword = keyword;
            render();
            ui.toast(`已筛选：${keyword ? keyword : '全部'}`, 'info', 1500);
        };

        window.expandAll = () => {
            window.__fyCategoryState.collapseChildren = false;
            render();
        };

        window.collapseAll = () => {
            window.__fyCategoryState.collapseChildren = true;
            render();
        };

        render();
        fillParentOptions(null);
    };

    const adminProductTemplate = () => {
        const tbody = document.getElementById('templateTableBody');
        if (!tbody) return;

        if (!window.__fyTemplateState) {
            window.__fyTemplateState = { keyword: '', tab: 'all', editId: null, viewOnly: false };
        }

        const toTemplateId = (raw) => {
            if (typeof raw === 'number') return raw;
            const s = String(raw || '').trim();
            const m = s.match(/\d+/);
            return m ? Number(m[0]) : null;
        };

        const ensureCategorySelect = () => {
            const body = document.querySelector('#templateModal .modal-body');
            if (!body) return;
            if (document.getElementById('templateCategory')) return;
            const group = document.createElement('div');
            group.className = 'form-group';
            group.innerHTML = `
                <label class="form-label">关联分类 <span style="color: var(--color-danger);">*</span></label>
                <select class="form-select" id="templateCategory"></select>
            `;
            const anchor = document.getElementById('templateType')?.closest('.form-group');
            if (anchor) body.insertBefore(group, anchor);
            else body.insertBefore(group, body.firstChild);
        };

        const setModalDisabled = (disabled) => {
            const modal = document.getElementById('templateModal');
            if (!modal) return;
            modal.querySelectorAll('input, textarea, select, button').forEach((el) => {
                if (el.classList.contains('modal-close')) return;
                if (el.textContent && (el.textContent.includes('取消') || el.textContent.includes('保存') || el.textContent.includes('发布') || el.textContent.includes('添加字段'))) return;
                if (el.tagName === 'BUTTON') return;
                if (disabled) el.setAttribute('disabled', 'disabled');
                else el.removeAttribute('disabled');
            });
            const footer = modal.querySelector('.modal-footer');
            if (footer) footer.style.display = disabled ? 'none' : 'flex';
        };

        const normalizeTemplate = (t) => {
            const type = t.type || (Array.isArray(t.fields) && t.fields.some((f) => String(f).includes('卡密')) ? 'code' : 'direct');
            const fulfillmentMethod = t.fulfillmentMethod || (type === 'subscription' ? 'auto' : type === 'code' ? 'code' : 'api');
            const status = t.status === 'active' ? 'published' : t.status === 'inactive' ? 'offline' : t.status || 'draft';
            const version = t.version || 'v1.0';
            const updatedAt = t.updatedAt || t.createdAt || new Date().toISOString().slice(0, 10);
            const fields = Array.isArray(t.fields) ? t.fields : [];
            const categoryId = t.categoryId || 2;
            return { ...t, type, fulfillmentMethod, status, version, updatedAt, fields, categoryId };
        };

        const render = () => {
            const state = db.ensureSeed();
            const templates = (state.templates || []).map(normalizeTemplate);
            const products = state.products || [];
            const categoryById = new Map((state.categories || []).map((c) => [c.id, c]));

            const keyword = (window.__fyTemplateState.keyword || '').trim().toLowerCase();
            const tab = window.__fyTemplateState.tab || 'all';

            const statusMatch = (tpl) => {
                if (tab === 'all') return true;
                if (tab === 'published') return tpl.status === 'published';
                if (tab === 'draft') return tpl.status === 'draft';
                if (tab === 'offline') return tpl.status === 'offline';
                return true;
            };

            const filtered = templates.filter((t) => {
                if (!statusMatch(t)) return false;
                if (!keyword) return true;
                const catName = categoryById.get(t.categoryId)?.name || '';
                return (t.name || '').toLowerCase().includes(keyword) || (t.desc || '').toLowerCase().includes(keyword) || catName.toLowerCase().includes(keyword);
            });

            const productCountByTemplate = new Map();
            products.forEach((p) => {
                productCountByTemplate.set(p.templateId, (productCountByTemplate.get(p.templateId) || 0) + 1);
            });

            const typeBadge = (type) => {
                if (type === 'direct') return { text: '直充', cls: 'status-active' };
                if (type === 'code') return { text: '码池', cls: 'status-warning' };
                if (type === 'subscription') return { text: '订阅', cls: 'status-info' };
                return { text: '其他', cls: 'status-info' };
            };
            const fulfillmentText = (m) => (m === 'api' ? 'API直充' : m === 'code' ? '卡密发放' : m === 'auto' ? '自动续费' : '-');
            const statusBadge = (s) => {
                if (s === 'published') return { text: '已发布', cls: 'status-active' };
                if (s === 'draft') return { text: '草稿', cls: 'status-warning' };
                if (s === 'offline') return { text: '已下线', cls: 'status-danger' };
                return { text: '未知', cls: 'status-info' };
            };

            tbody.innerHTML = filtered
                .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || '') || b.id - a.id)
                .map((t) => {
                    const id = `T${String(t.id).padStart(3, '0')}`;
                    const pb = typeBadge(t.type);
                    const sb = statusBadge(t.status);
                    const pc = productCountByTemplate.get(t.id) || 0;
                    const actions = t.status === 'published'
                        ? `<button class="btn btn-sm btn-outline" onclick="viewTemplate('${id}')">查看</button>
                           <button class="btn btn-sm btn-outline" onclick="editTemplate('${id}')">编辑</button>
                           <button class="btn btn-sm btn-outline" onclick="copyTemplate('${id}')">复制</button>
                           <button class="btn btn-sm btn-danger" onclick="deleteTemplate('${id}')">删除</button>`
                        : t.status === 'draft'
                            ? `<button class="btn btn-sm btn-outline" onclick="viewTemplate('${id}')">查看</button>
                               <button class="btn btn-sm btn-outline" onclick="editTemplate('${id}')">编辑</button>
                               <button class="btn btn-sm btn-primary" onclick="publishTemplate('${id}')">发布</button>
                               <button class="btn btn-sm btn-danger" onclick="deleteTemplate('${id}')">删除</button>`
                            : `<button class="btn btn-sm btn-outline" onclick="viewTemplate('${id}')">查看</button>
                               <button class="btn btn-sm btn-outline" onclick="editTemplate('${id}')">编辑</button>
                               <button class="btn btn-sm btn-primary" onclick="publishTemplate('${id}')">重新上线</button>
                               <button class="btn btn-sm btn-danger" onclick="deleteTemplate('${id}')">删除</button>`;

                    return `
                        <tr data-id="${t.id}">
                            <td>${id}</td>
                            <td><strong>${t.name || '-'}</strong></td>
                            <td><span class="status-badge ${pb.cls}">${pb.text}</span></td>
                            <td>${fulfillmentText(t.fulfillmentMethod)}</td>
                            <td>${t.version || '-'}</td>
                            <td><strong>${pc}</strong></td>
                            <td><span class="status-badge ${sb.cls}">${sb.text}</span></td>
                            <td>${t.updatedAt || '-'}</td>
                            <td><div class="action-btns">${actions}</div></td>
                        </tr>
                    `;
                })
                .join('');

            const total = templates.length;
            const published = templates.filter((t) => t.status === 'published').length;
            const draft = templates.filter((t) => t.status === 'draft').length;
            const offline = templates.filter((t) => t.status === 'offline').length;
            setStatValueByLabel('模板总数', total);
            setStatValueByLabel('已发布', published);
            setStatValueByLabel('草稿状态', draft);
            setStatValueByLabel('已下线', offline);

            const info = document.querySelector('.pagination-info');
            if (info) info.textContent = `共 ${filtered.length} 条记录`;

            const tabButtons = Array.from(document.querySelectorAll('.tabs .tab'));
            tabButtons.forEach((btn) => {
                const t = btn.getAttribute('onclick')?.match(/switchTab\('(.+)'\)/)?.[1];
                if (!t) return;
                let count = total;
                if (t === 'published') count = published;
                if (t === 'draft') count = draft;
                if (t === 'offline') count = offline;
                const text = btn.textContent?.split('(')[0]?.trim() || btn.textContent || '';
                btn.textContent = `${text} (${count})`;
            });
        };

        const readFieldList = () => {
            const list = document.getElementById('fieldList');
            if (!list) return [];
            const items = Array.from(list.children);
            return items
                .map((el) => {
                    const input = el.querySelector('input');
                    const select = el.querySelector('select');
                    const name = (input?.value || '').trim();
                    const type = (select?.value || '').trim();
                    if (!name) return null;
                    return { name, type: type || '文本' };
                })
                .filter(Boolean);
        };

        const fillFieldList = (fields) => {
            const list = document.getElementById('fieldList');
            if (!list) return;
            list.innerHTML = '';
            (fields || []).forEach((f) => {
                window.addField();
                const last = list.lastElementChild;
                if (!last) return;
                const input = last.querySelector('input');
                const select = last.querySelector('select');
                if (input) input.value = f.name || '';
                if (select) select.value = f.type || '文本';
            });
        };

        window.addField = () => {
            const fieldList = document.getElementById('fieldList');
            if (!fieldList) return;
            const fieldDiv = document.createElement('div');
            fieldDiv.style.cssText = 'display: flex; gap: 8px; margin-top: 8px; align-items: center;';
            fieldDiv.innerHTML = `
                <input type="text" placeholder="字段名称" style="flex: 1; padding: 6px 10px; border: 1px solid #d1d5db; border-radius: 4px; font-size: 13px;">
                <select style="padding: 6px 10px; border: 1px solid #d1d5db; border-radius: 4px; font-size: 13px;">
                    <option>文本</option>
                    <option>数字</option>
                    <option>下拉框</option>
                </select>
                <button class="btn btn-danger btn-sm" onclick="this.parentElement.remove()" style="padding: 4px 8px;">×</button>
            `;
            fieldList.appendChild(fieldDiv);
        };

        const fillCategoryOptions = (selectedId) => {
            const select = document.getElementById('templateCategory');
            if (!select) return;
            const state = db.ensureSeed();
            const categories = (state.categories || []).filter((c) => c.status === 'active' && c.parentId === null).sort((a, b) => (a.sort || 0) - (b.sort || 0) || a.id - b.id);
            select.innerHTML = categories.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');
            if (selectedId) select.value = String(selectedId);
        };

        const openFor = (mode, idRaw = null) => {
            ensureCategorySelect();
            const state = db.ensureSeed();
            const templates = (state.templates || []).map(normalizeTemplate);
            const id = idRaw ? toTemplateId(idRaw) : null;
            const current = id ? templates.find((t) => t.id === id) : null;

            window.__fyTemplateState.editId = current ? current.id : null;
            window.__fyTemplateState.viewOnly = mode === 'view';

            const title = document.getElementById('modalTitle');
            if (title) title.textContent = mode === 'create' ? '创建新模板' : mode === 'edit' ? '编辑模板' : '查看模板';
            const name = document.getElementById('templateName');
            const desc = document.getElementById('templateDesc');
            const type = document.getElementById('templateType');
            const fulfill = document.getElementById('fulfillmentMethod');
            const refund = document.getElementById('refundPolicy');
            const cat = document.getElementById('templateCategory');

            if (name) name.value = current?.name || '';
            if (desc) desc.value = current?.desc || '';
            if (type) type.value = current?.type || '';
            if (fulfill) fulfill.value = current?.fulfillmentMethod || '';
            if (refund) refund.value = current?.refundPolicy || 'no_refund';
            fillCategoryOptions(current?.categoryId || 2);
            if (cat && current?.categoryId) cat.value = String(current.categoryId);

            fillFieldList(current?.fieldSchema || (current?.fields || []).map((n) => ({ name: String(n), type: '文本' })));

            setModalDisabled(mode === 'view');
            openModal('templateModal');
        };

        window.openAddModal = () => openFor('create');
        window.viewTemplate = (id) => openFor('view', id);
        window.editTemplate = (id) => openFor('edit', id);

        window.copyTemplate = (idRaw) => {
            const id = toTemplateId(idRaw);
            if (!id) return;
            if (!confirm(`确定要复制模板 ${idRaw} 吗？`)) return;
            db.withState((s) => {
                const templates = (s.templates || []).map(normalizeTemplate);
                const source = templates.find((t) => t.id === id);
                if (!source) return s;
                const newId = db.nextId(s, 'templates');
                const copy = { ...source, id: newId, name: `${source.name} - 副本`, status: 'draft', version: 'v1.0', updatedAt: new Date().toISOString().slice(0, 10), createdAt: new Date().toISOString().slice(0, 10) };
                (s.templates || (s.templates = [])).push(copy);
                const logId = db.nextId(s, 'logs');
                s.logs.push({ id: logId, level: 'INFO', module: 'template', action: 'copy', operator: auth.getSession()?.user?.name || '用户', createdAt: nowISO(), detail: `${id}->${newId}` });
                return s;
            });
            ui.toast('复制成功', 'success');
            render();
        };

        window.publishTemplate = (idRaw) => {
            const id = toTemplateId(idRaw);
            if (!id) return;
            if (!confirm(`确定要发布模板 ${idRaw} 吗？`)) return;
            db.withState((s) => {
                const idx = (s.templates || []).findIndex((t) => t.id === id);
                if (idx < 0) return s;
                const t = normalizeTemplate(s.templates[idx]);
                const v = String(t.version || 'v1.0').replace(/^v/i, '');
                const parts = v.split('.').map((x) => Number(x) || 0);
                const nextVersion = `v${parts[0]}.${(parts[1] || 0) + 1}`;
                s.templates[idx] = { ...t, status: 'published', version: nextVersion, updatedAt: new Date().toISOString().slice(0, 10) };
                const logId = db.nextId(s, 'logs');
                s.logs.push({ id: logId, level: 'INFO', module: 'template', action: 'publish', operator: auth.getSession()?.user?.name || '用户', createdAt: nowISO(), detail: String(id) });
                return s;
            });
            ui.toast('发布成功', 'success');
            render();
        };

        window.deleteTemplate = (idRaw) => {
            const id = toTemplateId(idRaw);
            if (!id) return;
            const state = db.ensureSeed();
            const used = (state.products || []).some((p) => p.templateId === id);
            if (used) {
                ui.toast('该模板已关联商品，无法删除', 'warning');
                return;
            }
            if (!confirm(`确定要删除模板 ${idRaw} 吗？此操作不可恢复！`)) return;
            db.withState((s) => {
                s.templates = (s.templates || []).filter((t) => t.id !== id);
                const logId = db.nextId(s, 'logs');
                s.logs.push({ id: logId, level: 'WARN', module: 'template', action: 'delete', operator: auth.getSession()?.user?.name || '用户', createdAt: nowISO(), detail: String(id) });
                return s;
            });
            ui.toast('删除成功', 'success');
            render();
        };

        const saveTemplate = (status) => {
            const name = document.getElementById('templateName')?.value || '';
            const desc = document.getElementById('templateDesc')?.value || '';
            const type = document.getElementById('templateType')?.value || '';
            const fulfillmentMethod = document.getElementById('fulfillmentMethod')?.value || '';
            const refundPolicy = document.getElementById('refundPolicy')?.value || 'no_refund';
            const categoryRaw = document.getElementById('templateCategory')?.value || '';
            const categoryId = categoryRaw ? Number(categoryRaw) : 2;

            if (!name.trim()) {
                ui.toast('请输入模板名称！', 'error');
                return;
            }
            if (!type) {
                ui.toast('请选择模板类型！', 'error');
                return;
            }
            if (!fulfillmentMethod) {
                ui.toast('请选择履约方式！', 'error');
                return;
            }

            const fieldSchema = readFieldList();
            const fields = fieldSchema.map((f) => f.name);

            const editId = window.__fyTemplateState.editId;
            db.withState((s) => {
                if (editId) {
                    const idx = (s.templates || []).findIndex((t) => t.id === editId);
                    if (idx >= 0) {
                        const prev = normalizeTemplate(s.templates[idx]);
                        s.templates[idx] = { ...prev, name: name.trim(), desc: desc.trim(), type, fulfillmentMethod, refundPolicy, categoryId, fields, fieldSchema, status, updatedAt: new Date().toISOString().slice(0, 10) };
                    }
                    const logId = db.nextId(s, 'logs');
                    s.logs.push({ id: logId, level: 'INFO', module: 'template', action: 'update', operator: auth.getSession()?.user?.name || '用户', createdAt: nowISO(), detail: String(editId) });
                } else {
                    const id = db.nextId(s, 'templates');
                    const tpl = { id, name: name.trim(), desc: desc.trim(), type, fulfillmentMethod, refundPolicy, categoryId, fields, fieldSchema, status, version: 'v1.0', updatedAt: new Date().toISOString().slice(0, 10), createdAt: new Date().toISOString().slice(0, 10) };
                    (s.templates || (s.templates = [])).push(tpl);
                    const logId = db.nextId(s, 'logs');
                    s.logs.push({ id: logId, level: 'INFO', module: 'template', action: 'create', operator: auth.getSession()?.user?.name || '用户', createdAt: nowISO(), detail: String(id) });
                }
                return s;
            });

            closeModal('templateModal');
            ui.toast(status === 'published' ? '已保存并发布' : '草稿已保存', 'success');
            render();
        };

        window.saveDraft = () => saveTemplate('draft');
        window.saveAndPublish = () => saveTemplate('published');
        window.closeTemplateModal = () => closeModal('templateModal');

        window.searchTemplates = () => {
            const keyword = document.getElementById('searchInput')?.value || '';
            window.__fyTemplateState.keyword = keyword;
            render();
            ui.toast(`已筛选：${keyword ? keyword : '全部'}`, 'info', 1500);
        };

        window.switchTab = (tab) => {
            window.__fyTemplateState.tab = tab || 'all';
            const tabs = document.querySelectorAll('.tab');
            tabs.forEach((t) => t.classList.remove('active'));
            if (window.event?.target) window.event.target.classList.add('active');
            render();
        };

        ensureCategorySelect();
        render();
    };

    const adminProductPublish = () => {
        const tbody = document.getElementById('productTableBody');
        if (!tbody) return;

        if (!window.__fyProductState) {
            window.__fyProductState = { keyword: '', tab: 'all', status: '', category: '', editId: null, viewOnly: false };
        }

        const toProductId = (raw) => {
            if (typeof raw === 'number') return raw;
            const s = String(raw || '').trim();
            const m = s.match(/\d+/);
            return m ? Number(m[0]) : null;
        };

        const normalizeTemplate = (t) => {
            const type = t.type || (Array.isArray(t.fields) && t.fields.some((f) => String(f).includes('卡密')) ? 'code' : 'direct');
            const status = t.status === 'active' ? 'published' : t.status === 'inactive' ? 'offline' : t.status || 'draft';
            const categoryId = t.categoryId || 2;
            return { ...t, type, status, categoryId };
        };

        const normalizeProduct = (p, templateById) => {
            const tpl = templateById.get(p.templateId);
            const categoryId = p.categoryId || tpl?.categoryId || 2;
            const regionIds = Array.isArray(p.regionIds) ? p.regionIds : p.regionId ? [p.regionId] : [];
            const status = p.status === 'published' ? 'online' : p.status === 'unpublished' ? 'offline' : p.status || 'online';
            const sku = p.sku || p.code || p.productSku || `SKU-${String(p.id).padStart(5, '0')}`;
            const stock = typeof p.stock === 'number' ? p.stock : typeof p.stockQty === 'number' ? p.stockQty : Number(p.stock || 0);
            const sold = typeof p.sold === 'number' ? p.sold : Number(p.sales || 0);
            const updatedAt = p.updatedAt || p.createdAt || new Date().toISOString().slice(0, 10);
            const costPrice = typeof p.costPrice === 'number' ? p.costPrice : typeof p.cost === 'number' ? p.cost : Math.max(0, Number(p.price || 0) * 0.85);
            return { ...p, categoryId, regionIds, status, sku, stock, sold, updatedAt, costPrice };
        };

        const categoryCodeMap = {
            game: 1,
            gift: 4,
            member: 5,
            phone: 6,
            life: 7
        };
        const categoryIdToName = (state, id) => (state.categories || []).find((c) => c.id === id)?.name || '-';
        const categoryIdToCode = (id) => {
            const entry = Object.entries(categoryCodeMap).find(([, v]) => v === id);
            return entry ? entry[0] : '';
        };

        const statusBadge = (s) => {
            if (s === 'online') return { text: '上架', cls: 'status-active' };
            if (s === 'offline') return { text: '下架', cls: 'status-inactive' };
            if (s === 'draft') return { text: '草稿', cls: 'status-warning' };
            return { text: '未知', cls: 'status-info' };
        };

        const productEmoji = (catId) => {
            if (catId === 1 || catId === 2 || catId === 3) return '🎮';
            if (catId === 4) return '🎁';
            if (catId === 5) return '💎';
            if (catId === 6) return '📱';
            return '🧩';
        };

        const productImageSvg = (emoji, color) => {
            const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60'><rect fill='${encodeURIComponent(color)}' width='60' height='60'/><text x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='white' font-size='20'>${emoji}</text></svg>`;
            return `data:image/svg+xml,${svg.replace(/#/g, '%23')}`;
        };

        const render = () => {
            const state = db.ensureSeed();
            const templates = (state.templates || []).map(normalizeTemplate);
            const templateById = new Map(templates.map((t) => [t.id, t]));
            const products = (state.products || []).map((p) => normalizeProduct(p, templateById));

            const keyword = (window.__fyProductState.keyword || '').trim().toLowerCase();
            const tab = window.__fyProductState.tab || 'all';
            const status = window.__fyProductState.status || '';
            const category = window.__fyProductState.category || '';

            const tabMatch = (p) => {
                if (tab === 'all') return true;
                if (tab === 'online') return p.status === 'online';
                if (tab === 'offline') return p.status === 'offline';
                if (tab === 'draft') return p.status === 'draft';
                return true;
            };

            const statusMatch = (p) => (!status ? true : p.status === status);
            const categoryMatch = (p) => {
                if (!category) return true;
                const code = categoryIdToCode(p.categoryId);
                return code === category;
            };

            const filtered = products.filter((p) => {
                if (!tabMatch(p)) return false;
                if (!statusMatch(p)) return false;
                if (!categoryMatch(p)) return false;
                if (!keyword) return true;
                return (p.name || '').toLowerCase().includes(keyword) || (p.sku || '').toLowerCase().includes(keyword);
            });

            tbody.innerHTML = filtered
                .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || '') || b.id - a.id)
                .map((p) => {
                    const id = `P${String(p.id).padStart(3, '0')}`;
                    const sb = statusBadge(p.status);
                    const catName = categoryIdToName(state, p.categoryId);
                    const emoji = productEmoji(p.categoryId);
                    const img = productImageSvg(emoji, '#667eea');
                    const stockText = Number.isFinite(p.stock) ? (p.stock <= 0 ? '0' : p.stock.toLocaleString('zh-CN')) : String(p.stock || '∞');
                    const stockBadge = p.stock > 0 ? 'status-active' : 'status-inactive';
                    const priceText = `$${Number(p.price || 0).toFixed(2)}`;
                    const soldText = (p.sold || 0).toLocaleString('zh-CN');
                    const toggleNext = p.status === 'online' ? 'offline' : 'online';
                    const toggleText = p.status === 'online' ? '下架' : '上架';
                    return `
                        <tr data-id="${p.id}">
                            <td><input type="checkbox"></td>
                            <td><img src="${img}" alt="" class="product-image" loading="lazy" decoding="async"></td>
                            <td>
                                <strong style="display: block;">${p.name || '-'}</strong>
                                <small style="color: #6b7280;">${p.desc || ''}</small>
                            </td>
                            <td><code>${p.sku}</code></td>
                            <td>${catName}</td>
                            <td><strong>${priceText}</strong></td>
                            <td><span class="status-badge ${stockBadge}">${stockText}</span></td>
                            <td>${soldText}</td>
                            <td><span class="status-badge ${sb.cls}">${sb.text}</span></td>
                            <td>${p.updatedAt || '-'}</td>
                            <td>
                                <div class="action-btns">
                                    <button class="btn btn-sm btn-outline" onclick="viewProduct('${id}')">查看</button>
                                    <button class="btn btn-sm btn-outline" onclick="editProduct('${id}')">编辑</button>
                                    <button class="btn btn-sm btn-danger" onclick="toggleOnlineStatus('${id}', '${toggleNext}')">${toggleText}</button>
                                    <button class="btn btn-sm btn-outline" onclick="copyProduct('${id}')">复制</button>
                                </div>
                            </td>
                        </tr>
                    `;
                })
                .join('');

            const total = products.length;
            const online = products.filter((p) => p.status === 'online').length;
            const offline = products.filter((p) => p.status === 'offline').length;
            const draft = products.filter((p) => p.status === 'draft').length;

            const tabButtons = Array.from(document.querySelectorAll('.tabs .tab'));
            tabButtons.forEach((btn) => {
                const t = btn.getAttribute('onclick')?.match(/switchTab\('(.+)'\)/)?.[1];
                if (!t) return;
                let count = total;
                if (t === 'online') count = online;
                if (t === 'offline') count = offline;
                if (t === 'draft') count = draft;
                const text = btn.textContent?.split('(')[0]?.trim() || btn.textContent || '';
                btn.textContent = `${text} (${count})`;
            });

            const info = document.querySelector('.pagination-info');
            if (info) info.textContent = `共 ${filtered.length} 条记录`;
        };

        const fillSelects = () => {
            const state = db.ensureSeed();
            const catSelect = document.getElementById('productCategory');
            if (catSelect) {
                const categories = (state.categories || []).filter((c) => c.parentId === null).sort((a, b) => (a.sort || 0) - (b.sort || 0) || a.id - b.id);
                catSelect.innerHTML = `<option value="">请选择分类</option>` + categories.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');
            }
            const tplSelect = document.getElementById('productTemplate');
            if (tplSelect) {
                const templates = (state.templates || []).map(normalizeTemplate).filter((t) => t.status !== 'offline').sort((a, b) => a.id - b.id);
                tplSelect.innerHTML = `<option value="">请选择模板</option>` + templates.map((t) => `<option value="${t.id}">T${String(t.id).padStart(3, '0')} - ${t.name}</option>`).join('');
            }
            const regionSelect = document.getElementById('regionSelect');
            if (regionSelect) {
                const regions = (state.regions || []).filter((r) => r.status === 'active').sort((a, b) => a.id - b.id);
                regionSelect.innerHTML = regions.map((r) => `<option value="${r.id}">${r.country}</option>`).join('');
            }
        };

        const setModalDisabled = (disabled) => {
            const modal = document.getElementById('productModal');
            if (!modal) return;
            modal.querySelectorAll('input, textarea, select').forEach((el) => {
                if (disabled) el.setAttribute('disabled', 'disabled');
                else el.removeAttribute('disabled');
            });
            modal.querySelectorAll('input[type="file"]').forEach((el) => {
                if (disabled) el.setAttribute('disabled', 'disabled');
                else el.removeAttribute('disabled');
            });
            const footer = modal.querySelector('.modal-footer');
            if (footer) footer.style.display = disabled ? 'none' : 'flex';
        };

        const openFor = (mode, idRaw = null) => {
            fillSelects();
            const state = db.ensureSeed();
            const templateById = new Map((state.templates || []).map(normalizeTemplate).map((t) => [t.id, t]));
            const products = (state.products || []).map((p) => normalizeProduct(p, templateById));
            const id = idRaw ? toProductId(idRaw) : null;
            const current = id ? products.find((p) => p.id === id) : null;

            window.__fyProductState.editId = current ? current.id : null;
            window.__fyProductState.viewOnly = mode === 'view';

            const title = document.getElementById('modalTitle');
            if (title) title.textContent = mode === 'create' ? '发布新商品' : mode === 'edit' ? '编辑商品' : '查看商品';

            const name = document.getElementById('productName');
            const sku = document.getElementById('productSku');
            const cat = document.getElementById('productCategory');
            const tpl = document.getElementById('productTemplate');
            const price = document.getElementById('productPrice');
            const cost = document.getElementById('costPrice');
            const desc = document.getElementById('productDesc');
            const stock = document.getElementById('stockQty');
            const regions = document.getElementById('regionSelect');
            const preview = document.getElementById('imagePreview');

            if (name) name.value = current?.name || '';
            if (sku) sku.value = current?.sku || '';
            if (cat) cat.value = current?.categoryId ? String(current.categoryId) : '';
            if (tpl) tpl.value = current?.templateId ? String(current.templateId) : '';
            if (price) price.value = current?.price ?? '';
            if (cost) cost.value = current?.costPrice ?? '';
            if (desc) desc.value = current?.desc || '';
            if (stock) stock.value = current?.stock ? String(current.stock) : '';
            if (regions) {
                const selected = new Set((current?.regionIds || []).map(String));
                Array.from(regions.options).forEach((o) => {
                    o.selected = selected.has(String(o.value));
                });
            }
            if (preview) preview.innerHTML = '';

            const publishNow = document.querySelector('input[name="publishType"][value="now"]');
            const publishDraft = document.querySelector('input[name="publishType"][value="draft"]');
            if (mode === 'create') {
                if (publishNow) publishNow.checked = true;
            } else {
                if (current?.status === 'draft' && publishDraft) publishDraft.checked = true;
                else if (publishNow) publishNow.checked = true;
            }

            setModalDisabled(mode === 'view');
            openModal('productModal');
        };

        window.openAddModal = () => openFor('create');
        window.viewProduct = (id) => openFor('view', id);
        window.editProduct = (id) => openFor('edit', id);
        window.closeProductModal = () => closeModal('productModal');

        window.handleImageUpload = (event) => {
            const files = Array.from(event?.target?.files || []);
            const preview = document.getElementById('imagePreview');
            if (!preview) return;
            preview.innerHTML = files
                .slice(0, 4)
                .map((f) => `<div style="border: 1px solid #e5e7eb; border-radius: 6px; padding: 8px 10px; font-size: 12px; color: #374151;">${f.name}</div>`)
                .join('');
        };

        const save = (targetStatus) => {
            const name = document.getElementById('productName')?.value || '';
            const sku = document.getElementById('productSku')?.value || '';
            const categoryIdRaw = document.getElementById('productCategory')?.value || '';
            const templateIdRaw = document.getElementById('productTemplate')?.value || '';
            const priceRaw = document.getElementById('productPrice')?.value || '';
            const costRaw = document.getElementById('costPrice')?.value || '';
            const desc = document.getElementById('productDesc')?.value || '';
            const stockRaw = document.getElementById('stockQty')?.value || '';
            const regionSelect = document.getElementById('regionSelect');
            const regionIds = regionSelect ? Array.from(regionSelect.selectedOptions).map((o) => Number(o.value)) : [];

            if (!name.trim()) return ui.toast('请输入商品名称', 'error');
            if (!sku.trim()) return ui.toast('请输入SKU编码', 'error');
            if (!categoryIdRaw) return ui.toast('请选择分类', 'error');
            if (!templateIdRaw) return ui.toast('请选择模板', 'error');
            if (!priceRaw) return ui.toast('请输入销售价格', 'error');
            if (!costRaw) return ui.toast('请输入成本价格', 'error');

            const categoryId = Number(categoryIdRaw);
            const templateId = Number(templateIdRaw);
            const price = Number(priceRaw);
            const costPrice = Number(costRaw);
            const stock = stockRaw.trim() === '∞' ? Number.POSITIVE_INFINITY : Number(stockRaw || 0);
            const editId = window.__fyProductState.editId;

            db.withState((s) => {
                if (editId) {
                    const idx = (s.products || []).findIndex((p) => p.id === editId);
                    if (idx >= 0) {
                        const prev = s.products[idx];
                        s.products[idx] = { ...prev, name: name.trim(), sku: sku.trim(), categoryId, templateId, price, costPrice, desc: desc.trim(), stock, regionIds, status: targetStatus, updatedAt: new Date().toISOString().slice(0, 10) };
                    }
                    const logId = db.nextId(s, 'logs');
                    s.logs.push({ id: logId, level: 'INFO', module: 'product', action: 'update', operator: auth.getSession()?.user?.name || '用户', createdAt: nowISO(), detail: String(editId) });
                } else {
                    const id = db.nextId(s, 'products');
                    const product = { id, name: name.trim(), sku: sku.trim(), categoryId, templateId, price, costPrice, desc: desc.trim(), stock, regionIds, sold: 0, status: targetStatus, createdAt: new Date().toISOString().slice(0, 10), updatedAt: new Date().toISOString().slice(0, 10), supplierId: 1 };
                    (s.products || (s.products = [])).push(product);
                    const logId = db.nextId(s, 'logs');
                    s.logs.push({ id: logId, level: 'INFO', module: 'product', action: 'create', operator: auth.getSession()?.user?.name || '用户', createdAt: nowISO(), detail: String(id) });
                }
                return s;
            });

            closeModal('productModal');
            ui.toast('保存成功', 'success');
            render();
        };

        window.saveProduct = () => {
            const publishType = document.querySelector('input[name="publishType"]:checked')?.value || 'now';
            const targetStatus = publishType === 'draft' ? 'draft' : 'online';
            save(targetStatus);
        };

        window.copyProduct = (idRaw) => {
            const id = toProductId(idRaw);
            if (!id) return;
            if (!confirm(`确定要复制商品 ${idRaw} 吗？`)) return;
            db.withState((s) => {
                const templateById = new Map((s.templates || []).map(normalizeTemplate).map((t) => [t.id, t]));
                const products = (s.products || []).map((p) => normalizeProduct(p, templateById));
                const source = products.find((p) => p.id === id);
                if (!source) return s;
                const newId = db.nextId(s, 'products');
                const copy = { ...source, id: newId, name: `${source.name} - 副本`, sku: `${source.sku}-COPY`, status: 'draft', sold: 0, updatedAt: new Date().toISOString().slice(0, 10), createdAt: new Date().toISOString().slice(0, 10) };
                (s.products || (s.products = [])).push(copy);
                const logId = db.nextId(s, 'logs');
                s.logs.push({ id: logId, level: 'INFO', module: 'product', action: 'copy', operator: auth.getSession()?.user?.name || '用户', createdAt: nowISO(), detail: `${id}->${newId}` });
                return s;
            });
            ui.toast('复制成功', 'success');
            render();
        };

        window.toggleOnlineStatus = (idRaw, next) => {
            const id = toProductId(idRaw);
            if (!id) return;
            const actionText = next === 'offline' ? '下架' : '上架';
            if (!confirm(`确定要${actionText}该商品吗？`)) return;
            db.withState((s) => {
                const idx = (s.products || []).findIndex((p) => p.id === id);
                if (idx >= 0) {
                    s.products[idx] = { ...s.products[idx], status: next, updatedAt: new Date().toISOString().slice(0, 10) };
                    const logId = db.nextId(s, 'logs');
                    s.logs.push({ id: logId, level: 'INFO', module: 'product', action: 'toggle', operator: auth.getSession()?.user?.name || '用户', createdAt: nowISO(), detail: `${id}:${next}` });
                }
                return s;
            });
            ui.toast('操作成功', 'success');
            render();
        };

        window.searchProducts = () => {
            const keyword = document.getElementById('searchInput')?.value || '';
            const selects = Array.from(document.querySelectorAll('.search-bar select'));
            const category = selects[0]?.value || '';
            const status = selects[1]?.value || '';
            window.__fyProductState.keyword = keyword;
            window.__fyProductState.category = category;
            window.__fyProductState.status = status;
            render();
            ui.toast(`已筛选：${keyword ? keyword : '全部'}`, 'info', 1500);
        };

        window.switchTab = (tab) => {
            window.__fyProductState.tab = tab || 'all';
            const tabs = document.querySelectorAll('.tab');
            tabs.forEach((t) => t.classList.remove('active'));
            if (window.event?.target) window.event.target.classList.add('active');
            render();
        };

        fillSelects();
        render();
    };

    const adminPaymentStrategy = () => {
        const root = document.getElementById('paymentStrategyApp');
        if (!root) return;

        const tabFromHash = () => {
            const h = (location.hash || '').replace('#', '');
            if (h === 'risk' || h === '3ds' || h === 'reg') return h;
            return 'routes';
        };

        const ensureModals = () => {
            if (!document.getElementById('fyPayRouteModal')) {
                const modal = document.createElement('div');
                modal.className = 'modal';
                modal.id = 'fyPayRouteModal';
                modal.innerHTML = `
                    <div class="modal-content" style="max-width:760px;">
                        <div class="modal-header">
                            <h3 class="modal-title" id="fyPayRouteModalTitle">支付路由策略</h3>
                            <button class="modal-close" onclick="closeModal('fyPayRouteModal')">&times;</button>
                        </div>
                        <div class="modal-body">
                            <input type="hidden" id="fyPayRouteId">
                            <div class="form-group">
                                <label class="form-label">策略名称</label>
                                <input class="form-input" id="fyPayRouteName" placeholder="例如：默认路由">
                            </div>
                            <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
                                <div class="form-group">
                                    <label class="form-label">生效范围</label>
                                    <select class="form-select" id="fyPayRouteScope">
                                        <option value="global">全局</option>
                                        <option value="region">按地区</option>
                                        <option value="operator">按经营方</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">状态</label>
                                    <select class="form-select" id="fyPayRouteStatus">
                                        <option value="active">启用</option>
                                        <option value="inactive">停用</option>
                                    </select>
                                </div>
                            </div>
                            <div class="form-group">
                                <label class="form-label">规则（JSON）</label>
                                <textarea class="form-textarea" id="fyPayRouteRules" style="min-height:160px;" placeholder='例如：[{\"region\":\"US\",\"channelId\":1,\"weight\":70}]'></textarea>
                            </div>
                            <div class="alert alert-info" style="margin-bottom:0;">保存后将写入本地模拟库（localStorage），并记录日志与通知。</div>
                        </div>
                        <div class="modal-footer">
                            <button class="btn btn-outline" onclick="closeModal('fyPayRouteModal')">取消</button>
                            <button class="btn btn-primary" onclick="savePaymentRoute()">保存</button>
                        </div>
                    </div>
                `;
                document.body.appendChild(modal);
            }

            if (!document.getElementById('fyRiskRuleModal')) {
                const modal = document.createElement('div');
                modal.className = 'modal';
                modal.id = 'fyRiskRuleModal';
                modal.innerHTML = `
                    <div class="modal-content" style="max-width:720px;">
                        <div class="modal-header">
                            <h3 class="modal-title" id="fyRiskRuleModalTitle">风控规则</h3>
                            <button class="modal-close" onclick="closeModal('fyRiskRuleModal')">&times;</button>
                        </div>
                        <div class="modal-body">
                            <input type="hidden" id="fyRiskRuleId">
                            <div class="form-group">
                                <label class="form-label">规则名称</label>
                                <input class="form-input" id="fyRiskRuleName" placeholder="例如：高频支付拦截">
                            </div>
                            <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
                                <div class="form-group">
                                    <label class="form-label">类型</label>
                                    <select class="form-select" id="fyRiskRuleType">
                                        <option value="velocity">频次</option>
                                        <option value="amount">金额</option>
                                        <option value="geo">地理</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">动作</label>
                                    <select class="form-select" id="fyRiskRuleAction">
                                        <option value="allow">放行</option>
                                        <option value="challenge">挑战</option>
                                        <option value="block">拦截</option>
                                    </select>
                                </div>
                            </div>
                            <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
                                <div class="form-group">
                                    <label class="form-label">阈值</label>
                                    <input class="form-input" id="fyRiskRuleThreshold" type="number" value="5">
                                </div>
                                <div class="form-group">
                                    <label class="form-label">窗口（分钟）</label>
                                    <input class="form-input" id="fyRiskRuleWindow" type="number" value="3">
                                </div>
                            </div>
                            <div class="form-group">
                                <label class="form-label">状态</label>
                                <select class="form-select" id="fyRiskRuleStatus">
                                    <option value="active">启用</option>
                                    <option value="inactive">停用</option>
                                </select>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button class="btn btn-outline" onclick="closeModal('fyRiskRuleModal')">取消</button>
                            <button class="btn btn-primary" onclick="saveRiskRule()">保存</button>
                        </div>
                    </div>
                `;
                document.body.appendChild(modal);
            }
        };

        const safeJsonParse = (text, fallback) => {
            try {
                const v = JSON.parse(text);
                return v;
            } catch {
                return fallback;
            }
        };

        const render = () => {
            ensureModals();
            const tab = tabFromHash();
            const state = db.ensureSeed();
            const routes = (state.paymentRoutes || []).slice().sort((a, b) => Number(b.id) - Number(a.id));
            const riskRules = (state.riskRules || []).slice().sort((a, b) => Number(b.id) - Number(a.id));
            const channels = new Map((state.paymentChannels || []).map((c) => [c.id, c]));

            const tabBtn = (key, text) => `<button class="btn btn-sm ${tab === key ? 'btn-primary' : 'btn-outline'}" onclick="switchStrategyTab('${key}')">${text}</button>`;
            const headerRight = (() => {
                if (tab === 'routes') return `<button class="btn btn-primary" onclick="openPaymentRoute()">➕ 新建路由策略</button>`;
                if (tab === 'risk') return `<button class="btn btn-primary" onclick="openRiskRule()">➕ 新建风控规则</button>`;
                if (tab === '3ds') return `<button class="btn btn-primary" onclick="saveThreeDS()">💾 保存</button>`;
                if (tab === 'reg') return `<button class="btn btn-primary" onclick="saveRegControl()">💾 保存</button>`;
                return '';
            })();

            const routesTable = `
                <div class="card">
                    <div class="card-header" style="display:flex; align-items:center; justify-content:space-between;">
                        <div class="card-title">支付路由策略</div>
                        <div style="display:flex; gap:8px;">${headerRight}</div>
                    </div>
                    <div class="card-body">
                        <div class="table-container">
                            <table>
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>名称</th>
                                        <th>范围</th>
                                        <th>规则摘要</th>
                                        <th>状态</th>
                                        <th>操作</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${routes.map((r) => {
                                        const ruleCount = Array.isArray(r.rules) ? r.rules.length : 0;
                                        const sample = Array.isArray(r.rules) && r.rules[0] ? r.rules[0] : null;
                                        const sampleText = sample ? `${sample.region || '-'} → ${(channels.get(sample.channelId)?.name || sample.channelId || '-')}` : '-';
                                        const statusText = r.status === 'active' ? '启用' : '停用';
                                        const statusCls = r.status === 'active' ? 'status-active' : 'status-inactive';
                                        return `
                                            <tr>
                                                <td class="font-mono">${r.id}</td>
                                                <td>${r.name || '-'}</td>
                                                <td>${r.scope || 'global'}</td>
                                                <td>${ruleCount} 条（示例：${sampleText}）</td>
                                                <td><span class="status-badge ${statusCls}">${statusText}</span></td>
                                                <td class="flex gap-2">
                                                    <button class="btn btn-sm btn-outline" onclick="openPaymentRoute(${r.id})">编辑</button>
                                                    <button class="btn btn-sm btn-outline" onclick="togglePaymentRoute(${r.id})">${r.status === 'active' ? '停用' : '启用'}</button>
                                                </td>
                                            </tr>
                                        `;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            `;

            const riskTable = `
                <div class="card">
                    <div class="card-header" style="display:flex; align-items:center; justify-content:space-between;">
                        <div class="card-title">风控规则配置</div>
                        <div style="display:flex; gap:8px;">${headerRight}</div>
                    </div>
                    <div class="card-body">
                        <div class="table-container">
                            <table>
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>名称</th>
                                        <th>类型</th>
                                        <th>阈值</th>
                                        <th>动作</th>
                                        <th>状态</th>
                                        <th>操作</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${riskRules.map((r) => {
                                        const statusText = r.status === 'active' ? '启用' : '停用';
                                        const statusCls = r.status === 'active' ? 'status-active' : 'status-inactive';
                                        return `
                                            <tr>
                                                <td class="font-mono">${r.id}</td>
                                                <td>${r.name || '-'}</td>
                                                <td>${r.type || '-'}</td>
                                                <td>${r.threshold || '-'}/${r.windowMin || '-'}min</td>
                                                <td>${r.action || '-'}</td>
                                                <td><span class="status-badge ${statusCls}">${statusText}</span></td>
                                                <td class="flex gap-2">
                                                    <button class="btn btn-sm btn-outline" onclick="openRiskRule(${r.id})">编辑</button>
                                                    <button class="btn btn-sm btn-outline" onclick="toggleRiskRule(${r.id})">${r.status === 'active' ? '停用' : '启用'}</button>
                                                </td>
                                            </tr>
                                        `;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            `;

            const threeDS = state.config?.threeDS || {};
            const reg = state.config?.reg || {};
            const threeDSPanel = `
                <div class="card">
                    <div class="card-header" style="display:flex; align-items:center; justify-content:space-between;">
                        <div class="card-title">3DS 与挑战机制</div>
                        <div style="display:flex; gap:8px;">${headerRight}</div>
                    </div>
                    <div class="card-body">
                        <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
                            <div class="form-group">
                                <label class="form-label">是否启用</label>
                                <select class="form-select" id="fy3dsEnabled">
                                    <option value="true">启用</option>
                                    <option value="false">停用</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">挑战金额阈值</label>
                                <input class="form-input" id="fy3dsThreshold" type="number" value="${Number(threeDS.challengeThreshold || 300)}">
                            </div>
                        </div>
                        <div class="form-group">
                            <label class="form-label">适用地区（JSON 数组）</label>
                            <input class="form-input" id="fy3dsRegions" value='${JSON.stringify(threeDS.regions || ["US"])}'>
                        </div>
                        <div class="alert alert-info" style="margin-bottom:0;">该配置会影响“订单监控/交易模拟”的风险提示与挑战标识展示（模拟）。</div>
                    </div>
                </div>
            `;

            const regPanel = `
                <div class="card">
                    <div class="card-header" style="display:flex; align-items:center; justify-content:space-between;">
                        <div class="card-title">监管中控</div>
                        <div style="display:flex; gap:8px;">${headerRight}</div>
                    </div>
                    <div class="card-body">
                        <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
                            <div class="form-group">
                                <label class="form-label">是否启用</label>
                                <select class="form-select" id="fyRegEnabled">
                                    <option value="true">启用</option>
                                    <option value="false">停用</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">日累计上限（金额）</label>
                                <input class="form-input" id="fyRegDailyLimit" type="number" value="${Number(reg.dailyLimit || 200000)}">
                            </div>
                        </div>
                        <div class="form-group">
                            <label class="form-label">观察名单开关</label>
                            <select class="form-select" id="fyRegWatchList">
                                <option value="true">启用</option>
                                <option value="false">停用</option>
                            </select>
                        </div>
                        <div class="alert alert-warning" style="margin-bottom:0;">监管策略仅做演示：命中后在订单状态与通知中体现“需人工复核”。</div>
                    </div>
                </div>
            `;

            root.innerHTML = `
                <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:16px;">
                    <div style="display:flex; gap:8px; flex-wrap:wrap;">
                        ${tabBtn('routes', '支付路由策略')}
                        ${tabBtn('risk', '风控规则配置')}
                        ${tabBtn('3ds', '3DS与挑战机制')}
                        ${tabBtn('reg', '监管中控')}
                    </div>
                </div>
                ${tab === 'routes' ? routesTable : ''}
                ${tab === 'risk' ? riskTable : ''}
                ${tab === '3ds' ? threeDSPanel : ''}
                ${tab === 'reg' ? regPanel : ''}
            `;

            const threeDSEnabled = document.getElementById('fy3dsEnabled');
            if (threeDSEnabled) threeDSEnabled.value = String(Boolean(threeDS.enabled));
            const regEnabled = document.getElementById('fyRegEnabled');
            if (regEnabled) regEnabled.value = String(Boolean(reg.enabled));
            const regWatch = document.getElementById('fyRegWatchList');
            if (regWatch) regWatch.value = String(Boolean(reg.watchListEnabled));
        };

        window.switchStrategyTab = (t) => {
            location.hash = `#${t || 'routes'}`;
            render();
        };

        window.openPaymentRoute = (id) => {
            ensureModals();
            const state = db.ensureSeed();
            const route = (state.paymentRoutes || []).find((r) => Number(r.id) === Number(id)) || null;
            document.getElementById('fyPayRouteModalTitle').textContent = route ? '编辑路由策略' : '新建路由策略';
            document.getElementById('fyPayRouteId').value = route ? String(route.id) : '';
            document.getElementById('fyPayRouteName').value = route?.name || '';
            document.getElementById('fyPayRouteScope').value = route?.scope || 'global';
            document.getElementById('fyPayRouteStatus').value = route?.status || 'active';
            document.getElementById('fyPayRouteRules').value = JSON.stringify(route?.rules || [], null, 2);
            openModal('fyPayRouteModal');
        };

        window.savePaymentRoute = () => {
            const idRaw = document.getElementById('fyPayRouteId').value;
            const name = (document.getElementById('fyPayRouteName').value || '').trim();
            const scope = document.getElementById('fyPayRouteScope').value;
            const status = document.getElementById('fyPayRouteStatus').value;
            const rulesText = document.getElementById('fyPayRouteRules').value;
            const rules = safeJsonParse(rulesText, null);
            if (!name) return ui.toast('请输入策略名称', 'error');
            if (!Array.isArray(rules)) return ui.toast('规则必须为 JSON 数组', 'error');

            db.withState((s) => {
                s.paymentRoutes = s.paymentRoutes || [];
                const now = nowISO();
                if (idRaw) {
                    const idx = s.paymentRoutes.findIndex((r) => Number(r.id) === Number(idRaw));
                    if (idx >= 0) s.paymentRoutes[idx] = { ...s.paymentRoutes[idx], name, scope, status, rules, updatedAt: now };
                } else {
                    const id = db.nextId(s, 'paymentRoutes');
                    s.paymentRoutes.unshift({ id, name, scope, status, rules, createdAt: now, updatedAt: now });
                }
                const logId = db.nextId(s, 'logs');
                s.logs.push({ id: logId, level: 'INFO', module: 'payment-route', action: idRaw ? 'update' : 'create', operator: auth.getSession()?.user?.name || '管理员', createdAt: now, detail: name });
                const nId = db.nextId(s, 'notifications');
                s.notifications.unshift({ id: nId, scope: 'admin', title: '支付路由策略已更新', content: name, level: 'success', read: false, createdAt: now });
                return s;
            });

            closeModal('fyPayRouteModal');
            ui.toast('已保存', 'success');
            render();
        };

        window.togglePaymentRoute = (id) => {
            db.withState((s) => {
                const idx = (s.paymentRoutes || []).findIndex((r) => Number(r.id) === Number(id));
                if (idx < 0) return s;
                const next = s.paymentRoutes[idx].status === 'active' ? 'inactive' : 'active';
                s.paymentRoutes[idx] = { ...s.paymentRoutes[idx], status: next, updatedAt: nowISO() };
                const logId = db.nextId(s, 'logs');
                s.logs.push({ id: logId, level: 'INFO', module: 'payment-route', action: 'toggle', operator: auth.getSession()?.user?.name || '管理员', createdAt: nowISO(), detail: `${id}:${next}` });
                return s;
            });
            ui.toast('已更新状态', 'success');
            render();
        };

        window.openRiskRule = (id) => {
            ensureModals();
            const state = db.ensureSeed();
            const rule = (state.riskRules || []).find((r) => Number(r.id) === Number(id)) || null;
            document.getElementById('fyRiskRuleModalTitle').textContent = rule ? '编辑风控规则' : '新建风控规则';
            document.getElementById('fyRiskRuleId').value = rule ? String(rule.id) : '';
            document.getElementById('fyRiskRuleName').value = rule?.name || '';
            document.getElementById('fyRiskRuleType').value = rule?.type || 'velocity';
            document.getElementById('fyRiskRuleAction').value = rule?.action || 'challenge';
            document.getElementById('fyRiskRuleThreshold').value = String(Number(rule?.threshold || 5));
            document.getElementById('fyRiskRuleWindow').value = String(Number(rule?.windowMin || 3));
            document.getElementById('fyRiskRuleStatus').value = rule?.status || 'active';
            openModal('fyRiskRuleModal');
        };

        window.saveRiskRule = () => {
            const idRaw = document.getElementById('fyRiskRuleId').value;
            const name = (document.getElementById('fyRiskRuleName').value || '').trim();
            const type = document.getElementById('fyRiskRuleType').value;
            const action = document.getElementById('fyRiskRuleAction').value;
            const threshold = Number(document.getElementById('fyRiskRuleThreshold').value || 0);
            const windowMin = Number(document.getElementById('fyRiskRuleWindow').value || 0);
            const status = document.getElementById('fyRiskRuleStatus').value;
            if (!name) return ui.toast('请输入规则名称', 'error');

            db.withState((s) => {
                s.riskRules = s.riskRules || [];
                const now = nowISO();
                if (idRaw) {
                    const idx = s.riskRules.findIndex((r) => Number(r.id) === Number(idRaw));
                    if (idx >= 0) s.riskRules[idx] = { ...s.riskRules[idx], name, type, action, threshold, windowMin, status, updatedAt: now };
                } else {
                    const id = db.nextId(s, 'riskRules');
                    s.riskRules.unshift({ id, name, type, action, threshold, windowMin, status, createdAt: now, updatedAt: now });
                }
                const logId = db.nextId(s, 'logs');
                s.logs.push({ id: logId, level: 'INFO', module: 'risk-rule', action: idRaw ? 'update' : 'create', operator: auth.getSession()?.user?.name || '管理员', createdAt: now, detail: name });
                return s;
            });

            closeModal('fyRiskRuleModal');
            ui.toast('已保存', 'success');
            render();
        };

        window.toggleRiskRule = (id) => {
            db.withState((s) => {
                const idx = (s.riskRules || []).findIndex((r) => Number(r.id) === Number(id));
                if (idx < 0) return s;
                const next = s.riskRules[idx].status === 'active' ? 'inactive' : 'active';
                s.riskRules[idx] = { ...s.riskRules[idx], status: next, updatedAt: nowISO() };
                const logId = db.nextId(s, 'logs');
                s.logs.push({ id: logId, level: 'INFO', module: 'risk-rule', action: 'toggle', operator: auth.getSession()?.user?.name || '管理员', createdAt: nowISO(), detail: `${id}:${next}` });
                return s;
            });
            ui.toast('已更新状态', 'success');
            render();
        };

        window.saveThreeDS = () => {
            const enabled = document.getElementById('fy3dsEnabled')?.value === 'true';
            const threshold = Number(document.getElementById('fy3dsThreshold')?.value || 0);
            const regions = safeJsonParse(document.getElementById('fy3dsRegions')?.value || '[]', []);
            if (!Array.isArray(regions)) return ui.toast('地区必须为 JSON 数组', 'error');
            db.withState((s) => {
                s.config = s.config || {};
                s.config.threeDS = { enabled, challengeThreshold: threshold, regions };
                const logId = db.nextId(s, 'logs');
                s.logs.push({ id: logId, level: 'INFO', module: '3ds', action: 'save', operator: auth.getSession()?.user?.name || '管理员', createdAt: nowISO(), detail: `${enabled}:${threshold}` });
                return s;
            });
            ui.toast('已保存 3DS 配置', 'success');
        };

        window.saveRegControl = () => {
            const enabled = document.getElementById('fyRegEnabled')?.value === 'true';
            const dailyLimit = Number(document.getElementById('fyRegDailyLimit')?.value || 0);
            const watchListEnabled = document.getElementById('fyRegWatchList')?.value === 'true';
            db.withState((s) => {
                s.config = s.config || {};
                s.config.reg = { enabled, dailyLimit, watchListEnabled };
                const logId = db.nextId(s, 'logs');
                s.logs.push({ id: logId, level: 'INFO', module: 'reg', action: 'save', operator: auth.getSession()?.user?.name || '管理员', createdAt: nowISO(), detail: `${enabled}:${dailyLimit}` });
                return s;
            });
            ui.toast('已保存监管配置', 'success');
        };

        render();
    };

    const adminDisputeAdjust = () => {
        const root = document.getElementById('disputeAdjustApp');
        if (!root) return;

        const ensureModal = () => {
            if (document.getElementById('fyDisputeModal')) return;
            const modal = document.createElement('div');
            modal.className = 'modal';
            modal.id = 'fyDisputeModal';
            modal.innerHTML = `
                <div class="modal-content" style="max-width:720px;">
                    <div class="modal-header">
                        <h3 class="modal-title" id="fyDisputeModalTitle">新建争议单</h3>
                        <button class="modal-close" onclick="closeModal('fyDisputeModal')">&times;</button>
                    </div>
                    <div class="modal-body">
                        <input type="hidden" id="fyDisputeId">
                        <div class="form-group">
                            <label class="form-label">关联订单</label>
                            <select class="form-select" id="fyDisputeOrder"></select>
                        </div>
                        <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
                            <div class="form-group">
                                <label class="form-label">类型</label>
                                <select class="form-select" id="fyDisputeType">
                                    <option value="reconciliation">对账差异</option>
                                    <option value="refund">退款争议</option>
                                    <option value="fulfillment">履约异常</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">金额</label>
                                <input class="form-input" id="fyDisputeAmount" type="number" value="0">
                            </div>
                        </div>
                        <div class="form-group">
                            <label class="form-label">币种</label>
                            <select class="form-select" id="fyDisputeCurrency">
                                <option value="CNY">CNY</option>
                                <option value="USD">USD</option>
                                <option value="JPY">JPY</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label class="form-label">原因说明</label>
                            <textarea class="form-textarea" id="fyDisputeReason" placeholder="请输入争议原因"></textarea>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-outline" onclick="closeModal('fyDisputeModal')">取消</button>
                        <button class="btn btn-primary" onclick="saveDispute()">保存</button>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
        };

        const fillOrders = () => {
            ensureModal();
            const select = document.getElementById('fyDisputeOrder');
            const state = db.ensureSeed();
            const products = new Map((state.products || []).map((p) => [p.id, p]));
            const list = (state.orders || []).slice().sort((a, b) => Number(b.id) - Number(a.id)).slice(0, 50);
            select.innerHTML = list.map((o) => {
                const p = products.get(o.productId) || {};
                return `<option value="${o.id}">#${o.id} - ${p.name || '商品'} - ${o.currency || 'CNY'} ${Number(o.amount || 0).toFixed(2)}</option>`;
            }).join('');
        };

        const statusMeta = (s) => {
            if (s === 'OPEN') return { text: '处理中', cls: 'status-warning' };
            if (s === 'RESOLVED') return { text: '已解决', cls: 'status-active' };
            if (s === 'CANCELLED') return { text: '已取消', cls: 'status-inactive' };
            return { text: s || '-', cls: 'status-info' };
        };

        const render = () => {
            ensureModal();
            const state = db.ensureSeed();
            const list = (state.disputes || []).slice().sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
            root.innerHTML = `
                <div class="page-header">
                    <div class="page-title">
                        <h3>争议处理中心</h3>
                        <p>对账差异、退款争议与履约异常的统一处理（模拟）</p>
                    </div>
                    <div class="page-actions">
                        <button class="btn btn-primary" onclick="openDispute()">➕ 新建争议</button>
                    </div>
                </div>
                <div class="card">
                    <div class="card-header">
                        <div class="card-title">争议单列表</div>
                    </div>
                    <div class="card-body">
                        <div class="table-container">
                            <table>
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>订单</th>
                                        <th>类型</th>
                                        <th>金额</th>
                                        <th>状态</th>
                                        <th>更新时间</th>
                                        <th>操作</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${list.map((d) => {
                                        const meta = statusMeta(d.status);
                                        return `
                                            <tr>
                                                <td class="font-mono">${d.id}</td>
                                                <td class="font-mono">#${d.orderId || '-'}</td>
                                                <td>${d.type || '-'}</td>
                                                <td>${d.currency || 'CNY'} ${Number(d.amount || 0).toFixed(2)}</td>
                                                <td><span class="status-badge ${meta.cls}">${meta.text}</span></td>
                                                <td>${d.updatedAt ? formatDate(d.updatedAt) : '-'}</td>
                                                <td class="flex gap-2">
                                                    <button class="btn btn-sm btn-outline" onclick="viewDispute(${d.id})">详情</button>
                                                    ${d.status === 'OPEN' ? `<button class="btn btn-sm btn-success" onclick="resolveDispute(${d.id})">解决</button>` : ''}
                                                    ${d.status === 'OPEN' ? `<button class="btn btn-sm btn-outline" onclick="cancelDispute(${d.id})">取消</button>` : ''}
                                                </td>
                                            </tr>
                                        `;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            `;
        };

        window.openDispute = (id) => {
            ensureModal();
            fillOrders();
            const state = db.ensureSeed();
            const item = (state.disputes || []).find((d) => Number(d.id) === Number(id)) || null;
            document.getElementById('fyDisputeModalTitle').textContent = item ? '编辑争议单' : '新建争议单';
            document.getElementById('fyDisputeId').value = item ? String(item.id) : '';
            document.getElementById('fyDisputeOrder').value = item?.orderId ? String(item.orderId) : (document.getElementById('fyDisputeOrder').value || '');
            document.getElementById('fyDisputeType').value = item?.type || 'reconciliation';
            document.getElementById('fyDisputeAmount').value = String(Number(item?.amount || 0));
            document.getElementById('fyDisputeCurrency').value = item?.currency || 'CNY';
            document.getElementById('fyDisputeReason').value = item?.reason || '';
            openModal('fyDisputeModal');
        };

        window.saveDispute = () => {
            const idRaw = document.getElementById('fyDisputeId').value;
            const orderId = Number(document.getElementById('fyDisputeOrder').value || 0) || null;
            const type = document.getElementById('fyDisputeType').value;
            const amount = Number(document.getElementById('fyDisputeAmount').value || 0);
            const currency = document.getElementById('fyDisputeCurrency').value;
            const reason = (document.getElementById('fyDisputeReason').value || '').trim();
            if (!orderId) return ui.toast('请选择关联订单', 'error');
            if (!reason) return ui.toast('请输入原因说明', 'error');

            db.withState((s) => {
                s.disputes = s.disputes || [];
                const now = nowISO();
                if (idRaw) {
                    const idx = s.disputes.findIndex((d) => Number(d.id) === Number(idRaw));
                    if (idx >= 0) s.disputes[idx] = { ...s.disputes[idx], orderId, type, amount, currency, reason, updatedAt: now };
                } else {
                    const id = db.nextId(s, 'disputes');
                    s.disputes.unshift({ id, orderId, type, amount, currency, reason, status: 'OPEN', createdAt: now, updatedAt: now });
                }
                const logId = db.nextId(s, 'logs');
                s.logs.push({ id: logId, level: 'INFO', module: 'dispute', action: idRaw ? 'update' : 'create', operator: auth.getSession()?.user?.name || '管理员', createdAt: now, detail: `${orderId}:${type}` });
                return s;
            });
            closeModal('fyDisputeModal');
            ui.toast('已保存', 'success');
            render();
        };

        window.viewDispute = (id) => {
            const state = db.ensureSeed();
            const item = (state.disputes || []).find((d) => Number(d.id) === Number(id));
            if (!item) return ui.toast('未找到争议单', 'error');
            alert(`争议单 #${item.id}\n\n订单：#${item.orderId}\n类型：${item.type}\n金额：${item.currency} ${Number(item.amount || 0).toFixed(2)}\n状态：${item.status}\n原因：${item.reason}\n创建：${item.createdAt}\n更新：${item.updatedAt}`);
        };

        window.resolveDispute = (id) => {
            if (!confirm('确认将该争议单标记为已解决吗？')) return;
            db.withState((s) => {
                const idx = (s.disputes || []).findIndex((d) => Number(d.id) === Number(id));
                if (idx < 0) return s;
                s.disputes[idx] = { ...s.disputes[idx], status: 'RESOLVED', updatedAt: nowISO() };
                const logId = db.nextId(s, 'logs');
                s.logs.push({ id: logId, level: 'INFO', module: 'dispute', action: 'resolve', operator: auth.getSession()?.user?.name || '管理员', createdAt: nowISO(), detail: String(id) });
                return s;
            });
            ui.toast('已解决', 'success');
            render();
        };

        window.cancelDispute = (id) => {
            if (!confirm('确认取消该争议单吗？')) return;
            db.withState((s) => {
                const idx = (s.disputes || []).findIndex((d) => Number(d.id) === Number(id));
                if (idx < 0) return s;
                s.disputes[idx] = { ...s.disputes[idx], status: 'CANCELLED', updatedAt: nowISO() };
                const logId = db.nextId(s, 'logs');
                s.logs.push({ id: logId, level: 'INFO', module: 'dispute', action: 'cancel', operator: auth.getSession()?.user?.name || '管理员', createdAt: nowISO(), detail: String(id) });
                return s;
            });
            ui.toast('已取消', 'info');
            render();
        };

        render();
    };

    const adminSuppliers = () => {
        const root = document.getElementById('suppliersApp');
        if (!root) return;

        const ensureModal = () => {
            if (document.getElementById('fySupplierModal')) return;
            const modal = document.createElement('div');
            modal.className = 'modal';
            modal.id = 'fySupplierModal';
            modal.innerHTML = `
                <div class="modal-content" style="max-width:720px;">
                    <div class="modal-header">
                        <h3 class="modal-title" id="fySupplierModalTitle">新建供应商</h3>
                        <button class="modal-close" onclick="closeModal('fySupplierModal')">&times;</button>
                    </div>
                    <div class="modal-body">
                        <input type="hidden" id="fySupplierId">
                        <div class="form-group">
                            <label class="form-label">供应商名称</label>
                            <input class="form-input" id="fySupplierName" placeholder="例如：上游供应商A">
                        </div>
                        <div class="form-group">
                            <label class="form-label">联系邮箱</label>
                            <input class="form-input" id="fySupplierContact" placeholder="supplier@example.com">
                        </div>
                        <div class="form-group">
                            <label class="form-label">状态</label>
                            <select class="form-select" id="fySupplierStatus">
                                <option value="active">合作中</option>
                                <option value="inactive">暂停合作</option>
                            </select>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-outline" onclick="closeModal('fySupplierModal')">取消</button>
                        <button class="btn btn-primary" onclick="saveSupplier()">保存</button>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
        };

        const computeHealth = (supplierId, state) => {
            const products = new Map((state.products || []).map((p) => [p.id, p]));
            const supplierProductIds = new Set((state.products || []).filter((p) => Number(p.supplierId) === Number(supplierId)).map((p) => p.id));
            const orders = (state.orders || []).filter((o) => supplierProductIds.has(Number(o.productId)));
            const total = orders.length;
            const completed = orders.filter((o) => String(o.status || '').includes('FULFILLED') || String(o.status || '').includes('COMPLETED')).length;
            const cancelled = orders.filter((o) => String(o.status || '').includes('CANCELLED') || String(o.status || '').includes('REFUNDED')).length;
            const ratio = total ? Math.round((completed / total) * 1000) / 10 : 100;
            const stockLow = (state.products || []).filter((p) => Number(p.supplierId) === Number(supplierId)).some((p) => Number(p.stock || 0) < 200);
            return { total, completed, cancelled, ratio, stockLow, productCount: supplierProductIds.size, productSample: Array.from(supplierProductIds).slice(0, 3).map((id) => products.get(id)?.name || String(id)).join('、') };
        };

        const render = () => {
            ensureModal();
            const state = db.ensureSeed();
            const list = (state.suppliers || []).slice().sort((a, b) => Number(b.id) - Number(a.id));
            root.innerHTML = `
                <div class="page-header">
                    <div class="page-title">
                        <h3>供应商管理</h3>
                        <p>入驻、合作状态、健康度与接口接入的统一管理（模拟）</p>
                    </div>
                    <div class="page-actions">
                        <button class="btn btn-primary" onclick="openSupplier()">➕ 新建供应商</button>
                    </div>
                </div>
                <div class="card">
                    <div class="card-header">
                        <div class="card-title">供应商列表</div>
                    </div>
                    <div class="card-body">
                        <div class="table-container">
                            <table>
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>名称</th>
                                        <th>联系邮箱</th>
                                        <th>商品数</th>
                                        <th>订单完成率</th>
                                        <th>库存风险</th>
                                        <th>状态</th>
                                        <th>操作</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${list.map((s) => {
                                        const h = computeHealth(s.id, state);
                                        const statusText = s.status === 'active' ? '合作中' : '暂停合作';
                                        const statusCls = s.status === 'active' ? 'status-active' : 'status-inactive';
                                        return `
                                            <tr>
                                                <td class="font-mono">${s.id}</td>
                                                <td>${s.name || '-'}</td>
                                                <td>${s.contact || '-'}</td>
                                                <td>${h.productCount}</td>
                                                <td>${h.ratio}%</td>
                                                <td>${h.stockLow ? '<span class="status-badge status-warning">低</span>' : '<span class="status-badge status-active">正常</span>'}</td>
                                                <td><span class="status-badge ${statusCls}">${statusText}</span></td>
                                                <td class="flex gap-2">
                                                    <button class="btn btn-sm btn-outline" onclick="viewSupplier(${s.id})">详情</button>
                                                    <button class="btn btn-sm btn-outline" onclick="openSupplier(${s.id})">编辑</button>
                                                    <button class="btn btn-sm btn-outline" onclick="toggleSupplier(${s.id})">${s.status === 'active' ? '暂停' : '启用'}</button>
                                                </td>
                                            </tr>
                                        `;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            `;
        };

        window.openSupplier = (id) => {
            ensureModal();
            const state = db.ensureSeed();
            const item = (state.suppliers || []).find((s) => Number(s.id) === Number(id)) || null;
            document.getElementById('fySupplierModalTitle').textContent = item ? '编辑供应商' : '新建供应商';
            document.getElementById('fySupplierId').value = item ? String(item.id) : '';
            document.getElementById('fySupplierName').value = item?.name || '';
            document.getElementById('fySupplierContact').value = item?.contact || '';
            document.getElementById('fySupplierStatus').value = item?.status || 'active';
            openModal('fySupplierModal');
        };

        window.saveSupplier = () => {
            const idRaw = document.getElementById('fySupplierId').value;
            const name = (document.getElementById('fySupplierName').value || '').trim();
            const contact = (document.getElementById('fySupplierContact').value || '').trim();
            const status = document.getElementById('fySupplierStatus').value;
            if (!name) return ui.toast('请输入供应商名称', 'error');

            db.withState((s) => {
                s.suppliers = s.suppliers || [];
                const now = new Date().toISOString().slice(0, 10);
                if (idRaw) {
                    const idx = s.suppliers.findIndex((it) => Number(it.id) === Number(idRaw));
                    if (idx >= 0) s.suppliers[idx] = { ...s.suppliers[idx], name, contact, status, updatedAt: now };
                } else {
                    const id = db.nextId(s, 'suppliers');
                    s.suppliers.unshift({ id, name, contact, status, createdAt: now, updatedAt: now });
                }
                const logId = db.nextId(s, 'logs');
                s.logs.push({ id: logId, level: 'INFO', module: 'supplier', action: idRaw ? 'update' : 'create', operator: auth.getSession()?.user?.name || '管理员', createdAt: nowISO(), detail: name });
                return s;
            });

            closeModal('fySupplierModal');
            ui.toast('已保存', 'success');
            render();
        };

        window.toggleSupplier = (id) => {
            db.withState((s) => {
                const idx = (s.suppliers || []).findIndex((it) => Number(it.id) === Number(id));
                if (idx < 0) return s;
                const next = s.suppliers[idx].status === 'active' ? 'inactive' : 'active';
                s.suppliers[idx] = { ...s.suppliers[idx], status: next, updatedAt: new Date().toISOString().slice(0, 10) };
                const logId = db.nextId(s, 'logs');
                s.logs.push({ id: logId, level: 'INFO', module: 'supplier', action: 'toggle', operator: auth.getSession()?.user?.name || '管理员', createdAt: nowISO(), detail: `${id}:${next}` });
                return s;
            });
            ui.toast('已更新状态', 'success');
            render();
        };

        window.viewSupplier = (id) => {
            const state = db.ensureSeed();
            const item = (state.suppliers || []).find((s) => Number(s.id) === Number(id));
            if (!item) return ui.toast('未找到供应商', 'error');
            const h = computeHealth(item.id, state);
            alert(`供应商 #${item.id}\n\n名称：${item.name}\n联系：${item.contact || '-'}\n状态：${item.status}\n商品数：${h.productCount}\n商品示例：${h.productSample || '-'}\n订单数：${h.total}\n完成率：${h.ratio}%\n取消/退款：${h.cancelled}\n库存风险：${h.stockLow ? '低库存' : '正常'}`);
        };

        render();
    };

    const adminOperators = () => {
        const root = document.getElementById('operatorsApp');
        if (!root) return;

        const ensureModal = () => {
            if (document.getElementById('fyOperatorModal')) return;
            const modal = document.createElement('div');
            modal.className = 'modal';
            modal.id = 'fyOperatorModal';
            modal.innerHTML = `
                <div class="modal-content" style="max-width:720px;">
                    <div class="modal-header">
                        <h3 class="modal-title" id="fyOperatorModalTitle">新建经营方</h3>
                        <button class="modal-close" onclick="closeModal('fyOperatorModal')">&times;</button>
                    </div>
                    <div class="modal-body">
                        <input type="hidden" id="fyOperatorId">
                        <div class="form-group">
                            <label class="form-label">经营方名称</label>
                            <input class="form-input" id="fyOperatorName" placeholder="例如：经营方A">
                        </div>
                        <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
                            <div class="form-group">
                                <label class="form-label">等级</label>
                                <select class="form-select" id="fyOperatorLevel">
                                    <option value="S">S</option>
                                    <option value="A">A</option>
                                    <option value="B">B</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">状态</label>
                                <select class="form-select" id="fyOperatorStatus">
                                    <option value="active">已启用</option>
                                    <option value="pending">待审核</option>
                                    <option value="inactive">已停用</option>
                                </select>
                            </div>
                        </div>
                        <div class="form-group">
                            <label class="form-label">域名（JSON 数组）</label>
                            <input class="form-input" id="fyOperatorDomains" value='[]'>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-outline" onclick="closeModal('fyOperatorModal')">取消</button>
                        <button class="btn btn-primary" onclick="saveOperator()">保存</button>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
        };

        const safeJsonParse = (text, fallback) => {
            try {
                const v = JSON.parse(text);
                return v;
            } catch {
                return fallback;
            }
        };

        const render = () => {
            ensureModal();
            const state = db.ensureSeed();
            const list = (state.operators || []).slice().sort((a, b) => Number(b.id) - Number(a.id));
            root.innerHTML = `
                <div class="page-header">
                    <div class="page-title">
                        <h3>经营方列表</h3>
                        <p>准入审核、分级、域名与授权发布的统一管理（模拟）</p>
                    </div>
                    <div class="page-actions">
                        <button class="btn btn-primary" onclick="openOperator()">➕ 新建经营方</button>
                    </div>
                </div>
                <div class="card">
                    <div class="card-header">
                        <div class="card-title">经营方</div>
                    </div>
                    <div class="card-body">
                        <div class="table-container">
                            <table>
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>名称</th>
                                        <th>等级</th>
                                        <th>域名</th>
                                        <th>状态</th>
                                        <th>操作</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${list.map((o) => {
                                        const statusText = o.status === 'active' ? '已启用' : (o.status === 'pending' ? '待审核' : '已停用');
                                        const statusCls = o.status === 'active' ? 'status-active' : (o.status === 'pending' ? 'status-warning' : 'status-inactive');
                                        const domains = Array.isArray(o.domains) ? o.domains.join(', ') : '-';
                                        return `
                                            <tr>
                                                <td class="font-mono">${o.id}</td>
                                                <td>${o.name || '-'}</td>
                                                <td>${o.level || '-'}</td>
                                                <td>${domains || '-'}</td>
                                                <td><span class="status-badge ${statusCls}">${statusText}</span></td>
                                                <td class="flex gap-2">
                                                    <button class="btn btn-sm btn-outline" onclick="openOperator(${o.id})">编辑</button>
                                                    ${o.status === 'pending' ? `<button class="btn btn-sm btn-success" onclick="approveOperator(${o.id})">通过</button>` : ''}
                                                    <button class="btn btn-sm btn-outline" onclick="toggleOperator(${o.id})">${o.status === 'active' ? '停用' : '启用'}</button>
                                                </td>
                                            </tr>
                                        `;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            `;
        };

        window.openOperator = (id) => {
            ensureModal();
            const state = db.ensureSeed();
            const item = (state.operators || []).find((o) => Number(o.id) === Number(id)) || null;
            document.getElementById('fyOperatorModalTitle').textContent = item ? '编辑经营方' : '新建经营方';
            document.getElementById('fyOperatorId').value = item ? String(item.id) : '';
            document.getElementById('fyOperatorName').value = item?.name || '';
            document.getElementById('fyOperatorLevel').value = item?.level || 'A';
            document.getElementById('fyOperatorStatus').value = item?.status || 'pending';
            document.getElementById('fyOperatorDomains').value = JSON.stringify(item?.domains || []);
            openModal('fyOperatorModal');
        };

        window.saveOperator = () => {
            const idRaw = document.getElementById('fyOperatorId').value;
            const name = (document.getElementById('fyOperatorName').value || '').trim();
            const level = document.getElementById('fyOperatorLevel').value;
            const status = document.getElementById('fyOperatorStatus').value;
            const domains = safeJsonParse(document.getElementById('fyOperatorDomains').value || '[]', null);
            if (!name) return ui.toast('请输入经营方名称', 'error');
            if (!Array.isArray(domains)) return ui.toast('域名必须为 JSON 数组', 'error');

            db.withState((s) => {
                s.operators = s.operators || [];
                const now = new Date().toISOString().slice(0, 10);
                if (idRaw) {
                    const idx = s.operators.findIndex((o) => Number(o.id) === Number(idRaw));
                    if (idx >= 0) s.operators[idx] = { ...s.operators[idx], name, level, status, domains, updatedAt: now };
                } else {
                    const id = db.nextId(s, 'operators');
                    s.operators.unshift({ id, name, level, status, domains, createdAt: now, updatedAt: now });
                }
                const logId = db.nextId(s, 'logs');
                s.logs.push({ id: logId, level: 'INFO', module: 'operator', action: idRaw ? 'update' : 'create', operator: auth.getSession()?.user?.name || '管理员', createdAt: nowISO(), detail: name });
                return s;
            });

            closeModal('fyOperatorModal');
            ui.toast('已保存', 'success');
            render();
        };

        window.approveOperator = (id) => {
            db.withState((s) => {
                const idx = (s.operators || []).findIndex((o) => Number(o.id) === Number(id));
                if (idx < 0) return s;
                s.operators[idx] = { ...s.operators[idx], status: 'active', updatedAt: new Date().toISOString().slice(0, 10) };
                const logId = db.nextId(s, 'logs');
                s.logs.push({ id: logId, level: 'INFO', module: 'operator', action: 'approve', operator: auth.getSession()?.user?.name || '管理员', createdAt: nowISO(), detail: String(id) });
                return s;
            });
            ui.toast('已通过并启用', 'success');
            render();
        };

        window.toggleOperator = (id) => {
            db.withState((s) => {
                const idx = (s.operators || []).findIndex((o) => Number(o.id) === Number(id));
                if (idx < 0) return s;
                const current = s.operators[idx].status;
                const next = current === 'active' ? 'inactive' : 'active';
                s.operators[idx] = { ...s.operators[idx], status: next, updatedAt: new Date().toISOString().slice(0, 10) };
                const logId = db.nextId(s, 'logs');
                s.logs.push({ id: logId, level: 'INFO', module: 'operator', action: 'toggle', operator: auth.getSession()?.user?.name || '管理员', createdAt: nowISO(), detail: `${id}:${next}` });
                return s;
            });
            ui.toast('已更新状态', 'success');
            render();
        };

        render();
    };

    const adminQuotas = () => {
        const root = document.getElementById('quotasApp');
        if (!root) return;

        const ensureModal = () => {
            if (document.getElementById('fyQuotaModal')) return;
            const modal = document.createElement('div');
            modal.className = 'modal';
            modal.id = 'fyQuotaModal';
            modal.innerHTML = `
                <div class="modal-content" style="max-width:720px;">
                    <div class="modal-header">
                        <h3 class="modal-title" id="fyQuotaModalTitle">新建配额</h3>
                        <button class="modal-close" onclick="closeModal('fyQuotaModal')">&times;</button>
                    </div>
                    <div class="modal-body">
                        <input type="hidden" id="fyQuotaId">
                        <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
                            <div class="form-group">
                                <label class="form-label">主体类型</label>
                                <select class="form-select" id="fyQuotaPartyType">
                                    <option value="operator">经营方</option>
                                    <option value="distributor">分销商</option>
                                    <option value="agent">区域代理</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">主体ID</label>
                                <input class="form-input" id="fyQuotaPartyId" type="number" value="1">
                            </div>
                        </div>
                        <div class="form-group">
                            <label class="form-label">指标</label>
                            <select class="form-select" id="fyQuotaMetric">
                                <option value="salesAmountMonthly">月销售额</option>
                                <option value="orderCountDaily">日订单数</option>
                                <option value="seatCount">席位数</option>
                            </select>
                        </div>
                        <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
                            <div class="form-group">
                                <label class="form-label">上限</label>
                                <input class="form-input" id="fyQuotaLimit" type="number" value="100000">
                            </div>
                            <div class="form-group">
                                <label class="form-label">已用</label>
                                <input class="form-input" id="fyQuotaUsed" type="number" value="0">
                            </div>
                        </div>
                        <div class="form-group">
                            <label class="form-label">币种（可选）</label>
                            <select class="form-select" id="fyQuotaCurrency">
                                <option value="CNY">CNY</option>
                                <option value="USD">USD</option>
                                <option value="JPY">JPY</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label class="form-label">状态</label>
                            <select class="form-select" id="fyQuotaStatus">
                                <option value="active">启用</option>
                                <option value="inactive">停用</option>
                            </select>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-outline" onclick="closeModal('fyQuotaModal')">取消</button>
                        <button class="btn btn-primary" onclick="saveQuota()">保存</button>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
        };

        const render = () => {
            ensureModal();
            const state = db.ensureSeed();
            const list = (state.quotas || []).slice().sort((a, b) => Number(b.id) - Number(a.id));
            root.innerHTML = `
                <div class="page-header">
                    <div class="page-title">
                        <h3>配额中心</h3>
                        <p>销售配额、席位/国家配额的统一管理（模拟）</p>
                    </div>
                    <div class="page-actions">
                        <button class="btn btn-primary" onclick="openQuota()">➕ 新建配额</button>
                    </div>
                </div>
                <div class="card">
                    <div class="card-header">
                        <div class="card-title">配额列表</div>
                    </div>
                    <div class="card-body">
                        <div class="table-container">
                            <table>
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>主体</th>
                                        <th>指标</th>
                                        <th>已用/上限</th>
                                        <th>使用率</th>
                                        <th>状态</th>
                                        <th>操作</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${list.map((q) => {
                                        const used = Number(q.used || 0);
                                        const limit = Number(q.limit || 0);
                                        const ratio = limit ? Math.round((used / limit) * 1000) / 10 : 0;
                                        const statusText = q.status === 'active' ? '启用' : '停用';
                                        const statusCls = q.status === 'active' ? 'status-active' : 'status-inactive';
                                        const metricText = q.metric || '-';
                                        const amountText = `${q.currency || ''} ${used.toLocaleString('zh-CN')}/${limit.toLocaleString('zh-CN')}`.trim();
                                        return `
                                            <tr>
                                                <td class="font-mono">${q.id}</td>
                                                <td>${q.partyType}:${q.partyId}</td>
                                                <td>${metricText}</td>
                                                <td>${amountText}</td>
                                                <td>${ratio}%</td>
                                                <td><span class="status-badge ${statusCls}">${statusText}</span></td>
                                                <td class="flex gap-2">
                                                    <button class="btn btn-sm btn-outline" onclick="openQuota(${q.id})">编辑</button>
                                                    <button class="btn btn-sm btn-outline" onclick="toggleQuota(${q.id})">${q.status === 'active' ? '停用' : '启用'}</button>
                                                    <button class="btn btn-sm btn-outline" onclick="addQuotaUsage(${q.id})">增加已用</button>
                                                </td>
                                            </tr>
                                        `;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            `;
        };

        window.openQuota = (id) => {
            ensureModal();
            const state = db.ensureSeed();
            const item = (state.quotas || []).find((q) => Number(q.id) === Number(id)) || null;
            document.getElementById('fyQuotaModalTitle').textContent = item ? '编辑配额' : '新建配额';
            document.getElementById('fyQuotaId').value = item ? String(item.id) : '';
            document.getElementById('fyQuotaPartyType').value = item?.partyType || 'operator';
            document.getElementById('fyQuotaPartyId').value = String(Number(item?.partyId || 1));
            document.getElementById('fyQuotaMetric').value = item?.metric || 'salesAmountMonthly';
            document.getElementById('fyQuotaLimit').value = String(Number(item?.limit || 100000));
            document.getElementById('fyQuotaUsed').value = String(Number(item?.used || 0));
            document.getElementById('fyQuotaCurrency').value = item?.currency || 'CNY';
            document.getElementById('fyQuotaStatus').value = item?.status || 'active';
            openModal('fyQuotaModal');
        };

        window.saveQuota = () => {
            const idRaw = document.getElementById('fyQuotaId').value;
            const partyType = document.getElementById('fyQuotaPartyType').value;
            const partyId = Number(document.getElementById('fyQuotaPartyId').value || 0) || 0;
            const metric = document.getElementById('fyQuotaMetric').value;
            const limit = Number(document.getElementById('fyQuotaLimit').value || 0);
            const used = Number(document.getElementById('fyQuotaUsed').value || 0);
            const currency = document.getElementById('fyQuotaCurrency').value;
            const status = document.getElementById('fyQuotaStatus').value;
            if (!partyId) return ui.toast('主体ID不能为空', 'error');

            db.withState((s) => {
                s.quotas = s.quotas || [];
                const now = new Date().toISOString().slice(0, 10);
                if (idRaw) {
                    const idx = s.quotas.findIndex((q) => Number(q.id) === Number(idRaw));
                    if (idx >= 0) s.quotas[idx] = { ...s.quotas[idx], partyType, partyId, metric, limit, used, currency, status, updatedAt: now };
                } else {
                    const id = db.nextId(s, 'quotas');
                    s.quotas.unshift({ id, partyType, partyId, metric, limit, used, currency, status, createdAt: now, updatedAt: now });
                }
                const logId = db.nextId(s, 'logs');
                s.logs.push({ id: logId, level: 'INFO', module: 'quota', action: idRaw ? 'update' : 'create', operator: auth.getSession()?.user?.name || '管理员', createdAt: nowISO(), detail: `${partyType}:${partyId}:${metric}` });
                return s;
            });
            closeModal('fyQuotaModal');
            ui.toast('已保存', 'success');
            render();
        };

        window.toggleQuota = (id) => {
            db.withState((s) => {
                const idx = (s.quotas || []).findIndex((q) => Number(q.id) === Number(id));
                if (idx < 0) return s;
                const next = s.quotas[idx].status === 'active' ? 'inactive' : 'active';
                s.quotas[idx] = { ...s.quotas[idx], status: next, updatedAt: new Date().toISOString().slice(0, 10) };
                const logId = db.nextId(s, 'logs');
                s.logs.push({ id: logId, level: 'INFO', module: 'quota', action: 'toggle', operator: auth.getSession()?.user?.name || '管理员', createdAt: nowISO(), detail: `${id}:${next}` });
                return s;
            });
            ui.toast('已更新状态', 'success');
            render();
        };

        window.addQuotaUsage = (id) => {
            const delta = Number(prompt('请输入增加的已用量（数字）：', '100') || 0);
            if (!delta) return;
            db.withState((s) => {
                const idx = (s.quotas || []).findIndex((q) => Number(q.id) === Number(id));
                if (idx < 0) return s;
                const used = Number(s.quotas[idx].used || 0) + delta;
                s.quotas[idx] = { ...s.quotas[idx], used, updatedAt: new Date().toISOString().slice(0, 10) };
                const logId = db.nextId(s, 'logs');
                s.logs.push({ id: logId, level: 'INFO', module: 'quota', action: 'usage', operator: auth.getSession()?.user?.name || '管理员', createdAt: nowISO(), detail: `${id}:+${delta}` });
                return s;
            });
            ui.toast('已更新已用量', 'success');
            render();
        };

        render();
    };

    const distributorProducts = () => {
        const grid = document.querySelector('.content .grid');
        if (!grid) return;

        if (!window.__fyDistProductState) {
            window.__fyDistProductState = { editCatalogId: null };
        }

        const distributorId = 1;
        const normalizeProduct = (p) => {
            const status = p.status === 'published' ? 'online' : p.status || 'online';
            const sku = p.sku || `SKU-${String(p.id).padStart(5, '0')}`;
            const stock = typeof p.stock === 'number' ? p.stock : Number(p.stock || 0);
            const updatedAt = p.updatedAt || p.createdAt || new Date().toISOString().slice(0, 10);
            return { ...p, status, sku, stock, updatedAt };
        };

        const ensureCatalogSeed = () => {
            db.withState((s) => {
                s.catalogItems = s.catalogItems || [];
                if (s.catalogItems.some((i) => i.distributorId === distributorId)) return s;
                const products = (s.products || []).map(normalizeProduct).filter((p) => p.status === 'online');
                products.slice(0, 6).forEach((p) => {
                    const id = db.nextId(s, 'catalogItems');
                    s.catalogItems.push({ id, distributorId, productId: p.id, salePrice: Math.round((Number(p.price || 0) * 1.1 + 0.01) * 100) / 100, originalPrice: Number(p.price || 0), tag: '', status: 'online', createdAt: new Date().toISOString().slice(0, 10), updatedAt: new Date().toISOString().slice(0, 10) });
                });
                return s;
            });
        };

        const badgeFromTag = (tag) => {
            if (tag === 'hot') return { text: '热卖', cls: 'bg-danger text-white' };
            if (tag === 'new') return { text: '新品', cls: 'bg-success text-white' };
            if (tag === 'sale') return { text: '特惠', cls: 'bg-warning text-gray-800' };
            return null;
        };

        const bgClass = (tag) => {
            if (tag === 'hot') return 'bg-primary';
            if (tag === 'new') return 'bg-success';
            if (tag === 'sale') return 'bg-warning';
            return 'bg-info';
        };

        const emoji = (name) => {
            const s = String(name || '');
            if (s.includes('会员') || s.includes('VIP') || s.includes('订阅')) return '💎';
            if (s.includes('礼品卡') || s.includes('卡')) return '🎁';
            if (s.includes('游戏') || s.includes('点券')) return '🎮';
            if (s.includes('话费') || s.includes('流量') || s.includes('手机')) return '📱';
            return '🛍️';
        };

        const render = () => {
            ensureCatalogSeed();
            const state = db.ensureSeed();
            const products = new Map((state.products || []).map(normalizeProduct).map((p) => [p.id, p]));
            const items = (state.catalogItems || []).filter((i) => i.distributorId === distributorId);

            grid.innerHTML = items
                .map((it) => {
                    const p = products.get(it.productId);
                    if (!p) return '';
                    const tag = badgeFromTag(it.tag);
                    const bg = bgClass(it.tag);
                    const stockText = p.stock > 20 ? '库存充足' : p.stock > 0 ? '库存偏低' : '需补货';
                    const stockCls = p.stock > 20 ? 'text-success' : p.stock > 0 ? 'text-warning' : 'text-danger';
                    const price = Number(it.salePrice || 0).toFixed(2);
                    const original = it.originalPrice ? Number(it.originalPrice).toFixed(2) : '';
                    const pid = `P${String(p.id).padStart(3, '0')}`;
                    const onSaleBtn = it.status === 'online'
                        ? `<button class="btn btn-sm btn-danger flex-1" onclick="offSale('${pid}')">下架</button>`
                        : `<button class="btn btn-sm btn-success flex-1" onclick="onSale('${pid}')">上架</button>`;
                    const thirdBtn = p.stock <= 0
                        ? `<button class="btn btn-sm btn-danger flex-1" onclick="urgentReplenish('${pid}')">紧急补货</button>`
                        : p.stock <= 20
                            ? `<button class="btn btn-sm btn-warning flex-1" onclick="replenish('${pid}')">补货</button>`
                            : onSaleBtn;

                    return `
                        <div class="card overflow-hidden">
                            <div class="h-40 ${bg} flex items-center justify-center text-5xl relative">
                                ${emoji(p.name)}
                                ${tag ? `<span class="absolute top-3 left-3 px-2 py-1 rounded-full text-xs font-bold ${tag.cls}">${tag.text}</span>` : ''}
                            </div>
                            <div class="p-4">
                                <h4 class="text-lg font-semibold mb-2">${p.name}</h4>
                                <p class="text-sm text-text-secondary mb-4">${p.desc || '—'}</p>
                                <div class="flex justify-between items-center mb-4">
                                    <div>
                                        <span class="text-2xl font-bold text-primary">¥${price}</span>
                                        ${original && Number(original) > Number(price) ? `<span class="text-sm text-text-secondary line-through ml-2">¥${original}</span>` : ''}
                                    </div>
                                    <span class="text-sm ${stockCls}">${stockText}</span>
                                </div>
                                <div class="flex gap-2">
                                    <button class="btn btn-sm btn-outline flex-1" onclick="editProduct('${pid}')">编辑</button>
                                    <button class="btn btn-sm btn-primary flex-1" onclick="setPrice('${pid}')">定价</button>
                                    ${thirdBtn}
                                </div>
                            </div>
                        </div>
                    `;
                })
                .join('');
        };

        const injectModal = () => {
            const modal = document.getElementById('addModal');
            const body = modal?.querySelector('.modal-body');
            if (!modal || !body) return;
            if (body.querySelector('#fyPlatformProductSelect')) return;

            body.innerHTML = `
                <div class="mb-4">
                    <label class="block text-sm font-medium mb-2">选择平台商品 <span class="text-danger">*</span></label>
                    <select class="form-select" id="fyPlatformProductSelect"></select>
                </div>
                <div class="grid grid-cols-2 gap-4 mb-4">
                    <div>
                        <label class="block text-sm font-medium mb-2">销售价格 <span class="text-danger">*</span></label>
                        <input type="number" class="form-input" id="fySalePrice" placeholder="¥0.00">
                    </div>
                    <div>
                        <label class="block text-sm font-medium mb-2">原价</label>
                        <input type="number" class="form-input" id="fyOriginalPrice" placeholder="¥0.00">
                    </div>
                </div>
                <div class="mb-4">
                    <label class="block text-sm font-medium mb-2">商品标签（可选）</label>
                    <select class="form-select" id="fyTag">
                        <option value="">无标签</option>
                        <option value="hot">热卖推荐</option>
                        <option value="new">新品上市</option>
                        <option value="sale">限时特惠</option>
                    </select>
                </div>
                <div class="mb-4">
                    <label class="block text-sm font-medium mb-2">备注（可选）</label>
                    <textarea class="form-input" id="fyRemark" placeholder="用于内部备注，不展示给客户" rows="3"></textarea>
                </div>
            `;

            const footerBtn = modal.querySelector('.modal-footer .btn.btn-primary');
            if (footerBtn) footerBtn.textContent = '保存';
        };

        const fillProductOptions = () => {
            injectModal();
            const select = document.getElementById('fyPlatformProductSelect');
            if (!select) return;
            const state = db.ensureSeed();
            const products = (state.products || []).map(normalizeProduct).filter((p) => p.status === 'online');
            select.innerHTML = products.map((p) => `<option value="${p.id}">P${String(p.id).padStart(3, '0')} - ${p.name}</option>`).join('');
        };

        const openModalOverlay = () => {
            fillProductOptions();
            const modal = document.getElementById('addModal');
            if (modal) modal.classList.add('show');
        };

        const closeModalOverlay = () => {
            const modal = document.getElementById('addModal');
            if (modal) modal.classList.remove('show');
        };

        window.openAddModal = () => {
            window.__fyDistProductState.editCatalogId = null;
            openModalOverlay();
        };

        window.closeAddModal = () => closeModalOverlay();

        window.submitProduct = () => {
            const productIdRaw = document.getElementById('fyPlatformProductSelect')?.value || '';
            const salePriceRaw = document.getElementById('fySalePrice')?.value || '';
            const originalPriceRaw = document.getElementById('fyOriginalPrice')?.value || '';
            const tag = document.getElementById('fyTag')?.value || '';
            if (!productIdRaw) return ui.toast('请选择平台商品', 'error');
            const salePrice = Number(salePriceRaw || 0);
            if (!(salePrice > 0)) return ui.toast('请输入有效的销售价格', 'error');
            const originalPrice = originalPriceRaw ? Number(originalPriceRaw) : null;
            const productId = Number(productIdRaw);
            const editCatalogId = window.__fyDistProductState.editCatalogId;

            db.withState((s) => {
                s.catalogItems = s.catalogItems || [];
                if (editCatalogId) {
                    const idx = s.catalogItems.findIndex((x) => x.id === editCatalogId && x.distributorId === distributorId);
                    if (idx >= 0) {
                        s.catalogItems[idx] = { ...s.catalogItems[idx], productId, salePrice, originalPrice, tag, updatedAt: new Date().toISOString().slice(0, 10) };
                    }
                } else {
                    const exists = s.catalogItems.some((x) => x.distributorId === distributorId && x.productId === productId);
                    if (exists) return s;
                    const id = db.nextId(s, 'catalogItems');
                    s.catalogItems.push({ id, distributorId, productId, salePrice, originalPrice, tag, status: 'online', createdAt: new Date().toISOString().slice(0, 10), updatedAt: new Date().toISOString().slice(0, 10) });
                }
                const logId = db.nextId(s, 'logs');
                s.logs.push({ id: logId, level: 'INFO', module: 'catalog', action: editCatalogId ? 'update' : 'create', operator: auth.getSession()?.user?.name || '用户', createdAt: nowISO(), detail: String(productId) });
                return s;
            });

            closeModalOverlay();
            ui.toast('保存成功', 'success');
            render();
        };

        window.editProduct = (pidRaw) => {
            const productId = Number(String(pidRaw || '').replace(/\D/g, '')) || null;
            if (!productId) return;
            const state = db.ensureSeed();
            const item = (state.catalogItems || []).find((x) => x.distributorId === distributorId && x.productId === productId);
            if (!item) {
                ui.toast('该商品未加入店铺，请先添加', 'warning');
                window.openAddModal();
                return;
            }
            window.__fyDistProductState.editCatalogId = item.id;
            openModalOverlay();
            document.getElementById('fyPlatformProductSelect').value = String(item.productId);
            const sale = document.getElementById('fySalePrice');
            const orig = document.getElementById('fyOriginalPrice');
            const tag = document.getElementById('fyTag');
            if (sale) sale.value = String(item.salePrice || '');
            if (orig) orig.value = item.originalPrice == null ? '' : String(item.originalPrice);
            if (tag) tag.value = item.tag || '';
        };

        window.setPrice = (pidRaw) => {
            const productId = Number(String(pidRaw || '').replace(/\D/g, '')) || null;
            if (!productId) return;
            const price = prompt(`请输入新的售价（元）\n\n当前商品ID：${pidRaw}`);
            if (!price || !(parseFloat(price) > 0)) return;
            db.withState((s) => {
                const item = (s.catalogItems || []).find((x) => x.distributorId === distributorId && x.productId === productId);
                if (!item) return s;
                item.salePrice = Math.round(parseFloat(price) * 100) / 100;
                item.updatedAt = new Date().toISOString().slice(0, 10);
                const logId = db.nextId(s, 'logs');
                s.logs.push({ id: logId, level: 'INFO', module: 'catalog', action: 'price', operator: auth.getSession()?.user?.name || '用户', createdAt: nowISO(), detail: `${productId}:${item.salePrice}` });
                return s;
            });
            ui.toast('定价已更新', 'success');
            render();
        };

        window.onSale = (pidRaw) => {
            const productId = Number(String(pidRaw || '').replace(/\D/g, '')) || null;
            if (!productId) return;
            if (!confirm(`确定要将商品 ${pidRaw} 上架吗？`)) return;
            db.withState((s) => {
                const item = (s.catalogItems || []).find((x) => x.distributorId === distributorId && x.productId === productId);
                if (!item) return s;
                item.status = 'online';
                item.updatedAt = new Date().toISOString().slice(0, 10);
                const logId = db.nextId(s, 'logs');
                s.logs.push({ id: logId, level: 'INFO', module: 'catalog', action: 'onSale', operator: auth.getSession()?.user?.name || '用户', createdAt: nowISO(), detail: String(productId) });
                return s;
            });
            ui.toast('已上架', 'success');
            render();
        };

        window.offSale = (pidRaw) => {
            const productId = Number(String(pidRaw || '').replace(/\D/g, '')) || null;
            if (!productId) return;
            if (!confirm(`确定要将商品 ${pidRaw} 下架吗？`)) return;
            db.withState((s) => {
                const item = (s.catalogItems || []).find((x) => x.distributorId === distributorId && x.productId === productId);
                if (!item) return s;
                item.status = 'offline';
                item.updatedAt = new Date().toISOString().slice(0, 10);
                const logId = db.nextId(s, 'logs');
                s.logs.push({ id: logId, level: 'INFO', module: 'catalog', action: 'offSale', operator: auth.getSession()?.user?.name || '用户', createdAt: nowISO(), detail: String(productId) });
                return s;
            });
            ui.toast('已下架', 'success');
            render();
        };

        window.replenish = (pidRaw) => {
            ui.toast('已发起补货请求（模拟）', 'info');
        };

        window.urgentReplenish = (pidRaw) => {
            alert(`商品 ${pidRaw} 库存严重不足！\n\n已模拟发送紧急补货请求。`);
            ui.toast('已发送紧急补货请求', 'warning');
        };

        window.syncProducts = () => {
            ui.toast('正在同步最新商品库...', 'info');
            setTimeout(() => {
                db.withState((s) => {
                    s.catalogItems = s.catalogItems || [];
                    const products = (s.products || []).map(normalizeProduct).filter((p) => p.status === 'online');
                    let added = 0;
                    products.forEach((p) => {
                        const exists = s.catalogItems.some((x) => x.distributorId === distributorId && x.productId === p.id);
                        if (exists) return;
                        const id = db.nextId(s, 'catalogItems');
                        s.catalogItems.push({ id, distributorId, productId: p.id, salePrice: Math.round((Number(p.price || 0) * 1.1 + 0.01) * 100) / 100, originalPrice: Number(p.price || 0), tag: '', status: 'online', createdAt: new Date().toISOString().slice(0, 10), updatedAt: new Date().toISOString().slice(0, 10) });
                        added += 1;
                    });
                    const logId = db.nextId(s, 'logs');
                    s.logs.push({ id: logId, level: 'INFO', module: 'catalog', action: 'sync', operator: auth.getSession()?.user?.name || '用户', createdAt: nowISO(), detail: String(added) });
                    return s;
                });
                ui.toast('✅ 商品同步完成', 'success');
                render();
            }, 800);
        };

        render();
    };

    const distributorOrders = () => {
        const tbody = document.getElementById('orderTable');
        if (!tbody) return;

        if (!window.__fyDistributorOrderState) {
            window.__fyDistributorOrderState = { keyword: '', status: '', date: '', detailId: null };
        }

        const distributorId = 1;
        const customerPool = [
            { name: '王小明', phone: '13800005678' },
            { name: '张三丰', phone: '13900001234' },
            { name: '赵敏', phone: '13700009876' },
            { name: '陈晨', phone: '13600005432' },
            { name: '周杰伦', phone: '13500006789' },
            { name: '吴彦祖', phone: '13400004321' }
        ];

        const maskPhone = (phone) => {
            const s = String(phone || '');
            if (s.length < 8) return s;
            return `${s.slice(0, 3)}****${s.slice(-4)}`;
        };

        const normalizeOrder = (order, state) => {
            const products = new Map((state.products || []).map((p) => [p.id, p]));
            const customers = new Map((state.customers || []).map((c) => [c.id, c]));
            const product = products.get(order.productId) || {};
            const customer = order.customerId ? customers.get(order.customerId) : null;
            const fallback = customerPool[(Number(order.id) || 0) % customerPool.length];
            const createdAt = order.createdAt || nowISO();
            const day = new Date(createdAt);
            const datePart = `${day.getFullYear()}${String(day.getMonth() + 1).padStart(2, '0')}${String(day.getDate()).padStart(2, '0')}`;
            const orderNo = order.orderNo || `ORD-D${datePart}-${String(order.id).padStart(3, '0')}`;
            const purchaseNo = order.purchaseNo || `PO-S${datePart}-${String(order.id).padStart(3, '0')}`;

            let status = order.status || 'PAID';
            if (status === 'FULFILL_PENDING') status = 'PROCESSING';
            if (status === 'FULFILLED') status = 'COMPLETED';
            if (status === 'PENDING_PAYMENT') status = 'PENDING';
            if (status === 'REFUNDED') status = 'REFUNDED';
            if (status === 'CANCELLED') status = 'CANCELLED';
            if (status === 'REFUNDING') status = 'REFUNDING';
            if (status === 'PAID') status = 'PAID';
            if (status === 'PROCESSING') status = 'PROCESSING';
            if (status === 'COMPLETED') status = 'COMPLETED';

            let supplierStatus = order.supplierStatus || 'NEW';
            if (status === 'PENDING') supplierStatus = 'WAIT_PAYMENT';
            if (status === 'PROCESSING' && supplierStatus === 'NEW') supplierStatus = 'READY_TO_SHIP';
            if (status === 'COMPLETED' && supplierStatus !== 'COMPLETED') supplierStatus = 'COMPLETED';
            if (status === 'CANCELLED') supplierStatus = 'REJECTED';
            if (status === 'REFUNDED') supplierStatus = 'CANCELLED';

            return {
                ...order,
                orderNo,
                purchaseNo,
                createdAt,
                updatedAt: order.updatedAt || createdAt,
                customerName: order.customerName || customer?.name || fallback.name,
                customerPhone: order.customerPhone || customer?.phone || fallback.phone,
                productName: order.productName || product.name || '未知商品',
                qty: Number(order.qty || 1),
                amount: Number(order.amount || product.price || 0),
                currency: order.currency || 'CNY',
                status,
                supplierStatus,
                refundStatus: order.refundStatus || 'NONE'
            };
        };

        const statusView = (status) => {
            if (status === 'COMPLETED') return { text: '已完成', cls: 'status-active' };
            if (status === 'PROCESSING') return { text: '处理中', cls: 'status-info' };
            if (status === 'PENDING') return { text: '待支付', cls: 'status-pending' };
            if (status === 'REFUNDING') return { text: '退款中', cls: 'status-warning' };
            if (status === 'REFUNDED') return { text: '已退款', cls: 'status-inactive' };
            if (status === 'CANCELLED') return { text: '已取消', cls: 'status-inactive' };
            if (status === 'PAID') return { text: '已支付', cls: 'status-info' };
            return { text: status, cls: 'status-info' };
        };

        const dateRangeMatch = (createdAt, mode) => {
            if (!mode) return true;
            const now = new Date();
            const date = new Date(createdAt);
            const diffMs = now.getTime() - date.getTime();
            if (mode === 'today') return now.toDateString() === date.toDateString();
            if (mode === 'week') return diffMs <= 7 * 24 * 60 * 60 * 1000;
            if (mode === 'month') return diffMs <= 30 * 24 * 60 * 60 * 1000;
            return true;
        };

        const ensureModal = () => {
            if (document.getElementById('fyDistributorOrderModal')) return;
            const createModal = document.createElement('div');
            createModal.className = 'modal';
            createModal.id = 'fyDistributorOrderModal';
            createModal.innerHTML = `
                <div class="modal-content" style="max-width: 720px;">
                    <div class="modal-header">
                        <h3 class="modal-title">新建订单</h3>
                        <button class="modal-close" onclick="closeModal('fyDistributorOrderModal')">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div class="form-group">
                            <label class="form-label">选择商品</label>
                            <select class="form-select" id="fyDistOrderProduct"></select>
                        </div>
                        <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
                            <div class="form-group">
                                <label class="form-label">客户姓名</label>
                                <input class="form-input" id="fyDistOrderCustomerName" placeholder="请输入客户姓名">
                            </div>
                            <div class="form-group">
                                <label class="form-label">客户手机号</label>
                                <input class="form-input" id="fyDistOrderCustomerPhone" placeholder="请输入客户手机号">
                            </div>
                        </div>
                        <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
                            <div class="form-group">
                                <label class="form-label">数量</label>
                                <input class="form-input" id="fyDistOrderQty" type="number" min="1" value="1">
                            </div>
                            <div class="form-group">
                                <label class="form-label">备注</label>
                                <input class="form-input" id="fyDistOrderRemark" placeholder="选填">
                            </div>
                        </div>
                        <div class="alert alert-info" style="margin-bottom:0;">新建后自动模拟“客户已支付”，并同步推送到供应商待确认列表。</div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-outline" onclick="closeModal('fyDistributorOrderModal')">取消</button>
                        <button class="btn btn-primary" onclick="submitDistributorOrder()">创建并推送</button>
                    </div>
                </div>
            `;
            document.body.appendChild(createModal);

            const detailModal = document.createElement('div');
            detailModal.className = 'modal';
            detailModal.id = 'fyDistributorOrderDetailModal';
            detailModal.innerHTML = `
                <div class="modal-content" style="max-width: 760px;">
                    <div class="modal-header">
                        <h3 class="modal-title">订单详情</h3>
                        <button class="modal-close" onclick="closeModal('fyDistributorOrderDetailModal')">&times;</button>
                    </div>
                    <div class="modal-body" id="fyDistributorOrderDetailBody"></div>
                    <div class="modal-footer">
                        <button class="btn btn-outline" onclick="closeModal('fyDistributorOrderDetailModal')">关闭</button>
                    </div>
                </div>
            `;
            document.body.appendChild(detailModal);
        };

        const fillProductOptions = () => {
            ensureModal();
            const select = document.getElementById('fyDistOrderProduct');
            if (!select) return;
            const state = db.ensureSeed();
            const items = (state.catalogItems || []).filter((i) => i.distributorId === distributorId && i.status === 'online');
            const products = new Map((state.products || []).map((p) => [p.id, p]));
            select.innerHTML = items.map((i) => {
                const p = products.get(i.productId) || {};
                return `<option value="${i.productId}">${p.name || '未知商品'} - ¥${Number(i.salePrice || p.price || 0).toFixed(2)}</option>`;
            }).join('');
        };

        const render = () => {
            ensureModal();
            const state = db.ensureSeed();
            const orders = (state.orders || [])
                .filter((o) => Number(o.distributorId || 0) === distributorId)
                .map((o) => normalizeOrder(o, state));

            const keyword = (window.__fyDistributorOrderState.keyword || '').trim().toLowerCase();
            const status = window.__fyDistributorOrderState.status || '';
            const date = window.__fyDistributorOrderState.date || '';

            const filtered = orders.filter((o) => {
                if (status) {
                    const mapping = { completed: 'COMPLETED', processing: 'PROCESSING', pending: 'PENDING', refund: 'REFUNDING' };
                    if (o.status !== mapping[status]) return false;
                }
                if (!dateRangeMatch(o.createdAt, date)) return false;
                if (!keyword) return true;
                return o.orderNo.toLowerCase().includes(keyword) ||
                    String(o.customerName || '').toLowerCase().includes(keyword) ||
                    String(o.customerPhone || '').includes(keyword) ||
                    String(o.productName || '').toLowerCase().includes(keyword);
            });

            tbody.innerHTML = filtered
                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                .map((o) => {
                    const statusMeta = statusView(o.status);
                    const actions = [];
                    actions.push(`<button class="btn btn-sm btn-outline" onclick="viewOrder('${o.orderNo}')">详情</button>`);
                    actions.push(`<button class="btn btn-sm btn-outline" onclick="goOrderDetail('${o.orderNo}')">详情页</button>`);
                    if (o.supplierStatus === 'SHIPPED' && (o.status === 'PROCESSING' || o.status === 'PAID')) actions.push(`<button class="btn btn-sm btn-success" onclick="deliverOrder('${o.orderNo}')">确认交付</button>`);
                    if (o.status === 'PENDING') actions.push(`<button class="btn btn-sm btn-warning" onclick="remindPay('${o.orderNo}')">催付</button>`);
                    if (o.status === 'REFUNDING') actions.push(`<button class="btn btn-sm btn-outline" onclick="ui.toast('已通知平台/供应商处理退款', 'info')">催处理</button>`);
                    return `
                        <tr data-order-no="${o.orderNo}">
                            <td>
                                <div class="font-mono font-bold text-success">${o.orderNo}</div>
                                <div class="text-xs text-text-secondary">${formatDate(o.createdAt)}</div>
                            </td>
                            <td>
                                <div class="flex items-center gap-2">
                                    <div class="w-8 h-8 rounded-full bg-success flex items-center justify-center text-white text-sm font-bold">${String(o.customerName || '客').slice(0, 1)}</div>
                                    <div>
                                        <div class="text-sm font-medium">${o.customerName}</div>
                                        <div class="text-xs text-text-secondary">${maskPhone(o.customerPhone)}</div>
                                    </div>
                                </div>
                            </td>
                            <td>${o.productName} ×${o.qty}</td>
                            <td><strong>¥${Number(o.amount || 0).toFixed(2)}</strong></td>
                            <td><span class="status-badge ${statusMeta.cls}">${statusMeta.text}</span></td>
                            <td><div class="flex gap-2">${actions.join('')}</div></td>
                        </tr>
                    `;
                })
                .join('');

            const stats = document.querySelectorAll('.grid.grid-cols-4 .card.p-4');
            const todayCount = orders.filter((o) => new Date(o.createdAt).toDateString() === new Date().toDateString()).length;
            const todaySales = orders.filter((o) => new Date(o.createdAt).toDateString() === new Date().toDateString()).reduce((sum, o) => sum + Number(o.amount || 0), 0);
            const processingCount = orders.filter((o) => o.status === 'PROCESSING' || o.status === 'PAID').length;
            const refundCount = orders.filter((o) => o.status === 'REFUNDING').length;
            const setCardValue = (card, value) => {
                if (!card) return;
                const values = card.querySelectorAll('.text-2xl');
                const target = values.length > 1 ? values[1] : values[0];
                if (target) target.textContent = value;
            };
            setCardValue(stats[0], String(todayCount));
            setCardValue(stats[1], `¥${todaySales.toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`);
            setCardValue(stats[2], String(processingCount));
            setCardValue(stats[3], String(refundCount));
        };

        const findOrderByNo = (state, orderNo) => {
            const order = (state.orders || []).find((o) => normalizeOrder(o, state).orderNo === orderNo);
            if (!order) return null;
            return normalizeOrder(order, state);
        };

        window.createOrder = () => {
            fillProductOptions();
            const sample = customerPool[Math.floor(Math.random() * customerPool.length)];
            const name = document.getElementById('fyDistOrderCustomerName');
            const phone = document.getElementById('fyDistOrderCustomerPhone');
            const qty = document.getElementById('fyDistOrderQty');
            const remark = document.getElementById('fyDistOrderRemark');
            if (name) name.value = sample.name;
            if (phone) phone.value = sample.phone;
            if (qty) qty.value = '1';
            if (remark) remark.value = '';
            openModal('fyDistributorOrderModal');
        };

        window.submitDistributorOrder = () => {
            const productId = Number(document.getElementById('fyDistOrderProduct')?.value || 0);
            const customerName = (document.getElementById('fyDistOrderCustomerName')?.value || '').trim();
            const customerPhone = (document.getElementById('fyDistOrderCustomerPhone')?.value || '').trim();
            const qty = Math.max(1, Number(document.getElementById('fyDistOrderQty')?.value || 1));
            const remark = (document.getElementById('fyDistOrderRemark')?.value || '').trim();
            if (!productId) return ui.toast('请选择商品', 'error');
            if (!customerName) return ui.toast('请输入客户姓名', 'error');
            if (!customerPhone) return ui.toast('请输入客户手机号', 'error');

            db.withState((s) => {
                const product = (s.products || []).find((p) => p.id === productId) || {};
                const catalog = (s.catalogItems || []).find((i) => i.distributorId === distributorId && i.productId === productId);
                const id = db.nextId(s, 'orders');
                const now = nowISO();
                const price = Number(catalog?.salePrice || product.price || 0);
                s.orders.push({
                    id,
                    distributorId,
                    productId,
                    qty,
                    amount: Math.round(price * qty * 100) / 100,
                    currency: 'CNY',
                    status: 'PAID',
                    supplierStatus: 'NEW',
                    customerName,
                    customerPhone,
                    remark,
                    orderNo: `ORD-D${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(id).padStart(3, '0')}`,
                    purchaseNo: `PO-S${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(id).padStart(3, '0')}`,
                    createdAt: now,
                    updatedAt: now
                });
                const logId = db.nextId(s, 'logs');
                s.logs.push({ id: logId, level: 'INFO', module: 'order', action: 'create', operator: auth.getSession()?.user?.name || '用户', createdAt: now, detail: String(id) });
                const notifyId = db.nextId(s, 'notifications');
                s.notifications.unshift({ id: notifyId, scope: 'supplier', title: '新采购订单待确认', content: `${product.name || '商品'} 已推送供应商处理。`, level: 'info', read: false, createdAt: now });
                return s;
            });

            closeModal('fyDistributorOrderModal');
            ui.toast('订单已创建并推送供应商', 'success');
            render();
        };

        window.viewOrder = (orderNo) => {
            const state = db.ensureSeed();
            const order = findOrderByNo(state, orderNo);
            if (!order) return ui.toast('未找到订单', 'error');
            const statusMeta = statusView(order.status);
            const body = document.getElementById('fyDistributorOrderDetailBody');
            if (body) {
                const delivery = order.delivery;
                const deliveryBlock = delivery ? `<div style="margin-top:12px;"><strong>交付：</strong><span class="font-mono">${(delivery.items || []).map((i) => i.code).join(', ')}</span></div>` : '';
                body.innerHTML = `
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
                        <div class="card"><div class="card-body">
                            <div><strong>订单号：</strong>${order.orderNo}</div>
                            <div><strong>采购单：</strong>${order.purchaseNo}</div>
                            <div><strong>客户：</strong>${order.customerName}</div>
                            <div><strong>手机号：</strong>${maskPhone(order.customerPhone)}</div>
                        </div></div>
                        <div class="card"><div class="card-body">
                            <div><strong>商品：</strong>${order.productName}</div>
                            <div><strong>数量：</strong>${order.qty}</div>
                            <div><strong>金额：</strong>¥${Number(order.amount).toFixed(2)}</div>
                            <div><strong>状态：</strong><span class="status-badge ${statusMeta.cls}">${statusMeta.text}</span></div>
                            ${deliveryBlock}
                        </div></div>
                    </div>
                    <div class="card" style="margin-top:16px;"><div class="card-body">
                        <div><strong>上游处理：</strong>${order.supplierStatus}</div>
                        <div><strong>退款状态：</strong>${order.refundStatus}</div>
                        <div><strong>创建时间：</strong>${formatDate(order.createdAt)}</div>
                        <div><strong>更新时间：</strong>${formatDate(order.updatedAt)}</div>
                        <div style="margin-top:12px; display:flex; gap:8px; flex-wrap:wrap;">
                            <button class="btn btn-sm btn-outline" onclick="goOrderDetail('${order.orderNo}')">打开详情页</button>
                            ${order.refundStatus === 'NONE' && ['PAID','PROCESSING','COMPLETED','FULFILLED'].includes(order.status) ? `<button class="btn btn-sm btn-danger" onclick="requestRefund('${order.orderNo}')">申请退款</button>` : ''}
                        </div>
                    </div></div>
                `;
            }
            openModal('fyDistributorOrderDetailModal');
        };

        window.deliverOrder = (orderNo) => {
            confirmDelivery(orderNo);
            render();
        };

        window.remindPay = (orderNo) => {
            db.withState((s) => {
                const index = (s.orders || []).findIndex((o) => normalizeOrder(o, s).orderNo === orderNo);
                if (index < 0) return s;
                s.orders[index] = { ...s.orders[index], status: 'PAID', supplierStatus: 'NEW', updatedAt: nowISO() };
                const notifyId = db.nextId(s, 'notifications');
                s.notifications.unshift({ id: notifyId, scope: 'supplier', title: '客户已完成支付', content: `${orderNo} 已进入待确认。`, level: 'success', read: false, createdAt: nowISO() });
                return s;
            });
            ui.toast(`客户已完成支付，订单 ${orderNo} 已推送上游`, 'success');
            render();
        };

        window.processRefund = (orderNo) => requestRefund(orderNo);

        window.handleSearch = (e) => {
            if (e && 'target' in e) window.__fyDistributorOrderState.keyword = e.target.value || '';
            if (!e || e.key === 'Enter') render();
        };

        window.filterByStatus = (value) => {
            window.__fyDistributorOrderState.status = value || '';
            render();
        };

        window.filterByDate = (value) => {
            window.__fyDistributorOrderState.date = value || '';
            render();
        };

        window.exportOrders = () => {
            ui.toast('正在导出订单数据...', 'info');
            setTimeout(() => {
                ui.toast(`订单导出成功，共 ${tbody.querySelectorAll('tr').length} 条`, 'success');
            }, 800);
        };

        if (!window.__fyDistributorOrdersListener) {
            window.__fyDistributorOrdersListener = true;
            window.addEventListener('fy:order-updated', () => render());
        }

        render();
    };

    const supplierOrders = () => {
        const tbody = document.querySelector('.card .card-body table tbody');
        if (!tbody) return;

        if (!window.__fySupplierOrderState) {
            window.__fySupplierOrderState = { tab: 'all' };
        }

        const supplierId = 1;
        const buyerMap = {
            1: { name: '北京优选科技', type: '分销商', avatar: '北', avatarStyle: '' },
            2: { name: '上海惠民商贸', type: '区域代理', avatar: '上', avatarStyle: 'background:linear-gradient(135deg,#11998e,#38ef7d);' },
            3: { name: '广州天河电商', type: '分销商', avatar: '广', avatarStyle: 'background:linear-gradient(135deg,#ff6b6b,#ee5a52);' },
            4: { name: '深圳南山科技', type: '分销商', avatar: '深', avatarStyle: 'background:linear-gradient(135deg,#4facfe,#00f2fe);' }
        };

        const normalizeOrder = (order, state) => {
            const product = (state.products || []).find((p) => p.id === order.productId) || {};
            const createdAt = order.createdAt || nowISO();
            const day = new Date(createdAt);
            const datePart = `${day.getFullYear()}${String(day.getMonth() + 1).padStart(2, '0')}${String(day.getDate()).padStart(2, '0')}`;
            const supplierStatus = order.supplierStatus || (order.status === 'PAID' ? 'NEW' : (order.status === 'REFUNDED' || order.status === 'CANCELLED') ? 'CANCELLED' : order.status === 'FULFILL_FAILED' ? 'FAILED' : 'READY_TO_SHIP');
            const purchaseNo = order.purchaseNo || `PO-S${datePart}-${String(order.id).padStart(3, '0')}`;
            const distributorInfo = buyerMap[order.distributorId] || buyerMap[1];
            const priority = Number(order.amount || 0) >= 500 ? 'high' : 'normal';
            return {
                ...order,
                supplierStatus,
                purchaseNo,
                productName: order.productName || product.name || '未知商品',
                buyerName: distributorInfo.name,
                buyerType: distributorInfo.type,
                buyerAvatar: distributorInfo.avatar,
                buyerAvatarStyle: distributorInfo.avatarStyle,
                priority,
                qty: Number(order.qty || 1),
                amount: Number(order.amount || 0),
                createdAt,
                refundStatus: order.refundStatus || 'NONE',
                orderNo: order.orderNo || `ORD-D${datePart}-${String(order.id).padStart(3, '0')}`,
                delivery: order.delivery || null,
                fulfillError: order.fulfillError || ''
            };
        };

        const statusView = (status) => {
            if (status === 'NEW') return { text: '待确认', cls: 'status-new' };
            if (status === 'READY_TO_SHIP') return { text: '待发货', cls: 'status-processing' };
            if (status === 'SHIPPED') return { text: '已发货', cls: 'status-processing' };
            if (status === 'COMPLETED') return { text: '已完成', cls: 'status-completed' };
            if (status === 'REJECTED' || status === 'CANCELLED') return { text: '已取消', cls: 'status-cancelled' };
            return { text: status, cls: 'status-processing' };
        };

        const priorityView = (priority) => priority === 'high'
            ? { text: '紧急', cls: 'priority-high' }
            : { text: '普通', cls: 'priority-normal' };

        const ensureDetailModal = () => {
            if (document.getElementById('fySupplierOrderDetailModal')) return;
            const modal = document.createElement('div');
            modal.className = 'modal';
            modal.id = 'fySupplierOrderDetailModal';
            modal.innerHTML = `
                <div class="modal-content" style="max-width: 720px;">
                    <div class="modal-header">
                        <h3 class="modal-title">采购订单详情</h3>
                        <button class="modal-close" onclick="closeModal('fySupplierOrderDetailModal')">&times;</button>
                    </div>
                    <div class="modal-body" id="fySupplierOrderDetailBody"></div>
                    <div class="modal-footer">
                        <button class="btn btn-outline" onclick="closeModal('fySupplierOrderDetailModal')">关闭</button>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
        };

        const filterByTab = (orders) => {
            const tab = window.__fySupplierOrderState.tab || 'all';
            if (tab === 'all') return orders;
            if (tab === 'new') return orders.filter((o) => o.supplierStatus === 'NEW');
            if (tab === 'ready') return orders.filter((o) => o.supplierStatus === 'READY_TO_SHIP');
            if (tab === 'completed') return orders.filter((o) => o.supplierStatus === 'COMPLETED');
            if (tab === 'cancelled') return orders.filter((o) => o.supplierStatus === 'REJECTED' || o.supplierStatus === 'CANCELLED');
            return orders;
        };

        const render = () => {
            ensureDetailModal();
            const state = db.ensureSeed();
            const products = new Map((state.products || []).map((p) => [p.id, p]));
            const orders = (state.orders || [])
                .filter((o) => {
                    const product = products.get(o.productId);
                    return Number(product?.supplierId || 0) === supplierId;
                })
                .map((o) => normalizeOrder(o, state));

            const list = filterByTab(orders).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            tbody.innerHTML = list.map((o) => {
                const statusMeta = statusView(o.supplierStatus);
                const priorityMeta = priorityView(o.priority);
                const actions = [`<button class="action-btn action-view" onclick="viewOrder('${o.purchaseNo}')">详情</button>`, `<button class="action-btn action-view" onclick="goOrderDetail('${o.purchaseNo}')">详情页</button>`];
                if (o.supplierStatus === 'NEW') {
                    actions.push(`<button class="action-btn action-confirm" onclick="confirmOrder('${o.purchaseNo}')">确认</button>`);
                    actions.push(`<button class="action-btn action-reject" onclick="rejectOrder('${o.purchaseNo}')">拒绝</button>`);
                }
                if (o.supplierStatus === 'READY_TO_SHIP') {
                    actions.push(`<button class="action-btn action-ship" onclick="shipOrder('${o.purchaseNo}')">履约回写</button>`);
                }
                if (o.refundStatus === 'REQUESTED' && o.status === 'REFUNDING') {
                    actions.push(`<button class="action-btn action-reject" onclick="approveRefund('${o.orderNo}')">同意退款</button>`);
                    actions.push(`<button class="action-btn action-view" onclick="rejectRefund('${o.orderNo}')">拒绝退款</button>`);
                }
                return `
                    <tr data-purchase-no="${o.purchaseNo}">
                        <td>
                            <div class="order-id">${o.purchaseNo}</div>
                            <div style="font-size: 12px; color: #999;">${formatDate(o.createdAt)}</div>
                        </td>
                        <td>
                            <div class="buyer-info">
                                <div class="buyer-avatar" style="${o.buyerAvatarStyle}">${o.buyerAvatar}</div>
                                <div>
                                    <div style="font-size: 13px; font-weight: 500;">${o.buyerName}</div>
                                    <div style="font-size: 11px; color: #999;">${o.buyerType}</div>
                                </div>
                            </div>
                        </td>
                        <td>${o.productName} ×${o.qty}</td>
                        <td><strong>${o.qty}</strong></td>
                        <td><strong style="color:#667eea;">¥${Number(o.amount).toFixed(2)}</strong></td>
                        <td><span class="priority-badge ${priorityMeta.cls}">${priorityMeta.text}</span></td>
                        <td><span class="status-badge ${statusMeta.cls}">${statusMeta.text}</span></td>
                        <td><div class="action-btns">${actions.join('')}</div></td>
                    </tr>
                `;
            }).join('');

            const cards = document.querySelectorAll('.stats-grid .stat-card .stat-value');
            const today = orders.filter((o) => new Date(o.createdAt).toDateString() === new Date().toDateString());
            const completed = orders.filter((o) => o.supplierStatus === 'COMPLETED');
            const waiting = orders.filter((o) => o.supplierStatus === 'NEW' || o.supplierStatus === 'READY_TO_SHIP');
            const sales = today.reduce((sum, o) => sum + Number(o.amount || 0), 0);
            if (cards[0]) cards[0].textContent = String(today.length);
            if (cards[1]) cards[1].textContent = String(completed.length);
            if (cards[2]) cards[2].textContent = String(waiting.length);
            if (cards[3]) cards[3].textContent = `¥${Math.round(sales / 1000)}K`;

            const tabs = Array.from(document.querySelectorAll('.tab'));
            tabs.forEach((tabEl) => {
                const text = tabEl.textContent || '';
                if (text.includes('待确认')) tabEl.textContent = `待确认 (${orders.filter((o) => o.supplierStatus === 'NEW').length})`;
                if (text.includes('待发货')) tabEl.textContent = `待发货 (${orders.filter((o) => o.supplierStatus === 'READY_TO_SHIP').length})`;
            });
        };

        const findByPurchaseNo = (state, purchaseNo) => {
            const raw = (state.orders || []).find((o) => normalizeOrder(o, state).purchaseNo === purchaseNo);
            if (!raw) return null;
            return normalizeOrder(raw, state);
        };

        window.switchTab = (el) => {
            document.querySelectorAll('.tab').forEach((t) => t.classList.remove('active'));
            el.classList.add('active');
            const text = el.textContent || '';
            if (text.includes('待确认')) window.__fySupplierOrderState.tab = 'new';
            else if (text.includes('待发货')) window.__fySupplierOrderState.tab = 'ready';
            else if (text.includes('已完成')) window.__fySupplierOrderState.tab = 'completed';
            else if (text.includes('已取消')) window.__fySupplierOrderState.tab = 'cancelled';
            else window.__fySupplierOrderState.tab = 'all';
            render();
        };

        window.viewOrder = (purchaseNo) => {
            const state = db.ensureSeed();
            const order = findByPurchaseNo(state, purchaseNo);
            if (!order) return ui.toast('未找到采购订单', 'error');
            const body = document.getElementById('fySupplierOrderDetailBody');
            const statusMeta = statusView(order.supplierStatus);
            const priorityMeta = priorityView(order.priority);
            if (body) {
                const codes = order.delivery?.items ? order.delivery.items.map((i) => i.code).join(', ') : '';
                body.innerHTML = `
                    <div class="card"><div class="card-body">
                        <div><strong>采购单号：</strong>${order.purchaseNo}</div>
                        <div><strong>分销订单：</strong>${order.orderNo}</div>
                        <div><strong>采购方：</strong>${order.buyerName}（${order.buyerType}）</div>
                        <div><strong>商品：</strong>${order.productName}</div>
                        <div><strong>数量：</strong>${order.qty}</div>
                        <div><strong>金额：</strong>¥${Number(order.amount).toFixed(2)}</div>
                        <div><strong>优先级：</strong><span class="priority-badge ${priorityMeta.cls}">${priorityMeta.text}</span></div>
                        <div><strong>状态：</strong><span class="status-badge ${statusMeta.cls}">${statusMeta.text}</span></div>
                        <div><strong>退款状态：</strong>${order.refundStatus}</div>
                        ${codes ? `<div><strong>交付：</strong><span class="order-id">${codes}</span></div>` : ''}
                        ${order.fulfillError ? `<div style="margin-top:8px; color:#b45309;"><strong>失败原因：</strong>${order.fulfillError}</div>` : ''}
                        <div style="margin-top:12px; display:flex; gap:8px; flex-wrap:wrap;">
                            <button class="btn btn-sm btn-outline" onclick="goOrderDetail('${order.purchaseNo}')">打开详情页</button>
                        </div>
                    </div></div>
                `;
            }
            openModal('fySupplierOrderDetailModal');
        };

        window.confirmOrder = (purchaseNo) => {
            if (!confirm(`确定要确认订单 ${purchaseNo} 吗？\n\n确认后将进入待发货流程。`)) return;
            db.withState((s) => {
                const index = (s.orders || []).findIndex((o) => normalizeOrder(o, s).purchaseNo === purchaseNo);
                if (index < 0) return s;
                s.orders[index] = { ...s.orders[index], supplierStatus: 'READY_TO_SHIP', status: 'FULFILL_PENDING', updatedAt: nowISO() };
                const logId = db.nextId(s, 'logs');
                s.logs.push({ id: logId, level: 'INFO', module: 'supplier-order', action: 'confirm', operator: auth.getSession()?.user?.name || '用户', createdAt: nowISO(), detail: purchaseNo });
                return s;
            });
            ui.toast(`订单 ${purchaseNo} 已确认`, 'success');
            render();
        };

        window.rejectOrder = (purchaseNo) => {
            const reason = prompt('请输入拒绝原因：\n\n例如：库存不足 / 价格有误 / 其他');
            if (!reason) return;
            db.withState((s) => {
                const index = (s.orders || []).findIndex((o) => normalizeOrder(o, s).purchaseNo === purchaseNo);
                if (index < 0) return s;
                s.orders[index] = { ...s.orders[index], supplierStatus: 'REJECTED', status: 'CANCELLED', rejectReason: reason, updatedAt: nowISO() };
                const logId = db.nextId(s, 'logs');
                s.logs.push({ id: logId, level: 'WARN', module: 'supplier-order', action: 'reject', operator: auth.getSession()?.user?.name || '用户', createdAt: nowISO(), detail: `${purchaseNo}:${reason}` });
                return s;
            });
            ui.toast(`订单 ${purchaseNo} 已拒绝：${reason}`, 'warning');
            render();
        };

        window.shipOrder = (purchaseNo) => {
            if (!confirm(`确定要为订单 ${purchaseNo} 执行履约并回写吗？`)) return;
            shipAndWriteback(purchaseNo);
            render();
        };

        window.exportOrders = () => {
            ui.toast('正在导出订单数据...', 'info');
            setTimeout(() => ui.toast('订单导出成功', 'success'), 900);
        };

        if (!window.__fySupplierOrdersListener) {
            window.__fySupplierOrdersListener = true;
            window.addEventListener('fy:order-updated', () => render());
        }

        render();
    };

    const pagesInit = () => {
        if (auth.isConsumer() || auth.isPortal() || auth.isLoginPage()) return;
        const role = page.role();
        const file = page.file();
        if (role === 'admin' && file === 'product-category.html') adminProductCategory();
        if (role === 'admin' && file === 'product-template.html') adminProductTemplate();
        if (role === 'admin' && file === 'product-publish.html') adminProductPublish();
        if (role === 'admin' && file === 'payment-strategy.html') adminPaymentStrategy();
        if (role === 'admin' && file === 'dispute-adjust.html') adminDisputeAdjust();
        if (role === 'admin' && file === 'suppliers.html') adminSuppliers();
        if (role === 'admin' && file === 'operators.html') adminOperators();
        if (role === 'admin' && file === 'quotas.html') adminQuotas();
        if (role === 'admin' && file === 'order-detail.html') adminOrderDetailPage();
        if (role === 'distributor' && file === 'products.html') distributorProducts();
        if (role === 'distributor' && file === 'orders.html') distributorOrders();
        if (role === 'distributor' && file === 'order-detail.html') distributorOrderDetailPage();
        if (role === 'supplier' && file === 'orders.html') supplierOrders();
        if (role === 'supplier' && file === 'order-detail.html') supplierOrderDetailPage();
    };

    const earlyBoot = () => {
        if (window.__fyEarlyBooted) return;
        window.__fyEarlyBooted = true;
        db.ensureSeed();
        db.withState((s) => {
            s.seq = s.seq || {};
            s.categories = s.categories || [];
            s.regions = s.regions || [];
            s.paymentChannels = s.paymentChannels || [];
            s.paymentRoutes = s.paymentRoutes || [];
            s.riskRules = s.riskRules || [];
            s.templates = s.templates || [];
            s.products = s.products || [];
            s.suppliers = s.suppliers || [];
            s.distributors = s.distributors || [];
            s.agents = s.agents || [];
            s.customers = s.customers || [];
            s.catalogItems = s.catalogItems || [];
            s.orders = s.orders || [];
            s.orderSplits = s.orderSplits || [];
            s.transactions = s.transactions || [];
            s.settlements = s.settlements || [];
            s.reconciliations = s.reconciliations || [];
            s.promotions = s.promotions || [];
            s.commissions = s.commissions || [];
            s.operators = s.operators || [];
            s.quotas = s.quotas || [];
            s.disputes = s.disputes || [];
            s.config = s.config || {};
            s.notifications = s.notifications || [];
            s.logs = s.logs || [];

            const ensureSeq = (name, arr, fallback = 1) => {
                if (typeof s.seq[name] === 'number' && s.seq[name] > 0) return;
                const max = (arr || []).reduce((m, it) => Math.max(m, Number(it.id) || 0), 0);
                s.seq[name] = Math.max(fallback, max + 1);
            };

            ensureSeq('categories', s.categories);
            ensureSeq('regions', s.regions);
            ensureSeq('paymentChannels', s.paymentChannels);
            ensureSeq('paymentRoutes', s.paymentRoutes);
            ensureSeq('riskRules', s.riskRules);
            ensureSeq('templates', s.templates);
            ensureSeq('products', s.products);
            ensureSeq('suppliers', s.suppliers);
            ensureSeq('distributors', s.distributors);
            ensureSeq('agents', s.agents);
            ensureSeq('customers', s.customers);
            ensureSeq('catalogItems', s.catalogItems);
            ensureSeq('orders', s.orders, 10001);
            ensureSeq('orderSplits', s.orderSplits);
            ensureSeq('transactions', s.transactions);
            ensureSeq('settlements', s.settlements);
            ensureSeq('reconciliations', s.reconciliations);
            ensureSeq('promotions', s.promotions);
            ensureSeq('commissions', s.commissions);
            ensureSeq('operators', s.operators);
            ensureSeq('quotas', s.quotas);
            ensureSeq('disputes', s.disputes);
            ensureSeq('notifications', s.notifications);
            ensureSeq('logs', s.logs);
            return s;
        });
        ui.ensureToastContainer();
        auth.guard();
        nav.activate();
        header.initUserMenu();
        header.initNotificationButton();
        i18n.init();
    };

    const lateBoot = () => {
        if (window.__fyLateBooted) return;
        window.__fyLateBooted = true;
        pagesInit();
    };

    document.addEventListener('DOMContentLoaded', earlyBoot);
    window.addEventListener('load', lateBoot);
})();
