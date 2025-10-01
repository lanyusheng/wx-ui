<script lang="ts">
import MarkTagComponent from '../MarkTag.vue';

export default {
  name: 'MarkTag',
  components: {
    MarkTagComponent
  },
  inheritAttrs: false,
  setup() {
    return {};
  }
}
</script>

<template>
  <MarkTagComponent v-bind="$attrs" />
</template>
