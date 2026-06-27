<template>
  <div class="upload-page">
    <header class="page-header">
      <button class="back-btn" @click="goBack">← 返回</button>
      <h1>上传照片</h1>
      <div class="placeholder"></div>
    </header>

    <div class="size-info-bar">
      <div class="size-info">
        <span class="size-label">当前尺寸：</span>
        <span class="size-name">{{ selectedSize?.name || '未选择' }}</span>
        <span class="size-spec">{{ selectedSize?.widthPx }} × {{ selectedSize?.heightPx }}px</span>
      </div>
      <button class="change-size-btn" @click="changeSize">更换</button>
    </div>

    <div class="upload-area">
      <div v-if="!uploadedImage" class="upload-placeholder" @click="triggerUpload">
        <input
          ref="fileInput"
          type="file"
          accept="image/*"
          @change="handleFileSelect"
          class="file-input"
        />
        <div class="upload-icon">📸</div>
        <h3>点击上传照片</h3>
        <p>支持 JPG、PNG 格式，文件大小不超过 10MB</p>
        <div class="upload-tips">
          <div class="tip-item">
            <span class="tip-icon">✓</span>
            <span>正面免冠，五官清晰</span>
          </div>
          <div class="tip-item">
            <span class="tip-icon">✓</span>
            <span>光线均匀，无阴影</span>
          </div>
          <div class="tip-item">
            <span class="tip-icon">✓</span>
            <span>纯色背景效果更佳</span>
          </div>
        </div>
      </div>

      <div v-else class="image-preview">
        <img :src="uploadedImage" alt="预览" />
        <button class="reupload-btn" @click="reUpload">
          <span>🔄</span> 重新上传
        </button>
      </div>
    </div>

    <div class="example-section">
      <div class="section-header">
        <h3 class="section-title">示例照片</h3>
        <span class="section-subtitle">点击体验不同背景效果</span>
      </div>
      <div class="example-images">
        <div
          v-for="(example, index) in examples"
          :key="index"
          class="example-item"
          @click="useExample(index)"
        >
          <div class="example-preview">
            <img
              v-if="example.image"
              :src="example.image"
              :alt="example.name"
              class="example-img"
            />
            <div v-else class="example-placeholder">
              <span class="example-icon">👤</span>
            </div>
            <div class="example-tag" :class="example.tagClass">{{ example.tag }}</div>
          </div>
          <div class="example-info">
            <div class="example-name">{{ example.name }}</div>
            <div class="example-desc">{{ example.desc }}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="tips-section">
      <div class="section-header">
        <h3 class="section-title">📸 拍照指南</h3>
        <span class="section-subtitle">拍出好照片，效果更佳</span>
      </div>
      <div class="tips-grid">
        <div class="tip-card good">
          <div class="tip-icon">✓</div>
          <div class="tip-content">
            <h4>正面免冠</h4>
            <p>脸部正对镜头，双耳露出，不戴帽子、墨镜</p>
          </div>
        </div>
        <div class="tip-card good">
          <div class="tip-icon">✓</div>
          <div class="tip-content">
            <h4>光线均匀</h4>
            <p>选择自然光下拍摄，避免脸部有阴影或反光</p>
          </div>
        </div>
        <div class="tip-card good">
          <div class="tip-icon">✓</div>
          <div class="tip-content">
            <h4>纯色背景</h4>
            <p>白色、浅色墙面作为背景，抠图效果更好</p>
          </div>
        </div>
        <div class="tip-card bad">
          <div class="tip-icon">✗</div>
          <div class="tip-content">
            <h4>避免侧脸</h4>
            <p>不要歪头或侧脸，确保五官完整呈现</p>
          </div>
        </div>
        <div class="tip-card bad">
          <div class="tip-icon">✗</div>
          <div class="tip-content">
            <h4>避免阴影</h4>
            <p>不在逆光或强光下拍摄，脸部阴影影响效果</p>
          </div>
        </div>
        <div class="tip-card bad">
          <div class="tip-icon">✗</div>
          <div class="tip-content">
            <h4>避免杂乱</h4>
            <p>背景不要有杂物，复杂背景会降低抠图质量</p>
          </div>
        </div>
      </div>
    </div>

    <div class="bottom-bar">
      <button
        class="btn btn-primary btn-block btn-lg"
        :disabled="!uploadedImage"
        @click="goToEditor"
      >
        下一步：AI 智能处理
      </button>
    </div>

    <div v-if="isProcessing" class="processing-overlay">
      <div class="processing-modal">
        <div class="processing-icon">
          <div class="spinner"></div>
        </div>
        <h3>AI 智能处理中...</h3>
        <p>{{ processingText }}</p>
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: progress + '%' }"></div>
        </div>
        <span class="progress-text">{{ progress }}%</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { fileToDataURL, loadImage } from '@/utils/imageProcessor.js'

const router = useRouter()
const fileInput = ref(null)
const selectedSize = ref(null)
const uploadedImage = ref(null)
const uploadedImageFile = ref(null)
const isProcessing = ref(false)
const progress = ref(0)
const processingText = ref('正在上传图片...')

const examples = ref([
  {
    name: '推荐',
    desc: '简历/形象照推荐',
    tag: '推荐',
    tagClass: 'tag-recommend',
    image: new URL('@/assets/examples/example2-blue.png', import.meta.url).href
  },
  {
    name: '热门齐刘海款',
    desc: '签证/证件照常用',
    tag: '热门',
    tagClass: 'tag-hot',
    image: new URL('@/assets/examples/example3-bangs.png', import.meta.url).href
  },
  {
    name: '标准',
    desc: '考试/报名标准',
    tag: '标准',
    tagClass: 'tag-normal',
    image: new URL('@/assets/examples/example1-red.png', import.meta.url).href
  }
])

onMounted(() => {
  const sizeData = localStorage.getItem('selectedSize')
  if (sizeData) {
    selectedSize.value = JSON.parse(sizeData)
  } else {
    router.replace('/size-select')
  }
})

function goBack() {
  router.back()
}

function changeSize() {
  router.push('/size-select')
}

function triggerUpload() {
  fileInput.value?.click()
}

async function handleFileSelect(e) {
  const file = e.target.files?.[0]
  if (!file) return

  if (!file.type.startsWith('image/')) {
    alert('请选择图片文件')
    return
  }

  if (file.size > 10 * 1024 * 1024) {
    alert('图片大小不能超过 10MB')
    return
  }

  try {
    const dataURL = await fileToDataURL(file)
    uploadedImage.value = dataURL
    uploadedImageFile.value = file
  } catch (err) {
    console.error('读取图片失败:', err)
    alert('读取图片失败，请重试')
  }
}

function reUpload() {
  uploadedImage.value = null
  uploadedImageFile.value = null
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

function useExample(index) {
  uploadedImage.value = examples.value[index].image
}

async function goToEditor() {
  if (!uploadedImage.value) return

  isProcessing.value = true
  progress.value = 0
  processingText.value = '正在分析图片...'

  try {
    const steps = [
      { progress: 20, text: '正在检测人脸...' },
      { progress: 40, text: '正在智能抠图...' },
      { progress: 60, text: '正在优化边缘...' },
      { progress: 80, text: '正在调整尺寸...' },
      { progress: 100, text: '处理完成！' }
    ]

    for (const step of steps) {
      await new Promise(resolve => setTimeout(resolve, 500))
      progress.value = step.progress
      processingText.value = step.text
    }

    await new Promise(resolve => setTimeout(resolve, 300))

    localStorage.setItem('originalImage', uploadedImage.value)
    router.push('/editor')
  } catch (err) {
    console.error('处理失败:', err)
    alert('处理失败，请重试')
  } finally {
    isProcessing.value = false
  }
}
</script>

<style lang="scss" scoped>
.upload-page {
  min-height: 100vh;
  background: var(--bg-secondary);
  padding-bottom: 100px;
}

.page-header {
  position: sticky;
  top: 0;
  background: #fff;
  padding: 16px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: var(--shadow-sm);
  z-index: 10;

  h1 {
    font-size: 18px;
    font-weight: 600;
  }
}

.back-btn {
  background: none;
  border: none;
  font-size: 14px;
  color: var(--primary-color);
  cursor: pointer;
  padding: 4px 8px;
}

.placeholder {
  width: 60px;
}

.size-info-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 20px;
  background: var(--primary-light);
}

.size-info {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.size-label {
  font-size: 13px;
  color: var(--text-secondary);
}

.size-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--primary-color);
}

.size-spec {
  font-size: 12px;
  color: var(--text-tertiary);
}

.change-size-btn {
  background: none;
  border: none;
  color: var(--primary-color);
  font-size: 13px;
  cursor: pointer;
}

.upload-area {
  margin: 20px;
}

.upload-placeholder {
  background: #fff;
  border: 2px dashed var(--border-color);
  border-radius: var(--border-radius-lg);
  padding: 48px 24px;
  text-align: center;
  cursor: pointer;
  transition: var(--transition);

  &:hover {
    border-color: var(--primary-color);
    background: var(--primary-light);
  }
}

.file-input {
  display: none;
}

.upload-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.upload-placeholder h3 {
  font-size: 18px;
  margin-bottom: 8px;
  color: var(--text-primary);
}

.upload-placeholder > p {
  font-size: 13px;
  color: var(--text-tertiary);
  margin-bottom: 24px;
}

.upload-tips {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-width: 240px;
  margin: 0 auto;
}

.tip-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--text-secondary);
}

.tip-icon {
  color: var(--success-color);
  font-weight: bold;
}

.image-preview {
  position: relative;
  background: #fff;
  border-radius: var(--border-radius-lg);
  padding: 16px;
  text-align: center;

  img {
    max-width: 100%;
    max-height: 400px;
    border-radius: var(--border-radius);
  }
}

.reupload-btn {
  position: absolute;
  top: 24px;
  right: 24px;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 8px 12px;
  background: rgba(0, 0, 0, 0.6);
  color: #fff;
  border: none;
  border-radius: 20px;
  font-size: 12px;
  cursor: pointer;
}

.example-section {
  margin: 20px;
  padding: 20px;
  background: #fff;
  border-radius: var(--border-radius-lg);
}

.section-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 16px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  margin: 0;
}

.section-subtitle {
  font-size: 12px;
  color: var(--text-tertiary);
}

.example-images {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.example-item {
  cursor: pointer;
  transition: var(--transition);
  text-align: center;

  &:hover {
    transform: translateY(-4px);

    .example-preview {
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
    }
  }
}

.example-preview {
  position: relative;
  width: 100%;
  aspect-ratio: 3/4;
  border-radius: 10px;
  overflow: hidden;
  background: linear-gradient(135deg, #e8f0ff, #f0e8ff);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: var(--transition);
}

.example-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.example-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.example-icon {
  font-size: 32px;
}

.example-tag {
  position: absolute;
  top: 8px;
  left: 50%;
  transform: translateX(-50%);
  padding: 2px 10px;
  border-radius: 10px;
  font-size: 10px;
  font-weight: 600;
  color: #fff;
  white-space: nowrap;

  &.tag-recommend {
    background: linear-gradient(135deg, #ff6b6b, #ee5a5a);
  }

  &.tag-hot {
    background: linear-gradient(135deg, #ffa502, #ff7f00);
  }

  &.tag-normal {
    background: linear-gradient(135deg, #3498db, #2980b9);
  }

  &.tag-fresh {
    background: linear-gradient(135deg, #2ecc71, #27ae60);
  }
}

.example-info {
  margin-top: 8px;
}

.example-name {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-primary);
}

.example-desc {
  font-size: 11px;
  color: var(--text-tertiary);
  margin-top: 2px;
}

.tips-section {
  margin: 20px;
  padding: 20px;
  background: #fff;
  border-radius: var(--border-radius-lg);
  margin-bottom: 100px;
}

.tips-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.tip-card {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px;
  border-radius: 10px;
  background: #f8f9fa;

  &.good {
    background: #f0fdf4;
    border: 1px solid #bbf7d0;

    .tip-icon {
      background: #22c55e;
      color: #fff;
    }
  }

  &.bad {
    background: #fef2f2;
    border: 1px solid #fecaca;

    .tip-icon {
      background: #ef4444;
      color: #fff;
    }
  }
}

.tip-icon {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
  flex-shrink: 0;
}

.tip-content {
  flex: 1;

  h4 {
    font-size: 13px;
    font-weight: 600;
    margin: 0 0 4px 0;
    color: var(--text-primary);
  }

  p {
    font-size: 11px;
    line-height: 1.5;
    color: var(--text-secondary);
    margin: 0;
  }
}

.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 16px 20px;
  background: #fff;
  box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.06);
}

.processing-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.processing-modal {
  background: #fff;
  border-radius: var(--border-radius-lg);
  padding: 40px 32px;
  text-align: center;
  width: 300px;
}

.processing-icon {
  margin-bottom: 20px;
}

.spinner {
  width: 48px;
  height: 48px;
  border: 4px solid var(--primary-light);
  border-top-color: var(--primary-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.processing-modal h3 {
  font-size: 18px;
  margin-bottom: 8px;
}

.processing-modal p {
  font-size: 13px;
  color: var(--text-secondary);
  margin-bottom: 20px;
}

.progress-bar {
  width: 100%;
  height: 6px;
  background: var(--bg-tertiary);
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 8px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--primary-color), #8b5cf6);
  border-radius: 3px;
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 12px;
  color: var(--text-tertiary);
}
</style>
