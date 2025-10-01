<script setup lang="ts">
import { defineProps } from 'vue';

import SvgIcon from '../SvgIcon.vue';

interface Props {
  width?: number | string;
  height?: number | string;
  color?: string;
  spin?: boolean;
  spinSpeed?: 'fast' | 'normal' | 'slow';
  onClick?: (e: MouseEvent) => void;
  className?: string;
  style?: Record<string, string>;
}

withDefaults(defineProps<Props>(), {
  width: '1em',
  height: '1em',
  color: 'currentColor',
  spin: false,
  spinSpeed: 'normal',
  className: '',
  style: () => ({}),
  onClick: () => {},
});
</script>

<template>
  <SvgIcon
    :width="width"
    :height="height"
    :color="color"
    :class="className"
    :style="style"
    :spin="spin"
    :spin-speed="spinSpeed"
    @click="onClick"
  >
    <g transform="translate(0.1 0.1)">
      <path
        class="a"
        d="M63.206,15.781a1.1,1.1,0,0,1-1.105-1.1V12.311a1.1,1.1,0,0,1,.372-.823L65.721,8.62l-.038-.044a5.558,5.558,0,0,1-1.21-2.741,5.014,5.014,0,0,1,1-3.75A4.111,4.111,0,0,1,68.688.854a4.243,4.243,0,0,1,3.36,1.3,4.864,4.864,0,0,1,.937,3.7,5.147,5.147,0,0,1-1.24,2.765l-.04.044,3.221,2.834a1.1,1.1,0,0,1,.368.819v2.371a1.1,1.1,0,0,1-1.1,1.1Zm11.04-1.041.006-2.458L70.58,9.054a.52.52,0,0,1,.029-.8,3.951,3.951,0,0,0,1.343-2.54,3.89,3.89,0,0,0-.688-2.871,3.259,3.259,0,0,0-2.576-.943,3.141,3.141,0,0,0-2.439.884,3.987,3.987,0,0,0-.739,2.947,4.167,4.167,0,0,0,1.3,2.493.521.521,0,0,1,.024.8l-3.694,3.263v2.458Z"
        transform="translate(-62.101 -0.854)"
      />
      <path
        class="a"
        d="M448.621,621.9a.579.579,0,0,1-.578-.578v-2.025a.578.578,0,1,1,1.156,0v2.025A.579.579,0,0,1,448.621,621.9Z"
        transform="translate(-442.025 -609.082)"
      />
    </g>
  </SvgIcon>
</template>

<style scoped>
.icon-path {
  fill: currentColor;
  stroke: currentColor;
  stroke-width: 0.2px;
}
</style>
