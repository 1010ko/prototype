/* ============================================================
   FuloMax 统一分页组件 v1.0
   功能：表内数据分页、页码切换、每页条数切换
   用法：FuloMax.Pagination.init({ tbody: '#tableId tbody', pageSize: 10 })
   ============================================================ */

(function () {
  var Pagination = function (options) {
    this.opts = Object.assign({
      tbody: null,
      container: null,
      pageSize: 10,
      pageSizes: [10, 20, 50, 100],
      showInfo: true,
      showSizeChanger: true,
      showQuickJumper: false,
      onPageChange: null,
      total: null
    }, options);

    this.currentPage = 1;
    this.totalRows = 0;
    this.totalPages = 1;
    this.allRows = [];
    this.initialized = false;

    this._init();
  };

  Pagination.prototype._init = function () {
    var self = this;

    if (typeof self.opts.tbody === 'string') {
      self.opts.tbody = document.querySelector(self.opts.tbody);
    }
    if (!self.opts.tbody) {
      console.warn('[Pagination] tbody not found');
      return;
    }

    self.allRows = Array.from(self.opts.tbody.querySelectorAll('tr'));
    self.totalRows = self.opts.total !== null ? self.opts.total : self.allRows.length;
    self.totalPages = Math.ceil(self.totalRows / self.opts.pageSize);

    if (typeof self.opts.container === 'string') {
      var el = document.querySelector(self.opts.container);
      if (el) { self._container = el; }
    }
    if (!self._container) {
      self._container = document.createElement('div');
      self._container.className = 'pagination';
      self.opts.tbody.closest('.content-card')?.appendChild(self._container) ||
        self.opts.tbody.parentNode.parentNode.appendChild(self._container);
    }

    self._render();
    self._goPage(1);
    self.initialized = true;
  };

  Pagination.prototype._render = function () {
    var self = this;
    var c = self._container;
    c.innerHTML = '';

    var info = document.createElement('div');
    info.className = 'pagination-info';
    c.appendChild(info);
    self._infoEl = info;

    if (self.opts.showSizeChanger) {
      var sizeEl = document.createElement('div');
      sizeEl.className = 'pagination-size';
      sizeEl.innerHTML = '<span style="font-size:12px;color:var(--text-tertiary);">每页</span>';
      var sel = document.createElement('select');
      sel.className = 'form-select';
      sel.style.cssText = 'width:auto;min-width:70px;height:32px;padding:0 8px;font-size:12px;margin:0 4px;';
      self.opts.pageSizes.forEach(function (s) {
        var opt = document.createElement('option');
        opt.value = s;
        opt.textContent = s + ' 条';
        if (s === self.opts.pageSize) opt.selected = true;
        sel.appendChild(opt);
      });
      sel.addEventListener('change', function () {
        self.opts.pageSize = parseInt(sel.value);
        self.totalPages = Math.ceil(self.totalRows / self.opts.pageSize);
        self._goPage(1);
        self._renderPageBtns();
      });
      sizeEl.appendChild(sel);
      sizeEl.appendChild(document.createTextNode(' 条'));
      c.appendChild(sizeEl);
    }

    var btns = document.createElement('div');
    btns.className = 'pagination-btns';
    c.appendChild(btns);
    self._btnsEl = btns;

    if (self.opts.showQuickJumper) {
      var jumper = document.createElement('div');
      jumper.className = 'pagination-jumper';
      jumper.style.cssText = 'display:flex;align-items:center;gap:4px;margin-left:12px;';
      var jpLabel = document.createElement('span');
      jpLabel.style.cssText = 'font-size:12px;color:var(--text-tertiary);';
      jpLabel.textContent = '跳至';
      var jpInput = document.createElement('input');
      jpInput.type = 'number';
      jpInput.min = 1;
      jpInput.max = self.totalPages;
      jpInput.style.cssText = 'width:50px;height:32px;text-align:center;border:1px solid var(--border-primary);border-radius:var(--radius-sm);font-size:12px;padding:0 4px;';
      var jpGo = document.createElement('button');
      jpGo.className = 'page-btn';
      jpGo.style.cssText = 'width:auto;padding:0 8px;font-size:12px;';
      jpGo.textContent = 'Go';
      jpGo.addEventListener('click', function () {
        var p = parseInt(jpInput.value);
        if (p >= 1 && p <= self.totalPages) { self._goPage(p); self._renderPageBtns(); }
      });
      jpInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { jpGo.click(); }
      });
      jumper.appendChild(jpLabel);
      jumper.appendChild(jpInput);
      jumper.appendChild(jpGo);
      c.appendChild(jumper);
    }

    self._renderPageBtns();
  };

  Pagination.prototype._renderPageBtns = function () {
    var self = this;
    var btns = self._btnsEl;
    btns.innerHTML = '';

    var prev = document.createElement('button');
    prev.className = 'page-btn';
    prev.innerHTML = '&lt;';
    prev.disabled = self.currentPage <= 1;
    prev.addEventListener('click', function () { self._goPage(self.currentPage - 1); self._renderPageBtns(); });
    btns.appendChild(prev);

    var tp = self.totalPages;
    var cp = self.currentPage;
    var start = Math.max(1, cp - 2);
    var end = Math.min(tp, cp + 2);

    if (start > 1) {
      self._addPageBtn(btns, 1);
      if (start > 2) {
        var ellipsis = document.createElement('span');
        ellipsis.style.cssText = 'padding:0 4px;color:var(--text-quaternary);font-size:12px;';
        ellipsis.textContent = '…';
        btns.appendChild(ellipsis);
      }
    }

    for (var i = start; i <= end; i++) {
      self._addPageBtn(btns, i);
    }

    if (end < tp) {
      if (end < tp - 1) {
        var ellipsis2 = document.createElement('span');
        ellipsis2.style.cssText = 'padding:0 4px;color:var(--text-quaternary);font-size:12px;';
        ellipsis2.textContent = '…';
        btns.appendChild(ellipsis2);
      }
      self._addPageBtn(btns, tp);
    }

    var next = document.createElement('button');
    next.className = 'page-btn';
    next.innerHTML = '&gt;';
    next.disabled = self.currentPage >= tp;
    next.addEventListener('click', function () { self._goPage(self.currentPage + 1); self._renderPageBtns(); });
    btns.appendChild(next);
  };

  Pagination.prototype._addPageBtn = function (container, pageNum) {
    var self = this;
    var btn = document.createElement('button');
    btn.className = 'page-btn' + (pageNum === self.currentPage ? ' active' : '');
    btn.textContent = pageNum;
    btn.addEventListener('click', function () { self._goPage(pageNum); self._renderPageBtns(); });
    container.appendChild(btn);
  };

  Pagination.prototype._goPage = function (page) {
    var self = this;
    self.currentPage = Math.max(1, Math.min(page, self.totalPages));

    var start = (self.currentPage - 1) * self.opts.pageSize;
    var end = start + self.opts.pageSize;

    self.allRows.forEach(function (row, idx) {
      row.style.display = (idx >= start && idx < end) ? '' : 'none';
    });

    var from = self.totalRows === 0 ? 0 : start + 1;
    var to = Math.min(end, self.totalRows);
    if (self._infoEl) {
      self._infoEl.textContent = '共 ' + self.totalRows + ' 条记录，显示第 ' + from + '-' + to + ' 条';
    }

    if (typeof self.opts.onPageChange === 'function') {
      self.opts.onPageChange(self.currentPage, self.allRows.slice(start, end));
    }
  };

  Pagination.prototype.refresh = function (newTotal) {
    var self = this;
    if (newTotal !== undefined) { self.totalRows = newTotal; }
    self.allRows = Array.from(self.opts.tbody.querySelectorAll('tr'));
    if (newTotal === undefined) { self.totalRows = self.allRows.length; }
    self.totalPages = Math.ceil(self.totalRows / self.opts.pageSize);
    self._goPage(1);
    self._renderPageBtns();
  };

  Pagination.prototype.setData = function (dataArray, total) {
    var self = this;
    self.allRows = dataArray;
    self.totalRows = total !== undefined ? total : dataArray.length;
    self.totalPages = Math.ceil(self.totalRows / self.opts.pageSize);
    self._goPage(1);
    self._renderPageBtns();
  };

  if (!window.FuloMax) { window.FuloMax = {}; }
  window.FuloMax.initPagination = function (options) {
    return new Pagination(options);
  };
  window.FuloMax.Pagination = Pagination;
})();
