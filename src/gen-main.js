const fs = require('fs');

const dict = {};
for (const line of fs.readFileSync('main-dict.tsv', 'utf8').split(/\r?\n/)) {
  if (!line.trim()) continue;
  const i = line.indexOf('\t');
  if (i < 0) continue;
  dict[line.slice(0, i)] = line.slice(i + 1);
}

function escapeRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

const rules = [];
for (const line of fs.readFileSync('main-rules.tsv', 'utf8').split(/\r?\n/)) {
  if (!line.trim()) continue;
  const i = line.indexOf('\t');
  if (i < 0) continue;
  const tpl = line.slice(0, i), zh = line.slice(i + 1);
  const parts = tpl.split('${}');
  let re = '^';
  for (let k = 0; k < parts.length; k++) {
    re += escapeRe(parts[k]);
    if (k < parts.length - 1) re += '([\\s\\S]+?)';
  }
  re += '$';
  let rep = zh;
  for (let k = 0; k < parts.length - 1; k++) rep = rep.split('{' + k + '}').join('$' + (k + 1));
  rules.push([re, rep]);
}

const code = `/* CAPY-ZH-CN-BOOTSTRAP v1.0.0 */
import { Menu as __ZhMenu, dialog as __ZhDialog, Notification as __ZhNotification, app as __ZhApp } from "electron";
(function () {
  "use strict";
  var DICT = ${JSON.stringify(dict)};
  var RULES = ${JSON.stringify(rules)};
  var hasOwn = Object.prototype.hasOwnProperty;

  function lookup(t) {
    if (hasOwn.call(DICT, t)) return DICT[t];
    for (var i = 0; i < RULES.length; i++) {
      var m = t.match(RULES[i][0]);
      if (m) {
        var out = RULES[i][1];
        for (var j = m.length - 1; j >= 1; j--) out = out.split("$" + j).join(m[j]);
        return out;
      }
    }
    return null;
  }

  function tr(raw) {
    if (typeof raw !== "string" || !raw) return raw;
    if (!/[A-Za-z]/.test(raw)) return raw;
    if (/[\\u4e00-\\u9fff]/.test(raw)) return raw;
    var lead = raw.match(/^\\s*/)[0];
    var tail = raw.match(/\\s*$/)[0];
    var core = raw.trim();
    if (!core) return raw;
    var hit = lookup(core);
    if (hit === null) {
      var m = core.match(/^(.*?)(\\.\\.\\.|…|:)$/);
      if (m && m[1]) {
        var h2 = lookup(m[1]);
        if (h2 !== null) hit = h2 + (m[2] === ":" ? "：" : "…");
      }
    }
    if (hit === null) return raw;
    return lead + hit + tail;
  }

  try { __ZhApp.commandLine.appendSwitch("lang", "zh-CN"); } catch (e) {}

  var ROLE_LABELS = {
    about: "关于 Capy", services: "服务", hide: "隐藏 Capy", hideOthers: "隐藏其他", unhide: "全部显示",
    quit: "退出 Capy", undo: "撤销", redo: "重做", cut: "剪切", copy: "复制", paste: "粘贴",
    pasteAndMatchStyle: "粘贴并匹配样式", delete: "删除", selectAll: "全选", reload: "重新加载",
    forceReload: "强制重新加载", toggleDevTools: "切换开发者工具", resetZoom: "实际大小", zoomIn: "放大",
    zoomOut: "缩小", togglefullscreen: "切换全屏", window: "窗口", minimize: "最小化", zoom: "缩放",
    close: "关闭", help: "帮助", editMenu: "编辑", fileMenu: "文件", viewMenu: "视图", windowMenu: "窗口",
    appMenu: "Capy", startSpeaking: "开始朗读", stopSpeaking: "停止朗读", toggleSpellChecker: "切换拼写检查",
    toggleTabBar: "切换标签栏", selectNextTab: "选择下一个标签页", selectPreviousTab: "选择上一个标签页",
    showAllTabs: "显示所有标签页", mergeAllWindows: "合并所有窗口", moveTabToNewWindow: "将标签页移到新窗口",
    front: "全部置于顶层"
  };

  function trMenuItems(items) {
    if (!Array.isArray(items)) return items;
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      if (!item || typeof item !== "object") continue;
      if (typeof item.label === "string") item.label = tr(item.label);
      else if (typeof item.role === "string" && hasOwn.call(ROLE_LABELS, item.role)) item.label = ROLE_LABELS[item.role];
      if (typeof item.sublabel === "string") item.sublabel = tr(item.sublabel);
      if (typeof item.toolTip === "string") item.toolTip = tr(item.toolTip);
      if (Array.isArray(item.submenu)) trMenuItems(item.submenu);
    }
    return items;
  }

  try {
    var origBuild = __ZhMenu.buildFromTemplate.bind(__ZhMenu);
    __ZhMenu.buildFromTemplate = function (template) {
      try { template = trMenuItems(template); } catch (e) {}
      return origBuild(template);
    };
  } catch (e) {}

  function trDialogOptions(opts) {
    if (!opts || typeof opts !== "object") return opts;
    if (typeof opts.title === "string") opts.title = tr(opts.title);
    if (typeof opts.message === "string") opts.message = tr(opts.message);
    if (typeof opts.detail === "string") opts.detail = tr(opts.detail);
    if (typeof opts.buttonLabel === "string") opts.buttonLabel = tr(opts.buttonLabel);
    if (typeof opts.nameFieldLabel === "string") opts.nameFieldLabel = tr(opts.nameFieldLabel);
    if (Array.isArray(opts.buttons)) opts.buttons = opts.buttons.map(function (b) { return tr(b); });
    return opts;
  }

  function wrapDialog(name) {
    try {
      var orig = __ZhDialog[name];
      if (typeof orig !== "function") return;
      __ZhDialog[name] = function (a, b) {
        if (arguments.length >= 2 && typeof a === "object" && a !== null && typeof a.isDestroyed === "function") {
          return orig.call(__ZhDialog, a, trDialogOptions(b));
        }
        return orig.call(__ZhDialog, trDialogOptions(a));
      };
    } catch (e) {}
  }
  ["showMessageBox", "showMessageBoxSync", "showOpenDialog", "showOpenDialogSync", "showSaveDialog", "showSaveDialogSync"].forEach(wrapDialog);

  try {
    var origShow = __ZhNotification.prototype.show;
    if (typeof origShow === "function") {
      __ZhNotification.prototype.show = function () {
        try {
          if (typeof this.title === "string") this.title = tr(this.title);
          if (typeof this.body === "string") this.body = tr(this.body);
        } catch (e) {}
        return origShow.call(this);
      };
    }
  } catch (e) {}

  try { global.__CAPY_ZH_CN__ = "1.0.0"; } catch (e) {}
})();
/* CAPY-ZH-CN-BOOTSTRAP-END */
`;

fs.writeFileSync('../main-bootstrap.js', code);
console.log('wrote ../main-bootstrap.js', code.length, 'bytes; dict', Object.keys(dict).length, 'rules', rules.length);
