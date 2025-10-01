<script lang="ts" setup>
import { Fallback } from '@vben/common-ui';
import { useAccessStore, useUserStore } from '@vben/stores';
const userStore = useUserStore();
defineOptions({ name: 'Fallback500Demo' });
</script>

<template>
  <Fallback status="500" :home-path="userStore.userInfo?.homePath" />
</template>
