<template>
  <div class="user-seat" :style="{ fontSize: fontSize + 'px' }">
    坐席：{{ uid }} {{ displayName }}222222222222222222222222222
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useChatWindowStore } from '#/store/chatWindow'

const props = defineProps({
  uid: {
    type: [String, Number],
    required: true
  },
  fontSize: {
    type: [String, Number],
    default: 12
  }
});

const chatWindowStore = useChatWindowStore();

const displayName = computed(() => {
  const userInfo = chatWindowStore.getUidInfo(props.uid);

  if (userInfo?.nickName) {
    return `(${userInfo.nickName})`;
  }

  return "";
});
</script>

<style scoped>
.user-seat {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.4;
  color: #666;
}
</style>
