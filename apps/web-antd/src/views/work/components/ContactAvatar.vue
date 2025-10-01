<script setup>
import { defineEmits, defineProps } from 'vue';

import { Image } from 'ant-design-vue';

import { useChatWindowStore } from '#/store/chatWindow';

const props = defineProps({
  uid: {
    type: String,
    required: true,
  },
  contactId: {
    type: String,
    required: true,
  },
  alt: {
    type: String,
    default: '用户头像',
  },
  clickable: {
    type: Boolean,
    default: true,
  },
  // 添加宽度属性
  width: {
    type: String,
    default: '40px',
  },
  // 添加高度属性
  height: {
    type: String,
    default: '40px',
  },
  // 状态点相关属性
  showStatus: {
    type: Boolean,
    default: false,
  },
  statusColor: {
    type: String,
    default: '#52c41a', // 绿色，表示在线
  },
  statusSize: {
    type: [Number, String],
    default: 8,
  },
  statusPosition: {
    type: String,
    default: 'top-left', // 默认左上角
    validator: (value) => {
      return ['bottom-left', 'bottom-right', 'top-left', 'top-right'].includes(
        value,
      );
    },
  },
  url: {
    type: String,
    required: false,
    default: '',
  },
  noBorder: {
    type: Boolean,
    required: false,
    default: false,
  },
});

const emit = defineEmits(['click']);

const chatWindowStore = useChatWindowStore();

const handleAvatarClick = () => {
  console.log('点击头像', props.uid, props.contactId);
  if (props.clickable) {
    chatWindowStore.editUserProfilePicture({
      uid: props.uid,
      contactId: props.contactId,
    });
    emit('click');
  }
};
</script>

<template>
  <div class="contact-avatar" :style="{ width, height }">
    <img
      :props
      v-if="chatWindowStore.isContactDefalHeadImage(uid, contactId)"
      @click.stop="handleAvatarClick"
      :src="props?.url ? props?.url : '/avator.png'"
      :style="{
        border: props?.noBorder
          ? 'none!important'
          : '3px solid #ffd779!important',
        objectFit: 'cover',
        backgroundColor: 'rgb(127,113,113)',
      }"
      :alt="alt"
      class="avatar-img"
    />

    <Image
      v-else
      :width="width"
      :height="height"
      :preview="
        chatWindowStore.getContactHeadImage(uid, contactId) ? true : false
      "
      :preview-mask="null"
      fallback="/avator.png"
      style="border-radius: 50%"
      :src="
        props?.url
          ? props?.url
          : chatWindowStore.getContactHeadImage(uid, contactId)
      "
    >
      <template #placeholder>
        <img
          class="avatar-placeholder"
          :style="{
            border: props?.noBorder
              ? 'none!important'
              : '3px solid #ffd779!important',
            objectFit: 'cover',
            backgroundColor: 'rgb(127,113,113)',
          }"
          src="/avator.png"
          :alt="alt"
        />
      </template>
    </Image>

    <!-- 状态点 -->
    <span
      v-if="showStatus"
      class="status-dot"
      :class="statusPosition"
      :style="{
        backgroundColor: statusColor,
        width: typeof statusSize === 'number' ? `${statusSize}px` : statusSize,
        height: typeof statusSize === 'number' ? `${statusSize}px` : statusSize,
      }"
    ></span>
  </div>
</template>

<style scoped>
.contact-avatar {
  position: relative;
  display: inline-block;
  border-radius: 50%;
  overflow: hidden;
  /* border: 3px solid #ffd779; */
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  cursor: pointer;
  background: rgb(127, 113, 113);
  transition: opacity 0.3s ease;
}

.avatar-placeholder {
  border-radius: 50%;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 状态点样式 */
.status-dot {
  position: absolute;
  border-radius: 50%;
  box-shadow: 0 0 0 2px #fff;
  z-index: 2;
}

.top-left {
  top: 0;
  left: 0;
  transform: translate(-25%, -25%);
}

.top-right {
  top: 0;
  right: 0;
  transform: translate(25%, -25%);
}

.bottom-left {
  bottom: 0;
  left: 0;
  transform: translate(-25%, 25%);
}

.bottom-right {
  bottom: 0;
  right: 0;
  transform: translate(25%, 25%);
}
</style>
