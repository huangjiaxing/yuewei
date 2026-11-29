import vueJsx from '@vitejs/plugin-vue-jsx'
import { defineConfig } from 'wxt'
import toUtf8 from './plugins/vite-plugin-to-utf8'

// See https://wxt.dev/api/config.html
export default defineConfig({
  entrypointsDir: `src`,
  modules: [`@wxt-dev/module-vue`, `@wxt-dev/webextension-polyfill`],
  manifest: ({ mode }) => ({
    name: `阅微`,
    description: `公众号阅读增强器：结构化目录、高清图片查看与舒适排版，专注提升微信公众号文章的阅读体验`,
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
    permissions: [`storage`, `tabs`],
    web_accessible_resources: [
      {
        resources: [`*.png`, `*.svg`, `*.css`, `*.js`, `wechat-linkifier-injected.js`, `up-to-top.js`],
        matches: [`<all_urls>`],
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
