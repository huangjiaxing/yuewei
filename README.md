# 阅微 · yuewei

> 公众号阅读增强器 —— 专注提升微信公众号文章阅读体验的浏览器扩展。

[![License](https://img.shields.io/badge/license-MIT-brightgreen.svg)](./LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](./CONTRIBUTING.md)
[![Release](https://img.shields.io/github/v/release/huangjiaxing/yuewei)](https://github.com/huangjiaxing/yuewei/releases)

**阅微**（yuewei）是一款浏览器扩展，只为让微信公众号文章读起来更舒服：自动生成结构化目录、高清图片查看、舒适排版、扫码转到手机…… 只做阅读增强，不含广告、不含 AI 相关功能，干净、克制、不打扰。

> 名字取自「阅读」的「阅」与「微信」的「微」，也暗合《阅微草堂笔记》的雅致。

基于 [WXT](https://wxt.dev/) + [Vue 3](https://vuejs.org/) 构建，支持 Chrome 及 Edge、360、QQ、搜狗等 Chromium 内核浏览器。

> 🌐 官网：<https://huangjiaxing.github.io/yuewei/>

## 功能特性

### 📑 结构化目录导航

- **自动结构化**：智能识别文章中的标题层级，生成结构化目录
- **快速跳转**：点击目录项直接跳转到文章对应位置，支持平滑滚动
- **实时位置追踪**：根据阅读位置自动高亮对应目录项
- **折叠与展开**：支持多级目录的折叠与展开，侧栏可收起不占阅读空间
- **搜索过滤**：在目录中输入关键词即时过滤，长文快速定位所需章节
- **界面适应**：目录宽度与左右位置可自由调节

![结构化目录导航](assets/chrome-sample-1.png)

### 🖼️ 图片查看增强

- **一键放大**：点击文章内任意图片即可放大查看
- **高清显示**：自动获取图片高清原图版本，缩放不失真
- **简洁控制**：点击图片外区域或按 `Esc` 键即可关闭
- **一键下载**：放大查看时可将高清原图直接保存到本地

![图片查看增强](assets/chrome-sample-2.png)

### 📖 阅读排版

- **排版增强**：可选衬线字体与两端对齐，打造更舒适的中文排版
- **深色 / 护眼模式**：一键切换深色阅读界面，夜间或长时间阅读更护眼
- **字号与行距调节**：自由调整正文字号与行距，找到最适合自己的阅读节奏

### ✨ 更多阅读增强

- **扫码在手机看**：自动生成当前文章二维码，随手扫码转到手机继续阅读
- **文本 URL 转链接**：自动识别正文中的网址并转为可点击链接
- **返回顶部**：长文阅读时一键回到文章顶部
- **预计阅读时间**：在文章头部展示预计阅读时长
- **保存阅读进度**：重新打开文章时自动定位到上次阅读位置

## 使用说明

### 快速开始

1. 安装扩展后，打开任意一篇微信公众号文章（`mp.weixin.qq.com/s/...`）
2. 扩展会自动生效：页面侧边出现**目录面板**，正文获得排版增强
3. 点击浏览器工具栏中的「阅微」图标，打开**设置面板**，按需调整偏好

### 目录导航

- **跳转**：点击目录中的任意条目，页面会平滑滚动到对应章节。
- **追踪高亮**：滚动阅读时，目录会自动高亮你当前所在的章节。
- **折叠展开**：带子章节的条目前有箭头，点击可折叠 / 展开下一级。
- **搜索过滤**：在目录顶部的搜索框输入关键词，目录会即时过滤，快速定位目标章节。
- **收起侧栏**：点击侧栏的收起按钮，目录会缩成一条窄边，把阅读空间还给文章。

### 图片查看

- **放大**：点击文章内任意图片即可放大查看。
- **高清原图**：放大时自动加载高清版本，缩放不失真。
- **下载**：放大状态下点击下载按钮，即可保存高清原图到本地。
- **关闭**：按 `Esc` 键或点击图片外部区域即可退出。

### 阅读排版

打开设置面板，可调整以下选项：

| 设置项          | 说明                                                   |
| --------------- | ------------------------------------------------------ |
| 目录宽度        | 200–400px，默认 280px                                  |
| 目录位置        | 左侧 / 右侧                                            |
| 使用衬线字体    | 切换为更适合长文阅读的衬线字体                         |
| 文本两端对齐    | 让正文左右两端对齐，排版更整齐                         |
| 深色 / 护眼模式 | 一键切换深色阅读界面                                   |
| 自定义排版      | 启用后，可单独调节正文字号（14–24px）与行距（1.4–2.4） |

> 字号与行距默认「不干预」，即保持公众号原文样式；只有当你手动启用并调整时才会覆盖原文。

### 其他增强

- **扫码在手机看**：目录面板底部会展示当前文章的二维码，手机扫一扫即可继续阅读。
- **文本 URL 转链接**：正文中的网址会自动转为可点击的链接。
- **返回顶部**：长文阅读时，右下角会出现「返回顶部」按钮。
- **预计阅读时间**：文章头部会显示预计阅读时长。
- **阅读进度**：重新打开同一篇文章时，会自动定位到你上次读到的位置。

## 安装

> 推荐从 Chrome 应用商店安装，可自动获取后续更新。

### Chrome 应用商店（推荐）

<a href="https://chromewebstore.google.com/detail/%E9%98%85%E5%BE%AE/deafjcphlnhdhpandibilanjjbakcieo" target="_blank" rel="noopener">
  <img src="https://img.shields.io/badge/Chrome_应用商店-安装阅微-07c160.svg" alt="Chrome 应用商店安装阅微">
</a>

1. 打开 [Chrome 应用商店 · 阅微](https://chromewebstore.google.com/detail/%E9%98%85%E5%BE%AE/deafjcphlnhdhpandibilanjjbakcieo)
2. 点击「添加至 Chrome」
3. 在弹窗中确认「添加扩展程序」

安装完成后打开任意微信公众号文章即可生效，扩展会随商店版本自动更新。

> Edge 用户也可直接从 Chrome 应用商店安装（需在 `edge://extensions/` 中允许来自其他应用商店的扩展）。

### 手动安装（Chrome / 国产浏览器）

1. 从 [Releases](https://github.com/huangjiaxing/yuewei/releases/latest) 下载 `yuewei-*-chrome.zip`
2. 解压到本地任意目录
3. 打开扩展管理页并开启「开发者模式」（Chrome 为 `chrome://extensions/`，Edge 为 `edge://extensions/`）
4. 点击「加载已解压的扩展程序」，选择解压后的目录

> 360 安全浏览器、360 极速浏览器、QQ 浏览器、搜狗浏览器、UC 浏览器、Edge 等均为 Chromium 内核，安装方式与 Chrome 相同，可直接使用本扩展的 Chrome 版。

## 开发

```bash
# 安装依赖
pnpm install

# 开发模式（热更新）
pnpm dev

# 构建
pnpm build

# 打包为 zip
pnpm zip

# 类型检查
pnpm compile

# 代码检查与修复
pnpm lint
```

## 发布

发布流程已通过 GitHub Actions 自动化：

1. 更新 `package.json` 中的 `version`
2. 提交并打 tag（如 `git tag v1.0.6`），推送 tag
3. 触发 `release-workflow` 自动构建 zip，并发布到 GitHub Release
4. 将生成的 zip 上传到 Chrome 应用商店更新已上架版本；国产 Chromium 内核浏览器可直接使用该 zip 手动安装

修改 `docs/` 下的文件并推送到 `main`，官网（GitHub Pages）会自动更新。

## 技术栈

- [WXT](https://wxt.dev/) — 现代浏览器扩展开发框架（Manifest V3）
- [Vue 3](https://vuejs.org/) — 目录面板与设置页 UI
- [Viewer.js](https://github.com/fengyuanchen/viewerjs) — 图片放大查看器
- TypeScript

## 隐私说明

本扩展仅在微信公众号文章页面（`https://mp.weixin.qq.com/s*`）运行，所有处理均在本地浏览器中完成，不向任何第三方服务器上传文章内容或用户数据。设置项通过浏览器同步存储保存。

更多细节见 [隐私政策](./docs/privacy.html)。

## 贡献

欢迎提交 Issue 与 Pull Request，详见 [CONTRIBUTING.md](./CONTRIBUTING.md)。

## 致谢

本项目参考了部分同类公众号阅读增强插件，在其思路的基础上，结合个人使用习惯与偏好进行了二次开发。感谢这些开源项目的作者与社区，提供了宝贵的灵感与参考。

## License

[MIT](./LICENSE)
