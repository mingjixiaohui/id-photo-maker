/**
 * 百度 AI 后端代理服务
 * 用于安全地调用百度 AI 人像分割 API
 */

const express = require('express')
const cors = require('cors')
const axios = require('axios')
const FormData = require('form-data')

const app = express()
const PORT = process.env.PORT || 3001

// 百度 AI 配置（请替换为您的真实密钥）
const BAIDU_CONFIG = {
  apiKey: process.env.BAIDU_API_KEY || '',
  secretKey: process.env.BAIDU_SECRET_KEY || ''
}

// 内存缓存 Token
let tokenCache = null
let tokenExpireTime = 0

app.use(cors())
app.use(express.json({ limit: '10mb' }))

/**
 * 获取百度 AI Access Token
 */
async function getBaiduToken() {
  const now = Date.now()

  // 缓存有效期内直接返回
  if (tokenCache && now < tokenExpireTime - 60000) {
    return tokenCache
  }

  if (!BAIDU_CONFIG.apiKey || !BAIDU_CONFIG.secretKey) {
    throw new Error('百度 AI API Key 未配置，请设置 BAIDU_API_KEY 和 BAIDU_SECRET_KEY 环境变量')
  }

  const url = 'https://aip.baidubce.com/oauth/2.0/token'
  const params = new URLSearchParams()
  params.append('grant_type', 'client_credentials')
  params.append('client_id', BAIDU_CONFIG.apiKey)
  params.append('client_secret', BAIDU_CONFIG.secretKey)

  const response = await axios.post(url, params, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
  })

  const data = response.data
  if (data.error) {
    throw new Error(`获取 Token 失败: ${data.error_description}`)
  }

  tokenCache = data.access_token
  tokenExpireTime = now + data.expires_in * 1000
  console.log('[Proxy] 百度 Token 已刷新')

  return tokenCache
}

/**
 * 人像分割 API
 * POST /api/ai/remove-bg
 * Body: { image: base64String }
 */
app.post('/api/ai/remove-bg', async (req, res) => {
  try {
    const { image } = req.body

    if (!image) {
      return res.status(400).json({ error: '缺少 image 参数' })
    }

    console.log('[Proxy] 收到抠图请求，图片base64长度:', image.length)

    const token = await getBaiduToken()
    console.log('[Proxy] 获取Token成功')

    // 百度人像分割 API（人体分析 - 人像分割）
    const url = `https://aip.baidubce.com/rest/2.0/image-classify/v1/body_seg?access_token=${token}`

    const formData = new FormData()
    formData.append('image', image)
    formData.append('type', 'foreground')

    console.log('[Proxy] 调用百度人像分割API...')

    const response = await axios.post(url, formData, {
      headers: formData.getHeaders(),
      timeout: 30000
    })

    const data = response.data

    if (data.error_code) {
      console.error('[Proxy] 百度API错误:', data.error_code, data.error_msg)
      return res.status(400).json({
        error: data.error_msg,
        code: data.error_code
      })
    }

    console.log('[Proxy] 抠图成功，foreground长度:', data.foreground?.length || 0)

    res.json({
      success: true,
      foreground: data.foreground,
      scoreMap: data.score_map,
      labelMap: data.label_map
    })

  } catch (err) {
    console.error('[Proxy] 抠图失败:', err.message)
    if (err.response) {
      console.error('[Proxy] 响应数据:', JSON.stringify(err.response.data))
    }
    res.status(500).json({
      error: '抠图处理失败',
      message: err.message,
      details: err.response?.data || null
    })
  }
})

/**
 * 人脸检测 API
 * POST /api/ai/detect-face
 * Body: { image: base64String }
 */
app.post('/api/ai/detect-face', async (req, res) => {
  try {
    const { image } = req.body

    if (!image) {
      return res.status(400).json({ error: '缺少 image 参数' })
    }

    const token = await getBaiduToken()

    const url = `https://aip.baidubce.com/rest/2.0/face/v3/detect?access_token=${token}`

    const response = await axios.post(url, {
      image: image,
      image_type: 'BASE64',
      face_field: 'faceshape,gender,age,beauty'
    }, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 30000
    })

    const data = response.data

    if (data.error_code) {
      return res.status(400).json({
        error: data.error_msg,
        code: data.error_code
      })
    }

    res.json({
      success: true,
      result: data.result
    })

  } catch (err) {
    console.error('[Proxy] 人脸检测失败:', err.message)
    res.status(500).json({
      error: '人脸检测失败',
      message: err.message
    })
  }
})

/**
 * 健康检查
 */
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

app.listen(PORT, () => {
  console.log(`=================================`)
  console.log(`  AI 代理服务已启动`)
  console.log(`  端口: ${PORT}`)
  console.log(`  抠图接口: POST http://localhost:${PORT}/api/ai/remove-bg`)
  console.log(`  人脸检测: POST http://localhost:${PORT}/api/ai/detect-face`)
  console.log(`=================================`)
  console.log('')
  console.log('⚠️  请确保已配置百度 AI 密钥：')
  console.log('   环境变量: BAIDU_API_KEY, BAIDU_SECRET_KEY')
  console.log('   或修改 server/proxy.js 中的 BAIDU_CONFIG')
})
