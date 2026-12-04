function rng(seed) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let value = Math.imul(state ^ (state >>> 15), 1 | state)
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

function canvasToBlob(canvas, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) reject(new Error('无法导出图片'))
      else resolve(blob)
    }, 'image/jpeg', quality)
  })
}

function scaleCanvas(source, targetWidth, quality) {
  const canvas = document.createElement('canvas')
  canvas.width = targetWidth
  canvas.height = Math.max(1, Math.round(targetWidth * (source.height / source.width)))
  canvas.getContext('2d').drawImage(source, 0, 0, canvas.width, canvas.height)
  return canvasToBlob(canvas, quality)
}

export function classifyImage(width, height, buffer) {
  const aspect = width / Math.max(1, height)
  let tagged = false
  let equirectangular = false
  if (buffer && buffer.byteLength) {
    const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer)
    const head = new TextDecoder('iso-8859-1').decode(bytes.subarray(0, Math.min(bytes.byteLength, 800000)))
    tagged = /GPano:|UsePanoramaViewer|photos\/1\.0\/panorama/i.test(head)
    equirectangular = /equirectangular/i.test(head)
  }
  if (equirectangular || (tagged && aspect >= 1.75 && aspect <= 2.35) || (aspect >= 1.9 && aspect <= 2.12)) {
    return { view: 'sphere', span: Math.PI * 2 }
  }
  if (tagged || aspect >= 2.2) {
    return {
      view: 'cylinder',
      span: Math.min(Math.PI * 2, Math.max(Math.PI * 0.9, aspect * 0.62)),
    }
  }
  return { view: 'flat', span: 0 }
}

export function resolveView(photo) {
  if (!photo) return { view: 'flat', span: 0 }
  if (photo.view === 'sphere') return { view: 'sphere', span: Math.PI * 2 }
  if (photo.view === 'cylinder') {
    const aspect = photo.width / Math.max(1, photo.height)
    return { view: 'cylinder', span: photo.span || Math.min(Math.PI * 2, Math.max(Math.PI * 0.9, aspect * 0.62)) }
  }
  if (photo.view === 'flat') return { view: 'flat', span: 0 }
  return classifyImage(photo.width || 1, photo.height || 1)
}

export function isPanorama(photo) {
  return resolveView(photo).view !== 'flat'
}

export function drawArtwork(canvas, spec) {
  const ctx = canvas.getContext('2d')
  const { width, height } = canvas
  if (spec.panorama) {
    const bands = ['#16324a', '#c46b4a', '#e7c27a', '#2f6f6a', '#8f5b73', '#d7c4a4']
    bands.forEach((color, index) => {
      ctx.fillStyle = color
      ctx.fillRect((width * index) / bands.length, 0, width / bands.length + 1, height * 0.62)
    })
    ctx.fillStyle = '#10141a'
    ctx.fillRect(0, height * 0.62, width, height * 0.38)
    ctx.fillStyle = '#f6f1e7'
    ctx.font = `${Math.round(height * 0.16)}px sans-serif`
    bands.forEach((_, index) => {
      ctx.fillText(String(index + 1), (width * (index + 0.32)) / bands.length, height * 0.38)
    })
    return
  }
  const random = rng(spec.seed)
  const gradient = ctx.createLinearGradient(0, 0, width, height)
  gradient.addColorStop(0, spec.colors[0])
  gradient.addColorStop(0.55, spec.colors[1])
  gradient.addColorStop(1, spec.colors[2])
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, width, height)

  ctx.globalAlpha = 0.38
  for (let index = 0; index < 5; index += 1) {
    ctx.fillStyle = spec.colors[index % 3]
    ctx.beginPath()
    ctx.ellipse(
      random() * width,
      random() * height,
      width * (0.16 + random() * 0.34),
      height * (0.08 + random() * 0.22),
      random() * Math.PI,
      0,
      Math.PI * 2,
    )
    ctx.fill()
  }
  ctx.globalAlpha = 1

  if (spec.kind === 'sea') {
    ctx.fillStyle = 'rgba(7, 16, 28, 0.5)'
    ctx.fillRect(0, height * 0.58, width, height * 0.42)
    ctx.strokeStyle = 'rgba(244, 236, 220, 0.35)'
    ctx.lineWidth = Math.max(2, width * 0.004)
    ctx.beginPath()
    ctx.moveTo(0, height * 0.62)
    ctx.bezierCurveTo(width * 0.3, height * 0.56, width * 0.55, height * 0.7, width, height * 0.6)
    ctx.stroke()
    ctx.fillStyle = spec.colors[2]
    ctx.beginPath()
    ctx.arc(width * 0.74, height * 0.32, width * 0.07, 0, Math.PI * 2)
    ctx.fill()
  } else if (spec.kind === 'city') {
    ctx.fillStyle = 'rgba(5, 7, 12, 0.78)'
    let x = 0
    while (x < width) {
      const block = width * (0.05 + random() * 0.09)
      const blockHeight = height * (0.18 + random() * 0.5)
      ctx.fillRect(x, height - blockHeight, block - 8, blockHeight)
      ctx.fillStyle = random() > 0.55 ? 'rgba(231, 194, 122, 0.75)' : 'rgba(186, 214, 255, 0.35)'
      for (let row = height - blockHeight + 18; row < height - 20; row += 22) {
        for (let col = x + 10; col < x + block - 16; col += 16) {
          if (random() > 0.45) ctx.fillRect(col, row, 7, 10)
        }
      }
      ctx.fillStyle = 'rgba(5, 7, 12, 0.78)'
      x += block
    }
  } else if (spec.kind === 'still') {
    ctx.fillStyle = 'rgba(255, 250, 242, 0.16)'
    ctx.fillRect(width * 0.16, height * 0.2, width * 0.68, height * 0.6)
    ctx.fillStyle = spec.colors[0]
    ctx.beginPath()
    ctx.ellipse(width * 0.48, height * 0.58, width * 0.14, height * 0.09, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'
    ctx.strokeRect(width * 0.22, height * 0.28, width * 0.28, height * 0.22)
  } else {
    ctx.fillStyle = 'rgba(255, 246, 232, 0.2)'
    ctx.beginPath()
    ctx.arc(width * 0.5, height * 0.36, width * 0.15, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillRect(width * 0.34, height * 0.5, width * 0.32, height * 0.38)
    ctx.fillStyle = 'rgba(12, 10, 8, 0.35)'
    ctx.fillRect(0, height * 0.78, width, height * 0.22)
  }

  ctx.fillStyle = 'rgba(255,255,255,0.045)'
  for (let index = 0; index < 1400; index += 1) {
    ctx.fillRect(random() * width, random() * height, 1.4, 1.4)
  }
}

export async function makeArtwork(spec) {
  const width = 1100
  const height = Math.max(1, Math.round(width / spec.aspect))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  drawArtwork(canvas, spec)
  const full = await canvasToBlob(canvas, 0.86)
  const thumb = await scaleCanvas(canvas, 480, 0.74)
  return { full, thumb, width, height }
}

function readFile(file, onProgress) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onprogress = (event) => {
      if (event.lengthComputable) onProgress?.(Math.round((event.loaded / event.total) * 40))
    }
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('读取图片失败'))
    reader.readAsArrayBuffer(file)
  })
}

export async function processFile(file, onProgress) {
  if (!file.type.startsWith('image/')) throw new Error('仅支持图片文件')
  if (file.size > 20 * 1024 * 1024) throw new Error('图片需小于 20MB')
  onProgress?.(8)
  const buffer = await readFile(file, onProgress)
  const bitmap = await createImageBitmap(new Blob([buffer], { type: file.type }))
  const classified = classifyImage(bitmap.width, bitmap.height, buffer)
  onProgress?.(55)
  const maxEdge = classified.view === 'flat' ? 1800 : 4096
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height))
  const width = Math.max(1, Math.round(bitmap.width * scale))
  const height = Math.max(1, Math.round(bitmap.height * scale))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  canvas.getContext('2d').drawImage(bitmap, 0, 0, width, height)
  bitmap.close?.()
  onProgress?.(78)
  const full = await canvasToBlob(canvas, 0.86)
  const thumb = await scaleCanvas(canvas, 480, 0.74)
  onProgress?.(100)
  return { full, thumb, width, height, view: classified.view, span: classified.span }
}
