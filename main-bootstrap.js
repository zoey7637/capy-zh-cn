/* CAPY-ZH-CN-BOOTSTRAP v1.0.0 */
import { Menu as __ZhMenu, dialog as __ZhDialog, Notification as __ZhNotification, app as __ZhApp } from "electron";
(function () {
  "use strict";
  var DICT = {"Quit":"退出","File":"文件","View":"视图","Back":"后退","Later":"稍后","Drive":"云盘","Config":"配置","Window":"窗口","Command":"命令","New Tab":"新标签页","Zoom In":"放大","History":"历史记录","Forward":"前进","Continue":"继续","Copy URL":"复制 URL","Zoom Out":"缩小","Show logs":"显示日志","Copy Link":"复制链接","Close Tab":"关闭标签页","New Thread":"新建线程","New Window":"新建窗口","Preferences":"偏好设置","Actual Size":"实际大小","Keep waiting":"继续等待","Computer Use":"电脑操作","Close Window":"关闭窗口","Reload window":"重新加载窗口","Relaunch Capy":"重新启动 Capy","Plugin bundle":"插件包","No Guesses Found":"未找到匹配项","Close Other Tabs":"关闭其他标签页","Check for Updates":"检查更新","Reopen Closed Tab":"重新打开关闭的标签页","Permissions granted":"已授予权限","Open in Capy browser":"在 Capy 浏览器中打开","Add a Computer…":"添加电脑…","Capy changed on disk":"Capy 文件已在磁盘上更改","View all threads…":"查看所有线程…","Capy is not responding":"Capy 未响应","Sign in before verifying":"请先登录再验证","You're already signed in":"你已登录","Sign-in is not configured":"未配置登录","Capy hit an internal error":"Capy 遇到内部错误","Update feed read timed out":"读取更新源超时","Start again from your email":"请从邮箱重新开始","Could not check for updates":"无法检查更新","Sign in to pair this computer":"登录以配对这台电脑","Sign in again to add a passkey":"请重新登录以添加通行密钥","Sign in before adding a passkey":"请先登录再添加通行密钥","A new update is ready to install":"新更新已准备好安装","Pair with Your Other Computer…":"与你的另一台电脑配对…","The pairing expired: start it again":"配对已过期：请重新开始","Check your connection and try again":"检查网络连接后重试","Choose where Capy creates worktrees":"选择 Capy 创建工作树的位置","The digits did not match. Start again in the browser.":"数字不匹配。请在浏览器中重新开始。","Free up space, then check for updates again":"释放空间后再次检查更新","No new computer asked to pair within 5 minutes":"5 分钟内没有新电脑请求配对","Your other computer did not accept the digits":"你的另一台电脑未接受数字","The page window did not load":"页面窗口未加载","Capy's window failed to start":"Capy 窗口启动失败","This device has no worktree folder":"此设备没有工作树文件夹","Pair is unknown, expired or already joined":"配对未知、已过期或已加入","The device that answered is not a computer":"响应的设备不是电脑","The device that answered is not a browser":"响应的设备不是浏览器","Folder linking is not available on this machine":"此机器不支持文件夹链接","The drive folder is not a folder Capy can adopt":"云盘文件夹不是 Capy 可接管的文件夹","GitHub CLI (gh) is not installed on this computer":"此电脑未安装 GitHub CLI (gh)","Local pull reads are not available on this machine":"此机器不支持本地拉取读取","Linked folder limit reached, unlink a folder first: 64":"已达到链接文件夹上限，请先取消链接一个文件夹：64","The staged folder is not a folder Capy made":"暂存文件夹不是 Capy 创建的文件夹","Files arrived in the drive folder during the cutover":"切换期间文件到达云盘文件夹","Files arrived in the staging folder during the cutover":"切换期间文件到达暂存文件夹","The program name of a command cannot be Redacted":"命令的程序名不能是 Redacted","Request names a different binding":"请求指定了不同的绑定","Invalid device trust call":"无效的设备信任调用","Device enrollment timed out":"设备注册超时","Secure Enclave helper returned no key":"Secure Enclave 助手未返回密钥","Secure Enclave signature is not 64 bytes":"Secure Enclave 签名不是 64 字节","Secure Enclave key is stored but the helper is absent":"Secure Enclave 密钥已存储但助手缺失","Stored key is not base64url":"存储的密钥不是 base64url","Key is not a P-256 public key":"密钥不是 P-256 公钥","Key list started with this computer's key":"密钥列表以此电脑的密钥开始","Update names a key list this computer does not hold":"更新指定的密钥列表此电脑没有","This computer's trust state needs no reset":"此电脑的信任状态无需重置","This build has no pin for its tunnel host":"此构建未固定其隧道主机","This build pins no environment for its tunnel host":"此构建未为其隧道主机固定环境","This build pins no platform key for its tunnel host":"此构建未为其隧道主机固定平台密钥","The engine journal holds unsent work":"引擎日志包含未发送的工作","visual_check: the CDP event loop stopped":"visual_check：CDP 事件循环已停止","visual_check: could not delete the Chrome profile":"visual_check：无法删除 Chrome 配置文件","No Capy API origin configured":"未配置 Capy API 源","No web origin configured":"未配置 Web 源","No identity provider configured":"未配置身份提供商","No session token available":"没有可用的会话令牌","Sign in before changing two-step verification":"请先登录再更改两步验证","An update check is already running":"更新检查已在运行","Could not initialize git in the folder":"无法在文件夹中初始化 Git","The worktree folder could not be saved":"无法保存工作树文件夹","Folder is not shared from this device":"文件夹未从此设备共享","Folder is outside the reachable folders":"文件夹在可访问文件夹之外","Could not create the clone folder":"无法创建克隆文件夹","Clone folder could not be recorded durably":"无法持久记录克隆文件夹","Linked folder could not be recorded durably":"无法持久记录链接文件夹","Could not write the worktree row":"无法写入工作树行","Could not remove the worktree row":"无法移除工作树行","Import worker exited before completion":"导入 worker 在完成前退出","Import upload exceeds the limit":"导入上传超过限制","output exceeded the limit":"输出超过限制","The response exceeded the response limit":"响应超过响应限制","The test render did not finish in time":"测试渲染未及时完成","The diff exceeds the size limit":"差异超过大小限制","Could not inspect this folder with git":"无法用 git 检查此文件夹","The pairing was not completed: start it again":"配对未完成：请重新开始","No linked folder on this Mac holds it":"此 Mac 上没有链接文件夹包含它","No installer in the latest release":"最新版本中没有安装程序","Folder was not found":"未找到文件夹","Folder already exists":"文件夹已存在","Unknown editor":"未知编辑器","Path is not inside a shared folder":"路径不在共享文件夹内","Device grant refused":"设备授权被拒绝","The preload script failed":"preload 脚本失败","Key export failed":"密钥导出失败","Key generation failed":"密钥生成失败","Secure Enclave helper refused":"Secure Enclave 助手拒绝","Stored key does not import":"存储的密钥无法导入","Key list moved to version":"密钥列表移至版本","Key added by typed code":"密钥通过输入代码添加","gh answered without a repository id":"gh 未返回仓库 ID","gh answered with too many bytes":"gh 返回的字节过多","No remote resolves a host":"远程未解析到主机","No download URL":"没有下载 URL","The response exceeded the byte response limit":"响应超过字节限制","Pin Tab":"固定标签页","Unpin Tab":"取消固定标签页","Next Tab":"下一个标签页","Previous Tab":"上一个标签页","Add a computer":"添加电脑","Pair with your other computer":"与你的另一台电脑配对","Sign in a browser":"在浏览器中登录","On the computer you already use, open Capy and choose File, then Add a Computer.":"在你正在使用的电脑上打开 Capy，选择「文件」，然后选择「添加电脑」。","Type these six digits on your other computer.":"在你的另一台电脑上输入这六位数字。","The digits did not match. Start again on both computers.":"数字不匹配。请在两台电脑上重新开始。","The window stopped answering. You can keep waiting or reload it.":"窗口停止响应。你可以继续等待或重新加载。","Capy's files were replaced or removed while it was running, so some pages can't load. Relaunch Capy to continue.":"Capy 的文件在运行期间被替换或删除，部分页面无法加载。请重新启动 Capy 继续。","This build does not update itself in this install":"此构建不会在此安装中自动更新","Update refused: trust state was removed outside Capy and is not reset":"更新被拒绝：信任状态在 Capy 之外被移除且未重置","Lowering protection needs this computer connected to Capy: try again when it is online":"降低保护需要此电脑连接到 Capy：请在其在线后重试","This computer is waiting for the server's record of its trust state":"此电脑正在等待服务器记录其信任状态","Trust state was removed outside Capy: reset trust on this computer first":"信任状态在 Capy 之外被移除：请先重置此电脑的信任","This computer's trust state changed while you confirmed: try again":"在你确认期间此电脑的信任状态已更改：请重试","This computer pairs only while its list has never held a key but its own: reset it in person first":"此电脑仅在其密钥列表从未包含除自身以外的密钥时才能配对：请先亲自重置","Pair is unknown or expired, or the code is wrong: start a new pair":"配对未知或已过期，或代码错误：请开始新的配对","The new computer's key list does not start with the key whose code was typed":"新电脑的密钥列表不是以输入代码对应的密钥开头","Sign in and pair this computer before using its device key":"在使用此电脑的设备密钥前，请先登录并配对","No browser is waiting to sign in. Start in the browser first.":"没有浏览器正在等待登录。请先在浏览器中开始。","File store stayed unavailable after retries":"文件存储重试后仍不可用","Unreadable ShipIt job":"无法读取 ShipIt 任务","Unsupported protocol launcher path":"不支持的协议启动器路径"};
  var RULES = [["^Tab ([\\s\\S]+?)$","标签页 $1"],["^Quit ([\\s\\S]+?)$","退出 $1"],["^Grant ([\\s\\S]+?)…$","授予 $1…"],["^Current version: ([\\s\\S]+?)$","当前版本：$1"],["^Remove this pairing from this ([\\s\\S]+?)\\?$","从此$1移除配对？"],["^Move ([\\s\\S]+?) to Applications\\?$","将 $1 移到“应用程序”？"],["^([\\s\\S]+?) keeps running in the tray$","$1 将继续在托盘中运行"],["^A new version of ([\\s\\S]+?) is downloading$","$1 新版本正在下载"],["^Version ([\\s\\S]+?) installs when the app restarts$","版本 $1 将在应用重启时安装"],["^You're using the latest version of ([\\s\\S]+?)$","你正在使用最新版本的 $1"],["^A new version of ([\\s\\S]+?) is ready to install$","$1 新版本已准备好安装"],["^The pairing was ([\\s\\S]+?): start it again$","配对状态为 $1：请重新开始"],["^Folder was not found: ([\\s\\S]+?)$","未找到文件夹：$1"],["^Folder already exists at ([\\s\\S]+?)$","文件夹已存在于 $1"],["^Unknown editor: ([\\s\\S]+?)$","未知编辑器：$1"],["^No linked folder on this Mac holds ([\\s\\S]+?)$","此 Mac 上没有链接文件夹包含 $1"],["^No ([\\s\\S]+?) installer in the latest release$","最新版本中没有 $1 安装程序"],["^Could not initialize git in the folder: ([\\s\\S]+?)$","无法在文件夹中初始化 Git：$1"],["^The worktree folder could not be saved: ([\\s\\S]+?)$","无法保存工作树文件夹：$1"],["^Folder is not shared from this device: ([\\s\\S]+?)$","文件夹未从此设备共享：$1"],["^Folder is outside the reachable folders: ([\\s\\S]+?)$","文件夹在可访问文件夹之外：$1"],["^Path is not inside a folder this ([\\s\\S]+?) shares$","路径不在此 $1 共享的文件夹内"],["^Could not create the clone folder: ([\\s\\S]+?)$","无法创建克隆文件夹：$1"],["^Clone folder could not be recorded durably: ([\\s\\S]+?)$","无法持久记录克隆文件夹：$1"],["^Linked folder could not be recorded durably: ([\\s\\S]+?)$","无法持久记录链接文件夹：$1"],["^Clone destination must be an absolute path: ([\\s\\S]+?)$","克隆目标必须是绝对路径：$1"],["^Could not write the worktree row: ([\\s\\S]+?)$","无法写入工作树行：$1"],["^Could not remove the worktree row: ([\\s\\S]+?)$","无法移除工作树行：$1"],["^Import worker exited before completion: ([\\s\\S]+?)$","导入 worker 在完成前退出：$1"],["^Import upload exceeds ([\\s\\S]+?) bytes$","导入上传超过 $1 字节"],["^output exceeded ([\\s\\S]+?) bytes$","输出超过 $1 字节"],["^The response exceeded the ([\\s\\S]+?) byte response limit$","响应超过 $1 字节限制"],["^The test render did not finish within ([\\s\\S]+?)ms$","测试渲染未在 $1ms 内完成"],["^The diff of ([\\s\\S]+?)#([\\s\\S]+?) exceeds ([\\s\\S]+?) bytes$","$1#$2 的差异超过 $3 字节"],["^Could not inspect this folder with git ([\\s\\S]+?): ([\\s\\S]+?)$","无法用 git $1 检查此文件夹：$2"],["^Device grant refused: ([\\s\\S]+?): ([\\s\\S]+?)$","设备授权被拒绝：$1：$2"],["^The preload script failed: ([\\s\\S]+?)$","preload 脚本失败：$1"],["^Key export failed: ([\\s\\S]+?)$","密钥导出失败：$1"],["^Key generation failed: ([\\s\\S]+?)$","密钥生成失败：$1"],["^Secure Enclave helper refused: ([\\s\\S]+?)$","Secure Enclave 助手拒绝：$1"],["^Stored key does not import: ([\\s\\S]+?)$","存储的密钥无法导入：$1"],["^Key list moved to version ([\\s\\S]+?)$","密钥列表移至版本 $1"],["^Key ([\\s\\S]+?) added by typed code$","密钥 $1 通过输入代码添加"],["^gh answered more than ([\\s\\S]+?) bytes for ([\\s\\S]+?)$","gh 为 $2 返回超过 $1 字节"],["^gh answered without a repository id for ([\\s\\S]+?)$","gh 未返回 $1 的仓库 ID"],["^No remote of ([\\s\\S]+?) resolves a host for ([\\s\\S]+?)$","$1 的远程未解析到 $2 的主机"],["^No download URL for ([\\s\\S]+?)$","没有 $1 的下载 URL"],["^Not enough disk space to update \\(needs ([\\s\\S]+?) MB\\)$","磁盘空间不足，无法更新（需要 $1 MB）"],["^Current version: ([\\s\\S]+?)\\. Run the AppImage file directly to get automatic updates$","当前版本：$1。请直接运行 AppImage 文件以获取自动更新"],["^Current version: ([\\s\\S]+?)\\. Updates come from the package that installed ([\\s\\S]+?)$","当前版本：$1。更新来自安装 $2 的软件包"],["^([\\s\\S]+?) does not update itself in this install$","$1 不会在此安装中自动更新"]];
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
    if (/[\u4e00-\u9fff]/.test(raw)) return raw;
    var lead = raw.match(/^\s*/)[0];
    var tail = raw.match(/\s*$/)[0];
    var core = raw.trim();
    if (!core) return raw;
    var hit = lookup(core);
    if (hit === null) {
      var m = core.match(/^(.*?)(\.\.\.|…|:)$/);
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
