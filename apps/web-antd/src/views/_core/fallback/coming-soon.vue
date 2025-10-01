<script lang="ts" setup>
import { Fallback } from '@vben/common-ui';
import { useAccessStore, useUserStore } from '@vben/stores';
const userStore = useUserStore();
</script>

<template>
  <Fallback status="coming-soon" :home-path="userStore.userInfo?.homePath" />
</template>
