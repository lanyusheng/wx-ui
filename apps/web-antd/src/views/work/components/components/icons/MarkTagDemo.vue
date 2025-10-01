<script setup lang="ts">
import { ref } from 'vue';

import { MarkTag } from '../icons';

interface Tag {
  emoji: string;
  text: string;
  id?: number | string;
}

// 示例标签数据
const tags = ref<Tag[]>([
  { emoji: '😀', text: '开心', id: 1 },
  { emoji: '😢', text: '伤心', id: 2 },
  { emoji: '😡', text: '生气', id: 3 },
  { emoji: '❤️', text: '喜欢', id: 4 },
]);

const lastClickedTag = ref<null | Tag>(null);

// 处理标签点击
const handleTagClick = (tag: Tag) => {
  lastClickedTag.value = tag;
  console.log('标签被点击:', tag);
};
</script>

<template>
  <div class="mark-tag-demo">
    <h2>标签组件示例</h2>

    <div class="demo-section">
      <h3>基本用法</h3>
      <MarkTag v-model="tags" @tag-click="handleTagClick" />
    </div>

    <div class="demo-section">
      <h3>点击事件</h3>
      <p>
        点击标签结果:
        {{
          lastClickedTag
            ? `${lastClickedTag.emoji} ${lastClickedTag.text}`
            : '无'
        }}
      </p>
    </div>

    <div class="demo-section">
      <h3>当前标签列表</h3>
      <div class="tag-list-display">
        <div v-for="(tag, index) in tags" :key="index" class="tag-display">
          {{ tag.emoji }} {{ tag.text }}
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.mark-tag-demo {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;

  h2 {
    margin-bottom: 20px;
    font-size: 24px;
    font-weight: 500;
    color: #333;
  }

  .demo-section {
    margin-bottom: 30px;
    padding: 20px;
    border: 1px solid #e8e8e8;
    border-radius: 8px;

    h3 {
      margin-bottom: 15px;
      font-size: 18px;
      font-weight: 500;
      color: #333;
    }

    p {
      margin-top: 10px;
      padding: 8px;
      background-color: #f5f5f5;
      border-radius: 4px;
    }
  }

  .tag-list-display {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;

    .tag-display {
      padding: 6px 12px;
      background-color: #f5f5f5;
      border-radius: 16px;
      font-size: 14px;
    }
  }
}
</style>
