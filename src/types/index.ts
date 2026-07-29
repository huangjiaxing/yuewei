/**
 * 公众号阅读增强插件 - 类型定义
 */

// 目录项数据结构
export interface TocItem {
  id: string // 标题元素的唯一ID
  level: number // 标题级别 (1-6)
  text: string // 标题文本内容
  element: HTMLElement // 原始DOM元素引用
  children: TocItem[] // 子标题项
  isExpanded: boolean // 是否展开子项
}

// 插件设置
export interface Settings {
  tocWidth: number // 目录宽度
  minLevel: number // 识别的最小标题级别
  maxLevel: number // 识别的最大标题级别
  tocPosition: string // 目录位置 (left/right)
  useSerifFont: string // 是否使用衬线字体
  justifyText: string // 是否使用对齐文本
  isEnabled: boolean // 插件是否启用
  darkMode: string // 是否启用深色/护眼模式 ('0' | '1')
  fontSize: number // 正文字号(px)，0 表示不干预
  lineHeight: number // 正文行距倍数(乘以10的整数，如 18 表示 1.8)，0 表示不干预
}

// 脚本泄露报告
export interface ScriptLeakReport {
  timestamp: number // 报告时间戳
  url: string // 发生泄露的页面URL
  details: any // 泄露详情
}

// 背景脚本消息类型
export type BackgroundMessage
  = | { type: `GET_SETTINGS` }
    | { type: `SAVE_SETTINGS`, settings: Settings }
    | { type: `REPORT_SCRIPT_LEAK`, details: any }
    | { type: `CLEAN_SCRIPT_LEAK` }

// 背景脚本响应类型
export type BackgroundResponse = { settings: Settings } | { success: boolean }

export interface ReadingPosition {
  url: string // 文章URL
  position: number // 滚动位置
  timestamp: number // 时间戳
}
export default {}
