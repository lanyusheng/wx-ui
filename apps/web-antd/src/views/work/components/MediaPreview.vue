<template>
  <div v-if="show" class="media-preview" @click="close">
    <div class="preview-content" @click.stop>
      <!-- 图片预览 -->
      <img v-if="type === 'image'" 
           :src="url" 
           :alt="title"
           class="preview-image">
      
      <!-- 视频预览 -->
      <video v-else-if="type === 'video'"
             :src="url"
             :poster="poster"
             controls
             class="preview-video">
        您的浏览器不支持视频播放
      </video>
      
      <div class="preview-header">
        <h3>{{ title }}</h3>
        <div class="preview-actions">
          <button @click="download" title="下载">
            <i class="fas fa-download"></i>
          </button>
          <button @click="close" title="关闭">
            <i class="fas fa-times"></i>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{
  show: boolean
  type: 'image' | 'video'
  url: string
  title: string
  poster?: string
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'download'): void
}>()

const close = () => {
  emit('close')
}

const download = () => {
  emit('download')
}
</script>

<style scoped>
.media-preview {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.preview-content {
  position: relative;
  max-width: 90vw;
  max-height: 90vh;
}

.preview-image,
.preview-video {
  max-width: 100%;
  max-height: 90vh;
  object-fit: contain;
}

.preview-header {
  position: absolute;
  top: -40px;
  left: 0;
  right: 0;
  height: 40px;
  background: rgba(0, 0, 0, 0.5);
  color: white;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 15px;
}

.preview-actions {
  display: flex;
  gap: 10px;
}

.preview-actions button {
  background: none;
  border: none;
  color: white;
  cursor: pointer;
  padding: 5px;
  font-size: 16px;
}

.preview-actions button:hover {
  color: #007AFF;
}
</style> 