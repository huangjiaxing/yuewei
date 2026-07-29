<script setup lang="ts">
import type { Settings } from '../types'
import { computed, ref, watch } from 'vue'
import { defaultSettings, useSettings } from '../composable/config'

function handleSettingsChange(newSettings: Settings) {
  // Handle settings change
  console.log(`Settings changed:`, newSettings)
}
const { settings, updateSettings, resetSettings } = useSettings(handleSettingsChange)
const tocWidth = ref(settings.value.tocWidth)
watch(
  () => settings.value.tocWidth,
  (newValue) => {
    tocWidth.value = newValue
  },
  { immediate: true },
)
const min = 200
const max = 400

function handleRangeInput(e: Event) {
  const value = (e.target as HTMLInputElement).value
  console.log(`handleRangeInput 输入`, value)
  if (!value && value !== `0`) {
    tocWidth.value = defaultSettings.tocWidth
  }
  else {
    const data = Number.parseInt(value, 10)
    if (data > max) {
      tocWidth.value = max
    }
    else if (data < min) {
      tocWidth.value = min
    }
    else {
      tocWidth.value = data
    }
  }
  settings.value.tocWidth = tocWidth.value
  updateSettings(settings.value)
}

const rangeProgressStyle = computed(() => {
  let data = tocWidth.value
  if (data > max) {
    data = max
  }
  else if (data < min) {
    data = min
  }
  const percentage = ((data - min) / (max - min)) * 100
  return {
    width: `${percentage}% !important`,
  }
})
function handleDrapInput(e: Event) {
  const value = (e.target as HTMLInputElement).value
  console.log(`拖动输入`, value)
  tocWidth.value = Number.parseInt(value, 10)
  settings.value.tocWidth = tocWidth.value
  updateSettings(settings.value)
}
function onReset() {
  resetSettings()
  tocWidth.value = settings.value.tocWidth
  showMessage(`已恢复默认设置`)
}

// —— 阅读排版：字号与行距 ——
// 约定：fontSize / lineHeight 为 0 表示“跟随原文”，不做干预。
// 启用开关：只要字号或行距任一 > 0 即视为启用。
const readingStyleEnabled = computed(() => settings.value.fontSize > 0 || settings.value.lineHeight > 0)
// 默认值：字号 17px，行距 1.8（存储为 ×10 的整数 18）
const DEFAULT_FONT_SIZE = 17
const DEFAULT_LINE_HEIGHT = 18

function toggleReadingStyle(e: Event) {
  const checked = (e.target as HTMLInputElement).checked
  if (checked) {
    settings.value.fontSize = settings.value.fontSize > 0 ? settings.value.fontSize : DEFAULT_FONT_SIZE
    settings.value.lineHeight = settings.value.lineHeight > 0 ? settings.value.lineHeight : DEFAULT_LINE_HEIGHT
  }
  else {
    settings.value.fontSize = 0
    settings.value.lineHeight = 0
  }
  updateSettings(settings.value)
}

function handleFontSizeInput(e: Event) {
  settings.value.fontSize = Number.parseInt((e.target as HTMLInputElement).value, 10)
  updateSettings(settings.value)
}

// 行距滑块以 1.4~2.2 的小数展示，存储时 ×10 取整
const lineHeightDisplay = computed(() => (settings.value.lineHeight / 10).toFixed(1))
function handleLineHeightInput(e: Event) {
  const val = Number.parseFloat((e.target as HTMLInputElement).value)
  settings.value.lineHeight = Math.round(val * 10)
  updateSettings(settings.value)
}
// 显示消息
function showMessage(message: string, isError: boolean = false) {
  // 创建消息元素
  const messageElement = document.createElement(`div`)
  messageElement.textContent = message
  messageElement.style.position = `fixed`
  messageElement.style.bottom = `16px`
  messageElement.style.left = `50%`
  messageElement.style.transform = `translateX(-50%)`
  messageElement.style.padding = `8px 16px`
  messageElement.style.borderRadius = `4px`
  messageElement.style.backgroundColor = isError ? `#f44336` : `#01CC7A`
  messageElement.style.color = `white`
  messageElement.style.zIndex = `1000`
  messageElement.style.transition = `opacity 0.3s`

  // 添加到页面
  document.body.appendChild(messageElement)

  // 2秒后移除
  setTimeout(() => {
    messageElement.style.opacity = `0`
    setTimeout(() => {
      if (messageElement.parentNode) {
        messageElement.parentNode.removeChild(messageElement)
      }
    }, 300)
  }, 2000)
}
</script>

<template>
  <div class="card">
    <div class="card-title">
      <span class="icon">
        <svg class="svg-icon" viewBox="0 0 24 24">
          <path d="M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z" />
        </svg>
      </span>
      目录导航设置
    </div>
    <div class="card-subtitle">
      调整目录宽度，优化导航体验
    </div>

    <label for="tocWidth">目录宽度</label>
    <div class="flex-between">
      <input
        id="tocWidth"
        v-model="tocWidth"
        type="number"
        min="200"
        max="400"
        aria-label="目录宽度数值"
        title="目录宽度数值"
        @blur="handleRangeInput"
      >
      <span>px</span>
    </div>
    <div class="range-wrapper">
      <div class="range-track" />
      <div :style="rangeProgressStyle" class="range-progress" />
      <input
        id="tocWidthRange"
        v-model="tocWidth"
        type="range"
        min="200"
        max="400"
        step="10"
        title="拖动调整目录宽度"
        aria-label="拖动调整目录宽度"
        @input="handleDrapInput"
      >
    </div>
    <!-- 目录位置 -->
    <label>目录位置</label>
    <div class="flex-between">
      <div style="display: flex; gap: 10px; align-items: center;">
        <label>
          <input
            v-model="settings.tocPosition"
            type="radio"
            value="left"
            aria-label="左侧"
            title="左侧"
            name="tocPosition"
            @change="updateSettings(settings)"
          >
          左侧
        </label>
        <label>
          <input
            v-model="settings.tocPosition"
            type="radio"
            value="right"
            aria-label="右侧"
            title="右侧"
            name="tocPosition"
            @change="updateSettings(settings)"
          >
          右侧
        </label>
      </div>
    </div>

    <!-- 使用衬线字体 -->
    <label>使用衬线字体</label>
    <div class="flex-between">
      <div style="display: flex; gap: 10px; align-items: center;">
        <label>
          <input
            v-model="settings.useSerifFont"
            type="radio"
            value="1"
            aria-label="是"
            title="是"
            name="useSerifFont"
            @change="updateSettings(settings)"
          >
          是
        </label>
        <label>
          <input
            v-model="settings.useSerifFont"
            type="radio"
            value="0"
            aria-label="否"
            title="否"
            name="useSerifFont"
            @change="updateSettings(settings)"
          >
          否
        </label>
      </div>
    </div>
    <!-- 文本左右对齐 -->
    <label>文本左右对齐</label>
    <div class="flex-between">
      <div style="display: flex; gap: 10px; align-items: center;">
        <label>
          <input
            v-model="settings.justifyText"
            type="radio"
            value="1"
            aria-label="是"
            title="是"
            name="justifyText"
            @change="updateSettings(settings)"
          >
          是
        </label>
        <label>
          <input
            v-model="settings.justifyText"
            type="radio"
            value="0"
            aria-label="否"
            title="否"
            name="justifyText"
            @change="updateSettings(settings)"
          >
          否
        </label>
      </div>
    </div>
    <div class="buttons">
      <button id="resetButton" class="secondary" @click="onReset">
        恢复默认
      </button>
    </div>
  </div>

  <!-- 阅读体验设置 -->
  <div class="card">
    <div class="card-title">
      <span class="icon">
        <svg class="svg-icon" viewBox="0 0 24 24">
          <path d="M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z" />
        </svg>
      </span>
      阅读体验设置
    </div>
    <div class="card-subtitle">
      深色护眼、字号与行距，打造舒适的阅读环境
    </div>

    <!-- 深色 / 护眼模式 -->
    <label>深色 / 护眼模式</label>
    <div class="flex-between">
      <div style="display: flex; gap: 10px; align-items: center;">
        <label>
          <input
            v-model="settings.darkMode"
            type="radio"
            value="1"
            aria-label="开启"
            title="开启"
            name="darkMode"
            @change="updateSettings(settings)"
          >
          开启
        </label>
        <label>
          <input
            v-model="settings.darkMode"
            type="radio"
            value="0"
            aria-label="关闭"
            title="关闭"
            name="darkMode"
            @change="updateSettings(settings)"
          >
          关闭
        </label>
      </div>
    </div>

    <!-- 字号与行距调节 -->
    <label>字号与行距调节</label>
    <div class="flex-between">
      <label style="display: flex; gap: 6px; align-items: center;">
        <input
          type="checkbox"
          :checked="readingStyleEnabled"
          aria-label="启用字号与行距调节"
          title="启用字号与行距调节"
          @change="toggleReadingStyle"
        >
        启用自定义排版
      </label>
    </div>

    <template v-if="readingStyleEnabled">
      <div class="flex-between">
        <span>正文字号</span>
        <span>{{ settings.fontSize }}px</span>
      </div>
      <div class="range-wrapper">
        <input
          v-model.number="settings.fontSize"
          type="range"
          min="14"
          max="24"
          step="1"
          title="拖动调整正文字号"
          aria-label="拖动调整正文字号"
          @input="handleFontSizeInput"
        >
      </div>

      <div class="flex-between">
        <span>行距</span>
        <span>{{ lineHeightDisplay }}</span>
      </div>
      <div class="range-wrapper">
        <input
          :value="settings.lineHeight / 10"
          type="range"
          min="1.4"
          max="2.4"
          step="0.1"
          title="拖动调整行距"
          aria-label="拖动调整行距"
          @input="handleLineHeightInput"
        >
      </div>
    </template>
  </div>

  <div class="card">
    <div class="card-title">
      <span class="icon">
        <svg class="svg-icon" viewBox="0 0 24 24">
          <path
            d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"
          />
        </svg>
      </span>
      功能介绍
    </div>

    <ul class="feature-list">
      <li class="feature-item">
        <div class="feature-icon">
          <svg class="svg-icon" viewBox="0 0 24 24">
            <path d="M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z" />
          </svg>
        </div>
        <div class="feature-text">
          <div class="feature-title">
            智能目录导航
          </div>
          <div class="feature-desc">
            自动提取文章标题，快速定位和跳转，提升长文阅读效率
          </div>
        </div>
      </li>
      <li class="feature-item">
        <div class="feature-icon">
          <svg class="svg-icon" viewBox="0 0 24 24">
            <path
              d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"
            />
          </svg>
        </div>
        <div class="feature-text">
          <div class="feature-title">
            图片查看增强
          </div>
          <div class="feature-desc">
            优化图片浏览体验，支持缩放查看，让阅读更流畅
          </div>
        </div>
      </li>
      <li class="feature-item">
        <div class="feature-icon">
          <svg class="svg-icon" viewBox="0 0 24 24">
            <path d="M5 4v3h5.5v12h3V7H19V4H5z" />
          </svg>
        </div>
        <div class="feature-text">
          <div class="feature-title">
            排版增强
          </div>
          <div class="feature-desc">
            支持衬线字体与两端对齐，打造更舒适的中文阅读排版
          </div>
        </div>
      </li>
      <li class="feature-item">
        <div class="feature-icon">
          <svg class="svg-icon" viewBox="0 0 24 24">
            <path d="M3 11h8V3H3v8zm2-6h4v4H5V5zM3 21h8v-8H3v8zm2-6h4v4H5v-4zM13 3v8h8V3h-8zm6 6h-4V5h4v4zm-6 12h2v-2h-2v2zm4 0h2v-2h-2v2zm2-4h2v-2h-2v2zm-4 0h2v-2h-2v2zm-2 2h2v-2h-2v2z" />
          </svg>
        </div>
        <div class="feature-text">
          <div class="feature-title">
            扫码在手机看
          </div>
          <div class="feature-desc">
            自动生成当前文章二维码，随手扫码转到手机继续阅读
          </div>
        </div>
      </li>
      <li class="feature-item">
        <div class="feature-icon">
          <svg class="svg-icon" viewBox="0 0 24 24">
            <path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z" />
          </svg>
        </div>
        <div class="feature-text">
          <div class="feature-title">
            文本 URL 转链接
          </div>
          <div class="feature-desc">
            自动识别正文中的网址并转为可点击链接，无需手动复制
          </div>
        </div>
      </li>
      <li class="feature-item">
        <div class="feature-icon">
          <svg class="svg-icon" viewBox="0 0 24 24">
            <path d="M4 12l1.41 1.41L11 7.83V20h2V7.83l5.58 5.59L20 12l-8-8-8 8z" />
          </svg>
        </div>
        <div class="feature-text">
          <div class="feature-title">
            返回顶部
          </div>
          <div class="feature-desc">
            长文阅读时一键回到文章顶部，快速重新定位
          </div>
        </div>
      </li>
      <li class="feature-item">
        <div class="feature-icon">
          <svg class="svg-icon" viewBox="0 0 24 24">
            <path d="M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z" />
          </svg>
        </div>
        <div class="feature-text">
          <div class="feature-title">
            深色 / 护眼模式
          </div>
          <div class="feature-desc">
            一键切换深色阅读界面，夜间或长时间阅读更护眼
          </div>
        </div>
      </li>
      <li class="feature-item">
        <div class="feature-icon">
          <svg class="svg-icon" viewBox="0 0 24 24">
            <path d="M9 4v3h5v12h3V7h5V4H9zM3 12v3h3v4h3v-4h3v-3H3z" />
          </svg>
        </div>
        <div class="feature-text">
          <div class="feature-title">
            字号与行距调节
          </div>
          <div class="feature-desc">
            自由调整正文字号与行距，找到最适合自己的阅读节奏
          </div>
        </div>
      </li>
      <li class="feature-item">
        <div class="feature-icon">
          <svg class="svg-icon" viewBox="0 0 24 24">
            <path d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 1 0-.7.7l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0A4.5 4.5 0 1 1 14 9.5 4.494 4.494 0 0 1 9.5 14z" />
          </svg>
        </div>
        <div class="feature-text">
          <div class="feature-title">
            目录搜索过滤
          </div>
          <div class="feature-desc">
            在目录中输入关键词即时过滤，长文快速定位所需章节
          </div>
        </div>
      </li>
      <li class="feature-item">
        <div class="feature-icon">
          <svg class="svg-icon" viewBox="0 0 24 24">
            <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" />
          </svg>
        </div>
        <div class="feature-text">
          <div class="feature-title">
            图片一键下载
          </div>
          <div class="feature-desc">
            放大查看图片时一键下载高清原图，收藏保存更方便
          </div>
        </div>
      </li>
    </ul>
  </div>
</template>
