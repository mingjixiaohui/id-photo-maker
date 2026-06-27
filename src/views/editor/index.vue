<template>
  <div class="editor-page">
    <header class="page-header">
      <button class="back-btn" @click="goBack">← 返回</button>
      <h1>编辑照片</h1>
      <button class="compare-btn" @mousedown="showOriginal = true" @mouseup="showOriginal = false" @mouseleave="showOriginal = false" @touchstart="showOriginal = true" @touchend="showOriginal = false">
        对比
      </button>
    </header>

    <div class="editor-main">
      <div class="preview-container">
        <div class="preview-frame" :style="{ aspectRatio: selectedSize.widthPx / selectedSize.heightPx }">
          <canvas
            v-show="!showOriginal"
            ref="previewCanvas"
            class="preview-canvas"
          ></canvas>
          <img
            v-show="showOriginal"
            :src="originalImage"
            class="original-image"
          />
          <div v-if="isDragging" class="move-hint">拖动调整位置</div>
          <div v-if="isProcessing" class="processing-overlay">
            <div class="processing-content">
              <div class="loading-spinner"></div>
              <p class="processing-text">{{ processingText }}</p>
            </div>
          </div>
        </div>
        <div class="size-label">
          {{ selectedSize.name }} · {{ selectedSize.widthPx }} × {{ selectedSize.heightPx }}px
        </div>
      </div>
    </div>

    <div class="control-panel">
      <div class="panel-section">
        <h3 class="panel-title">背景颜色</h3>
        <div class="bg-colors">
          <button
            class="bg-color-btn original-btn"
            :class="{ active: selectedBg === 'original' }"
            title="原图"
            @click="selectBg({ id: 'original', name: '原图' })"
          >
            <span class="original-text">原</span>
            <span v-if="selectedBg === 'original'" class="check-mark">✓</span>
          </button>
          <button
            v-for="bg in bgColors"
            :key="bg.id"
            class="bg-color-btn"
            :class="{ active: selectedBg === bg.id }"
            :style="{ backgroundColor: bg.color }"
            :title="bg.name"
            @click="selectBg(bg)"
          >
            <span v-if="selectedBg === bg.id" class="check-mark">✓</span>
          </button>
        </div>
      </div>

      <div class="panel-section">
        <h3 class="panel-title">
          抠图强度
          <span class="panel-tip-inline">调节背景去除力度</span>
        </h3>
        <div class="slider-control">
          <span class="slider-label">弱</span>
          <input
            type="range"
            v-model.number="cutoutStrength"
            :min="1"
            :max="10"
            step="1"
            class="slider"
            @change="reprocessImage"
          />
          <span class="slider-label">强</span>
        </div>
        <div class="scale-value">当前强度：{{ cutoutStrength }}</div>
      </div>

      <div class="panel-section">
        <h3 class="panel-title">缩放调整</h3>
        <div class="slider-control">
          <span class="slider-icon">🔍-</span>
          <input
            type="range"
            v-model.number="imageScale"
            :min="minScale"
            :max="maxScale"
            step="0.01"
            class="slider"
          />
          <span class="slider-icon">🔍+</span>
        </div>
        <div class="scale-value">{{ Math.round(imageScale * 100) }}%</div>
      </div>

      <div class="panel-section">
        <h3 class="panel-title">位置调整</h3>
        <div class="position-controls">
          <div class="position-row">
            <span class="control-label">上下</span>
            <button class="pos-btn" @click="moveImage(0, -20)">↑</button>
            <button class="pos-btn" @click="moveImage(0, 20)">↓</button>
          </div>
          <div class="position-row">
            <span class="control-label">左右</span>
            <button class="pos-btn" @click="moveImage(-20, 0)">←</button>
            <button class="pos-btn" @click="moveImage(20, 0)">→</button>
          </div>
          <div class="position-row">
            <span class="control-label">重置</span>
            <button class="pos-btn reset-btn" @click="resetPosition">↺</button>
          </div>
        </div>
        <p class="panel-tip">💡 也可以直接拖动照片调整位置</p>
      </div>
    </div>

    <div class="bottom-bar">
      <button class="btn btn-default" @click="resetAll">
        重置
      </button>
      <button class="btn btn-primary btn-lg" @click="goToPreview">
        生成证件照
      </button>
    </div>

    <canvas ref="processCanvas" class="hidden-canvas"></canvas>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { bgColors } from '@/data/sizes.js'
import { loadImage, calculateAutoScale } from '@/utils/imageProcessor.js'
import { aiService } from '@/services/aiService.js'

const router = useRouter()
const previewCanvas = ref(null)
const processCanvas = ref(null)

const selectedSize = ref({ name: '一寸', widthPx: 295, heightPx: 413 })
const originalImage = ref('')
const loadedImage = ref(null)
const processedImageData = ref(null)
const selectedBg = ref('original')
const imageScale = ref(1)
const offsetX = ref(0)
const offsetY = ref(0)
const showOriginal = ref(false)
const isDragging = ref(false)
const cutoutStrength = ref(5)
const isProcessing = ref(false)
const processingText = ref('')

const currentBgColor = computed(() => {
  if (selectedBg.value === 'original') {
    return null
  }
  const bg = bgColors.find(b => b.id === selectedBg.value)
  return bg ? bg.color : '#ffffff'
})

const minScale = computed(() => 0.5)
const maxScale = computed(() => 2)

let dragStartX = 0
let dragStartY = 0
let startOffsetX = 0
let startOffsetY = 0

onMounted(async () => {
  const sizeData = localStorage.getItem('selectedSize')
  if (sizeData) {
    selectedSize.value = JSON.parse(sizeData)
  }

  const imgData = localStorage.getItem('originalImage')
  if (!imgData) {
    router.replace('/upload')
    return
  }
  originalImage.value = imgData

  await initImage()
})

async function initImage() {
  try {
    console.log('[Editor] 开始加载图片...')
    const img = await loadImage(originalImage.value)
    console.log('[Editor] 图片加载成功，尺寸:', img.width, 'x', img.height)
    loadedImage.value = img

    const autoScale = calculateAutoScale(img, selectedSize.value.widthPx, selectedSize.value.heightPx)
    imageScale.value = autoScale

    console.log('[Editor] 默认显示原图，不执行抠图')
    renderPreview()
    setupDragEvents()
  } catch (err) {
    console.error('加载图片失败:', err)
    alert('处理失败: ' + (err.message || err) + '\n请查看控制台获取详细信息')
  }
}

async function processImage() {
  if (!loadedImage.value) return

  console.log('[Editor] 开始AI抠图，原图尺寸:', loadedImage.value.width, 'x', loadedImage.value.height)
  
  isProcessing.value = true
  processingText.value = 'AI正在处理中...'

  try {
    const result = await aiService.removeBackground(originalImage.value, {
      onProgress: (progress, text) => {
        console.log(`[Editor] AI处理进度: ${progress}% - ${text}`)
        processingText.value = text || `AI处理中 ${progress}%`
      }
    })

    processedImageData.value = result.imageData
    console.log('[Editor] AI抠图完成，结果尺寸:', processedImageData.value?.width, 'x', processedImageData.value?.height)
  } catch (err) {
    console.error('[Editor] AI抠图失败:', err)
    alert('AI处理失败: ' + (err.message || err))
    selectedBg.value = 'original'
  } finally {
    isProcessing.value = false
    processingText.value = ''
  }
}

function reprocessImage() {
  processImage().then(() => {
    nextTick(() => renderPreview())
  })
}

function renderPreview() {
  if (!previewCanvas.value || !loadedImage.value) return

  const canvas = previewCanvas.value
  const ctx = canvas.getContext('2d')
  const { widthPx, heightPx } = selectedSize.value

  const container = canvas.parentElement
  const containerWidth = container.clientWidth
  const scale = containerWidth / widthPx

  canvas.width = widthPx
  canvas.height = heightPx
  canvas.style.width = containerWidth + 'px'
  canvas.style.height = (containerWidth * heightPx / widthPx) + 'px'

  const img = loadedImage.value
  const drawWidth = img.width * imageScale.value
  const drawHeight = img.height * imageScale.value
  const x = (widthPx - drawWidth) / 2 + offsetX.value
  const y = (heightPx - drawHeight) / 2 + offsetY.value

  if (selectedBg.value === 'original') {
    ctx.fillStyle = '#f0f0f0'
    ctx.fillRect(0, 0, widthPx, heightPx)
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(img, x, y, drawWidth, drawHeight)
  } else {
    ctx.fillStyle = currentBgColor.value
    ctx.fillRect(0, 0, widthPx, heightPx)

    if (processedImageData.value) {
      const tempCanvas = document.createElement('canvas')
      tempCanvas.width = processedImageData.value.width
      tempCanvas.height = processedImageData.value.height
      const tempCtx = tempCanvas.getContext('2d')
      tempCtx.putImageData(processedImageData.value, 0, 0)
      
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(tempCanvas, x, y, drawWidth, drawHeight)
    } else {
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(img, x, y, drawWidth, drawHeight)
    }
  }
}

async function selectBg(bg) {
  const prevBg = selectedBg.value
  selectedBg.value = bg.id
  
  if (bg.id === 'original') {
    nextTick(() => renderPreview())
    return
  }
  
  if (processedImageData.value) {
    nextTick(() => renderPreview())
    return
  }
  
  nextTick(() => renderPreview())
  await processImage()
  nextTick(() => renderPreview())
}

function moveImage(dx, dy) {
  offsetX.value += dx
  offsetY.value += dy
  nextTick(() => renderPreview())
}

function resetPosition() {
  offsetX.value = 0
  offsetY.value = 0
  if (loadedImage.value) {
    imageScale.value = calculateAutoScale(loadedImage.value, selectedSize.value.widthPx, selectedSize.value.heightPx)
  }
  nextTick(() => renderPreview())
}

function resetAll() {
  selectedBg.value = 'blue'
  resetPosition()
}

function setupDragEvents() {
  const canvas = previewCanvas.value
  if (!canvas) return

  canvas.addEventListener('mousedown', handleDragStart)
  canvas.addEventListener('touchstart', handleDragStart, { passive: false })
}

function handleDragStart(e) {
  e.preventDefault()
  isDragging.value = true

  const clientX = e.touches ? e.touches[0].clientX : e.clientX
  const clientY = e.touches ? e.touches[0].clientY : e.clientY

  dragStartX = clientX
  dragStartY = clientY
  startOffsetX = offsetX.value
  startOffsetY = offsetY.value

  document.addEventListener('mousemove', handleDragMove)
  document.addEventListener('mouseup', handleDragEnd)
  document.addEventListener('touchmove', handleDragMove, { passive: false })
  document.addEventListener('touchend', handleDragEnd)
}

function handleDragMove(e) {
  e.preventDefault()
  if (!isDragging.value) return

  const clientX = e.touches ? e.touches[0].clientX : e.clientX
  const clientY = e.touches ? e.touches[0].clientY : e.clientY

  const canvas = previewCanvas.value
  const rect = canvas.getBoundingClientRect()
  const displayScale = canvas.width / rect.width

  const dx = (clientX - dragStartX) * displayScale
  const dy = (clientY - dragStartY) * displayScale

  offsetX.value = startOffsetX + dx
  offsetY.value = startOffsetY + dy

  renderPreview()
}

function handleDragEnd() {
  isDragging.value = false
  document.removeEventListener('mousemove', handleDragMove)
  document.removeEventListener('mouseup', handleDragEnd)
  document.removeEventListener('touchmove', handleDragMove)
  document.removeEventListener('touchend', handleDragEnd)
}

function goBack() {
  router.back()
}

function goToPreview() {
  if (selectedBg.value === 'original') {
    alert('请先选择一个背景颜色')
    return
  }
  
  const canvas = previewCanvas.value
  if (!canvas) return

  const resultDataURL = canvas.toDataURL('image/jpeg', 0.98)
  localStorage.setItem('resultImage', resultDataURL)
  localStorage.setItem('editParams', JSON.stringify({
    bgColor: currentBgColor.value,
    scale: imageScale.value,
    offsetX: offsetX.value,
    offsetY: offsetY.value
  }))

  router.push('/preview')
}

watch(imageScale, () => {
  if (loadedImage.value) {
    renderPreview()
  }
})
</script>

<style lang="scss" scoped>
.editor-page {
  min-height: 100vh;
  background: var(--bg-secondary);
  padding-bottom: 100px;
  display: flex;
  flex-direction: column;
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

.back-btn, .compare-btn {
  background: none;
  border: none;
  font-size: 14px;
  color: var(--primary-color);
  cursor: pointer;
  padding: 4px 8px;
}

.compare-btn {
  font-weight: 500;
  user-select: none;
}

.editor-main {
  flex: 1;
  padding: 20px;
}

.preview-container {
  max-width: 320px;
  margin: 0 auto;
}

.preview-frame {
  position: relative;
  background: #fff;
  border-radius: 8px;
  box-shadow: var(--shadow-lg);
  overflow: hidden;
  cursor: move;
  user-select: none;
}

.preview-canvas {
  display: block;
  width: 100%;
  height: auto;
}

.original-image {
  display: block;
  width: 100%;
  height: auto;
  object-fit: cover;
}

.move-hint {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(0, 0, 0, 0.7);
  color: #fff;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 13px;
  pointer-events: none;
}

.size-label {
  text-align: center;
  font-size: 12px;
  color: var(--text-tertiary);
  margin-top: 12px;
}

.control-panel {
  background: #fff;
  border-radius: var(--border-radius-lg) var(--border-radius-lg) 0 0;
  padding: 20px;
  margin: 0 -20px;
}

.panel-section {
  margin-bottom: 24px;

  &:last-child {
    margin-bottom: 0;
  }
}

.panel-title {
  font-size: 15px;
  font-weight: 600;
  margin-bottom: 12px;
}

.bg-colors {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.bg-color-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 2px solid var(--border-color);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: var(--transition);
  position: relative;

  &.active {
    border-color: var(--primary-color);
    box-shadow: 0 0 0 2px var(--primary-light);
  }
}

.check-mark {
  color: #333;
  font-size: 16px;
  font-weight: bold;
}

.original-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: 2px solid var(--border-color);
  
  &.active {
    border-color: var(--primary-color);
    box-shadow: 0 0 0 2px var(--primary-light);
  }
}

.original-text {
  color: #fff;
  font-size: 14px;
  font-weight: bold;
}

.processing-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
  border-radius: 8px;
}

.processing-content {
  text-align: center;
  color: #fff;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 12px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.processing-text {
  font-size: 14px;
  margin: 0;
}

.slider-control {
  display: flex;
  align-items: center;
  gap: 12px;
}

.slider-icon {
  font-size: 16px;
  flex-shrink: 0;
}

.slider-label {
  font-size: 12px;
  color: var(--text-tertiary);
  flex-shrink: 0;
  min-width: 20px;
}

.panel-tip-inline {
  font-size: 12px;
  font-weight: normal;
  color: var(--text-tertiary);
  margin-left: 8px;
}

.slider {
  flex: 1;
  height: 6px;
  -webkit-appearance: none;
  appearance: none;
  background: var(--bg-tertiary);
  border-radius: 3px;
  outline: none;

  &::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: var(--primary-color);
    cursor: pointer;
    box-shadow: var(--shadow-sm);
  }

  &::-moz-range-thumb {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: var(--primary-color);
    cursor: pointer;
    border: none;
    box-shadow: var(--shadow-sm);
  }
}

.scale-value {
  text-align: center;
  font-size: 12px;
  color: var(--text-tertiary);
  margin-top: 8px;
}

.position-controls {
  display: flex;
  gap: 24px;
  flex-wrap: wrap;
}

.position-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.control-label {
  font-size: 13px;
  color: var(--text-secondary);
  width: 40px;
}

.pos-btn {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: var(--bg-secondary);
  border: none;
  font-size: 16px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: var(--transition);

  &:hover {
    background: var(--primary-light);
    color: var(--primary-color);
  }

  &:active {
    transform: scale(0.95);
  }
}

.reset-btn {
  background: var(--warning-color);
  color: #fff;

  &:hover {
    background: #d48806;
    color: #fff;
  }
}

.panel-tip {
  font-size: 12px;
  color: var(--text-tertiary);
  margin-top: 12px;
}

.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 12px 20px;
  background: #fff;
  box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.06);
  display: flex;
  gap: 12px;

  .btn {
    flex: 1;
  }

  .btn-primary {
    flex: 2;
  }
}

.hidden-canvas {
  position: absolute;
  left: -9999px;
  top: -9999px;
  visibility: hidden;
}
</style>
