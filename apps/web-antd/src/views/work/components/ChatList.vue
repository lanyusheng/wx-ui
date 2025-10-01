<template>
  <div class="chat-list-panel">
    <div class="chat-list-header">
      <h2>聊天列表</h2>
      <div class="search-box">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="搜索聊天..."
        >
      </div>
    </div>
    <div class="chat-list"
         ref="chatListRef"
         @scroll="handleScroll">
      <div v-for="chat in filteredChats"
           :key="chat.id"
           class="chat-item"
           :class="{ active: chat.isSelected }"
           @click="handleChatSelect(chat.id)">
        <img :src="chat.avatar" :alt="chat.name">
        <div class="chat-info">
          <h3>{{ chat.name }}</h3>
          <p>{{ chat.lastMessage?.content || '暂无消息' }}</p>
        </div>
        <div class="chat-meta">
          <span v-if="chat.unreadCount" class="unread">
            {{ chat.unreadCount }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onActivated, nextTick, watch, onBeforeUnmount } from 'vue'
import { generateUUID } from '#/utils/uuid'
import {getRandomNumber,getRandomTime,getRandomMessage,MessageType,MessageStatus} from '#/mocks/data'
const chatListRef = ref<HTMLElement | null>(null)
const searchQuery = ref('')

// const currentUserId = computed(() => userStore.currentUser?.id || '')
// const currentChatId = computed(() => route.params.chatId as string)


// // 存储所有模拟会话数据
// const totalConversations: Conversation[] = []
//
// // 遍历每个模拟账号，为每个账号生成会话
// mockAccounts.forEach(account => {
//   // 随机生成每个账号的会话数量(100-300)
//   const conversationCount = getRandomNumber(100, 300)
//
//   // 为当前账号生成指定数量的会话
//   for (let i = 0; i < conversationCount; i++) {
//     // 生成唯一的会话ID
//     const conversationId = generateUUID()
//     // 使用递减计数器确保每个客户编号唯一
//     const customerNumber = customerCounter--
//     // 生成客户名称
//     const customerName = `客户${customerNumber}`
//     // 随机生成总页数(3-5页)
//     const totalPages = getRandomNumber(3, 5)
//
//     // 创建单个会话对象
//     const conversation: Conversation = {
//       id: conversationId,
//       type: 'private',
//       name: customerName,
//       // 根据客户信息生成随机头像
//       avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=agent${i}`,
//       // 70%概率没有未读消息，30%概率有1-5条未读消息
//       unreadCount: Math.random() > 0.7 ? Math.floor(Math.random() * 5) + 1 : 0,
//       // 设置会话参与者
//       participants: [account.id, `user${customerNumber}`],
//       // 5%概率被置顶
//       isPinned: Math.random() > 0.95,
//       // 10%概率被静音
//       isMuted: Math.random() > 0.9,
//       // 生成随机的最后活动时间
//       lastActiveTime: getRandomTime(),
//       // 消息分页相关设置
//       loadedPages: 0,
//       pageSize: 20,
//       totalPages,
//       hasMoreMessages: true,
//       // 生成最后一条消息
//       lastMessage: {
//         id: generateUUID(),
//         chatId: conversationId,
//         // 50%概率是账号发送，50%概率是客户发送
//         senderId: Math.random() > 0.5 ? account.id : `user${customerNumber}`,
//         content: getRandomMessage(customerName, 1),
//         type: MessageType.TEXT,
//         status: MessageStatus.DELIVERED,
//         timestamp: getRandomTime(2),
//         // 70%概率已读
//         isRead: Math.random() > 0.3
//       }
//     }
//
//     totalConversations.push(conversation)
//   }
// })
//
// // 导出模拟会话数据
// export const mockConversations = totalConversations
//




// 获取当前账号的会话列表
const currentChats = computed(() => {
  const accountId = currentUserId.value
  if (!accountId) return []
  return chatStore.chatsByAccount[accountId] || []
})

// 过滤会话列表
const filteredChats = computed(() => {
  const chats = currentChats.value
  if (!searchQuery.value) return chats
  return chats.filter(chat =>
    chat.name.toLowerCase().includes(searchQuery.value.toLowerCase())
  )
})

// 处理会话选择
const handleChatSelect = (chatId: string) => {
  if (!currentUserId.value) return

  // 获取当前会话
  const chat = currentChats.value.find(c => c.id === chatId)
  if (!chat) return

  // 如果已经选中，不需要重复操作
  if (chat.isSelected) return

  // 选择会话
  chatStore.selectChat(currentUserId.value, chatId)
}

// 处理滚动
const handleScroll = () => {
  if (!chatListRef.value) return
  const { scrollTop } = chatListRef.value

  // 保存当前账号的滚动位置
  const currentAccount = chatStore.currentAccount
  if (currentAccount) {
    chatStore.saveListScrollPosition(currentAccount.id, scrollTop)
  }
}

// 组件挂载时恢复滚动位置
onMounted(() => {
  if (!chatListRef.value) return
  const currentAccount = chatStore.currentAccount
  if (currentAccount) {
    const savedPosition = chatStore.getListScrollPosition(currentAccount.id)
    chatListRef.value.scrollTo({
      top: savedPosition,
      behavior: 'instant'
    })
  }
})

// 组件卸载前保存滚动位置
onBeforeUnmount(() => {
  const currentAccount = chatStore.currentAccount
  if (currentAccount && chatListRef.value) {
    chatStore.saveListScrollPosition(currentAccount.id, chatListRef.value.scrollTop)
  }
})

// 监听账号变化
watch(() => currentUserId.value, (newId) => {
  if (newId) {
    chatStore.setCurrentAccount(newId)
  }
})

const formatTime = (timestamp?: Date) => {
  if (!timestamp) return ''
  return new Date(timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  })
}
</script>

<style scoped>
.chat-list-panel {
  width: 280px;
  background: white;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

.chat-list-header {
  padding: 15px;
  border-bottom: 1px solid #eee;
}

.chat-list-header h2 {
  font-size: 16px;
  margin-bottom: 10px;
}

.search-box input {
  width: 100%;
  padding: 8px;
  border: 1px solid #eee;
  border-radius: 4px;
  font-size: 14px;
}

.chat-list {
  flex: 1;
  overflow-y: auto;
}

.chat-item {
  display: flex;
  align-items: center;
  padding: 12px 15px;
  cursor: pointer;
  border-bottom: 1px solid #f5f5f5;
}

.chat-item:hover {
  background: rgba(33, 150, 243, 0.05);
}

.chat-item.active {
  background: #e3f2fd;
}

.chat-item img {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  margin-right: 12px;
}

.chat-info {
  flex: 1;
  min-width: 0;
}

.chat-info h3 {
  font-size: 14px;
  margin: 0 0 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.chat-info p {
  font-size: 13px;
  color: #666;
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.chat-meta {
  text-align: right;
  min-width: 60px;
  margin-left: 8px;
}

.time {
  font-size: 12px;
  color: #999;
  display: block;
  margin-bottom: 4px;
}

.unread {
  display: inline-block;
  min-width: 18px;
  height: 18px;
  padding: 0 6px;
  background: #2196F3;
  color: white;
  border-radius: 9px;
  font-size: 12px;
  line-height: 18px;
  text-align: center;
}
</style>
