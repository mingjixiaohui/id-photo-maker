<template>
  <div class="size-select-page">
    <header class="page-header">
      <button class="back-btn" @click="goBack">
        ← 返回
      </button>
      <h1>选择尺寸</h1>
      <div class="placeholder"></div>
    </header>

    <div class="search-bar">
      <div class="search-input-wrap">
        <span class="search-icon">🔍</span>
        <input
          type="text"
          v-model="searchKeyword"
          placeholder="搜索尺寸名称或用途"
          class="search-input"
        />
      </div>
    </div>

    <div class="category-tabs">
      <button
        v-for="cat in categoryList"
        :key="cat.id"
        class="tab-btn"
        :class="{ active: activeCategory === cat.id }"
        @click="activeCategory = cat.id"
      >
        {{ cat.name }}
      </button>
    </div>

    <div class="size-list">
      <div
        v-for="size in filteredSizes"
        :key="size.id"
        class="size-item"
        :class="{ selected: selectedSize?.id === size.id }"
        @click="selectSize(size)"
      >
        <div class="size-preview" :style="{ aspectRatio: size.widthPx / size.heightPx }">
          <span class="preview-icon">📷</span>
        </div>
        <div class="size-details">
          <h3 class="size-name">
            {{ size.name }}
            <span v-if="size.hot" class="hot-tag">热门</span>
          </h3>
          <p class="size-spec">{{ size.widthPx }} × {{ size.heightPx }}px</p>
          <p class="size-spec">{{ size.widthMm }} × {{ size.heightMm }}mm</p>
          <p class="size-scenes">适用：{{ size.scenes.join('、') }}</p>
        </div>
        <div class="size-action">
          <div v-if="selectedSize?.id === size.id" class="selected-mark">✓</div>
        </div>
      </div>

      <div v-if="filteredSizes.length === 0" class="empty-state">
        <span class="empty-icon">📭</span>
        <p>没有找到匹配的尺寸</p>
      </div>
    </div>

    <div class="custom-size-section">
      <h3 class="section-title">自定义尺寸</h3>
      <div class="custom-size-form">
        <div class="form-item">
          <label>宽度 (像素)</label>
          <input
            type="number"
            v-model.number="customWidth"
            placeholder="请输入宽度"
            min="10"
            max="2000"
          />
        </div>
        <div class="form-item">
          <label>高度 (像素)</label>
          <input
            type="number"
            v-model.number="customHeight"
            placeholder="请输入高度"
            min="10"
            max="2000"
          />
        </div>
      </div>
      <button
        class="btn btn-default btn-block"
        :disabled="!canUseCustom"
        @click="useCustomSize"
      >
        使用自定义尺寸
      </button>
    </div>

    <div class="bottom-bar">
      <button
        class="btn btn-primary btn-block btn-lg"
        :disabled="!selectedSize"
        @click="confirmSize"
      >
        下一步：上传照片
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { sizeList, categoryList } from '@/data/sizes.js'

const router = useRouter()
const searchKeyword = ref('')
const activeCategory = ref('all')
const selectedSize = ref(null)
const customWidth = ref('')
const customHeight = ref('')

const filteredSizes = computed(() => {
  let result = sizeList

  if (activeCategory.value !== 'all') {
    result = result.filter(s => s.category.includes(activeCategory.value))
  }

  if (searchKeyword.value.trim()) {
    const kw = searchKeyword.value.toLowerCase().trim()
    result = result.filter(s => {
      const nameMatch = s.name.toLowerCase().includes(kw)
      const scenesMatch = s.scenes.some(scene => scene.toLowerCase().includes(kw))
      const categoryMatch = s.category.some(cat => cat.toLowerCase().includes(kw))
      const idMatch = s.id.toLowerCase().includes(kw)
      const sizeMatch = 
        s.widthPx.toString().includes(kw) ||
        s.heightPx.toString().includes(kw) ||
        s.widthMm.toString().includes(kw) ||
        s.heightMm.toString().includes(kw)
      return nameMatch || scenesMatch || categoryMatch || idMatch || sizeMatch
    })

    result.sort((a, b) => {
      const aNameMatch = a.name.toLowerCase().includes(kw) ? 1 : 0
      const bNameMatch = b.name.toLowerCase().includes(kw) ? 1 : 0
      if (aNameMatch !== bNameMatch) return bNameMatch - aNameMatch
      const aSceneMatch = a.scenes.some(s => s.toLowerCase().includes(kw)) ? 1 : 0
      const bSceneMatch = b.scenes.some(s => s.toLowerCase().includes(kw)) ? 1 : 0
      return bSceneMatch - aSceneMatch
    })
  }

  return result
})

const canUseCustom = computed(() => {
  return customWidth.value > 0 && customHeight.value > 0
})

function goBack() {
  router.back()
}

function selectSize(size) {
  selectedSize.value = size
}

function useCustomSize() {
  if (!canUseCustom.value) return

  selectedSize.value = {
    id: 'custom',
    name: '自定义尺寸',
    widthPx: customWidth.value,
    heightPx: customHeight.value,
    widthMm: Math.round(customWidth.value / 2.54 * 10) / 10,
    heightMm: Math.round(customHeight.value / 2.54 * 10) / 10,
    category: ['自定义'],
    scenes: ['自定义尺寸'],
    isCustom: true
  }
}

function confirmSize() {
  if (!selectedSize.value) return

  localStorage.setItem('selectedSize', JSON.stringify(selectedSize.value))
  router.push('/upload')
}
</script>

<style lang="scss" scoped>
.size-select-page {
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

.search-bar {
  padding: 16px 20px;
  background: #fff;
}

.search-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
  background: var(--bg-secondary);
  border-radius: 24px;
  padding: 0 16px;
}

.search-icon {
  font-size: 16px;
  margin-right: 8px;
}

.search-input {
  flex: 1;
  height: 40px;
  background: transparent;
  border: none;
  outline: none;
  font-size: 14px;
}

.category-tabs {
  display: flex;
  gap: 8px;
  padding: 12px 20px;
  background: #fff;
  border-top: 1px solid var(--border-color);
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;

  &::-webkit-scrollbar {
    display: none;
  }
}

.tab-btn {
  flex-shrink: 0;
  padding: 8px 16px;
  border-radius: 20px;
  background: var(--bg-secondary);
  border: none;
  font-size: 14px;
  color: var(--text-secondary);
  cursor: pointer;
  transition: var(--transition);

  &.active {
    background: var(--primary-color);
    color: #fff;
  }
}

.size-list {
  padding: 16px 20px;
}

.size-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: #fff;
  border-radius: var(--border-radius-lg);
  margin-bottom: 12px;
  cursor: pointer;
  transition: var(--transition);
  border: 2px solid transparent;

  &:hover {
    box-shadow: var(--shadow-sm);
  }

  &.selected {
    border-color: var(--primary-color);
    background: var(--primary-light);
  }
}

.size-preview {
  width: 50px;
  background: linear-gradient(135deg, #e8f0ff, #f0e8ff);
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.preview-icon {
  font-size: 20px;
}

.size-details {
  flex: 1;
  min-width: 0;
}

.size-name {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 4px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.hot-tag {
  font-size: 11px;
  padding: 2px 6px;
  background: #ff4d4f;
  color: #fff;
  border-radius: 4px;
  font-weight: normal;
}

.size-spec {
  font-size: 13px;
  color: var(--text-secondary);
  margin-bottom: 2px;
}

.size-scenes {
  font-size: 12px;
  color: var(--text-tertiary);
  margin-top: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.size-action {
  flex-shrink: 0;
}

.selected-mark {
  width: 24px;
  height: 24px;
  background: var(--primary-color);
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: var(--text-tertiary);
}

.empty-icon {
  font-size: 48px;
  display: block;
  margin-bottom: 16px;
}

.custom-size-section {
  margin: 20px;
  padding: 20px;
  background: #fff;
  border-radius: var(--border-radius-lg);
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 16px;
}

.custom-size-form {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.form-item {
  flex: 1;

  label {
    display: block;
    font-size: 13px;
    color: var(--text-secondary);
    margin-bottom: 6px;
  }

  input {
    width: 100%;
    height: 40px;
    padding: 0 12px;
    border: 1px solid var(--border-color);
    border-radius: var(--border-radius);
    font-size: 14px;
    transition: var(--transition);

    &:focus {
      border-color: var(--primary-color);
    }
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
</style>
