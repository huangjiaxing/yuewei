# 阅微 · yuewei

> 公众号阅读增强器 —— 专注提升微信公众号文章阅读体验的浏览器扩展。

[![License](https://img.shields.io/badge/license-MIT-brightgreen.svg)](./LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](./CONTRIBUTING.md)

**阅微**（yuewei）是一款浏览器扩展，只为让微信公众号文章读起来更舒服：自动生成结构化目录、高清图片查看、舒适排版、扫码转到手机…… 只做阅读增强，不含广告、不含 AI 相关功能，干净、克制、不打扰。

> 名字取自「阅读」的「阅」与「微信」的「微」，也暗合《阅微草堂笔记》的雅致。

基于 [WXT](https://wxt.dev/) + [Vue 3](https://vuejs.org/) 构建，支持 Chrome 与 Firefox。

> 🌐 官网：<https://huangjiaxing.github.io/yuewei/>

## 功能特性

### 📑 结构化目录导航

- **自动结构化**：智能识别文章中的标题层级，生成结构化目录
- **快速跳转**：点击目录项直接跳转到文章对应位置，支持平滑滚动
- **实时位置追踪**：根据阅读位置自动高亮对应目录项
- **折叠与展开**：支持多级目录的折叠与展开，侧栏可收起不占阅读空间
- **搜索过滤**：在目录中输入关键词即时过滤，长文快速定位所需章节
- **界面适应**：目录宽度与左右位置可自由调节

### 🖼️ 图片查看增强

- **一键放大**：点击文章内任意图片即可放大查看
- **高清显示**：自动获取图片高清原图版本，缩放不失真
- **简洁控制**：点击图片外区域或按 `Esc` 键即可关闭
- **一键下载**：放大查看时可将高清原图直接保存到本地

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

## 安装

### 浏览器商店

暂未上架，敬请期待。也可按下方步骤手动安装。

### 手动安装（Chrome）

1. 从 [Releases](https://github.com/huangjiaxing/yuewei/releases/latest) 下载 `yuewei-*-chrome.zip`
2. 解压到本地任意目录
3. 打开 Chrome 扩展管理页 `chrome://extensions/`
4. 开启右上角「开发者模式」
5. 点击「加载已解压的扩展程序」，选择解压后的目录

### 手动安装（Firefox）

1. 从 [Releases](https://github.com/huangjiaxing/yuewei/releases/latest) 下载 `yuewei-*-firefox.zip`
2. 解压到本地任意目录
3. 打开 `about:debugging#/runtime/this-firefox`
4. 点击「临时载入附加组件」，选择解压目录下的 `manifest.json`

## 开发

```bash
# 安装依赖
pnpm install

# 开发模式（Chrome）
pnpm dev

# 开发模式（Firefox）
pnpm dev:firefox

# 构建
pnpm build
pnpm build:firefox

# 打包为 zip
pnpm zip
pnpm zip:firefox

# 类型检查
pnpm compile

# 代码检查与修复
pnpm lint
```

## 发布

发布流程已通过 GitHub Actions 自动化：

1. 更新 `package.json` 中的 `version`
2. 提交并打 tag（如 `git tag v1.0.6`），推送 tag
3. 触发 `release-workflow` 自动构建 Chrome / Firefox 的 zip，并发布到 GitHub Release
4. 将生成的 zip 上传到 Chrome 商店 / Firefox 附加组件商店即可

修改 `docs/` 下的文件并推送到 `main`，官网（GitHub Pages）会自动更新。

## 技术栈

- [WXT](https://wxt.dev/) — 现代浏览器扩展开发框架（Manifest V3）
- [Vue 3](https://vuejs.org/) — 目录面板与设置页 UI
- [Viewer.js](https://github.com/fengyuanchen/viewerjs) — 图片放大查看器
- TypeScript

## 隐私说明

本扩展仅在微信公众号文章页面（`https://mp.weixin.qq.com/s*`）运行，所有处理均在本地浏览器中完成，不向任何第三方服务器上传文章内容或用户数据。设置项通过浏览器同步存储保存。

## 贡献

欢迎提交 Issue 与 Pull Request，详见 [CONTRIBUTING.md](./CONTRIBUTING.md)。

## 致谢

本项目参考了部分同类公众号阅读增强插件，在其思路的基础上，结合个人使用习惯与偏好进行了二次开发。感谢这些开源项目的作者与社区，提供了宝贵的灵感与参考。

## License

[MIT](./LICENSE)
