/**
 * FuloMax 全局体验增强脚本 v2026.04
 * 提供统一的交互体验、动画效果和性能优化
 */

(function() {
    'use strict';

    // ============================================
    // 1. 页面加载优化
    // ============================================
    
    const PageLoader = {
        init() {
            this.showLoading();
            window.addEventListener('load', () => this.hideLoading());
        },
        
        showLoading() {
            if (document.readyState === 'loading') {
                const loader = document.createElement('div');
                loader.id = 'page-loader';
                loader.innerHTML = `
                    <style>
                        #page-loader {
                            position: fixed;
                            top: 0; left: 0; right: 0; bottom: 0;
                            background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            z-index: 99999;
                            transition: opacity 0.4s ease, visibility 0.4s ease;
                        }
                        .loader-content {
                            text-align: center;
                        }
                        .loader-spinner {
                            width: 48px;
                            height: 48px;
                            border: 4px solid #e2e8f0;
                            border-top-color: #0ea5e9;
                            border-radius: 50%;
                            animation: spin 1s linear infinite;
                            margin: 0 auto 16px;
                        }
                        @keyframes spin {
                            to { transform: rotate(360deg); }
                        }
                        .loader-text {
                            color: #64748b;
                            font-size: 14px;
                            font-weight: 500;
                            letter-spacing: 0.5px;
                        }
                    </style>
                    <div class="loader-content">
                        <div class="loader-spinner"></div>
                        <div class="loader-text">FuloMax 加载中...</div>
                    </div>
                `;
                document.body.appendChild(loader);
            }
        },
        
        hideLoading() {
            const loader = document.getElementById('page-loader');
            if (loader) {
                loader.style.opacity = '0';
                loader.style.visibility = 'hidden';
                setTimeout(() => loader.remove(), 400);
            }
            
            // 触发入场动画
            this.animatePageEntry();
        },
        
        animatePageEntry() {
            const mainContent = document.querySelector('.main-content');
            if (mainContent) {
                mainContent.style.opacity = '0';
                mainContent.style.transform = 'translateY(20px)';
                
                requestAnimationFrame(() => {
                    mainContent.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
                    mainContent.style.opacity = '1';
                    mainContent.style.transform = 'translateY(0)';
                });
            }

            // 为卡片添加交错动画
            this.animateCards();
        },

        // 卡片交错动画
        animateCards() {
            const cards = document.querySelectorAll('.report-card, .chart-card, .kpi-card, .card-hover-enhanced');
            cards.forEach((card, index) => {
                card.style.opacity = '0';
                card.style.transform = 'translateY(30px)';
                
                setTimeout(() => {
                    card.style.transition = 'opacity 0.5s cubic-bezier(0.4, 0, 0.2, 1), transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0)';
                }, 100 + (index * 80));
            });
        }
    };

    // ============================================
    // 2. 滚动动画系统
    // ============================================
    
    const ScrollAnimator = {
        init() {
            this.elements = [];
            this.observer = null;
            this.setupObserver();
            this.observeElements();
        },
        
        setupObserver() {
            const options = {
                root: null,
                rootMargin: '0px 0px -80px 0px',
                threshold: [0, 0.1, 0.25]
            };
            
            this.observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('animate-visible');
                        
                        // 如果只需要触发一次，可以取消观察
                        // this.observer.unobserve(entry.target);
                    } else {
                        entry.target.classList.remove('animate-visible');
                    }
                });
            }, options);
        },
        
        observeElements() {
            // 自动观察带有特定属性的元素
            const animatedElements = document.querySelectorAll('[data-animate]');
            animatedElements.forEach(el => {
                el.classList.add('animate-element');
                this.elements.push(el);
                this.observer.observe(el);
            });
        }
    };

    // ============================================
    // 3. 交互反馈系统
    // ============================================
    
    const InteractionFeedback = {
        init() {
            this.setupButtonEffects();
            this.setupLinkEffects();
            this.setupFormEffects();
            this.setupTableEffects();
        },
        
        setupButtonEffects() {
            document.addEventListener('click', (e) => {
                const btn = e.target.closest('.btn, button, [role="button"]');
                if (!btn) return;

                // 波纹效果
                this.createRipple(e, btn);

                // 点击反馈
                btn.style.transform = 'scale(0.97)';
                setTimeout(() => {
                    btn.style.transform = '';
                }, 150);
            });
        },
        
        createRipple(event, element) {
            if (!element.classList.contains('btn-ripple')) return;

            const ripple = document.createElement('span');
            ripple.className = 'ripple-effect';
            
            const rect = element.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = event.clientX - rect.left - size / 2;
            const y = event.clientY - rect.top - size / 2;
            
            ripple.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                left: ${x}px;
                top: ${y}px;
                background: rgba(255, 255, 255, 0.4);
                border-radius: 50%;
                transform: scale(0);
                animation: ripple-animation 0.6s ease-out;
                pointer-events: none;
            `;
            
            element.appendChild(ripple);
            setTimeout(() => ripple.remove(), 600);
        },
        
        setupLinkEffects() {
            document.querySelectorAll('a[href]').forEach(link => {
                link.addEventListener('mouseenter', function() {
                    this.style.transition = 'color 0.2s ease';
                });
            });
        },
        
        setupFormEffects() {
            // 输入框聚焦动画
            const inputs = document.querySelectorAll('input, select, textarea');
            inputs.forEach(input => {
                input.addEventListener('focus', function() {
                    this.parentElement?.classList.add('input-focused');
                });
                
                input.addEventListener('blur', function() {
                    this.parentElement?.classList.remove('input-focused');
                });
            });

            // 表单验证视觉反馈
            const forms = document.querySelectorAll('form');
            forms.forEach(form => {
                form.addEventListener('submit', (e) => {
                    e.preventDefault();
                    
                    const submitBtn = form.querySelector('[type="submit"], .btn-primary');
                    if (submitBtn) {
                        submitBtn.disabled = true;
                        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 处理中...';
                        
                        setTimeout(() => {
                            submitBtn.disabled = false;
                            submitBtn.innerHTML = '<i class="fas fa-check"></i> 完成';
                            
                            setTimeout(() => {
                                submitBtn.innerHTML = submitBtn.dataset.original || '提交';
                            }, 2000);
                        }, 1500);
                    }
                });
            });
        },
        
        setupTableEffects() {
            const tables = document.querySelectorAll('table');
            tables.forEach(table => {
                table.querySelectorAll('tbody tr').forEach(row => {
                    row.addEventListener('mouseenter', function() {
                        this.style.transition = 'background-color 0.15s ease';
                    });
                });
            });
        }
    };

    // ============================================
    // 4. 性能优化工具
    // ============================================
    
    const PerformanceOptimizer = {
        init() {
            this.throttleScroll();
            this.lazyLoadImages();
            this.debounceResize();
        },
        
        throttleScroll() {
            let ticking = false;
            
            window.addEventListener('scroll', () => {
                if (!ticking) {
                    requestAnimationFrame(() => {
                        this.handleScroll();
                        ticking = false;
                    });
                    ticking = true;
                }
            });
        },
        
        handleScroll() {
            const scrollY = window.scrollY;
            
            // 返回顶部按钮显示/隐藏
            const backToTop = document.getElementById('back-to-top');
            if (backToTop) {
                backToTop.style.display = scrollY > 300 ? 'flex' : 'none';
            }
            
            // 固定表头（如果需要）
            this.handleStickyHeaders(scrollY);
        },
        
        handleStickyHeaders(scrollY) {
            const headers = document.querySelectorAll('[data-sticky-header]');
            headers.forEach(header => {
                const offset = header.offsetTop;
                if (scrollY >= offset) {
                    header.classList.add('is-sticky');
                } else {
                    header.classList.remove('is-sticky');
                }
            });
        },
        
        lazyLoadImages() {
            if ('IntersectionObserver' in window) {
                const imageObserver = new IntersectionObserver((entries) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            const img = entry.target;
                            img.src = img.dataset.src || img.src;
                            img.classList.add('loaded');
                            imageObserver.unobserve(img);
                        }
                    });
                });
                
                document.querySelectorAll('img[data-src]').forEach(img => {
                    imageObserver.observe(img);
                });
            }
        },
        
        debounceResize() {
            let resizeTimer;
            window.addEventListener('resize', () => {
                clearTimeout(resizeTimer);
                resizeTimer = setTimeout(() => {
                    this.handleResize();
                }, 250);
            });
        },
        
        handleResize() {
            // 响应式布局调整
            const width = window.innerWidth;
            
            // 移动端侧边栏处理
            const sidebar = document.getElementById('sidebar');
            if (sidebar && width <= 768) {
                sidebar.classList.remove('open');
            }
        }
    };

    // ============================================
    // 5. 工具函数库
    // ============================================

    var Utils = window.Utils || {
        // 防抖函数
        debounce(func, wait = 300) {
            let timeout;
            return function executedFunction(...args) {
                const later = () => {
                    clearTimeout(timeout);
                    func(...args);
                };
                clearTimeout(timeout);
                timeout = setTimeout(later, wait);
            };
        },

        // 节流函数
        throttle(func, limit = 100) {
            let inThrottle;
            return function(...args) {
                if (!inThrottle) {
                    func.apply(this, args);
                    inThrottle = true;
                    setTimeout(() => inThrottle = false, limit);
                }
            };
        },

        // 数字格式化
        formatNumber(num, decimals = 2) {
            return new Intl.NumberFormat('zh-CN', {
                minimumFractionDigits: decimals,
                maximumFractionDigits: decimals
            }).format(num);
        },

        // 货币格式化
        formatCurrency(amount, currency = 'CNY') {
            return new Intl.NumberFormat('zh-CN', {
                style: 'currency',
                currency: currency
            }).format(amount);
        },

        // 日期格式化
        formatDate(date, format = 'YYYY-MM-DD HH:mm:ss') {
            const d = new Date(date);
            const map = {
                YYYY: d.getFullYear(),
                MM: String(d.getMonth() + 1).padStart(2, '0'),
                DD: String(d.getDate()).padStart(2, '0'),
                HH: String(d.getHours()).padStart(2, '0'),
                mm: String(d.getMinutes()).padStart(2, '0'),
                ss: String(d.getSeconds()).padStart(2, '0')
            };
            return format.replace(/YYYY|MM|DD|HH|mm|ss/g, matched => map[matched]);
        },

        // 显示通知消息
        showNotification(message, type = 'info', duration = 3000) {
            const notification = document.createElement('div');
            notification.className = `notification notification-${type}`;
            
            const icons = {
                success: 'fa-check-circle',
                error: 'fa-exclamation-circle',
                warning: 'fa-exclamation-triangle',
                info: 'fa-info-circle'
            };
            
            notification.innerHTML = `
                <i class="fas ${icons[type] || icons.info}"></i>
                <span>${message}</span>
                <button onclick="this.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            `;
            
            // 样式
            Object.assign(notification.style, {
                position: 'fixed',
                top: '20px',
                right: '20px',
                padding: '14px 20px',
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                fontSize: '14px',
                fontWeight: '500',
                boxShadow: '0 10px 30px rgba(0,0,0,0.12)',
                zIndex: '99998',
                animation: 'slideInRight 0.4s ease',
                maxWidth: '400px'
            });
            
            // 颜色主题
            const colors = {
                success: { bg: '#dcfce7', color: '#166534', icon: '#22c55e' },
                error: { bg: '#fee2e2', color: '#991b1b', icon: '#ef4444' },
                warning: { bg: '#fef3c7', color: '#92400e', icon: '#f59e0b' },
                info: { bg: '#dbeafe', color: '#1e40af', icon: '#3b82f6' }
            };
            
            const theme = colors[type] || colors.info;
            notification.style.background = theme.bg;
            notification.style.color = theme.color;
            notification.querySelector('i').style.color = theme.icon;
            
            document.body.appendChild(notification);
            
            // 自动消失
            setTimeout(() => {
                notification.style.animation = 'slideOutRight 0.4s ease forwards';
                setTimeout(() => notification.remove(), 400);
            }, duration);
        },

        // 显示加载遮罩
        showLoading(message = '正在处理...') {
            const overlay = document.createElement('div');
            overlay.id = 'loading-overlay';
            overlay.innerHTML = `
                <div style="
                    position: fixed;
                    top: 0; left: 0; right: 0; bottom: 0;
                    background: rgba(0,0,0,0.45);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 99997;
                    backdrop-filter: blur(4px);
                ">
                    <div style="
                        background: white;
                        padding: 36px 48px;
                        border-radius: 16px;
                        text-align: center;
                        box-shadow: 0 20px 60px rgba(0,0,0,0.2);
                        min-width: 280px;
                    ">
                        <div style="
                            width: 44px;
                            height: 44px;
                            border: 4px solid #e2e8f0;
                            border-top-color: #0ea5e9;
                            border-radius: 50%;
                            animation: spin 0.8s linear infinite;
                            margin: 0 auto 16px;
                        "></div>
                        <p style="
                            margin: 0;
                            color: #374151;
                            font-size: 15px;
                            font-weight: 500;
                        ">${message}</p>
                    </div>
                </div>
                <style>
                    @keyframes spin { to { transform: rotate(360deg); } }
                </style>
            `;
            document.body.appendChild(overlay);
        },

        // 隐藏加载遮罩
        hideLoading() {
            const overlay = document.getElementById('loading-overlay');
            if (overlay) {
                overlay.style.opacity = '0';
                setTimeout(() => overlay.remove(), 300);
            }
        },

        // 复制到剪贴板
        async copyToClipboard(text) {
            try {
                await navigator.clipboard.writeText(text);
                this.showNotification('已复制到剪贴板', 'success');
                return true;
            } catch (err) {
                console.error('复制失败:', err);
                this.showNotification('复制失败，请手动复制', 'error');
                return false;
            }
        }
    };

    // ============================================
    // 6. 初始化所有模块
    // ============================================
    
    function initAllModules() {
        PageLoader.init();
        ScrollAnimator.init();
        InteractionFeedback.init();
        PerformanceOptimizer.init();

        // 将工具函数暴露到全局
        window.FuloMaxUtils = Utils;

        // 添加全局样式
        addGlobalStyles();

        console.log('%c✨ FuloMax Experience Enhancement Loaded', 
            'color: #0ea5e9; font-size: 14px; font-weight: bold;');
    }

    function addGlobalStyles() {
        const styles = document.createElement('style');
        styles.textContent = `
            /* 波纹动画 */
            @keyframes ripple-animation {
                to { transform: scale(4); opacity: 0; }
            }
            
            /* 通知动画 */
            @keyframes slideInRight {
                from { transform: translateX(120%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            
            @keyframes slideOutRight {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(120%); opacity: 0; }
            }
            
            /* 动画元素初始状态 */
            .animate-element {
                opacity: 0;
                transform: translateY(30px);
                transition: opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1),
                           transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
            }
            
            .animate-element.animate-visible {
                opacity: 1;
                transform: translateY(0);
            }
            
            /* 输入框聚焦样式 */
            .input-focused label,
            .input-focused .input-label {
                color: #0ea5e9 !important;
                transform: translateY(-2px) scale(0.95);
            }
            
            /* 返回顶部按钮 */
            #back-to-top {
                position: fixed;
                bottom: 32px;
                right: 32px;
                width: 48px;
                height: 48px;
                background: linear-gradient(135deg, #0ea5e9, #2563eb);
                color: white;
                border: none;
                border-radius: 50%;
                cursor: pointer;
                display: none;
                align-items: center;
                justify-content: center;
                font-size: 18px;
                box-shadow: 0 4px 16px rgba(37, 99, 235, 0.35);
                transition: all 0.3s ease;
                z-index: 999;
            }
            
            #back-to-top:hover {
                transform: translateY(-4px);
                box-shadow: 0 8px 24px rgba(37, 99, 235, 0.45);
            }
            
            /* 粘性表头 */
            .is-sticky {
                position: sticky;
                top: 64px;
                z-index: 10;
                box-shadow: 0 4px 12px rgba(0,0,0,0.08);
                background: white;
            }
            
            /* 图片懒加载 */
            img[data-src] {
                opacity: 0;
                transition: opacity 0.4s ease;
            }
            
            img.loaded {
                opacity: 1;
            }
            
            /* 平滑滚动 */
            html {
                scroll-behavior: smooth;
            }
            
            /* 选择文本颜色 */
            ::selection {
                background: rgba(14, 165, 233, 0.2);
                color: inherit;
            }
        `;
        document.head.appendChild(styles);

        // 创建返回顶部按钮
        const backToTopBtn = document.createElement('button');
        backToTopBtn.id = 'back-to-top';
        backToTopBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
        backToTopBtn.title = '返回顶部';
        backToTopBtn.onclick = () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        };
        document.body.appendChild(backToTopBtn);
    }

    // DOM Ready 后初始化
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAllModules);
    } else {
        initAllModules();
    }

})();