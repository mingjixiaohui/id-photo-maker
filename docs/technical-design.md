# 最美证件照 - 技术方案文档

## 一、技术选型

### 1.1 前端框架
| 技术 | 版本 | 说明 |
|------|------|------|
| uni-app | 3.x | 跨端框架，一套代码多端运行 |
| Vue | 3.x | 渐进式 JavaScript 框架 |
| Vite | 5.x | 下一代前端构建工具 |

### 1.2 开发语言
- JavaScript (ES6+)
- SCSS / CSS3

### 1.3 UI 组件库
- uni-ui（uni-app 官方组件库）

### 1.4 图片处理
- Canvas API（前端图片处理、裁剪、合成）
- 纯前端模拟 AI 抠图（第一阶段）

---

## 二、项目架构

### 2.1 目录结构
```
traecode/
├── docs/                    # 项目文档
│   ├── requirements.md      # 需求文档
│   ├── technical-design.md  # 技术方案
│   └── development-spec.md  # 开发规范
├── src/                     # 源代码（uni-app 项目）
│   ├── pages/               # 页面文件
│   ├── components/          # 公共组件
│   ├── static/              # 静态资源
│   ├── utils/               # 工具函数
│   ├── data/                # 数据配置
│   ├── App.vue              # 应用入口
│   └── main.js              # 主入口文件
├── dev-log.md               # 开发日志
└── README.md                # 项目说明
```

### 2.2 页面结构
| 页面 | 路径 | 说明 |
|------|------|------|
| 首页 | pages/index/index | 产品介绍、热门尺寸 |
| 尺寸选择 | pages/size-select/index | 选择证件照尺寸 |
| 上传页 | pages/upload/index | 上传照片 |
| 编辑页 | pages/editor/index | AI处理、背景更换、调整 |
| 预览页 | pages/preview/index | 预览和下载 |

---

## 三、核心技术方案

### 3.1 尺寸配置系统
- 使用 JSON 配置文件管理所有尺寸数据
- 支持按分类筛选、搜索
- 自定义尺寸功能

```javascript
// 尺寸数据结构示例
{
  id: '1inch',
  name: '一寸',
  widthPx: 295,
  heightPx: 413,
  widthMm: 25,
  heightMm: 35,
  category: ['常用', '证件'],
  scenes: ['学生证', '简历', '一般证件']
}
```

### 3.2 图片处理方案（前端模拟 AI）
第一阶段使用纯前端 Canvas 实现图片处理，模拟 AI 效果：

| 功能 | 实现方式 | 说明 |
|------|---------|------|
| 智能抠图 | 前端模拟（纯色背景 + 透明度处理） | 先做模拟效果，后续接真实 API |
| 背景更换 | Canvas 图层合成 | 在底层绘制背景色，上层叠人像 |
| 智能裁剪 | Canvas 裁剪 + 居中算法 | 根据尺寸比例自动裁剪 |
| 缩放移动 | Canvas 变换（transform） | 支持 scale 和 translate |

### 3.3 Canvas 图片处理流程
```
上传图片 → 加载到 Canvas → 模拟抠图（透明度处理）
    → 绘制背景色 → 裁剪到目标尺寸 → 导出图片
```

### 3.4 状态管理
- 使用 Vue 3 Composition API 管理页面状态
- 图片数据通过页面参数/全局状态传递

---

## 四、关键功能实现思路

### 4.1 图片上传与预览
- 使用 `<input type="file">` 或 uni-app `chooseImage` API
- FileReader 读取图片并预览
- 图片压缩（可选，大图片先压缩再处理）

### 4.2 模拟 AI 抠图（第一阶段）
- 方案：使用简单的颜色相似度算法，将接近背景色的像素设为透明
- 效果：对于纯色背景照片有基本的抠图效果
- 目的：验证产品流程和用户体验，为后续接入真实 AI API 做准备

### 4.3 背景更换
- Canvas 双层绘制：背景层 + 人像层
- 背景色可实时切换
- 支持颜色选择器自定义颜色

### 4.4 图片调整（缩放/移动）
- 拖拽移动：监听触摸/鼠标事件
- 双指缩放：移动端手势
- 滑块缩放：桌面端缩放滑块

### 4.5 图片导出
- Canvas `toDataURL` 或 `toBlob` 导出
- 导出格式：JPEG
- 导出质量：可配置（默认 0.92）
- 下载：使用 `<a download>` 触发下载

---

## 五、AI 服务层设计

### 5.1 架构概述

AI 服务层采用**统一接口 + 多服务商适配**的设计模式：

```
┌─────────────────────────────────────────────────┐
│              业务层（编辑器页面等）                  │
└──────────────────────┬──────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────┐
│            aiService (统一服务层)                  │
│  - removeBackground()                            │
│  - detectFace()                                  │
│  - beautify()                                    │
│  - changeClothes()                               │
└──────────────────────┬──────────────────────────┘
                       │
         ┌─────────────┼─────────────┐
         ▼             ▼             ▼
    ┌─────────┐   ┌─────────┐   ┌─────────┐
    │  模拟模式 │   │ 百度AI  │   │ 腾讯云  │  ...
    └─────────┘   └─────────┘   └─────────┘
```

### 5.2 支持的服务商

| 服务商 | 状态 | 说明 | 费用参考 |
|--------|------|------|---------|
| mock | ✅ 已实现 | 本地模拟算法，开发调试用 | 免费 |
| 百度 AI | ✅ 已封装 | 人像分割 API，效果较好 | ~0.005元/次 |
| 腾讯云 | ✅ 框架预留 | 人体分割，需后端签名 | ~0.003元/次 |
| 阿里云 | ✅ 框架预留 | 图像分割，需后端签名 | 按量计费 |
| remove.bg | ✅ 已封装 | 国际知名抠图服务 | 较贵 |
| 自定义接口 | ✅ 已实现 | 对接自有后端服务 | 自定义 |

### 5.3 配置文件

**文件路径**: `src/config/aiConfig.js`

```js
export const aiConfig = {
  provider: 'mock',  // 当前使用的服务商

  mock: { ... },
  baidu: {
    apiKey: '',
    secretKey: '',
    portraitUrl: '...'
  },
  // ... 其他服务商配置
}
```

### 5.4 切换服务商

**方式一：修改配置文件**
```js
// src/config/aiConfig.js
provider: 'baidu'  // 改为百度 AI
```

**方式二：运行时切换**
```js
import { setAIProvider, setAPIConfig } from '@/config/aiConfig.js'

// 切换到百度 AI
setAIProvider('baidu')
setAPIConfig('baidu', {
  apiKey: '你的API Key',
  secretKey: '你的Secret Key'
})
```

### 5.5 调用示例

```js
import { aiService } from '@/services/aiService.js'

// 抠图
const result = await aiService.removeBackground(imageData, {
  threshold: 45,
  tolerance: 60,
  onProgress: (percent, text) => {
    console.log(`进度: ${percent}% - ${text}`)
  }
})

// 人脸检测
const faceResult = await aiService.detectFace(imageData)

// 美颜
const beautifyResult = await aiService.beautify(imageData, {
  smoothLevel: 5,
  whitenLevel: 3
})
```

### 5.6 接入真实 AI 的步骤

以百度 AI 为例：

1. **注册账号**：访问 [百度 AI 开放平台](https://ai.baidu.com/) 注册
2. **创建应用**：创建「人像分割」应用，获取 API Key 和 Secret Key
3. **配置密钥**：
   ```js
   // src/config/aiConfig.js
   provider: 'baidu',
   baidu: {
     apiKey: '你的API Key',
     secretKey: '你的Secret Key'
   }
   ```
4. **测试验证**：上传照片测试抠图效果
5. **注意事项**：
   - 跨域问题：生产环境建议通过后端代理调用
   - 费用控制：设置每日调用上限
   - 错误处理：网络异常、额度不足等情况的处理

### 5.7 后端代理方案（推荐）

由于浏览器跨域限制，生产环境建议通过后端代理调用 AI 服务：

```
前端 → 后端代理 → AI 服务商 API
```

**优点**：
- 避免 API Key 泄露
- 统一错误处理
- 方便切换服务商
- 可做缓存和限流

---

## 六、响应式设计

### 6.1 适配策略
- 移动端优先设计
- 使用 uni-app 的 rpx 单位自适应
- 断点适配：手机 (<768px)、平板 (768-1024px)、桌面 (>1024px)

### 6.2 交互适配
- 移动端：触摸手势
- 桌面端：鼠标 + 键盘

---

## 七、性能优化

### 7.1 图片处理性能
- 使用 OffscreenCanvas（如可用）
- 大图片先压缩再处理
- 避免频繁重绘

### 7.2 加载性能
- 图片懒加载
- 代码分包
- 静态资源 CDN（可选）

---

## 八、后续扩展

### 8.1 接入真实 AI API
第二阶段可接入第三方 AI 服务替换模拟抠图：
- 百度 AI 人体分割
- 阿里云人像分割
- 腾讯云人像抠图

### 7.2 小程序端移植
使用 uni-app 一套代码编译到微信小程序，仅需少量平台适配。
