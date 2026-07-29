<script setup lang="tsx">
import type { PropType } from 'vue'
import type { Settings, TocItem } from '../types'
import { injectScript } from '#imports'
import * as QRCode from 'qrcode'
import { readingTime } from 'reading-time-estimator'
import { computed, onMounted, onUnmounted, ref, toRaw } from 'vue'
import { useSettings } from '../composable/config'
import { addClass, createElement, findHeadings, removeClass, scrollToElement, toggleClass } from '../utils/dom'
import { getReadingPosition } from '../utils/storage'
import { findVisualHeadings } from '../utils/visualHeadings'
import { destroyImageViewer, initImageViewer } from './imageViewer'
import { destroyLinkifier, initLinkifier } from './linkifier'
import { destroyScrollObserver, initScrollObserver } from './observer'
import { buildTocTree, findArticleContainer, getArticleTitle, toggleItemExpansion } from './toc'
import {
  getPreviewContent,
  highlightTocItem,
} from './ui'

const { settings } = useSettings(handleSettingsChange)

const articleTitle = ref(``)
const itemList = ref<TocItem[]>([])
// 目录搜索关键词
const searchKeyword = ref(``)

// 递归过滤目录树：保留自身匹配或含匹配后代的节点
function filterTocTree(items: TocItem[], keyword: string): TocItem[] {
  const kw = keyword.trim().toLowerCase()
  if (!kw)
    return items
  const result: TocItem[] = []
  for (const item of items) {
    const selfMatch = item.text.toLowerCase().includes(kw)
    const filteredChildren = item.children && item.children.length > 0
      ? filterTocTree(item.children, keyword)
      : []
    if (selfMatch || filteredChildren.length > 0) {
      result.push({
        ...item,
        // 搜索时强制展开，保证命中的子项可见
        isExpanded: true,
        children: selfMatch && filteredChildren.length === 0 ? item.children : filteredChildren,
      })
    }
  }
  return result
}

// 过滤后用于渲染的目录列表
const displayItems = computed(() => filterTocTree(itemList.value, searchKeyword.value))

// function addVerticalText() {
//   // 添加收起状态下的竖向文字
//   const verticalText = createElement(
//     `div`,
//     {
//       class: `wechat-toc-vertical-text`,
//       title: `展开目录`,
//     },
//     `文章目录`,
//   )

//   // 为竖向文字添加点击事件，点击时展开目录
//   verticalText.addEventListener(`click`, () => {
//     expandTocPanel()
//   })

//   // 添加到页面
//   document.body.appendChild(verticalText)
// }

function buildToc() {
  // 如果插件被禁用，直接返回
  if (!settings.value.isEnabled) {
    console.log(`公众号阅读增强插件已禁用`)
    return
  }

  // 查找文章容器
  const articleContainer = findArticleContainer()
  if (!articleContainer) {
    console.warn(`未找到文章容器`)
    return
  }

  // 识别文章中的标题
  let headingElements = findHeadings(
    articleContainer,
    settings.value.minLevel,
    settings.value.maxLevel,
  )

  // 回退：秀米/壹伴等排版器产出的正文没有 h1-h6，标题靠字号+颜色+加粗表达，
  // 这类文章语义识别取不到任何标题，改用视觉特征识别。
  if (headingElements.length === 0) {
    console.log(`未找到语义标题(h1-h6)，尝试按视觉特征识别`)
    headingElements = findVisualHeadings(articleContainer, settings.value.maxLevel)
  }

  if (headingElements.length === 0) {
    console.warn(`未找到标题元素`)
    return
  }

  // 构建目录树
  itemList.value = buildTocTree(headingElements)
  if (itemList.value.length === 0) {
    console.warn(`生成目录树失败`)
    return
  }
  console.log(`生成目录树成功`, itemList.value)
  // 获取文章标题
  articleTitle.value = getArticleTitle()
}
function handleSeriFont() {
  if (settings.value.useSerifFont === `1`) {
    if (!document.body.classList?.contains(`wre-serif-fonts`)) {
      addClass(document.body, `wre-serif-fonts`)
    }
  }
  else {
    removeClass(document.body, `wre-serif-fonts`)
  }
}
function handleJustifyText() {
  if (settings.value.justifyText === `1`) {
    if (!document.body.classList?.contains(`text-justify`)) {
      addClass(document.body, `text-justify`)
    }
  }
  else {
    removeClass(document.body, `text-justify`)
  }
}
// 深色/护眼模式：切换 body class
function handleDarkMode() {
  if (settings.value.darkMode === `1`) {
    if (!document.body.classList?.contains(`wre-dark-mode`)) {
      addClass(document.body, `wre-dark-mode`)
    }
  }
  else {
    removeClass(document.body, `wre-dark-mode`)
  }
}
// 正文字号与行距：通过 body 上的 CSS 变量驱动，0 表示不干预
function handleReadingStyle() {
  const { fontSize, lineHeight } = settings.value
  const enabled = (fontSize && fontSize > 0) || (lineHeight && lineHeight > 0)
  if (enabled) {
    addClass(document.body, `wre-reading-style`)
    if (fontSize && fontSize > 0) {
      document.body.style.setProperty(`--wre-font-size`, `${fontSize}px`)
    }
    else {
      document.body.style.removeProperty(`--wre-font-size`)
    }
    if (lineHeight && lineHeight > 0) {
      // lineHeight 存的是乘以10的整数，如 18 => 1.8
      document.body.style.setProperty(`--wre-line-height`, `${(lineHeight / 10).toFixed(1)}`)
    }
    else {
      document.body.style.removeProperty(`--wre-line-height`)
    }
  }
  else {
    removeClass(document.body, `wre-reading-style`)
    document.body.style.removeProperty(`--wre-font-size`)
    document.body.style.removeProperty(`--wre-line-height`)
  }
}
function getArticleContent() {
  const original = document.querySelector(`#js_content`)
  if (original) {
    return original.textContent || ``
  }
  return ``
}
async function addUpToTopButton() {
  await injectScript(`/up-to-top.js`, {
    keepInDom: true,
  })
}
/**
 * 初始化插件
 */
async function init() {
  try {
    console.log(`公众号阅读增强插件启动中...`)

    buildToc()

    // 恢复面板状态（展开/折叠）
    restorePanelState()

    // 初始化滚动监听
    initScrollObserver(toRaw(itemList.value))

    // http/https 文本转超链接
    initLinkifier()
    await injectScript(`/wechat-linkifier-injected.js`, {
      keepInDom: true,
    })

    // 是否使用衬线字体
    handleSeriFont()
    // 是否使用文本对齐
    handleJustifyText()
    // 深色/护眼模式
    handleDarkMode()
    // 正文字号与行距
    handleReadingStyle()
    // 返回顶部
    addUpToTopButton()
    console.log(`公众号阅读增强插件初始化完成`)
  }
  catch (error) {
    console.error(`公众号阅读增强插件初始化失败:`, error)
  }
}
/**
 * 更新操作
 */
async function update() {
  try {
    console.log(`公众号阅读增强插件更新中...`)
    buildToc()
    destroyScrollObserver()
    removeQrCode()
    // 初始化滚动监听
    initScrollObserver(toRaw(itemList.value))
    createQrCode()
    handleSeriFont()
    handleJustifyText()
    handleDarkMode()
    handleReadingStyle()
  }
  catch (error) {
    console.error(`公众号阅读增强插件更新失败:`, error)
  }
}
const tocContainerRef = ref<HTMLElement | null>(null)
async function cleanup() {
  if (tocContainerRef.value) {
    tocContainerRef.value.style.display = `none`
  }
  itemList.value = []
  articleTitle.value = ``
  destroyImageViewer()
  destroyScrollObserver()
  destroyLinkifier()
}
function handleSettingsChange(settings: Settings) {
  if (!settings.isEnabled) {
    cleanup()
  }
  else {
    update()
  }
}
function createQrCode() {
  // 添加二维码悬浮框
  const qrCodeContainer = createElement(`div`, {
    class: `wechat-toc-qrcode-container${settings.value.tocPosition === `right` ? ` is-right` : ``}`,
    title: `扫描二维码在手机上阅读`,
  })
  const targets = document.getElementsByTagName(`wechat-toc`)
  const body = targets[0]!.shadowRoot
  body!.appendChild(qrCodeContainer)

  // 生成二维码
  const qrCodeCanvas = createElement(`canvas`)
  qrCodeContainer.appendChild(qrCodeCanvas)
  QRCode.toCanvas(qrCodeCanvas, window.location.href, { width: 150 }, (error: any) => {
    if (error)
      console.error(`二维码生成失败:`, error)
  })
}
// remove qrcode
function removeQrCode() {
  const targets = document.getElementsByTagName(`wechat-toc`)
  const body = targets[0]!.shadowRoot
  const qrCodeContainer = body!.querySelector(`.wechat-toc-qrcode-container`)
  if (qrCodeContainer) {
    qrCodeContainer.remove()
  }
}
async function addReadingTime() {
  const metaContent = document.querySelector(`#meta_content`)
  if (!metaContent) {
    console.warn(`未找到 meta_content`)
    return
  }
  const { minutes } = readingTime(getArticleContent(), 200, `zh-cn`)
  const readingTimeContainer = createElement(`span`, {
    class: `rich_media_meta rich_media_meta_text wechat-toc-reading-time`,
    title: `预计阅读时间`,
  })
  readingTimeContainer.textContent = `(阅读大约需 ${minutes} 分钟)`
  metaContent.append(readingTimeContainer)
}
onMounted(async () => {
  await init()
  // 获取上次阅读位置并滚动到对应位置
  const lastPosition = await getReadingPosition(window.location.href)
  if (lastPosition?.position) {
    window.scrollTo({ top: lastPosition.position, behavior: `smooth` })
  }
  // 初始化图片查看器
  initImageViewer()
  createQrCode()
  addReadingTime()
})
onUnmounted(() => {
  cleanup()
})

function expandTocPanel() {
  if (!tocContainerRef.value)
    return
  removeClass(tocContainerRef.value, `wechat-toc-minimized`)
  storage.setItem(`local:wechat-toc-minimized`, false)
}
function minimizeTocPanel() {
  if (!tocContainerRef.value)
    return
  addClass(tocContainerRef.value, `wechat-toc-minimized`)
  storage.setItem(`local:wechat-toc-minimized`, true)
}
function toggleTocPanel() {
  if (tocContainerRef.value?.classList?.contains(`wechat-toc-minimized`)) {
    expandTocPanel()
  }
  else {
    minimizeTocPanel()
  }
}
async function restorePanelState() {
  const isMinimized = await storage.getItem(`local:wechat-toc-minimized`)
  if (isMinimized) {
    minimizeTocPanel()
  }
  else {
    expandTocPanel()
  }
}
// 内部组件
const TocItemList = defineComponent({
  name: `TocItemList`,
  props: {
    items: {
      type: Array as PropType<TocItem[]>,
      required: true,
    },
    // 树中的相对深度（根列表为 1），用于统一样式，避免受原文标题标签级别影响
    depth: {
      type: Number,
      default: 1,
    },
  },
  setup(props) {
    return () => {
      if (!props.items || props.items.length === 0) {
        return null
      }
      const className = `wechat-toc-list-level-${props.depth}`
      return (
        <ul class={className}>
          {
            props.items.map(item => (
              <TocItemItem item={item} depth={props.depth} key={item.id} />
            ))
          }
        </ul>
      )
    }
  },
})
// 当前可见的悬浮预览。目录是嵌套结构，mouseenter 会沿祖先链逐级触发，
// 若不做互斥，悬停子标题时父标题的预览会同时留在屏幕上造成重叠。
let activePreview: HTMLElement | null = null
function hideActivePreview() {
  if (activePreview) {
    activePreview.style.display = `none`
    activePreview = null
  }
}

const TocItemItem = defineComponent({
  name: `TocItemItem`,
  props: {
    item: {
      type: Object as PropType<TocItem>,
      required: true,
    },
    // 该项在目录树中的相对深度（根为 1），决定字号/字重/缩进
    depth: {
      type: Number,
      default: 1,
    },
  },
  setup(props) {
    const itemRef = ref<HTMLElement | null>(null)
    const linkRef = ref<HTMLElement | null>(null)
    const toggleIconRef = ref<HTMLElement | null>(null)
    const previewRef = ref<HTMLElement | null>(null)
    // 悬浮预览：fixed 定位，按目录项坐标摆到面板外侧，并做视口边界钳制
    function showPreview() {
      const preview = previewRef.value
      const link = linkRef.value
      if (!preview || !link)
        return
      const container = link.closest(`.wechat-toc-container`) as HTMLElement | null
      if (!container)
        return
      // 同一时刻只允许一个预览可见，避免父子层级预览叠在一起
      hideActivePreview()
      activePreview = preview
      const gap = 8
      const containerRect = container.getBoundingClientRect()
      const itemRect = link.getBoundingClientRect()

      // 先显示以便测量真实宽高
      preview.style.display = `block`
      const previewWidth = preview.offsetWidth
      const previewHeight = preview.offsetHeight

      // 面板贴左则弹窗在右侧，贴右则弹窗在左侧
      const isPanelOnLeft = containerRect.left < window.innerWidth - containerRect.right
      let left = isPanelOnLeft ? containerRect.right + gap : containerRect.left - previewWidth - gap

      // 顶部与目录项对齐，做上下边界钳制
      let top = itemRect.top
      const maxTop = window.innerHeight - previewHeight - gap
      if (top > maxTop)
        top = Math.max(gap, maxTop)
      if (top < gap)
        top = gap

      // 左右兜底，避免溢出视口
      const maxLeft = window.innerWidth - previewWidth - gap
      if (left > maxLeft)
        left = maxLeft
      if (left < gap)
        left = gap

      preview.style.top = `${top}px`
      preview.style.left = `${left}px`
    }
    function hidePreview() {
      if (previewRef.value) {
        previewRef.value.style.display = `none`
        if (activePreview === previewRef.value)
          activePreview = null
      }
    }
    function onToggleIconClick(e: MouseEvent) {
      // 阻止冒泡，避免同时触发父级目录项的点击/跳转
      e.preventDefault()
      e.stopPropagation()
      // 切换子项的展开状态
      toggleItemExpansion(props.item)
      toggleClass(toggleIconRef.value!, `expanded`, props.item.isExpanded)
      toggleClass(toggleIconRef.value!, `collapsed`, !props.item.isExpanded)
      toggleIconRef.value!.title = props.item.isExpanded ? `收起子目录` : `展开子目录`
      // 找到子目录列表
      const childList = itemRef.value!.querySelector(`ul`)
      if (childList) {
        toggleClass(childList, `wechat-toc-hidden`, !props.item.isExpanded)
      }
    }
    function onItemClick(e: { preventDefault: () => void }) {
      e.preventDefault()
      scrollToElement(props.item.element, 60)
      highlightTocItem(itemRef.value!)
    }
    return () => {
      // 用相对深度（钳制到 6）决定样式，统一不同文章因标题标签级别不同导致的风格差异
      const styleLevel = Math.min(props.depth, 6)
      const className = `wechat-toc-item wechat-toc-level-${styleLevel}`
      const toggleIconClassName = `wechat-toc-toggle ${props.item.isExpanded ? `expanded` : `collapsed`}`
      // 获取预览内容（从标题下方提取一部分文本）
      const previewText = getPreviewContent(props.item.element)
      return (
        <li ref={itemRef} class={className} data-id={props.item.id}>
          {
            props.item.children && props.item.children.length > 0
              ? (
                  <span
                    ref={toggleIconRef}
                    class={toggleIconClassName}
                    title={props.item.isExpanded ? `收起子目录` : `展开子目录`}
                    onClick={(e: MouseEvent) => onToggleIconClick(e)}
                  />
                )
              : null
          }
          {/* 预览绑在链接而非 li 上：li 包含子目录，绑在 li 上会导致悬停子项时父项预览也弹出 */}
          <a
            ref={linkRef}
            href={`#${props.item.id}`}
            class="wechat-toc-link"
            onClick={(e: any) => onItemClick(e)}
            onMouseenter={() => showPreview()}
            onMouseleave={() => hidePreview()}
          >
            {props.item.text}
          </a>
          <div ref={previewRef} class="wechat-toc-preview">{previewText}</div>
          {
            props.item.children && props.item.children.length > 0
              ? (
                  <div class="wechat-toc-children">
                    <TocItemList items={props.item.children} depth={props.depth + 1} />
                  </div>
                )
              : null
          }
        </li>
      )
    }
  },
})
</script>

<template>
  <div
    id="wechat-toc-container" ref="tocContainerRef" class="wechat-toc-container"
    :class="{ 'is-right': settings.tocPosition === 'right' }"
    :style="{ width: `${settings.tocWidth}px` }"
  >
    <!-- 阅读进度指示器 -->
    <div class="wechat-toc-progress-bar" />
    <!-- 标题栏 -->
    <div class="wechat-toc-header" @dblclick="toggleTocPanel">
      <h2 class="wechat-toc-title">
        {{ articleTitle }}
      </h2>
      <button class="wechat-toc-button wechat-toc-minimize" title="最小化" @click="minimizeTocPanel">
        ×
      </button>
    </div>
    <!-- 目录搜索框 -->
    <div v-if="itemList.length > 0" class="wechat-toc-search">
      <input
        v-model="searchKeyword"
        type="text"
        class="wechat-toc-search-input"
        placeholder="搜索目录..."
        aria-label="搜索目录"
      >
      <span
        v-if="searchKeyword"
        class="wechat-toc-search-clear"
        title="清除"
        @click="searchKeyword = ''"
      >×</span>
    </div>
    <div class="wechat-toc-list">
      <TocItemList :items="displayItems" />
      <div v-if="searchKeyword && displayItems.length === 0" class="wechat-toc-empty">
        没有匹配的目录项
      </div>
    </div>
    <button class="wechat-toc-button wechat-toc-expand" title="展开目录" @click="expandTocPanel">
      ≡
    </button>
  </div>
</template>
