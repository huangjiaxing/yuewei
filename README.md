# 公众号阅读增强器 (Refined WeChat Reader)

专注于提升微信公众号文章阅读体验的浏览器扩展。只做阅读增强，不含广告、不含 AI 相关功能，干净、克制、不打扰。

基于 [WXT](https://wxt.dev/) + Vue 3 构建，支持 Chrome 与 Firefox。

## 功能特性

### 结构化目录导航

- **自动结构化**：智能识别文章中的标题层级，生成结构化目录
- **快速跳转**：点击目录项直接跳转到文章对应位置，支持平滑滚动
- **实时位置追踪**：根据阅读位置自动高亮对应目录项
- **折叠与展开**：支持多级目录的折叠与展开，方便浏览长文结构
- **界面适应**：可展开/折叠的侧栏设计，不占用阅读空间

### 图片查看增强

- **一键放大**：点击文章内任意图片，即可放大查看
- **高清显示**：自动获取图片高清原图版本，缩放不失真
- **简洁控制**：点击图片外区域或按 ESC 键即可关闭
- **自动适配**：适配文章中的各种图片格式和大小

### 其他阅读增强

- **排版增强**：可选衬线字体与两端对齐，打造更舒适的中文排版
- **扫码在手机看**：自动生成当前文章二维码，随手扫码转到手机继续阅读
- **文本 URL 转链接**：自动识别正文中的网址并转为可点击链接
- **返回顶部**：长文阅读时一键回到文章顶部
- **预计阅读时间**：在文章头部展示预计阅读时长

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

## 安装到浏览器

1. 执行 `pnpm build` 生成产物，输出目录为 `.output/chrome-mv3/`
2. 打开 Chrome 扩展管理页 `chrome://extensions/`
3. 开启右上角「开发者模式」
4. 点击「加载已解压的扩展程序」，选择 `.output/chrome-mv3/` 目录

## 技术栈

- [WXT](https://wxt.dev/) — 现代浏览器扩展开发框架（Manifest V3）
- [Vue 3](https://vuejs.org/) — 目录面板与设置页 UI
- [Viewer.js](https://github.com/fengyuanchen/viewerjs) — 图片放大查看器
- TypeScript

## 隐私说明

本扩展仅在微信公众号文章页面（`https://mp.weixin.qq.com/s*`）运行，所有处理均在本地浏览器中完成，不向任何第三方服务器上传文章内容或用户数据。设置项通过浏览器同步存储保存。

## License

MIT
