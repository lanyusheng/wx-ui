<template>
  <Transition name="slide">
    <div class="call-popup" v-if="visible && !isAutoClose">
      <div class="call-container">
        <!-- 头像区域 -->
        <div class="avatar-section">
          <img :src="caller.avatar || '/default-avatar.png'" class="avatar pulse-animation">
          <div class="caller-info">
            <h3>{{ caller.name }}</h3>
            <p>{{ isVideo ? '视频通话' : '语音通话' }}</p>
            <span class="call-duration" v-if="showDuration">{{ formatDuration }}</span>
            <!-- 添加倒计时显示 -->
            <span class="auto-close-timer" v-if="autoCloseDelay">
              {{ Math.ceil(remainingTime / 1000) }}s后自动关闭
            </span>
          </div>
        </div>

        <!-- 操作按钮 -->
        <div class="action-buttons">
          <!-- 拒绝按钮 -->
          <div class="action-btn decline" @click="handleDecline">
            <span class="icon-[material-symbols--call-end-outline] text-3xl"></span>
            <span>挂断</span>
          </div>

          <!-- 接听按钮 -->
          <div v-if="!isAccepted" class="action-btn accept" @click="handleAccept">
            <span v-if="isVideo" class="icon-[material-symbols--video-call] text-3xl"></span>
            <span v-else class="icon-[material-symbols--call] text-3xl"></span>
            <span>接听</span>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'

interface Caller {
  name: string
  avatar?: string
}

const props = defineProps({
  visible: Boolean,
  isVideo: Boolean,
  caller: {
    type: Object as () => Caller,
    required: true
  },
  callId: {
    type: [String, Number],
    required: true
  },
  // 添加自动关闭延时属性（毫秒）
  autoCloseDelay: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['accept', 'decline', 'auto-close'])

const isAccepted = ref(false)
const duration = ref(0)
const showDuration = ref(false)
const isAutoClose = ref(false)
const remainingTime = ref(0)
let timerInterval: NodeJS.Timer | null = null
let autoCloseTimer: NodeJS.Timer | null = null

const formatDuration = computed(() => {
  const minutes = Math.floor(duration.value / 60)
  const seconds = duration.value % 60
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
})

const handleAccept = () => {
  isAccepted.value = true
  showDuration.value = true
  startTimer()
  emit('accept', props.callId)
}

const handleDecline = () => {
  stopTimer()
  clearAutoCloseTimer()
  emit('decline', props.callId)
}

const startTimer = () => {
  timerInterval = setInterval(() => {
    duration.value++
  }, 1000)
}

const stopTimer = () => {
  if (timerInterval) {
    clearInterval(timerInterval)
    timerInterval = null
  }
}

// 自动关闭相关函数
const startAutoCloseTimer = () => {
  if (props.autoCloseDelay > 0) {
    remainingTime.value = props.autoCloseDelay
    autoCloseTimer = setInterval(() => {
      remainingTime.value -= 1000
      if (remainingTime.value <= 0) {
        handleAutoClose()
      }
    }, 1000)
  }
}

const clearAutoCloseTimer = () => {
  if (autoCloseTimer) {
    clearInterval(autoCloseTimer)
    autoCloseTimer = null
  }
}

const handleAutoClose = () => {
  isAutoClose.value = true
  stopTimer()
  clearAutoCloseTimer()
  emit('auto-close', props.callId)
}

// 生命周期钩子
onMounted(() => {
  startAutoCloseTimer()
})

onBeforeUnmount(() => {
  stopTimer()
  clearAutoCloseTimer()
})

// 监听延时变化
watch(() => props.autoCloseDelay, (newDelay) => {
  clearAutoCloseTimer()
  if (newDelay > 0) {
    startAutoCloseTimer()
  }
})
</script>

<style scoped>
.call-popup {
  position: fixed;
  z-index: 1000;
  --stack-index: 0;
  bottom: 24px;
  right: 24px;
  transform: translateY(calc(var(--stack-index) * -120%));
  transition: transform 0.3s ease;
}

.call-container {
  background: white;
  border-radius: 16px;
  padding: 20px;
  width: 280px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.avatar {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  object-fit: cover;
}

.caller-info {
  text-align: center;
}

.caller-info h3 {
  font-size: 16px;
  margin: 0;
  font-weight: 600;
}

.caller-info p {
  color: #666;
  margin: 2px 0 0;
  font-size: 13px;
}

.call-duration {
  display: block;
  color: #52c41a;
  font-size: 14px;
  margin-top: 4px;
}

.auto-close-timer {
  display: block;
  color: #ff7875;
  font-size: 12px;
  margin-top: 4px;
}

.action-buttons {
  display: flex;
  gap: 16px;
  margin-top: 8px;
}

.action-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  padding: 8px;
  border-radius: 8px;
  transition: all 0.2s ease;
}

.action-btn span:last-child {
  font-size: 12px;
}

.decline {
  color: #ff4d4f;
}

.decline:hover {
  background: #fff1f0;
}

.accept {
  color: #52c41a;
}

.accept:hover {
  background: #f6ffed;
}

/* 头像呼吸灯效果 */
.pulse-animation {
  animation: pulse 1.5s infinite;
  box-shadow: 0 0 0 rgba(82, 196, 26, 0.4);
}

/* 滑入动画 */
.slide-enter-active,
.slide-leave-active {
  transition: all 0.3s ease;
}

.slide-enter-from {
  transform: translateX(100%);
  opacity: 0;
}

.slide-leave-to {
  transform: translateX(100%);
  opacity: 0;
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(82, 196, 26, 0.4);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(82, 196, 26, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(82, 196, 26, 0);
  }
}

/* 响应式调整 */
@media (max-width: 768px) {
  .call-popup {
    bottom: 16px;
    right: 16px;
  }

  .call-container {
    width: 240px;
    padding: 16px;
  }

  .avatar {
    width: 60px;
    height: 60px;
  }
}
</style>
