/**
 * 图片查看器模块
 * 提供文章内图片点击放大功能
 *
 * 底层采用 Viewer.js：
 * - 通过 url: 'data-src' 加载微信原图（而非页面上被压缩的展示图），避免放大失真
 * - 支持滚轮自由缩放到 1:1 及以上查看原始像素、拖拽平移、多图左右切换、旋转
 */

import Viewer from 'viewerjs'
// 以字符串形式引入 Viewer.js 官方样式。
// 本内容脚本使用 Shadow Root（cssInjectionMode: 'ui'），而 Viewer.js 的灯箱 DOM
// 会挂载到主文档 document.body（Shadow Root 之外），因此样式必须注入主文档 head 才能生效。
import viewerCss from 'viewerjs/dist/viewer.css?inline'

// 文章图片所在的容器选择器
const ARTICLE_SELECTOR = `#img-content`

// 主文档样式是否已注入的标记
const VIEWER_STYLE_ID = `wechat-reader-viewerjs-style`

// 自定义下载按钮图标：Viewer.js 未内置下载图标，用内联 SVG 背景补上，风格与其它工具按钮一致
const DOWNLOAD_ICON_CSS = `
.viewer-download::before {
  content: '';
  display: inline-block;
  width: 20px;
  height: 20px;
  margin: 5px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23fff' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4'/%3E%3Cpolyline points='7 10 12 15 17 10'/%3E%3Cline x1='12' y1='15' x2='12' y2='3'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: center;
  background-size: 16px 16px;
}
.viewer-large .viewer-download::before {
  width: 30px;
  height: 30px;
  margin: 5px;
  background-size: 22px 22px;
}`

/**
 * 将微信图片地址转换为原图地址。
 *
 * 微信图床 mmbiz.qpic.cn 的 URL 结尾是尺寸档位段，例如：
 *   https://mmbiz.qpic.cn/mmbiz_png/<hash>/640?wx_fmt=png
 * 其中路径末尾的 640 表示 640px 宽的压缩图（正好是内容区宽度），
 * 把它替换成 0 即可请求原始最大尺寸图，避免放大时失真。
 *
 * 非微信图床地址原样返回。
 * @param url 原始图片地址
 */
export function toOriginalWechatUrl(url: string): string {
  if (!url) {
    return url
  }
  // 仅处理微信图床，其他 CDN 原样返回
  if (!/mmbiz\.qpic\.cn/i.test(url)) {
    return url
  }
  // 匹配路径末尾的尺寸档位段 /<数字>（位于查询串 ? 或字符串结尾之前），替换为 /0
  return url.replace(/\/\d+(?=\?|$)/, `/0`)
}

/**
 * 读取图片元素对应的原图地址：优先 data-src（微信原始地址），回退到当前 src。
 * @param image 图片元素
 */
function resolveOriginalUrl(image: HTMLImageElement): string {
  const raw = image.getAttribute(`data-src`) || image.currentSrc || image.src || ``
  return toOriginalWechatUrl(raw)
}

/**
 * 根据图片地址推断文件扩展名（供下载命名使用）。
 * 微信图床地址形如 .../0?wx_fmt=png，优先取 wx_fmt 参数。
 * @param url 图片地址
 */
function guessImageExt(url: string): string {
  const fmtMatch = url.match(/wx_fmt=(\w+)/i)
  if (fmtMatch) {
    return fmtMatch[1].toLowerCase()
  }
  const extMatch = url.match(/\.(png|jpe?g|gif|webp|bmp)(?=\?|$)/i)
  return extMatch ? extMatch[1].toLowerCase() : `jpg`
}

/**
 * 下载指定地址的图片。
 * 微信图床与页面属于跨域，anchor[download] 无法强制下载跨域资源，
 * 因此先 fetch 成 blob 再触发下载；失败则回退到新标签页打开。
 * @param url 原图地址
 */
async function downloadImage(url: string): Promise<void> {
  if (!url) {
    console.warn(`图片下载中止：地址为空`)
    return
  }
  const ext = guessImageExt(url)
  const filename = `wechat-image-${Date.now()}.${ext}`
  console.log(`开始下载图片: ${filename}, url=${url}`)
  try {
    const resp = await fetch(url, { mode: `cors` })
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status}`)
    }
    const blob = await resp.blob()
    const objectUrl = URL.createObjectURL(blob)
    const a = document.createElement(`a`)
    a.href = objectUrl
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
    // 释放对象 URL，避免内存泄漏
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
    console.log(`图片下载完成: ${filename}`)
  }
  catch (error) {
    // 跨域 fetch 被拦截时回退：新标签页打开原图，用户可右键保存
    console.warn(`图片下载失败，回退到新标签页打开: `, error)
    window.open(url, `_blank`, `noopener`)
  }
}

/**
 * 将 Viewer.js 样式注入主文档 head（仅注入一次）
 */
function ensureViewerStyle(): void {
  if (document.getElementById(VIEWER_STYLE_ID)) {
    return
  }
  const styleEl = document.createElement(`style`)
  styleEl.id = VIEWER_STYLE_ID
  // Viewer.js 官方样式 + 自定义下载按钮图标（官方未内置该图标）
  styleEl.textContent = `${viewerCss}\n${DOWNLOAD_ICON_CSS}`
  document.head.appendChild(styleEl)
}

// 保存 Viewer 实例的引用，便于后续更新与清理
let viewer: Viewer | null = null
// 保存 MutationObserver 实例，用于观察新图片
let observer: MutationObserver | null = null

/**
 * 节流函数 - 限制函数调用频率
 * @param fn 要执行的函数
 * @param delay 延迟时间(ms)
 */
function throttle<T extends (...args: any[]) => any>(
  fn: T,
  delay: number,
): (...args: Parameters<T>) => void {
  let lastCall = 0
  return function (this: any, ...args: Parameters<T>) {
    const now = Date.now()
    if (now - lastCall >= delay) {
      lastCall = now
      fn.apply(this, args)
    }
  }
}

/**
 * 初始化图片查看器
 */
export function initImageViewer(): void {
  // 防止重复初始化
  if (viewer) {
    console.log(`图片查看器已初始化，跳过`)
    return
  }

  try {
    console.log(`初始化图片查看器...`)

    const container = document.querySelector<HTMLElement>(ARTICLE_SELECTOR)
    if (!container) {
      console.warn(`未找到文章图片容器 ${ARTICLE_SELECTOR}，图片查看器初始化中止`)
      return
    }

    // 确保 Viewer.js 样式已注入主文档（灯箱在 Shadow Root 之外）
    ensureViewerStyle()

    // 先为当前图片准备好原图地址
    processArticleImages()

    // 基于容器初始化 Viewer.js：容器内多图自动组成画廊，可左右切换
    viewer = new Viewer(container, {
      // 关键：灯箱加载微信原图（把 URL 尺寸档位 /640 改写为 /0），保证放大后不失真
      url(image: HTMLImageElement) {
        return resolveOriginalUrl(image)
      },
      // 遮罩背景（点击遮罩关闭）
      backdrop: true,
      // 隐藏底部缩略图导航，保持简洁
      navbar: false,
      // 顶部标题（使用图片 alt）
      title: false,
      // 底部工具栏：large 模式提供缩放/切换/旋转等按钮
      toolbar: {
        zoomIn: 1,
        zoomOut: 1,
        oneToOne: 1,
        reset: 1,
        prev: 1,
        play: { show: 0 },
        next: 1,
        rotateLeft: 1,
        rotateRight: 1,
        flipHorizontal: 0,
        flipVertical: 0,
        // 自定义下载按钮：下载当前查看的原图
        download: {
          show: 1,
          size: `large`,
          click() {
            // this 指向 Viewer 实例，this.image 为当前灯箱中的原图 <img>
            const current = (this as unknown as { image?: HTMLImageElement }).image
            const url = current?.src || ``
            void downloadImage(url)
          },
        },
      },
      // 交互体验
      transition: true,
      keyboard: true, // 方向键切换、Esc 关闭
      zoomRatio: 0.4, // 滚轮缩放步长
      minZoomRatio: 0.1,
      maxZoomRatio: 10, // 允许放大到原图 10 倍，方便看细节
      // 双击在“适应窗口”和 1:1 原始像素之间切换
      toggleOnDblclick: true,
      // 移动端切换手势
      movable: true,
      zoomable: true,
      rotatable: true,
      scalable: false,
      // 提升层级，避免与其他浮层冲突
      zIndex: 20000,
    })

    // 设置 MutationObserver 观察 DOM 变化，处理动态加载的图片
    setupImageObserver()

    console.log(`图片查看器初始化完成`)
  }
  catch (error) {
    console.error(`图片查看器初始化失败:`, error)
  }
}

/**
 * 处理文章中的所有图片，确保带有指向原图的 data-src 与 alt
 */
function processArticleImages(): void {
  try {
    const articleImages = document.querySelectorAll<HTMLImageElement>(
      `${ARTICLE_SELECTOR} img`,
    )

    articleImages.forEach((img) => {
      prepareImage(img)
    })
  }
  catch (error) {
    console.error(`处理文章图片失败:`, error)
  }
}

/**
 * 为单张图片补充可访问性属性并标记已处理。
 * 原图地址由 Viewer.js 的 url 回调（resolveOriginalUrl）在打开灯箱时实时解析，
 * 此处不改动 data-src，避免影响文章导出等依赖原始 DOM 的逻辑。
 * @param img 图片元素
 */
function prepareImage(img: HTMLImageElement): void {
  // 如果图片已经处理过，跳过
  if (img.hasAttribute(`data-zoom-processed`)) {
    return
  }

  // 添加 alt 属性提升可访问性(如果没有)
  if (!img.alt) {
    img.alt = `文章图片`
  }

  // 标记为已处理
  img.setAttribute(`data-zoom-processed`, `true`)
}

/**
 * 设置图片观察器，监视 DOM 变化以处理动态加载的图片
 */
function setupImageObserver(): void {
  // 如果已经有观察器，先断开
  if (observer) {
    observer.disconnect()
  }

  // 创建节流处理函数，200ms 内只处理一次
  const throttledProcessImages = throttle(() => {
    processArticleImages()
    // 通知 Viewer.js 重新读取容器内的图片列表
    if (viewer) {
      viewer.update()
    }
  }, 200)

  // 创建新的 MutationObserver 实例
  observer = new MutationObserver((mutations) => {
    let hasNewImages = false

    // 检查是否有新的图片被添加
    for (const mutation of mutations) {
      if (mutation.type === `childList` && mutation.addedNodes.length > 0) {
        // 快速检查是否有 img 标签
        const hasImgNode = Array.from(mutation.addedNodes).some(
          node =>
            node instanceof HTMLElement
            && (node.tagName === `IMG` || node.querySelector(`img`)),
        )

        if (hasImgNode) {
          hasNewImages = true
          break
        }
      }
    }

    // 如果找到新图片，触发处理
    if (hasNewImages) {
      throttledProcessImages()
    }
  })

  // 只观察文章容器，缩小观察范围、降低开销
  const container = document.querySelector(ARTICLE_SELECTOR) || document.body
  observer.observe(container, {
    childList: true,
    subtree: true,
  })
}

/**
 * 销毁图片查看器
 */
export function destroyImageViewer(): void {
  try {
    // 断开观察器
    if (observer) {
      observer.disconnect()
      observer = null
    }

    if (viewer) {
      // 销毁 Viewer.js 实例，移除所有绑定
      viewer.destroy()
      viewer = null
    }

    console.log(`图片查看器已销毁`)
  }
  catch (error) {
    console.error(`销毁图片查看器失败:`, error)
  }
}
