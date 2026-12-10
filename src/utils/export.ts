/**
 * 文章导出工具模块
 */
import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'
import JSZip from 'jszip'
import TurndownService from 'turndown'

/**
 * 获取文章内容
 */
function getArticleContent(): HTMLElement | null {
  return document.querySelector(`#js_content`)
}

/**
 * 获取文章标题
 */
function getArticleTitle(): string {
  const titleElement = document.querySelector(`#activity-name`)
  return titleElement?.textContent?.trim() || `未命名文章`
}

/**
 * 获取文章元信息
 */
function getArticleMetadata() {
  const author = document.querySelector(`#js_name`)?.textContent?.trim() || `未知作者`
  const publishTime = document.querySelector(`#publish_time`)?.textContent?.trim() || ``
  return { author, publishTime }
}

/**
 * 强制加载文章中的懒加载图片（将 data-src 写入 src），并等待全部加载完成。
 * 公众号图片默认懒加载：src 是灰色占位图，真实地址在 data-src，
 * 只有滚动到视口附近才会被替换。若在截图前不处理，html2canvas 会截到占位图。
 */
async function loadLazyImages(content: HTMLElement): Promise<void> {
  const images = Array.from(content.querySelectorAll<HTMLImageElement>(`img`))

  const tasks = images.map((img) => {
    const dataSrc = img.getAttribute(`data-src`)
    if (dataSrc) {
      img.src = dataSrc
      img.removeAttribute(`data-src`)
    }

    // 已加载完成则直接返回
    if (img.complete && img.naturalWidth > 0) {
      return Promise.resolve()
    }

    // 等待加载，最多 8 秒；超时或失败不再阻塞导出
    return new Promise<void>((resolve) => {
      const done = () => resolve()
      const timer = setTimeout(done, 8000)
      img.addEventListener(`load`, () => {
        clearTimeout(timer)
        done()
      }, { once: true })
      img.addEventListener(`error`, () => {
        clearTimeout(timer)
        done()
      }, { once: true })
    })
  })

  await Promise.all(tasks)
}

/**
 * 复制 Markdown 到剪贴板
 */
export async function copyMarkdownToClipboard(): Promise<void> {
  const content = getArticleContent()
  if (!content) {
    throw new Error(`未找到文章内容`)
  }

  const turndownService = new TurndownService({
    headingStyle: `atx`,
    codeBlockStyle: `fenced`,
  })

  // 保留图片
  turndownService.addRule(`images`, {
    filter: `img`,
    replacement: (content, node) => {
      const img = node as HTMLImageElement
      const src = img.getAttribute(`data-src`) || img.src
      const alt = img.alt || ``
      return `![${alt}](${src})`
    },
  })

  const title = getArticleTitle()
  const { author, publishTime } = getArticleMetadata()
  const markdown = turndownService.turndown(content.innerHTML)

  const fullMarkdown = `# ${title}

> 作者: ${author}
> 发布时间: ${publishTime}

${markdown}
`

  await navigator.clipboard.writeText(fullMarkdown)
  console.log(`Markdown 已复制到剪贴板`)
}

/**
 * 导出 Markdown 文件
 */
export async function exportMarkdown(): Promise<void> {
  const content = getArticleContent()
  if (!content) {
    throw new Error(`未找到文章内容`)
  }

  const turndownService = new TurndownService({
    headingStyle: `atx`,
    codeBlockStyle: `fenced`,
  })

  turndownService.addRule(`images`, {
    filter: `img`,
    replacement: (content, node) => {
      const img = node as HTMLImageElement
      const src = img.getAttribute(`data-src`) || img.src
      const alt = img.alt || ``
      return `![${alt}](${src})`
    },
  })

  const title = getArticleTitle()
  const { author, publishTime } = getArticleMetadata()
  const markdown = turndownService.turndown(content.innerHTML)

  const fullMarkdown = `# ${title}

> 作者: ${author}
> 发布时间: ${publishTime}

${markdown}
`

  const blob = new Blob([fullMarkdown], { type: `text/markdown;charset=utf-8` })
  const url = URL.createObjectURL(blob)
  const a = document.createElement(`a`)
  a.href = url
  a.download = `${sanitizeFilename(title)}.md`
  a.click()
  URL.revokeObjectURL(url)
  console.log(`Markdown 文件已导出`)
}

/**
 * 导出 Markdown ZIP（包含图片）
 */
export async function exportMarkdownZip(): Promise<void> {
  const content = getArticleContent()
  if (!content) {
    throw new Error(`未找到文章内容`)
  }

  const zip = new JSZip()
  const images: Array<{ filename: string, url: string }> = []
  const imageFolder = zip.folder(`images`)!

  // 收集图片
  const imgElements = content.querySelectorAll(`img`)
  const imagePromises: Array<Promise<void>> = []

  imgElements.forEach((img, index) => {
    const src = img.getAttribute(`data-src`) || img.src
    if (src && (src.startsWith(`http://`) || src.startsWith(`https://`))) {
      const ext = getImageExtension(src)
      const filename = `image_${index + 1}.${ext}`
      images.push({ filename, url: src })

      const promise = fetch(src)
        .then(res => res.blob())
        .then((blob) => {
          imageFolder.file(filename, blob)
        })
        .catch((err) => {
          console.error(`下载图片失败: ${src}`, err)
        })
      imagePromises.push(promise)
    }
  })

  // 等待所有图片下载完成
  await Promise.all(imagePromises)

  // 生成 Markdown
  const turndownService = new TurndownService({
    headingStyle: `atx`,
    codeBlockStyle: `fenced`,
  })

  let imageIndex = 0
  turndownService.addRule(`images`, {
    filter: `img`,
    replacement: (content, node) => {
      const img = node as HTMLImageElement
      const src = img.getAttribute(`data-src`) || img.src
      const alt = img.alt || ``

      // 如果是远程图片，使用本地路径
      if (src && (src.startsWith(`http://`) || src.startsWith(`https://`))) {
        const localImage = images[imageIndex]
        imageIndex++
        return `![${alt}](images/${localImage.filename})`
      }

      return `![${alt}](${src})`
    },
  })

  const title = getArticleTitle()
  const { author, publishTime } = getArticleMetadata()
  const markdown = turndownService.turndown(content.innerHTML)

  const fullMarkdown = `# ${title}

> 作者: ${author}
> 发布时间: ${publishTime}

${markdown}
`

  zip.file(`${sanitizeFilename(title)}.md`, fullMarkdown)

  // 生成 ZIP 文件
  const blob = await zip.generateAsync({ type: `blob` })
  const url = URL.createObjectURL(blob)
  const a = document.createElement(`a`)
  a.href = url
  a.download = `${sanitizeFilename(title)}.zip`
  a.click()
  URL.revokeObjectURL(url)
  console.log(`Markdown ZIP 已导出`)
}

/**
 * 导出 PDF
 */
export async function exportPDF(): Promise<void> {
  const content = getArticleContent()
  if (!content) {
    throw new Error(`未找到文章内容`)
  }

  const title = getArticleTitle()

  // 创建 PDF 实例
  // eslint-disable-next-line new-cap
  const pdf = new jsPDF({
    orientation: `portrait`,
    unit: `mm`,
    format: `a4`,
  })

  const pageWidth = pdf.internal.pageSize.getWidth()
  const pageHeight = pdf.internal.pageSize.getHeight()
  const margin = 15

  // 先加载懒加载图片，避免未滚动的图片渲染成灰色占位图
  await loadLazyImages(content)

  // 分片渲染，避免内存溢出
  const canvas = await html2canvas(content, {
    scale: 2,
    useCORS: true,
    logging: false,
    backgroundColor: `#ffffff`,
  })

  const imgWidth = pageWidth - 2 * margin
  const imgHeight = (canvas.height * imgWidth) / canvas.width
  const pageContentHeight = pageHeight - 2 * margin

  let heightLeft = imgHeight
  let position = margin

  // 第一页
  const imgData = canvas.toDataURL(`image/jpeg`, 0.95)
  pdf.addImage(imgData, `JPEG`, margin, position, imgWidth, imgHeight)
  heightLeft -= pageContentHeight

  // 分页
  while (heightLeft > 0) {
    position = heightLeft - imgHeight + margin
    pdf.addPage()
    pdf.addImage(imgData, `JPEG`, margin, position, imgWidth, imgHeight)
    heightLeft -= pageContentHeight
  }

  pdf.save(`${sanitizeFilename(title)}.pdf`)
  console.log(`PDF 已导出`)
}

/**
 * 导出 HTML
 */
export async function exportHTML(): Promise<void> {
  const content = getArticleContent()
  if (!content) {
    throw new Error(`未找到文章内容`)
  }

  const title = getArticleTitle()
  const { author, publishTime } = getArticleMetadata()

  // 收集样式
  const styles: string[] = []
  document.querySelectorAll(`style, link[rel="stylesheet"]`).forEach((styleElement) => {
    if (styleElement.tagName === `STYLE`) {
      styles.push(styleElement.textContent || ``)
    }
    else if (styleElement.tagName === `LINK`) {
      const href = (styleElement as HTMLLinkElement).href
      // 内联样式表需要手动获取
      fetch(href)
        .then(res => res.text())
        .then(css => styles.push(css))
        .catch(() => { /* 忽略加载失败的样式 */ })
    }
  })

  // 下载所有图片并内联为 base64，同时解决两个问题：
  // 1) 懒加载：data-src 才是真实地址，src 是灰色占位图
  // 2) 防盗链：导出后在本地打开，Referer 非法会导致图床返回占位图
  const imgElements = Array.from(content.querySelectorAll<HTMLImageElement>(`img`))
  await Promise.all(imgElements.map(async (img) => {
    const raw = img.getAttribute(`data-src`) || img.currentSrc || img.src || ``
    if (!/^https?:\/\//.test(raw)) {
      return
    }
    try {
      const resp = await fetch(raw, { mode: `cors` })
      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status}`)
      }
      const blob = await resp.blob()
      const dataUrl = await blobToDataUrl(blob)
      img.setAttribute(`src`, dataUrl)
    }
    catch (err) {
      console.warn(`图片内联失败，回退到原地址: ${raw}`, err)
      img.setAttribute(`src`, raw)
    }
    finally {
      img.removeAttribute(`data-src`)
      img.removeAttribute(`data-srcset`)
      img.removeAttribute(`srcset`)
    }
  }))

  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    body {
      max-width: 800px;
      margin: 0 auto;
      padding: 20px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      line-height: 1.6;
      color: #333;
    }
    .article-header {
      margin-bottom: 30px;
      padding-bottom: 20px;
      border-bottom: 1px solid #eee;
    }
    .article-title {
      font-size: 28px;
      font-weight: bold;
      margin-bottom: 10px;
    }
    .article-meta {
      font-size: 14px;
      color: #666;
    }
    ${styles.join(`\n`)}
  </style>
</head>
<body>
  <div class="article-header">
    <h1 class="article-title">${title}</h1>
    <div class="article-meta">
      <span>作者: ${author}</span>
      <span style="margin-left: 20px;">发布时间: ${publishTime}</span>
    </div>
  </div>
  <div class="article-content">
    ${content.innerHTML}
  </div>
</body>
</html>
`

  const blob = new Blob([html], { type: `text/html;charset=utf-8` })
  const url = URL.createObjectURL(blob)
  const a = document.createElement(`a`)
  a.href = url
  a.download = `${sanitizeFilename(title)}.html`
  a.click()
  URL.revokeObjectURL(url)
  console.log(`HTML 文件已导出`)
}

/**
 * 将 Blob 转为 data URL（base64）。
 */
function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

/**
 * 清理文件名中的非法字符
 */
function sanitizeFilename(filename: string): string {
  return filename.replace(/[/\\?%*:|"<>]/g, `_`).substring(0, 200)
}

/**
 * 从 URL 中获取图片扩展名
 */
function getImageExtension(url: string): string {
  const match = url.match(/\.(jpg|jpeg|png|gif|webp|bmp|svg)/i)
  return match ? match[1].toLowerCase() : `jpg`
}
