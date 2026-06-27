export const AI_PROVIDERS = {
  MOCK: 'mock',
  LOCAL_PROXY: 'local_proxy',
  BAIDU: 'baidu',
  TENCENT: 'tencent',
  ALIYUN: 'aliyun',
  REMOVEBG: 'removebg',
  CUSTOM: 'custom'
}

export const aiConfig = {
  provider: AI_PROVIDERS.LOCAL_PROXY,

  mock: {
    defaultThreshold: 45,
    defaultTolerance: 60,
    defaultEdgeSmooth: 3,
    processingDelay: 800
  },

  baidu: {
    apiKey: '',
    secretKey: '',
    tokenUrl: 'https://aip.baidubce.com/oauth/2.0/token',
    segUrl: 'https://aip.baidubce.com/rest/2.0/image-classify/v1/body_seg',
    portraitUrl: 'https://aip.baidubce.com/rest/2.0/image-classify/v1/body_seg'
  },

  tencent: {
    secretId: '',
    secretKey: '',
    region: 'ap-guangzhou',
    service: 'iai',
    version: '2020-03-03',
    action: 'SegmentPortrait'
  },

  aliyun: {
    accessKeyId: '',
    accessKeySecret: '',
    endpoint: 'imagesearch.cn-shanghai.aliyuncs.com',
    apiUrl: 'https://imagesearch.cn-shanghai.aliyuncs.com/'
  },

  removebg: {
    apiKey: '',
    apiUrl: 'https://api.remove.bg/v1.0/removebg',
    size: 'auto',
    format: 'png'
  },

  local_proxy: {
    baseUrl: '/api',
    removeBgUrl: '/api/ai/remove-bg',
    detectFaceUrl: '/api/ai/detect-face'
  },

  custom: {
    apiUrl: '',
    apiKey: '',
    method: 'POST'
  }
}

export function setAIProvider(provider) {
  if (Object.values(AI_PROVIDERS).includes(provider)) {
    aiConfig.provider = provider
    return true
  }
  console.warn(`[AI Config] 未知的 AI 服务商: ${provider}`)
  return false
}

export function setAPIConfig(provider, config) {
  if (aiConfig[provider]) {
    Object.assign(aiConfig[provider], config)
    return true
  }
  console.warn(`[AI Config] 未知的配置项: ${provider}`)
  return false
}

export function getAIConfig() {
  return {
    provider: aiConfig.provider,
    ...aiConfig[aiConfig.provider]
  }
}
