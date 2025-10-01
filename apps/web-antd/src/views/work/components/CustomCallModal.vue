<template>
  <div class="call-modals-container">
    <Transition-group name="call-stack">
      <div v-for="(call, index) in callModalStore.activeCalls" :key="call.id" class="call-popup"
        :style="{ '--stack-index': callModalStore.activeCalls.length - index - 1 }">
        <div class="call-container">
          <div class="avatar-section">
<!--            <img :src="chatWindowStore.getContactHeadImage(call.contactId) || '/default-avatar.png'"-->
<!--              class="avatar pulse-animation">-->
            <div  class="avatar pulse-animation">
<!--              {{call.uid}}-->
              <ContactAvatar
                :uid="call.uid"
                :contactId="call.contactId"
                :alt="call.caller.name"
              />
            </div>



            <div class="caller-info">
              <div class="name-and-type">
                <Tooltip :title="call.caller.name">
                  <h3>{{ call.caller.name }}</h3>
                </Tooltip>
                <p>{{ call.isVideo ? '视频' : '语音' }}</p>
              </div>
              <span class="auto-close-timer" v-if="autoCloseDelay">
                {{ getTimeRemaining(call.id) }}s
              </span>
            </div>
          </div>

          <div class="action-buttons">
            <div class="action-btn decline" @click="handleDecline(call.id)">
              <span class="icon-[material-symbols--call-end-outline] text-2xl"></span>
            </div>
            <div class="action-btn accept" @click="handleAccept(call.id)">
              <span class="icon-[material-symbols--call] text-2xl"></span>
            </div>
          </div>
        </div>
      </div>
    </Transition-group>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onBeforeUnmount } from 'vue';
import { useCallModalStore } from '#/store/callModal';
import { useChatWindowStore } from '#/store/chatWindow';
import { Tooltip } from 'ant-design-vue';
import ContactAvatar from "#/views/work/components/ContactAvatar.vue";

const props = defineProps({
  autoCloseDelay: {
    type: Number,
    default: 30000
  }
});

const chatWindowStore = useChatWindowStore();
const callModalStore = useCallModalStore();
const autoCloseTimers = ref<Map<string, number>>(new Map());
const countdownTimers = ref<Map<string, number>>(new Map());
const remainingTimes = ref<Map<string, number>>(new Map());

watch(() => callModalStore.activeCalls, (calls) => {
  calls.forEach(call => {
    if (call.status === 'active' && !autoCloseTimers.value.has(call.id)) {
      setAutoCloseTimer(call.id);
    }
  });
}, { deep: true });

const updateCountdown = (callId: string) => {
  const remaining = remainingTimes.value.get(callId);
  if (remaining === undefined) return;

  const newRemaining = remaining - 1;
  if (newRemaining <= 0) {
    // 先处理关闭逻辑
    handleDecline(callId);
    // 然后清理定时器
    clearCountdownTimer(callId);
    clearAutoCloseTimer(callId);
  } else {
    remainingTimes.value.set(callId, newRemaining);
  }
};

const getTimeRemaining = (callId: string) => {
  return remainingTimes.value.get(callId) ?? 0;
};

const clearCountdownTimer = (callId: string) => {
  const timerId = countdownTimers.value.get(callId);
  if (timerId) {
    clearInterval(timerId);
    countdownTimers.value.delete(callId);
  }
  remainingTimes.value.delete(callId);
};

const clearAutoCloseTimer = (callId: string) => {
  const timerId = autoCloseTimers.value.get(callId);
  if (timerId) {
    clearTimeout(timerId);
    autoCloseTimers.value.delete(callId);
  }
};

const setAutoCloseTimer = (callId: string) => {
  if (!props.autoCloseDelay) return;

  // 清理可能存在的旧定时器
  clearAutoCloseTimer(callId);
  clearCountdownTimer(callId);

  // 设置初始剩余秒数
  remainingTimes.value.set(callId, Math.ceil(props.autoCloseDelay / 1000));

  // 每秒更新倒计时
  const countdownTimer = setInterval(() => updateCountdown(callId), 1000);
  countdownTimers.value.set(callId, countdownTimer);
};

const handleAccept = (callId: string) => {
  callModalStore.updateCallStatus(callId, 'ended');
  setTimeout(() => {
    callModalStore.removeCall(callId);
  }, 500);
};

const handleDecline = (callId: string) => {
  callModalStore.updateCallStatus(callId, 'declined');
  setTimeout(() => {
    callModalStore.removeCall(callId);
  }, 500);
};

onBeforeUnmount(() => {
  autoCloseTimers.value.forEach((timer) => {
    clearTimeout(timer);
  });
  autoCloseTimers.value.clear();

  countdownTimers.value.forEach((timer) => {
    clearInterval(timer);
  });
  countdownTimers.value.clear();
  remainingTimes.value.clear();
});

defineExpose({
  simulateIncomingCall: (caller: { name: string; avatar?: string }, isVideo = false) => {
    console.log("simulateIncomingCall", caller, isVideo);
    const callId = callModalStore.addCall({ caller, isVideo });
    return callId;
  }
});

</script>

<style scoped>
.call-modals-container {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 1000;
}

.call-popup {
  position: absolute;
  bottom: 0;
  right: 0;
  transform: translateY(calc(var(--stack-index) * -120%));
  transition: all 0.3s ease;
}

.call-container {
  background: white;
  border-radius: 12px;
  padding: 12px 16px;
  width: 320px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.avatar-section {
  display: flex;
  align-items: center;
  gap: 8px;
}

.avatar {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  object-fit: cover;
}

.caller-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.name-and-type {
  display: flex;
  align-items: center;
  gap: 6px;
}

.caller-info h3 {
  font-size: 15px;
  margin: 0;
  font-weight: 600;
  max-width: 100px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.caller-info p {
  color: #666;
  margin: 0;
  font-size: 12px;
  background: #f5f5f5;
  padding: 1px 6px;
  border-radius: 10px;
}

.auto-close-timer {
  font-size: 12px;
  color: #999;
}

.action-buttons {
  display: flex;
  gap: 8px;
}

.action-btn {
  padding: 6px;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.action-btn.decline {
  background: #ff4d4f;
  color: white;
}

.action-btn.accept {
  background: #52c41a;
  color: white;
}

.action-btn:hover {
  opacity: 0.8;
}

/* 头像呼吸灯效果 */
.pulse-animation {
  animation: pulse 1.5s infinite;
  box-shadow: 0 0 0 rgba(82, 196, 26, 0.4);
}

/* 滑入动画 */
.call-stack-enter-active,
.call-stack-leave-active {
  transition: all 0.3s ease;
}

.call-stack-enter-from {
  opacity: 0;
  transform: translateX(100%);
}

.call-stack-leave-to {
  opacity: 0;
  transform: translateX(100%);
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
  .call-container {
    width: 280px;
    padding: 10px 14px;
  }

  .avatar {
    width: 38px;
    height: 38px;
  }

  .caller-info h3 {
    max-width: 120px;
  }
}
</style>
