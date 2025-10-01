<!-- MessageImagePreview.vue -->
<template>
  <div
    class="message-image-preview"
    :class="{ 'sent': isSent, 'received': !isSent }"
  >
    <div class="image-container" :style="containerStyle">
      <!-- 加载状态 -->
      <div
        v-if="isLoading"
        class="loading-overlay"
      >
        <span class="icon-[line-md--loading-loop] animate-spin text-white/80 text-xl" />
      </div>

      <!-- 图片 -->
      <a-image
        :src="props.url"
        :preview="{
          visible: false,
          src: props.url,
          mask: false
        }"
        :fallback="defaultFallback"
        @load="handleImageLoaded"
        @error="handleImageError"
      >
        <template #placeholder>
          <div class="placeholder-overlay">
            <span class="icon-[line-md--loading-loop] animate-spin text-gray-400 text-xl" />
          </div>
        </template>
      </a-image>

      <!-- 错误状态 -->
      <div v-if="hasError" class="error-overlay">
        <span class="icon-[material-symbols--broken-image-outline] text-2xl text-gray-400" />
        <span class="text-sm text-gray-500 mt-2">图片加载失败</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

interface Props {
  url: string
  isSent?: boolean
  maxWidth?: number
  maxHeight?: number
}

const props = withDefaults(defineProps<Props>(), {
  isSent: false,
  maxWidth: 260,
  maxHeight: 260
})

// 内置的默认错误图片（1x1像素的透明图片）
const defaultFallback = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='

// 状态
const isLoading = ref(true)
const hasError = ref(false)
const naturalWidth = ref(0)
const naturalHeight = ref(0)

// 预加载图片获取原始尺寸
const preloadImage = () => {
  const img = new Image()
  img.src = props.url

  img.onload = () => {
    naturalWidth.value = img.naturalWidth
    naturalHeight.value = img.naturalHeight
    calculateDimensions()
  }

  img.onerror = () => {
    hasError.value = true
    isLoading.value = false
  }
}

// 计算容器样式
const containerStyle = computed(() => {
  if (!naturalWidth.value || !naturalHeight.value) {
    return {
      width: `${props.maxWidth}px`,
      height: `${Math.min(props.maxWidth, props.maxHeight)}px`,
      maxWidth: '100%'
    }
  }

  const aspectRatio = naturalWidth.value / naturalHeight.value
  let width = props.maxWidth
  let height = width / aspectRatio

  // 如果高度超过最大高度，则按最大高度计算
  if (height > props.maxHeight) {
    height = props.maxHeight
    width = height * aspectRatio
  }

  // 如果宽度小于最小宽度，则按最小宽度计算
  const minWidth = 120
  if (width < minWidth) {
    width = minWidth
    height = width / aspectRatio
  }

  return {
    width: `${width}px`,
    height: `${height}px`,
    maxWidth: '100%'
  }
})

// 图片加载完成
const handleImageLoaded = () => {
  isLoading.value = false
  hasError.value = false
}

// 图片加载错误
const handleImageError = () => {
  hasError.value = true
  isLoading.value = false
}

// 计算图片尺寸
const calculateDimensions = () => {
  if (!naturalWidth.value || !naturalHeight.value) return

  const aspectRatio = naturalWidth.value / naturalHeight.value
  const maxAspectRatio = props.maxWidth / props.maxHeight

  if (aspectRatio > maxAspectRatio) {
    // 宽度优先
    containerStyle.value.width = `${props.maxWidth}px`
    containerStyle.value.height = `${props.maxWidth / aspectRatio}px`
  } else {
    // 高度优先
    containerStyle.value.height = `${props.maxHeight}px`
    containerStyle.value.width = `${props.maxHeight * aspectRatio}px`
  }
}

// 初始化
preloadImage()
</script>

<style scoped>
.message-image-preview {
  display: inline-block;
  border-radius: 8px;
  overflow: hidden;
  position: relative;
}

.sent {
  background: #dcf8c6;
}

.received {
  background: #fff;
}

.image-container {
  position: relative;
  overflow: hidden;
  border-radius: 8px;
  background: #f0f2f5;
}

.image-container :deep(img) {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.loading-overlay,
.placeholder-overlay,
.error-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.03);
}

.error-overlay {
  background: #f8f9fa;
}

/* Ant Design Image 组件自定义样式 */
:deep(.ant-image) {
  width: 100%;
  height: 100%;
  display: block;
}

:deep(.ant-image-mask) {
  border-radius: 8px;
}

:deep(.ant-image-mask-info) {
  display: none;
}

/* 添加加载动画 */
@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.animate-spin {
  animation: spin 1s linear infinite;
}
</style>
