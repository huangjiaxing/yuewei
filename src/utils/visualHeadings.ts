/**
 * 视觉标题识别
 *
 * 秀米、壹伴等公众号排版器产出的正文里通常没有任何 h1-h6 标签，
 * 标题靠「加粗 + 更大字号 + 主题色」在视觉上表达，例如：
 *
 *   <section style="font-size:16px;color:rgb(0,66,175)">
 *     <p><strong><span leaf="">Agent Wiki 的由来</span></strong></p>
 *   </section>
 *
 * 这类文章走语义选择器一个标题都取不到，目录会是空的。
 * 本模块在语义标题缺失时兜底：按排版特征挑出候选，再按字号聚类推断层级。
 */

/** 推断出的层级写在这个属性上，供 buildTocTree 读取 */
export const VISUAL_LEVEL_ATTR = `data-wre-visual-level`

/** 标题文本上限。中文标题普遍很短，超过则更像是被加粗强调的正文句子 */
const MAX_HEADING_LENGTH = 40

/** 视为「加粗」的字重下限 */
const BOLD_THRESHOLD = 600

/** 结尾出现这些标点说明是完整句子，不是标题（冒号除外，「相关推荐：」是常见标题写法） */
const SENTENCE_END = /[。，、；！？.,;!?]$/

/** 不参与标题识别的容器：代码块、引用、表格、列表 */
const EXCLUDED_ANCESTORS = `pre, code, blockquote, table, li`

interface Candidate {
  element: HTMLElement
  text: string
  fontSize: number
  color: string
  centered: boolean
}

/**
 * 判断元素承载的文本是否整体加粗。
 *
 * 不能直接看元素自身的 font-weight：`<p><strong>标题</strong></p>` 里 p 的字重是 400，
 * 加粗在子元素上。所以逐个检查文本节点，看它们的最近元素祖先是否都加粗。
 * 这样既能覆盖 <strong>/<b>，也能覆盖 <span style="font-weight:bold">。
 */
function isFullyBold(element: HTMLElement): boolean {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
  let hasText = false

  let node = walker.nextNode()
  while (node) {
    if (node.textContent?.trim()) {
      hasText = true
      const parent = node.parentElement
      if (!parent)
        return false
      const weight = Number.parseInt(window.getComputedStyle(parent).fontWeight, 10)
      // 部分加粗（正文里的强调）会在这里被排除
      if (!Number.isFinite(weight) || weight < BOLD_THRESHOLD)
        return false
    }
    node = walker.nextNode()
  }

  return hasText
}

/**
 * 是否为叶子块：内部不再包含其他块级元素。
 * 排版器习惯把标题层层套在 section 里，只取最内层那个块，避免父子重复命中。
 */
function isLeafBlock(element: HTMLElement): boolean {
  return !element.querySelector(`p, section, div, ul, ol, table, pre, blockquote, h1, h2, h3, h4, h5, h6`)
}

/**
 * 取块内实际渲染文字的样式。
 *
 * 不能直接读块自身的 computed style：排版器常把字号写在内层 span 上，例如
 * `<p><strong><span style="font-size:15px">标题</span></strong></p>`，
 * 此时 p 的 fontSize 仍是正文基线值，会导致标题被误判为普通段落。
 * 这里取第一个文本节点的父元素——也就是真正决定这段文字外观的元素。
 */
function getTextStyle(element: HTMLElement): CSSStyleDeclaration {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
  let node = walker.nextNode()
  while (node) {
    if (node.textContent?.trim() && node.parentElement)
      return window.getComputedStyle(node.parentElement)
    node = walker.nextNode()
  }
  return window.getComputedStyle(element)
}

/**
 * 收集正文里的加粗短块作为标题候选
 */
function collectCandidates(container: HTMLElement): Candidate[] {
  const candidates: Candidate[] = []
  const blocks = container.querySelectorAll<HTMLElement>(`p, section, div`)

  for (const block of blocks) {
    if (!isLeafBlock(block))
      continue

    if (block.closest(EXCLUDED_ANCESTORS))
      continue

    const text = block.textContent?.trim() || ``
    if (!text || text.length > MAX_HEADING_LENGTH)
      continue

    if (SENTENCE_END.test(text))
      continue

    // 含换行说明是多行文本块，标题通常是单行
    if (block.querySelector(`br`))
      continue

    if (!isFullyBold(block))
      continue

    const style = getTextStyle(block)
    candidates.push({
      element: block,
      text,
      fontSize: Number.parseFloat(style.fontSize) || 0,
      color: style.color,
      // textAlign 继承自块，取块自身的值
      centered: window.getComputedStyle(block).textAlign === `center`,
    })
  }

  return candidates
}

/**
 * 统计正文的基线字号与主色，用来判断候选是否在视觉上「跳出」正文
 */
function getBodyBaseline(container: HTMLElement): { fontSize: number, color: string } {
  const sizeCount = new Map<number, number>()
  const colorCount = new Map<string, number>()

  const paragraphs = container.querySelectorAll<HTMLElement>(`p`)
  for (const p of paragraphs) {
    const text = p.textContent?.trim() || ``
    // 只统计足够长的段落，短段落本身可能就是标题
    if (text.length < 30)
      continue
    // 与候选侧保持一致，都取实际渲染文字的样式
    const style = getTextStyle(p)
    const size = Number.parseFloat(style.fontSize) || 0
    if (size > 0)
      sizeCount.set(size, (sizeCount.get(size) || 0) + 1)
    colorCount.set(style.color, (colorCount.get(style.color) || 0) + 1)
  }

  const topOf = <T>(m: Map<T, number>, fallback: T): T => {
    let best = fallback
    let bestN = 0
    for (const [k, n] of m) {
      if (n > bestN) {
        best = k
        bestN = n
      }
    }
    return best
  }

  return {
    fontSize: topOf(sizeCount, 0),
    color: topOf(colorCount, ``),
  }
}

/**
 * 识别正文中的视觉标题，并把推断出的层级写到元素属性上
 *
 * @param container 正文容器
 * @param maxLevel 层级深度上限，超出的字号档位并入最后一级
 * @returns 按文档顺序排列的标题元素
 */
export function findVisualHeadings(
  container: HTMLElement,
  maxLevel: number = 6,
): HTMLElement[] {
  try {
    // 清理上一轮的推断结果，避免设置变更重建目录时残留旧层级
    container.querySelectorAll(`[${VISUAL_LEVEL_ATTR}]`).forEach((el) => {
      el.removeAttribute(VISUAL_LEVEL_ATTR)
    })

    const baseline = getBodyBaseline(container)
    const candidates = collectCandidates(container)

    // 必须在视觉上区别于正文，否则只是被加粗的普通段落
    const significant = candidates.filter((c) => {
      const biggerFont = baseline.fontSize > 0 && c.fontSize > baseline.fontSize
      const differentColor = !!baseline.color && c.color !== baseline.color
      return biggerFont || differentColor || c.centered
    })

    // 只剩一个候选时构不成目录，交回调用方决定
    if (significant.length < 2) {
      console.log(`[视觉标题] 候选不足，放弃视觉识别`, {
        候选数: candidates.length,
        显著候选数: significant.length,
      })
      return []
    }

    // 字号越大层级越高；同字号视为同级
    const sizes = [...new Set(significant.map(c => c.fontSize))].sort((a, b) => b - a)
    const levelOfSize = new Map<number, number>()
    sizes.forEach((size, i) => {
      levelOfSize.set(size, Math.min(i + 1, maxLevel))
    })

    for (const c of significant) {
      c.element.setAttribute(VISUAL_LEVEL_ATTR, String(levelOfSize.get(c.fontSize)))
    }

    console.log(`[视觉标题] 识别到 ${significant.length} 个标题`, {
      正文基线字号: baseline.fontSize,
      字号档位: sizes,
      标题: significant.map(c => `L${levelOfSize.get(c.fontSize)} ${c.text}`),
    })

    return significant.map(c => c.element)
  }
  catch (error) {
    console.error(`[视觉标题] 识别失败:`, error)
    return []
  }
}
