/**
 * FuloMax 通用函数库 - 平台端
 * prototype-v2026.04.21
 *
 * 包含: 核心API、业务模块函数、弹窗组件、工具函数
 * 遵循规范: prototype-spec-v2026.04.21.md 第五章
 */

// ============================================
// 5.1 核心 API
// ============================================

/**
 * 页面跳转
 * @param {string} url - 目标URL
 */
function goTo(url) {
    window.location.href = url;
}

/**
 * 页面跳转（别名）
 * @param {string} page - 目标页面
 */
function goToPage(page) {
    window.location.href = page;
}

/**
 * 打开弹窗
 * @param {string} modalId - 弹窗元素ID
 */
function openModal(modalId) {
    var modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('show');
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
        if (!modal._overlayClickBound) {
            modal.onclick = function(e) {
                if (e.target === modal) {
                    closeModal(modalId);
                }
            };
            modal._overlayClickBound = true;
        }
    }
}

/**
 * 关闭弹窗
 * @param {string} modalId - 弹窗元素ID
 */
function closeModal(modalId) {
    var modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('show');
        modal.style.display = 'none';
        document.body.style.overflow = '';
    }
}

// ============================================
// 5.2.1 通用表格筛选
// ============================================

/**
 * 通用表格筛选 - 智能适配不同页面
 * 1. 如果存在 distributor 筛选元素，使用专属逻辑
 * 2. 否则执行通用关键词搜索（遍历所有表格行）
 */
function filterTable() {
    var searchDist = document.getElementById('searchDistributor');
    if (searchDist) {
        var searchTerm = searchDist.value.toLowerCase();
        var table = document.querySelector('#distributorsTable, .data-table, .table');
        if (!table) return;
        var tbody = table.querySelector('tbody');
        if (!tbody) return;
        var rows = tbody.querySelectorAll('tr');
        rows.forEach(function(row) {
            var cells = row.querySelectorAll('td');
            if (cells.length < 3) return;
            var nameCell = cells[1] || cells[0];
            var name = nameCell.textContent.toLowerCase();
            row.style.display = !searchTerm || name.indexOf(searchTerm) !== -1 ? '' : 'none';
        });
        return;
    }

    var input = document.querySelector('.filter-bar .form-input');
    var keyword = input ? input.value.trim().toLowerCase() : '';
    var tables = document.querySelectorAll('table');
    var foundCount = 0;
    tables.forEach(function(table) {
        var rows = table.querySelectorAll('tbody tr');
        if (rows.length === 0) return;
        rows.forEach(function(row) {
            if (!keyword) { row.style.display = ''; foundCount++; return; }
            var text = row.textContent.toLowerCase();
            if (text.indexOf(keyword) !== -1) { row.style.display = ''; foundCount++; }
            else { row.style.display = 'none'; }
        });
    });
    if (window.FuloMax && window.FuloMax.toast) {
        FuloMax.toast.show(keyword ? '筛选完成，匹配 ' + foundCount + ' 条记录' : '筛选条件已重置', 'info');
    }
}

var Pagination = {
    instances: {},

    init: function(config) {
        var id = config.containerId || 'pagination-default';
        if (this.instances[id]) return this.instances[id];

        var inst = {
            id: id,
            currentPage: 1,
            pageSize: config.pageSize || 10,
            totalItems: config.totalItems || 0,
            tableSelector: config.tableSelector || null,
            containerEl: document.getElementById(id),
            onPageChange: config.onPageChange || null,
            rows: [],
            totalPages: 1
        };

        if (inst.tableSelector) {
            var table = document.querySelector(inst.tableSelector);
            if (table) {
                var tbody = table.querySelector('tbody');
                if (tbody) {
                    inst.rows = Array.from(tbody.querySelectorAll('tr'));
                    inst.totalItems = inst.rows.length;
                }
            }
        }
        inst.totalPages = Math.max(1, Math.ceil(inst.totalItems / inst.pageSize));
        this.instances[id] = inst;
        this._updateView(id);
        this._render(id);
        return inst;
    },

    goTo: function(containerId, page) {
        var inst = this.instances[containerId];
        if (!inst) return;
        if (page < 1 || page > inst.totalPages) return;
        inst.currentPage = page;
        this._updateView(containerId);
        this._render(containerId);
        if (typeof inst.onPageChange === 'function') {
            inst.onPageChange(page, inst.pageSize);
        }
    },

    prev: function(containerId) {
        var inst = this.instances[containerId];
        if (!inst || inst.currentPage <= 1) return;
        this.goTo(containerId, inst.currentPage - 1);
    },

    next: function(containerId) {
        var inst = this.instances[containerId];
        if (!inst || inst.currentPage >= inst.totalPages) return;
        this.goTo(containerId, inst.currentPage + 1);
    },

    setPageSize: function(containerId, size) {
        var inst = this.instances[containerId];
        if (!inst) return;
        inst.pageSize = size;
        inst.totalPages = Math.max(1, Math.ceil(inst.totalItems / inst.pageSize));
        if (inst.currentPage > inst.totalPages) inst.currentPage = inst.totalPages;
        this._updateView(containerId);
        this._render(containerId);
    },

    _updateView: function(containerId) {
        var inst = this.instances[containerId];
        if (!inst || inst.rows.length === 0) return;
        var start = (inst.currentPage - 1) * inst.pageSize;
        var end = start + inst.pageSize;
        inst.rows.forEach(function(row, i) {
            row.style.display = (i >= start && i < end) ? '' : 'none';
        });
    },

    _render: function(containerId) {
        var inst = this.instances[containerId];
        if (!inst || !inst.containerEl) return;

        var total = inst.totalPages;
        var cur = inst.currentPage;
        var startItem = (cur - 1) * inst.pageSize + 1;
        var endItem = Math.min(cur * inst.pageSize, inst.totalItems);

        var pages = [];
        if (total <= 7) {
            for (var i = 1; i <= total; i++) pages.push(i);
        } else {
            pages.push(1);
            if (cur > 3) pages.push('...');
            var s = Math.max(2, cur - 1);
            var e = Math.min(total - 1, cur + 1);
            for (var p = s; p <= e; p++) pages.push(p);
            if (cur < total - 2) pages.push('...');
            pages.push(total);
        }

        var html = '<div class="pagination-bar">';
        html += '<span class="pagination-info">共 <b>' + inst.totalItems + '</b> 条，第 <b>' + cur + '</b>/<b>' + total + '</b> 页</span>';
        html += '<div class="pagination-controls">';
        html += '<button class="pagination-btn" data-page-action="prev" data-pg-id="' + containerId + '"' + (cur <= 1 ? ' disabled' : '') + '>上一页</button>';

        for (var j = 0; j < pages.length; j++) {
            if (pages[j] === '...') {
                html += '<span class="pagination-ellipsis">...</span>';
            } else {
                html += '<button class="pagination-btn' + (pages[j] === cur ? ' active' : '') + '" data-page-action="goto" data-pg-id="' + containerId + '" data-pg-page="' + pages[j] + '">' + pages[j] + '</button>';
            }
        }

        html += '<button class="pagination-btn" data-page-action="next" data-pg-id="' + containerId + '"' + (cur >= total ? ' disabled' : '') + '>下一页</button>';
        html += '</div>';

        var sizeOptions = [10, 20, 50, 100];
        html += '<div class="pagination-size">';
        html += '<select class="pagination-size-select" data-pg-id="' + containerId + '" onchange="Pagination.setPageSize(\'' + containerId + '\', parseInt(this.value))">';
        for (var k = 0; k < sizeOptions.length; k++) {
            html += '<option value="' + sizeOptions[k] + '"' + (sizeOptions[k] === inst.pageSize ? ' selected' : '') + '>' + sizeOptions[k] + ' 条/页</option>';
        }
        html += '</select></div></div>';

        inst.containerEl.innerHTML = html;
    },

    autoInit: function() {
        var self = this;
        var containers = document.querySelectorAll('.pagination-container');
        containers.forEach(function(el) {
            var config = {
                containerId: el.id || 'pg-' + Math.random().toString(36).substr(2, 6),
                tableSelector: el.getAttribute('data-pg-table') || 'table.data-table',
                pageSize: parseInt(el.getAttribute('data-pg-size')) || 10
            };
            if (!el.id) el.id = config.containerId;
            self.init(config);
        });
    },

    _handleClick: function(e) {
        var btn = e.target.closest('.pagination-btn');
        if (!btn) return;
        e.preventDefault();
        var action = btn.getAttribute('data-page-action');
        var pgId = btn.getAttribute('data-pg-id');
        if (action === 'prev') Pagination.prev(pgId);
        else if (action === 'next') Pagination.next(pgId);
        else if (action === 'goto') Pagination.goTo(pgId, parseInt(btn.getAttribute('data-pg-page')));
    }
};

function prevPage(containerId) {
    if (containerId) { Pagination.prev(containerId); return; }
    var keys = Object.keys(Pagination.instances);
    if (keys.length > 0) Pagination.prev(keys[0]);
    else showToast('暂无分页数据', 'info');
}

function nextPage(containerId) {
    if (containerId) { Pagination.next(containerId); return; }
    var keys = Object.keys(Pagination.instances);
    if (keys.length > 0) Pagination.next(keys[0]);
    else showToast('暂无分页数据', 'info');
}

// ============================================
// 5.2.2 数据刷新功能 (原型占位 - TODO: 对接真实API)
// ============================================

/**
 * 刷新当前列表数据 (原型占位)
 * TODO: 对接后端刷新接口，重新加载数据
 * @param {string} listName - 列表名称 (用于日志)
 */
function refreshData(listName) {
    showToast('正在刷新' + (listName || '数据') + '...', 'info');
    setTimeout(function() {
        showToast((listName || '数据') + '刷新成功', 'success');
        console.log('[TODO] 数据刷新: ' + (listName || '通用') + ' - 需对接后端 API');
    }, 1000);
}

/**
 * 切换下拉菜单
 * @param {HTMLElement} menu - 下拉菜单元素
 */
// ============================================
// 5.3 Toast 通知 - 严格遵循规范
// 位置: fixed top 80px right 20px
// 背景: #1f2937 文字: white
// 圆角: 8px 阴影: 0 4px 12px rgba(0,0,0,0.15)
// z-index: 10000 自动消失: 3000ms
// ============================================

/**
 * Toast通知
 * @param {string} message - 提示消息
 * @param {string} type - 类型: 'success'/'error'/'warning'/'info' (默认 'info')
 */
function showToast(message, type) {
    if (!type) type = 'info';
    var toast = document.createElement('div');
    toast.className = 'toast toast-' + type;
    toast.textContent = message;
    toast.style.cssText = 'position: fixed; top: 80px; right: 20px; background: #1f2937; color: #ffffff; padding: 12px 24px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); z-index: 10000; animation: slideIn 0.3s ease;';
    document.body.appendChild(toast);
    setTimeout(function() {
        toast.remove();
    }, 3000);
}

// ============================================
// 5.2 / 5.4 业务 API 函数
// ============================================

// ----- 供应商管理 -----

/**
 * 查看供应商详情
 * @param {string} id - 供应商ID
 */
function viewSupplier(id) {
    window.location.href = 'supplier-detail.html?id=' + id;
}

/**
 * 编辑供应商
 * @param {string} id - 供应商ID
 */
function editSupplier(id) {
    window.location.href = 'supplier-form.html?id=' + id + '&mode=edit';
}

/**
 * 审核通过供应商
 * @param {string} id - 供应商ID
 */
function approveSupplier(id) {
    showConfirmModal('审核通过', '确定要通过供应商 ' + id + ' 的审核吗？', function() {
        showToast('正在处理...', 'info');
        setTimeout(function() {
            showToast('供应商 ' + id + ' 审核通过', 'success');
        }, 1000);
    });
}

/**
 * 驳回供应商申请
 * @param {string} id - 供应商ID
 */
function rejectSupplier(id) {
    showInputModal('驳回申请', '请输入驳回原因：', function(reason) {
        if (reason && reason.trim()) {
            showToast('正在处理...', 'info');
            setTimeout(function() {
                showToast('供应商 ' + id + ' 已驳回', 'success');
            }, 1000);
        } else {
            showToast('请输入驳回原因', 'error');
        }
    });
}

// ----- 商品中心 -----

/**
 * 查看商品详情
 * @param {string} id - 商品ID
 */
function viewProduct(id) {
    window.location.href = 'product-detail.html?id=' + id;
}

/**
 * 编辑商品
 * @param {string} id - 商品ID
 */
function editProduct(id) {
    window.location.href = 'product-form.html?id=' + id + '&mode=edit';
}

/**
 * 审核商品
 * @param {string} id - 商品ID
 */
function auditProduct(id) {
    showConfirmModal('商品审核', '确定要审核通过商品 ' + id + ' 吗？', function() {
        showToast('正在审核商品...', 'info');
        setTimeout(function() {
            showToast('商品 ' + id + ' 审核完成', 'success');
        }, 1000);
    });
}

// ----- 订单管理 -----

/**
 * 查看订单详情
 * @param {string} id - 订单ID
 */
function viewOrder(id) {
    window.location.href = 'order-detail.html?id=' + id;
}

/**
 * 取消订单
 * @param {string} id - 订单ID
 */
function cancelOrder(id) {
    showConfirmModal('取消订单', '确定要取消订单 ' + id + ' 吗？此操作不可撤销。', function() {
        showToast('正在取消订单...', 'info');
        setTimeout(function() {
            showToast('订单 ' + id + ' 已取消', 'success');
        }, 1000);
    });
}

// ----- 分销商管理 -----

/**
 * 查看分销商详情
 * @param {string} id - 分销商ID
 */
function viewDistributor(id) {
    window.location.href = 'distributor-detail.html?id=' + id;
}

/**
 * 编辑分销商
 * @param {string} id - 分销商ID
 */
function editDistributor(id) {
    window.location.href = 'distributor-form.html?id=' + id + '&mode=edit';
}

/**
 * 禁用分销商
 * @param {string} id - 分销商ID
 */
function disableDistributor(id) {
    showConfirmModal('禁用分销商', '确定要禁用该分销商吗？此操作不可撤销。', function() {
        showToast('正在处理...', 'info');
        setTimeout(function() {
            showToast('分销商已禁用', 'success');
            location.reload();
        }, 1000);
    });
}

/**
 * 启用分销商
 * @param {string} id - 分销商ID
 */
function enableDistributor(id) {
    showConfirmModal('启用分销商', '确定要启用该分销商吗？', function() {
        showToast('正在处理...', 'info');
        setTimeout(function() {
            showToast('分销商已启用', 'success');
            location.reload();
        }, 1000);
    });
}

/**
 * 删除分销商
 * @param {string} id - 分销商ID
 */
function deleteDistributor(id) {
    showConfirmModal('删除分销商', '确定要删除该分销商吗？此操作不可恢复！', function() {
        showToast('正在处理...', 'info');
        setTimeout(function() {
            showToast('分销商已删除', 'success');
            location.reload();
        }, 1000);
    });
}

/**
 * 审核通过分销商
 * @param {string} id - 分销商ID
 */
function approveDistributor(id) {
    showToast('正在处理...', 'info');
    setTimeout(function() {
        showToast('审核通过', 'success');
        location.reload();
    }, 1000);
}

/**
 * 驳回分销商申请
 * @param {string} id - 分销商ID
 */
function rejectDistributor(id) {
    showInputModal('驳回申请', '请输入驳回原因：', function(reason) {
        if (reason && reason.trim()) {
            showToast('正在处理...', 'info');
            setTimeout(function() {
                showToast('申请已驳回', 'success');
                location.reload();
            }, 1000);
        } else {
            showToast('请输入驳回原因', 'error');
        }
    });
}

/**
 * 全选/取消全选
 * @param {HTMLInputElement} checkbox - 全选复选框元素
 */
function toggleSelectAll(checkbox) {
    var checkboxes = document.querySelectorAll('.row-checkbox, .supplier-checkbox, tbody input[type="checkbox"]');
    checkboxes.forEach(function(cb) {
        if (!cb.disabled) {
            cb.checked = checkbox.checked;
        }
    });
    updateSelectedCount();
}

/**
 * 更新已选择数量
 */
function updateSelectedCount() {
    var selectedCount = document.querySelectorAll('.row-checkbox:checked, .supplier-checkbox:checked, tbody input[type="checkbox"]:checked').length;
    var countEl = document.getElementById('selectedCount');
    if (countEl) {
        countEl.innerHTML = '已选择 <strong>' + selectedCount + '</strong> 项';
    }
}

/**
 * 重置筛选条件
 */
function resetFilter() {
    var searchInput = document.getElementById('searchDistributor');
    if (searchInput) searchInput.value = '';
    var levelSelect = document.getElementById('filterLevel');
    if (levelSelect) levelSelect.value = '';
    var statusSelect = document.getElementById('filterStatus');
    if (statusSelect) statusSelect.value = '';
    // 重置所有筛选下拉框
    document.querySelectorAll('.filter-select, .form-select').forEach(function(s) {
        s.value = '';
    });
    var searchInputs = document.querySelectorAll('.filter-input, .form-input[type="text"]');
    searchInputs.forEach(function(inp) {
        if (!inp.closest('.page-actions') && !inp.id.includes('searchDistributor')) {
            inp.value = '';
        }
    });
    filterTable();
    showToast('已重置筛选条件', 'success');
}

/**
 * 批量通过
 */
function batchApprove() {
    var selected = getSelectedIds();
    if (selected.length === 0) {
        showToast('请至少选择一项', 'error');
        return;
    }
    showToast('正在处理...', 'info');
    setTimeout(function() {
        showToast('已批量通过 ' + selected.length + ' 项', 'success');
        location.reload();
    }, 1000);
}

/**
 * 批量禁用
 */
function batchDisable() {
    var selected = getSelectedIds();
    if (selected.length === 0) {
        showToast('请至少选择一项', 'error');
        return;
    }
    showConfirmModal('批量禁用', '确定要禁用选中的 ' + selected.length + ' 项吗？此操作不可撤销。', function() {
        showToast('正在处理...', 'info');
        setTimeout(function() {
            showToast('已批量禁用 ' + selected.length + ' 项', 'success');
            location.reload();
        }, 1000);
    });
}

/**
 * 批量删除
 */
function batchDelete() {
    var selected = getSelectedIds();
    if (selected.length === 0) {
        showToast('请至少选择一项', 'error');
        return;
    }
    showConfirmModal('批量删除', '确定要删除选中的 ' + selected.length + ' 项吗？此操作不可恢复！', function() {
        showToast('正在处理...', 'info');
        setTimeout(function() {
            showToast('已批量删除 ' + selected.length + ' 项', 'success');
            location.reload();
        }, 1000);
    });
}

/**
 * 获取选中的ID列表
 * @returns {Array} 选中项的ID数组
 */
function getSelectedIds() {
    var selected = [];
    document.querySelectorAll('.row-checkbox:checked, .supplier-checkbox:checked, tbody input[type="checkbox"]:checked').forEach(function(cb) {
        var row = cb.closest('tr');
        if (row) {
            var idAttr = row.getAttribute('data-id') || row.getAttribute('data-distributor-id');
            if (idAttr) {
                selected.push(idAttr);
            }
        }
    });
    return selected;
}

function exportData(tableSelector, filename) {
    var table = tableSelector ? document.querySelector(tableSelector) : document.querySelector('table.data-table, table');
    if (!table) {
        showToast('未找到可导出的数据表格', 'error');
        return;
    }
    filename = filename || 'export_' + new Date().toISOString().slice(0, 10) + '.csv';

    var rows = [];
    var thead = table.querySelector('thead');
    if (thead) {
        var headerRow = [];
        thead.querySelectorAll('th').forEach(function(th) {
            headerRow.push('"' + (th.textContent || '').replace(/"/g, '""').trim() + '"');
        });
        if (headerRow.length > 0) rows.push(headerRow.join(','));
    }

    var tbody = table.querySelector('tbody');
    if (tbody) {
        tbody.querySelectorAll('tr').forEach(function(tr) {
            if (tr.style.display === 'none') return;
            var rowData = [];
            tr.querySelectorAll('td').forEach(function(td) {
                var text = (td.textContent || '').replace(/"/g, '""').trim();
                if (!/^\d+$/.test(text) && text.indexOf(',') !== -1) {
                    text = '"' + text + '"';
                }
                rowData.push(text);
            });
            if (rowData.length > 0) rows.push(rowData.join(','));
        });
    } else {
        table.querySelectorAll('tbody tr, tr').forEach(function(tr) {
            if (tr.style.display === 'none') return;
            var rowData = [];
            tr.querySelectorAll('td, th').forEach(function(cell) {
                var text = (cell.textContent || '').replace(/"/g, '""').trim();
                if (!/^\d+$/.test(text) && text.indexOf(',') !== -1) {
                    text = '"' + text + '"';
                }
                rowData.push(text);
            });
            if (rowData.length > 0) rows.push(rowData.join(','));
        });
    }

    if (rows.length <= 1 && rows.length > 0) {
        showToast('表格无数据可导出', 'warning');
        return;
    }

    var BOM = '\uFEFF';
    var csv = BOM + rows.join('\n');
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('导出成功: ' + filename, 'success');
}

function exportDistributors() {
    exportData('#distributorsTable, #distTable, .data-table', '分销商数据_' + new Date().toISOString().slice(0, 10) + '.csv');
}

function exportExcel(tableSelector, filename) {
    var table = tableSelector ? document.querySelector(tableSelector) : document.querySelector('table.data-table, table');
    if (!table) {
        showToast('未找到可导出的数据表格', 'error');
        return;
    }
    filename = filename || 'export_' + new Date().toISOString().slice(0, 10) + '.xls';

    var html = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="UTF-8"><!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>Sheet1</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]--></head><body>' + table.outerHTML + '</body></html>';
    var blob = new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('导出成功: ' + filename, 'success');
}

// ----- 支付渠道 -----

/**
 * 查看支付渠道详情
 * @param {string} id - 渠道ID
 */
function viewChannel(id) {
    window.location.href = 'payment-channel-detail.html?id=' + id;
}

/**
 * 切换支付渠道启用/禁用状态
 * @param {string} id - 渠道ID
 */
function toggleChannel(id) {
    showConfirmModal('切换渠道状态', '确定要切换该支付渠道的状态吗？', function() {
        showToast('正在处理...', 'info');
        setTimeout(function() {
            showToast('支付渠道状态已更新', 'success');
        }, 1000);
    });
}

// ----- 仪表盘 -----

/**
 * 刷新仪表盘数据
 */
function refreshDashboard() {
    showToast('正在刷新数据...', 'info');
    setTimeout(function() {
        showToast('数据已刷新', 'success');
    }, 1000);
}

/**
 * 导出报告
 */
function exportReport() {
    showConfirmModal('导出报告', '请选择导出格式：', function() {
        showToast('正在生成 Excel 报告...', 'info');
        setTimeout(function() {
            showToast('报告导出成功', 'success');
        }, 2000);
    }, function() {
        showToast('正在生成 PDF 报告...', 'info');
        setTimeout(function() {
            showToast('报告导出成功', 'success');
        }, 2000);
    });
}

// ----- 旧版兼容函数（保留） -----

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
    showConfirmModal('重置全局配置', '确定要重置全局配置吗？此操作将恢复所有配置为默认值。', function() {
        showToast('配置已重置', 'success');
    });
}

function viewAlertHistory() {
    showToast('查看告警历史');
}

function editAlertConfig() {
    showToast('编辑告警配置');
}

// 订单搜索
function searchOrders() {
    console.log('搜索订单');
}

function filterByStatus(status) {
    console.log('筛选状态:', status);
}

function validateRuleValue(input) {
    console.log('验证规则值:', input.value);
}

// 切换主标签页
function switchMainTab(tab) {
    document.querySelectorAll('.tab').forEach(function(t) {
        t.classList.remove('active');
    });
    document.querySelectorAll('.main-section').forEach(function(s) {
        s.hidden = true;
    });
    var tabBtn = document.querySelector('[onclick*="switchMainTab(\'' + tab + '\')"]');
    if (tabBtn) tabBtn.classList.add('active');
    var section = document.getElementById('section-' + tab);
    if (section) section.hidden = false;
}

function openAddDistributorModal() {
    window.location.href = 'distributor-form.html';
}

function refreshAuditList() {
    showToast('正在刷新...', 'info');
    setTimeout(function() {
        showToast('列表已刷新', 'success');
    }, 1000);
}

function exportPerformanceData() {
    showToast('正在导出数据，请稍候...', 'info');
    setTimeout(function() {
        showToast('数据导出成功', 'success');
    }, 1500);
}

function initPerformanceChart() {
    var ctx = document.getElementById('performanceChart');
    if (ctx && typeof Chart !== 'undefined') {
        new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['1月', '2月', '3月', '4月', '5月', '6月'],
                datasets: [{
                    label: 'GMV',
                    data: [3500000, 4200000, 4800000, 5100000, 5300000, 5600000],
                    borderColor: '#8b5cf6',
                    backgroundColor: 'rgba(139, 92, 246, 0.1)',
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { position: 'top' }
                }
            }
        });
    }
}

// ============================================
// 工具函数
// ============================================

var Utils = window.Utils || {
    debounce: function(fn, delay) {
        var timer = null;
        return function() {
            clearTimeout(timer);
            timer = setTimeout(fn, delay);
        };
    }
};

// ============================================
// 5.4 ESC 键行为（严格遵循规范）
// 监听 keydown 事件 (key === 'Escape'):
// 1. 关闭所有 .modal-overlay (display:flex/block)
// 2. 关闭所有 .modal (display:flex/block)
// 3. 移除 #confirmModal
// 4. 移除 #inputModal
// 5. 恢复 body overflow
// ============================================
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        // 关闭所有模态框遮罩
        document.querySelectorAll('.modal-overlay').forEach(function(modal) {
            if (modal.classList.contains('show')) {
                modal.classList.remove('show');
                document.body.style.overflow = '';
            }
        });
        // 关闭所有弹窗内容
        document.querySelectorAll('.modal').forEach(function(modal) {
            if (modal.style.display === 'flex' || modal.style.display === 'block') {
                modal.style.display = 'none';
                document.body.style.overflow = '';
            }
        });
        // 移除动态创建的确认框
        var confirmModal = document.getElementById('confirmModal');
        if (confirmModal) {
            confirmModal.remove();
            document.body.style.overflow = '';
        }
        // 移除动态创建的输入框
        var inputModal = document.getElementById('inputModal');
        if (inputModal) {
            inputModal.remove();
            document.body.style.overflow = '';
        }
    }
});

// ============================================
// 自定义弹窗组件
// showConfirmModal / showInputModal 完整实现
// ============================================

/**
 * 自定义确认对话框 - 完整实现
 * @param {string} title - 对话框标题
 * @param {string} message - 对话框消息内容
 * @param {function} onConfirm - 确认回调函数
 * @param {function} onCancel - 取消回调函数（可选）
 */
function showConfirmModal(title, message, onConfirm, onCancel) {
    var existing = document.getElementById('confirmModal');
    if (existing) existing.remove();

    var modal = document.createElement('div');
    modal.id = 'confirmModal';
    modal.className = 'modal-overlay';
    modal.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:10000;';
    modal.onclick = function(e) {
        if (e.target === modal) closeConfirmModal();
    };
    modal.innerHTML =
        '<div class="modal" style="background:white;border-radius:8px;padding:24px;max-width:400px;width:90%;box-shadow:0 20px 60px rgba(0,0,0,0.3);">' +
            '<div style="font-size:16px;font-weight:600;margin-bottom:12px;color:#111827;">' + (title || '确认操作') + '</div>' +
            '<div style="font-size:14px;color:#6B7280;margin-bottom:20px;line-height:1.5;">' + message + '</div>' +
            '<div style="display:flex;justify-content:flex-end;gap:8px;">' +
                '<button onclick="closeConfirmModal()" style="padding:8px 16px;border:1px solid #E5E7EB;border-radius:8px;background:white;color:#374151;font-size:13px;cursor:pointer;">取消</button>' +
                '<button id="confirmOkBtn" style="padding:8px 16px;border:none;border-radius:8px;background:#EF4444;color:white;font-size:13px;cursor:pointer;">确定</button>' +
            '</div>' +
        '</div>';
    document.body.appendChild(modal);

    document.getElementById('confirmOkBtn').onclick = function() {
        closeConfirmModal();
        if (typeof onConfirm === 'function') onConfirm();
    };

    // 取消按钮的事件绑定
    var cancelBtn = modal.querySelector('button');
    if (cancelBtn) {
        cancelBtn.onclick = function() {
            closeConfirmModal();
            if (typeof onCancel === 'function') onCancel();
        };
    }
}

/**
 * 关闭确认对话框
 */
function closeConfirmModal() {
    var modal = document.getElementById('confirmModal');
    if (modal) modal.remove();
}

/**
 * 自定义输入对话框 - 完整实现
 * @param {string} title - 对话框标题
 * @param {string} message - 提示消息
 * @param {function} onConfirm - 确认回调函数（接收输入值）
 * @param {function} onCancel - 取消回调函数（可选）
 */
function showInputModal(title, message, onConfirm, onCancel) {
    var existing = document.getElementById('inputModal');
    if (existing) existing.remove();

    var modal = document.createElement('div');
    modal.id = 'inputModal';
    modal.className = 'modal-overlay';
    modal.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:10000;';
    modal.onclick = function(e) {
        if (e.target === modal) closeInputModal();
    };
    modal.innerHTML =
        '<div class="modal" style="background:white;border-radius:8px;padding:24px;max-width:400px;width:90%;box-shadow:0 20px 60px rgba(0,0,0,0.3);">' +
            '<div style="font-size:16px;font-weight:600;margin-bottom:12px;color:#111827;">' + (title || '请输入') + '</div>' +
            '<div style="font-size:14px;color:#6B7280;margin-bottom:12px;line-height:1.5;">' + message + '</div>' +
            '<input type="text" id="inputModalField" style="width:100%;padding:10px 12px;border:1px solid #E5E7EB;border-radius:8px;font-size:14px;margin-bottom:20px;outline:none;box-sizing:border-box;" placeholder="请输入...">' +
            '<div style="display:flex;justify-content:flex-end;gap:8px;">' +
                '<button onclick="closeInputModal()" style="padding:8px 16px;border:1px solid #E5E7EB;border-radius:8px;background:white;color:#374151;font-size:13px;cursor:pointer;">取消</button>' +
                '<button id="inputOkBtn" style="padding:8px 16px;border:none;border-radius:8px;background:#2563EB;color:white;font-size:13px;cursor:pointer;">确定</button>' +
            '</div>' +
        '</div>';
    document.body.appendChild(modal);

    document.getElementById('inputOkBtn').onclick = function() {
        var val = document.getElementById('inputModalField').value;
        closeInputModal();
        if (typeof onConfirm === 'function') onConfirm(val);
    };

    // 取消按钮事件
    var cancelBtn = modal.querySelector('button');
    if (cancelBtn) {
        cancelBtn.onclick = function() {
            closeInputModal();
            if (typeof onCancel === 'function') onCancel();
        };
    }

    // 自动聚焦到输入框
    setTimeout(function() {
        var input = document.getElementById('inputModalField');
        if (input) input.focus();
    }, 100);
}

/**
 * 关闭输入对话框
 */
function closeInputModal() {
    var modal = document.getElementById('inputModal');
    if (modal) modal.remove();
}

var TableSort = {
    _state: {},

    init: function(tableSelector) {
        var self = this;
        var table = document.querySelector(tableSelector);
        if (!table) return;
        var headers = table.querySelectorAll('th.sortable');
        headers.forEach(function(th, colIndex) {
            th.style.cursor = 'pointer';
            th.setAttribute('data-sort-col', colIndex);
            if (!th.querySelector('.sort-icon')) {
                var icon = document.createElement('span');
                icon.className = 'sort-icon';
                icon.style.cssText = 'margin-left:4px;font-size:11px;color:var(--text-tertiary,#9CA3AF);';
                icon.textContent = ' ↕';
                th.appendChild(icon);
            }
            th.addEventListener('click', function() {
                self._toggle(tableSelector, colIndex, th);
            });
        });
    },

    _toggle: function(tableSelector, colIndex, th) {
        var table = document.querySelector(tableSelector);
        if (!table) return;
        var tbody = table.querySelector('tbody');
        if (!tbody) return;

        var key = tableSelector + '_' + colIndex;
        var dir = this._state[key] === 'asc' ? 'desc' : 'asc';
        this._state[key] = dir;

        var allHeaders = table.querySelectorAll('th.sortable');
        allHeaders.forEach(function(h) {
            var icon = h.querySelector('.sort-icon');
            if (icon) icon.textContent = ' ↕';
        });
        var icon = th.querySelector('.sort-icon');
        if (icon) icon.textContent = dir === 'asc' ? ' ↑' : ' ↓';

        var rows = Array.from(tbody.querySelectorAll('tr'));
        rows.sort(function(a, b) {
            var aVal = (a.querySelectorAll('td')[colIndex] || {}).textContent || '';
            var bVal = (b.querySelectorAll('td')[colIndex] || {}).textContent || '';
            var aNum = parseFloat(aVal.replace(/[^0-9.-]/g, ''));
            var bNum = parseFloat(bVal.replace(/[^0-9.-]/g, ''));
            if (!isNaN(aNum) && !isNaN(bNum)) {
                return dir === 'asc' ? aNum - bNum : bNum - aNum;
            }
            return dir === 'asc' ? aVal.localeCompare(bVal, 'zh-CN') : bVal.localeCompare(aVal, 'zh-CN');
        });
        rows.forEach(function(row) { tbody.appendChild(row); });

        var pgId = table.closest('[data-pg-table]');
        if (pgId && Pagination.instances) {
            var containerId = pgId.getAttribute('data-pg-table');
            for (var k in Pagination.instances) {
                if (Pagination.instances[k].tableSelector === tableSelector || Pagination.instances[k].tableSelector === ('#' + table.id)) {
                    Pagination.instances[k].rows = Array.from(tbody.querySelectorAll('tr'));
                    Pagination._updateView(k);
                    break;
                }
            }
        }
    }
};

function showEmptyState(containerSelector, message, actionText, actionFn) {
    var container = document.querySelector(containerSelector);
    if (!container) return;
    var html = '<div class="empty-state" style="text-align:center;padding:48px 24px;color:var(--text-tertiary,#9CA3AF);">';
    html += '<div style="font-size:48px;margin-bottom:16px;opacity:0.3;">📋</div>';
    html += '<div style="font-size:14px;margin-bottom:8px;color:var(--text-secondary,#6B7280);">' + (message || '暂无数据') + '</div>';
    if (actionText && typeof actionFn === 'function') {
        html += '<button class="empty-action-btn" style="margin-top:12px;padding:8px 20px;border:1px solid var(--primary-500);border-radius:8px;background:var(--primary-500);color:#fff;font-size:13px;cursor:pointer;" onclick="(' + actionFn.toString() + ')()">' + actionText + '</button>';
    }
    html += '</div>';
    container.innerHTML = html;
}

function showLoadingState(containerSelector, message) {
    var container = document.querySelector(containerSelector);
    if (!container) return;
    container.innerHTML = '<div class="loading-state" style="text-align:center;padding:48px 24px;color:var(--text-tertiary,#9CA3AF);"><div class="loading-spinner" style="width:40px;height:40px;border:3px solid var(--border-color,#E5E7EB);border-top-color:var(--primary-500);border-radius:50%;animation:spin .8s linear infinite;margin:0 auto 16px;"></div><div style="font-size:14px;color:var(--text-secondary,#6B7280);">' + (message || '加载中...') + '</div></div>';
}

var loadingSpinnerStyle = document.createElement('style');
loadingSpinnerStyle.textContent = '@keyframes spin{to{transform:rotate(360deg)}}';
document.head.appendChild(loadingSpinnerStyle);

// ============================================
// FuloMax 命名空间
// ============================================

var FuloMax = {
    toast: {
        show: function(message, type) {
            showToast(message, type);
        }
    },
    confirm: {
        show: function(title, message, onConfirm, onCancel) {
            showConfirmModal(title, message, onConfirm, onCancel);
        }
    },
    modal: {
        open: function(modalId) {
            openModal(modalId);
        },
        close: function(modalId) {
            closeModal(modalId);
        }
    },
    navigate: {
        to: function(url) {
            goTo(url);
        }
    },
    pagination: {
        init: function(config) { return Pagination.init(config); },
        goTo: function(containerId, page) { Pagination.goTo(containerId, page); },
        prev: function(containerId) { Pagination.prev(containerId); },
        next: function(containerId) { Pagination.next(containerId); }
    },
    export: {
        csv: function(tableSelector, filename) { exportData(tableSelector, filename); },
        excel: function(tableSelector, filename) { exportExcel(tableSelector, filename); }
    },
    table: {
        sort: function(tableSelector) { TableSort.init(tableSelector); }
    },
    state: {
        empty: function(container, msg, actionText, actionFn) { showEmptyState(container, msg, actionText, actionFn); },
        loading: function(container, msg) { showLoadingState(container, msg); }
    }
};

// ============================================
// 页面加载完成后初始化
// ============================================
window.addEventListener('DOMContentLoaded', function() {
    var styleEl = document.getElementById('stat-card-click-style');
    if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = 'stat-card-click-style';
        styleEl.textContent = '.stat-card-simple{cursor:pointer;}.stat-card-simple[data-href]:hover{box-shadow:var(--shadow-lg);transform:translateY(-3px);}.stat-card[data-href]{cursor:pointer;}.stat-card[data-href]:hover{box-shadow:var(--shadow-lg);transform:translateY(-3px);}' +
            '.pagination-bar{display:flex;align-items:center;justify-content:space-between;padding:16px 0;gap:12px;flex-wrap:wrap;}' +
            '.pagination-info{font-size:13px;color:var(--text-secondary);white-space:nowrap;}' +
            '.pagination-info b{color:var(--text-primary);}' +
            '.pagination-controls{display:flex;align-items:center;gap:4px;}' +
            '.pagination-btn{padding:6px 12px;border:1px solid var(--border-color,#E5E7EB);border-radius:6px;background:var(--bg-primary);color:var(--text-primary);font-size:13px;cursor:pointer;transition:all .2s;min-width:36px;text-align:center;}' +
            '.pagination-btn:hover:not(:disabled):not(.active){background:var(--primary-50,#EFF6FF);border-color:var(--primary-500);color:var(--primary-600);}' +
            '.pagination-btn.active{background:var(--primary-500);color:#fff;border-color:var(--primary-500);font-weight:600;}' +
            '.pagination-btn:disabled{opacity:.4;cursor:not-allowed;}' +
            '.pagination-ellipsis{padding:6px 4px;color:var(--text-tertiary,#9CA3AF);font-size:13px;}' +
            '.pagination-size{margin-left:auto;}' +
            '.pagination-size-select{padding:6px 10px;border:1px solid var(--border-color,#E5E7EB);border-radius:6px;font-size:13px;background:var(--bg-primary);color:var(--text-primary);cursor:pointer;}' +
            '.pagination-container{min-height:40px;}';
        document.head.appendChild(styleEl);
    }

    Pagination.autoInit();

    document.addEventListener('click', Pagination._handleClick.bind(Pagination));

    document.querySelectorAll('table.data-table, table').forEach(function(table) {
        if (table.querySelector('th.sortable')) {
            var selector = table.id ? '#' + table.id : 'table.' + (table.className || '').split(' ').filter(function(c) { return c; }).join('.');
            TableSort.init(selector);
        }
    });

    // 初始化业绩图表
    if (document.getElementById('performanceChart')) {
        initPerformanceChart();
    }

    // 绑定表格行复选框事件
    document.querySelectorAll('.row-checkbox').forEach(function(cb) {
        cb.addEventListener('change', updateSelectedCount);
    });

    // 绑定搜索输入（防抖）
    var searchInput = document.getElementById('searchDistributor');
    if (searchInput) {
        searchInput.addEventListener('input', Utils.debounce(filterTable, 300));
    }

    // ============================================
    // 全局 data-action 事件委托框架
    // 支持所有使用 data-action 属性的按钮自动触发对应函数
    // ============================================
    initGlobalDataActionHandler();

    // ============================================
    // 全局 stat-card-simple 点击跳转事件委托
    // 为所有带 data-href 的统计卡片添加点击导航
    // ============================================
    document.addEventListener('click', function(e) {
        var card = e.target.closest('.stat-card-simple[data-href], .stat-card[data-href]');
        if (!card) return;
        var href = card.getAttribute('data-href');
        if (href) {
            e.preventDefault();
            window.location.href = href;
        }
    });
});

/**
 * 初始化全局 data-action 事件处理器
 * 通过事件委托机制，统一处理所有 [data-action] 按钮的点击事件
 * 
 * 支持的标准 action 类型：
 * - edit: 编辑操作 (需配合 data-target 和 data-id)
 * - view: 查看详情 (需配合 data-target 和 data-id)
 * - delete: 删除操作 (需配合 data-target 和 data-id)
 * - pass/approve: 审核通过 (需配合 data-index 或 data-id)
 * - reject: 驳回操作 (需配合 data-index 或 data-id)
 * - save: 保存操作
 * - close: 关闭弹窗 (需配合 data-target 指定弹窗ID)
 * - toggle: 状态切换 (需配合 data-target, data-id, data-status)
 */
function initGlobalDataActionHandler() {
    document.addEventListener('click', function(e) {
        var btn = e.target.closest('[data-action]');
        if (!btn) return;

        e.preventDefault();
        e.stopPropagation();

        var action = btn.getAttribute('data-action');
        var target = btn.getAttribute('data-target') || '';
        var id = btn.getAttribute('data-id') || btn.getAttribute('data-index') || '';
        var status = btn.getAttribute('data-status') || '';
        var name = btn.getAttribute('data-name') || '';

        console.log('[data-action] 触发:', { action: action, target: target, id: id, status: status });

        // 根据不同的 action 类型分发到对应的处理函数
        switch (action) {
            case 'edit':
                handleDataActionEdit(target, id);
                break;
            case 'view':
                handleDataActionView(target, id);
                break;
            case 'delete':
                handleDataActionDelete(target, id, name);
                break;
            case 'pass':
            case 'approve':
                handleDataActionApprove(id, target);
                break;
            case 'reject':
                handleDataActionReject(id, target);
                break;
            case 'save':
                handleDataActionSave(target);
                break;
            case 'close':
                if (target) closeModal(target);
                break;
            case 'toggle':
                handleDataActionToggle(target, id, status, name);
                break;
            case 'reset-password':
                handleDataActionResetPassword(target, id, name);
                break;
            case 'batch-approve':
            case 'batch-reject':
                handleBatchOperation(action);
                break;
            case 'search':
            case 'query':
                if (typeof filterTable === 'function') filterTable();
                else showToast('查询完成', 'info');
                break;
            case 'reset':
                if (typeof resetFilter === 'function') resetFilter();
                else if (typeof resetAllFilter === 'function') resetAllFilter();
                else showToast('已重置', 'info');
                break;
            case 'create':
                handleDataActionCreate(target);
                break;
            case 'confirm':
                handleDataActionConfirm(btn);
                break;
            case 'audit':
                handleDataActionAudit(id, target);
                break;
            case 'export':
                handleDataActionExport(target);
                break;
            case 'batch-enable':
                handleBatchOperation('batch-enable');
                break;
            case 'batch-disable':
                handleBatchOperation('batch-disable');
                break;
            case 'download':
                handleDataActionDownload(btn);
                break;
            case 'switch-main-tab':
                handleDataActionSwitchTab(btn);
                break;
            case 'toast':
                if (target) showToast(target, 'info');
                else showToast('功能开发中', 'info');
                break;
            // === Phase 1 新增: 修复80个损坏按钮的 action 处理器 ===
            case 'upload':
                handleDataActionUpload(btn);
                break;
            case 'renew':
                handleDataActionRenew(btn);
                break;
            case 'terminate':
                handleDataActionTerminate(btn);
                break;
            case 'enable':
                handleDataActionEnable(target, id, name);
                break;
            case 'disable':
                handleDataActionDisable(target, id, name);
                break;
            case 'switch-tab':
                handleDataActionSwitchTabByBtn(btn);
                break;
            case 'navigate':
                handleDataActionNavigate(btn);
                break;
            case 'goto-step':
                handleDataActionGotoStep(btn);
                break;
            case 'switch-type':
                handleDataActionSwitchType(btn);
                break;
            case 'unlock':
                handleDataActionUnlock(target, id, name);
                break;
            case 'batch-delete':
                handleDataActionBatchDelete();
                break;
            case 'more':
                handleDataActionMore(btn);
                break;
            default:
                // 尝试从注册的自定义处理器中查找
                if (typeof ActionRouter !== 'undefined' && ActionRouter.handlers[action]) {
                    ActionRouter.handlers[action](btn);
                } else {
                    console.warn('[data-action] 未知的 action 类型:', action);
                    showToast('操作类型未实现: ' + action, 'warning');
                }
        }
    });
}

// ============================================
// data-action 标准处理函数
// ============================================

/**
 * 全局 ActionRouter - 允许页面注册自定义 action 处理器
 * 使用方式: ActionRouter.register('myAction', function(btn) { ... });
 */
var ActionRouter = {
    handlers: {},
    register: function(action, handler) {
        this.handlers[action] = handler;
    },
    unregister: function(action) {
        delete this.handlers[action];
    }
};

/**
 * 处理编辑操作
 * @param {string} target - 目标类型 (product/supplier/user/等)
 * @param {string} id - 记录ID
 */
function handleDataActionEdit(target, id) {
    if (!id) {
        showToast('缺少记录ID', 'error');
        return;
    }
    
    console.log('[编辑]', target, id);
    
    // 根据目标类型调用对应的编辑函数
    switch (target) {
        case 'product':
            if (typeof editProduct === 'function') editProduct(id);
            else showEditModal('editProductModal', id);
            break;
        case 'supplier':
            if (typeof editSupplier === 'function') editSupplier(id);
            else showEditModal('editSupplierModal', id);
            break;
        case 'operator':
            if (typeof editOperator === 'function') editOperator(id);
            else showEditModal('editOperatorModal', id);
            break;
        case 'role':
            if (typeof editRole === 'function') editRole(id);
            else showEditModal('editRoleModal', id);
            break;
        case 'member-level':
        case 'level':
            if (typeof editLevel === 'function') editLevel(id);
            else showEditModal('levelModal', id);
            break;
        case 'category':
            if (typeof editCategory === 'function') editCategory(id);
            else showEditModal('categoryModal', id);
            break;
        case 'attribute':
            if (typeof editAttribute === 'function') editAttribute(id);
            else showEditModal('attributeModal', id);
            break;
        case 'param':
            if (typeof editParam === 'function') editParam(id);
            else showEditModal('paramModal', id);
            break;
        case 'contract':
            if (typeof viewContract === 'function') viewContract(id);
            else showToast('查看合同: ' + id, 'info');
            break;
        case 'rule':
            if (typeof editRule === 'function') editRule(id);
            else showEditModal('ruleModal', id);
            break;
        case 'distributor':
            if (typeof editDistributor === 'function') editDistributor(id);
            else showEditModal('distributorModal', id);
            break;
        case 'commission-rule':
            if (typeof editCommissionRule === 'function') editCommissionRule(id);
            else showEditModal('commissionRuleModal', id);
            break;
        case 'commission':
            if (typeof editCommission === 'function') editCommission(id);
            else showToast('编辑佣金: ' + id, 'info');
            break;
        case 'settlement':
            if (typeof editSettlement === 'function') editSettlement(id);
            else showToast('编辑结算: ' + id, 'info');
            break;
        default:
            showToast('正在打开' + target + '编辑界面: ' + id, 'info');
    }
}

/**
 * 处理查看详情操作
 * @param {string} target - 目标类型
 * @param {string} id - 记录ID
 */
function handleDataActionView(target, id) {
    if (!id) {
        showToast('缺少记录ID', 'error');
        return;
    }
    
    console.log('[查看]', target, id);
    
    switch (target) {
        case 'product':
            if (typeof viewProduct === 'function') viewProduct(id);
            else if (typeof viewMallOrder === 'function' && id.indexOf('MALL') === 0) viewMallOrder(id);
            else showModalWithData('detailModal', id);
            break;
        case 'supplier':
            if (typeof viewSupplier === 'function') viewSupplier(id);
            else showModalWithData('supplierDetailModal', id);
            break;
        case 'order':
            if (typeof viewOrder === 'function') viewOrder(id);
            else showModalWithData('orderDetailModal', id);
            break;
        case 'distributor':
            if (typeof viewDistributor === 'function') viewDistributor(id);
            else showModalWithData('distributorDetailModal', id);
            break;
        case 'allocation':
            if (typeof viewAllocation === 'function') viewAllocation(id);
            else showToast('查看分配明细: ' + id, 'info');
            break;
        case 'log':
            if (typeof viewLog === 'function') viewLog(id);
            else showToast('查看日志: ' + id, 'info');
            break;
        case 'commission':
            if (typeof viewCommission === 'function') viewCommission(id);
            else if (document.getElementById('detailModal')) openModal('detailModal');
            else showToast('查看佣金详情: ' + id, 'info');
            break;
        case 'settlement':
            if (typeof viewSettlement === 'function') viewSettlement(id);
            else showToast('查看结算详情: ' + id, 'info');
            break;
        case 'contract':
            if (typeof viewContract === 'function') viewContract(id);
            else showToast('查看合同: ' + id, 'info');
            break;
        default:
            showToast('正在加载' + target + '详情: ' + id, 'info');
    }
}

/**
 * 处理删除操作
 * @param {string} target - 目标类型
 * @param {string} id - 记录ID
 * @param {string} name - 显示名称(可选)
 */
function handleDataActionDelete(target, id, name) {
    if (!id) {
        showToast('缺少记录ID', 'error');
        return;
    }
    
    var displayName = name || id;
    var targetName = getTargetDisplayName(target);
    
    showConfirmModal(
        '确认删除',
        '确定要删除该' + targetName + '吗？\n\n' + displayName + '\n\n此操作不可撤销！',
        function() {
            console.log('[删除确认]', target, id);
            
            // 尝试调用页面特定的删除函数
            var deleteFuncName = 'delete' + target.charAt(0).toUpperCase() + target.slice(1);
            if (typeof window[deleteFuncName] === 'function') {
                window[deleteFuncName](id);
            } else {
                // 模拟删除成功
                showToast(targetName + '删除成功: ' + displayName, 'success');
                
                // 尝试从DOM中移除对应的行
                var row = document.querySelector('[data-id="' + id + '"]');
                if (row && row.closest('tr')) {
                    row.closest('tr').remove();
                }
            }
        }
    );
}

/**
 * 处理审核通过操作
 * @param {string} id - 记录索引或ID
 * @param {string} target - 目标类型
 */
function handleDataActionApprove(id, target) {
    console.log('[通过]', target, id);
    
    if (typeof approveProduct === 'function') {
        approveProduct(id);
    } else if (typeof approveSupplier === 'function') {
        approveSupplier(id);
    } else if (typeof approveDistributor === 'function') {
        approveDistributor(id);
    } else if (typeof confirmApprove === 'function') {
        confirmApprove(id);
    } else {
        showConfirmModal(
            '审核通过',
            '确定要通过该记录的审核吗？',
            function() {
                showToast('审核通过成功', 'success');
                updateRowStatusUI(id, 'passed', '通过');
            }
        );
    }
}

/**
 * 处理驳回操作
 * @param {string} id - 记录索引或ID
 * @param {string} target - 目标类型
 */
function handleDataActionReject(id, target) {
    console.log('[驳回]', target, id);
    
    if (typeof openRejectModal === 'function') {
        openRejectModal(id);
    } else if (typeof rejectProduct === 'function') {
        rejectProduct(id);
    } else if (typeof rejectSupplier === 'function') {
        rejectSupplier(id);
    } else {
        showInputModal(
            '驳回原因',
            '请输入驳回原因：',
            function(reason) {
                if (reason && reason.length < 5) {
                    showToast('驳回原因至少5个字符', 'error');
                    return false; // 保持弹窗打开
                }
                showToast('已驳回，原因: ' + reason, 'error');
                updateRowStatusUI(id, 'rejected', '驳回');
                return true; // 关闭弹窗
            }
        );
    }
}

/**
 * 处理保存操作
 * @param {string} target - 目标表单名称
 */
function handleDataActionSave(target) {
    console.log('[保存]', target);
    
    var formId = target + 'Form' || 'editForm';
    var form = document.getElementById(formId);
    
    if (form && !validateForm(form)) {
        return;
    }
    
    showToast('正在保存数据...', 'info');
    
    setTimeout(function() {
        showToast('保存成功！', 'success');
        
        // 关闭可能的编辑弹窗
        var modalIds = ['editModal', 'editProductModal', 'editSupplierModal', 'addModal'];
        modalIds.forEach(function(mid) {
            var modal = document.getElementById(mid);
            if (modal && modal.style.display !== 'none') {
                closeModal(mid);
            }
        });
    }, 800);
}

/**
 * 处理状态切换操作
 * @param {string} target - 目标类型
 * @param {string} id - 记录ID
 * @param {string} status - 目标状态
 * @param {string} name - 显示名称
 */
function handleDataActionToggle(target, id, status, name) {
    var displayName = name || id;
    var statusText = status === 'disabled' || status === 'inactive' ? '禁用/下架' : '启用/上架';
    
    showConfirmModal(
        '状态切换',
        '确定要' + statusText + '该记录吗？\n\n' + displayName,
        function() {
            showToast(displayName + ' 已' + statusText, 'success');
            updateRowStatusUI(id, status, statusText);
        }
    );
}

/**
 * 处理重置密码操作
 * @param {string} target - 目标类型
 * @param {string} id - 用户ID
 * @param {string} name - 用户名
 */
function handleDataActionResetPassword(target, id, name) {
    var displayName = name || id;
    
    showConfirmModal(
        '重置密码',
        '确定要重置用户 "' + displayName + '" 的密码吗？\n\n重置后密码将发送至用户注册邮箱。',
        function() {
            showToast(displayName + ' 的密码已重置并发送邮件通知', 'success');
        }
    );
}

/**
 * 处理创建操作 (data-action="create")
 * 尝试打开对应 target 的新建弹窗
 * @param {string} target - 目标类型
 */
function handleDataActionCreate(target) {
    if (!target) {
        showToast('正在打开新建界面', 'info');
        return;
    }
    
    var modalMap = {
        'product': 'productCreateModal',
        'supplier': 'supplierFormModal',
        'category': 'categoryModal',
        'rating': 'ratingModal',
        'sign': 'contractSignModal',
        'role': 'roleModal',
        'operator': 'operatorModal',
        'distributor': 'distributorModal',
        'rule': 'ruleModal',
        'commission-rule': 'commissionRuleModal',
        'level': 'levelModal'
    };
    
    var modalId = modalMap[target];
    if (modalId && document.getElementById(modalId)) {
        openModal(modalId);
    } else {
        // 尝试调用页面特定的创建函数
        var createFuncName = 'openCreate' + target.charAt(0).toUpperCase() + target.slice(1) + 'Modal';
        if (typeof window[createFuncName] === 'function') {
            window[createFuncName]();
        } else {
            showToast('正在新建' + getTargetDisplayName(target), 'info');
        }
    }
}

/**
 * 处理确认操作 (data-action="confirm")
 * 显示确认对话框，确认后执行 data-next-action 或自定义逻辑
 * @param {HTMLElement} btn - 触发事件的按钮元素
 */
function handleDataActionConfirm(btn) {
    var message = btn.getAttribute('data-message') || '确定要执行此操作吗？';
    var nextAction = btn.getAttribute('data-next-action') || '';
    
    showConfirmModal(
        '确认操作',
        message,
        function() {
            // 如果有指定下一步 action，尝试调用
            if (nextAction && typeof window[nextAction] === 'function') {
                window[nextAction]();
            } else {
                showToast('操作已执行', 'success');
            }
        }
    );
}

/**
 * 处理审核操作 (data-action="audit")
 * @param {string} id - 记录ID
 * @param {string} target - 目标类型
 */
function handleDataActionAudit(id, target) {
    if (!id) {
        showToast('缺少记录ID', 'error');
        return;
    }
    
    // 尝试打开审核弹窗
    var modalMap = {
        'commission': 'auditModal'
    };
    
    var modalId = modalMap[target] || 'auditModal';
    if (document.getElementById(modalId)) {
        // 如果存在页面特定的 openAuditModal 函数则调用
        if (typeof openAuditModal === 'function') {
            openAuditModal(id);
        } else {
            openModal(modalId);
        }
    } else {
        showToast('正在打开审核界面: ' + id, 'info');
    }
}

/**
 * 处理导出操作 (data-action="export")
 * @param {string} target - 导出目标类型
 */
function handleDataActionExport(target) {
    // 尝试调用页面特定的导出函数
    var exportFuncName = target ? 'export' + target.charAt(0).toUpperCase() + target.slice(1) : '';
    if (exportFuncName && typeof window[exportFuncName] === 'function') {
        window[exportFuncName]();
    } else if (typeof exportData === 'function') {
        exportData();
    } else {
        showToast('正在导出数据，请稍候...', 'info');
        setTimeout(function() {
            showToast('导出成功', 'success');
        }, 1000);
    }
}

/**
 * 处理下载操作 (data-action="download")
 * @param {HTMLElement} btn - 触发事件的按钮元素
 */
function handleDataActionDownload(btn) {
    var fileInfo = btn.getAttribute('data-file') || btn.getAttribute('data-target') || '';
    var id = btn.getAttribute('data-id') || '';
    
    // 尝试调用页面特定的下载函数
    if (typeof downloadFile === 'function') {
        downloadFile(fileInfo, id);
    } else {
        showToast('正在下载' + (fileInfo || '文件') + '...', 'info');
        setTimeout(function() {
            showToast('下载成功', 'success');
        }, 1000);
    }
}

/**
 * 处理标签页切换 (data-action="switch-main-tab")
 * @param {HTMLElement} btn - 触发事件的按钮元素
 */
function handleDataActionSwitchTab(btn) {
    var tab = btn.getAttribute('data-tab') || '';
    if (!tab) return;
    
    // 更新 tab 按钮状态
    var tabBtns = btn.closest('.main-tabs');
    if (tabBtns) {
        tabBtns.querySelectorAll('.main-tab-btn').forEach(function(t) {
            t.classList.remove('active');
        });
        btn.classList.add('active');
    }
    
    // 切换对应的内容区域
    var sections = document.querySelectorAll('[data-tab-section]');
    if (sections.length > 0) {
        sections.forEach(function(s) {
            if (s.getAttribute('data-tab-section') === tab) {
                s.style.display = '';
            } else {
                s.style.display = 'none';
            }
        });
    } else {
        // 尝试通过函数切换
        if (typeof switchMainTab === 'function') {
            switchMainTab(tab);
        } else if (typeof switchTab === 'function') {
            switchTab(tab);
        }
    }
}

/**
 * 处理批量操作
 * @param {string} action - 操作类型 (batch-approve/batch-reject/batch-enable/batch-disable)
 */
function handleBatchOperation(action) {
    var checked = document.querySelectorAll('.row-checkbox:checked');
    
    // batch-enable/batch-disable 可以不要求选择记录
    if (action === 'batch-enable' || action === 'batch-disable') {
        var actionText = action === 'batch-enable' ? '批量启用/上架' : '批量禁用/下架';
        
        // 尝试调用页面特定的处理函数
        if (action === 'batch-enable' && typeof batchEnable === 'function') {
            batchEnable();
            return;
        } else if (action === 'batch-disable' && typeof batchDisable === 'function') {
            batchDisable();
            return;
        } else if (action === 'batch-enable' && typeof batchShelf === 'function') {
            batchShelf();
            return;
        } else if (action === 'batch-disable' && typeof batchOffline === 'function') {
            batchOffline();
            return;
        } else if (action === 'batch-enable' && typeof batchOnline === 'function') {
            batchOnline();
            return;
        }
        
        if (checked.length === 0) {
            showToast('请先选择要操作的记录', 'warning');
            return;
        }
        
        showConfirmModal(
            actionText,
            '确定要对选中的 ' + checked.length + ' 条记录执行' + actionText + '操作吗？',
            function() {
                showToast(actionText + '成功，共处理 ' + checked.length + ' 条记录', 'success');
            }
        );
        return;
    }
    
    if (checked.length === 0) {
        showToast('请先选择要操作的记录', 'warning');
        return;
    }
    
    var actionText = action === 'batch-approve' ? '批量通过' : '批量驳回';
    var modalId = action === 'batch-approve' ? 'batchApproveModal' : 'batchRejectModal';
    
    // 检查是否有专门的批量处理弹窗
    if (document.getElementById(modalId)) {
        openModal(modalId);
    } else if (action === 'batch-approve' && typeof batchApprove === 'function') {
        batchApprove();
    } else if (action === 'batch-reject' && typeof batchReject === 'function') {
        batchReject();
    } else {
        showConfirmModal(
            actionText,
            '确定要对选中的 ' + checked.length + ' 条记录执行' + actionText + '操作吗？',
            function() {
                showToast(actionText + '成功，共处理 ' + checked.length + ' 条记录', 'success');
                
                // 更新选中行的状态
                checked.forEach(function(cb) {
                    var row = cb.closest('tr');
                    if (row) {
                        updateRowStatusUI(row, action === 'batch-approve' ? 'passed' : 'rejected', '');
                    }
                });
            }
        );
    }
}

// ============================================
// 辅助工具函数
// ============================================

/**
 * 获取目标类型的中文显示名称
 * @param {string} target - 目标类型
 * @returns {string} 中文名称
 */
function getTargetDisplayName(target) {
    var names = {
        'product': '商品',
        'supplier': '供应商',
        'user': '用户',
        'operator': '运营人员',
        'role': '角色',
        'member-level': '会员等级',
        'level': '等级',
        'category': '分类',
        'attribute': '属性',
        'param': '参数',
        'contract': '合同',
        'rule': '规则',
        'distributor': '分销商',
        'commission-rule': '佣金规则',
        'commission': '佣金',
        'settlement': '结算',
        'sign': '合同',
        'rating': '等级',
        'order': '订单',
        'allocation': '分配'
    };
    return names[target] || target;
}

/**
 * 打开编辑模态框（通用）
 * @param {string} modalId - 弹窗ID
 * @param {string} id - 记录ID
 */
function showEditModal(modalId, id) {
    var modal = document.getElementById(modalId);
    if (modal) {
        openModal(modalId);
        showToast('正在加载编辑数据: ' + id, 'info');
    } else {
        showToast('编辑功能开发中: ' + id, 'info');
    }
}

/**
 * 显示带数据的模态框
 * @param {string} modalId - 弹窗ID
 * @param {string} id - 记录ID
 */
function showModalWithData(modalId, id) {
    var modal = document.getElementById(modalId);
    if (modal) {
        openModal(modalId);
        showToast('正在加载数据详情: ' + id, 'info');
    } else {
        showToast('详情: ' + id, 'info');
    }
}

/**
 * 简单表单验证
 * @param {HTMLFormElement} form - 表单元素
 * @returns {boolean} 是否验证通过
 */
function validateForm(form) {
    var requiredFields = form.querySelectorAll('[required]');
    var isValid = true;
    
    requiredFields.forEach(function(field) {
        if (!field.value.trim()) {
            field.focus();
            var label = form.querySelector('label[for="' + field.id + '"]') || field.previousElementSibling;
            var fieldName = label ? label.textContent.replace(/\*/g, '').trim() : '此字段';
            showToast('请填写' + fieldName, 'error');
            isValid = false;
        }
    });
    
    return isValid;
}

/**
 * 验证邮箱格式
 * @param {string} email - 邮箱地址
 * @returns {boolean} 是否合法
 */
function validateEmail(email) {
    var re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

/**
 * 验证手机号格式（中国大陆）
 * @param {string} phone - 手机号码
 * @returns {boolean} 是否合法
 */
function validatePhone(phone) {
    var re = /^1[3-9]\d{9}$/;
    return re.test(phone);
}

/**
 * 验证URL格式
 * @param {string} url - URL字符串
 * @returns {boolean} 是否合法
 */
function validateUrl(url) {
    var re = /^https?:\/\/.+/;
    return re.test(url);
}

/**
 * 通用必填字段验证
 * @param {string|Array} value - 字段值或值数组
 * @returns {boolean} 是否非空
 */
function validateRequired(value) {
    if (!value) return false;
    if (Array.isArray(value)) return value.length > 0;
    return String(value).trim().length > 0;
}

/**
 * 批量操作前置验证：检查是否有选中项
 * @param {string} selector - checkbox选择器
 * @param {string} actionName - 操作名称（用于提示）
 * @returns {NodeList|boolean} 选中项列表或false
 */
function validateBatch(selector, actionName) {
    var checked = document.querySelectorAll(selector + ':checked');
    if (checked.length === 0) {
        showToast('请先选择要' + (actionName || '操作') + '的项', 'warning');
        return false;
    }
    return checked;
}

/**
 * 显示字段级错误提示
 * @param {HTMLElement|string} field - 字段元素或字段ID
 * @param {string} message - 错误消息
 */
function showFieldError(field, message) {
    var el = typeof field === 'string' ? document.getElementById(field) : field;
    if (!el) return;
    el.classList.add('field-error');
    var existing = el.parentNode.querySelector('.field-error-msg');
    if (existing) existing.remove();
    var msg = document.createElement('span');
    msg.className = 'field-error-msg';
    msg.textContent = message;
    el.parentNode.appendChild(msg);
}

/**
 * 清除字段级错误提示
 * @param {HTMLElement|string} field - 字段元素或字段ID
 */
function clearFieldError(field) {
    var el = typeof field === 'string' ? document.getElementById(field) : field;
    if (!el) return;
    el.classList.remove('field-error');
    var existing = el.parentNode.querySelector('.field-error-msg');
    if (existing) existing.remove();
}

/**
 * 清除表单中所有字段级错误
 * @param {HTMLFormElement} form - 表单元素
 */
function clearAllFieldErrors(form) {
    var errors = form.querySelectorAll('.field-error');
    errors.forEach(function(el) { el.classList.remove('field-error'); });
    var msgs = form.querySelectorAll('.field-error-msg');
    msgs.forEach(function(el) { el.remove(); });
}

/**
 * 更新行状态的 UI 表现
 * @param {string|HTMLElement} rowOrId - 行元素或行ID
 * @param {string} newStatus - 新状态
 * @param {string} statusText - 状态文本
 */
function updateRowStatusUI(rowOrId, newStatus, statusText) {
    var row = null;
    
    if (typeof rowOrId === 'string') {
        row = document.querySelector('tr[data-index="' + rowOrId + '"]') ||
              document.querySelector('[data-id="' + rowOrId + '"]').closest('tr');
    } else {
        row = rowOrId;
    }
    
    if (row) {
        var statusCell = row.querySelector('.status-tag, .status-badge');
        if (statusCell) {
            statusCell.className = 'status-tag ' + newStatus;
            statusCell.textContent = statusText || getStatusText(newStatus);
        }
    }
}

/**
 * 获取状态文本
 * @param {string} status - 状态码
 * @returns {string} 状态文本
 */
function getStatusText(status) {
    var map = {
        'passed': '已通过',
        'rejected': '已驳回',
        'pending': '待审核',
        'active': '正常',
        'inactive': '停用',
        'disabled': '已禁用',
        'enabled': '已启用'
    };
    return map[status] || status;
}

// ============================================
// Phase 1 新增: 13个 action 处理器实现
// 修复80个损坏按钮
// ============================================

/**
 * 处理上传操作 (data-action="upload")
 * @param {HTMLElement} btn - 触发事件的按钮元素
 */
function handleDataActionUpload(btn) {
    var target = btn.getAttribute('data-target') || '';
    var id = btn.getAttribute('data-id') || '';
    
    console.log('[上传]', target, id);
    
    // 尝试调用页面特定的上传函数
    if (typeof openUploadModal === 'function') {
        openUploadModal(id);
    } else if (typeof uploadFile === 'function') {
        uploadFile(target, id);
    } else {
        showToast('正在打开上传界面...', 'info');
        
        // 尝试打开上传弹窗
        var uploadModalId = target ? target + 'UploadModal' : 'uploadModal';
        var modal = document.getElementById(uploadModalId);
        if (modal) {
            openModal(uploadModalId);
        } else {
            showToast('上传功能开发中', 'info');
        }
    }
}

/**
 * 处理续期操作 (data-action="renew")
 * @param {HTMLElement} btn - 触发事件的按钮元素
 */
function handleDataActionRenew(btn) {
    var target = btn.getAttribute('data-target') || '';
    var id = btn.getAttribute('data-id') || '';
    var name = btn.getAttribute('data-name') || id;
    
    console.log('[续期]', target, id);
    
    showConfirmModal(
        '续期操作',
        '确定要为 "' + name + '" 办理续期吗？',
        function() {
            showToast(name + ' 续期申请已提交', 'success');
            
            // 尝试调用页面特定的续期函数
            if (typeof renewRecord === 'function') {
                renewRecord(id);
            }
        }
    );
}

/**
 * 处理终止操作 (data-action="terminate")
 * @param {HTMLElement} btn - 触发事件的按钮元素
 */
function handleDataActionTerminate(btn) {
    var target = btn.getAttribute('data-target') || '';
    var id = btn.getAttribute('data-id') || '';
    var name = btn.getAttribute('data-name') || id;
    
    console.log('[终止]', target, id);
    
    showConfirmModal(
        '终止操作',
        '确定要终止 "' + name + '" 吗？\n\n此操作不可撤销！',
        function() {
            showToast(name + ' 已终止', 'success');
            
            // 更新UI状态
            updateRowStatusUI(id, 'terminated', '已终止');
            
            // 尝试调用页面特定的终止函数
            if (typeof terminateRecord === 'function') {
                terminateRecord(id);
            }
        }
    );
}

/**
 * 处理启用操作 (data-action="enable")
 * @param {string} target - 目标类型
 * @param {string} id - 记录ID
 * @param {string} name - 显示名称
 */
function handleDataActionEnable(target, id, name) {
    var displayName = name || id;
    var targetName = getTargetDisplayName(target);
    
    console.log('[启用]', target, id);
    
    showConfirmModal(
        '启用' + targetName,
        '确定要启用 "' + displayName + '" 吗？',
        function() {
            showToast(displayName + ' 已启用', 'success');
            updateRowStatusUI(id, 'enabled', '已启用');
            
            // 尝试调用页面特定的启用函数
            var enableFuncName = 'enable' + target.charAt(0).toUpperCase() + target.slice(1);
            if (typeof window[enableFuncName] === 'function') {
                window[enableFuncName](id);
            }
        }
    );
}

/**
 * 处理禁用操作 (data-action="disable")
 * @param {string} target - 目标类型
 * @param {string} id - 记录ID
 * @param {string} name - 显示名称
 */
function handleDataActionDisable(target, id, name) {
    var displayName = name || id;
    var targetName = getTargetDisplayName(target);
    
    console.log('[禁用]', target, id);
    
    showConfirmModal(
        '禁用' + targetName,
        '确定要禁用 "' + displayName + '" 吗？\n\n此操作不可撤销！',
        function() {
            showToast(displayName + ' 已禁用', 'success');
            updateRowStatusUI(id, 'disabled', '已禁用');
            
            // 尝试调用页面特定的禁用函数
            var disableFuncName = 'disable' + target.charAt(0).toUpperCase() + target.slice(1);
            if (typeof window[disableFuncName] === 'function') {
                window[disableFuncName](id);
            } else if (typeof batchDisable === 'function' && target === 'distributor') {
                disableDistributor(id);
            }
        }
    );
}

/**
 * 处理标签页切换 (data-action="switch-tab") - 按钮触发版本
 * @param {HTMLElement} btn - 触发事件的按钮元素
 */
function handleDataActionSwitchTabByBtn(btn) {
    var tab = btn.getAttribute('data-tab') || '';
    var tabGroup = btn.getAttribute('data-tab-group') || '';
    
    if (!tab) {
        console.warn('[switch-tab] 缺少 data-tab 属性');
        return;
    }
    
    console.log('[切换标签页]', tab, tabGroup);
    
    // 如果有标签组，只在该组内切换
    if (tabGroup) {
        var groupBtns = document.querySelectorAll('[data-tab-group="' + tabGroup + '"][data-action="switch-tab"]');
        groupBtns.forEach(function(b) {
            b.classList.remove('active');
        });
        btn.classList.add('active');
        
        // 切换对应的内容区域
        var sections = document.querySelectorAll('[data-tab-group="' + tabGroup + '"][data-tab-content]');
        sections.forEach(function(s) {
            if (s.getAttribute('data-tab-content') === tab) {
                s.style.display = '';
            } else {
                s.style.display = 'none';
            }
        });
    } else {
        // 兼容旧的 switch-main-tab 逻辑
        handleDataActionSwitchTab(btn);
    }
}

/**
 * 处理导航操作 (data-action="navigate")
 * @param {HTMLElement} btn - 触发事件的按钮元素
 */
function handleDataActionNavigate(btn) {
    var url = btn.getAttribute('data-url') || btn.getAttribute('data-target') || '';
    var page = btn.getAttribute('data-page') || '';
    
    console.log('[导航]', url, page);
    
    if (url) {
        if (url.indexOf('http') === 0 || url.indexOf('/') === 0) {
            window.location.href = url;
        } else {
            goTo(url);
        }
    } else if (page) {
        goToPage(page);
    } else {
        showToast('导航目标未指定', 'warning');
    }
}

/**
 * 处理跳转到步骤 (data-action="goto-step")
 * @param {HTMLElement} btn - 触发事件的按钮元素
 */
function handleDataActionGotoStep(btn) {
    var step = btn.getAttribute('data-step') || '';
    var wizard = btn.getAttribute('data-wizard') || '';
    
    console.log('[跳转步骤]', step, wizard);
    
    if (!step) {
        showToast('目标步骤未指定', 'warning');
        return;
    }
    
    // 隐藏所有步骤
    var steps = wizard 
        ? document.querySelectorAll('[data-wizard="' + wizard + '"] [data-step]')
        : document.querySelectorAll('[data-step]');
    
    steps.forEach(function(s) {
        s.style.display = 'none';
        s.classList.remove('active');
    });
    
    // 显示目标步骤
    var targetStep = wizard
        ? document.querySelector('[data-wizard="' + wizard + '"] [data-step="' + step + '"]')
        : document.querySelector('[data-step="' + step + '"]');
    
    if (targetStep) {
        targetStep.style.display = '';
        targetStep.classList.add('active');
        showToast('已切换到步骤 ' + step, 'info');
        
        // 更新步骤指示器
        if (typeof updateStepIndicator === 'function') {
            updateStepIndicator(step);
        }
    } else {
        showToast('步骤 ' + step + ' 不存在', 'error');
    }
}

/**
 * 处理类型切换 (data-action="switch-type")
 * @param {HTMLElement} btn - 触发事件的按钮元素
 */
function handleDataActionSwitchType(btn) {
    var type = btn.getAttribute('data-type') || '';
    var typeGroup = btn.getAttribute('data-type-group') || '';
    
    console.log('[切换类型]', type, typeGroup);
    
    if (!type) {
        showToast('目标类型未指定', 'warning');
        return;
    }
    
    // 更新按钮状态
    if (typeGroup) {
        var groupBtns = document.querySelectorAll('[data-type-group="' + typeGroup + '"][data-action="switch-type"]');
        groupBtns.forEach(function(b) {
            b.classList.remove('active');
        });
        btn.classList.add('active');
    }
    
    // 切换对应的内容区域
    var contents = typeGroup
        ? document.querySelectorAll('[data-type-group="' + typeGroup + '"][data-type-content]')
        : document.querySelectorAll('[data-type-content]');
    
    contents.forEach(function(c) {
        if (c.getAttribute('data-type-content') === type) {
            c.style.display = '';
        } else {
            c.style.display = 'none';
        }
    });
    
    // 尝试调用页面特定的处理函数
    if (typeof onTypeSwitch === 'function') {
        onTypeSwitch(type);
    }
}

/**
 * 处理解锁操作 (data-action="unlock")
 * @param {string} target - 目标类型
 * @param {string} id - 记录ID
 * @param {string} name - 显示名称
 */
function handleDataActionUnlock(target, id, name) {
    var displayName = name || id;
    var targetName = getTargetDisplayName(target);
    
    console.log('[解锁]', target, id);
    
    showConfirmModal(
        '解除锁定',
        '确定要解除 "' + displayName + '" 的锁定状态吗？',
        function() {
            showToast(displayName + ' 已解锁', 'success');
            updateRowStatusUI(id, 'active', '正常');
            
            // 尝试调用页面特定的解锁函数
            if (typeof unlockRecord === 'function') {
                unlockRecord(id);
            }
        }
    );
}

/**
 * 处理批量删除操作 (data-action="batch-delete")
 */
function handleDataActionBatchDelete() {
    var checked = document.querySelectorAll('.row-checkbox:checked, tbody input[type="checkbox"]:checked');
    
    if (checked.length === 0) {
        showToast('请先选择要删除的记录', 'warning');
        return;
    }
    
    showConfirmModal(
        '批量删除',
        '确定要删除选中的 ' + checked.length + ' 条记录吗？\n\n此操作不可恢复！',
        function() {
            showToast('已批量删除 ' + checked.length + ' 条记录', 'success');
            
            // 从DOM中移除选中的行
            checked.forEach(function(cb) {
                var row = cb.closest('tr');
                if (row) row.remove();
            });
            
            // 更新选择计数
            if (typeof updateSelectedCount === 'function') {
                updateSelectedCount();
            }
        }
    );
}

/**
 * 处理更多操作 (data-action="more")
 * @param {HTMLElement} btn - 触发事件的按钮元素
 */
function handleDataActionMore(btn) {
    var menuId = btn.getAttribute('data-menu') || '';
    var dropdown = btn.nextElementSibling;
    
    console.log('[更多操作]', menuId);
    
    // 切换下拉菜单显示
    if (dropdown && dropdown.classList.contains('dropdown-menu')) {
        var isVisible = dropdown.style.display !== 'none';
        dropdown.style.display = isVisible ? 'none' : 'block';
        
        // 点击其他地方关闭菜单
        if (!isVisible) {
            setTimeout(function() {
                document.addEventListener('click', function closeMenu(e) {
                    if (!btn.contains(e.target) && !dropdown.contains(e.target)) {
                        dropdown.style.display = 'none';
                        document.removeEventListener('click', closeMenu);
                    }
                });
            }, 10);
        }
    } else if (menuId && document.getElementById(menuId)) {
        var menu = document.getElementById(menuId);
        var isVisible = menu.style.display !== 'none';
        menu.style.display = isVisible ? 'none' : 'block';
    } else {
        showToast('更多功能开发中', 'info');
    }
}

// ============================================
// Phase 2 新增: 补全15个缺失的业务函数
// ============================================

// ----- 用户管理模块 -----

/**
 * 查看用户详情
 * @param {string} id - 用户ID
 */
function viewUser(id) {
    console.log('[查看用户]', id);
    
    if (typeof viewUserDetail === 'function') {
        viewUserDetail(id);
    } else if (document.getElementById('userDetailModal')) {
        openModal('userDetailModal');
        showToast('正在加载用户详情: ' + id, 'info');
    } else {
        window.location.href = 'user-management.html?id=' + id;
    }
}

/**
 * 从详情页编辑用户
 * @param {string} id - 用户ID
 */
function editUserFromDetail(id) {
    console.log('[从详情编辑用户]', id);
    
    if (typeof editUser === 'function') {
        editUser(id);
    } else {
        showConfirmModal(
            '编辑用户',
            '确定要编辑该用户吗？',
            function() {
                showToast('正在打开用户编辑界面: ' + id, 'info');
            }
        );
    }
}

/**
 * 保存用户信息
 */
function saveUser() {
    var form = document.getElementById('userForm') || document.getElementById('editForm');
    
    if (form && !validateForm(form)) {
        return;
    }
    
    showToast('正在保存用户信息...', 'info');
    setTimeout(function() {
        showToast('用户信息保存成功！', 'success');
        
        var modal = document.getElementById('editModal') || document.getElementById('userEditModal');
        if (modal) closeModal(modal.id);
    }, 800);
}

/**
 * 确认删除用户
 * @param {string} id - 用户ID
 */
function confirmDeleteUser(id) {
    showConfirmModal(
        '删除用户',
        '确定要删除该用户吗？此操作不可恢复！',
        function() {
            showToast('用户已删除', 'success');
            
            // 从DOM移除行
            var row = document.querySelector('[data-id="' + id + '"]');
            if (row && row.closest('tr')) {
                row.closest('tr').remove();
            }
        }
    );
}

/**
 * 筛选用户列表
 */
function filterUser() {
    var searchInput = document.getElementById('searchUser');
    var searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
    
    var table = document.querySelector('#usersTable, .data-table');
    if (!table) return;
    
    var tbody = table.querySelector('tbody');
    if (!tbody) return;
    
    var rows = tbody.querySelectorAll('tr');
    rows.forEach(function(row) {
        var text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
}

/**
 * 重置用户筛选条件
 */
function resetUserFilter() {
    var searchInput = document.getElementById('searchUser');
    if (searchInput) searchInput.value = '';
    
    document.querySelectorAll('.filter-select, .form-select').forEach(function(s) {
        s.value = '';
    });
    
    filterUser();
    showToast('用户筛选条件已重置', 'success');
}

// ----- 会员管理模块 -----

/**
 * 查看会员详情
 * @param {string} id - 会员ID
 */
function viewMember(id) {
    console.log('[查看会员]', id);
    
    if (document.getElementById('memberDetailModal')) {
        openModal('memberDetailModal');
        showToast('正在加载会员详情: ' + id, 'info');
    } else {
        showToast('查看会员: ' + id, 'info');
    }
}

/**
 * 编辑会员
 * @param {string} id - 会员ID
 */
function editMember(id) {
    console.log('[编辑会员]', id);
    
    if (document.getElementById('memberEditModal')) {
        openModal('memberEditModal');
        showToast('正在加载会员数据: ' + id, 'info');
    } else {
        showConfirmModal(
            '编辑会员',
            '确定要编辑该会员吗？',
            function() {
                showToast('正在打开会员编辑界面: ' + id, 'info');
            }
        );
    }
}

/**
 * 保存会员信息
 */
function saveMember() {
    var form = document.getElementById('memberForm') || document.getElementById('editForm');
    
    if (form && !validateForm(form)) {
        return;
    }
    
    showToast('正在保存会员信息...', 'info');
    setTimeout(function() {
        showToast('会员信息保存成功！', 'success');
        
        var modal = document.getElementById('memberEditModal') || document.getElementById('editModal');
        if (modal) closeModal(modal.id);
    }, 800);
}

/**
 * 筛选会员列表
 */
function filterMember() {
    var searchInput = document.getElementById('searchMember');
    var searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
    
    var table = document.querySelector('#membersTable, .data-table');
    if (!table) return;
    
    var tbody = table.querySelector('tbody');
    if (!tbody) return;
    
    var rows = tbody.querySelectorAll('tr');
    rows.forEach(function(row) {
        var text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
}

/**
 * 重置会员筛选条件
 */
function resetMemberFilter() {
    var searchInput = document.getElementById('searchMember');
    if (searchInput) searchInput.value = '';
    
    document.querySelectorAll('.filter-select, .form-select').forEach(function(s) {
        s.value = '';
    });
    
    filterMember();
    showToast('会员筛选条件已重置', 'success');
}

// ----- 会员等级管理模块 -----

/**
 * 添加会员等级
 */
function addMemberLevel() {
    console.log('[添加会员等级]');
    
    if (document.getElementById('levelModal')) {
        openModal('levelModal');
    } else if (typeof openAddLevelModal === 'function') {
        openAddLevelModal();
    } else {
        showToast('正在打开新建等级界面...', 'info');
    }
}

/**
 * 编辑会员等级
 * @param {string} id - 等级ID
 */
function editMemberLevel(id) {
    console.log('[编辑会员等级]', id);
    
    if (typeof editLevel === 'function') {
        editLevel(id);
    } else if (document.getElementById('levelModal')) {
        openModal('levelModal');
        showToast('正在加载等级数据: ' + id, 'info');
    } else {
        showToast('编辑等级: ' + id, 'info');
    }
}

/**
 * 保存会员等级
 */
function saveMemberLevel() {
    var form = document.getElementById('levelForm') || document.getElementById('editForm');
    
    if (form && !validateForm(form)) {
        return;
    }
    
    showToast('正在保存等级配置...', 'info');
    setTimeout(function() {
        showToast('等级配置保存成功！', 'success');
        
        var modal = document.getElementById('levelModal') || document.getElementById('editModal');
        if (modal) closeModal(modal.id);
    }, 800);
}

/**
 * 切换会员等级状态（启用/禁用）
 * @param {string} id - 等级ID
 * @param {string} currentStatus - 当前状态
 */
function toggleMemberLevelStatus(id, currentStatus) {
    var newStatus = currentStatus === 'enabled' ? 'disabled' : 'enabled';
    var statusText = newStatus === 'enabled' ? '启用' : '禁用';
    
    showConfirmModal(
        statusText + '等级',
        '确定要' + statusText + '该等级吗？',
        function() {
            showToast('等级已' + statusText, 'success');
            updateRowStatusUI(id, newStatus, statusText === '启用' ? '已启用' : '已禁用');
        }
    );
}

// ----- 通用标签页切换 -----

/**
 * 切换标签页（通用版本）
 * @param {string} tabName - 标签名称
 */
function switchTab(tabName) {
    console.log('[切换标签页]', tabName);
    
    // 更新标签按钮状态
    document.querySelectorAll('.tab-btn, [data-tab]').forEach(function(btn) {
        btn.classList.remove('active');
        if (btn.getAttribute('data-tab') === tabName ||
            btn.getAttribute('onclick') && btn.getAttribute('onclick').indexOf(tabName) > -1) {
            btn.classList.add('active');
        }
    });
    
    // 切换内容区域
    document.querySelectorAll('.tab-content, [data-tab-content]').forEach(function(content) {
        if (content.getAttribute('data-tab-content') === tabName ||
            content.id === 'tab-' + tabName) {
            content.style.display = '';
        } else {
            content.style.display = 'none';
        }
    });
    
    // 尝试调用页面特定的切换函数
    if (typeof switchMainTab === 'function' && tabName) {
        switchMainTab(tabName);
    }
}
