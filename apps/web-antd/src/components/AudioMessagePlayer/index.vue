<!-- AudioMessagePlayer.vue -->
<template>
  <div
    class="audio-message relative px-3 py-2 rounded-lg flex items-center gap-3"
    :class="{ 'sent': isSent, 'received': !isSent }"
  >
    <!-- 播放/暂停按钮 -->
    <button
      class="play-button flex-shrink-0"
      @click="togglePlay"
      :disabled="isLoading"
    >
      <span
        :class="[
          isPlaying ? 'icon-[material-symbols--pause-rounded]' : 'icon-[material-symbols--play-arrow-rounded]',
          isLoading ? 'opacity-50' : ''
        ]"
        class="text-xl"
      ></span>
    </button>

    <!-- 波形动画容器 -->
    <div
      class="wave-container relative flex-grow cursor-pointer"
      @click="seek"
    >
      <!-- 静态波形 -->
      <div class="wave-static" :class="{ 'hidden': isPlaying }">
        <div v-for="n in 27" :key="`static-${n}`" class="wave-bar"></div>
      </div>

      <!-- 动态波形 -->
      <div class="wave-animated" :class="{ 'hidden': !isPlaying }">
        <div v-for="n in 27" :key="`animated-${n}`" class="wave-bar"></div>
      </div>

      <!-- 进度遮罩 -->
      <div
        class="progress-mask absolute inset-y-0 right-0"
        :style="{ width: `${100 - progress}%` }"
      ></div>
    </div>

    <!-- 时间显示 -->
    <div class="flex-shrink-0 text-xs text-gray-600 min-w-[40px]">
      {{ formatTime(isPlaying ? currentTime : duration) }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'

interface Props {
  url: string
  isSent?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  isSent: false
})

// 状态变量
const audio = ref<HTMLAudioElement | null>(null)
const isPlaying = ref(false)
const isLoading = ref(true)
const duration = ref(0)
const currentTime = ref(0)
const progress = ref(0)

// 初始化音频
onMounted(() => {
  try {
    audio.value = new Audio(props.url)
    audio.value.addEventListener('loadedmetadata', handleLoaded)
    audio.value.addEventListener('timeupdate', handleTimeUpdate)
    audio.value.addEventListener('ended', handleEnded)
    audio.value.addEventListener('error', handleError)
    audio.value.load()
  } catch (error) {
    console.error('音频初始化失败:', error)
    isLoading.value = false
  }
})

// 音频加载完成
const handleLoaded = () => {
  if (!audio.value) return
  duration.value = audio.value.duration
  isLoading.value = false
}

// 音频错误处理
const handleError = (error: ErrorEvent) => {
  console.error('音频加载错误:', error)
  isLoading.value = false
}

// 更新时间和进度
const handleTimeUpdate = () => {
  if (!audio.value) return
  currentTime.value = audio.value.currentTime
  progress.value = (currentTime.value / duration.value) * 100
}

// 播放结束
const handleEnded = () => {
  isPlaying.value = false
  if (audio.value) {
    audio.value.currentTime = 0
  }
}

// 切换播放状态
const togglePlay = async () => {
  if (!audio.value || isLoading.value) return

  try {
    if (audio.value.paused) {
      await audio.value.play()
      isPlaying.value = true
    } else {
      audio.value.pause()
      isPlaying.value = false
    }
  } catch (error) {
    console.error('播放控制失败:', error)
  }
}

// 跳转播放位置
const seek = (event: MouseEvent) => {
  if (!audio.value || isLoading.value) return

  const container = event.currentTarget as HTMLElement
  const rect = container.getBoundingClientRect()
  const percent = (event.clientX - rect.left) / rect.width
  audio.value.currentTime = percent * duration.value
}

// 格式化时间
const formatTime = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = Math.floor(seconds % 60)
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
}

// 组件卸载时清理
onUnmounted(() => {
  if (audio.value) {
    audio.value.pause()
    audio.value.removeEventListener('loadedmetadata', handleLoaded)
    audio.value.removeEventListener('timeupdate', handleTimeUpdate)
    audio.value.removeEventListener('ended', handleEnded)
    audio.value.removeEventListener('error', handleError)
  }
})
</script>





<style scoped>
.audio-message {
  max-width: 280px;
  min-width: 200px;
  background: #fff;
}

.sent {
  /* background: #dcf8c6; */
  background: #fff;
}

.received {
  background: #fff;
}

.play-button {
  color: #00a884;  /* WhatsApp 绿色 */
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: rgba(0, 168, 132, 0.1);
  transition: all 0.2s;
}

.play-button:hover:not(:disabled) {
  background: rgba(0, 168, 132, 0.2);
}

.wave-container {
  height: 24px;
  position: relative;
  overflow: hidden;
  border-radius: 12px;
}

.wave-static,
.wave-animated {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
  padding: 0 2px;
}

.wave-bar {
  width: 2px;
  height: 100%;
  background: #00a884;
  opacity: 0.5;
  border-radius: 3px;
}

/* 静态波形样式 */
.wave-static .wave-bar {
  height: 30%;
  transition: height 0.2s ease;
}

.wave-static .wave-bar:nth-child(odd) {
  height: 60%;
}

.wave-static .wave-bar:nth-child(3n) {
  height: 75%;
}

.wave-static .wave-bar:nth-child(3n+1) {
  height: 45%;
}

.wave-static .wave-bar:nth-child(5n) {
  height: 65%;
}

/* 动态波形动画 */
.wave-animated .wave-bar {
  animation: waveAnimation 1.2s ease-in-out infinite;
  animation-play-state: running;
}

.wave-animated .wave-bar:nth-child(odd) {
  animation-duration: 1.1s;
}

.wave-animated .wave-bar:nth-child(3n) {
  animation-duration: 0.9s;
}

.wave-animated .wave-bar:nth-child(3n+1) {
  animation-duration: 1.3s;
}

.wave-animated .wave-bar:nth-child(5n) {
  animation-duration: 1s;
}

/* 错开动画起始时间 */
.wave-animated .wave-bar:nth-child(2n) {
  animation-delay: 0.2s;
}

.wave-animated .wave-bar:nth-child(3n) {
  animation-delay: 0.3s;
}

.wave-animated .wave-bar:nth-child(5n) {
  animation-delay: 0.4s;
}

.wave-animated .wave-bar:nth-child(7n) {
  animation-delay: 0.5s;
}

@keyframes waveAnimation {
  0%, 100% {
    height: 30%;
  }
  50% {
    height: 85%;
  }
}

.progress-mask {
  transition: width 0.1s linear;
  background: transparent;

}

.sent .progress-mask {
  /* background: rgba(220, 248, 198, 0.85); */
}

.hidden {
  display: none;
}

/* 发送状态下的颜色调整 */
.sent .wave-bar {
  background: #000;
  /* background: #06cf9c; */
}

.sent .play-button {
  color: #Fff;
  background: #06cf9c;
   /* rgba(6, 207, 156, 0.1); */
}

.sent .play-button:hover:not(:disabled) {
  background: rgba(6, 207, 156, 0.2);
}

/* 加载和禁用状态 */
.play-button:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

/* 时间显示 */
.text-gray-600 {
  color: #667781;  /* WhatsApp 灰色 */
}
</style>
