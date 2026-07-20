/**
 * FuloMax 共享交互工具库 v2.1
 * 统一规范 - 全站通用
 * 适用范围: Admin / Distributor / Agent / Supplier
 * 
 * ⚠️ 重要：代码顺序已优化！
 * Toast/ConfirmDialog 必须在 ActionRouter 之前定义
 * Last updated: 2026-05-11
 */

/* ============================================
   1. Toast 提示系统（最先定义 - 其他组件依赖）
   ============================================ */
const Toast = {
    container: null,
    
    init() {
        if (!this.container) {
            this.container = document.createElement('div');
            this.container.className = 'toast-container';
            document.body.appendChild(this.container);
        }
    },
    
    show(message, type = 'info', duration = 3000) {
        this.init();
        
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icons = {
            success: 'fa-check-circle',
            warning: 'fa-exclamation-triangle',
            error: 'fa-times-circle',
            info: 'fa-info-circle'
        };
        
        toast.innerHTML = `
            <i class="fas ${icons[type] || icons.info}"></i>
            <span>${message}</span>
            <button onclick="this.parentElement.remove()" style="margin-left:auto;background:none;border:none;cursor:pointer;color:inherit;">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        this.container.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'slideInRight 0.3s ease reverse';
            setTimeout(() => toast.remove(), 300);
        }, duration);
        
        return toast;
    },
    
    success(message, duration) { return this.show(message, 'success', duration); },
    warning(message, duration) { return this.show(message, 'warning', duration); },
    error(message, duration) { return this.show(message, 'error', duration); },
    info(message, duration) { return this.show(message, 'info', duration); }
};

/* ============================================
   2. 确认对话框系统（第二优先 - ActionRouter依赖）
   ============================================ */
const ConfirmDialog = {
    async show(options = {}) {
        const {
            title = '确认操作',
            message = '您确定要执行此操作吗？',
            confirmText = '确认',
            cancelText = '取消',
            type = 'warning',
            onConfirm = null,
            onCancel = null
        } = options;
        
        return new Promise((resolve) => {
            const overlay = document.createElement('div');
            overlay.className = 'modal-overlay';
            overlay.id = 'confirm-dialog-temp';
            overlay.innerHTML = `
                <div class="modal modal-sm">
                    <div class="modal-header">
                        <h3 class="modal-title">${title}</h3>
                        <button class="modal-close" onclick="document.getElementById('confirm-dialog-temp').remove()">&times;</button>
                    </div>
                    <div class="modal-body">
                        <p style="color: var(--text-secondary); margin: 0;">${message}</p>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-default" id="confirm-cancel">${cancelText}</button>
                        <button class="btn btn-${type === 'danger' ? 'danger' : 'primary'}" id="confirm-ok">${confirmText}</button>
                    </div>
                </div>
            `;
            
            document.body.appendChild(overlay);
            
            requestAnimationFrame(() => {
                overlay.classList.add('show');
                overlay.style.display = 'flex';
            });
            
            document.body.style.overflow = 'hidden';
            
            document.getElementById('confirm-cancel').addEventListener('click', () => {
                overlay.classList.remove('show');
                setTimeout(() => {
                    overlay.remove();
                    document.body.style.overflow = '';
                    if (onCancel) onCancel();
                    resolve(false);
                }, 300);
            });
            
            document.getElementById('confirm-ok').addEventListener('click', () => {
                overlay.classList.remove('show');
                setTimeout(() => {
                    overlay.remove();
                    document.body.style.overflow = '';
                    if (onConfirm) onConfirm();
                    resolve(true);
                }, 300);
            });
            
            // ESC关闭
            const escHandler = (e) => {
                if (e.key === 'Escape') {
                    overlay.classList.remove('show');
                    setTimeout(() => {
                        overlay.remove();
                        document.body.style.overflow = '';
                        if (onCancel) onCancel();
                        resolve(false);
                    }, 300);
                    document.removeEventListener('keydown', escHandler);
                }
            };
            document.addEventListener('keydown', escHandler);
        });
    }
};

async function confirmAction(options) { return await ConfirmDialog.show(options); }

/* ============================================
   3. 弹窗管理系统
   ============================================ */
const Modal = {
    open(modalId) {
        const modal = document.getElementById(modalId);
        if (!modal) {
            console.error(`[Modal] 找不到弹窗: #${modalId}`);
            return false;
        }
        
        modal.classList.add('show');
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
        
        setTimeout(() => {
            const firstInput = modal.querySelector('input, select, textarea, button:not(.modal-close)');
            if (firstInput) firstInput.focus();
        }, 100);
        
        return true;
    },
    
    close(modalId) {
        const modal = document.getElementById(modalId);
        if (!modal) {
            console.error(`[Modal] 找不到弹窗: #${modalId}`);
            return false;
        }
        
        modal.classList.remove('show');
        setTimeout(() => {
            modal.style.display = 'none';
        }, 300);
        
        document.body.style.overflow = '';
        
        return true;
    },
    
    confirm(options) {
        const {
            title = '确认操作',
            message = '您确定要执行此操作吗？',
            confirmText = '确认',
            cancelText = '取消',
            showCancel = true,
            confirmClass = 'btn-primary',
            onConfirm = null,
            onCancel = null
        } = options;
        
        ConfirmDialog.show({
            title,
            message,
            confirmText,
            cancelText,
            type: confirmClass.includes('danger') ? 'danger' : confirmClass.includes('warning') ? 'warning' : 'info',
            onConfirm: () => {
                if (onConfirm) onConfirm();
            },
            onCancel: () => {
                if (onCancel) onCancel();
            }
        });
    },
    
    prompt(options) {
        const {
            title = '请输入',
            message = '请输入内容：',
            placeholder = '',
            defaultValue = '',
            required = false,
            onConfirm = null,
            onCancel = null
        } = options;
        
        return new Promise((resolve) => {
            const overlay = document.createElement('div');
            overlay.className = 'modal-overlay';
            overlay.id = 'prompt-dialog-temp';
            overlay.innerHTML = `
                <div class="modal modal-sm">
                    <div class="modal-header">
                        <h3 class="modal-title">${title}</h3>
                        <button class="modal-close" onclick="closePromptModal()">&times;</button>
                    </div>
                    <div class="modal-body">
                        <p style="color: var(--text-secondary); margin-bottom:12px;">${message}</p>
                        <input type="text" id="promptInputField" class="form-input" placeholder="${placeholder}" value="${defaultValue}">
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-default" id="prompt-cancel">${cancelText || '取消'}</button>
                        <button class="btn btn-primary" id="prompt-ok">${confirmText || '确定'}</button>
                    </div>
                </div>
            `;
            
            document.body.appendChild(overlay);
            
            window.closePromptModal = function() {
                overlay.remove();
                document.body.style.overflow = '';
                if (onCancel) onCancel();
                resolve(null);
            };
            
            requestAnimationFrame(() => {
                overlay.classList.add('show');
                overlay.style.display = 'flex';
                const input = document.getElementById('promptInputField');
                if (input) input.focus();
            });
            
            document.body.style.overflow = 'hidden';
            
            document.getElementById('prompt-cancel').addEventListener('click', window.closePromptModal);
            
            document.getElementById('prompt-ok').addEventListener('click', () => {
                const val = document.getElementById('promptInputField').value;
                if (required && !val.trim()) {
                    Toast.warning('请输入内容');
                    return;
                }
                overlay.remove();
                document.body.style.overflow = '';
                if (onConfirm) onConfirm(val);
                resolve(val);
            });
        });
    },
    
        validateRealtime(input, delay = 300) {
        let timeout;
        const handler = () => {
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                this.validateField(input);
            }, delay);
        };
        input.addEventListener('input', handler);
        input.addEventListener('change', handler);
        return handler;
    },

    initAll() {
        document.querySelectorAll('.modal-overlay').forEach(modal => {
            if (!modal._initBound) {
                modal.addEventListener('click', (e) => {
                    if (e.target === modal) {
                        const id = modal.id || modal.getAttribute('data-modal-id');
                        if (id) this.close(id);
                    }
                });
                modal._initBound = true;
            }
        });
        
        console.log('[Modal] 所有弹窗已初始化');
    }
};

function openModal(modalId) { return Modal.open(modalId); }
function closeModal(modalId) { return Modal.close(modalId); }

/* ============================================
   4. 统一按钮 Action 路由系统
   ✅ 现在可以安全使用 Toast 和 ConfirmDialog
   ============================================ */
const ActionRouter = {
    registry: {},

    register(name, handler) {
        this.registry[name] = handler;
    },

    registerBatch(actions) {
        Object.assign(this.registry, actions);
    },

    dispatch(actionName, element) {
        const handler = this.registry[actionName];
        if (handler) {
            return handler(element);
        }
        console.warn(`[ActionRouter] 未注册的操作: "${actionName}"`, element);
        Toast.show('功能开发中...', 'info', 2000);
        return false;
    },

    init() {
        document.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-action]');
            if (!btn) return;
            if (btn.disabled || btn.classList.contains('disabled')) return;
            e.preventDefault();
            const action = btn.dataset.action;
            this.dispatch(action, btn);
        });
    }
};

ActionRouter.registerBatch({

    'view'(el) {
        const index = parseInt(el.dataset.index || el.dataset.id || '0');
        const target = el.dataset.target || 'detail';
        let modalId = target + 'DetailModal';
        if (!document.getElementById(modalId)) {
            modalId = target + 'Modal';
        }
        if (document.getElementById(modalId)) {
            if (typeof window['fill' + target.charAt(0).toUpperCase() + target.slice(1) + 'Detail'] === 'function') {
                window['fill' + target.charAt(0).toUpperCase() + target.slice(1) + 'Detail'](index);
            }
            Modal.open(modalId);
        } else {
            Toast.show('详情弹窗未找到: ' + target + 'DetailModal/' + target + 'Modal', 'warning');
        }
    },

    'edit'(el) {
        const index = parseInt(el.dataset.index || el.dataset.id || '0');
        const target = el.dataset.target || 'default';
        window.currentEditIndex = index;
        const modalId = target + 'EditModal';
        if (document.getElementById(modalId)) {
            if (typeof window['fill' + target.charAt(0).toUpperCase() + target.slice(1) + 'EditForm'] === 'function') {
                window['fill' + target.charAt(0).toUpperCase() + target.slice(1) + 'EditForm'](index);
            }
            Modal.open(modalId);
        } else {
            Toast.show('编辑弹窗未找到: ' + modalId, 'warning');
        }
    },

    'delete'(el) {
        const index = parseInt(el.dataset.index || el.dataset.id || '0');
        const name = el.dataset.name || '此项';
        const msg = el.dataset.confirm || ('确定要删除「' + name + '」吗？此操作不可撤销。');
        ConfirmDialog.show({
            title: '确认删除',
            message: msg,
            confirmText: '确定删除',
            type: 'danger',
            onConfirm: () => {
                if (typeof window.executeDelete === 'function') {
                    window.executeDelete(index);
                } else {
                    Toast.show('已删除「' + name + '」', 'success');
                }
            }
        });
    },

    'audit'(el) {
        const index = parseInt(el.dataset.index || el.dataset.id || '0');
        const modalId = el.dataset.modal || 'auditModal';
        if (typeof window.openAuditModal === 'function') {
            window.openAuditModal(index);
        } else if (document.getElementById(modalId)) {
            Modal.open(modalId);
        } else {
            Toast.show('审核弹窗未找到', 'warning');
        }
    },

    'pass'(el) {
        const index = parseInt(el.dataset.index || '0');
        if (typeof window.passAudit === 'function') {
            window.passAudit(index);
        } else {
            Toast.show('已通过审核', 'success');
        }
    },

    'reject'(el) {
        const index = parseInt(el.dataset.index || '0');
        if (typeof window.rejectAudit === 'function') {
            window.rejectAudit(index);
        } else {
            Toast.show('已驳回', 'error');
        }
    },

    'toggle'(el) {
        const index = parseInt(el.dataset.index || el.dataset.id || '0');
        const status = el.dataset.status || 'enabled';
        const label = status === 'enabled' ? '启用' : '停用';
        const targetName = el.dataset.name || '';
        ConfirmDialog.show({
            title: '确认' + label,
            message: targetName ? ('确定要' + label + '「' + targetName + '」吗？') : ('确定要' + label + '吗？'),
            onConfirm: () => {
                if (typeof window.toggleStatus === 'function') {
                    window.toggleStatus(index, status);
                } else {
                    Toast.show('已' + label, 'success');
                }
            }
        });
    },

    'enable'(el) {
        el.dataset.status = 'enabled';
        ActionRouter.dispatch('toggle', el);
    },

    'disable'(el) {
        el.dataset.status = 'disabled';
        ActionRouter.dispatch('toggle', el);
    },

    'export'(el) {
        const type = el.dataset.type || 'current';
        Toast.show('正在导出数据，请稍候...', 'info');
        setTimeout(() => {
            Toast.show('数据导出成功', 'success', 2000);
        }, 1500);
    },

    'export-all'(el) {
        ActionRouter.dispatch('export', el);
    },

    'create'(el) {
        const target = el.dataset.target || 'default';
        window.currentEditIndex = -1;
        let modalId = target + 'CreateModal';
        if (!document.getElementById(modalId)) {
            modalId = target + 'Modal';
        }
        if (!document.getElementById(modalId)) {
            modalId = target + 'EditModal';
        }
        if (document.getElementById(modalId)) {
            if (typeof window.resetCreateForm === 'function') {
                window.resetCreateForm();
            }
            Modal.open(modalId);
        } else {
            Toast.show('新建弹窗未找到: ' + target + 'CreateModal/' + target + 'Modal/' + target + 'EditModal', 'warning');
        }
    },

    'refresh'(el) {
        Toast.show('正在刷新数据...', 'info');
        setTimeout(() => {
            if (typeof window.refreshTable === 'function') {
                window.refreshTable();
            }
            Toast.show('数据已刷新', 'success', 1500);
        }, 800);
    },

    'search'(el) {
        if (typeof window.queryData === 'function') {
            window.queryData();
        } else if (typeof window.searchOrders === 'function') {
            window.searchOrders();
        } else {
            Toast.show('已执行查询', 'info', 1500);
        }
    },

    'reset'(el) {
        if (typeof window.resetFilter === 'function') {
            window.resetFilter();
        } else {
            document.querySelectorAll('.filter-bar .form-input, .filter-bar .form-select').forEach(function(input) {
                if (input.tagName === 'INPUT') input.value = '';
                if (input.tagName === 'SELECT') input.selectedIndex = 0;
            });
            Toast.show('筛选条件已重置', 'success', 1500);
        }
    },

    'batch-enable'(el) {
        const checked = document.querySelectorAll('tbody input[type="checkbox"]:checked');
        if (checked.length === 0) {
            Toast.show('请先选择要操作的项', 'warning');
            return;
        }
        ConfirmDialog.show({
            title: '批量启用',
            message: `确定要启用选中的 ${checked.length} 项吗？`,
            onConfirm: () => {
                Toast.show(`已批量启用 ${checked.length} 项`, 'success');
            }
        });
    },

    'batch-disable'(el) {
        const checked = document.querySelectorAll('tbody input[type="checkbox"]:checked');
        if (checked.length === 0) {
            Toast.show('请先选择要操作的项', 'warning');
            return;
        }
        ConfirmDialog.show({
            title: '批量停用',
            message: `确定要停用选中的 ${checked.length} 项吗？`,
            type: 'danger',
            onConfirm: () => {
                Toast.show(`已批量停用 ${checked.length} 项`, 'success');
            }
        });
    },

    'batch-approve'(el) {
        const checked = document.querySelectorAll('tbody input[type="checkbox"]:checked');
        if (checked.length === 0) {
            Toast.show('请先选择要通过的项', 'warning');
            return;
        }
        ConfirmDialog.show({
            title: '批量通过',
            message: `确定要通过选中的 ${checked.length} 项吗？`,
            onConfirm: () => {
                Toast.show(`已批量通过 ${checked.length} 项`, 'success');
            }
        });
    },

    'batch-reject'(el) {
        const checked = document.querySelectorAll('tbody input[type="checkbox"]:checked');
        if (checked.length === 0) {
            Toast.show('请先选择要驳回的项', 'warning');
            return;
        }
        ConfirmDialog.show({
            title: '批量驳回',
            message: `确定要驳回选中的 ${checked.length} 项吗？`,
            type: 'danger',
            onConfirm: () => {
                Toast.show(`已批量驳回 ${checked.length} 项`, 'error');
            }
        });
    },

    'batch-delete'(el) {
        const checked = document.querySelectorAll('tbody input[type="checkbox"]:checked');
        if (checked.length === 0) {
            Toast.show('请先选择要删除的项', 'warning');
            return;
        }
        ConfirmDialog.show({
            title: '批量删除',
            message: `确定要删除选中的 ${checked.length} 项吗？此操作不可恢复！`,
            type: 'danger',
            onConfirm: () => {
                Toast.show(`已删除 ${checked.length} 项`, 'success');
            }
        });
    },

    'navigate'(el) {
        const url = el.dataset.url;
        if (url) {
            if (url.startsWith('http')) {
                window.open(url, '_blank');
            } else {
                window.location.href = url;
            }
        } else {
            Toast.show('跳转地址未配置', 'warning');
        }
    },

    'download'(el) {
        const file = el.dataset.file || 'download.xlsx';
        Toast.show(`正在下载: ${file}`, 'info');
        setTimeout(() => {
            Toast.show('下载完成', 'success', 1500);
        }, 1000);
    },

    'copy'(el) {
        const text = el.dataset.copy || '';
        if (text && navigator.clipboard) {
            navigator.clipboard.writeText(text).then(() => {
                Toast.show('已复制到剪贴板', 'success', 1500);
            }).catch(() => {
                Toast.show('复制失败', 'error');
            });
        } else {
            Toast.show('复制功能不可用', 'warning');
        }
    },

    'more'(el) {
        const menuId = el.dataset.menu;
        if (menuId) {
            const menu = document.getElementById(menuId);
            if (menu) {
                const isVisible = menu.style.display !== 'none';
                menu.style.display = isVisible ? 'none' : 'block';
            }
        }
    },

    'close'(el) {
        const target = el.dataset.target || el.closest('.modal-overlay, .modal');
        if (target) {
            if (target.classList.contains('modal-overlay')) {
                const id = target.id;
                if (id) Modal.close(id);
                else target.remove();
            } else {
                target.style.display = 'none';
                target.classList.remove('show');
            }
            document.body.style.overflow = '';
        }
    },

    'confirm'(el) {
        const msg = el.dataset.message || '确定要执行此操作吗？';
        const action = el.dataset.nextAction || '';
        ConfirmDialog.show({
            title: el.dataset.title || '确认操作',
            message: msg,
            onConfirm: () => {
                if (action && typeof window[action] === 'function') {
                    window[action]();
                } else {
                    Toast.show('操作已执行', 'success');
                }
            }
        });
    },

    'switch-view'(el) {
        const view = el.dataset.view || '';
        if (view) {
            document.querySelectorAll('[data-action="switch-view"]').forEach(function(btn) {
                btn.classList.remove('btn-primary');
                btn.classList.add('btn-default');
            });
            el.classList.remove('btn-default');
            el.classList.add('btn-primary');
            Toast.show('已切换至' + (view === 'pie' ? '饼图' : view === 'bar' ? '柱状图' : view) + '视图', 'info', 1000);
        }
    },

    'switch-tab'(el) {
        const tab = el.dataset.tab || '';
        if (tab) {
            if (typeof window.switchTab === 'function') {
                window.switchTab(tab);
            } else if (typeof window.switchMainTab === 'function') {
                window.switchMainTab(tab);
            } else {
                document.querySelectorAll('[data-action="switch-tab"]').forEach(function(btn) {
                    btn.classList.remove('active');
                });
                el.classList.add('active');
                document.querySelectorAll('.tab-content, .tab-pane').forEach(function(pane) {
                    pane.style.display = 'none';
                });
                var target = document.getElementById(tab);
                if (target) target.style.display = 'block';
                Toast.show('已切换标签', 'info', 1000);
            }
        }
    },

    // 新增：主Tab切换处理（用于 suppliers.html 等页面）
    'switch-main-tab'(el) {
        const tab = el.dataset.tab || '';
        if (tab && typeof window.switchMainTab === 'function') {
            window.switchMainTab(tab);
        } else if (tab) {
            console.warn('switchMainTab 函数未定义，使用备用切换逻辑');
            document.querySelectorAll('.main-tab-btn').forEach(function(btn) {
                btn.classList.remove('active');
            });
            el.classList.add('active');
            document.querySelectorAll('.main-section').forEach(function(section) {
                section.classList.remove('active');
            });
            var targetSection = document.getElementById('section-' + tab);
            if (targetSection) {
                targetSection.classList.add('active');
            }
        }
    },

    'toast'(el) {
        const msg = el.dataset.message || '功能开发中...';
        Toast.show(msg, 'info', 1500);
    },

    'batch-copy'(el) {
        const checked = document.querySelectorAll('tbody input[type="checkbox"]:checked, .table-container input[type="checkbox"]:checked');
        if (checked.length === 0) {
            Toast.show('请先选择要复制的项', 'warning');
            return;
        }
        Toast.show('已复制 ' + checked.length + ' 项', 'success');
    }
});

window.ActionRouter = ActionRouter;

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => ActionRouter.init());
} else {
    ActionRouter.init();
}

/* ============================================
   5. 标签页切换系统
   ============================================ */
const Tabs = {
    initAll() {
        document.querySelectorAll('.main-tab-btn').forEach(btn => {
            if (!btn._tabBound) {
                btn.addEventListener('click', function() {
                    const tabName = this.getAttribute('data-tab') || 
                                   (this.onclick && this.onclick.toString().match(/switchMainTab\(['"]([^'"]*)['"]\)/) || [])[1];
                    if (tabName && typeof window.switchMainTab === 'function') {
                        window.switchMainTab(tabName);
                    }
                });
                btn._tabBound = true;
            }
        });
    }
};

function switchMainTab(tabName) {
    var tabs = document.querySelectorAll('.main-tab-btn');
    tabs.forEach(function(t) { t.classList.remove('active'); });
    
    var activeBtn = document.querySelector('.main-tab-btn[data-tab="' + tabName + '"]');
    if (!activeBtn) {
        activeBtn = document.querySelector('.main-tab-btn[onclick*="' + tabName + '"]');
    }
    if (activeBtn) activeBtn.classList.add('active');
    
    document.querySelectorAll('.main-section').forEach(function(s) { 
        s.classList.remove('active'); 
        s.style.display = 'none';
    });
    
    var target = document.getElementById('section-' + tabName);
    if (target) {
        target.classList.add('active');
        target.style.display = 'block';
    }
}

Tabs.initAll();

/* ============================================
   6. 表单验证系统
   ============================================ */
const FormValidator = {
    validateField(input) {
        const value = input.value.trim();
        const errorMsg = input.parentElement.querySelector('.error-message');
        
        if (input.required && !value) {
            this.showError(input, '此项为必填项');
            return false;
        }
        
        if (input.type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
            this.showError(input, '请输入有效的邮箱地址');
            return false;
        }
        
        if (input.pattern && value && !new RegExp(input.pattern).test(value)) {
            this.showError(input, '格式不正确');
            return false;
        }
        
        this.clearError(input);
        return true;
    },
    
    showError(input, message) {
        input.classList.add('error');
        let errorEl = input.parentElement.querySelector('.error-message');
        if (!errorEl) {
            errorEl = document.createElement('div');
            errorEl.className = 'error-message';
            input.parentElement.appendChild(errorEl);
        }
        errorEl.textContent = message;
        errorEl.style.display = 'block';
    },
    
    clearError(input) {
        input.classList.remove('error');
        const errorEl = input.parentElement.querySelector('.error-message');
        if (errorEl) {
            errorEl.textContent = '';
            errorEl.style.display = 'none';
        }
    },
    
    validate(formEl) {
        if (!formEl) return true;
        
        const inputs = formEl.querySelectorAll('input[required], select[required], textarea[required]');
        let isFormValid = true;
        
        inputs.forEach(input => {
            if (!this.validateField(input)) {
                isFormValid = false;
            }
        });
        
        if (!isFormValid) {
            const firstError = formEl.querySelector('.error');
            if (firstError) firstError.focus();
            
            Toast.error('请检查表单中的错误项');
        }
        
        return isFormValid;
    },
    
    initAll() {
        document.addEventListener('blur', (e) => {
            if (e.target.matches('input, select, textarea')) {
                FormValidator.validateField(e.target);
            }
        }, true);
        
        console.log('[FormValidator] 表单验证已初始化');
    }
};

/* ============================================
   7. 分页系统
   ============================================ */
/* 改名 SharedPagination：避免与 admin/common.js 的 var Pagination（分页框架）重复声明报错。
   本对象在全库无人 call Pagination.render()（死代码），仅重命名去撞名。 */
const SharedPagination = {
    render(options = {}) {
        const {
            containerId,
            currentPage = 1,
            totalPages = 10,
            totalItems = 0,
            pageSize = 20,
            onPageChange = null
        } = options;
        
        const container = document.getElementById(containerId);
        if (!container) return;
        
        const startItem = (currentPage - 1) * pageSize + 1;
        const endItem = Math.min(currentPage * pageSize, totalItems);
        
        container.innerHTML = `
            <div class="pagination-info">
                显示 ${startItem}-${endItem} 条，共 ${totalItems} 条记录
            </div>
            <div class="pagination-btns">
                <button class="page-btn" ${currentPage <= 1 ? 'disabled' : ''} 
                        onclick="${currentPage > 1 ? `SharedPagination.goToPage('${containerId}', ${currentPage - 1})` : ''}">
                    <i class="fas fa-chevron-left"></i>
                </button>
                ${this.generatePageButtons(currentPage, totalPages, containerId)}
                <button class="page-btn" ${currentPage >= totalPages ? 'disabled' : ''} 
                        onclick="${currentPage < totalPages ? `SharedPagination.goToPage('${containerId}', ${currentPage + 1})` : ''}">
                    <i class="fas fa-chevron-right"></i>
                </button>
            </div>
        `;
    },
    
    generatePageButtons(current, total, containerId) {
        let buttons = '';
        const maxVisible = 5;
        let start = Math.max(1, current - Math.floor(maxVisible / 2));
        let end = Math.min(total, start + maxVisible - 1);
        
        if (end - start < maxVisible - 1) {
            start = Math.max(1, end - maxVisible + 1);
        }
        
        for (let i = start; i <= end; i++) {
            buttons += `<button class="page-btn ${i === current ? 'active' : ''}" 
                             onclick="SharedPagination.goToPage('${containerId}', ${i})">${i}</button>`;
        }
        
        return buttons;
    },
    
    goToPage(containerId, page) {
        if (typeof window.onPageChange === 'function') {
            window.onPageChange(page);
        }
    }
};

/* ============================================
   8. 数据表格增强功能
   ============================================ */
const DataTable = {
    initCheckbox(tableSelector) {
        console.log('initCheckbox called with:', tableSelector);
        return;
    },
    
    updateBatchButtons(table) {
        const checkedCount = table.querySelectorAll('tbody input[type="checkbox"]:checked').length;
        const batchBtns = table.closest('.content-card, .table-container')?.querySelectorAll('[id^="batch"]');
        
        batchBtns?.forEach(btn => {
            btn.disabled = checkedCount === 0;
        });
    },
    
    toggleSelectAll(checkbox) {
        const table = checkbox.closest('table');
        const bodyCheckboxes = table.querySelectorAll('tbody input[type="checkbox"]');
        
        bodyCheckboxes.forEach(cb => cb.checked = checkbox.checked);
        this.updateBatchButtons(table);
    }
};

function toggleSelectAll(checkbox) { DataTable.toggleSelectAll(checkbox); }

/* ============================================
   9. 导航和路由辅助
   ============================================ */
const Navigation = {
    goTo(url) {
        if (typeof window.startPageTransition === 'function') {
            startPageTransition(url);
        } else {
            window.location.href = url;
        }
    },
    
    goBack() {
        if (window.history.length > 1) {
            window.history.back();
        } else {
            this.goTo('../website/index.html');
        }
    },
    
    highlightMenu(currentPath) {
        const sidebarLinks = document.querySelectorAll('#sidebar a, aside a');
        sidebarLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (href && currentPath.includes(href.replace('./', '').replace('.html', ''))) {
                link.classList.add('active');
            }
        });
    }
};

function goTo(url) { Navigation.goTo(url); }
function goBack() { Navigation.goBack(); }

/* ============================================
   10. 图表初始化辅助
   ============================================ */
const ChartHelper = {
    init(canvasId, config) {
        if (typeof Chart === 'undefined') {
            console.warn('[ChartHelper] Chart.js 未加载');
            return null;
        }
        
        const canvas = document.getElementById(canvasId);
        if (!canvas) {
            console.error(`[ChartHelper] 找不到 Canvas: #${canvasId}`);
            return null;
        }
        
        const ctx = canvas.getContext('2d');
        
        const defaultConfig = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        usePointStyle: true,
                        padding: 15
                    }
                }
            }
        };
        
        const mergedConfig = this.deepMerge(defaultConfig, config);
        
        try {
            return new Chart(ctx, mergedConfig);
        } catch (error) {
            console.error(`[ChartHelper] 图表初始化失败:`, error);
            return null;
        }
    },
    
    deepMerge(target, source) {
        const output = Object.assign({}, target);
        if (this.isObject(target) && this.isObject(source)) {
            Object.keys(source).forEach(key => {
                if (this.isObject(source[key])) {
                    if (!(key in target)) {
                        Object.assign(output, { [key]: source[key] });
                    } else {
                        output[key] = this.deepMerge(target[key], source[key]);
                    }
                } else {
                    Object.assign(output, { [key]: source[key] });
                }
            });
        }
        return output;
    },
    
    isObject(item) {
        return item && typeof item === 'object' && !Array.isArray(item);
    }
};

/* ============================================
   11. 工具函数
   ============================================ */
var Utils = window.Utils || {
    formatDate(date, format = 'YYYY-MM-DD HH:mm:ss') {
        const d = new Date(date);
        const map = {
            'YYYY': d.getFullYear(),
            'MM': String(d.getMonth() + 1).padStart(2, '0'),
            'DD': String(d.getDate()).padStart(2, '0'),
            'HH': String(d.getHours()).padStart(2, '0'),
            'mm': String(d.getMinutes()).padStart(2, '0'),
            'ss': String(d.getSeconds()).padStart(2, '0')
        };
        
        return format.replace(/YYYY|MM|DD|HH|mm|ss/g, match => map[match]);
    },
    
    formatMoney(amount, currency = '¥') {
        return `${currency}${Number(amount).toLocaleString('zh-CN', { minimumFractionDigits: 2 })}`;
    },
    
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
    
    throttle(func, limit = 300) {
        let inThrottle;
        return function executedFunction(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },
    
    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            Toast.success('已复制到剪贴板');
        } catch (err) {
            console.error('复制失败:', err);
            Toast.error('复制失败，请手动复制');
        }
    },
    
    generateId(prefix = 'id') {
        return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    },
    
    deepClone(obj) {
        if (obj === null || typeof obj !== 'object') return obj;
        if (obj instanceof Date) return new Date(obj.getTime());
        if (obj instanceof Array) return obj.map(item => this.deepClone(item));
        if (obj instanceof Object) {
            const copy = {};
            Object.keys(obj).forEach(key => {
                copy[key] = this.deepClone(obj[key]);
            });
            return copy;
        }
    }
};

/* ============================================
   12. 初始化入口（DOMContentLoaded 时执行）
   ============================================ */
document.addEventListener('DOMContentLoaded', function() {
    console.log('[FuloMax] 共享组件库 v2.1 已加载');
    
    Modal.initAll();
    FormValidator.initAll();
    
    // 高亮当前菜单
    const currentPath = window.location.pathname;
    Navigation.highlightMenu(currentPath);
    
    console.log('[FuloMax] 所有模块初始化完成 - ActionRouter就绪');
});

// 导出到全局作用域（供内联事件使用）
window.FuloMax = {
    Modal,
    Toast,
    Tabs,
    FormValidator,
    ConfirmDialog,
    Pagination: SharedPagination,
    DataTable,
    Navigation,
    ChartHelper,
    Utils
};

// 小写别名（兼容统一 API 风格）
FuloMax.toast = {
    show: function(message, type, duration) { return Toast.show(message, type || 'info', duration || 3000); },
    success: function(message, duration) { return Toast.success(message, duration); },
    warning: function(message, duration) { return Toast.warning(message, duration); },
    error: function(message, duration) { return Toast.error(message, duration); },
    info: function(message, duration) { return Toast.info(message, duration); }
};

FuloMax.confirm = {
    show: function(title, message, onConfirm, options) {
        const opts = options || {};
        return ConfirmDialog.show({
            title: title,
            message: message,
            confirmText: opts.confirmText || '确认',
            cancelText: opts.cancelText || '取消',
            type: opts.type || 'warning',
            onConfirm: onConfirm || null,
            onCancel: opts.onCancel || null
        });
    }
};

FuloMax.modal = {
    open: function(modalId) { return Modal.open(modalId); },
    close: function(modalId) { return Modal.close(modalId); }
};

console.log('[FuloMax] shared-components.js v2.1 加载完成 - ActionRouter已就绪');