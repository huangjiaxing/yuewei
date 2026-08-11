import type { Settings } from '../types'
import { onMounted, onUnmounted, ref } from 'vue'
import { storage } from 'wxt/utils/storage'

export const defaultSettings: Settings = {
  tocWidth: 280, // 目录宽度
  minLevel: 1, // 识别的最小标题级别
  maxLevel: 6, // 识别的最大标题级别
  tocPosition: `left`, // 目录位置
  useSerifFont: `0`, // 是否使用衬线字体
  justifyText: `0`, // 是否使用对齐文本
  isEnabled: true,
  darkMode: `0`, // 深色/护眼模式，默认关闭
  fontSize: 0, // 正文字号，0 表示不干预（保持公众号原样）
  lineHeight: 0, // 正文行距，0 表示不干预
}
export function useSettings(handleSettingsChange: (settings: Settings) => void) {
  const settings = ref<Settings>({ ...defaultSettings })

  const unwatch = storage.watch<Settings>(`sync:settings`, (newSettings) => {
    settings.value = newSettings || { ...defaultSettings }
    handleSettingsChange(newSettings!)
  })

  function updateSettings(newSettings: Settings) {
    settings.value = newSettings
    storage.setItem(`sync:settings`, newSettings)
  }
  function resetSettings() {
    settings.value = { ...defaultSettings }
    storage.setItem(`sync:settings`, defaultSettings)
  }
  onMounted(async () => {
    console.log(`useSettings mounted`)
    const item = await storage.getItem<Settings>(`sync:settings`)
    // console.log(`useSettings getItem`, item)
    if (item) {
      settings.value = item
    }
  })
  onUnmounted(() => {
    unwatch()
  })
  return {
    settings,
    updateSettings,
    resetSettings,
  }
}
