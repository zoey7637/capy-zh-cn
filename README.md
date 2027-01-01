# Capy 汉化 中文

Capy Desktop（Electron 桌面版）简体中文汉化补丁，针对 **0.14.2** 制作，支持一键安装与随时还原。

- 渲染进程：7400+ 条静态词条 + 安全动态规则，覆盖设置、安全/通行密钥、推荐返利、队长设置、线程、评审、计费等界面。
- 主进程：托盘菜单、系统对话框、通知等通过 `main-bootstrap.js` 汉化。
- Chromium 内置文案：附带官方 Electron `zh-CN.pak`。
- 不修改 `Capy.exe`，安装前自动备份原始 `_shell.html` 与 `app.asar`，可随时还原为英文原版。

## 安装

### 方式一：双击脚本（推荐）

1. 下载本仓库（`Code` → `Download ZIP`）或 [Releases](../../releases) 里的压缩包并解压。
2. 双击 `install-full.cmd`：会自动关闭正在运行的 Capy、写入汉化补丁并重新启动 Capy。
3. 打开 Capy 即可看到中文界面。

### 方式二：命令行

```powershell
# 只汉化界面（不修改 app.asar，不需要关闭 Capy）
powershell -NoProfile -ExecutionPolicy Bypass -File install.ps1 -RendererOnly

# 完整安装（含主进程托盘/对话框/通知；Capy 运行时需加 -Force 自动关闭并重启）
powershell -NoProfile -ExecutionPolicy Bypass -File install.ps1 -Force

# 指定安装目录
powershell -NoProfile -ExecutionPolicy Bypass -File install.ps1 -AppDir "C:\Users\你\AppData\Local\Programs\Capy"
```

安装完成后如果界面仍是英文，按 `Ctrl+R` 重新加载窗口或重启 Capy。

## 还原

双击 `restore.cmd`，或：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File restore.ps1 -Force
```

还原脚本会从 `%LOCALAPPDATA%\Capy-ZH-CN\backup` 恢复原始 `_shell.html` 和 `app.asar`，并删除 `l10n-zh.js` 与 `zh-CN.pak`。

## 兼容性

- 仅针对 **Capy Desktop 0.14.2**（Windows x64）制作，其他版本可能不兼容，脚本会提示并需要 `-Force` 才继续。
- Capy 自动更新后补丁可能失效：请先运行 `restore.cmd` 还原，再升级 Capy，等待补丁适配新版本。
- 汉化只修改本地安装目录下的文件，不影响账号数据。

## 工作原理

1. **渲染进程**：在 `resources/renderer/_shell.html` 的 `</body>` 前注入 `<script src="/l10n-zh.js" data-capy-zh></script>`，脚本放在 `resources/renderer/l10n-zh.js`。
   - 脚本内置词典与动态规则，启动后遍历 DOM 文本节点与 `placeholder` / `title` / `aria-label` 等属性，并用 `MutationObserver` 处理后续渲染的内容。
   - 跳过聊天气泡、代码块、输入框、编辑器、终端等区域，避免翻译用户内容或代码。
   - 动态规则带捕获校验：占位内容必须是数字、标识符或专有名词，避免对长句做部分匹配产生中英混排。
   - 脚本放在 `renderer` 根目录而不是 `assets/`，因为 Capy 主进程对 `/assets/*` 返回一年 `immutable` 强缓存，放在 `assets/` 里会导致更新后仍加载旧脚本。
2. **主进程**：把 `main-bootstrap.js` 前置到 `app.asar` 内的 `out/main/main.js`，包装 `Menu.buildFromTemplate`、`dialog.*`、`Notification.prototype.show` 等，并设置 `app.commandLine.appendSwitch("lang", "zh-CN")`。
3. **语言包**：把官方 Electron 的 `locales/zh-CN.pak` 复制到 `locales/zh-CN.pak`。

## 目录结构

```
.
├─ install.ps1 / install-full.cmd   # 安装脚本
├─ restore.ps1 / restore.cmd        # 还原脚本
├─ l10n-zh.js                       # 渲染进程汉化脚本（构建产物）
├─ main-bootstrap.js                # 主进程汉化引导（构建产物）
├─ patch-asar.js                    # asar 解包/重打包工具
├─ zh-CN.pak                        # Chromium 中文语言包
└─ src/                             # 词条与构建源码
   ├─ manual1..8.tsv                # 手工词条（英文<TAB>中文）
   ├─ added-ext.json                # 合并自其他开源项目的词条
   ├─ extra-zh.js                   # 补充词条与动态规则
   ├─ extra-014.js / extra-014b.js / extra-014c.js  # 0.14.1 新增词条
   ├─ extra-0142a.js … extra-0142h.js  # 0.14.2 新增词条
   ├─ dyn-rules.tsv                 # 动态规则原始表
   ├─ filter-rules2.js              # 规则安全过滤
   ├─ dyn-rules-safe.tsv            # 过滤后的规则
   ├─ build.js                      # 生成 zh-dict.json / zh-rules.json
   ├─ gen.js                        # 生成 ../l10n-zh.js
   ├─ gen-main.js                   # 生成 ../main-bootstrap.js
   ├─ main-dict.tsv / main-rules.tsv
   └─ test-*.js                     # jsdom 回归测试
```

## 从源码构建

需要 Node.js 18+。

```bash
cd src
npm install
node build.js      # 合并词条与规则
node gen.js        # 生成 ../l10n-zh.js
node gen-main.js   # 生成 ../main-bootstrap.js
npm test           # 运行 jsdom 测试
```

## 补充翻译

- 静态文案：在 `src/extra-zh.js` 或 `src/extra-014*.js` 的 `dict` 里加 `'English': '中文'`，或在 `src/manual*.tsv` 里加一行 `English<TAB>中文`。
- 带变量的文案：在 `src/extra-zh.js` 或 `src/extra-014*.js` 的 `rules` 里加 `'模板 ${}': '译文 {0}'`（`${}` 是占位符，译文用 `{0}`、`{1}` 对应）。
- 改完后重新运行 `node build.js && node gen.js`，把生成的 `l10n-zh.js` 复制到 Capy 的 `resources/renderer/` 目录，按 `Ctrl+R` 即可看到效果。

## 致谢

词条与思路参考了以下开源项目：

- [ThanatosXingYu/capy-desktop-chinese](https://github.com/ThanatosXingYu/capy-desktop-chinese)
- [Edgedona/Capy-Chinese](https://github.com/Edgedona/Capy-Chinese)
- [gesl990/Capy-Hans](https://github.com/gesl990/Capy-Hans)
- [momozhiren/electron-zh-runtime](https://github.com/momozhiren/electron-zh-runtime)

## 免责声明

本项目仅供学习与交流使用，与 Capy 官方无关。请支持正版 Capy。修改本地安装文件可能因 Capy 更新而失效或产生兼容问题，建议升级前先还原。

## License

[MIT](LICENSE)
