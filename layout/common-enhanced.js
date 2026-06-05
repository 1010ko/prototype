/**
 * FuloMax - 增强通用交互组件
 * 版本: v2.1
 */

const FuloMax = {
    version: '2.1.0',

    // Toast 通知系统
    toast: {
        queue: [],
        maxToasts: 5,
        id: 0,

        show: function(message, type = 'info', options = {}) {
            const {
                duration = 4000,
                title = '',
                action = null
            } = options;

            const container = document.querySelector('.toast-container') || this._createContainer();
            const toastId = `toast-${++this.id}`;

            const icons = {
                success: '<i class="fas fa-check"></i>',
                error: '<i class="fas fa-times"></i>',
                warning: '<i class="fas fa-exclamation"></i>',
                info: '<i class="fas fa-info"></i>'
            };

            const toast = document.createElement('div');
            toast.id = toastId;
            toast.className = `toast toast-${type}`;
            toast.innerHTML = `
                <div class="toast-icon">${icons[type] || icons.info}</div>
                <div class="toast-content">
                    ${title ? `<div class="toast-title">${title}</div>` : ''}
                    <div class="toast-message">${message}</div>
                </div>
                ${action ? `<button class="toast-action">${action.text}</button>` : ''}
                <button class="toast-close" onclick="FuloMax.toast.hide('${toastId}')">
                    <i class="fas fa-times"></i>
                </button>
            `;

            container.appendChild(toast);

            if (this.queue.length >= this.maxToasts) {
                const oldest = this.queue.shift();
                this.hide(oldest);
            }

            this.queue.push(toastId);

            setTimeout(() => this.hide(toastId), duration);

            return toastId;
        },

        hide: function(id) {
            const toast = typeof id === 'string' ? document.getElementById(id) : id;
            if (toast) {
                toast.classList.add('toast-exit');
                setTimeout(() => {
                    toast.remove();
                    this.queue = this.queue.filter(tid => tid !== toast.id);
                }, 300);
            }
        },

        _createContainer: function() {
            const container = document.createElement('div');
            container.className = 'toast-container';
            document.body.appendChild(container);
            return container;
        },

        success: function(message, options) { return this.show(message, 'success', options); },
        error: function(message, options) { return this.show(message, 'error', {...options, duration: 6000}); },
        warning: function(message, options) { return this.show(message, 'warning', options); },
        info: function(message, options) { return this.show(message, 'info', options); }
    },

    // 模态框系统
    modal: {
        active: null,

        show: function(modalId, options = {}) {
            const modal = document.getElementById(modalId);
            if (!modal) return;

            const {
                closable = true,
                onOpen = null,
                onClose = null
            } = options;

            this.active = modalId;

            if (closable) {
                const backdrop = document.querySelector('.modal-backdrop') || this._createBackdrop();
                backdrop.classList.add('show');
                modal.dataset.backdrop = 'true';
            }

            modal.classList.add('show');
            document.body.style.overflow = 'hidden';

            if (onOpen) onOpen(modal);

            modal.querySelectorAll('[data-close-modal]').forEach(btn => {
                btn.addEventListener('click', () => this.hide(modalId, { onClose }));
            });

            modal.addEventListener('click', (e) => {
                if (e.target === modal && closable) {
                    this.hide(modalId, { onClose });
                }
            });

            this._trapFocus(modal);
        },

        hide: function(modalId, options = {}) {
            const modal = typeof modalId === 'string' ? document.getElementById(modalId) : modalId;
            if (!modal) return;

            const { onClose = null } = options;

            modal.classList.remove('show');

            const backdrop = document.querySelector('.modal-backdrop');
            if (backdrop && modal.dataset.backdrop === 'true') {
                backdrop.classList.remove('show');
            }

            document.body.style.overflow = '';

            if (onClose) onClose(modal);

            if (this.active === modal.id) {
                this.active = null;
            }
        },

        _createBackdrop: function() {
            const backdrop = document.createElement('div');
            backdrop.className = 'modal-backdrop';
            document.body.appendChild(backdrop);
            return backdrop;
        },

        _trapFocus: function(modal) {
            const focusableElements = modal.querySelectorAll(
                'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
            );
            if (focusableElements.length > 0) {
                setTimeout(() => focusableElements[0].focus(), 100);
            }
        },

        confirm: function(message, options = {}) {
            const {
                title = '确认操作',
                confirmText = '确认',
                cancelText = '取消',
                confirmClass = 'btn-primary',
                onConfirm = null,
                onCancel = null
            } = options;

            const modalId = 'confirm-modal';
            let modal = document.getElementById(modalId);

            if (!modal) {
                modal = document.createElement('div');
                modal.id = modalId;
                modal.className = 'modal';
                modal.innerHTML = `
                    <div class="modal-backdrop"></div>
                    <div class="modal-content">
                        <div class="modal-header">
                            <h3 class="modal-title" id="confirm-title"></h3>
                            <button class="modal-close" data-close-modal><i class="fas fa-times"></i></button>
                        </div>
                        <div class="modal-body" id="confirm-message"></div>
                        <div class="modal-footer">
                            <button class="btn btn-default" id="confirm-cancel" data-close-modal></button>
                            <button class="btn" id="confirm-ok"></button>
                        </div>
                    </div>
                `;
                document.body.appendChild(modal);
            }

            const modalContent = modal.querySelector('.modal-content');
            modalContent.style.maxWidth = '400px';

            modal.querySelector('#confirm-title').textContent = title;
            modal.querySelector('#confirm-message').textContent = message;
            modal.querySelector('#confirm-cancel').textContent = cancelText;

            const okBtn = modal.querySelector('#confirm-ok');
            okBtn.textContent = confirmText;
            okBtn.className = `btn ${confirmClass}`;

            okBtn.onclick = () => {
                this.hide(modalId);
                if (onConfirm) onConfirm();
            };

            modal.querySelector('#confirm-cancel').onclick = () => {
                this.hide(modalId);
                if (onCancel) onCancel();
            };

            this.show(modalId, { closable: true });
        },

        alert: function(message, options = {}) {
            return this.confirm(message, {
                title: options.title || '提示',
                confirmText: options.confirmText || '确定',
                confirmClass: 'btn-primary',
                onConfirm: options.onConfirm || null,
                cancelText: null
            });
        }
    },

    // 表格增强
    table: {
        selected: new Set(),

        init: function(tableId, options = {}) {
            const table = document.getElementById(tableId);
            if (!table) return;

            const {
                selectable = false,
                sortable = false,
                filterable = false
            } = options;

            if (selectable) {
                this._initSelection(table);
            }

            if (sortable) {
                this._initSorting(table);
            }

            if (filterable) {
                this._initFiltering(table);
            }
        },

        _initSelection: function(table) {
            const selectAll = table.querySelector('thead input[type="checkbox"]');
            const rowCheckboxes = table.querySelectorAll('tbody input[type="checkbox"]');

            if (selectAll) {
                selectAll.addEventListener('change', () => {
                    rowCheckboxes.forEach(cb => {
                        cb.checked = selectAll.checked;
                        this._updateRowState(cb.closest('tr'), selectAll.checked);
                    });
                    this._updateBulkActions(table);
                });
            }

            rowCheckboxes.forEach(cb => {
                cb.addEventListener('change', () => {
                    this._updateRowState(cb.closest('tr'), cb.checked);
                    this._updateBulkActions(table);
                    this._updateSelectAllState(table);
                });
            });
        },

        _updateRowState: function(row, selected) {
            if (selected) {
                row.classList.add('selected');
                this.selected.add(row);
            } else {
                row.classList.remove('selected');
                this.selected.delete(row);
            }
        },

        _updateSelectAllState: function(table) {
            const selectAll = table.querySelector('thead input[type="checkbox"]');
            const rowCheckboxes = table.querySelectorAll('tbody input[type="checkbox"]');
            if (selectAll) {
                selectAll.checked = Array.from(rowCheckboxes).every(cb => cb.checked);
            }
        },

        _updateBulkActions: function(table) {
            const bulkActions = document.querySelector('.bulk-actions');
            if (bulkActions) {
                const count = table.querySelectorAll('tbody input[type="checkbox"]:checked').length;
                bulkActions.style.display = count > 0 ? 'flex' : 'none';
                const countEl = bulkActions.querySelector('.selected-count');
                if (countEl) countEl.textContent = count;
            }
        },

        _initSorting: function(table) {
            const headers = table.querySelectorAll('th.sortable');
            headers.forEach((th, index) => {
                th.style.cursor = 'pointer';
                th.addEventListener('click', () => {
                    const direction = th.classList.contains('sorted') && th.classList.contains('asc') ? 'desc' : 'asc';
                    headers.forEach(h => h.classList.remove('sorted', 'asc', 'desc'));
                    th.classList.add('sorted', direction);
                    this.sort(table, index, direction);
                });
            });
        },

        sort: function(tableId, columnIndex, direction = 'asc') {
            const table = typeof tableId === 'string' ? document.getElementById(tableId) : tableId;
            if (!table) return;

            const tbody = table.querySelector('tbody');
            const rows = Array.from(tbody.querySelectorAll('tr'));

            rows.sort((a, b) => {
                const aVal = a.cells[columnIndex]?.textContent.trim() || '';
                const bVal = b.cells[columnIndex]?.textContent.trim() || '';

                const aNum = parseFloat(aVal.replace(/[^0-9.-]/g, ''));
                const bNum = parseFloat(bVal.replace(/[^0-9.-]/g, ''));

                if (!isNaN(aNum) && !isNaN(bNum)) {
                    return direction === 'asc' ? aNum - bNum : bNum - aNum;
                }

                return direction === 'asc'
                    ? aVal.localeCompare(bVal, 'zh-CN')
                    : bVal.localeCompare(aVal, 'zh-CN');
            });

            rows.forEach(row => tbody.appendChild(row));
        },

        _initFiltering: function(table) {
            const filterInput = document.querySelector(`[data-table-filter="${table.id}"]`);
            if (filterInput) {
                filterInput.addEventListener('input', (e) => {
                    const query = e.target.value.toLowerCase();
                    table.querySelectorAll('tbody tr').forEach(row => {
                        const text = row.textContent.toLowerCase();
                        row.style.display = text.includes(query) ? '' : 'none';
                    });
                });
            }
        },

        getSelected: function() {
            return Array.from(this.selected);
        },

        clearSelection: function() {
            this.selected.clear();
            document.querySelectorAll('.table tbody tr.selected').forEach(row => {
                row.classList.remove('selected');
            });
            document.querySelectorAll('.table thead input[type="checkbox"]').forEach(cb => {
                cb.checked = false;
            });
            const bulkActions = document.querySelector('.bulk-actions');
            if (bulkActions) bulkActions.style.display = 'none';
        }
    },

    // 分页组件
    pagination: {
        current: 1,
        total: 1,
        pageSize: 20,

        render: function(containerId, options = {}) {
            const container = document.getElementById(containerId);
            if (!container) return;

            const {
                current = 1,
                total = 1,
                pageSize = 20,
                onChange = null
            } = options;

            this.current = current;
            this.total = total;
            this.pageSize = pageSize;

            const totalPages = Math.ceil(total / pageSize);
            const html = this._generateHTML(totalPages);

            container.innerHTML = html;

            container.querySelectorAll('.page-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const page = parseInt(e.target.dataset.page);
                    if (page && page !== this.current) {
                        this.current = page;
                        this.render(containerId, { ...options, current: page });
                        if (onChange) onChange(page);
                    }
                });
            });

            const jumpInput = container.querySelector('.jump-input');
            const jumpBtn = container.querySelector('.jump-btn');
            if (jumpInput && jumpBtn) {
                jumpBtn.addEventListener('click', () => {
                    const page = parseInt(jumpInput.value);
                    if (page >= 1 && page <= totalPages) {
                        this.current = page;
                        this.render(containerId, { ...options, current: page });
                        if (onChange) onChange(page);
                        jumpInput.value = '';
                    }
                });
            }
        },

        _generateHTML: function(totalPages) {
            const pages = [];
            const maxVisible = 5;

            let start = Math.max(1, this.current - Math.floor(maxVisible / 2));
            let end = Math.min(totalPages, start + maxVisible - 1);

            if (end - start + 1 < maxVisible) {
                start = Math.max(1, end - maxVisible + 1);
            }

            if (start > 1) {
                pages.push(`<button class="page-btn" data-page="1">1</button>`);
                if (start > 2) pages.push(`<span class="page-ellipsis">...</span>`);
            }

            for (let i = start; i <= end; i++) {
                pages.push(`<button class="page-btn ${i === this.current ? 'active' : ''}" data-page="${i}">${i}</button>`);
            }

            if (end < totalPages) {
                if (end < totalPages - 1) pages.push(`<span class="page-ellipsis">...</span>`);
                pages.push(`<button class="page-btn" data-page="${totalPages}">${totalPages}</button>`);
            }

            return `
                <div class="pagination">
                    <span class="page-info">共 ${this.total} 条</span>
                    <button class="page-btn" data-page="${this.current > 1 ? this.current - 1 : 1}" ${this.current === 1 ? 'disabled' : ''}>
                        <i class="fas fa-chevron-left"></i>
                    </button>
                    ${pages.join('')}
                    <button class="page-btn" data-page="${this.current < totalPages ? this.current + 1 : totalPages}" ${this.current === totalPages ? 'disabled' : ''}>
                        <i class="fas fa-chevron-right"></i>
                    </button>
                    <span class="page-jump">
                        第 <input type="number" class="jump-input" min="1" max="${totalPages}"> 页
                        <button class="btn btn-sm btn-default jump-btn">跳转</button>
                    </span>
                </div>
            `;
        }
    },

    // 格式化工具
    format: {
        date: function(date, format = 'YYYY-MM-DD HH:mm') {
            if (!date) return '-';
            const d = new Date(date);
            if (isNaN(d.getTime())) return '-';

            const map = {
                Y: d.getFullYear(),
                M: String(d.getMonth() + 1).padStart(2, '0'),
                D: String(d.getDate()).padStart(2, '0'),
                H: String(d.getHours()).padStart(2, '0'),
                h: String(d.getHours() % 12 || 12).padStart(2, '0'),
                m: String(d.getMinutes()).padStart(2, '0'),
                s: String(d.getSeconds()).padStart(2, '0'),
                a: d.getHours() < 12 ? 'AM' : 'PM',
                W: ['日', '一', '二', '三', '四', '五', '六'][d.getDay()]
            };

            return format.replace(/YYYY|MM|DD|HH|hh|mm|ss|a|W/g, match => map[match]);
        },

        money: function(amount, options = {}) {
            const {
                currency = '¥',
                decimals = 2,
                showSign = false
            } = options;

            if (amount === null || amount === undefined || isNaN(amount)) return '-';

            const num = Number(amount);
            const formatted = Math.abs(num).toLocaleString('zh-CN', {
                minimumFractionDigits: decimals,
                maximumFractionDigits: decimals
            });

            if (showSign) {
                return (num >= 0 ? '+' : '-') + currency + formatted;
            }
            return (num < 0 ? '-' : '') + currency + formatted;
        },

        percent: function(value, decimals = 1, options = {}) {
            const { showSign = false } = options;
            if (value === null || value === undefined || isNaN(value)) return '-';

            const num = Number(value);
            const formatted = (num * 100).toFixed(decimals);

            if (showSign && num > 0) {
                return '+' + formatted + '%';
            }
            return formatted + '%';
        },

        number: function(value, options = {}) {
            const {
                decimals = 0,
                separator = ','
            } = options;

            if (value === null || value === undefined || isNaN(value)) return '-';

            return Number(value).toLocaleString('zh-CN', {
                minimumFractionDigits: decimals,
                maximumFractionDigits: decimals
            }).replace(/,/g, separator);
        },

        fileSize: function(bytes) {
            if (bytes === 0) return '0 B';
            const k = 1024;
            const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
            const i = Math.floor(Math.log(bytes) / Math.log(k));
            return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
        },

        phone: function(phone) {
            if (!phone) return '-';
            const str = String(phone);
            if (str.length === 11) {
                return str.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
            }
            return str;
        },

        cardNo: function(cardNo) {
            if (!cardNo) return '-';
            const str = String(cardNo);
            if (str.length >= 8) {
                return str.replace(/(\d{4})\d+(\d{4})/, '$1******$2');
            }
            return str;
        }
    },

    // 验证工具
    validate: {
        rules: {
            required: { validate: (v) => v !== null && v !== undefined && String(v).trim() !== '', message: '此字段必填' },
            email: { validate: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), message: '请输入有效的邮箱地址' },
            phone: { validate: (v) => /^1[3-9]\d{9}$/.test(v), message: '请输入有效的手机号码' },
            url: { validate: (v) => /^https?:\/\/.+/.test(v), message: '请输入有效的URL地址' },
            number: { validate: (v) => !isNaN(Number(v)), message: '请输入数字' },
            integer: { validate: (v) => /^\d+$/.test(v), message: '请输入整数' },
            min: (min) => ({ validate: (v) => Number(v) >= min, message: `值不能小于 ${min}` }),
            max: (max) => ({ validate: (v) => Number(v) <= max, message: `值不能大于 ${max}` }),
            minLength: (min) => ({ validate: (v) => String(v).length >= min, message: `长度不能少于 ${min} 个字符` }),
            maxLength: (max) => ({ validate: (v) => String(v).length <= max, message: `长度不能超过 ${max} 个字符` }),
            pattern: (regex) => ({ validate: (v) => regex.test(v), message: '格式不正确' })
        },

        validate: function(data, rules) {
            const errors = {};

            for (const [field, fieldRules] of Object.entries(rules)) {
                const value = data[field];
                const fieldErrors = [];

                for (const rule of fieldRules) {
                    let ruleObj = rule;
                    if (typeof rule === 'string') {
                        ruleObj = this.rules[rule];
                    } else if (typeof rule === 'function') {
                        ruleObj = rule();
                    }

                    if (ruleObj && !ruleObj.validate(value)) {
                        fieldErrors.push(ruleObj.message);
                    }
                }

                if (fieldErrors.length > 0) {
                    errors[field] = fieldErrors;
                }
            }

            return {
                valid: Object.keys(errors).length === 0,
                errors
            };
        },

        showErrors: function(formId, errors) {
            const form = document.getElementById(formId);
            if (!form) return;

            form.querySelectorAll('.form-error').forEach(el => el.remove());
            form.querySelectorAll('.form-input.error').forEach(el => el.classList.remove('error'));

            for (const [field, messages] of Object.entries(errors)) {
                const input = form.querySelector(`[name="${field}"]`) || form.querySelector(`#${field}`);
                if (input) {
                    input.classList.add('error');
                    const errorEl = document.createElement('div');
                    errorEl.className = 'form-error';
                    errorEl.textContent = messages[0];
                    input.parentNode.appendChild(errorEl);
                }
            }
        },

        clearErrors: function(formId) {
            const form = document.getElementById(formId);
            if (!form) return;

            form.querySelectorAll('.form-error').forEach(el => el.remove());
            form.querySelectorAll('.form-input.error').forEach(el => el.classList.remove('error'));
        }
    },

    // 工具方法
    utils: {
        debounce: function(func, wait = 300) {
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

        throttle: function(func, limit = 100) {
            let inThrottle;
            return function(...args) {
                if (!inThrottle) {
                    func.apply(this, args);
                    inThrottle = true;
                    setTimeout(() => inThrottle = false, limit);
                }
            };
        },

        copyToClipboard: function(text) {
            if (navigator.clipboard) {
                return navigator.clipboard.writeText(text);
            }
            const textarea = document.createElement('textarea');
            textarea.value = text;
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            return Promise.resolve();
        },

        download: function(data, filename, type = 'text/plain') {
            const blob = new Blob([data], { type });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        },

        storage: {
            set: (key, value) => {
                try {
                    localStorage.setItem(key, JSON.stringify(value));
                    return true;
                } catch (e) {
                    console.warn('localStorage not available:', e);
                    return false;
                }
            },
            get: (key, defaultValue = null) => {
                try {
                    const value = localStorage.getItem(key);
                    return value ? JSON.parse(value) : defaultValue;
                } catch (e) {
                    return defaultValue;
                }
            },
            remove: (key) => {
                try {
                    localStorage.removeItem(key);
                    return true;
                } catch (e) {
                    return false;
                }
            }
        }
    },

    // 初始化
    init: function() {
        document.querySelectorAll('[data-toast]').forEach(el => {
            el.addEventListener('click', (e) => {
                const message = el.dataset.toast;
                const type = el.dataset.toastType || 'info';
                this.toast.show(message, type);
            });
        });

        document.querySelectorAll('[data-modal]').forEach(el => {
            el.addEventListener('click', (e) => {
                const modalId = el.dataset.modal;
                this.modal.show(modalId);
            });
        });

        document.querySelectorAll('form[data-validate]').forEach(form => {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const formId = form.id;
                const rules = JSON.parse(form.dataset.validate);
                const formData = new FormData(form);
                const data = Object.fromEntries(formData.entries());
                const result = this.validate.validate(data, rules);

                if (!result.valid) {
                    this.validate.showErrors(formId, result.errors);
                } else {
                    this.validate.clearErrors(formId);
                    form.dispatchEvent(new CustomEvent('form:valid', { detail: data }));
                }
            });
        });
    }
};

window.FuloMax = FuloMax;

document.addEventListener('DOMContentLoaded', () => {
    FuloMax.init();
});
