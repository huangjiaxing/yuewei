import vueJsx from '@vitejs/plugin-vue-jsx'
import { defineConfig } from 'wxt'
import toUtf8 from './plugins/vite-plugin-to-utf8'

// See https://wxt.dev/api/config.html
export default defineConfig({
  entrypointsDir: `src`,
  modules: [`@wxt-dev/module-vue`, `@wxt-dev/webextension-polyfill`],
  manifest: ({ mode }) => ({
    name: `阅微`,
    description: `公众号阅读增强器：目录导航、查看高清原图、多格式导出（Markdown / PDF / HTML），专注提升微信公众号文章的阅读体验`,
    // 开发模式用灰度图标，便于和商店安装的正式版区分
    icons: (() => {
      const suffix = mode === `development` ? `-gray` : ``
      return {
        16: `/icon/icon16${suffix}.png`,
        32: `/icon/icon32${suffix}.png`,
        48: `/icon/icon48${suffix}.png`,
        128: `/icon/icon128${suffix}.png`,
      }
    })(),
    permissions: [`storage`],
    // 仅暴露内容脚本需注入到宿主页面的 3 个资源，且限定到公众号域名（最小权限原则）。
    // 其余 *.png / *.svg / *.css / *.js 通配已移除：图标不参与页面上下文，
    // reader.css 由 WXT 单独生成带 use_dynamic_url 的记录。
    web_accessible_resources: [
      {
        resources: [`injected.css`, `up-to-top.js`, `wechat-linkifier-injected.js`],
        matches: [`https://mp.weixin.qq.com/*`],
      },
    ],
  }),
  vite: () => ({
    plugins: [
      vueJsx(),
      toUtf8(),
    ],
  }),
})
