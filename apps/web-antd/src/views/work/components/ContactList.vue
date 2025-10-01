<template>
  <div class="contact-list">
    <div class="contact-header">
      <img :src="userStore.userInfo.avatar" class="avatar" />
      <span>{{ userStore.userInfo.name }}</span>
    </div>

    <div class="contacts">
      <div v-for="contact in chatStore.conversations"
           :key="contact.id"
           :class="['contact-item', contact.id === chatStore.currentChat ? 'active' : '']"
           @click="selectContact(contact.id)">
        <img :src="contact.avatar" class="avatar" />
        <div class="contact-info">
          <div class="contact-name">{{ contact.name }}</div>
          <div class="last-message">{{ contact.lastMessage }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useChatStore } from '#/store/chat'
import { useUserStore } from '@vben/stores'

const router = useRouter()
const chatStore = useChatStore()
const userStore = useUserStore()

const accounts = computed(() => userStore.accounts)
const currentAccountId = computed(() => userStore.currentUser?.id)

const selectAccount = (accountId: string) => {
  userStore.setCurrentAccount(accountId)

  // 获取当前账号的第一个会话
  const conversations = chatStore.currentAccountConversations
  if (conversations.length > 0) {
    router.push(`/chat/${conversations[0].id}`)
  } else {
    router.push('/chat')
  }
}

const selectContact = (contactId) => {
  chatStore.setCurrentChat(contactId)
  chatStore.loadChatHistory(contactId)
}
</script>

<style scoped>
.contact-list {
  width: 300px;
  border-right: 1px solid #eee;
}

.contact-header {
  padding: 20px;
  border-bottom: 1px solid #eee;
  display: flex;
  align-items: center;
  gap: 10px;
}

.contact-item {
  padding: 15px;
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
}

.contact-item:hover {
  background-color: #f5f5f5;
}

.active {
  background-color: #e3f2fd;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
}
</style>
