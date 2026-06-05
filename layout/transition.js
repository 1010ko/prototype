// 页面跳转平滑过渡效果

// 页面加载完成后执行
window.addEventListener('DOMContentLoaded', function() {
    // 显示页面内容，添加淡入效果
    const content = document.querySelector('.main-content');
    if (content) {
        content.style.opacity = '0';
        content.style.transition = 'opacity 0.5s ease';
        setTimeout(() => {
            content.style.opacity = '1';
        }, 100);
    }
    
    // 为所有导航链接添加点击事件
    const navLinks = document.querySelectorAll('.nav-menu a');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            // 阻止默认跳转
            e.preventDefault();
            const href = this.getAttribute('href');
            
            // 添加淡出效果
            const content = document.querySelector('.main-content');
            if (content) {
                content.style.opacity = '0';
                content.style.transition = 'opacity 0.3s ease';
                
                // 延迟跳转，等待动画完成
                setTimeout(() => {
                    window.location.href = href;
                }, 300);
            } else {
                // 如果没有找到content元素，直接跳转
                window.location.href = href;
            }
        });
    });
    
    // 处理侧边栏子菜单的展开/收起
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        const link = item.querySelector('a');
        if (link) {
            link.addEventListener('click', function(e) {
                // 检查是否有子菜单
                const submenu = item.querySelector('.submenu');
                if (submenu) {
                    // 阻止默认跳转
                    e.preventDefault();
                    // 切换展开/收起状态
                    item.classList.toggle('open');
                }
            });
        }
    });
});

// 页面加载时的处理
window.addEventListener('load', function() {
    // 确保内容完全显示
    const content = document.querySelector('.main-content');
    if (content) {
        content.style.opacity = '1';
    }
});