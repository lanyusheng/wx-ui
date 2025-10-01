<script setup lang="ts">
import { ref } from 'vue';
import { Button, Input, Card, Avatar, message } from 'ant-design-vue';
import { MarkTag } from './components/icons';

interface Tag {
  emoji: string;
  text: string;
  id?: string | number;
}

interface ChatMessage {
  id: number;
  content: string;
  sender: 'user' | 'other';
  timestamp: Date;
  tags?: Tag[];
}

// 标签数据
const availableTags = ref<Tag[]>([
  { emoji: '😀', text: '开心', id: 1 },
  { emoji: '😢', text: '伤心', id: 2 },
  { emoji: '😡', text: '生气', id: 3 },
  { emoji: '❤️', text: '喜欢', id: 4 },
  { emoji: '👍', text: '赞同', id: 5 },
]);

// 聊天消息
const messages = ref<ChatMessage[]>([
  {
    id: 1,
    content: '你好，有什么我可以帮助你的吗？',
    sender: 'other',
    timestamp: new Date(Date.now() - 3600000),
    tags: [availableTags.value[0], availableTags.value[4]],
  },
  {
    id: 2,
    content: '我想了解一下你们的产品功能',
    sender: 'user',
    timestamp: new Date(Date.now() - 3000000),
    tags: [availableTags.value[2]],
  },
  {
    id: 3,
    content: '我们的产品有以下功能：1. 实时聊天 2. 文件共享 3. 视频会议 4. 团队协作',
    sender: 'other',
    timestamp: new Date(Date.now() - 2400000),
    tags: [],
  },
]);

// 当前输入文本
const inputText = ref('');

// 当前选中的消息
const selectedMessage = ref<ChatMessage | null>(null);

// 为选中的消息设置标签
const setMessageTags = (tags: Tag[]) => {
  if (selectedMessage.value) {
    const msgIndex = messages.value.findIndex(msg => msg.id === selectedMessage.value?.id);
    if (msgIndex !== -1) {
      messages.value[msgIndex].tags = [...tags];
    }
  }
};

// 选中消息
const selectMessage = (message: ChatMessage) => {
  selectedMessage.value = message;
};

// 发送消息
const sendMessage = () => {
  if (!inputText.value.trim()) return;

  const newMessage: ChatMessage = {
    id: Date.now(),
    content: inputText.value,
    sender: 'user',
    timestamp: new Date(),
    tags: [],
  };

  messages.value.push(newMessage);
  inputText.value = '';

  // 模拟回复
  setTimeout(() => {
    const replyMessage: ChatMessage = {
      id: Date.now() + 1,
      content: '我已收到您的消息，正在处理中...',
      sender: 'other',
      timestamp: new Date(),
      tags: [],
    };

    messages.value.push(replyMessage);
  }, 1000);
};

// 处理标签点击
const handleTagClick = (tag: Tag) => {
  message.info(`点击了标签: ${tag.emoji} ${tag.text}`);
};
</script>

<template>
  <div class="chat-page">
    <Card title="聊天示例 - 带标签功能" class="chat-card">
      <div class="messages-container">
        <div
          v-for="msg in messages"
          :key="msg.id"
          class="message"
          :class="[
            msg.sender === 'user' ? 'user-message' : 'other-message',
            selectedMessage?.id === msg.id ? 'selected' : ''
          ]"
          @click="selectMessage(msg)"
        >
          <div class="message-header">
            <Avatar :style="{ backgroundColor: msg.sender === 'user' ? '#1890ff' : '#87d068' }">
              {{ msg.sender === 'user' ? 'U' : 'A' }}
            </Avatar>
            <span class="timestamp">{{ msg.timestamp.toLocaleTimeString() }}</span>
          </div>

          <div class="message-content">
            {{ msg.content }}
          </div>

          <div class="message-footer" v-if="msg.tags && msg.tags.length > 0">
            <div class="tag-list">
              <div v-for="tag in msg.tags" :key="tag.id" class="chat-tag">
                <span class="emoji">{{ tag.emoji }}</span>
                <span class="tag-text">{{ tag.text }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="chat-footer">
        <div class="selected-message-info" v-if="selectedMessage">
          <div class="selected-indicator">已选中消息：</div>
          <div class="selected-content">{{ selectedMessage.content.slice(0, 30) }}{{ selectedMessage.content.length > 30 ? '...' : '' }}</div>
          <Button size="small" @click="selectedMessage = null">取消选择</Button>
        </div>

        <div class="tag-selector" v-if="selectedMessage">
          <div class="section-title">为消息添加标签：</div>
          <MarkTag
            v-model="selectedMessage.tags"
            @tag-click="handleTagClick"
            @tag-add="tag => message.success(`添加了标签: ${tag.emoji} ${tag.text}`)"
          />
        </div>

        <div class="input-area">
          <Input.TextArea
            v-model:value="inputText"
            placeholder="请输入消息..."
            :rows="3"
            :disabled="!!selectedMessage"
          />
          <div class="send-btn-container">
            <Button type="primary" @click="sendMessage" :disabled="!inputText.trim() || !!selectedMessage">
              发送
            </Button>
          </div>
        </div>
      </div>
    </Card>
  </div>
</template>

<style lang="scss" scoped>
.chat-page {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
}

.chat-card {
  min-height: 600px;
  display: flex;
  flex-direction: column;

  :deep(.ant-card-body) {
    flex: 1;
    display: flex;
    flex-direction: column;
    padding: 0;
  }
}

.messages-container {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  background-color: #f5f5f5;

  .message {
    margin-bottom: 16px;
    max-width: 70%;
    padding: 12px;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.3s;

    &.user-message {
      align-self: flex-end;
      margin-left: auto;
      background-color: #e6f7ff;
      border: 1px solid #91d5ff;
    }

    &.other-message {
      align-self: flex-start;
      background-color: white;
      border: 1px solid #e8e8e8;
    }

    &.selected {
      box-shadow: 0 0 0 2px #1890ff;
    }

    .message-header {
      display: flex;
      align-items: center;
      margin-bottom: 8px;

      .timestamp {
        margin-left: 8px;
        font-size: 12px;
        color: #999;
      }
    }

    .message-content {
      word-break: break-word;
      line-height: 1.5;
    }

    .message-footer {
      margin-top: 8px;

      .tag-list {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;

        .chat-tag {
          display: flex;
          align-items: center;
          padding: 2px 8px;
          background-color: rgba(0, 0, 0, 0.05);
          border-radius: 12px;
          font-size: 12px;

          .emoji {
            margin-right: 4px;
          }
        }
      }
    }
  }
}

.chat-footer {
  padding: 16px;
  border-top: 1px solid #e8e8e8;

  .selected-message-info {
    display: flex;
    align-items: center;
    margin-bottom: 12px;
    padding: 8px;
    background-color: #f5f5f5;
    border-radius: 4px;

    .selected-indicator {
      font-weight: 500;
      margin-right: 8px;
    }

    .selected-content {
      flex: 1;
      margin-right: 12px;
      color: #666;
    }
  }

  .tag-selector {
    margin-bottom: 16px;

    .section-title {
      font-weight: 500;
      margin-bottom: 8px;
    }
  }

  .input-area {
    display: flex;
    align-items: flex-end;

    .send-btn-container {
      margin-left: 12px;
    }
  }
}
</style>
