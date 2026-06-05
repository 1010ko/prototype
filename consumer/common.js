var FY = {
    toast: {
        show: function(message, type, duration) {
            type = type || 'info';
            duration = duration || 2500;
            showToast(message, type);
        }
    },
    favorite: {
        toggle: function(productId) {
            var favs = JSON.parse(localStorage.getItem('fulomax_favorites') || '[]');
            var index = favs.indexOf(productId);
            if (index >= 0) {
                favs.splice(index, 1);
                FY.toast.show(FY.i18n.get('fav_removed'), 'info');
            } else {
                favs.push(productId);
                FY.toast.show(FY.i18n.get('fav_added'), 'success');
            }
            localStorage.setItem('fulomax_favorites', JSON.stringify(favs));
            return index < 0;
        },
        isFavorited: function(productId) {
            var favs = JSON.parse(localStorage.getItem('fulomax_favorites') || '[]');
            return favs.indexOf(productId) >= 0;
        },
        list: function() {
            return JSON.parse(localStorage.getItem('fulomax_favorites') || '[]');
        }
    },
    form: {
        isEmail: function(val) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val); },
        isPhone: function(val) { return /^\+?[\d\s\-()]{7,20}$/.test(val); },
        isNotEmpty: function(val) { return val && val.trim().length > 0; },
        isMinLength: function(val, len) { return val && val.length >= len; },
        validate: function(rules) {
            for (var i = 0; i < rules.length; i++) {
                var r = rules[i];
                var el = document.getElementById(r.field);
                var val = el ? el.value : '';
                if (r.required && !this.isNotEmpty(val)) {
                    FY.toast.show(r.message || r.field + ' is required', 'warning');
                    if (el) el.focus();
                    return false;
                }
                if (r.email && !this.isEmail(val)) {
                    FY.toast.show(r.message || 'Invalid email format', 'warning');
                    if (el) el.focus();
                    return false;
                }
                if (r.phone && !this.isPhone(val)) {
                    FY.toast.show(r.message || 'Invalid phone format', 'warning');
                    if (el) el.focus();
                    return false;
                }
                if (r.minLength && !this.isMinLength(val, r.minLength)) {
                    FY.toast.show(r.message || 'Minimum ' + r.minLength + ' characters required', 'warning');
                    if (el) el.focus();
                    return false;
                }
            }
            return true;
        },
        shake: function(elId) {
            var el = document.getElementById(elId);
            if (!el) return;
            el.style.transition = 'none';
            el.style.borderColor = '#ef4444';
            el.offsetHeight;
            el.style.transition = 'transform 0.3s ease';
            var count = 0;
            var timer = setInterval(function() {
                el.style.transform = 'translateX(' + (count % 2 === 0 ? -6 : 6) + 'px)';
                count++;
                if (count >= 5) {
                    clearInterval(timer);
                    el.style.transform = '';
                    el.style.borderColor = '';
                }
            }, 50);
        }
    },
    confirm: {
        show: function(title, message, onConfirm, onCancel) {
            if (typeof message === 'function') { onCancel = onConfirm; onConfirm = message; message = title; title = '确认操作'; }
            var overlay = document.createElement('div');
            overlay.id = 'fy-confirm-' + Date.now();
            overlay.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.7);z-index:99998;display:flex;align-items:center;justify-content:center;padding:20px;';
            overlay.innerHTML = '<div style="background:rgba(20,20,30,0.97);border-radius:16px;padding:24px;min-width:340px;max-width:90vw;border:1px solid rgba(255,215,0,0.3);box-shadow:0 25px 60px rgba(0,0,0,0.5);"><div style="font-size:17px;font-weight:700;color:#ffd700;margin-bottom:12px;">' + title + '</div><div style="color:rgba(255,255,255,0.8);margin-bottom:24px;line-height:1.7;font-size:14px;white-space:pre-line;">' + message + '</div><div style="display:flex;justify-content:flex-end;gap:10px;"><button id="fy-c-cancel" style="padding:9px 20px;border-radius:8px;border:1px solid rgba(255,255,255,0.15);background:transparent;color:rgba(255,255,255,0.7);font-size:13px;cursor:pointer;">取消</button><button id="fy-c-ok" style="padding:9px 20px;border-radius:8px;border:none;background:linear-gradient(135deg,#ffd700,#ffaa00);color:#000;font-size:13px;font-weight:600;cursor:pointer;">确定</button></div></div>';
            document.body.appendChild(overlay);
            document.body.style.overflow = 'hidden';
            document.getElementById('fy-c-ok').addEventListener('click', function() {
                document.body.removeChild(overlay);
                document.body.style.overflow = '';
                if (onConfirm) onConfirm();
            });
            document.getElementById('fy-c-cancel').addEventListener('click', function() {
                document.body.removeChild(overlay);
                document.body.style.overflow = '';
                if (onCancel) onCancel();
            });
            overlay.addEventListener('click', function(e) {
                if (e.target === overlay) {
                    document.body.removeChild(overlay);
                    document.body.style.overflow = '';
                    if (onCancel) onCancel();
                }
            });
        }
    },
    modal: {
        open: function(modalId) { openModal(modalId); },
        close: function(modalId) { closeModal(modalId); }
    },
    page: {
        goTo: function(url) { if (url) window.location.href = url; }
    },
    utils: {
        formatDate: function(date, fmt) {
            var d = new Date(date);
            var y = d.getFullYear(), m = String(d.getMonth()+1).padStart(2,'0'), day = String(d.getDate()).padStart(2,'0');
            var h = String(d.getHours()).padStart(2,'0'), min = String(d.getMinutes()).padStart(2,'0');
            return (fmt || 'YYYY-MM-DD HH:mm').replace('YYYY',y).replace('MM',m).replace('DD',day).replace('HH',h).replace('mm',min);
        },
        formatMoney: function(amount) {
            return '$' + Number(amount).toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2});
        }
    },
    cart: {
        add: function(productId, qty, productData) {
            addToCart(productId, qty, productData);
        },
        remove: function(productId) {
            removeFromCart(productId);
            FY.toast.show('已从购物车移除', 'success');
        },
        update: function(productId, qty) {
            let cart = getCartItems();
            const index = cart.findIndex(item => item.productId === productId);
            if (index >= 0) {
                if (qty <= 0) {
                    FY.cart.remove(productId);
                    return;
                }
                cart[index].quantity = qty;
                localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
                updateCartBadge();
            }
        },
        getCount: function() {
            return getCartCount();
        },
        getItems: function() {
            return getCartItems();
        },
        getTotal: function() {
            const cart = getCartItems();
            return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        },
        clear: function() {
            clearCart();
            FY.toast.show('购物车已清空', 'info');
        },
        hasItem: function(productId) {
            const cart = getCartItems();
            return cart.some(item => item.productId === productId);
        }
    },
    i18n: {
        _lang: '',
        _dictionaries: {
            en: {
                cart_added: 'Added to cart',
                cart_removed: 'Removed from cart',
                cart_cleared: 'Cart cleared',
                fav_added: 'Added to favorites',
                fav_removed: 'Removed from favorites',
                submit_ok: 'Submit',
                submit_cancel: 'Cancel',
                loading: 'Loading...',
                no_data: 'No data',
                search_placeholder: 'Search games, gift cards, memberships...',
                search_history: 'Search History',
                search_clear_history: 'Clear',
                search_hot: 'Hot Searches',
                search_no_result: 'No results found',
                network_error: 'Network error, please retry',
                operation_success: 'Operation successful',
                operation_failed: 'Operation failed',
                confirm_title: 'Confirm',
                confirm_delete: 'Confirm delete?',
                confirm_logout: 'Confirm logout?',
                back: 'Back',
                more: 'More',
                all: 'All',
                save: 'Save',
                delete: 'Delete',
                edit: 'Edit',
                copy: 'Copy',
                copied: 'Copied'
            },
            zh: {
                cart_added: '已添加到购物车',
                cart_removed: '已从购物车移除',
                cart_cleared: '购物车已清空',
                fav_added: '已收藏',
                fav_removed: '已取消收藏',
                submit_ok: '确定',
                submit_cancel: '取消',
                loading: '加载中...',
                no_data: '暂无数据',
                search_placeholder: '搜索游戏、礼品卡、会员...',
                search_history: '搜索历史',
                search_clear_history: '清除',
                search_hot: '热门搜索',
                search_no_result: '未找到相关结果',
                network_error: '网络异常，请重试',
                operation_success: '操作成功',
                operation_failed: '操作失败',
                confirm_title: '确认操作',
                confirm_delete: '确定删除吗？',
                confirm_logout: '确定退出登录吗？',
                back: '返回',
                more: '更多',
                all: '全部',
                save: '保存',
                delete: '删除',
                edit: '编辑',
                copy: '复制',
                copied: '已复制'
            }
        },
        init: function() {
            var saved = localStorage.getItem('fulomax_language') || 'zh';
            this._lang = saved;
            this.apply(saved);
        },
        set: function(lang) {
            this._lang = lang;
            localStorage.setItem('fulomax_language', lang);
            this.apply(lang);
        },
        getCurrent: function() {
            return this._lang || localStorage.getItem('fulomax_language') || 'zh';
        },
        isZh: function() {
            var l = this.getCurrent();
            return l === 'zh' || l === 'zh-hk' || l === 'zh-tw';
        },
        get: function(key) {
            var l = this.isZh() ? 'zh' : 'en';
            if (!this._dictionaries[l]) return key;
            return this._dictionaries[l][key] || key;
        },
        apply: function(lang) {
            var langMap = { zh: 'zh', 'zh-hk': 'zh', 'zh-tw': 'zh', en: 'en', ja: 'en', ko: 'en', id: 'en', ms: 'en', tl: 'en', th: 'en', vi: 'en' };
            var attr = 'data-lang-' + (langMap[lang] || 'en');
            document.querySelectorAll('[' + attr + ']').forEach(function(el) {
                var text = el.getAttribute(attr);
                if (!text) return;
                if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                    el.placeholder = text;
                } else {
                    el.innerHTML = text;
                }
            });
            this._lang = lang;
            localStorage.setItem('fulomax_language', lang);
        },
        translatePage: function() {
            var lang = this.getCurrent();
            this.apply(lang);
        }
    },
    search: {
        _historyKey: 'fulomax_search_history',
        addHistory: function(query) {
            if (!query || !query.trim()) return;
            var q = query.trim();
            var history = this.getHistory();
            history = history.filter(function(h) { return h !== q; });
            history.unshift(q);
            if (history.length > 10) history = history.slice(0, 10);
            localStorage.setItem(this._historyKey, JSON.stringify(history));
        },
        getHistory: function() {
            try {
                return JSON.parse(localStorage.getItem(this._historyKey) || '[]');
            } catch(e) { return []; }
        },
        clearHistory: function() {
            localStorage.removeItem(this._historyKey);
        },
        getSuggestions: function(query) {
            var hotSearches = [
                { zh: 'Mobile Legends', en: 'Mobile Legends' },
                { zh: 'PUBG UC', en: 'PUBG UC' },
                { zh: 'Netflix 会员', en: 'Netflix Membership' },
                { zh: 'Genshin Impact', en: 'Genshin Impact' },
                { zh: 'Steam 充值卡', en: 'Steam Gift Card' },
                { zh: 'Google Play', en: 'Google Play' },
                { zh: 'Spotify', en: 'Spotify' },
                { zh: 'Free Fire', en: 'Free Fire' }
            ];
            if (!query || !query.trim()) return hotSearches;
            var q = query.trim().toLowerCase();
            return hotSearches.filter(function(s) {
                return s.zh.toLowerCase().indexOf(q) >= 0 || s.en.toLowerCase().indexOf(q) >= 0;
            });
        }
    }
};

function goTo(url) { FY.page.goTo(url); }

function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
        modal.classList.remove('show');
        document.body.style.overflow = '';
    }
}

function switchTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(el => el.style.display = 'none');
    document.querySelectorAll('.tab-item').forEach(el => el.classList.remove('active'));
    const tabEl = document.getElementById(tabId);
    if (tabEl) tabEl.style.display = 'block';
    event?.target?.classList.add('active');
}

var CART_STORAGE_KEY = 'fulomax_cart';

function addToCart(productId, qty, productData) {
    let cart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]');

    if (productData) {
        const existingIndex = cart.findIndex(item => item.productId === productId);

        if (existingIndex >= 0) {
            cart[existingIndex].quantity += (qty || 1);
            cart[existingIndex].addedAt = Date.now();
        } else {
            cart.push({
                productId: productId,
                spuCode: productData.spuCode || '',
                skuCode: productData.skuCode || '',
                name: productData.name || productData.nameEn || 'Unknown Product',
                nameZh: productData.nameZh || productData.name || '',
                price: productData.price || 0,
                quantity: qty || 1,
                category: productData.category || '',
                game: productData.game || '',
                addedAt: Date.now(),
                image: productData.image || '',
                stock: productData.stock !== undefined ? productData.stock : undefined,
                status: productData.status || undefined
            });
        }
    } else {
        const existingIndex = cart.findIndex(item => item.productId === productId);
        if (existingIndex >= 0) {
            cart[existingIndex].quantity += (qty || 1);
        } else {
            cart.push({
                productId: productId,
                spuCode: '',
                skuCode: '',
                name: 'Product',
                nameZh: '',
                price: 0,
                quantity: qty || 1,
                category: '',
                game: '',
                addedAt: Date.now(),
                image: ''
            });
        }
    }

    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    updateCartBadge();
    showToast('Added to cart', 'success');
    console.log('[addToCart] Cart updated:', cart);
}

function getCartItems() {
    return JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]');
}

function getCartCount() {
    const cart = getCartItems();
    return cart.reduce((sum, item) => sum + (item.quantity || 0), 0);
}

function removeFromCart(productId) {
    let cart = getCartItems();
    cart = cart.filter(item => item.productId !== productId);
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    updateCartBadge();
}

function clearCart() {
    localStorage.removeItem(CART_STORAGE_KEY);
    updateCartBadge();
}

function updateCartBadge() {
    const count = getCartCount();
    document.querySelectorAll('.cart-badge').forEach(badge => {
        badge.textContent = count;
    });
}

function submitForm(formId, callback) {
    const form = document.getElementById(formId);
    if (!form) {
        console.warn('[submitForm] Form not found:', formId);
        return false;
    }

    const formData = new FormData(form);
    const data = {};
    let isValid = true;

    formData.forEach((value, key) => {
        data[key] = value;
        if (!value && form.querySelector(`[name="${key}"]`)?.hasAttribute('required')) {
            isValid = false;
            showFieldError(key, 'This field is required');
        }
    });

    if (!isValid) {
        showToast('Please fill in all required fields', 'error');
        return false;
    }

    console.log('[submitForm] Form submitted:', formId, data);

    if (typeof callback === 'function') {
        callback(data);
    }

    return data;
}

function showFieldError(fieldName, message) {
    const field = document.querySelector(`[name="${fieldName}"]`);
    const errorEl = document.getElementById(`${fieldName}Error`);
    if (field) field.style.borderColor = '#ff4444';
    if (errorEl) errorEl.textContent = message;
}

function clearFieldError(fieldName) {
    const field = document.querySelector(`[name="${fieldName}"]`);
    const errorEl = document.getElementById(`${fieldName}Error`);
    if (field) field.style.borderColor = '';
    if (errorEl) errorEl.textContent = '';
}

function showToast(message, type) {
    type = type || 'info';
    const container = document.getElementById('toastContainer');

    const toast = document.createElement('div');
    toast.className = 'toast toast-' + type;
    toast.textContent = message;

    const colorMap = {
        success: { bg: 'rgba(16,185,129,0.95)', border: '#10B981', text: '#ffffff' },
        error: { bg: 'rgba(244,63,94,0.95)', border: '#F43F5E', text: '#ffffff' },
        warning: { bg: 'rgba(245,158,11,0.95)', border: '#F59E0B', text: '#000000' },
        info: { bg: 'rgba(37,99,235,0.95)', border: '#2563EB', text: '#ffffff' }
    };
    const colors = colorMap[type] || colorMap.info;

    toast.style.cssText =
        'padding:12px 24px;border-radius:10px;background:' + colors.bg +
        ';color:' + colors.text + ';border:1px solid ' + colors.border +
        ';font-size:14px;font-weight:500;box-shadow:0 4px 16px rgba(0,0,0,0.3)' +
        ';z-index:99999;animation:toastSlideIn 0.3s ease;max-width:360px' +
        ';white-space:nowrap;text-overflow:ellipsis;overflow:hidden;';

    if (container) {
        container.appendChild(toast);
    } else {
        toast.style.cssText += 'position:fixed;top:80px;left:50%;transform:translateX(-50%);';
        document.body.appendChild(toast);
    }

    setTimeout(function() {
        toast.style.animation = 'toastFadeOut 0.25s ease forwards';
        setTimeout(function() { toast.remove(); }, 250);
    }, 2500);
}

document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal').forEach(function(modal) {
            if (modal.style.display === 'flex') {
                modal.style.display = 'none';
                document.body.style.overflow = '';
            }
        });
        document.querySelectorAll('.modal-overlay.active').forEach(function(overlay) {
            overlay.classList.remove('active');
            overlay.style.opacity = '';
            overlay.style.visibility = '';
            document.body.style.overflow = '';
        });
        var confirmDialog = document.querySelector('[id^="fy-confirm-"]');
        if (confirmDialog) {
            document.body.removeChild(confirmDialog);
            document.body.style.overflow = '';
        }
    }
});

document.addEventListener('DOMContentLoaded', function() {
    updateCartBadge();
    FY.i18n.init();

    if (!document.getElementById('fulomax-toast-styles')) {
        var style = document.createElement('style');
        style.id = 'fulomax-toast-styles';
        style.textContent =
            '@keyframes toastSlideIn{from{opacity:0;transform:translateY(-12px)}to{opacity:1;transform:translateY(0)}}' +
            '@keyframes toastFadeOut{from{opacity:1;transform:translateY(0)}to{opacity:0;transform:translateY(-8px)}}' +
            '@keyframes fyConfirmIn{from{transform:scale(0.95);opacity:0}to{transform:scale(1);opacity:1}}' +
            '@keyframes pageFadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}' +
            '@keyframes slideUp{from{transform:translateY(100%)}to{transform:translateY(0)}}' +
            '@keyframes ripple{to{transform:scale(4);opacity:0}}';
        document.head.appendChild(style);
    }
});

FY.lazyBg = {
    init: function(selector) {
        selector = selector || '.product-img, .main-image, .thumb, .related-img, .cart-item-img';
        var els = document.querySelectorAll(selector);
        if (!els.length || !('IntersectionObserver' in window)) {
            els.forEach(function(e) { e.classList.add('loaded'); });
            return;
        }
        els.forEach(function(el) {
            var s = el.getAttribute('style') || '', m = s.match(/background-image:\s*url\(['"]?([^'")]+)['"]?\)/);
            if (m && m[1]) { el.setAttribute('data-bg-src', m[1]); el.removeAttribute('style'); el.classList.add('lazy-bg'); }
            else { el.classList.add('loaded'); }
        });
        var obs = new IntersectionObserver(function(entries) {
            entries.forEach(function(entry) {
                if (entry.isIntersecting) {
                    var el = entry.target, src = el.getAttribute('data-bg-src');
                    if (src) {
                        var img = new Image();
                        img.onload = function() { el.style.backgroundImage = "url('" + src + "')"; el.classList.add('loaded'); el.classList.remove('bg-failed'); el.removeAttribute('data-bg-src'); };
                        img.onerror = function() { el.classList.add('loaded', 'bg-fallback'); el.removeAttribute('data-bg-src'); };
                        img.src = src;
                    }
                    obs.unobserve(el);
                }
            });
        }, { rootMargin: '120px', threshold: 0.01 });
        document.querySelectorAll('.lazy-bg').forEach(function(el) { obs.observe(el); });
    },
    injectCSS: function() {
        if (document.getElementById('fy-lazy-bg-css')) return;
        var css = '.lazy-bg{background-color:rgba(128,128,128,0.1);background-image:none!important;position:relative;overflow:hidden}' +
            '.lazy-bg::before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,0.04),transparent);animation:lazyShimmer 1.8s infinite}' +
            '@keyframes lazyShimmer{0%{transform:translateX(-100%)}100%{transform:translateX(100%)}}' +
            '.lazy-bg.loaded{background-size:cover!important;background-position:center!important;background-repeat:no-repeat!important}' +
            '.lazy-bg.loaded::before{display:none}' +
            '.lazy-bg.bg-fallback,.lazy-bg.bg-fallback::before{opacity:1}.lazy-bg.bg-fallback::after{opacity:0.7}';
        var style = document.createElement('style');
        style.id = 'fy-lazy-bg-css';
        style.textContent = css;
        document.head.appendChild(style);
    }
};
FY.lazyBg.injectCSS();
