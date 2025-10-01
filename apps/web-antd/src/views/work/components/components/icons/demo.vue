<script setup lang="ts">
import { message } from 'ant-design-vue';

import UserIcon from './UserIcon.vue';

const handleClick = () => {
  message.success('点击了用户图标！');
};
</script>

<template>
  <div class="icon-demo">
    <h3>基础用法</h3>
    <div class="demo-item">
      <UserIcon width="24" height="24" />
    </div>

    <h3>自定义颜色</h3>
    <div class="demo-item">
      <UserIcon width="24" height="24" color="#1890ff" />
      <UserIcon width="24" height="24" color="#52c41a" />
      <UserIcon width="24" height="24" color="#f5222d" />
    </div>

    <h3>旋转效果</h3>
    <div class="demo-item">
      <UserIcon width="24" height="24" spin />
      <UserIcon width="24" height="24" spin spin-speed="slow" />
      <UserIcon width="24" height="24" spin spin-speed="fast" />
    </div>

    <h3>点击事件</h3>
    <div class="demo-item">
      <UserIcon width="24" height="24" @click="handleClick" class="clickable" />
    </div>
  </div>
</template>

<style scoped>
.icon-demo {
  padding: 20px;
}

.demo-item {
  margin: 16px 0;
  display: flex;
  gap: 16px;
  align-items: center;
}

.clickable {
  cursor: pointer;
}

h3 {
  margin: 24px 0 12px;
  color: #333;
  font-size: 16px;
}
</style>
