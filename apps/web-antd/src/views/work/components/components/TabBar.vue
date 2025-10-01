<script setup lang="ts">
import { computed, ref, watch } from 'vue';

import { useElementSize, useResizeObserver } from '@vueuse/core';

// 定义Tab接口
interface Tab {
  id: number | string;
  title: string;
  icon: string;
  unread?: number;
  [key: string]: any; // 支持其他任意字段
}

interface FieldMap {
  id: string;
  title: string;
  icon: string;
  unread: string;
}

const props = defineProps<{
  currentTab: number | string;
  fieldMap?: Partial<FieldMap>; // 可选的字段映射
  tabs: (any | Tab)[]; // 支持默认Tab接口或任意结构
}>();

const emit = defineEmits<{
  (e: 'switch', tabId: number): void;
  (e: 'close', tabId: number): void;
}>();

// 默认字段映射
const defaultFieldMap: FieldMap = {
  id: 'id',
  title: 'title',
  icon: 'icon',
  unread: 'unread',
};

// 合并默认字段映射和用户自定义字段映射
const fieldMap = computed(() => ({
  ...defaultFieldMap,
  ...props.fieldMap,
}));

// 获取tab对象中的值，支持默认字段和映射字段
function getTabValue(tab: any, field: string): any {
  // 获取映射字段名
  const mappedField = props.fieldMap ? props.fieldMap[field] : field;

  // 如果mappedField不存在，返回默认值
  if (!mappedField) {
    return tab[field];
  }

  // 获取实际的值
  const value = tab[mappedField];

  // 针对title字段特殊处理
  if (field === 'title' && !value) {
    // 如果昵称为空，则使用contactId或uid作为替代
    return tab.contactId || tab.uid || '未知联系人';
  }

  return value;
}

const tabBarRef = ref<HTMLElement | null>(null);
const tabListRef = ref<HTMLElement | null>(null);
const { width: containerWidth } = useElementSize(tabBarRef);

// 计算标签宽度
const tabWidth = computed(() => {
  if (!containerWidth.value || props.tabs.length === 0) return '200px';

  const minWidth = 60; // 最小宽度，刚好放下图标和一个字
  const maxWidth = 200; // 最大宽度

  // 计算当前可用空间下每个标签的宽度
  const availableWidth = containerWidth.value - 16; // 减去padding
  const calculatedWidth = Math.floor(availableWidth / props.tabs.length);

  // 在最小和最大宽度之间取值
  const finalWidth = Math.max(minWidth, Math.min(calculatedWidth, maxWidth));

  return `${finalWidth}px`;
});

// 计算标题样式
function getTitleStyle() {
  if (!containerWidth.value || props.tabs.length === 0) return {};

  const tabWidthNum = Number.parseInt(tabWidth.value);
  const minTitleWidth = 20; // 最小标题宽度（一个字的宽度）

  // 根据标签宽度动态计算标题宽度
  const titleWidth = Math.max(minTitleWidth, tabWidthNum - 60); // 60px是图标和关闭按钮的空间

  return {
    maxWidth: `${titleWidth}px`,
    minWidth: `${minTitleWidth}px`,
  };
}

// 判断是否处于紧凑模式
const isCompact = computed(() => {
  if (!containerWidth.value || props.tabs.length === 0) return false;
  const currentTabWidth = Number.parseInt(tabWidth.value);
  return currentTabWidth < 120; // 当标签宽度小于120px时进入紧凑模式
});

// 监听容器大小变化
useResizeObserver(tabBarRef, () => {
  // 容器大小变化时自动调整
  console.log('Container resized:', containerWidth.value);
});

// 监听标签数量变化
watch(
  () => props.tabs.length,
  () => {
    console.log('Tabs changed:', props.tabs.length);
  },
);

function switchTab(tabId: number) {
  emit('switch', tabId);
}

function closeTab(tabId: number) {
  emit('close', tabId);
}

// 格式化未读消息数
function formatUnread(count: number): string {
  return count > 99 ? '99+' : count.toString();
}
</script>

<template>
  <div class="tab-bar" ref="tabBarRef">
    <div class="tab-list" ref="tabListRef">
      <div
        v-for="tab in tabs"
        :key="getTabValue(tab, fieldMap.id)"
        class="tab-item"
        :class="{ active: currentTab === getTabValue(tab, fieldMap.id) }"
        :style="{ width: tabWidth }"
        @click="switchTab(getTabValue(tab, fieldMap.id))"
      >
        <div class="tab-content">
          <div class="avatar-wrapper">
            <img
              :src="getTabValue(tab, fieldMap.icon)"
              class="tab-icon"
              :alt="getTabValue(tab, fieldMap.title)"
            />
            <span v-if="getTabValue(tab, fieldMap.unread)" class="unread-badge">
              {{ formatUnread(getTabValue(tab, fieldMap.unread)) }}
            </span>
          </div>
          <span class="tab-title" :style="getTitleStyle()">
            {{ getTabValue(tab, fieldMap.title) }}
          </span>
        </div>
        <button
          class="close-btn"
          :class="{ 'show-on-hover': isCompact }"
          @click.stop="closeTab(getTabValue(tab, fieldMap.id))"
        >
          <i class="fas fa-times"></i>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tab-bar {
  height: 40px;
  padding: 8px 8px 0;
  display: flex;
  overflow: hidden;
  width: 100%;
}

.tab-list {
  display: flex;
  gap: 2px;
  overflow-x: auto;
  scrollbar-width: none;
  -ms-overflow-style: none;
  width: 100%;
}

.tab-list::-webkit-scrollbar {
  display: none;
}

.tab-item {
  height: 32px;
  background: #f1f3f4;
  border-radius: 8px 8px 0 0;
  display: flex;
  align-items: center;
  padding: 0 8px;
  position: relative;
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.tab-item:hover {
  background: #e0ffe5;
}

.tab-item.active {
  background: #e0ffe5;
}

.tab-content {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.avatar-wrapper {
  position: relative;
  flex-shrink: 0;
  width: 16px;
  height: 16px;
}

.tab-icon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  border-radius: 50%;
}

.unread-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 14px;
  height: 14px;
  padding: 0 3px;
  background: #f44336;
  color: white;
  border-radius: 7px;
  font-size: 10px;
  line-height: 14px;
  text-align: center;
  font-weight: bold;
  border: 1px solid #fff;
  box-sizing: border-box;
  transform: scale(0.9);
}

/* 紧凑模式下的未读角标调整 */
.tab-item[style*='width: 60px'] .unread-badge {
  transform: scale(0.8);
  top: -3px;
  right: -3px;
}

.tab-title {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 12px;
  color: #5f6368;
  transition: all 0.2s ease;
}

.active .tab-title {
  color: #202124;
}

.close-btn {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: none;
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  margin-left: 4px;
  flex-shrink: 0;
  opacity: 0;
  transition: all 0.2s ease;
}

.tab-item:hover .close-btn,
.tab-item.active .close-btn {
  opacity: 0.7;
}

/* 紧凑模式下只在hover和active时显示关闭按钮 */
.close-btn.show-on-hover {
  display: none;
}

.tab-item:hover .close-btn.show-on-hover,
.tab-item.active .close-btn.show-on-hover {
  display: flex;
  opacity: 0.7;
}

.close-btn:hover {
  background: #e8eaed;
  opacity: 1 !important;
}

/* 优化标签过渡动画 */
.tab-item {
  transition: all 0.3s ease;
}

.tab-title {
  transition: all 0.3s ease;
}

/* 紧凑模式下的样式调整 */
.tab-item[style*='width: 60px'] .tab-title {
  display: none;
}

.tab-item[style*='width: 60px'] .close-btn {
  position: absolute;
  right: 4px;
  top: 50%;
  transform: translateY(-50%);
}
</style>
