import type { ReadingPosition } from '../types'
import { storage } from 'wxt/utils/storage'

/**
 * 阅读位置最多保留的条数。
 * chrome.storage.sync 总配额 100KB，单条约 150 字节，超量写入会抛 QUOTA_BYTES
 * 导致阅读进度静默失效，因此按时间淘汰旧条目。
 */
const MAX_READING_POSITIONS = 50

/** 阅读位置在 storage 中的 key 前缀 */
const READING_POSITION_PREFIX = `reading_position_`

/** 两次清理之间的最小间隔。保存动作随滚动高频触发，不能每次都做全量扫描 */
const PRUNE_INTERVAL_MS = 5 * 60 * 1000

/** 上次执行清理的时间戳，模块级状态，随页面生命周期重置 */
let lastPruneAt = 0

/**
 * 保存用户上次阅读位置
 * @param url 文章URL
 * @param position 滚动位置
 */
export function saveReadingPosition(url: string, position: number): void {
  const key = buildKey(url)
  const data = { url, position, timestamp: Date.now() }

  storage.setItem<ReadingPosition>(`sync:${key}`, data).catch((error) => {
    console.error(`保存阅读位置失败:`, error)
  })

  const now = Date.now()
  if (now - lastPruneAt > PRUNE_INTERVAL_MS) {
    lastPruneAt = now
    pruneReadingPositions()
  }
}

/**
 * 获取用户上次阅读位置
 * @param url 文章URL
 * @returns Promise，解析为上次阅读位置
 */
export async function getReadingPosition(url: string) {
  const key = buildKey(url)
  const data = await storage.getItem<ReadingPosition>(`sync:${key}`)
  return data
}

/**
 * 清理超出上限的历史阅读位置，保留最近的 MAX_READING_POSITIONS 条。
 * 每次保存时触发，用时间戳排序淘汰最旧的条目。
 */
async function pruneReadingPositions(): Promise<void> {
  try {
    const snapshot = await storage.snapshot(`sync`)
    const entries = Object.entries(snapshot)
      // WXT 会为每个 key 额外写入一条 `${key}$` 元数据，需排除，否则会被当成阅读位置
      .filter(([key]) => key.startsWith(READING_POSITION_PREFIX) && !key.endsWith(`$`))
      .map(([key, value]) => ({
        key,
        timestamp: (value as ReadingPosition | null)?.timestamp ?? 0,
      }))

    if (entries.length <= MAX_READING_POSITIONS) {
      return
    }

    entries.sort((a, b) => a.timestamp - b.timestamp)
    const staleKeys = entries
      .slice(0, entries.length - MAX_READING_POSITIONS)
      // snapshot 返回的 key 不含区域前缀，删除时需补回
      .map(entry => `sync:${entry.key}` as const)

    await storage.removeItems(staleKeys)
  }
  catch (error) {
    console.error(`清理历史阅读位置失败:`, error)
  }
}

/** 由文章 URL 生成 storage key */
function buildKey(url: string): string {
  return `${READING_POSITION_PREFIX}${hashString(url)}`
}

/**
 * 简单的字符串哈希函数
 * @param str 输入字符串
 * @returns 哈希值
 */
function hashString(str: string): string {
  let hash = 0

  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = (hash << 5) - hash + char
    hash = hash & hash // Convert to 32bit integer
  }

  return Math.abs(hash).toString(36)
}
