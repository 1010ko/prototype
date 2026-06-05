const App = {
    toastQueue: [],
    maxToasts: 5,
    toastId: 0,

    toast: function(message, type = 'info', duration = 3000) {
        const container = document.querySelector('.toast-container') || this.createToastContainer();
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.id = `toast-${++this.toastId}`;

        const icons = {
            success: '✓',
            error: '✕',
            warning: '⚠',
            info: 'ℹ'
        };

        toast.innerHTML = `
            <span class="toast-icon">${icons[type] || icons.info}</span>
            <span class="toast-message">${message}</span>
        `;

        container.appendChild(toast);

        if (this.toastQueue.length >= this.maxToasts) {
            const oldest = this.toastQueue.shift();
            this.removeToast(oldest);
        }

        this.toastQueue.push(toast.id);

        setTimeout(() => this.removeToast(toast.id), duration);
    },

    createToastContainer: function() {
        const container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
        return container;
    },

    removeToast: function(id) {
        const toast = typeof id === 'string' ? document.getElementById(id) : id;
        if (toast) {
            toast.classList.add('toast-exit');
            setTimeout(() => {
                toast.remove();
                this.toastQueue = this.toastQueue.filter(tid => tid !== toast.id);
            }, 300);
        }
    },

    modal: {
        show: function(modalId) {
            const modal = document.getElementById(modalId);
            if (modal) {
                modal.classList.add('show');
                document.body.style.overflow = 'hidden';
                this.setFocusTrap(modal);
            }
        },

        hide: function(modalId) {
            const modal = document.getElementById(modalId);
            if (modal) {
                modal.classList.remove('show');
                document.body.style.overflow = '';
            }
        },

        setFocusTrap: function(modal) {
            const focusableElements = modal.querySelectorAll(
                'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
            );
            if (focusableElements.length > 0) {
                focusableElements[0].focus();
            }
        }
    },

    format: {
        date: function(date, format = 'YYYY-MM-DD HH:mm') {
            const d = new Date(date);
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            const hours = String(d.getHours()).padStart(2, '0');
            const minutes = String(d.getMinutes()).padStart(2, '0');

            return format
                .replace('YYYY', year)
                .replace('MM', month)
                .replace('DD', day)
                .replace('HH', hours)
                .replace('mm', minutes);
        },

        money: function(amount, currency = '¥') {
            return currency + Number(amount).toLocaleString('zh-CN', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
        },

        percent: function(value, decimals = 1) {
            return (value * 100).toFixed(decimals) + '%';
        }
    },

    table: {
        sort: function(tableId, columnIndex, direction = 'asc') {
            const table = document.getElementById(tableId);
            if (!table) return;

            const tbody = table.querySelector('tbody');
            const rows = Array.from(tbody.querySelectorAll('tr'));

            rows.sort((a, b) => {
                const aVal = a.cells[columnIndex].textContent.trim();
                const bVal = b.cells[columnIndex].textContent.trim();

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

            const headers = table.querySelectorAll('th');
            headers.forEach(h => h.classList.remove('sorted', 'asc', 'desc'));
            headers[columnIndex].classList.add('sorted', direction);
        },

        selectAll: function(selectAllId, checkboxClass) {
            const selectAll = document.getElementById(selectAllId);
            if (!selectAll) return;

            const checkboxes = document.querySelectorAll(`.${checkboxClass}`);
            selectAll.addEventListener('change', () => {
                checkboxes.forEach(cb => cb.checked = selectAll.checked);
                this.updateBulkActions();
            });
        },

        updateBulkActions: function() {
            const selected = document.querySelectorAll('.table-checkbox:checked').length;
            const bulkActions = document.querySelector('.bulk-actions');
            if (bulkActions) {
                bulkActions.style.display = selected > 0 ? 'flex' : 'none';
                const countEl = bulkActions.querySelector('.selected-count');
                if (countEl) countEl.textContent = selected;
            }
        }
    },

    pagination: {
        goto: function(page, totalPages) {
            if (page < 1 || page > totalPages) return;
            this.currentPage = page;
            this.render();
        },

        jump: function(inputId, totalPages) {
            const input = document.getElementById(inputId);
            if (!input) return;
            const page = parseInt(input.value, 10);
            if (page >= 1 && page <= totalPages) {
                this.goto(page, totalPages);
            }
            input.value = '';
        }
    },

    validate: {
        email: function(value) {
            return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
        },

        phone: function(value) {
            return /^1[3-9]\d{9}$/.test(value);
        },

        required: function(value) {
            return value !== null && value !== undefined && value.toString().trim() !== '';
        },

        minLength: function(value, min) {
            return value && value.length >= min;
        }
    },

    debounce: function(func, wait) {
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

    throttle: function(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    storage: {
        set: function(key, value) {
            try {
                localStorage.setItem(key, JSON.stringify(value));
                return true;
            } catch (e) {
                console.warn('localStorage not available:', e);
                return false;
            }
        },

        get: function(key, defaultValue = null) {
            try {
                const item = localStorage.getItem(key);
                return item ? JSON.parse(item) : defaultValue;
            } catch (e) {
                console.warn('localStorage not available:', e);
                return defaultValue;
            }
        },

        remove: function(key) {
            try {
                localStorage.removeItem(key);
                return true;
            } catch (e) {
                return false;
            }
        }
    },

    loading: {
        show: function(elementId) {
            const el = document.getElementById(elementId);
            if (el) {
                el.style.opacity = '0.5';
                el.style.pointerEvents = 'none';
            }
        },

        hide: function(elementId) {
            const el = document.getElementById(elementId);
            if (el) {
                el.style.opacity = '1';
                el.style.pointerEvents = 'auto';
            }
        }
    }
};

document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('.modal-overlay').forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                this.classList.remove('show');
                document.body.style.overflow = '';
            }
        });
    });

    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', function() {
            const modal = this.closest('.modal-overlay');
            if (modal) {
                modal.classList.remove('show');
                document.body.style.overflow = '';
            }
        });
    });

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal-overlay.show').forEach(modal => {
                modal.classList.remove('show');
            });
            document.body.style.overflow = '';
        }
    });
});

function showToast(message, type, duration) {
    App.toast(message, type, duration);
}

function showModal(modalId) {
    App.modal.show(modalId);
}

function hideModal(modalId) {
    App.modal.hide(modalId);
}

function formatDate(date, format) {
    return App.format.date(date, format);
}

function formatMoney(amount, currency) {
    return App.format.money(amount, currency);
}

App.shortcuts = {
    enabled: true,

    register: function(shortcuts) {
        document.addEventListener('keydown', function(e) {
            if (!App.shortcuts.enabled) return;
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

            const key = [];
            if (e.ctrlKey || e.metaKey) key.push('Ctrl');
            if (e.shiftKey) key.push('Shift');
            if (e.altKey) key.push('Alt');
            key.push(e.key.toUpperCase());

            const combo = key.join('+');
            const handler = shortcuts[combo];
            if (handler) {
                e.preventDefault();
                handler();
            }
        });
    },

    disable: function() { this.enabled = false; },
    enable: function() { this.enabled = true; }
};

App.shortcuts.register({
    'Ctrl+F': function() {
        const searchInput = document.querySelector('.search-box input, .search-input, input[type="search"]');
        if (searchInput) searchInput.focus();
    },
    'Ctrl+N': function() {
        const addBtn = document.querySelector('.btn-primary, .btn-add, [data-action="add"]');
        if (addBtn) addBtn.click();
    },
    'Escape': function() {
        document.querySelectorAll('.modal-overlay.show').forEach(modal => {
            modal.classList.remove('show');
        });
        document.body.style.overflow = '';
    }
});

App.confirm = {
    show: function(options) {
        const { title, message, confirmText = '确认', cancelText = '取消', danger = false, onConfirm, onCancel } = options;

        const overlay = document.createElement('div');
        overlay.className = 'confirm-overlay';
        overlay.innerHTML = `
            <div class="confirm-dialog">
                <div class="confirm-header">${title}</div>
                <div class="confirm-body">${message}</div>
                <div class="confirm-footer">
                    <button class="btn btn-secondary confirm-cancel">${cancelText}</button>
                    <button class="btn ${danger ? 'btn-danger' : 'btn-primary'} confirm-ok">${confirmText}</button>
                </div>
            </div>
        `;

        const style = document.createElement('style');
        style.textContent = `
            .confirm-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 10001; }
            .confirm-dialog { background: white; border-radius: 12px; padding: 24px; min-width: 320px; max-width: 90vw; animation: confirmSlide 0.2s ease; }
            .confirm-header { font-size: 18px; font-weight: 600; margin-bottom: 12px; }
            .confirm-body { color: #666; margin-bottom: 24px; line-height: 1.5; }
            .confirm-footer { display: flex; justify-content: flex-end; gap: 12px; }
            @keyframes confirmSlide { from { transform: scale(0.95); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        `;
        document.head.appendChild(style);

        document.body.appendChild(overlay);

        overlay.querySelector('.confirm-ok').addEventListener('click', function() {
            overlay.remove();
            style.remove();
            if (onConfirm) onConfirm();
        });

        overlay.querySelector('.confirm-cancel').addEventListener('click', function() {
            overlay.remove();
            style.remove();
            if (onCancel) onCancel();
        });

        overlay.addEventListener('click', function(e) {
            if (e.target === overlay) {
                overlay.remove();
                style.remove();
                if (onCancel) onCancel();
            }
        });
    }
};

function showConfirm(options) {
    App.confirm.show(options);
}
