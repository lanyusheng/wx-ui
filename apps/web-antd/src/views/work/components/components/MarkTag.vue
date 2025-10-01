<script lang="ts">
import { defineComponent, ref } from 'vue';

import { Input, message, Modal } from 'ant-design-vue';

interface Tag {
  emoji: string;
  text: string;
  id?: number | string;
}

export default defineComponent({
  name: 'MarkTag',
  components: {
    Modal,
    Input,
  },
  props: {
    // 初始标签列表
    modelValue: {
      type: Array as () => Tag[],
      default: () => [],
    },
    // 最大标签数量
    maxTags: {
      type: Number,
      default: 10,
    },
  },
  emits: ['update:modelValue', 'tag-click', 'tag-add', 'tag-remove'],
  setup(props, { emit }) {
    // 内部状态
    const tagModalVisible = ref(false);
    const selectedEmoji = ref('');
    const tagText = ref('');

    // 处理传入的标签
    const tags = ref(props.modelValue || []);

    // 表情列表
    const emojiList = [
      '😀',
      '😁',
      '😂',
      '🤣',
      '😃',
      '😄',
      '😅',
      '😆',
      '😉',
      '😊',
      '😋',
      '😎',
      '😍',
      '😘',
      '😗',
      '😙',
      '😚',
      '🙂',
      '🤗',
      '🤔',
      '😐',
      '😑',
      '😶',
      '🙄',
      '😏',
      '😣',
      '😥',
      '😮',
      '🤐',
      '😯',
      '😪',
      '😫',
      '😴',
      '😌',
      '🤓',
      '😛',
      '😜',
      '😝',
      '🤤',
      '😒',
      '👍',
      '👎',
      '👌',
      '👋',
      '✌️',
      '🙏',
      '💪',
      '🙌',
      '❤️',
      '💔',
      '💯',
      '⭐',
      '🔥',
      '🎉',
      '🎂',
      '🎁',
    ];

    // 打开标签弹框
    const openTagModal = () => {
      if (tags.value.length >= props.maxTags) {
        message.warning(`最多只能添加${props.maxTags}个标签`);
        return;
      }

      tagModalVisible.value = true;
      selectedEmoji.value = '';
      tagText.value = '';
    };

    // 关闭标签弹框
    const closeTagModal = () => {
      tagModalVisible.value = false;
    };

    // 选择表情
    const selectEmoji = (emoji: string) => {
      selectedEmoji.value = emoji;
    };

    // 点击标签
    const handleTagClick = (tag: Tag) => {
      emit('tag-click', tag);
    };

    // 添加标签
    const handleAddTag = () => {
      if (!selectedEmoji.value) {
        message.warning('请选择一个表情');
        return;
      }

      if (!tagText.value.trim()) {
        message.warning('请输入标签名称');
        return;
      }

      const newTag: Tag = {
        emoji: selectedEmoji.value,
        text: tagText.value.trim(),
        id: Date.now(),
      };

      const newTags = [...tags.value, newTag];
      tags.value = newTags;
      emit('update:modelValue', newTags);
      emit('tag-add', newTag);

      // 关闭弹框
      closeTagModal();
    };

    return {
      tagModalVisible,
      selectedEmoji,
      tagText,
      tags,
      emojiList,
      openTagModal,
      closeTagModal,
      selectEmoji,
      handleTagClick,
      handleAddTag,
    };
  },
});
</script>

<template>
  <div class="mark-tag-container">
    <!-- 显示已有标签 -->
    <div class="tag-list">
      <div
        v-for="(tag, index) in tags"
        :key="index"
        class="tag-item"
        @click="handleTagClick(tag)"
      >
        <span class="emoji">{{ tag.emoji }}</span>
        <span class="tag-text">{{ tag.text }}</span>
      </div>

      <!-- 添加标签按钮 -->
      <div class="add-tag-btn" @click="openTagModal">
        <span class="plus-icon">+</span>
      </div>
    </div>

    <!-- 标签选择弹框 -->
    <Modal
      v-model:visible="tagModalVisible"
      title="添加标签"
      @ok="handleAddTag"
      @cancel="closeTagModal"
      :mask-closable="false"
      width="500px"
    >
      <div class="tag-modal-content">
        <div class="emoji-selector">
          <div class="section-title">选择表情</div>
          <div class="emoji-grid">
            <div
              v-for="emoji in emojiList"
              :key="emoji"
              class="emoji-item"
              :class="{ selected: selectedEmoji === emoji }"
              @click="selectEmoji(emoji)"
            >
              {{ emoji }}
            </div>
          </div>
        </div>

        <div class="tag-input">
          <div class="section-title">标签名称</div>
          <Input v-model:value="tagText" placeholder="请输入标签名称" />
        </div>
      </div>
    </Modal>
  </div>
</template>

<style lang="scss" scoped>
.mark-tag-container {
  width: 100%;

  .tag-list {
    display: flex;
    flex-wrap: nowrap;
    overflow-x: auto;
    gap: 8px;
    align-items: center;
    padding: 8px 0;

    // 隐藏滚动条但保留功能
    &::-webkit-scrollbar {
      height: 0;
      display: none;
    }
    scrollbar-width: none;

    .tag-item {
      display: flex;
      align-items: center;
      padding: 4px 12px;
      background-color: #f0f2f5;
      border-radius: 16px;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.3s;

      &:hover {
        background-color: #e6f7ff;
      }

      .emoji {
        margin-right: 6px;
        font-size: 16px;
      }

      .tag-text {
        font-size: 14px;
        color: #333;
      }
    }

    .add-tag-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background-color: #e6f7ff;
      border: 1px dashed #1890ff;
      cursor: pointer;
      flex-shrink: 0;

      &:hover {
        background-color: #bae7ff;
      }

      .plus-icon {
        font-size: 18px;
        color: #1890ff;
        line-height: 1;
      }
    }
  }
}

.tag-modal-content {
  display: flex;
  flex-direction: column;
  gap: 20px;

  .section-title {
    font-weight: 500;
    margin-bottom: 8px;
    color: #333;
  }

  .emoji-selector {
    .emoji-grid {
      display: grid;
      grid-template-columns: repeat(8, 1fr);
      gap: 8px;

      .emoji-item {
        display: flex;
        align-items: center;
        justify-content: center;
        height: 40px;
        font-size: 20px;
        border-radius: 4px;
        cursor: pointer;
        transition: all 0.2s;

        &:hover {
          background-color: #f5f5f5;
        }

        &.selected {
          background-color: #e6f7ff;
          border: 1px solid #1890ff;
        }
      }
    }
  }

  .tag-input {
    margin-top: 10px;
  }
}
</style>
