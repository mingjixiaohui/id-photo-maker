import { aiConfig, AI_PROVIDERS, getAIConfig } from '@/config/aiConfig.js'
import { simulateRemoveBg, loadImage } from '@/utils/imageProcessor.js'

let baiduTokenCache = null
let baiduTokenExpireTime = 0

export const aiService = {
  async removeBackground(imageSource, options = {}) {
    const config = getAIConfig()
    const provider = aiConfig.provider

    console.log(`[AI Service] 使用服务商: ${provider}`)

    try {
      switch (provider) {
        case AI_PROVIDERS.MOCK:
          return await mockRemoveBg(imageSource, options)
        case AI_PROVIDERS.LOCAL_PROXY:
          return await localProxyRemoveBg(imageSource, options)
        case AI_PROVIDERS.BAIDU:
          return await baiduRemoveBg(imageSource, options)
        case AI_PROVIDERS.TENCENT:
          return await tencentRemoveBg(imageSource, options)
        case AI_PROVIDERS.ALIYUN:
          return await aliyunRemoveBg(imageSource, options)
        case AI_PROVIDERS.REMOVEBG:
          return await removeBgRemoveBg(imageSource, options)
        case AI_PROVIDERS.CUSTOM:
          return await customRemoveBg(imageSource, options)
        default:
          console.warn(`[AI Service] 未知服务商 ${provider}，使用模拟模式`)
          return await mockRemoveBg(imageSource, options)
      }
    } catch (err) {
      console.error('[AI Service] 抠图失败:', err)
      throw new Error(`抠图处理失败: ${err.message || '未知错误'}`)
    }
  },

  async detectFace(imageSource) {
    const config = getAIConfig()
    const provider = aiConfig.provider

    console.log(`[AI Service] 人脸检测 - 服务商: ${provider}`)

    try {
      switch (provider) {
        case AI_PROVIDERS.MOCK:
          return await mockDetectFace(imageSource)
        case AI_PROVIDERS.BAIDU:
          return await baiduDetectFace(imageSource)
        default:
          return await mockDetectFace(imageSource)
      }
    } catch (err) {
      console.error('[AI Service] 人脸检测失败:', err)
      return null
    }
  },

  async beautify(imageSource, options = {}) {
    const provider = aiConfig.provider

    console.log(`[AI Service] 美颜处理 - 服务商: ${provider}`)

    try {
      if (provider === AI_PROVIDERS.MOCK) {
        return await mockBeautify(imageSource, options)
      }
      return imageSource
    } catch (err) {
      console.error('[AI Service] 美颜处理失败:', err)
      return imageSource
    }
  },

  async changeClothes(imageSource, clothesType) {
    const provider = aiConfig.provider

    console.log(`[AI Service] 换装处理 - 服务商: ${provider}`)

    try {
      if (provider === AI_PROVIDERS.MOCK) {
        return await mockChangeClothes(imageSource, clothesType)
      }
      return imageSource
    } catch (err) {
      console.error('[AI Service] 换装处理失败:', err)
      return imageSource
    }
  }
}

// ============================================================
// 模拟模式（本地处理）
// ============================================================
async function mockRemoveBg(imageSource, options = {}) {
  const config = aiConfig.mock
  const {
    threshold = config.defaultThreshold,
    tolerance = config.defaultTolerance,
    edgeSmooth = config.defaultEdgeSmooth,
    onProgress
  } = options

  if (config.processingDelay > 0) {
    if (onProgress) {
      onProgress(10, '分析图片中...')
      await delay(config.processingDelay * 0.2)
      onProgress(40, '检测人像中...')
      await delay(config.processingDelay * 0.3)
      onProgress(70, '智能抠图中...')
      await delay(config.processingDelay * 0.3)
      onProgress(90, '优化边缘中...')
      await delay(config.processingDelay * 0.2)
    } else {
      await delay(config.processingDelay)
    }
  }

  let imageData
  let canvas
  let ctx

  if (typeof imageSource === 'string') {
    const img = await loadImage(imageSource)
    canvas = document.createElement('canvas')
    ctx = canvas.getContext('2d')
    canvas.width = img.width
    canvas.height = img.height
    ctx.drawImage(img, 0, 0)
    imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
  } else if (imageSource instanceof ImageData) {
    imageData = imageSource
  } else {
    throw new Error('不支持的图片源格式')
  }

  const result = simulateRemoveBg(imageData, { threshold, tolerance, edgeSmooth })

  if (onProgress) {
    onProgress(100, '处理完成')
  }

  return {
    success: true,
    imageData: result,
    provider: 'mock',
    width: imageData.width,
    height: imageData.height
  }
}

async function mockDetectFace(imageSource) {
  await delay(300)

  let width, height
  if (typeof imageSource === 'string') {
    const img = await loadImage(imageSource)
    width = img.width
    height = img.height
  } else if (imageSource instanceof ImageData) {
    width = imageSource.width
    height = imageSource.height
  } else {
    return null
  }

  return {
    face_num: 1,
    face_list: [{
      x: width * 0.35,
      y: height * 0.2,
      width: width * 0.3,
      height: width * 0.4,
      confidence: 0.95
    }]
  }
}

async function mockBeautify(imageSource, options = {}) {
  await delay(500)
  return imageSource
}

async function mockChangeClothes(imageSource, clothesType) {
  await delay(500)
  return imageSource
}

// ============================================================
// 百度 AI
// ============================================================
async function getBaiduToken() {
  const now = Date.now()
  if (baiduTokenCache && now < baiduTokenExpireTime - 60000) {
    return baiduTokenCache
  }

  const config = aiConfig.baidu
  if (!config.apiKey || !config.secretKey) {
    throw new Error('百度 AI API Key 未配置')
  }

  const url = `${config.tokenUrl}?grant_type=client_credentials&client_id=${config.apiKey}&client_secret=${config.secretKey}`

  const response = await fetch(url, { method: 'POST' })
  const data = await response.json()

  if (data.error) {
    throw new Error(`获取百度 Token 失败: ${data.error_description}`)
  }

  baiduTokenCache = data.access_token
  baiduTokenExpireTime = now + data.expires_in * 1000
  return baiduTokenCache
}

async function baiduRemoveBg(imageSource, options = {}) {
  const config = aiConfig.baidu
  const token = await getBaiduToken()

  let base64Image
  if (typeof imageSource === 'string') {
    if (imageSource.startsWith('data:')) {
      base64Image = imageSource.split(',')[1]
    } else {
      const response = await fetch(imageSource)
      const blob = await response.blob()
      base64Image = await blobToBase64(blob)
    }
  } else {
    throw new Error('百度 AI 仅支持 base64 或 URL 图片')
  }

  const formData = new FormData()
  formData.append('image', base64Image)
  formData.append('type', 'foreground')

  const url = `${config.portraitUrl}?access_token=${token}`
  const response = await fetch(url, {
    method: 'POST',
    body: formData
  })

  const data = await response.json()
  if (data.error_code) {
    throw new Error(`百度抠图失败: ${data.error_msg}`)
  }

  return {
    success: true,
    foregroundImage: `data:image/png;base64,${data.foreground}`,
    provider: 'baidu'
  }
}

async function baiduDetectFace(imageSource) {
  const config = aiConfig.baidu
  const token = await getBaiduToken()

  let base64Image
  if (typeof imageSource === 'string') {
    if (imageSource.startsWith('data:')) {
      base64Image = imageSource.split(',')[1]
    } else {
      const response = await fetch(imageSource)
      const blob = await response.blob()
      base64Image = await blobToBase64(blob)
    }
  } else {
    throw new Error('百度 AI 仅支持 base64 或 URL 图片')
  }

  const formData = new FormData()
  formData.append('image', base64Image)
  formData.append('image_type', 'BASE64')
  formData.append('face_field', 'faceshape,age,gender')

  const url = `https://aip.baidubce.com/rest/2.0/face/v3/detect?access_token=${token}`
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      image: base64Image,
      image_type: 'BASE64',
      face_field: 'faceshape,age,gender'
    })
  })

  const data = await response.json()
  if (data.error_code) {
    throw new Error(`人脸检测失败: ${data.error_msg}`)
  }

  return data.result
}

// ============================================================
// 腾讯云
// ============================================================
async function tencentRemoveBg(imageSource, options = {}) {
  const config = aiConfig.tencent
  if (!config.secretId || !config.secretKey) {
    throw new Error('腾讯云密钥未配置')
  }

  throw new Error('腾讯云抠图需后端签名，建议通过后端代理调用')
}

// ============================================================
// 阿里云
// ============================================================
async function aliyunRemoveBg(imageSource, options = {}) {
  const config = aiConfig.aliyun
  if (!config.accessKeyId || !config.accessKeySecret) {
    throw new Error('阿里云密钥未配置')
  }

  throw new Error('阿里云抠图需后端签名，建议通过后端代理调用')
}

// ============================================================
// remove.bg
// ============================================================
async function removeBgRemoveBg(imageSource, options = {}) {
  const config = aiConfig.removebg
  if (!config.apiKey) {
    throw new Error('remove.bg API Key 未配置')
  }

  let imageBlob
  if (typeof imageSource === 'string') {
    const response = await fetch(imageSource)
    imageBlob = await response.blob()
  } else {
    throw new Error('remove.bg 仅支持 URL 图片')
  }

  const formData = new FormData()
  formData.append('image_file', imageBlob, 'photo.jpg')
  formData.append('size', config.size)
  formData.append('format', config.format)

  const response = await fetch(config.apiUrl, {
    method: 'POST',
    headers: {
      'X-API-Key': config.apiKey
    },
    body: formData
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`remove.bg 失败: ${response.status} ${errorText}`)
  }

  const resultBlob = await response.blob()
  const resultUrl = URL.createObjectURL(resultBlob)

  return {
    success: true,
    imageUrl: resultUrl,
    provider: 'removebg'
  }
}

// ============================================================
// 本地代理模式（推荐）
// ============================================================
async function localProxyRemoveBg(imageSource, options = {}) {
  const config = aiConfig.local_proxy
  const { onProgress } = options

  if (onProgress) {
    onProgress(10, '上传图片到服务器...')
  }

  let base64Image
  let originalWidth = 0
  let originalHeight = 0

  if (typeof imageSource === 'string') {
    if (imageSource.startsWith('data:')) {
      base64Image = imageSource.split(',')[1]
      const img = await loadImage(imageSource)
      originalWidth = img.width
      originalHeight = img.height
    } else {
      const response = await fetch(imageSource)
      const blob = await response.blob()
      base64Image = await blobToBase64(blob)
      const img = await loadImage(imageSource)
      originalWidth = img.width
      originalHeight = img.height
    }
  } else if (imageSource instanceof ImageData) {
    const canvas = document.createElement('canvas')
    canvas.width = imageSource.width
    canvas.height = imageSource.height
    const ctx = canvas.getContext('2d')
    ctx.putImageData(imageSource, 0, 0)
    base64Image = canvas.toDataURL('image/png').split(',')[1]
    originalWidth = imageSource.width
    originalHeight = imageSource.height
  } else {
    throw new Error('不支持的图片源格式')
  }

  console.log(`[AI Service] 发送图片尺寸: ${originalWidth}x${originalHeight}, base64长度: ${base64Image.length}`)

  if (onProgress) {
    onProgress(40, 'AI 正在处理...')
  }

  const response = await fetch(config.removeBgUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image: base64Image })
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(errorData.error || `请求失败: ${response.status}`)
  }

  const data = await response.json()

  if (!data.success) {
    throw new Error(data.error || '抠图处理失败')
  }

  if (onProgress) {
    onProgress(90, '处理完成...')
  }

  const resultImg = await loadImage(`data:image/png;base64,${data.foreground}`)
  console.log(`[AI Service] 返回图片尺寸: ${resultImg.width}x${resultImg.height}`)

  let finalWidth = resultImg.width
  let finalHeight = resultImg.height

  if (originalWidth > 0 && originalHeight > 0 && (resultImg.width !== originalWidth || resultImg.height !== originalHeight)) {
    console.log(`[AI Service] 尺寸不一致，调整为原图尺寸: ${originalWidth}x${originalHeight}`)
    finalWidth = originalWidth
    finalHeight = originalHeight
  }

  const canvas = document.createElement('canvas')
  canvas.width = finalWidth
  canvas.height = finalHeight
  const ctx = canvas.getContext('2d')
  
  ctx.drawImage(resultImg, 0, 0, finalWidth, finalHeight)
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)

  if (onProgress) {
    onProgress(100, '处理完成')
  }

  return {
    success: true,
    imageData: imageData,
    provider: 'local_proxy',
    width: imageData.width,
    height: imageData.height
  }
}

// ============================================================
// 自定义接口
// ============================================================
async function customRemoveBg(imageSource, options = {}) {
  const config = aiConfig.custom
  if (!config.apiUrl) {
    throw new Error('自定义接口地址未配置')
  }

  let base64Image
  if (typeof imageSource === 'string') {
    if (imageSource.startsWith('data:')) {
      base64Image = imageSource
    } else {
      const response = await fetch(imageSource)
      const blob = await response.blob()
      base64Image = await blobToBase64(blob)
    }
  } else {
    throw new Error('自定义接口仅支持 base64 或 URL 图片')
  }

  const response = await fetch(config.apiUrl, {
    method: config.method || 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(config.apiKey ? { 'Authorization': `Bearer ${config.apiKey}` } : {})
    },
    body: JSON.stringify({
      image: base64Image,
      ...options
    })
  })

  if (!response.ok) {
    throw new Error(`自定义接口失败: ${response.status}`)
  }

  const data = await response.json()
  return {
    success: true,
    ...data,
    provider: 'custom'
  }
}

// ============================================================
// 工具函数
// ============================================================
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result.split(',')[1])
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}

export default aiService
