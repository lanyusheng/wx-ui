<script lang="ts" setup>
import { computed } from 'vue';

import { useAntdDesignTokens } from '@vben/hooks';
import { preferences, usePreferences } from '@vben/preferences';

import { App, ConfigProvider, theme } from 'ant-design-vue';

import { antdLocale } from '#/locales';

defineOptions({ name: 'App' });

const { isDark } = usePreferences();
const { tokens } = useAntdDesignTokens();

const tokenTheme = computed(() => {

  const algorithm = [theme.defaultAlgorithm];

  // antd 紧凑模式算法
  if (preferences.app.compact) {
    algorithm.push(theme.compactAlgorithm);
  }

  return {
    algorithm,
    token: tokens,
  };
});

document.fonts.onloadingdone = (fontFaceSetEvent) => {
  console.log('所有字体加载完成');
};
</script>

<template>
  <ConfigProvider :locale="antdLocale" :theme="tokenTheme">
    <App>
      <RouterView />
    </App>
  </ConfigProvider>
</template>
<style>
@font-face {
  font-family: 'PingFang SC';
  font-style: normal;
  font-weight: 600;
  src: url('/PingFangSC-Semibold.BQKEqyt3.woff2') format('woff2');
  font-display: swap;
}

@font-face {
  font-family: 'PingFangSC';
  font-style: normal;
  font-weight: 600;
  src: url('/PingFangSC-Semibold.BQKEqyt3.woff2') format('woff2');
  font-display: swap;
}

:root {
  font-family: 'PingFang SC', 'PingFangSC', -apple-system, sans-serif !important;
}

body {
  font-family: 'PingFang SC', 'PingFangSC', -apple-system, sans-serif !important;
}
.desc-content{
  display: none !important;
}
</style>
<!--<style lang="scss" scoped>-->
<!--.login-bg-desc{-->

<!--}-->
<!--</style>-->
