/**
 * FuloMax Consumer Performance Toolkit v1.0
 * 
 * 功能：
 * 1. 图片懒加载（Intersection Observer API）
 * 2. 关键CSS内联优化
 * 3. 资源预加载提示
 * 4. 性能监控
 */

(function() {
    'use strict';

    // ========== 1. 图片懒加载 ==========
    class LazyLoader {
        constructor(options = {}) {
            this.selector = options.selector || 'img[data-src], img[loading="lazy"]';
            this.rootMargin = options.rootMargin || '200px 0px';
            this.threshold = options.threshold || 0.01;
            this.placeholder = options.placeholder || this.generatePlaceholder();
            
            this.init();
        }

        generatePlaceholder() {
            // 消费端暗色主题的占位符（SVG data URI）
            return 'data:image/svg+xml,' + encodeURIComponent(`
                <svg xmlns="http://www.w3.org/2000/svg" width="1" height="1">
                    <rect fill="rgba(255,255,255,0.03)" width="1" height="1"/>
                </svg>
            `);
        }

        init() {
            if (!('IntersectionObserver' in window)) {
                // 降级：直接加载所有图片
                this.loadAllImages();
                return;
            }

            const observer = new IntersectionObserver((entries, obs) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        this.loadImage(entry.target);
                        obs.unobserve(entry.target);
                    }
                });
            }, {
                rootMargin: this.rootMargin,
                threshold: this.threshold
            });

            // 延迟执行，确保DOM ready
            requestAnimationFrame(() => {
                document.querySelectorAll(this.selector).forEach(img => {
                    if (img.hasAttribute('data-src')) {
                        img.setAttribute('src', this.placeholder);
                        observer.observe(img);
                    }
                });
            });
        }

        loadImage(img) {
            const src = img.getAttribute('data-src');
            const srcset = img.getAttribute('data-srcset');
            
            if (!src) return;

            // 渐入效果
            img.style.opacity = '0';
            img.style.transition = 'opacity 0.3s ease-in';

            img.onload = () => {
                img.style.opacity = '1';
                img.removeAttribute('data-src');
                if (srcset) {
                    img.srcset = srcset;
                    img.removeAttribute('data-srcset');
                }
            };

            img.onerror = () => {
                console.warn(`[LazyLoad] 图片加载失败: ${src}`);
                img.style.opacity = '1';
                img.alt = img.alt || '图片加载失败';
            };

            img.src = src;
        }

        loadAllImages() {
            document.querySelectorAll('img[data-src]').forEach(img => {
                img.src = img.getAttribute('data-src');
                img.removeAttribute('data-src');
            });
        }
    }

    // ========== 2. 关键CSS内联 ==========
    class CriticalCSS {
        constructor() {
            this.criticalStyles = `
                /* 关键渲染路径CSS - 消费端 */
                *{margin:0;padding:0;box-sizing:border-box}
                body{
                    font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;
                    background:#0a0a0f;
                    color:#fff;
                    min-height:100vh;
                    opacity:0; /* 防止FOUC */
                }
                body.loaded{opacity:1;transition:opacity 0.3s}
                
                /* Header骨架 */
                .header{
                    background:linear-gradient(180deg,rgba(10,10,15,1) 0%,rgba(15,15,25,1) 100%);
                    padding:12px 20px;
                    position:sticky;
                    top:0;
                    z-index:100;
                    border-bottom:1px solid rgba(255,255,255,0.05);
                }
                
                /* Loading状态 */
                .lazy-loading{
                    background:linear-gradient(90deg,
                        rgba(255,255,255,0.03) 25%,
                        rgba(255,255,255,0.08) 50%,
                        rgba(255,255,255,0.03) 75%
                    );
                    background-size:200% 100%;
                    animation:shimmer 1.5s infinite;
                }
                @keyframes shimmer{
                    0%{background-position:200% 0}
                    100%{background-position:-200% 0}
                }
            `;
            
            this.injectCriticalCSS();
        }

        injectCriticalCSS() {
            const style = document.createElement('style');
            style.id = 'critical-css';
            style.textContent = this.criticalStyles;
            
            // 在第一个style/link之前插入
            const firstStyle = document.querySelector('style, link[rel="stylesheet"]');
            if (firstStyle) {
                firstStyle.parentNode.insertBefore(style, firstStyle);
            } else {
                document.head.insertBefore(style, document.head.firstChild);
            }
        }
    }

    // ========== 3. 资源预加载提示 ==========
    class ResourcePrefetcher {
        constructor() {
            this.prefetchLinks();
            this.preconnectCDNs();
        }

        prefetchLinks() {
            // 预取下一页可能需要的资源
            const importantPages = [
                'products.html',
                'orders.html',
                'profile.html',
                'login.html'
            ];

            if ('connection' in navigator && navigator.connection.saveData) {
                return; // 节省数据模式，不预取
            }

            importantPages.forEach(page => {
                const link = document.createElement('link');
                link.rel = 'prefetch';
                link.href = page;
                document.head.appendChild(link);
            });
        }

        preconnectCDNs() {
            // 预连接外部CDN
            const cdns = [
                'https://cdnjs.cloudflare.com',
                'https://fonts.googleapis.com',
                'https://fonts.gstatic.com'
            ];

            cdns.forEach(cdn => {
                const link = document.createElement('link');
                link.rel = 'preconnect';
                link.href = cdn;
                link.crossOrigin = 'anonymous';
                document.head.appendChild(link);
            });
        }
    }

    // ========== 4. 性能监控 ==========
    class PerformanceMonitor {
        constructor() {
            this.metrics = {};
            this.init();
        }

        init() {
            if ('PerformanceObserver' in window) {
                // 监控LCP
                try {
                    const lcpObserver = new PerformanceObserver((list) => {
                        const entries = list.getEntries();
                        const lastEntry = entries[entries.length - 1];
                        this.metrics.LCP = lastEntry.startTime;
                        console.log(`[Perf] LCP: ${this.metrics.LCP.toFixed(0)}ms`);
                    });
                    lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });
                } catch(e) {}

                // 监控CLS
                try {
                    let clsValue = 0;
                    const clsObserver = new PerformanceObserver((list) => {
                        for (const entry of list.getEntries()) {
                            if (!entry.hadRecentInput) {
                                clsValue += entry.value;
                            }
                        }
                        this.metrics.CLS = clsValue;
                        console.log(`[Perf] CLS: ${this.metrics.CLS.toFixed(4)}`);
                    });
                    clsObserver.observe({ type: 'layout-shift', buffered: true });
                } catch(e) {}
            }

            // 页面加载完成标记
            window.addEventListener('load', () => {
                document.body.classList.add('loaded');
                this.metrics.pageLoad = performance.now();
                console.log(`[Perf] 页面加载完成: ${this.metrics.pageLoad.toFixed(0)}ms`);
            });
        }

        getMetrics() {
            return { ...this.metrics };
        }
    }

    // ========== 初始化 ==========
    function init() {
        // 注入关键CSS（立即执行）
        new CriticalCSS();

        // DOM Ready后初始化其他功能
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                new LazyLoader();
                new ResourcePrefetcher();
                window.FuloMaxPerf = new PerformanceMonitor();
            });
        } else {
            new LazyLoader();
            new ResourcePrefetcher();
            window.FuloMaxPerf = new PerformanceMonitor();
        }

        console.log('[FuloMax Perf] 性能工具包已加载 ✅');
    }

    // 启动
    init();

})();
