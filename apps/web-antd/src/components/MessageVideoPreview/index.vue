<!-- MessageVideoPreview.vue -->
<template>
  <div
    class="message-video-preview rounded-lg overflow-hidden"
    :class="{ 'sent': isSent, 'received': !isSent }"
  >
    <div
      class="video-container relative"
      :class="{ 'fullscreen': isFullscreen }"
    >
      <!-- 视频元素 -->
      <video
        ref="videoRef"
        class="w-full h-full object-cover rounded-lg"
        preload="metadata"
        @loadeddata="handleVideoLoaded"
        @timeupdate="handleTimeUpdate"
        @error="handleVideoError"
        @canplay="handleCanPlay"
      >
        <source :src="props.url" type="video/mp4">
        <source :src="props.url" type="video/webm">
        您的浏览器不支持视频播放。
      </video>

      <!-- 错误状态显示 -->
      <div v-if="hasError" class="video-error absolute inset-0 flex items-center justify-center">
        <div class="text-center">
          <span class="icon-[material-symbols--error] text-3xl"></span>
          <p class="mt-2">视频加载失败</p>
        </div>
      </div>

      <!-- 控制层 -->
      <div
        v-if="!hasError"
        class="controls-overlay absolute inset-0 flex flex-col justify-between bg-gradient-to-b from-black/0 via-black/0 to-black/60"
        :class="{ 'opacity-0': !showControls && isPlaying }"
        @mouseenter="handleMouseEnter"
        @mouseleave="handleMouseLeave"
      >
        <!-- 中央播放按钮 -->
        <div
          v-show="!isPlaying && isVideoReady"
          class="absolute inset-0 flex items-center justify-center cursor-pointer"
          @click="togglePlay"
        >
          <div class="play-button-wrapper bg-black/50 rounded-full p-2">
            <span class="icon-[material-symbols--play-arrow-rounded] text-3xl text-white"></span>
          </div>
        </div>

        <!-- 底部控制栏 -->
        <div v-if="isVideoReady" class="bottom-controls p-2 flex flex-col gap-1">
          <!-- 进度条 -->
          <div
            class="progress-bar relative h-1 bg-white/30 cursor-pointer rounded-full"
            @click="handleProgressClick"
            @mousedown="startDragging"
          >
            <div
              class="absolute top-0 left-0 h-full bg-white rounded-full"
              :style="{ width: `${progress}%` }"
            ></div>
          </div>

          <!-- 控制按钮和时间 -->
          <div class="flex items-center justify-between text-white">
            <div class="flex items-center gap-2">
              <!-- 播放/暂停按钮 -->
              <button
                @click="togglePlay"
                class="hover:text-white/80"
                :disabled="!isVideoReady"
              >
                <span
                  :class="isPlaying ? 'icon-[material-symbols--pause]' : 'icon-[material-symbols--play-arrow]'"
                  class="text-xl"
                ></span>
              </button>

              <!-- 音量控制 -->
              <div class="flex items-center group">
                <button @click="toggleMute" class="hover:text-white/80">
                  <span
                    :class="isMuted ? 'icon-[material-symbols--volume-off]' : 'icon-[material-symbols--volume-up]'"
                    class="text-xl"
                  ></span>
                </button>
                <input
                  type="range"
                  v-model="volume"
                  class="w-0 group-hover:w-16 transition-all"
                  min="0"
                  max="1"
                  step="0.1"
                />
              </div>
            </div>

            <!-- 时间显示 -->
            <div class="text-xs">
              {{ formatTime(currentTime) }} / {{ formatTime(duration) }}
            </div>

            <!-- 全屏按钮 -->
            <!--            <button-->
            <!--              @click="toggleFullscreen"-->
            <!--              class="hover:text-white/80"-->
            <!--              :disabled="!isVideoReady"-->
            <!--            >-->
            <!--              <span-->
            <!--                :class="isFullscreen ? 'icon-[material-symbols&#45;&#45;fullscreen-exit]' : 'icon-[material-symbols&#45;&#45;fullscreen]'"-->
            <!--                class="text-xl"-->
            <!--              ></span>-->
            <!--            </button>-->
          </div>
        </div>
      </div>

      <!-- 加载状态 -->
      <div
        v-if="isLoading && !hasError"
        class="loading-overlay absolute inset-0 flex items-center justify-center bg-black/10"
      >
        <span class="icon-[line-md--loading-loop] text-2xl text-white/80 animate-spin"></span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'

interface Props {
  url: string
  isSent?: boolean
  maxWidth?: number
  maxHeight?: number
}

const props = withDefaults(defineProps<Props>(), {
  isSent: false,
  maxWidth: 280,
  maxHeight: 200
})

// 状态变量
const videoRef = ref<HTMLVideoElement | null>(null)
const isPlaying = ref(false)
const isLoading = ref(true)
const hasError = ref(false)
const isVideoReady = ref(false)
const duration = ref(0)
const currentTime = ref(0)
const progress = ref(0)
const volume = ref(1)
const isMuted = ref(false)
const isFullscreen = ref(false)
const showControls = ref(true)
let controlsTimeout: NodeJS.Timeout | null = null

// 视频就绪
const handleCanPlay = () => {
  isVideoReady.value = true
  isLoading.value = false
}

// 视频加载完成
const handleVideoLoaded = () => {
  if (!videoRef.value) return

  try {
    duration.value = videoRef.value.duration
    generateThumbnail()
    isLoading.value = false
  } catch (error) {
    console.error('视频加载处理失败:', error)
    hasError.value = true
  }
}

// 更新进度
const handleTimeUpdate = () => {
  if (!videoRef.value) return
  currentTime.value = videoRef.value.currentTime
  progress.value = (currentTime.value / duration.value) * 100
}

// 点击进度条
const handleProgressClick = (event: MouseEvent) => {
  if (!videoRef.value || !isVideoReady.value) return

  const bar = event.currentTarget as HTMLElement
  const rect = bar.getBoundingClientRect()
  const percent = (event.clientX - rect.left) / rect.width
  videoRef.value.currentTime = percent * duration.value
}

// 拖动进度条
const startDragging = (event: MouseEvent) => {
  if (!isVideoReady.value) return

  const handleDrag = (e: MouseEvent) => {
    handleProgressClick(e)
  }

  const stopDragging = () => {
    document.removeEventListener('mousemove', handleDrag)
    document.removeEventListener('mouseup', stopDragging)
  }

  document.addEventListener('mousemove', handleDrag)
  document.addEventListener('mouseup', stopDragging)
}

// 切换播放状态
const togglePlay = async () => {
  if (!videoRef.value || !isVideoReady.value) return

  try {
    if (videoRef.value.paused) {
      const playPromise = videoRef.value.play()
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            isPlaying.value = true
          })
          .catch((error) => {
            console.error('播放失败:', error)
            hasError.value = true
          })
      }
    } else {
      videoRef.value.pause()
      isPlaying.value = false
    }
  } catch (error) {
    console.error('播放控制失败:', error)
    hasError.value = true
  }
}

// 切换静音
const toggleMute = () => {
  if (!videoRef.value || !isVideoReady.value) return
  isMuted.value = !isMuted.value
  videoRef.value.muted = isMuted.value
}

// 监听音量变化
watch(volume, (newVolume) => {
  if (videoRef.value && isVideoReady.value) {
    videoRef.value.volume = newVolume
  }
})

// 切换全屏
const toggleFullscreen = async () => {
  if (!videoRef.value || !isVideoReady.value) return

  try {
    if (!document.fullscreenElement) {
      if (videoRef.value.requestFullscreen) {
        await videoRef.value.requestFullscreen()
      } else if ((videoRef.value as any).webkitRequestFullscreen) {
        await (videoRef.value as any).webkitRequestFullscreen()
      } else if ((videoRef.value as any).msRequestFullscreen) {
        await (videoRef.value as any).msRequestFullscreen()
      }
      isFullscreen.value = true
    } else {
      if (document.exitFullscreen) {
        await document.exitFullscreen()
      } else if ((document as any).webkitExitFullscreen) {
        await (document as any).webkitExitFullscreen()
      } else if ((document as any).msExitFullscreen) {
        await (document as any).msExitFullscreen()
      }
      isFullscreen.value = false
    }
  } catch (error) {
    console.error('全屏切换失败:', error)
  }
}

// 控制显示/隐藏控制栏
const handleMouseEnter = () => {
  showControls.value = true
  if (controlsTimeout) {
    clearTimeout(controlsTimeout)
  }
}

const handleMouseLeave = () => {
  if (isPlaying.value) {
    controlsTimeout = setTimeout(() => {
      showControls.value = false
    }, 2000)
  }
}

// 格式化时间
const formatTime = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = Math.floor(seconds % 60)
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
}

// 生成缩略图
const generateThumbnail = () => {
  if (!videoRef.value) return
  try {
    const canvas = document.createElement('canvas')
    canvas.width = videoRef.value.videoWidth
    canvas.height = videoRef.value.videoHeight
    canvas.getContext('2d')?.drawImage(videoRef.value, 0, 0)
    videoRef.value.poster = canvas.toDataURL('image/png')
  } catch (error) {
    console.error('生成缩略图失败:', error)
  }
}

// 错误处理
const handleVideoError = (event: Event) => {
  const videoElement = event.target as HTMLVideoElement
  console.error('视频错误:', videoElement.error)
  isLoading.value = false
  hasError.value = true
}

// 组件卸载时清理
onUnmounted(() => {
  if (videoRef.value) {
    videoRef.value.pause()
  }
  if (controlsTimeout) {
    clearTimeout(controlsTimeout)
  }
})
</script>

<style scoped>
.message-video-preview {
  max-width: v-bind('props.maxWidth + "px"');
  background: #fff;
}

.video-container {
  aspect-ratio: 16/9;
  max-height: v-bind('props.maxHeight + "px"');
}

.video-container.fullscreen {
  max-width: none;
  max-height: none;
}

.sent {
  background: #dcf8c6;
}

.received {
  background: #fff;
}

.controls-overlay {
  transition: opacity 0.3s;
}

.progress-bar {
  transition: height 0.2s;
}

.progress-bar:hover {
  height: 0.25rem;
}

input[type="range"] {
  transition: width 0.3s;
}

video::-webkit-media-controls {
  display: none !important;
}

.play-button-wrapper {
  transition: transform 0.2s;
}

.play-overlay:hover .play-button-wrapper {
  transform: scale(1.1);
}

.video-error {
  background-color: rgba(0, 0, 0, 0.7);
  color: #ff4d4f;
}

/* 音量滑块样式 */
input[type="range"] {
  -webkit-appearance: none;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 5px;
  height: 3px;
  outline: none;
}

input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 12px;
  height: 12px;
  background: white;
  border-radius: 50%;
  cursor: pointer;
}
</style>
