/**
 * MultiLang —— 原型共享多语言组件
 *
 * 复刻 platform-front `apps/admin/src/components/MultiLang.vue` 的样子与行为，
 * 用原生 JS 实现（原型无构建、无框架，不能引 vue-i18n / Vue 组件）。
 *
 * 真项目行为对照（逐条实现，勿自行简化）：
 *  - 左侧 240px 常驻语言导航：国旗 + 名称 + 代码 + 状态图标
 *  - 状态四态自动算，不手工维护：
 *      master  ★ 蓝  = 母版语言且已就绪
 *      done    ✓ 绿  = 已填字段数 ≥ 总字段数
 *      warning ! 黄  = 填了但没填全；或母版未就绪
 *      empty   ○ 灰  = 一个字段都没填
 *  - 母版锁（lockTranslationUntilMasterReady）：母版必填项没填 → 其余语言点不动
 *  - 母版失效弹回（watch masterReady）：母版从 ready 变回不 ready → 当前语言自动切回母版
 *  - 套用母版内容（applyMaster）：把母版文案灌进当前语言当草稿
 *  - 翻译进度：仅非母版语言显示 filled/total
 *  - 字段性质图例：G 全局字段（各语言共用）/ i 国际化字段（逐语言存）
 *
 * 用法：
 *   var ml = MultiLang.create({
 *     mount: '#langHost',              // 挂载点
 *     langs: ['zh-CN','en-US'],        // 语言全集（真项目由「全球化配置→语言管理」给）
 *     masterLang: 'zh-CN',
 *     data: displayData,               // { lang: { field: value } }，直接读写这个对象
 *     i18nFields: function(){ return ['name','brief']; },   // 参与统计的国际化字段（可随模板变）
 *     masterRequired: ['name'],        // 母版就绪判据：这些字段非空才算 ready
 *     masterRequiredLabel: '商品名称', // 可选：锁定提示里对 masterRequired 的人话说法（默认拼 key）
 *     renderContent: function(lang, api){ return '<html>'; },  // 右侧面板 HTML
 *     onLangChange: function(lang){},  // 可选
 *   });
 *   ml.refresh();        // 数据变了重画（导航状态 + 内容面板）
 *   ml.refreshNav();     // 只重画导航（输入时高频调用，避免重建输入框丢焦点）
 */
(function (global) {
  'use strict';

  var LANG_CONFIGS = {
    'zh-CN': { name: '简体中文', flag: '🇨🇳' },
    'zh-HK': { name: '繁體中文（香港）', flag: '🇭🇰' },
    'zh-TW': { name: '繁體中文（台灣）', flag: '🇹🇼' },
    'en-US': { name: 'English', flag: '🇺🇸' },
    'ja-JP': { name: '日本語', flag: '🇯🇵' },
    'ko-KR': { name: '한국어', flag: '🇰🇷' },
    'es-ES': { name: 'Español', flag: '🇪🇸' },
    'fr-FR': { name: 'Français', flag: '🇫🇷' },
    'de-DE': { name: 'Deutsch', flag: '🇩🇪' },
    'pt-PT': { name: 'Português', flag: '🇵🇹' },
    'ru-RU': { name: 'Русский', flag: '🇷🇺' },
    'ar-SA': { name: 'العربية', flag: '🇸🇦' },
    'th-TH': { name: 'ไทย', flag: '🇹🇭' },
    'vi-VN': { name: 'Tiếng Việt', flag: '🇻🇳' },
    'id-ID': { name: 'Bahasa Indonesia', flag: '🇮🇩' },
    'ms-MY': { name: 'Bahasa Melayu', flag: '🇲🇾' }
  };

  var STATUS_ICON = { master: '★', done: '✓', warning: '!', empty: '○' };

  function langInfo(code) {
    return LANG_CONFIGS[code] || { name: code, flag: '🌐' };
  }

  function create(opts) {
    var host = typeof opts.mount === 'string' ? document.querySelector(opts.mount) : opts.mount;
    if (!host) { console.warn('[MultiLang] 挂载点不存在:', opts.mount); return null; }

    var langs = opts.langs || ['zh-CN'];
    var masterLang = opts.masterLang || langs[0];
    var data = opts.data || {};
    var masterRequired = opts.masterRequired || [];
    var currentLang = masterLang;

    function i18nFields() {
      var f = opts.i18nFields;
      return (typeof f === 'function' ? f() : f) || [];
    }

    function ensure(lang) {
      if (!data[lang]) data[lang] = {};
      return data[lang];
    }

    function nonEmpty(v) { return v !== undefined && v !== null && String(v).trim() !== ''; }

    // 母版就绪 = 母版语言的必填项全部非空
    function isMasterReady() {
      var d = data[masterLang] || {};
      return masterRequired.every(function (k) { return nonEmpty(d[k]); });
    }

    function filledCount(lang) {
      var d = data[lang] || {};
      return i18nFields().filter(function (k) { return nonEmpty(d[k]); }).length;
    }

    function calcStatus(lang) {
      if (lang === masterLang) return isMasterReady() ? 'master' : 'warning';
      var total = i18nFields().length;
      var filled = filledCount(lang);
      if (filled === 0) return 'empty';
      if (filled >= total) return 'done';
      return 'warning';
    }

    // 母版未就绪 → 其余语言锁定
    function isDisabled(lang) {
      return lang !== masterLang && !isMasterReady();
    }

    function selectLang(lang) {
      if (isDisabled(lang)) {
        // masterRequired 是字段 key，直接抛给用户会露出英文 key；
        // 传了 masterRequiredLabel 就用人话，没传保持原样（向后兼容）
        var names = opts.masterRequiredLabel || masterRequired.join('、');
        toast('请先填完母版语言（' + langInfo(masterLang).name + '）的' + (names || '必填项'), 'warning');
        return;
      }
      currentLang = lang;
      refresh();
      if (opts.onLangChange) opts.onLangChange(lang);
    }

    function applyMaster() {
      if (currentLang === masterLang) return;
      ensure(currentLang);
      var m = data[masterLang] || {};
      i18nFields().forEach(function (k) { if (nonEmpty(m[k])) data[currentLang][k] = m[k]; });
      refresh();
      toast('已套用母版内容，请按需翻译', 'success');
    }

    // 母版就绪状态翻转时的联动：不 ready 了就把用户弹回母版
    function syncMasterReady(wasReady) {
      if (wasReady && !isMasterReady() && currentLang !== masterLang) {
        currentLang = masterLang;
        refresh();
        toast('母版语言必填项已清空，已切回母版', 'warning');
        return true;
      }
      return false;
    }

    function toast(msg, type) {
      if (typeof showToast === 'function') showToast(msg, type);
      else if (global.FuloMax && FuloMax.toast) FuloMax.toast.show(msg, type);
    }

    function navHtml() {
      var items = langs.map(function (lang) {
        var c = langInfo(lang), st = calcStatus(lang), dis = isDisabled(lang);
        return '<div class="ml-nav-item' + (currentLang === lang ? ' active' : '') + (dis ? ' disabled' : '') + '"' +
                 ' data-lang="' + lang + '"' +
                 (dis ? ' title="请先填完母版语言的必填项"' : '') + '>' +
                 '<span class="ml-flag">' + c.flag + '</span>' +
                 '<div class="ml-info"><div class="ml-name">' + c.name + '</div>' +
                 '<div class="ml-code">' + lang + (lang === masterLang ? ' · 母版' : '') + '</div></div>' +
                 '<span class="ml-status ' + st + '">' + STATUS_ICON[st] + '</span>' +
               '</div>';
      }).join('');

      var tip = !isMasterReady()
        ? '<div class="ml-tip"><i class="fas fa-info-circle"></i> 先填完母版语言（' + langInfo(masterLang).name +
          '）的必填项，其余语言才可编辑</div>'
        : '';

      var prog = '';
      if (currentLang !== masterLang) {
        var total = i18nFields().length, filled = filledCount(currentLang);
        var pct = total ? Math.round(filled / total * 100) : 0;
        prog = '<div class="ml-progress"><div class="ml-progress-title">翻译进度</div>' +
               '<div class="ml-bar"><div class="ml-fill" style="width:' + pct + '%"></div></div>' +
               '<div class="ml-progress-text">' + filled + '/' + total + ' 字段完成</div></div>';
      }

      return '<div class="ml-nav-panel">' +
               '<div class="ml-nav-title"><i class="fas fa-globe"></i> 语言版本</div>' +
               '<div class="ml-nav-list">' + items + '</div>' +
               tip + prog +
               '<div class="ml-legend"><div class="ml-legend-title">字段类型</div>' +
                 '<div class="ml-legend-item"><span class="ml-fb global">G</span><span>全局字段（各语言共用）</span></div>' +
                 '<div class="ml-legend-item"><span class="ml-fb i18n">i</span><span>国际化字段（逐语言填）</span></div>' +
               '</div>' +
             '</div>';
    }

    function contentHtml() {
      var inner = opts.renderContent ? opts.renderContent(currentLang, api) : '';
      var ref = '';
      if (currentLang !== masterLang) {
        var mv = masterRequired.length ? (data[masterLang] || {})[masterRequired[0]] : '';
        ref = '<div class="ml-master-ref">' +
                '<span>母版参考（' + langInfo(masterLang).name + '）：<strong>' + (mv || '—') + '</strong></span>' +
                '<button type="button" class="btn btn-default btn-small" data-ml-apply-master>' +
                  '<i class="fas fa-copy" style="margin-right:4px;"></i>套用母版内容</button>' +
              '</div>';
      }
      return '<div class="ml-content-panel">' + ref + inner + '</div>';
    }

    function refresh() {
      host.innerHTML = '<div class="ml-wrapper">' + navHtml() + contentHtml() + '</div>';
      bind();
    }

    // 只重画导航：输入过程中调用，避免重建内容面板导致输入框丢焦点
    function refreshNav() {
      var panel = host.querySelector('.ml-nav-panel');
      if (!panel) return refresh();
      var tmp = document.createElement('div');
      tmp.innerHTML = navHtml();
      panel.replaceWith(tmp.firstChild);
      bindNav();
    }

    function bindNav() {
      host.querySelectorAll('.ml-nav-item').forEach(function (el) {
        el.onclick = function () { selectLang(el.dataset.lang); };
      });
    }

    function bind() {
      bindNav();
      var btn = host.querySelector('[data-ml-apply-master]');
      if (btn) btn.onclick = applyMaster;
    }

    var api = {
      refresh: refresh,
      refreshNav: refreshNav,
      selectLang: selectLang,
      applyMaster: applyMaster,
      syncMasterReady: syncMasterReady,
      isMasterReady: isMasterReady,
      isDisabled: isDisabled,
      calcStatus: calcStatus,
      filledCount: filledCount,
      ensure: ensure,
      get currentLang() { return currentLang; },
      get masterLang() { return masterLang; },
      get langs() { return langs.slice(); },
      get data() { return data; },
      // 实际填了内容的语言（母版恒含）——提交体的 displayLangs 用它现算
      filledLangs: function () {
        return langs.filter(function (l) { return l === masterLang || filledCount(l) > 0; });
      },
      // 字段角标：G 全局 / i 国际化
      badge: function (kind) {
        return kind === 'global'
          ? '<span class="ml-fb global" title="全局字段：各语言共用一份">G</span>'
          : '<span class="ml-fb i18n" title="国际化字段：每种语言各存一份">i</span>';
      }
    };

    refresh();
    return api;
  }

  global.MultiLang = { create: create, LANG_CONFIGS: LANG_CONFIGS, langInfo: langInfo };
})(window);
