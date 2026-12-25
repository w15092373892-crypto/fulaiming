# 盛开的杏花 · Almond Blossom

灵感源自文森特·梵高（Vincent van Gogh）1890 年画作《盛开的杏花》（*Almond Blossom*）的双模式 **Antigravity App** 原生主题插件。

> **English Summary:** A paired Light & Dark native theme plugin for **Google Antigravity App v2.42.0+** inspired by Vincent van Gogh's *Almond Blossom* (1890). It combines luminous Provençal turquoise/indigo palettes, warm golden stamen & soft blush-pink accents, harmonious syntax highlighting, oil-painted Home and Chat wallpapers, translucent reading-column cushions, and ultra-restrained CSS-animated drifting petals that respect `prefers-reduced-motion`.

## 视觉设计亮点

- **双模式成对切换**：两套预设共用同一组名称 `盛开的杏花 · Almond Blossom`，跟随系统明暗自动无缝切换。
  - **浅色「晴空杏花」**：还原松石青蓝春幕与象牙白杏花，搭配温润浅青底板与暖金琥珀强调色。
  - **深色「月夜杏枝」**：压暗为静谧深青靛蓝夜幕，点缀月光白花、柔粉花晕与暖金花蕊。
- **差异构图，兼顾意境与阅读**：
  - `home` 首页壁纸：花枝满幅舒展，呈现完整画作氛围。
  - `chat` 聊天框背景：花枝仅从四角边缘延展，中央大面积留白并叠加柔和过渡。
  - `chatColumn` 阅读衬底：左右渐变柔光衬底 + 纤细呼吸感暖金边框线（`vector-effect="non-scaling-stroke"`，拉伸不变形）。
- **克制微动效**：纯 CSS `@keyframes` 驱动的少量边缘飘落杏花瓣与柔和光影微呼吸，无任何脚本与外部资源，自动响应系统 `prefers-reduced-motion: reduce`。
- **原画谐调语法高亮**：关键词采用深青/月青，字符串采用苔绿/翠青，函数与花瓣呼应采用绯粉，数字与类名采用暖金，全色阶通过 WCAG AA 对比度校验。

## 环境要求

- **Antigravity App v2.42.0+**（本地桌面客户端；目前 Antigravity Web 尚不支持自定义主题插件）。

## 安装方法

同步本仓库到本地后，任选以下一种方式安装：

### 方式一：CLI 一键安装（推荐）

```bash
agy plugin install ./almond-blossom
```

### 方式二：手动复制到全局插件目录

将整个 `almond-blossom/` 文件夹复制到 Antigravity 全局插件目录：

- **macOS / Linux**：
  ```bash
  cp -R ./almond-blossom ~/.gemini/config/plugins/almond-blossom
  ```
- **Windows (PowerShell)**：
  ```powershell
  Copy-Item -Recurse .\almond-blossom "$env:USERPROFILE\.gemini\config\plugins\almond-blossom"
  ```

## 启用方式

1. 在 Antigravity App 中打开 **Plugins > Installed**，找到 **盛开的杏花 · Almond Blossom**，点击主题卡片上的 **Apply**。
2. 之后可随时在 **Settings > Appearance > Preset** 中切换或恢复默认，支持浅色、深色与跟随系统。

## 本地校验

可使用官方 CLI 进行严格校验：

```bash
agy plugin validate --strict ./almond-blossom
```

## 快速自定义

如需微调壁纸浓淡，只需编辑 `themes/almond-blossom-light.json` 或 `themes/almond-blossom-dark.json` 中 `wallpapers` 下的 `opacity` 值（范围 `0`–`1`），保存后 Antigravity App 会自动热重载：

- `wallpapers.home.opacity`：默认 `0.96`（首页油画存在感）
- `wallpapers.chat.opacity`：默认 `0.72`（想更淡可调至 `0.50`–`0.60`，想更浓郁可调至 `0.80`–`0.88`）
- `wallpapers.chatColumn.opacity`：默认 `0.88`（中间阅读区半透明衬底浓度）

## 目录结构

```text
almond-blossom/
├── plugin.json
├── README.md
├── themes/
│   ├── almond-blossom-light.json
│   └── almond-blossom-dark.json
└── assets/
    ├── logo.svg
    ├── almond-blossom-light-home.svg
    ├── almond-blossom-light-chat.svg
    ├── almond-blossom-light-column.svg
    ├── almond-blossom-dark-home.svg
    ├── almond-blossom-dark-chat.svg
    └── almond-blossom-dark-column.svg
```
