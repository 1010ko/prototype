var FY = {
    toast: {
        show: function(message, type, duration) {
            type = type || 'info';
            duration = duration || 3000;
            var container = document.querySelector('.toast-container');
            if (!container) {
                container = document.createElement('div');
                container.className = 'toast-container';
                container.style.cssText = 'position:fixed;top:80px;right:20px;z-index:10000;display:flex;flex-direction:column;gap:8px;pointer-events:none;';
                document.body.appendChild(container);
            }
            var toast = document.createElement('div');
            var icons = { success: '#10B981', error: '#EF4444', warning: '#F59E0B', info: '#2563EB' };
            var iconMap = { success: '✓', error: '✕', warning: '⚠', info: 'ℹ' };
            toast.style.cssText = 'background:' + (icons[type] || icons.info) + ';color:white;padding:12px 24px;border-radius:8px;box-shadow:0 4px 12px rgba(0,0,0,0.15);font-size:14px;pointer-events:auto;animation:fySlideIn 0.3s ease;max-width:360px;';
            toast.innerHTML = '<span style="margin-right:8px;font-weight:bold;">' + (iconMap[type] || iconMap.info) + '</span><span>' + message + '</span>';
            container.appendChild(toast);
            setTimeout(function() {
                toast.style.animation = 'fySlideOut 0.3s ease forwards';
                setTimeout(function() { if (toast.parentNode) toast.remove(); }, 300);
            }, duration);
        }
    },
    confirm: {
        show: function(title, message, onConfirm, onCancel) {
            if (typeof message === 'function') {
                onCancel = onConfirm;
                onConfirm = message;
                message = title;
                title = '确认操作';
            }
            
            console.log('[FY.confirm.show] 显示确认对话框:', title);
            
            var overlay = document.createElement('div');
            overlay.className = 'modal-overlay';
            overlay.id = 'fy-confirm-' + Date.now();
            overlay.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.5);z-index:10001;display:flex;align-items:center;justify-content:center;';
            overlay.innerHTML = '<div style="background:white;border-radius:12px;padding:24px;min-width:360px;max-width:90vw;box-shadow:0 25px 50px -12px rgba(0,0,0,0.25);animation:fyConfirmIn 0.2s ease;"><div style="font-size:18px;font-weight:600;margin-bottom:12px;">' + title + '</div><div style="color:#6b7280;margin-bottom:24px;line-height:1.5;white-space:pre-line;">' + message + '</div><div style="display:flex;justify-content:flex-end;gap:12px;"><button id="fy-cancel-btn" style="padding:8px 20px;border-radius:6px;border:1px solid #dcdfe6;background:white;color:#606266;cursor:pointer;font-size:14px;">取消</button><button id="fy-ok-btn" style="padding:8px 20px;border-radius:6px;border:none;background:#409eff;color:white;cursor:pointer;font-size:14px;">确定</button></div></div>';
            document.body.appendChild(overlay);
            document.body.style.overflow = 'hidden';
            
            var okBtn = document.getElementById('fy-ok-btn');
            var cancelBtn = document.getElementById('fy-cancel-btn');
            
            if (okBtn) {
                okBtn.addEventListener('click', function(e) {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('[FY.confirm.show] 点击确定按钮');
                    if (overlay.parentNode) {
                        document.body.removeChild(overlay);
                    }
                    document.body.style.overflow = '';
                    if (onConfirm) onConfirm();
                });
            }
            
            if (cancelBtn) {
                cancelBtn.addEventListener('click', function(e) {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('[FY.confirm.show] 点击取消按钮');
                    if (overlay.parentNode) {
                        document.body.removeChild(overlay);
                    }
                    document.body.style.overflow = '';
                    if (onCancel) onCancel();
                });
            }
            
            overlay.addEventListener('click', function(e) {
                if (e.target === overlay) {
                    console.log('[FY.confirm.show] 点击遮罩层关闭');
                    if (overlay.parentNode) {
                        document.body.removeChild(overlay);
                    }
                    document.body.style.overflow = '';
                    if (onCancel) onCancel();
                }
            });
        }
    },
    modal: {
        open: function(modalId) {
            var modal = document.getElementById(modalId);
            if (modal) { modal.style.display = 'flex'; document.body.style.overflow = 'hidden'; }
        },
        close: function(modalId) {
            var modal = document.getElementById(modalId);
            if (modal) { modal.style.display = 'none'; modal.classList.remove('show'); document.body.style.overflow = ''; }
        }
    },
    page: {
        goTo: function(url) {
            if (url) window.location.href = url;
        }
    },
    utils: {
        formatDate: function(date, fmt) {
            var d = new Date(date);
            var y = d.getFullYear(), m = String(d.getMonth()+1).padStart(2,'0'), day = String(d.getDate()).padStart(2,'0');
            var h = String(d.getHours()).padStart(2,'0'), min = String(d.getMinutes()).padStart(2,'0');
            return (fmt || 'YYYY-MM-DD HH:mm').replace('YYYY',y).replace('MM',m).replace('DD',day).replace('HH',h).replace('mm',min);
        },
        formatMoney: function(amount) {
            return '¥' + Number(amount).toLocaleString('zh-CN', {minimumFractionDigits:2, maximumFractionDigits:2});
        }
    }
};

function goTo(url) {
    if (!url) return;
    if (typeof FY !== 'undefined' && FY.page && typeof FY.page.goTo === 'function') {
        FY.page.goTo(url);
    } else {
        location.href = url;
    }
}
function showToast(msg, type) { FY.toast.show(msg, type); }

(function() {
    var style = document.createElement('style');
    style.textContent = [
        /* Toast 和 Modal 动画 */
        '@keyframes fySlideIn{from{transform:translateX(100%);opacity:0}to{transform:translateX(0);opacity:1}}',
        '@keyframes fySlideOut{to{transform:translateX(100%);opacity:0}}',
        '@keyframes fyConfirmIn{from{transform:scale(0.95);opacity:0}to{transform:scale(1);opacity:1}}',

        /* 表单验证样式 - 错误状态 */
        '.form-group .error,',
        '.error{',
            'border-color: #EF4444 !important;',
            'outline: none;',
            'box-shadow: 0 0 0 2px rgba(231, 76, 60, 0.1) !important;',
        '}',

        /* 表单验证样式 - 成功状态 */
        '.success{',
            'border-color: #10B981 !important;',
            'box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.1) !important;',
        '}',

        /* 错误提示文字 */
        '.field-error{',
            'color: #EF4444;',
            'font-size: 12px;',
            'margin-top: 4px;',
            'display: none;',
            'line-height: 1.4;',
        '}',

        /* 抖动动画 */
        '@keyframes shake{',
            '0%, 100% { transform: translateX(0); }',
            '25% { transform: translateX(-5px); }',
            '75% { transform: translateX(5px); }',
        '}',

        '.shake{',
            'animation: shake 0.3s ease-in-out;',
        '}'
    ].join('\n');
    document.head.appendChild(style);
})();

document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('.modal-overlay').forEach(function(modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === this) { this.style.display = 'none'; document.body.style.overflow = ''; }
        });
    });
    document.querySelectorAll('.modal-close').forEach(function(btn) {
        btn.addEventListener('click', function() {
            var m = this.closest('.modal-overlay');
            if (m) { m.style.display = 'none'; document.body.style.overflow = ''; }
        });
    });
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal-overlay').forEach(function(m) {
                if (m.style.display === 'flex') { m.style.display = 'none'; }
            });
            document.body.style.overflow = '';
        }
    });

    // 初始化表单验证事件监听
    initFormValidationListeners();
});

// ==================== 表单验证模块 FormValidator ====================

/**
 * 表单验证模块
 * 提供统一的表单验证功能，可在所有页面复用
 *
 * 使用示例：
 * <form id="myForm" onsubmit="event.preventDefault(); if (FormValidator.validate('myForm')) submitForm();">
 *     <input type="text" required aria-label="姓名" data-validation-rule="custom">
 * </form>
 */
window.FormValidator = window.FormValidator || {
    /**
     * 验证整个表单
     * @param {string} formId - 表单ID
     * @returns {boolean} 是否通过验证
     */
    validate: function(formId) {
        var form = document.getElementById(formId);
        if (!form) {
            console.error('[FormValidator] 表单不存在:', formId);
            return false;
        }

        var isValid = true;
        var inputs = form.querySelectorAll('[required]');
        var firstErrorInput = null;

        // 清除之前的错误
        this.clearAllErrors(form);

        inputs.forEach(function(input) {
            var result = FormValidator.validateField(input, form);
            if (!result.valid) {
                isValid = false;
                FormValidator.showError(input, result.message);

                // 记录第一个错误字段用于聚焦
                if (!firstErrorInput) {
                    firstErrorInput = input;
                }
            } else {
                FormValidator.clearError(input);
                FormValidator.showSuccess(input);
            }
        });

        // 聚焦到第一个错误字段
        if (firstErrorInput) {
            firstErrorInput.focus();
            // 滚动到可见区域
            firstErrorInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        return isValid;
    },

    /**
     * 验证单个字段
     * @param {HTMLElement} input - 输入元素
     * @param {HTMLElement} form - 表单元素（可选，用于查找label）
     * @returns {object} {valid: boolean, message: string}
     */
    validateField: function(input, form) {
        var value = input.value.trim();
        var type = input.type;
        var label = this.getFieldLabel(input, form);

        // 必填验证
        if (input.hasAttribute('required') && !value) {
            return { valid: false, message: label + '不能为空' };
        }

        // 如果值为空且非必填，跳过其他验证
        if (!value) {
            return { valid: true, message: '' };
        }

        // 根据类型进行特定验证
        switch (type) {
            case 'email':
                if (!this.isValidEmail(value)) {
                    return { valid: false, message: '请输入有效的邮箱地址' };
                }
                break;

            case 'tel':
                if (!this.isValidPhone(value)) {
                    return { valid: false, message: '请输入有效的手机号码（11位数字）' };
                }
                break;

            case 'number':
                var min = parseFloat(input.min);
                var max = parseFloat(input.max);
                var numValue = parseFloat(value);

                if (isNaN(numValue)) {
                    return { valid: false, message: '请输入有效的数字' };
                }

                if (!isNaN(min) && numValue < min) {
                    return { valid: false, message: label + '不能小于 ' + min };
                }
                if (!isNaN(max) && numValue > max) {
                    return { valid: false, message: label + '不能大于 ' + max };
                }
                break;

            case 'password':
                if (value.length < 8) {
                    return { valid: false, message: '密码长度至少8位' };
                }
                if (!/(?=.*[a-zA-Z])(?=.*\d)/.test(value)) {
                    return { valid: false, message: '密码必须包含字母和数字' };
                }
                break;
        }

        // 最小长度验证（通过 minlength 属性）
        if (input.minLength && value.length < input.minLength) {
            return { valid: false, message: label + '至少需要 ' + input.minLength + ' 个字符' };
        }

        // 最大长度验证（通过 maxlength 属性）
        if (input.maxLength && value.length > input.maxLength) {
            return { valid: false, message: label + '不能超过 ' + input.maxLength + ' 个字符' };
        }

        // 自定义验证规则（通过 data-validation-rule 属性）
        if (input.dataset.validationRule) {
            var customResult = this.applyCustomRule(input, value);
            if (!customResult.valid) {
                return customResult;
            }
        }

        return { valid: true, message: '' };
    },

    /**
     * 显示错误信息
     * @param {HTMLElement} input - 输入元素
     * @param {string} message - 错误消息
     */
    showError: function(input, message) {
        // 移除成功状态
        input.classList.remove('success');
        // 添加错误状态
        input.classList.add('error');

        // 创建或更新错误提示元素
        var errorEl = input.parentNode.querySelector('.field-error');
        if (!errorEl) {
            errorEl = document.createElement('div');
            errorEl.className = 'field-error';
            input.parentNode.appendChild(errorEl);
        }
        errorEl.textContent = message;
        errorEl.style.display = 'block';

        // 添加抖动动画
        input.classList.add('shake');
        var self = this;
        setTimeout(function() {
            input.classList.remove('shake');
        }, 500);
    },

    /**
     * 清除单个字段的错误
     * @param {HTMLElement} input - 输入元素
     */
    clearError: function(input) {
        input.classList.remove('error');
        var errorEl = input.parentNode.querySelector('.field-error');
        if (errorEl) {
            errorEl.style.display = 'none';
        }
    },

    /**
     * 显示成功状态
     * @param {HTMLElement} input - 输入元素
     */
    showSuccess: function(input) {
        // 仅在有值时显示成功状态
        if (input.value.trim()) {
            input.classList.add('success');
        } else {
            input.classList.remove('success');
        }
    },

    /**
     * 清除表单的所有错误和成功状态
     * @param {HTMLElement} form - 表单元素
     */
    clearAllErrors: function(form) {
        form.querySelectorAll('.error').forEach(function(el) {
            el.classList.remove('error');
        });
        form.querySelectorAll('.success').forEach(function(el) {
            el.classList.remove('success');
        });
        form.querySelectorAll('.field-error').forEach(function(el) {
            el.style.display = 'none';
        });
    },

    /**
     * 获取字段标签文本
     * @param {HTMLElement} input - 输入元素
     * @param {HTMLElement} form - 表单元素（可选）
     * @returns {string} 标签文本
     */
    getFieldLabel: function(input, form) {
        // 优先使用 aria-label
        if (input.getAttribute('aria-label')) {
            return input.getAttribute('aria-label');
        }

        // 如果有表单元素，尝试查找关联的 label
        if (form || input.form) {
            var targetForm = form || input.form;
            var label = targetForm.querySelector('label[for="' + input.id + '"]');
            if (label) {
                // 移除 * 号等必填标记
                return label.textContent.replace(/\*$/, '').trim();
            }
        }

        // 使用 placeholder
        if (input.placeholder) {
            return input.placeholder.replace(/请输入|请选择/g, '').trim();
        }

        // 默认返回"此字段"
        return '此字段';
    },

    /**
     * 验证邮箱格式
     * @param {string} email - 邮箱地址
     * @returns {boolean}
     */
    isValidEmail: function(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    },

    /**
     * 验证手机号码格式
     * @param {string} phone - 手机号
     * @returns {boolean}
     */
    isValidPhone: function(phone) {
        return /^1[3-9]\d{9}$/.test(phone);
    },

    /**
     * 应用自定义验证规则
     * @param {HTMLElement} input - 输入元素
     * @param {string} value - 输入值
     * @returns {object} {valid: boolean, message: string}
     */
    applyCustomRule: function(input, value) {
        var rule = input.dataset.validationRule;

        switch (rule) {
            case 'amount':
                if (parseFloat(value) <= 0) {
                    return { valid: false, message: '金额必须大于0' };
                }
                break;

            case 'quantity':
                var qty = parseInt(value);
                if (qty <= 0 || isNaN(qty) || !Number.isInteger(parseFloat(value))) {
                    return { valid: false, message: '数量必须是正整数' };
                }
                break;

            case 'idcard':
                if (!/^\d{17}[\dXx]$/.test(value)) {
                    return { valid: false, message: '请输入有效的身份证号码' };
                }
                break;

            case 'date-range':
                var startDateField = input.dataset.startDateField;
                if (startDateField) {
                    var startDateEl = document.getElementById(startDateField);
                    if (startDateEl && startDateEl.value && value) {
                        if (new Date(value) <= new Date(startDateEl.value)) {
                            return { valid: false, message: '结束日期必须大于开始日期' };
                        }
                    }
                }
                break;

            case 'password-strength':
                if (value.length < 8) {
                    return { valid: false, message: '密码长度至少8位' };
                }
                if (!/(?=.*[a-z])(?=.*[A-Z])/.test(value)) {
                    return { valid: false, message: '密码必须包含大小写字母' };
                }
                if (!/\d/.test(value)) {
                    return { valid: false, message: '密码必须包含数字' };
                }
                if (!/[!@#$%^&*(),.?":{}|<>]/.test(value)) {
                    return { valid: false, message: '密码必须包含特殊字符' };
                }
                break;

            case 'url':
                try {
                    new URL(value);
                } catch (e) {
                    return { valid: false, message: '请输入有效的URL地址' };
                }
                break;

            default:
                // 支持通过 data-validation-message 自定义错误消息
                if (input.dataset.validationMessage) {
                    // 可以在这里添加更多自定义逻辑
                }
                break;
        }

        return { valid: true, message: '' };
    },

    /**
     * 实时验证单个字段（用于输入事件）
     * @param {HTMLElement} input - 输入元素
     * @returns {boolean}
     */
    validateRealtime: function(input) {
        var form = input.form || input.closest('form');
        var result = this.validateField(input, form);

        if (!result.valid) {
            this.showError(input, result.message);
            return false;
        } else {
            this.clearError(input);
            if (input.value.trim()) {
                this.showSuccess(input);
            }
            return true;
        }
    },

    /**
     * 重置表单验证状态
     * @param {string} formId - 表单ID
     */
    reset: function(formId) {
        var form = document.getElementById(formId);
        if (form) {
            this.clearAllErrors(form);
            form.reset();
        }
    }
};

// ==================== 表单验证初始化函数 ====================

/**
 * 初始化表单验证事件监听器
 * 为所有带有 required 属性的输入框添加实时验证
 */
function initFormValidationListeners() {
    // 为所有 required 字段添加实时验证
    document.querySelectorAll('input[required], textarea[required], select[required]').forEach(function(input) {
        // 输入时实时验证（带防抖）
        var debounceTimer = null;
        input.addEventListener('input', function() {
            clearTimeout(debounceTimer);
            var self = this;
            debounceTimer = setTimeout(function() {
                FormValidator.validateRealtime(self);
            }, 300);
        });

        // 失去焦点时验证
        input.addEventListener('blur', function() {
            FormValidator.validateRealtime(this);
        });

        // 获得焦点时清除错误样式（可选）
        input.addEventListener('focus', function() {
            this.classList.remove('shake');
        });
    });

    console.log('[FormValidator] 表单验证模块已初始化');
}

// ==================== 快捷验证函数 ====================

/**
 * 快速验证手机号
 * @param {string} phone - 手机号
 * @returns {boolean}
 */
function validatePhone(phone) {
    return FormValidator.isValidPhone(phone);
}

/**
 * 快速验证邮箱
 * @param {string} email - 邮箱
 * @returns {boolean}
 */
function validateEmail(email) {
    return FormValidator.isValidEmail(email);
}

/**
 * 快速验证非空
 * @param {*} value - 待验证值
 * @returns {boolean}
 */
function validateNotEmpty(value) {
    return value !== null && value !== undefined && String(value).trim().length > 0;
}

console.log('[common.js] FormValidator 表单验证模块已加载');

// ==================== 增强型表单验证函数 ====================

/**
 * 表单验证主函数 - 增强版
 * 提供更全面的表单验证能力，支持所有输入类型和自定义规则
 *
 * @param {string} formId - 表单ID
 * @returns {boolean} 是否通过验证
 * @example
 * // 在表单提交时使用
 * <form id="orderForm" onsubmit="event.preventDefault(); if (validateForm('orderForm')) submitOrder();">
 */
function validateForm(formId) {
    const form = document.getElementById(formId);
    if (!form) {
        console.error('[验证] 表单未找到:', formId);
        return false;
    }

    let isValid = true;
    const inputs = form.querySelectorAll('input, select, textarea');

    // 清除之前的错误
    clearAllErrors(form);

    inputs.forEach(input => {
        // 跳过隐藏字段和禁用字段
        if (input.type === 'hidden' || input.disabled) return;

        // 必填验证
        if (input.hasAttribute('required') && !input.value.trim()) {
            showFieldError(input, '此字段为必填项');
            isValid = false;
            return;
        }

        // 根据类型进行特定验证
        switch(input.type) {
            case 'email':
                if (input.value && !isValidEmail(input.value)) {
                    showFieldError(input, '请输入有效的邮箱地址');
                    isValid = false;
                }
                break;

            case 'tel':
                if (input.value && !isValidPhone(input.value)) {
                    showFieldError(input, '请输入有效的手机号码');
                    isValid = false;
                }
                break;

            case 'number':
                if (input.value) {
                    const num = parseFloat(input.value);
                    const min = input.getAttribute('min');
                    const max = input.getAttribute('max');

                    if (min && num < parseFloat(min)) {
                        showFieldError(input, `不能小于 ${min}`);
                        isValid = false;
                    }
                    if (max && num > parseFloat(max)) {
                        showFieldError(input, `不能大于 ${max}`);
                        isValid = false;
                    }
                }
                break;

            case 'password':
                if (input.value && input.value.length < 8) {
                    showFieldError(input, '密码至少需要8个字符');
                    isValid = false;
                }
                // 确认密码验证
                const confirmPassword = form.querySelector('#confirmPassword');
                if (confirmPassword && input.id !== 'confirmPassword' && input.value !== confirmPassword.value) {
                    showFieldError(confirmPassword, '两次输入的密码不一致');
                    isValid = false;
                }
                break;
        }

        // 自定义验证规则
        const pattern = input.getAttribute('pattern');
        if (pattern && input.value) {
            const regex = new RegExp(pattern);
            if (!regex.test(input.value)) {
                const message = input.dataset.errorMessage || '格式不正确';
                showFieldError(input, message);
                isValid = false;
            }
        }

        // 最大长度验证
        const maxLength = input.getAttribute('maxlength');
        if (maxLength && input.value.length > parseInt(maxLength)) {
            showFieldError(input, `长度不能超过 ${maxLength} 个字符`);
            isValid = false;
        }
    });

    if (!isValid) {
        // 滚动到第一个错误字段
        const firstError = form.querySelector('.form-control.error') || form.querySelector('.error');
        if (firstError) {
            firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            firstError.focus();
        }
        showToast('请检查表单中的错误', 'error');
    }

    return isValid;
}

/**
 * 显示字段错误信息
 * 为指定输入框添加错误样式和错误提示文字
 *
 * @param {HTMLElement} input - 输入元素
 * @param {string} message - 错误消息
 * @example
 * showFieldError(document.getElementById('email'), '请输入有效的邮箱地址');
 */
function showFieldError(input, message) {
    input.classList.add('error');

    // 创建或更新错误消息元素
    let errorEl = input.parentNode.querySelector('.error-message');
    if (!errorEl) {
        errorEl = document.createElement('div');
        errorEl.className = 'error-message';
        input.parentNode.appendChild(errorEl);
    }
    errorEl.textContent = message;

    // 添加抖动动画
    input.style.animation = 'shake 0.5s';
    setTimeout(() => {
        input.style.animation = '';
    }, 500);
}

/**
 * 清除单个字段的错误状态
 *
 * @param {HTMLElement} input - 输入元素
 * @example
 * clearFieldError(document.getElementById('email'));
 */
function clearFieldError(input) {
    input.classList.remove('error');
    const errorEl = input.parentNode.querySelector('.error-message');
    if (errorEl) errorEl.remove();
}

/**
 * 清除表单中所有字段的错误状态
 *
 * @param {HTMLFormElement} form - 表单元素
 * @example
 * clearAllErrors(document.getElementById('myForm'));
 */
function clearAllErrors(form) {
    form.querySelectorAll('.form-control.error, .error').forEach(input => {
        clearFieldError(input);
    });
}

/**
 * 验证邮箱格式
 *
 * @param {string} email - 待验证的邮箱地址
 * @returns {boolean} 是否为有效邮箱
 * @example
 * if (isValidEmail('test@example.com')) { // 邮箱格式正确 }
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * 验证手机号格式（中国大陆）
 * 支持13x-19x开头的11位手机号
 *
 * @param {string} phone - 待验证的手机号
 * @returns {boolean} 是否为有效手机号
 * @example
 * if (isValidPhone('13812345678')) { // 手机号格式正确 }
 */
function isValidPhone(phone) {
    const phoneRegex = /^1[3-9]\d{9}$/;
    return phoneRegex.test(phone);
}

/**
 * 实时验证单个字段（输入时触发）
 * 用于实现即时反馈的用户体验
 *
 * @param {HTMLElement} input - 输入元素
 * @returns {boolean} 验证是否通过
 * @example
 * input.addEventListener('input', () => validateFieldOnInput(input));
 */
function validateFieldOnInput(input) {
    // 必填验证
    if (input.hasAttribute('required') && !input.value.trim()) {
        showFieldError(input, '此字段为必填项');
        return false;
    } else {
        clearFieldError(input);
    }

    // 类型验证
    if (input.type === 'email' && input.value) {
        if (!isValidEmail(input.value)) {
            showFieldError(input, '请输入有效的邮箱地址');
            return false;
        }
    }

    if ((input.type === 'tel' || input.name?.includes('phone')) && input.value) {
        if (!isValidPhone(input.value)) {
            showFieldError(input, '请输入有效的手机号码');
            return false;
        }
    }

    return true;
}

// ==================== 增强型Toast提示系统 ====================

/**
 * Toast提示函数 - 增强版
 * 支持多种类型和自定义显示时长，自动适配FY.toast或创建自定义Toast
 *
 * @param {string} message - 提示消息
 * @param {string} type - 类型: success/error/warning/info
 * @param {number} duration - 显示时长（毫秒），默认3000
 * @example
 * showToast('操作成功', 'success');
 * showToast('网络错误，请重试', 'error', 5000);
 * showToast('请注意保存数据', 'warning');
 */
function showToast(message, type = 'info', duration = 3000) {
    // 如果存在FY.toast，使用它
    if (typeof FY !== 'undefined' && FY.toast && FY.toast.show) {
        FY.toast.show(message, type, duration);
        return;
    }

    // 否则创建自定义toast
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <i class="fas fa-${getToastIcon(type)}"></i>
        <span>${message}</span>
    `;

    // 添加样式（如果不存在）
    if (!document.querySelector('#toast-styles')) {
        const style = document.createElement('style');
        style.id = 'toast-styles';
        style.textContent = `
            .toast {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 16px 24px;
                border-radius: 8px;
                background: white;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                z-index: 2000;
                display: flex;
                align-items: center;
                gap: 12px;
                animation: slideInRight 0.3s ease-out;
                max-width: 400px;
            }

            .toast-success { border-left: 4px solid #67c23a; }
            .toast-error { border-left: 4px solid #f56c6c; }
            .toast-warning { border-left: 4px solid #e6a23c; }
            .toast-info { border-left: 4px solid #909399; }

            .toast i { font-size: 20px; }
            .toast-success i { color: #67c23a; }
            .toast-error i { color: #f56c6c; }
            .toast-warning i { color: #e6a23c; }
            .toast-info i { color: #909399; }

            @keyframes slideInRight {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }

            @keyframes slideOutRight {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }

    document.body.appendChild(toast);

    // 自动移除
    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.3s ease-in forwards';
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

/**
 * 获取Toast图标类型
 *
 * @param {string} type - Toast类型
 * @returns {string} Font Awesome图标名称
 * @private
 */
function getToastIcon(type) {
    const icons = {
        success: 'check-circle',
        error: 'times-circle',
        warning: 'exclamation-triangle',
        info: 'info-circle'
    };
    return icons[type] || 'info-circle';
}

// ==================== 增强型确认对话框系统 ====================

/**
 * 显示确认对话框
 * 用于需要用户二次确认的重要操作（如删除、提交等）
 * 自动适配FY.confirm或创建自定义对话框
 *
 * @param {string} title - 对话框标题
 * @param {string} message - 对话框消息内容
 * @param {Function} onConfirm - 点击确定后的回调函数
 * @param {Function} onCancel - 点击取消后的回调函数（可选）
 * @example
 * showConfirmDialog(
 *     '确认删除',
 *     '删除后无法恢复，确定要继续吗？',
 *     () => { deleteItem(); showToast('已删除', 'success'); },
 *     () => { showToast('已取消', 'info'); }
 * );
 */
function showConfirmDialog(title, message, onConfirm, onCancel) {
    // 如果存在FY.confirm，使用它
    if (typeof FY !== 'undefined' && FY.confirm && FY.confirm.show) {
        FY.confirm.show(title, message, onConfirm, onCancel);
        return;
    }

    // 否则创建自定义对话框
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = 'customConfirmDialog';
    overlay.style.display = 'flex';
    overlay.innerHTML = `
        <div class="modal modal-sm" style="background:white;border-radius:12px;padding:24px;min-width:360px;max-width:90vw;box-shadow:0 25px 50px -12px rgba(0,0,0,0.25);">
            <div class="modal-header" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
                <h3 class="modal-title" style="margin:0;font-size:18px;font-weight:600;">${title}</h3>
                <button class="modal-close" onclick="closeCustomConfirm()" aria-label="关闭"
                    style="background:none;border:none;font-size:24px;color:#9ca3af;cursor:pointer;padding:0;line-height:1;">&times;</button>
            </div>
            <div class="modal-body" style="margin-bottom:24px;">
                <p style="margin:0;color:#606266;line-height:1.6;">${message.replace(/\n/g, '<br>')}</p>
            </div>
            <div class="modal-footer" style="display:flex;justify-content:flex-end;gap:12px;">
                <button class="btn btn-default" id="confirmCancelBtn"
                    style="padding:8px 20px;border-radius:6px;border:1px solid #dcdfe6;background:white;color:#606266;cursor:pointer;">取消</button>
                <button class="btn btn-danger" id="confirmOkBtn"
                    style="padding:8px 20px;border-radius:6px;border:none;background:#f56c6c;color:white;cursor:pointer;">确定</button>
            </div>
        </div>
    `;

    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';

    // 绑定事件
    document.getElementById('confirmOkBtn').addEventListener('click', () => {
        closeCustomConfirm();
        if (onConfirm) onConfirm();
    });

    document.getElementById('confirmCancelBtn').addEventListener('click', () => {
        closeCustomConfirm();
        if (onCancel) onCancel();
    });
}

/**
 * 关闭自定义确认对话框
 * @private
 */
function closeCustomConfirm() {
    const dialog = document.getElementById('customConfirmDialog');
    if (dialog) {
        dialog.remove();
        document.body.style.overflow = '';
    }
}

// ==================== 业务场景专用验证函数 ====================

/**
 * 验证订单数据的完整性
 * 检查订单必需字段、商品列表、数量等信息
 *
 * @param {Object} orderData - 订单数据对象
 * @param {string} orderData.customerId - 客户ID
 * @param {Array} orderData.products - 商品列表
 * @param {boolean} 是否验证通过
 * @example
 * const orderData = {
 *     customerId: 'C001',
 *     products: [
 *         { productId: 'P001', quantity: 2, price: 100 }
 *     ]
 * };
 * if (validateOrderData(orderData)) { submitOrder(orderData); }
 */
function validateOrderData(orderData) {
    const errors = [];

    // 验证客户
    if (!orderData.customerId) {
        errors.push('请选择客户');
    }

    // 验证商品列表
    if (!orderData.products || orderData.products.length === 0) {
        errors.push('请至少添加一个商品');
    } else {
        // 验证每个商品
        orderData.products.forEach((product, index) => {
            if (!product.productId) {
                errors.push(`第${index + 1}行：请选择商品`);
            }
            if (!product.quantity || product.quantity < 1) {
                errors.push(`第${index + 1}行：数量必须大于0`);
            }
            if (product.price !== undefined && (isNaN(product.price) || product.price <= 0)) {
                errors.push(`第${index + 1}行：价格必须大于0`);
            }
        });
    }

    // 显示第一个错误
    if (errors.length > 0) {
        showToast(errors[0], 'error');
        console.error('[订单验证] 错误详情:', errors);
        return false;
    }

    return true;
}

/**
 * 验证客户信息的完整性和有效性
 * 检查姓名、手机号、邮箱等关键字段
 *
 * @param {Object} customerData - 客户数据对象
 * @param {string} customerData.name - 客户姓名
 * @param {string} customerData.phone - 手机号码
 * @param {string} [customerData.email] - 邮箱地址（选填）
 * @returns {boolean} 是否验证通过
 * @example
 * const customerData = {
 *     name: '张三',
 *     phone: '13812345678',
 *     email: 'zhangsan@example.com'
 * };
 * if (validateCustomerData(customerData)) { saveCustomer(customerData); }
 */
function validateCustomerData(customerData) {
    // 验证姓名
    if (!customerData.name || customerData.name.trim() === '') {
        showToast('请输入客户姓名', 'error');
        return false;
    }

    if (customerData.name.trim().length < 2) {
        showToast('客户姓名至少需要2个字符', 'error');
        return false;
    }

    // 验证手机号
    if (!customerData.phone || !isValidPhone(customerData.phone)) {
        showToast('请输入正确的手机号码', 'error');
        return false;
    }

    // 验证邮箱（如果有填写）
    if (customerData.email && customerData.email.trim() !== '') {
        if (!isValidEmail(customerData.email)) {
            showToast('邮箱格式不正确', 'error');
            return false;
        }
    }

    // 验证地址（如果有填写）
    if (customerData.address && customerData.address.trim().length < 5) {
        showToast('详细地址至少需要5个字符', 'error');
        return false;
    }

    return true;
}

/**
 * 验证价格调整的合理性
 * 当价格调整幅度超过50%时会弹出警告确认
 *
 * @param {number} currentPrice - 当前价格
 * @param {number} newPrice - 新价格
 * @param {Function} [onConfirm] - 大幅调价时的确认回调（可选）
 * @returns {boolean|Promise<boolean>} 是否允许调价
 * @example
 * // 正常调价
 * if (validatePriceAdjustment(100, 120)) { updatePrice(120); }
 *
 * // 大幅调价（会弹出警告）
 * validatePriceAdjustment(100, 200, () => {
 *     updatePrice(200);
 *     showToast('价格已更新', 'success');
 * });
 */
function validatePriceAdjustment(currentPrice, newPrice, onConfirm) {
    // 验证新价格是否为有效数字
    if (isNaN(newPrice) || newPrice <= 0) {
        showToast('价格必须大于0', 'error');
        return false;
    }

    // 计算调整幅度
    const changePercent = ((newPrice - currentPrice) / currentPrice * 100).toFixed(1);

    // 如果调整幅度超过50%，弹出警告
    if (Math.abs(changePercent) > 50) {
        const direction = changePercent > 0 ? '上调' : '下调';
        const absPercent = Math.abs(changePercent);

        return new Promise((resolve) => {
            showConfirmDialog(
                '大幅调价警告',
                `您正在将价格${direction} ${absPercent}%\n\n当前价格：¥${currentPrice.toFixed(2)}\n新价格：¥${newPrice.toFixed(2)}\n\n确定要继续吗？`,
                () => {
                    if (onConfirm) onConfirm();
                    resolve(true);
                },
                () => {
                    showToast('已取消调价操作', 'info');
                    resolve(false);
                }
            );
        });
    }

    return true;
}

// ==================== 表单验证辅助工具函数 ====================

/**
 * 批量验证多个字段
 * 适用于需要同时验证多个独立字段的场景
 *
 * @param {Array<{input: HTMLElement, rules: Array}>} fields - 字段配置数组
 * @returns {boolean} 所有字段是否都通过验证
 * @example
 * const isValid = batchValidateFields([
 *     {
 *         input: document.getElementById('name'),
 *         rules: ['required', 'minLength:2']
 *     },
 *     {
 *         input: document.getElementById('email'),
 *         rules: ['required', 'email']
 *     }
 * ]);
 */
function batchValidateFields(fields) {
    let allValid = true;

    fields.forEach(({ input, rules }) => {
        rules.forEach(rule => {
            switch(rule) {
                case 'required':
                    if (!input.value.trim()) {
                        showFieldError(input, '此字段为必填项');
                        allValid = false;
                    }
                    break;

                case 'email':
                    if (input.value && !isValidEmail(input.value)) {
                        showFieldError(input, '请输入有效的邮箱地址');
                        allValid = false;
                    }
                    break;

                case 'phone':
                    if (input.value && !isValidPhone(input.value)) {
                        showFieldError(input, '请输入有效的手机号码');
                        allValid = false;
                    }
                    break;

                default:
                    // 处理带参数的规则，如 minLength:2
                    if (rule.startsWith('minLength:')) {
                        const minLength = parseInt(rule.split(':')[1]);
                        if (input.value.length < minLength) {
                            showFieldError(input, `至少需要${minLength}个字符`);
                            allValid = false;
                        }
                    } else if (rule.startsWith('maxLength:')) {
                        const maxLength = parseInt(rule.split(':')[1]);
                        if (input.value.length > maxLength) {
                            showFieldError(input, `不能超过${maxLength}个字符`);
                            allValid = false;
                        }
                    }
                    break;
            }
        });
    });

    if (!allValid) {
        showToast('请检查表单中的错误', 'error');
    }

    return allValid;
}

/**
 * 重置表单到初始状态
 * 清除所有验证状态和用户输入
 *
 * @param {string} formId - 表单ID
 * @example
 * resetForm('orderForm'); // 重置订单表单
 */
function resetForm(formId) {
    const form = document.getElementById(formId);
    if (!form) {
        console.error('[表单重置] 表单未找到:', formId);
        return;
    }

    // 重置表单值
    form.reset();

    // 清除所有验证状态
    clearAllErrors(form);

    // 移除成功状态
    form.querySelectorAll('.success').forEach(el => el.classList.remove('success'));

    console.log(`[表单重置] 表单 ${formId} 已重置`);
}

/**
 * 设置字段为加载状态
 * 通常用于异步提交时禁用表单防止重复提交
 *
 * @param {string} formId - 表单ID
 * @param {boolean} isLoading - 是否为加载状态
 * @example
 * // 提交前禁用
 * setLoadingState('orderForm', true);
 * // 提交完成后恢复
 * setLoadingState('orderForm', false);
 */
function setLoadingState(formId, isLoading) {
    const form = document.getElementById(formId);
    if (!form) return;

    const inputs = form.querySelectorAll('input, select, textarea, button');
    const submitBtn = form.querySelector('[type="submit"], .btn-primary');

    inputs.forEach(input => {
        input.disabled = isLoading;
    });

    if (submitBtn) {
        if (isLoading) {
            submitBtn.dataset.originalText = submitBtn.textContent;
            submitBtn.textContent = '提交中...';
            submitBtn.style.opacity = '0.7';
            submitBtn.style.cursor = 'not-allowed';
        } else {
            submitBtn.textContent = submitBtn.dataset.originalText || '提交';
            submitBtn.style.opacity = '';
            submitBtn.style.cursor = '';
        }
    }
}

function showInputModal(title, message, onConfirm, onCancel) {
    var existing = document.getElementById('inputModal');
    if (existing) existing.remove();
    var modal = document.createElement('div');
    modal.id = 'inputModal';
    modal.className = 'modal-overlay';
    modal.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:10000;';
    modal.onclick = function(e) { if (e.target === modal) closeInputModal(); };
    modal.innerHTML =
        '<div class="modal" style="background:var(--bg-primary);border-radius:var(--radius-lg);padding:var(--spacing-6);max-width:400px;width:90%;box-shadow:var(--shadow-xl);">' +
            '<div style="font-size:var(--font-size-lg);font-weight:600;margin-bottom:var(--spacing-3);color:var(--text-primary);">' + (title || '请输入') + '</div>' +
            '<div style="font-size:var(--font-size-sm);color:var(--text-secondary);margin-bottom:var(--spacing-3);line-height:1.5;">' + message + '</div>' +
            '<input type="text" id="inputModalField" style="width:100%;padding:10px 12px;border:1px solid var(--border-primary);border-radius:var(--radius-md);font-size:var(--font-size-sm);margin-bottom:var(--spacing-5);outline:none;box-sizing:border-box;" placeholder="请输入...">' +
            '<div style="display:flex;justify-content:flex-end;gap:var(--spacing-2);">' +
                '<button onclick="closeInputModal()" style="padding:8px 16px;border:1px solid var(--border-primary);border-radius:var(--radius-md);background:var(--bg-primary);color:var(--text-secondary);font-size:var(--font-size-sm);cursor:pointer;min-height:44px;">取消</button>' +
                '<button id="inputOkBtn" style="padding:8px 16px;border:none;border-radius:var(--radius-md);background:var(--primary-600);color:white;font-size:var(--font-size-sm);cursor:pointer;min-height:44px;">确定</button>' +
            '</div>' +
        '</div>';
    document.body.appendChild(modal);
    document.getElementById('inputOkBtn').onclick = function() {
        var val = document.getElementById('inputModalField').value;
        closeInputModal();
        if (typeof onConfirm === 'function') onConfirm(val);
    };
    var cancelBtn = modal.querySelector('button');
    if (cancelBtn) { cancelBtn.onclick = function() { closeInputModal(); if (typeof onCancel === 'function') onCancel(); }; }
    setTimeout(function() { var input = document.getElementById('inputModalField'); if (input) input.focus(); }, 100);
}

function closeInputModal() { var modal = document.getElementById('inputModal'); if (modal) modal.remove(); }
