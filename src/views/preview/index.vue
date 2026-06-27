<template>
  <div class="preview-page">
    <header class="page-header">
      <button class="back-btn" @click="goBack">← 返回编辑</button>
      <h1>证件照预览</h1>
      <div class="placeholder"></div>
    </header>

    <div class="preview-main">
      <div class="result-section">
        <div class="result-frame" :style="{ aspectRatio: selectedSize.widthPx / selectedSize.heightPx }">
          <img :src="resultImage" alt="证件照预览" class="result-image" />
        </div>
        <div class="result-info">
          <h3 class="size-name">{{ selectedSize.name }}</h3>
          <p class="size-spec">{{ selectedSize.widthPx }} × {{ selectedSize.heightPx }} 像素</p>
          <p class="size-spec">{{ selectedSize.widthMm }} × {{ selectedSize.heightMm }} 毫米</p>
        </div>
      </div>

      <div class="print-section">
        <h3 class="section-title">
          <span>🖨️</span> 排版打印
          <span class="badge">6寸相纸</span>
        </h3>
        <div class="print-preview" @click="showPrintPreview">
          <div class="print-paper">
            <div class="print-grid">
              <div
                v-for="i in printCount"
                :key="i"
                class="print-photo"
                :style="{ aspectRatio: selectedSize.widthPx / selectedSize.heightPx }"
              >
                <img :src="resultImage" alt="" />
              </div>
            </div>
          </div>
          <span class="preview-text">点击预览排版效果</span>
        </div>
      </div>

      <div class="tips-section">
        <h3 class="section-title">
          <span>💡</span> 温馨提示
        </h3>
        <ul class="tips-list">
          <li>建议使用高清打印机打印，效果更佳</li>
          <li>打印时请选择"实际尺寸"或"100%"缩放</li>
          <li>相纸推荐使用光面相纸</li>
          <li>电子照可直接用于在线报名等场景</li>
        </ul>
      </div>
    </div>

    <div class="bottom-bar">
      <button class="btn btn-default" @click="goBack">
        重新编辑
      </button>
      <button class="btn btn-default" @click="printSingleImage">
        🖨️ 打印单张
      </button>
      <button class="btn btn-primary btn-lg" @click="downloadImage">
        📥 下载证件照
      </button>
    </div>

    <div v-if="showPrintModal" class="modal-overlay" @click.self="showPrintModal = false">
      <div class="print-modal">
        <div class="modal-header">
          <h3>排版打印预览</h3>
          <button class="close-btn" @click="showPrintModal = false">×</button>
        </div>
        <div class="modal-body">
          <div class="print-paper-large">
            <div class="print-grid-large">
              <div
                v-for="i in printCount"
                :key="i"
                class="print-photo-large"
                :style="{ aspectRatio: selectedSize.widthPx / selectedSize.heightPx }"
              >
                <img :src="resultImage" alt="" />
              </div>
            </div>
            <div class="paper-label">6寸相纸 (152mm × 102mm)</div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-default" @click="showPrintModal = false">关闭</button>
          <button class="btn btn-default" @click="printImage">🖨️ 直接打印</button>
          <button class="btn btn-primary" @click="downloadPrintImage">下载排版图</button>
        </div>
      </div>
    </div>

    <canvas ref="printCanvas" class="hidden-canvas"></canvas>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { downloadImage as downloadImgUtil, loadImage } from '@/utils/imageProcessor.js'

const router = useRouter()
const resultImage = ref('')
const selectedSize = ref({ name: '一寸', widthPx: 295, heightPx: 413, widthMm: 25, heightMm: 35 })
const showPrintModal = ref(false)
const printCanvas = ref(null)

const printCount = computed(() => {
  const paperWidthMm = 152
  const paperHeightMm = 102
  const photoWidthMm = selectedSize.value.widthMm
  const photoHeightMm = selectedSize.value.heightMm

  const cols = Math.floor(paperWidthMm / (photoWidthMm + 2))
  const rows = Math.floor(paperHeightMm / (photoHeightMm + 2))

  return Math.max(1, cols * rows)
})

onMounted(() => {
  const sizeData = localStorage.getItem('selectedSize')
  if (sizeData) {
    selectedSize.value = JSON.parse(sizeData)
  }

  const imgData = localStorage.getItem('resultImage')
  if (!imgData) {
    router.replace('/editor')
    return
  }
  resultImage.value = imgData
})

function goBack() {
  router.back()
}

function downloadImage() {
  if (!resultImage.value) return

  const filename = `最美证件照_${selectedSize.value.name}_${selectedSize.value.widthPx}x${selectedSize.value.heightPx}.jpg`
  downloadImgUtil(resultImage.value, filename)
}

function printSingleImage() {
  if (!resultImage.value) return

  const printWindow = window.open('', '_blank')
  if (!printWindow) {
    alert('请允许弹出窗口以进行打印')
    return
  }
  
  const widthMm = selectedSize.value.widthMm
  const heightMm = selectedSize.value.heightMm
  const widthIn = (widthMm / 25.4).toFixed(2)
  const heightIn = (heightMm / 25.4).toFixed(2)
  const scriptContent = `
    window.onload = function() {
      setTimeout(function() {
        window.print();
      }, 800);
    };
  `
  
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>证件照打印 - ${selectedSize.value.name}</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 100vh;
          background: #f0f0f0;
        }
        .print-container {
          text-align: center;
          padding: 20px;
        }
        .print-image {
          max-width: 300px;
          height: auto;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }
        .print-info {
          margin-top: 20px;
          font-family: Arial, sans-serif;
          color: #666;
          font-size: 14px;
        }
        .print-btn {
          margin-top: 16px;
          padding: 10px 24px;
          background: #1890ff;
          color: #fff;
          border: none;
          border-radius: 6px;
          font-size: 14px;
          cursor: pointer;
        }
        .print-btn:hover {
          background: #40a9ff;
        }
        @media print {
          body {
            background: #fff;
            padding: 0;
            margin: 0;
          }
          .print-container {
            width: 100%;
            padding: 0;
          }
          .print-image {
            width: ${widthIn}in;
            max-width: none;
            box-shadow: none;
          }
          .print-info, .print-btn {
            display: none;
          }
          @page {
            size: auto;
            margin: 10mm;
          }
        }
      </style>
    </head>
    <body>
      <div class="print-container">
        <img src="${resultImage.value}" class="print-image" alt="证件照" />
        <p class="print-info">${selectedSize.value.name} - ${widthMm}×${heightMm}毫米</p>
        <p class="print-info">请确保打印时缩放设置为 100% 或实际尺寸</p>
        <button class="print-btn" onclick="window.print()">点击打印</button>
      </div>
      <sc` + `ript>${scriptContent}</sc` + `ript>
    </body>
    </html>
  `)
  
  printWindow.document.close()
}

function showPrintPreview() {
  showPrintModal.value = true
}

async function generatePrintImage() {
  if (!resultImage.value) return null

  const img = await loadImage(resultImage.value)
  const canvas = printCanvas.value
  const ctx = canvas.getContext('2d')

  const paperWidthPx = 1795
  const paperHeightPx = 1205

  canvas.width = paperWidthPx
  canvas.height = paperHeightPx

  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, paperWidthPx, paperHeightPx)

  const photoWidthMm = selectedSize.value.widthMm
  const photoHeightMm = selectedSize.value.heightMm
  const dpi = 300
  const mmToPx = dpi / 25.4

  const photoWidthPx = Math.round(photoWidthMm * mmToPx)
  const photoHeightPx = Math.round(photoHeightMm * mmToPx)

  const gapPx = Math.round(2 * mmToPx)

  const cols = Math.floor(paperWidthPx / (photoWidthPx + gapPx))
  const rows = Math.floor(paperHeightPx / (photoHeightPx + gapPx))

  const totalWidth = cols * photoWidthPx + (cols - 1) * gapPx
  const totalHeight = rows * photoHeightPx + (rows - 1) * gapPx

  const startX = (paperWidthPx - totalWidth) / 2
  const startY = (paperHeightPx - totalHeight) / 2

  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = startX + col * (photoWidthPx + gapPx)
      const y = startY + row * (photoHeightPx + gapPx)
      ctx.drawImage(img, x, y, photoWidthPx, photoHeightPx)
    }
  }

  return canvas.toDataURL('image/jpeg', 0.98)
}

async function downloadPrintImage() {
  if (!resultImage.value) return

  try {
    const dataURL = await generatePrintImage()
    if (!dataURL) return
    
    const filename = `证件照排版_${selectedSize.value.name}_6寸.jpg`
    downloadImgUtil(dataURL, filename)
  } catch (err) {
    console.error('生成排版图失败:', err)
    alert('生成排版图失败，请重试')
  }
}

async function printImage() {
  if (!resultImage.value) return

  try {
    const dataURL = await generatePrintImage()
    if (!dataURL) return

    const printWindow = window.open('', '_blank')
    if (!printWindow) {
      alert('请允许弹出窗口以进行打印')
      return
    }
    
    const scriptContent = `
      window.onload = function() {
        setTimeout(function() {
          window.print();
        }, 800);
      };
    `
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>证件照打印 - ${selectedSize.value.name}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body {
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            background: #f0f0f0;
          }
          .print-container {
            text-align: center;
            padding: 20px;
          }
          .print-image {
            max-width: 100%;
            height: auto;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
          }
          .print-info {
            margin-top: 20px;
            font-family: Arial, sans-serif;
            color: #666;
            font-size: 14px;
          }
          .print-btn {
            margin-top: 16px;
            padding: 10px 24px;
            background: #1890ff;
            color: #fff;
            border: none;
            border-radius: 6px;
            font-size: 14px;
            cursor: pointer;
          }
          .print-btn:hover {
            background: #40a9ff;
          }
          @media print {
            body {
              background: #fff;
              padding: 0;
              margin: 0;
            }
            .print-container {
              width: 100%;
              padding: 0;
            }
            .print-image {
              width: 100%;
              max-width: none;
              box-shadow: none;
            }
            .print-info, .print-btn {
              display: none;
            }
            @page {
              size: 6in 4in;
              margin: 0;
            }
          }
        </style>
      </head>
      <body>
        <div class="print-container">
          <img src="${dataURL}" class="print-image" alt="证件照排版" />
          <p class="print-info">请在打印设置中选择：纸张尺寸 6寸 (152×102mm)，缩放 100%</p>
          <button class="print-btn" onclick="window.print()">点击打印</button>
        </div>
        <sc` + `ript>${scriptContent}</sc` + `ript>
      </body>
      </html>
    `)
    
    printWindow.document.close()
  } catch (err) {
    console.error('打印失败:', err)
    alert('打印失败，请重试')
  }
}
</script>

<style lang="scss" scoped>
.preview-page {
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
  width: 80px;
}

.preview-main {
  padding: 20px;
}

.result-section {
  background: #fff;
  border-radius: var(--border-radius-lg);
  padding: 24px;
  text-align: center;
  margin-bottom: 20px;
}

.result-frame {
  max-width: 240px;
  margin: 0 auto 20px;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: var(--shadow-md);
}

.result-image {
  display: block;
  width: 100%;
  height: auto;
}

.result-info {
  .size-name {
    font-size: 18px;
    font-weight: 600;
    margin-bottom: 8px;
  }

  .size-spec {
    font-size: 13px;
    color: var(--text-secondary);
    margin-bottom: 4px;
  }
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.badge {
  font-size: 11px;
  padding: 2px 8px;
  background: var(--primary-light);
  color: var(--primary-color);
  border-radius: 10px;
  font-weight: normal;
}

.print-section {
  background: #fff;
  border-radius: var(--border-radius-lg);
  padding: 20px;
  margin-bottom: 20px;
}

.print-preview {
  text-align: center;
  cursor: pointer;
  transition: var(--transition);

  &:hover {
    opacity: 0.9;
  }
}

.print-paper {
  background: #fff;
  border: 1px solid var(--border-color);
  border-radius: 4px;
  padding: 12px;
  max-width: 280px;
  margin: 0 auto 12px;
}

.print-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
}

.print-photo {
  border-radius: 2px;
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.preview-text {
  font-size: 13px;
  color: var(--primary-color);
}

.tips-section {
  background: #fff;
  border-radius: var(--border-radius-lg);
  padding: 20px;
}

.tips-list {
  padding-left: 0;
}

.tips-list li {
  font-size: 13px;
  color: var(--text-secondary);
  padding: 8px 0;
  padding-left: 20px;
  position: relative;

  &::before {
    content: '•';
    position: absolute;
    left: 4px;
    color: var(--primary-color);
    font-weight: bold;
  }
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

.modal-overlay {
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
  padding: 20px;
}

.print-modal {
  background: #fff;
  border-radius: var(--border-radius-lg);
  width: 100%;
  max-width: 500px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
}

.modal-header {
  padding: 16px 20px;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: space-between;

  h3 {
    font-size: 16px;
    font-weight: 600;
  }
}

.close-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: var(--bg-secondary);
  border-radius: 50%;
  font-size: 20px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-body {
  flex: 1;
  padding: 20px;
  overflow: auto;
}

.print-paper-large {
  background: #fff;
  border: 1px solid var(--border-color);
  border-radius: 4px;
  padding: 20px;
}

.print-grid-large {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.print-photo-large {
  border-radius: 2px;
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.paper-label {
  text-align: center;
  font-size: 12px;
  color: var(--text-tertiary);
  margin-top: 12px;
}

.modal-footer {
  padding: 16px 20px;
  border-top: 1px solid var(--border-color);
  display: flex;
  gap: 12px;

  .btn {
    flex: 1;
  }
}

.hidden-canvas {
  position: absolute;
  left: -9999px;
  top: -9999px;
  visibility: hidden;
}
</style>
