<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  // 图标宽度
  width?: number | string;
  // 图标高度
  height?: number | string;
  // 图标颜色
  color?: string;
  // 图标名称
  name?: string;
  // 是否旋转
  spin?: boolean;
  // 旋转速度
  spinSpeed?: 'fast' | 'normal' | 'slow';
  // 自定义类名
  className?: string;
  // 自定义样式
  style?: Record<string, string>;
}

const props = withDefaults(defineProps<Props>(), {
  width: '1em',
  height: '1em',
  color: 'currentColor',
  name: '',
  spin: false,
  spinSpeed: 'normal',
  className: '',
  style: () => ({}),
});

// 计算实际宽度和高度
const actualWidth = computed(() => {
  return typeof props.width === 'number' ? `${props.width}px` : props.width;
});

const actualHeight = computed(() => {
  return typeof props.height === 'number' ? `${props.height}px` : props.height;
});

// 计算旋转动画类名
const spinClass = computed(() => {
  if (!props.spin) return '';

  const speedMap = {
    fast: 'svg-icon-spin-fast',
    normal: 'svg-icon-spin',
    slow: 'svg-icon-spin-slow'
  };

  return speedMap[props.spinSpeed];
});

// 合并样式
const mergedStyle = computed(() => {
  return {
    fill: props.color,
    stroke: props.color,
    ...props.style
  };
});

// 合并类名
const mergedClass = computed(() => {
  return ['svg-icon', props.className, spinClass.value]
    .filter(Boolean)
    .join(' ');
});
</script>

<template>
  <svg
    :width="actualWidth"
    :height="actualHeight"
    :style="mergedStyle"
    :class="mergedClass"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
  >
    <slot />
  </svg>
</template>

<style scoped>
.svg-icon {
  display: inline-block;
  vertical-align: middle;
  transition: transform 0.3s ease;
}

/* 旋转动画 */
@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.svg-icon-spin {
  animation: spin 1s linear infinite;
}

.svg-icon-spin-slow {
  animation: spin 2s linear infinite;
}

.svg-icon-spin-fast {
  animation: spin 0.5s linear infinite;
}

/* hover效果 */
.svg-icon:hover {
  opacity: 0.8;
}

/* 禁用状态 */
.svg-icon.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
