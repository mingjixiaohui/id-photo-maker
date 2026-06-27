export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = (e) => reject(e)
    img.src = src
  })
}

export function fileToDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => resolve(e.target.result)
    reader.onerror = (e) => reject(e)
    reader.readAsDataURL(file)
  })
}

export function simulateRemoveBg(imageData, options = {}) {
  const data = imageData.data
  const width = imageData.width
  const height = imageData.height
  const threshold = options.threshold || 45
  const tolerance = options.tolerance || 60
  const edgeSmooth = options.edgeSmooth !== undefined ? options.edgeSmooth : 3

  const samplePoints = []
  const sampleStep = Math.max(1, Math.floor(Math.min(width, height) / 20))
  for (let x = 0; x < width; x += sampleStep) {
    samplePoints.push({ x, y: 0 })
    samplePoints.push({ x, y: height - 1 })
  }
  for (let y = 0; y < height; y += sampleStep) {
    samplePoints.push({ x: 0, y })
    samplePoints.push({ x: width - 1, y })
  }

  const cornerColors = [
    getPixelColor(data, 0, 0, width),
    getPixelColor(data, width - 1, 0, width),
    getPixelColor(data, 0, height - 1, width),
    getPixelColor(data, width - 1, height - 1, width)
  ]
  const edgeColors = samplePoints.map(p => getPixelColor(data, p.x, p.y, width))
  const allEdgeColors = [...cornerColors, ...edgeColors]

  const bgColor = averageColor(allEdgeColors)
  const bgBrightness = getBrightness(bgColor)

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4
      const r = data[idx]
      const g = data[idx + 1]
      const b = data[idx + 2]

      const colorDist = colorDistance({ r, g, b }, bgColor)
      const brightness = getBrightness({ r, g, b })
      const brightnessDiff = Math.abs(brightness - bgBrightness)

      const hueDiff = colorHueDistance({ r, g, b }, bgColor)

      const combinedDist = colorDist * 0.5 + brightnessDiff * 0.3 + hueDiff * 0.4

      if (combinedDist < threshold) {
        data[idx + 3] = 0
      } else if (combinedDist < threshold + tolerance) {
        const ratio = (combinedDist - threshold) / tolerance
        const alpha = Math.pow(ratio, 0.65) * 255
        data[idx + 3] = Math.floor(Math.max(0, Math.min(255, alpha)))
      }
    }
  }

  if (edgeSmooth > 0) {
    smoothEdges(imageData, edgeSmooth)
  }

  desaturateEdgeColors(imageData, bgColor)

  return imageData
}

function getBrightness(color) {
  return 0.299 * color.r + 0.587 * color.g + 0.114 * color.b
}

function colorHueDistance(c1, c2) {
  const h1 = rgbToHue(c1)
  const h2 = rgbToHue(c2)
  const diff = Math.abs(h1 - h2)
  return Math.min(diff, 360 - diff) * 2
}

function rgbToHue(color) {
  const r = color.r / 255
  const g = color.g / 255
  const b = color.b / 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const diff = max - min

  if (diff === 0) return 0

  let hue
  if (max === r) {
    hue = ((g - b) / diff) % 6
  } else if (max === g) {
    hue = (b - r) / diff + 2
  } else {
    hue = (r - g) / diff + 4
  }

  return hue * 60
}

function desaturateEdgeColors(imageData, bgColor) {
  const data = imageData.data
  const width = imageData.width
  const height = imageData.height

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4
      const alpha = data[idx + 3]

      if (alpha === 0 || alpha >= 240) continue

      const r = data[idx]
      const g = data[idx + 1]
      const b = data[idx + 2]

      const alphaRatio = alpha / 255
      const edgeFactor = alphaRatio < 0.5 ? 0.3 : (1 - alphaRatio) * 0.5

      const bgInfluence = colorDistance({ r, g, b }, bgColor)
      if (bgInfluence < 100) {
        const gray = r * 0.299 + g * 0.587 + b * 0.114
        const saturation = (Math.max(r, g, b) - Math.min(r, g, b)) / 255
        if (saturation > 0.2) {
          data[idx] = Math.floor(r * (1 - edgeFactor * 0.6) + gray * edgeFactor * 0.6)
          data[idx + 1] = Math.floor(g * (1 - edgeFactor * 0.6) + gray * edgeFactor * 0.6)
          data[idx + 2] = Math.floor(b * (1 - edgeFactor * 0.6) + gray * edgeFactor * 0.6)
        }
      }
    }
  }
}

function smoothEdges(imageData, radius) {
  const data = imageData.data
  const width = imageData.width
  const height = imageData.height
  const tempData = new Uint8ClampedArray(data)

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4
      const alpha = data[idx + 3]

      if (alpha === 0 || alpha === 255) continue

      let totalAlpha = 0
      let count = 0

      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          const nx = x + dx
          const ny = y + dy
          if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
            const nidx = (ny * width + nx) * 4
            totalAlpha += data[nidx + 3]
            count++
          }
        }
      }

      if (count > 0) {
        const avgAlpha = totalAlpha / count
        const blend = 0.5
        tempData[idx + 3] = Math.floor(alpha * (1 - blend) + avgAlpha * blend)
      }
    }
  }

  for (let i = 0; i < data.length; i++) {
    data[i] = tempData[i]
  }
}

function getPixelColor(data, x, y, width) {
  const idx = (y * width + x) * 4
  return {
    r: data[idx],
    g: data[idx + 1],
    b: data[idx + 2]
  }
}

function averageColor(colors) {
  let r = 0, g = 0, b = 0
  colors.forEach(c => {
    r += c.r
    g += c.g
    b += c.b
  })
  return {
    r: Math.floor(r / colors.length),
    g: Math.floor(g / colors.length),
    b: Math.floor(b / colors.length)
  }
}

function colorDistance(c1, c2) {
  const dr = c1.r - c2.r
  const dg = c1.g - c2.g
  const db = c1.b - c2.b
  return Math.sqrt(dr * dr + dg * dg + db * db)
}

export function drawImageWithBg(canvas, img, bgColor, options = {}) {
  const ctx = canvas.getContext('2d')
  const {
    scale = 1,
    offsetX = 0,
    offsetY = 0,
    targetWidth,
    targetHeight
  } = options

  canvas.width = targetWidth || img.width
  canvas.height = targetHeight || img.height

  ctx.fillStyle = bgColor
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  const drawWidth = img.width * scale
  const drawHeight = img.height * scale
  const x = (canvas.width - drawWidth) / 2 + offsetX
  const y = (canvas.height - drawHeight) / 2 + offsetY

  ctx.drawImage(img, x, y, drawWidth, drawHeight)
}

export function processPortrait(canvas, img, bgColor, options = {}) {
  const ctx = canvas.getContext('2d')
  const {
    scale = 1,
    offsetX = 0,
    offsetY = 0,
    targetWidth,
    targetHeight
  } = options

  canvas.width = targetWidth
  canvas.height = targetHeight

  ctx.fillStyle = bgColor
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  const imgAspect = img.width / img.height
  const targetAspect = targetWidth / targetHeight

  let drawWidth, drawHeight

  if (imgAspect > targetAspect) {
    drawHeight = targetHeight * scale
    drawWidth = drawHeight * imgAspect
  } else {
    drawWidth = targetWidth * scale
    drawHeight = drawWidth / imgAspect
  }

  const x = (targetWidth - drawWidth) / 2 + offsetX
  const y = (targetHeight - drawHeight) / 2 + offsetY

  ctx.drawImage(img, x, y, drawWidth, drawHeight)
}

export function canvasToDataURL(canvas, format = 'image/jpeg', quality = 0.92) {
  return canvas.toDataURL(format, quality)
}

export function downloadImage(dataURL, filename = '证件照.jpg') {
  const link = document.createElement('a')
  link.download = filename
  link.href = dataURL
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export function detectFaceSimulate(img) {
  return {
    faceX: img.width * 0.5,
    faceY: img.height * 0.35,
    faceWidth: img.width * 0.4,
    faceHeight: img.height * 0.3,
    confidence: 0.95
  }
}

export function calculateAutoScale(img, targetWidth, targetHeight) {
  const imgAspect = img.width / img.height
  const targetAspect = targetWidth / targetHeight

  if (imgAspect > targetAspect) {
    return targetHeight / img.height
  } else {
    return targetWidth / img.width
  }
}
