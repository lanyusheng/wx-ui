<script lang="ts" setup>
import { Fallback } from '@vben/common-ui';
import { useAccessStore, useUserStore } from '@vben/stores';
const userStore = useUserStore();
defineOptions({ name: 'FallbackOfflineDemo' });
</script>

<template>
  <Fallback status="offline"  :home-path="userStore.userInfo?.homePath"/>
</template>
