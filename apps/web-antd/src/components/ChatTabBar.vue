<template>
  <div class="tab-container">
    <div
      v-for="(tab, tabIndex) in tabs"
      :key="tabIndex"
      class="tab"
      :class="{ 'active': modelValue === tabIndex }"
      @click="switchTab(tabIndex)"
    >
      <span class="tab-text">{{ tab.name }}</span>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { defineProps, defineEmits } from 'vue';

interface Tab {
  name: string;
  type: string;
}

const props = defineProps<{
  tabs: Tab[];
  modelValue: number;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: number): void;
  (e: 'tab-change', tab: Tab): void;
}>();

const switchTab = (index: number) => {
  emit('update:modelValue', index);
  emit('tab-change', props.tabs[index]);
};
</script>

<style lang="scss" scoped>
// 定义变量
$primary-color: #07c160;
$border-color: #e0e0e0;
$text-light: #666;

.tab-container {
  display: flex;
  border-bottom: 1px solid $border-color;
  margin-bottom: 10px;
  width: 100%;

  .tab {
    flex: 1;
    text-align: center;
    padding: 8px 0;
    font-size: 15px;
    color: $text-light;
    cursor: pointer;
    transition: all 0.3s;
    position: relative;
    display: flex;
    justify-content: center;

    .tab-text {
      position: relative;
      padding: 0 4px;
      transition: all 0.3s;

      &::after {
        content: '';
        position: absolute;
        bottom: -8px;
        left: 0;
        width: 0;
        height: 2px;
        background-color: transparent;
        transition: all 0.3s;
      }
    }

    &:hover {
      color: lighten($primary-color, 10%);
    }

    &.active {
      color: $primary-color;

      .tab-text {
        font-size: 16px;
        font-weight: 500;

        &::after {
          width: 100%;
          background-color: $primary-color;
        }
      }
    }
  }
}
</style>
