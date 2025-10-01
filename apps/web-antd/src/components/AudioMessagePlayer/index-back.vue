<!-- AudioMessagePlayer.vue -->
<template>
  <div
    class="audio-message relative p-3 rounded-lg flex items-center gap-3"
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
        class="text-2xl"
      ></span>
    </button>

    <!-- 波形动画和进度条 -->
    <div class="wave-container relative flex-grow h-8 cursor-pointer" @click="seek">
      <canvas ref="waveformCanvas" class="absolute inset-0 w-full h-full"></canvas>
      <div
        class="progress-overlay absolute inset-y-0 left-0 bg-blue-500/20"
        :style="{ width: `${progress}%` }"
      ></div>
    </div>

    <!-- 时间显示 -->
    <div class="flex items-center gap-2 text-xs text-gray-600">
      <span>{{ formatTime(currentTime) }}</span>
      <span v-if="duration">/</span>
      <span>{{ formatTime(duration) }}</span>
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
const waveformCanvas = ref<HTMLCanvasElement | null>(null)
const isPlaying = ref(false)
const isLoading = ref(true)
const duration = ref(0)
const currentTime = ref(0)
const progress = ref(0)
const audioContext = ref<AudioContext | null>(null)
const analyser = ref<AnalyserNode | null>(null)
const dataArray = ref<Uint8Array | null>(null)
let animationFrame: number | null = null

// 初始化音频
onMounted(async () => {
  try {
    audio.value = new Audio(props.url)
    audio.value.addEventListener('loadedmetadata', handleLoaded)
    audio.value.addEventListener('timeupdate', handleTimeUpdate)
    audio.value.addEventListener('ended', handleEnded)

    // 初始化音频上下文和分析器
    audioContext.value = new (window.AudioContext || (window as any).webkitAudioContext)()
    analyser.value = audioContext.value.createAnalyser()
    analyser.value.fftSize = 128

    const source = audioContext.value.createMediaElementSource(audio.value)
    source.connect(analyser.value)
    analyser.value.connect(audioContext.value.destination)

    dataArray.value = new Uint8Array(analyser.value.frequencyBinCount)

    // 开始绘制波形
    drawWaveform()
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

// 绘制波形
const drawWaveform = () => {
  if (!waveformCanvas.value || !analyser.value || !dataArray.value) return

  const ctx = waveformCanvas.value.getContext('2d')
  if (!ctx) return

  const draw = () => {
    const width = waveformCanvas.value!.width
    const height = waveformCanvas.value!.height

    analyser.value!.getByteFrequencyData(dataArray.value!)

    ctx.clearRect(0, 0, width, height)

    const barWidth = width / dataArray.value!.length
    const barGap = 2
    const scaleFactor = 0.5

    dataArray.value!.forEach((value, index) => {
      const percent = value / 255
      const barHeight = height * percent * scaleFactor

      // 绘制上半部分
      ctx.fillStyle = isPlaying.value ? '#3B82F6' : '#94A3B8'
      ctx.fillRect(
        index * (barWidth + barGap),
        height / 2 - barHeight / 2,
        barWidth,
        barHeight
      )
    })

    animationFrame = requestAnimationFrame(draw)
  }

  draw()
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
  }

  if (animationFrame) {
    cancelAnimationFrame(animationFrame)
  }

  if (audioContext.value) {
    audioContext.value.close()
  }
})
</script>

<style scoped>
.audio-message {
  max-width: 280px;
  background: #fff;
}

.sent {
  background: #dcf8c6;
}

.received {
  background: #fff;
}

.play-button {
  color: #3B82F6;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: rgba(59, 130, 246, 0.1);
  transition: all 0.2s;
}

.play-button:hover:not(:disabled) {
  background: rgba(59, 130, 246, 0.2);
}

.play-button:disabled {
  cursor: not-allowed;
}

.wave-container {
  border-radius: 4px;
  overflow: hidden;
  background: rgba(0, 0, 0, 0.05);
}

.progress-overlay {
  transition: width 0.1s linear;
}
</style>
