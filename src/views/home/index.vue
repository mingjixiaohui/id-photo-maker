<template>
  <div class="home-page">
    <header class="header">
      <div class="header-content">
        <div class="logo">
          <span class="logo-icon">📷</span>
          <span class="logo-text">最美证件照</span>
        </div>
        <nav class="nav">
          <a href="#features">功能特点</a>
          <a href="#sizes">尺寸规格</a>
          <a href="#how">使用方法</a>
        </nav>
      </div>
    </header>

    <section class="hero">
      <div class="container">
        <div class="hero-content">
          <h1 class="hero-title">
            <span class="highlight">AI智能</span>证件照制作
          </h1>
          <p class="hero-subtitle">
            不用去照相馆，3分钟生成专业证件照
          </p>
          <div class="hero-features">
            <div class="hero-feature">
              <span class="feature-icon">⚡</span>
              <span>快速生成</span>
            </div>
            <div class="hero-feature">
              <span class="feature-icon">🎯</span>
              <span>精准规格</span>
            </div>
            <div class="hero-feature">
              <span class="feature-icon">🎨</span>
              <span>智能美颜</span>
            </div>
            <div class="hero-feature">
              <span class="feature-icon">🆓</span>
              <span>完全免费</span>
            </div>
          </div>
          <button class="btn btn-primary btn-lg start-btn" @click="startMake">
            立即制作
          </button>
        </div>
        <div class="hero-image">
          <div class="photo-preview">
            <div class="photo-frame">
              <img :src="examplePhoto" alt="示例证件照" class="photo-placeholder-img">
            </div>
            <div class="photo-decoration"></div>
          </div>
        </div>
      </div>
    </section>

    <section id="features" class="features">
      <div class="container">
        <h2 class="section-title">为什么选择我们</h2>
        <div class="features-grid">
          <div class="feature-card">
            <div class="feature-icon-wrap icon-1">
              <span>🚀</span>
            </div>
            <h3>极速出片</h3>
            <p>AI智能处理，3分钟即可生成专业证件照，省时省力</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon-wrap icon-2">
              <span>📐</span>
            </div>
            <h3>规格齐全</h3>
            <p>支持一寸、二寸、签证、考试等100+证件照尺寸规格</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon-wrap icon-3">
              <span>🎨</span>
            </div>
            <h3>智能抠图</h3>
            <p>AI自动识别人像，精准抠图，边缘自然过渡</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon-wrap icon-4">
              <span>🌈</span>
            </div>
            <h3>背景随心换</h3>
            <p>白、蓝、红等多种底色任选，满足不同场景需求</p>
          </div>
        </div>
      </div>
    </section>

    <section id="sizes" class="hot-sizes">
      <div class="container">
        <h2 class="section-title">热门尺寸</h2>
        <p class="section-subtitle">选择常用尺寸，快速开始制作</p>
        <div class="sizes-grid">
          <div
            v-for="size in hotSizes"
            :key="size.id"
            class="size-card"
            @click="selectSize(size)"
          >
            <div class="size-preview" :style="{ aspectRatio: size.widthPx / size.heightPx }">
              <span class="size-preview-icon">📷</span>
            </div>
            <div class="size-info">
              <h4>{{ size.name }}</h4>
              <p>{{ size.widthPx }} × {{ size.heightPx }}px</p>
            </div>
          </div>
        </div>
        <div class="text-center mt-30">
          <button class="btn btn-default btn-lg" @click="goToSizeSelect">
            查看更多尺寸 →
          </button>
        </div>
      </div>
    </section>

    <section id="how" class="how-it-works">
      <div class="container">
        <h2 class="section-title">如何使用</h2>
        <p class="section-subtitle">简单三步，轻松制作证件照</p>
        <div class="steps">
          <div class="step">
            <div class="step-number">1</div>
            <div class="step-icon">📐</div>
            <h3>选择尺寸</h3>
            <p>从100+种规格中选择你需要的证件照尺寸</p>
          </div>
          <div class="step-arrow">→</div>
          <div class="step">
            <div class="step-number">2</div>
            <div class="step-icon">📸</div>
            <h3>上传照片</h3>
            <p>上传一张自拍或已有照片，支持各种角度</p>
          </div>
          <div class="step-arrow">→</div>
          <div class="step">
            <div class="step-number">3</div>
            <div class="step-icon">✨</div>
            <h3>生成下载</h3>
            <p>AI智能处理，一键生成专业证件照并下载</p>
          </div>
        </div>
      </div>
    </section>

    <section class="cta">
      <div class="container">
        <div class="cta-content">
          <h2>准备好了吗？</h2>
          <p>现在就开始制作你的专属证件照</p>
          <button class="btn btn-primary btn-lg" @click="startMake">
            立即开始制作
          </button>
        </div>
      </div>
    </section>

    <footer class="footer">
      <div class="container">
        <p>© 2026 最美证件照 - 智能证件照制作工具</p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { sizeList } from '@/data/sizes.js'

const router = useRouter()

const examplePhoto = new URL('@/assets/examples/example2-blue.png', import.meta.url).href

const hotSizes = computed(() => {
  return sizeList.filter(s => s.hot).slice(0, 6)
})

function startMake() {
  router.push('/size-select')
}

function goToSizeSelect() {
  router.push('/size-select')
}

function selectSize(size) {
  localStorage.setItem('selectedSize', JSON.stringify(size))
  router.push('/upload')
}
</script>

<style lang="scss" scoped>
.home-page {
  min-height: 100vh;
  background: var(--bg-secondary);
}

.header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  z-index: 100;
  box-shadow: var(--shadow-sm);
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
}

.logo-icon {
  font-size: 24px;
}

.nav {
  display: flex;
  gap: 32px;

  a {
    color: var(--text-secondary);
    font-size: 14px;
    transition: var(--transition);

    &:hover {
      color: var(--primary-color);
    }
  }
}

.hero {
  padding: 120px 0 80px;
  background: linear-gradient(135deg, #e8f0ff 0%, #f5f0ff 100%);
}

.hero .container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 60px;
}

.hero-content {
  flex: 1;
  max-width: 560px;
}

.hero-title {
  font-size: 48px;
  font-weight: 700;
  line-height: 1.2;
  margin-bottom: 20px;
  color: var(--text-primary);
}

.highlight {
  background: linear-gradient(135deg, #4a7dff, #8b5cf6);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero-subtitle {
  font-size: 20px;
  color: var(--text-secondary);
  margin-bottom: 32px;
}

.hero-features {
  display: flex;
  gap: 24px;
  margin-bottom: 40px;
  flex-wrap: wrap;
}

.hero-feature {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: var(--text-secondary);
}

.feature-icon {
  font-size: 20px;
}

.start-btn {
  padding: 16px 48px;
  font-size: 18px;
  border-radius: 50px;
  box-shadow: 0 4px 20px rgba(74, 125, 255, 0.4);
}

.hero-image {
  flex: 1;
  display: flex;
  justify-content: center;
}

.photo-preview {
  position: relative;
}

.photo-frame {
  width: 280px;
  background: #fff;
  padding: 16px;
  border-radius: 16px;
  box-shadow: var(--shadow-lg);
  position: relative;
  z-index: 2;
}

.photo-placeholder-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 8px;
  display: block;
}

.photo-decoration {
  position: absolute;
  width: 280px;
  aspect-ratio: 295/413;
  background: linear-gradient(135deg, #4a7dff, #8b5cf6);
  border-radius: 16px;
  top: 20px;
  left: 20px;
  z-index: 1;
  opacity: 0.3;
}

.section-title {
  text-align: center;
  font-size: 32px;
  font-weight: 600;
  margin-bottom: 12px;
  color: var(--text-primary);
}

.section-subtitle {
  text-align: center;
  color: var(--text-secondary);
  margin-bottom: 48px;
  font-size: 16px;
}

.features {
  padding: 80px 0;
  background: #fff;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
}

.feature-card {
  text-align: center;
  padding: 32px 24px;
  border-radius: var(--border-radius-lg);
  background: var(--bg-secondary);
  transition: var(--transition);

  &:hover {
    transform: translateY(-4px);
    box-shadow: var(--shadow-md);
  }
}

.feature-icon-wrap {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  margin: 0 auto 20px;

  &.icon-1 { background: #e8f0ff; }
  &.icon-2 { background: #e6f7ee; }
  &.icon-3 { background: #fff0e6; }
  &.icon-4 { background: #f0e6ff; }
}

.feature-card h3 {
  font-size: 18px;
  margin-bottom: 12px;
  color: var(--text-primary);
}

.feature-card p {
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.6;
}

.hot-sizes {
  padding: 80px 0;
  background: var(--bg-secondary);
}

.sizes-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.size-card {
  background: #fff;
  border-radius: var(--border-radius-lg);
  padding: 20px;
  cursor: pointer;
  transition: var(--transition);
  display: flex;
  align-items: center;
  gap: 16px;

  &:hover {
    transform: translateY(-2px);
    box-shadow: var(--shadow-md);
  }
}

.size-preview {
  width: 60px;
  background: linear-gradient(135deg, #e8f0ff, #f0e8ff);
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.size-preview-icon {
  font-size: 24px;
}

.size-info h4 {
  font-size: 16px;
  margin-bottom: 4px;
  color: var(--text-primary);
}

.size-info p {
  font-size: 13px;
  color: var(--text-tertiary);
}

.how-it-works {
  padding: 80px 0;
  background: #fff;
}

.steps {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 24px;
}

.step {
  text-align: center;
  padding: 32px;
  background: var(--bg-secondary);
  border-radius: var(--border-radius-lg);
  flex: 1;
  max-width: 280px;
  position: relative;
}

.step-number {
  position: absolute;
  top: -12px;
  left: 50%;
  transform: translateX(-50%);
  width: 28px;
  height: 28px;
  background: var(--primary-color);
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
}

.step-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.step h3 {
  font-size: 18px;
  margin-bottom: 8px;
  color: var(--text-primary);
}

.step p {
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.6;
}

.step-arrow {
  font-size: 24px;
  color: var(--primary-color);
  flex-shrink: 0;
}

.cta {
  padding: 80px 0;
  background: linear-gradient(135deg, #4a7dff 0%, #8b5cf6 100%);
}

.cta-content {
  text-align: center;
  color: #fff;
}

.cta-content h2 {
  font-size: 32px;
  margin-bottom: 12px;
}

.cta-content p {
  font-size: 16px;
  margin-bottom: 32px;
  opacity: 0.9;
}

.cta .btn-primary {
  background: #fff;
  color: var(--primary-color);

  &:hover {
    background: #f0f0f0;
  }
}

.footer {
  padding: 32px 0;
  background: #1a1a1a;
  text-align: center;
}

.footer p {
  color: #999;
  font-size: 14px;
}

@media (max-width: 768px) {
  .header-content {
    padding: 0 16px;
  }

  .nav {
    display: none;
  }

  .hero {
    padding: 100px 0 60px;
  }

  .hero .container {
    flex-direction: column-reverse;
    text-align: center;
    gap: 40px;
  }

  .hero-title {
    font-size: 32px;
  }

  .hero-subtitle {
    font-size: 16px;
  }

  .hero-features {
    justify-content: center;
    gap: 16px;
  }

  .photo-frame {
    width: 220px;
  }

  .photo-decoration {
    width: 220px;
  }

  .section-title {
    font-size: 24px;
  }

  .features-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
  }

  .sizes-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }

  .steps {
    flex-direction: column;
  }

  .step-arrow {
    transform: rotate(90deg);
  }

  .feature-card {
    padding: 20px 16px;
  }
}
</style>
