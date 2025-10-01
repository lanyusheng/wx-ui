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
    viewBox="0 0 14.677 14.892"
  >
    <g transform="translate(0.1 0.1)">
      <path
        class="icon-path"
        d="M108.834,109.692a.741.741,0,0,1-.484-.18l-2.437-2.1a7.567,7.567,0,0,1-1.079-.53,6.331,6.331,0,0,1-3.234-5.4,5.878,5.878,0,0,1,.579-2.546,6.489,6.489,0,0,1,1.563-2.062,7.361,7.361,0,0,1,2.3-1.377,8.068,8.068,0,0,1,5.6,0,7.275,7.275,0,0,1,2.3,1.377A6.47,6.47,0,0,1,115.5,98.94a5.878,5.878,0,0,1,.579,2.546,5.994,5.994,0,0,1-1.319,3.734,7.157,7.157,0,0,1-3.236,2.29l-2.188,1.989A.748.748,0,0,1,108.834,109.692Zm.005-13.671c-3.428,0-6.216,2.451-6.216,5.463a5.319,5.319,0,0,0,2.736,4.526,6.532,6.532,0,0,0,1.005.486l.085.032,2.384,2.049,2.158-1.965.1-.033a5.566,5.566,0,0,0,3.965-5.093C115.056,98.472,112.267,96.021,108.839,96.021Z"
        transform="translate(-101.6 -95)"
      />
      <path
        class="icon-path"
        d="M337.443,454.359a3.3,3.3,0,0,1-2.2-.813,2.7,2.7,0,0,1-.942-2.035.511.511,0,1,1,1.021,0,2.145,2.145,0,0,0,4.243,0,.511.511,0,0,1,1.021,0,2.7,2.7,0,0,1-.942,2.035A3.3,3.3,0,0,1,337.443,454.359Z"
        transform="translate(-330.203 -444.732)"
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