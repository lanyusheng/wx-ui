<script lang="ts" setup>
import { Fallback } from '@vben/common-ui';
import { useAccessStore, useUserStore } from '@vben/stores';
const userStore = useUserStore();
defineOptions({ name: 'Fallback403Demo' });
</script>

<template>
  <Fallback status="403"  :home-path="userStore.userInfo?.homePath"/>
</template>
