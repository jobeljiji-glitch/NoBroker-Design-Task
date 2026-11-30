/**
 * Dependency-free "Download PNG" for one wireframe phone.
 * Clones the node with every computed style inlined, embeds images and the
 * Inter webfont as data URLs, renders through an SVG <foreignObject>, then
 * rasterises on a canvas at 2×.
 */

const toDataUrl = async (url: string): Promise<string> => {
  const res = await fetch(url)
  const blob = await res.blob()
  return new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(String(r.result))
    r.onerror = () => reject(r.error)
    r.readAsDataURL(blob)
  })
}

let fontCss: Promise<string> | undefined
/** @font-face rules for Inter with their files inlined (cached per page load). */
function interFontCss(): Promise<string> {
  fontCss ??= (async () => {
    const rules: CSSFontFaceRule[] = []
    for (const sheet of Array.from(document.styleSheets)) {
      let list: CSSRuleList
      try { list = sheet.cssRules } catch { continue }
      for (const rule of Array.from(list)) {
        if (rule instanceof CSSFontFaceRule && /inter/i.test(rule.style.getPropertyValue('font-family'))) rules.push(rule)
      }
    }
    const out = await Promise.all(rules.map(async (rule) => {
      let css = rule.cssText
      const urls = [...css.matchAll(/url\(["']?([^"')]+)["']?\)/g)].map((m) => m[1])
      for (const u of urls) {
        try { css = css.replace(u, await toDataUrl(new URL(u, rule.parentStyleSheet?.href ?? location.href).href)) } catch { /* keep the URL */ }
      }
      return css
    }))
    return out.join('\n')
  })()
  return fontCss
}

function inlineStyles(src: Element, dst: Element): void {
  const cs = getComputedStyle(src)
  const style = (dst as HTMLElement).style
  for (let i = 0; i < cs.length; i++) {
    const p = cs[i]
    style.setProperty(p, cs.getPropertyValue(p), cs.getPropertyPriority(p))
  }
  // Motion leaves inline opacity/transform on entered elements; computed values already cover them.
  const a = Array.from(src.children)
  const b = Array.from(dst.children)
  for (let i = 0; i < a.length; i++) if (b[i]) inlineStyles(a[i], b[i])
}

async function inlineImages(root: HTMLElement): Promise<void> {
  const imgs = Array.from(root.querySelectorAll('img'))
  await Promise.all(imgs.map(async (img) => {
    try { img.src = await toDataUrl(img.src) } catch { img.remove() }
  }))
}

export async function downloadPng(node: HTMLElement, fileName: string, width: number, height: number, ratio = 2): Promise<void> {
  const clone = node.cloneNode(true) as HTMLElement
  inlineStyles(node, clone)
  clone.style.transform = 'none'
  clone.style.margin = '0'
  await inlineImages(clone)
  const fonts = await interFontCss()

  const wrap = document.createElement('div')
  wrap.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml')
  wrap.style.width = `${width}px`
  wrap.style.height = `${height}px`
  const styleEl = document.createElement('style')
  styleEl.textContent = fonts
  wrap.append(styleEl, clone)

  const xhtml = new XMLSerializer().serializeToString(wrap)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><foreignObject x="0" y="0" width="100%" height="100%">${xhtml}</foreignObject></svg>`
  const img = new Image()
  img.decoding = 'async'
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
  await img.decode()

  const canvas = document.createElement('canvas')
  canvas.width = width * ratio
  canvas.height = height * ratio
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas is not available')
  ctx.scale(ratio, ratio)
  ctx.drawImage(img, 0, 0, width, height)
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'))
  if (!blob) throw new Error('PNG export failed')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = fileName
  a.click()
  window.setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}
