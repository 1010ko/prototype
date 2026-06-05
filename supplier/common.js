/**
 * FuloMax 通用函数库
 */

// 页面导航
function goTo(url) {
    window.location.href = url;
}

function goToPage(page) {
    window.location.href = page;
}

function nextPage() {
    console.log('Next page');
}

// 模态框操作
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
        document.body.style.overflow = '';
    }
}

// 侧边栏操作
function switchMainSection(sectionId) {
    document.querySelectorAll('.main-section').forEach(el => {
        el.style.display = 'none';
    });
    const target = document.getElementById(sectionId);
    if (target) {
        target.style.display = 'block';
    }
}

// Toast通知
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        background: #1f2937;
        color: #ffffff;
        padding: 12px 24px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// 表单操作
function submitSupplierForm() {
    showToast('表单提交成功', 'success');
}

function viewAllTransfers() {
    showToast('查看全部转账记录');
}

function enableChannel() {
    showToast('渠道已启用', 'success');
}

function resetGlobalConfig() {
    if (confirm('确定要重置全局配置吗？')) {
        showToast('配置已重置', 'success');
    }
}

function viewAlertHistory() {
    showToast('查看告警历史');
}

function editAlertConfig() {
    showToast('编辑告警配置');
}

// 订单操作
function searchOrders() {
    console.log('搜索订单');
}

function filterByStatus(status) {
    console.log('筛选状态:', status);
}

function validateRuleValue(input) {
    console.log('验证规则值:', input.value);
}

// 工具函数
const Utils = {
    debounce: function(fn, delay) {
        let timer = null;
        return function() {
            clearTimeout(timer);
            timer = setTimeout(fn, delay);
        };
    }
};

// ESC关闭模态框（兼容 .modal-overlay 和 .modal）
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay, .modal').forEach(el => {
            if (el.style.display === 'flex') {
                el.style.display = 'none';
                document.body.style.overflow = '';
            }
        });
    }
});

(function loadAnnotationEngine() {
    if (document.querySelector('script[src*="annotation-engine"]')) return;

    var cssLink = document.createElement('link');
    cssLink.rel = 'stylesheet';
    cssLink.href = '../annotation/annotation-engine.css';
    document.head.appendChild(cssLink);

    var scriptEl = document.createElement('script');
    scriptEl.src = '../annotation/annotation-engine.js';
    document.head.appendChild(scriptEl);
})();
