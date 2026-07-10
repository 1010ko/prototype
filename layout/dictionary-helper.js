/**
 * FuloMax 字典数据管理工具
 * 版本: v1.0
 * 日期: 2026-04-27
 * 用途: 统一管理属性字典数据的加载和渲染
 */

var FuloMaxDict = (function() {
    var _cache = {};
    var _callbacks = {};

    /**
     * 字典数据（P0阶段核心字典）
     * 生产环境应从API动态加载
     */
    var _dictionaryData = {
        "DICT006": {
            name: "商品分类定义",
            code: "product_category",
            items: [
                {code:"TELECOM", label:"话费充值", value:"telecom"},
                {code:"VIDEO", label:"视频会员", value:"video"},
                {code:"GAME", label:"游戏充值", value:"game"},
                {code:"MUSIC", label:"音乐会员", value:"music"},
                {code:"ELECTRONICS", label:"电子产品", value:"electronics"},
                {code:"CLOTHING", label:"服装鞋帽", value:"clothing"},
                {code:"FOOD", label:"食品生鲜", value:"food"},
                {code:"BOOK", label:"图书音像", value:"book"}
            ]
        },
        "DICT007": {
            name: "商品类型定义",
            code: "product_type",
            items: [
                {code:"DIGITAL", label:"数字权益", value:"digital"},
                {code:"PHYSICAL", label:"实物商品", value:"physical"},
                {code:"SERVICE", label:"虚拟服务", value:"service"},
                {code:"CARD", label:"卡券兑换", value:"card"}
            ]
        },
        "DICT008": {
            name: "商品单位定义",
            code: "product_unit",
            items: [
                {code:"PIECE", label:"件", value:"piece"},
                {code:"SET", label:"套", value:"set"},
                {code:"TIMES", label:"次", value:"times"},
                {code:"MONTH", label:"月", value:"month"},
                {code:"YEAR", label:"年", value:"year"},
                {code:"POINT", label:"点", value:"point"},
                {code:"GB", label:"GB", value:"gb"}
            ]
        },
        "DICT003": {
            name: "订单状态枚举",
            code: "order_status",
            items: [
                {code:"PENDING", label:"待支付", value:"pending", color:"#F59E0B"},
                {code:"PAID", label:"已支付", value:"paid", color:"#10B981"},
                {code:"ALLOCATING", label:"分配中", value:"allocating", color:"#3B82F6"},
                {code:"ALLOCATED", label:"已分配", value:"allocated", color:"#8B5CF6"},
                {code:"FULFILLING", label:"履约中", value:"fulfilling", color:"#06B6D4"},
                {code:"SHIPPED", label:"已发货", value:"shipped", color:"#84CC16"},
                {code:"COMPLETED", label:"已完成", value:"completed", color:"#10B981"},
                {code:"CANCELLED", label:"已取消", value:"cancelled", color:"#6B7280"},
                {code:"REFUNDING", label:"退款中", value:"refunding", color:"#F97316"},
                {code:"REFUNDED", label:"已退款", value:"refunded", color:"#EF4444"}
            ]
        },
        "DICT009": {
            name: "订单来源渠道",
            code: "order_source",
            items: [
                {code:"APP", label:"APP原生", value:"app"},
                {code:"H5", label:"H5网页", value:"h5"},
                {code:"MINIAPP", label:"小程序", value:"miniapp"},
                {code:"PC", label:"PC网页", value:"pc"},
                {code:"API", label:"API接口", value:"api"}
            ]
        },
        "DICT010": {
            name: "取消原因枚举",
            code: "cancel_reason",
            items: [
                {code:"NOT_WANT", label:"不想要了", value:"not_want"},
                {code:"WRONG_ORDER", label:"拍错了", value:"wrong_order"},
                {code:"PRICE_HIGH", label:"价格太高", value:"price_high"},
                {code:"FOUND_CHEAPER", label:"找到更便宜的", value:"found_cheaper"},
                {code:"OTHER", label:"其他原因", value:"other"}
            ]
        },
        "DICT011": {
            name: "退款原因枚举",
            code: "refund_reason",
            items: [
                {code:"QUALITY", label:"质量问题", value:"quality_issue"},
                {code:"WRONG_ITEM", label:"发错货", value:"wrong_item"},
                {code:"NOT_WANT", label:"不想要了", value:"not_want"},
                {code:"LATE_DELIVERY", label:"配送太慢", value:"late_delivery"},
                {code:"DESC_MISMATCH", label:"描述不符", value:"desc_mismatch"},
                {code:"OTHER", label:"其他原因", value:"other"}
            ]
        },
        "DICT012": {
            name: "发票类型定义",
            code: "invoice_type",
            items: [
                {code:"VAT_SPECIAL", label:"增值税专用发票", value:"vat_special"},
                {code:"VAT_NORMAL", label:"增值税普通发票", value:"vat_normal"},
                {code:"ELECTRONIC", label:"电子普通发票", value:"electronic"}
            ]
        },
        "DICT013": {
            name: "结算类型定义",
            code: "settlement_type",
            items: [
                {code:"SUPPLIER", label:"供应商结算", value:"supplier"},
                {code:"DISTRIBUTOR", label:"企业用户结算", value:"distributor"},
                {code:"AGENT", label:"代理结算", value:"agent"},
                {code:"PLATFORM", label:"平台收入", value:"platform"}
            ]
        },
        "DICT014": {
            name: "供应商评级定义",
            code: "supplier_rating",
            items: [
                {code:"S", label:"S级 (≥4.8)", value:"S"},
                {code:"A", label:"A级 (4.5-4.8)", value:"A"},
                {code:"B", label:"B级 (4.0-4.5)", value:"B"},
                {code:"C", label:"C级 (<4.0)", value:"C"}
            ]
        },
        "DICT015": {
            name: "配送方式定义",
            code: "delivery_method",
            items: [
                {code:"STANDARD", label:"标准快递", value:"standard"},
                {code:"EXPRESS", label:"顺丰速运", value:"express"},
                {code:"SAME_DAY", label:"当日达", value:"same_day"},
                {code:"SELF_PICKUP", label:"到店自提", value:"self_pickup"}
            ]
        }
    };

    /**
     * 加载字典数据
     * @param {string} dictCode - 字典编码，如 'DICT006'
     * @param {function} callback - 回调函数，参数为字典项数组
     */
    function load(dictCode, callback) {
        if (_cache[dictCode]) {
            callback(_cache[dictCode]);
            return;
        }

        var dict = _dictionaryData[dictCode];
        if (dict) {
            _cache[dictCode] = dict.items;
            callback(dict.items);
        } else {
            console.warn('[FuloMaxDict] 字典未找到: ' + dictCode);
            callback([]);
        }
    }

    /**
     * 渲染下拉选择框选项
     * @param {string} selectId - select元素的ID
     * @param {string} dictCode - 字典编码
     * @param {object} options - 可选配置
     *   @param {string} options.emptyLabel - 空选项文本，默认"请选择"
     *   @param {string} options.defaultValue - 默认选中值
     *   @param {boolean} options.useColor - 是否使用颜色值(仅适用于有color字段的字典)
     */
    function renderSelect(selectId, dictCode, options) {
        options = options || {};
        var emptyLabel = options.emptyLabel || '请选择';
        var defaultValue = options.defaultValue || '';
        var useColor = options.useColor || false;

        load(dictCode, function(items) {
            var select = document.getElementById(selectId);
            if (!select) return;

            var html = '<option value="">' + emptyLabel + '</option>';
            items.forEach(function(item) {
                var selected = item.value === defaultValue ? ' selected' : '';
                var extraAttr = '';
                if (useColor && item.color) {
                    extraAttr += ' style="color:' + item.color + '"';
                }
                html += '<option value="' + item.value + '"' + selected + extraAttr + '>' + item.label + '</option>';
            });
            select.innerHTML = html;
        });
    }

    /**
     * 获取字典项标签
     * @param {string} dictCode - 字典编码
     * @param {string} value - 值
     * @returns {string} 标签文本
     */
    function getLabel(dictCode, value) {
        var dict = _dictionaryData[dictCode];
        if (!dict) return value;

        var item = dict.items.find(function(i) { return i.value === value; });
        return item ? item.label : value;
    }

    /**
     * 获取字典项颜色
     * @param {string} dictCode - 字典编码
     * @param {string} value - 值
     * @returns {string} 颜色值
     */
    function getColor(dictCode, value) {
        var dict = _dictionaryData[dictCode];
        if (!dict) return null;

        var item = dict.items.find(function(i) { return i.value === value; });
        return item ? item.color : null;
    }

    /**
     * 批量渲染多个select元素
     * @param {Array} mappings - 配置数组 [{selectId, dictCode, options}]
     */
    function batchRender(mappings) {
        mappings.forEach(function(m) {
            renderSelect(m.selectId, m.dictCode, m.options);
        });
    }

    /**
     * 注册字典变更回调
     * @param {string} dictCode - 字典编码
     * @param {function} callback - 变更回调
     */
    function onChange(dictCode, callback) {
        if (!_callbacks[dictCode]) {
            _callbacks[dictCode] = [];
        }
        _callbacks[dictCode].push(callback);
    }

    /**
     * 清除缓存
     * @param {string} dictCode - 字典编码，不传则清除全部
     */
    function clearCache(dictCode) {
        if (dictCode) {
            delete _cache[dictCode];
        } else {
            _cache = {};
        }
    }

    return {
        load: load,
        renderSelect: renderSelect,
        getLabel: getLabel,
        getColor: getColor,
        batchRender: batchRender,
        onChange: onChange,
        clearCache: clearCache,
        getAll: function() { return _dictionaryData; }
    };
})();

/**
 * 页面初始化时自动加载字典的快捷方式
 * 使用示例：
 *   FuloMaxDict.renderSelect('categorySelect', 'DICT006');
 *   FuloMaxDict.batchRender([
 *       {selectId:'statusSelect', dictCode:'DICT003'},
 *       {selectId:'typeSelect', dictCode:'DICT007'}
 *   ]);
 */

if (typeof window !== 'undefined') {
    window.FuloMaxDict = FuloMaxDict;
}
