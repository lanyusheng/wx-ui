<template>
  <MediaPreview
    v-if="preview.show"
    :show="preview.show"
    :type="preview.type"
    :url="preview.url"
    :title="preview.title"
    :poster="preview.poster"
    @close="closePreview"
    @download="downloadMedia"
  />
  <div class="chat-window">
    <div class="chat-header">
      <div class="customer-info">
        <div class="customer-avatar">
          <img :src="currentChat?.avatar" :alt="currentChat?.name">
          <span class="status-dot"></span>
        </div>
        <div class="customer-details">
          <h2>{{ currentChat?.name }}</h2>
          <span class="status">最后在线时间 {{ formatTime(currentChat?.lastActiveTime) }}</span>
        </div>
      </div>
      <div class="chat-actions">
        <button class="action-btn">
          <i class="fas fa-search"></i>
        </button>
        <button class="action-btn">
          <i class="fas fa-ellipsis-v"></i>
        </button>
      </div>
    </div>

    <div class="chat-messages"
         ref="messagesContainer"
         :data-chat-id="chatStore.currentChat"
         @scroll="handleScroll"
         :style="{ scrollBehavior: isLoadingHistory ? 'auto' : 'smooth' }">
      <div v-if="isLoadingHistory" class="loading-history">
        <div class="loading-spinner">
          <i class="fas fa-spinner fa-spin"></i>
          <span>加载历史消息...</span>
        </div>
      </div>
      <div class="messages-wrapper">
        <div v-for="message in messages"
             :key="message.id"
             :class="['message', message.senderId === currentUser?.id ? 'sent' : 'received',
                     message.status === 'error' ? 'error' : '']"
             :data-id="message.id">
          <img v-if="message.senderId !== currentUser?.id"
               :src="currentChat?.avatar"
               :alt="currentChat?.name">
          <div class="message-content">
            <div class="message-sender">{{ getSenderName(message) }}</div>

            <!-- 文本消息 -->
            <div v-if="message.type === 'TEXT'" class="message-bubble text-message">
              {{ message.content }}
            </div>

            <!-- 图片消息 -->
            <div v-else-if="message.type === 'IMAGE'" class="message-bubble image-message" @click="previewImage(message)">
              <img :src="message.thumbnailUrl || message.fileUrl"
                   :style="getImageStyle(message)"
                   :alt="message.fileName || '图片'"
                   loading="lazy">
            </div>

            <!-- 视频消息 -->
            <div v-else-if="message.type === 'VIDEO'" class="message-bubble video-message" @click="previewVideo(message)">
              <div class="video-container" :style="getImageStyle(message)">
                <img :src="message.thumbnailUrl" :alt="message.fileName || '视频'">
                <div class="play-button">
                  <i class="fas fa-play"></i>
                </div>
                <span class="duration">{{ formatDuration(message.fileDuration) }}</span>
              </div>
            </div>

            <!-- 文件消息 -->
            <div v-else-if="message.type === 'FILE'" class="message-bubble file-message">
              <div class="file-container" @click="downloadFile(message)">
                <i class="fas fa-file"></i>
                <div class="file-info">
                  <div class="file-name">{{ message.fileName }}</div>
                  <div class="file-size">{{ formatFileSize(message.fileSize) }}</div>
                </div>
                <i class="fas fa-download"></i>
              </div>
            </div>

            <!-- 语音消息 -->
            <div v-else-if="message.type === 'VOICE'" class="message-bubble voice-message" @click="playVoice(message)">
              <div class="voice-container">
                <i class="fas" :class="isPlayingMessage(message) ? 'fa-pause' : 'fa-play'"></i>
                <div class="voice-wave">
                  <div class="wave-line" v-for="i in 5" :key="i"
                       :class="{ 'playing': isPlayingMessage(message) }"></div>
                </div>
                <span class="duration">{{ formatDuration(message.fileDuration) }}</span>
              </div>
            </div>

            <div class="message-meta">
              <span class="time">{{ formatTime(message.timestamp) }}</span>
              <span v-if="message.senderId === currentUserId" class="status">
                <i :class="getMessageStatusIcon(message.status)" :title="getMessageStatusText(message.status)"></i>
              </span>
            </div>
            <div v-if="message.error" class="message-error">
              {{ message.error.message }}
            </div>
          </div>
          <div class="message-actions">
            <button class="message-action-btn">
              <i class="fas fa-reply"></i>
            </button>
            <button class="message-action-btn">
              <i class="fas fa-copy"></i>
            </button>
            <button v-if="message.senderId === currentUser?.id"
                    class="message-action-btn">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
      </div>
    </div>

    <button class="scroll-bottom-btn"
            @click="scrollToBottom"
            :data-count="unreadCount"
            title="滚动到底部">
      <i class="fas fa-chevron-down"></i>
    </button>

    <div class="chat-input">
      <div class="input-wrapper">
        <div class="upload-buttons">
          <input type="file"
                 ref="fileInput"
                 @change="handleFileUpload"
                 accept="*/*"
                 style="display: none">
          <input type="file"
                 ref="imageInput"
                 @change="handleImageUpload"
                 accept="image/*"
                 style="display: none">
          <input type="file"
                 ref="videoInput"
                 @change="handleVideoUpload"
                 accept="video/*"
                 style="display: none">

          <button class="attachment-btn" @click="openFileUpload('file')" title="上传文件">
            <i class="fas fa-paperclip"></i>
          </button>
          <button class="attachment-btn" @click="openFileUpload('image')" title="上传图片">
            <i class="fas fa-image"></i>
          </button>
          <button class="attachment-btn" @click="openFileUpload('video')" title="上传视频">
            <i class="fas fa-video"></i>
          </button>
        </div>

        <textarea v-model="newMessage"
                  placeholder="发送消息..."
                  rows="1"
                  @keydown.enter.prevent="handleSend"
                  @input="autoResize"></textarea>

        <div class="input-actions">
          <div class="emoji-container">
            <button class="emoji-btn" @click.stop="toggleEmojiPicker">
              <i class="far fa-smile"></i>
            </button>
            <EmojiPicker v-if="showEmojiPicker"
                        :show="showEmojiPicker"
                        @select="insertEmoji"
                        @click.stop />
          </div>
        </div>
      </div>
      <button class="send-btn" @click="handleSend" :disabled="!canSend">
        <i class="fas fa-paper-plane"></i>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUpdated, nextTick, watch, onBeforeUnmount } from 'vue'
import { useChatStore } from '#/store/chat'
import { useUserStore } from '@vben/stores'
import { MessageType, MessageStatus } from '#/types/chat'
import { generateUUID } from '#/utils/uuid'
import { useRouter } from 'vue-router'
// import MessageIdGenerator from '#/utils/messageId'
import MediaPreview from './MediaPreview.vue'
import EmojiPicker from './EmojiPicker.vue'

const props = defineProps<{
  chatId: string
}>()

const chatStore = useChatStore()
const userStore = useUserStore()
const router = useRouter()

const messagesContainer = ref<HTMLElement | null>(null)
const newMessage = ref('')
const showScrollButton = ref(false)
const unreadCount = ref(0)
const isLoadingHistory = ref(false)
const hasMoreMessages = computed(() => currentChat.value?.hasMoreMessages ?? false)

const currentUser = computed(() => userStore.currentUser)
const currentChat = computed(() => {
  if (!props.chatId) return null
  return chatStore.getCurrentChats().find(chat => chat.id === props.chatId)
})
const messages = computed(() => chatStore.messagesByChat[props.chatId] || [])

const currentUserId = computed(() => userStore.currentUser?.id || '')

const formatTime = (timestamp?: Date) => {
  if (!timestamp) return ''
  return new Date(timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  })
}

const handleSend = async () => {
  if (!newMessage.value.trim() || !props.chatId || !currentUser.value) return

  // 获取当前会话
  const chat = chatStore.getCurrentChats().find(chat => chat.id === props.chatId)
  if (!chat) return

  // 获取接收者ID
  const receiverId = chat.participants.find(id => id !== currentUserId.value)
  if (!receiverId) return

  const message = {
    id: MessageIdGenerator.generate(),
    chatId: props.chatId,
    senderId: currentUser.value.id,
    receiverId, // 添加接收者ID
    content: newMessage.value,
    timestamp: new Date(),
    type: MessageType.TEXT,
    status: MessageStatus.SENDING,
    isRead: false
  }

  // 添加消息到列表
  if (!chatStore.messagesByChat[props.chatId]) {
    chatStore.messagesByChat[props.chatId] = []
  }
  chatStore.messagesByChat[props.chatId] = [
    ...chatStore.messagesByChat[props.chatId],
    message
  ]

  newMessage.value = ''

  // 发送新消息时滚动到底部
  await scrollToBottom()

  // 模拟发送延迟和随机状态
  setTimeout(() => {
    // 随机生成消息状态
    const statuses = [
      MessageStatus.SENT,
      MessageStatus.FAILED,
      MessageStatus.ERROR,
      MessageStatus.DELIVERED,
      MessageStatus.READ
    ]
    const randomStatus = statuses[Math.floor(Math.random() * statuses.length)]

    // 更新消息状态
    const messages = chatStore.messagesByChat[props.chatId]
    const index = messages.findIndex(m => m.id === message.id)
    if (index !== -1) {
      messages[index] = {
        ...messages[index],
        status: randomStatus
      }
    }

    // 只有在消息发送成功时才模拟回复
    if (randomStatus === MessageStatus.SENT ||
        randomStatus === MessageStatus.DELIVERED ||
        randomStatus === MessageStatus.READ) {

      // 获取当前会话的客户信息
      const currentChat = chatStore.getCurrentChats().find(chat => chat.id === props.chatId)
      if (!currentChat) return

      // 使用当前会话的客户ID
      const customerId = currentChat.participants.find(id => id !== currentUserId.value)
      if (!customerId) return

      // 模拟回复
      const reply = {
        id: MessageIdGenerator.generate(),
        chatId: props.chatId,
        senderId: customerId,
        receiverId: currentUserId.value,
        content: `回复: ${message.content}`,
        timestamp: new Date(),
        type: MessageType.TEXT,
        status: MessageStatus.SENT,
        isRead: false
      }

      chatStore.messagesByChat[props.chatId] = [
        ...chatStore.messagesByChat[props.chatId],
        reply
      ]

      // 更新最后一条消息
      chatStore.updateLastMessage(props.chatId, reply)

      // 收到回复时，只有在接近底部时才滚动
      nextTick(() => {
        const { scrollTop, scrollHeight, clientHeight } = messagesContainer.value || {}
        const isNearBottom = scrollHeight && scrollTop && clientHeight &&
          (scrollHeight - scrollTop - clientHeight < 100)
        if (isNearBottom) {
          scrollToBottom()
        }
      })
    }
  }, 1000)
}

const autoResize = (e: Event) => {
  const textarea = e.target as HTMLTextAreaElement
  textarea.style.height = 'auto'
  textarea.style.height = textarea.scrollHeight + 'px'
}

const scrollToBottom = async (smooth = true) => {
  if (!messagesContainer.value) return

  // 使用 requestAnimationFrame 确保在下一帧执行滚动
  requestAnimationFrame(() => {
    const maxScroll = messagesContainer.value!.scrollHeight - messagesContainer.value!.clientHeight
    messagesContainer.value!.scrollTo({
      top: maxScroll,
      behavior: smooth ? 'smooth' : 'instant' // 使用 instant 代替 auto
    })
  })
}

const handleScroll = () => {
  if (!messagesContainer.value || isScrolling.value) return

  isScrolling.value = true
  requestAnimationFrame(async () => {
    if (!messagesContainer.value) return

    const { scrollTop, scrollHeight, clientHeight } = messagesContainer.value

    // 保存滚动位置
    saveScrollPosition()

    // 检查是否需要加载更多消息（距离顶部小于 100px）
    const currentChat = chatStore.getCurrentChats().find(chat => chat.id === props.chatId)
    if (currentChat?.hasMoreMessages && scrollTop < 100 && !isLoadingHistory.value) {
      //console.log(`触发加载历史消息, 当前滚动位置: ${scrollTop}`)
      isLoadingHistory.value = true

      try {
        // 记录当前第一条消息的元素和位置
        const firstMessage = messagesContainer.value.querySelector('.message')
        const oldHeight = scrollHeight
        const oldScrollTop = scrollTop

        // 加载历史消息
        const newMessages = await chatStore.loadHistoryMessages(props.chatId)

        if (newMessages.length > 0) {
          // 等待消息渲染
          await nextTick()

          // 如果找到第一条消息元素，使用它的位置
          if (firstMessage) {
            const newPosition = firstMessage.getBoundingClientRect().top + window.pageYOffset
            messagesContainer.value.scrollTo({
              top: newPosition,
              behavior: 'instant'
            })
          } else {
            // 否则使用计算的位置
            const newScrollTop = messagesContainer.value.scrollHeight - oldHeight + oldScrollTop
            messagesContainer.value.scrollTo({
              top: newScrollTop,
              behavior: 'instant'
            })
          }

          //console.log(`加载了 ${newMessages.length} 条历史消息`)
        } else {
          //console.log('没有更多历史消息了')
          currentChat.hasMoreMessages = false

          // 显示没有更多消息的提示
          const toast = document.createElement('div')
          toast.className = 'no-more-messages'
          toast.textContent = '没有更多消息了'
          messagesContainer.value.insertBefore(toast, messagesContainer.value.firstChild)

          // 3秒后移除提示
          setTimeout(() => {
            toast.remove()
          }, 3000)
        }
      } catch (error) {
        console.error('加载历史消息失败:', error)
        // 显示错误提示
        const errorToast = document.createElement('div')
        errorToast.className = 'error-toast'
        errorToast.textContent = '加载消息失败，请重试'
        messagesContainer.value.insertBefore(errorToast, messagesContainer.value.firstChild)

        // 3秒后移除错误提示
        setTimeout(() => {
          errorToast.remove()
        }, 3000)
      } finally {
        // 延迟重置加载状态，防止快速重复触发
        setTimeout(() => {
          isLoadingHistory.value = false
        }, 500)
      }
    }

    isScrolling.value = false
  })
}

const saveScrollPosition = () => {
  if (!messagesContainer.value || !currentUserId.value) return
  const scrollPosition = messagesContainer.value.scrollTop
  const maxScroll = messagesContainer.value.scrollHeight - messagesContainer.value.clientHeight

  //console.log(`会话ID: ${props.chatId}, 账号ID: ${currentUserId.value}, 保存滚动位置: ${scrollPosition}, 最大滚动: ${maxScroll}`)

  // 如果滚动到底部，就保存最大滚动位置
  if (maxScroll - scrollPosition < 100) {
    chatStore.saveChatScrollPosition(currentUserId.value, props.chatId, maxScroll)
    //console.log(`会话ID: ${props.chatId}, 账号ID: ${currentUserId.value}, 滚动到底部, 保存最大位置: ${maxScroll}`)
  } else {
    chatStore.saveChatScrollPosition(currentUserId.value, props.chatId, scrollPosition)
  }
}

const restoreScrollPosition = async () => {
  if (!messagesContainer.value || !currentUserId.value) return

  // 获取保存的滚动位置
  const savedPosition = chatStore.getChatScrollPosition(currentUserId.value, props.chatId)

  // 使用 requestAnimationFrame 确保在布局完成后执行滚动
  requestAnimationFrame(() => {
    const maxScroll = messagesContainer.value!.scrollHeight - messagesContainer.value!.clientHeight

    // 使用 instant 行为立即设置位置，避免动画
    messagesContainer.value!.scrollTo({
      top: savedPosition >= maxScroll - 100 ? maxScroll : savedPosition,
      behavior: 'instant'
    })

    // 在下一帧恢复平滑滚动
    requestAnimationFrame(() => {
      if (messagesContainer.value) {
        messagesContainer.value.style.scrollBehavior = 'smooth'
      }
    })
  })
}

// 修改 watch 监听逻辑
watch(() => props.chatId, async (newChatId) => {
  if (!newChatId || !currentUserId.value || !messagesContainer.value) return

  // 清除未读消息数
  const chat = chatStore.getCurrentChats().find(chat => chat.id === newChatId)
  if (chat) {
    chat.unreadCount = 0
  }

  // 切换会话前先禁用滚动动画
  messagesContainer.value.style.scrollBehavior = 'instant'

  // 如果有消息和滚动位置记录，直接恢复
  if (chatStore.messagesByChat[newChatId]) {
    // 使用 requestAnimationFrame 等待 DOM 更新
    requestAnimationFrame(() => {
      restoreScrollPosition()
    })
  } else {
    // 加载新消息
    await chatStore.selectChat(currentUserId.value, newChatId)

    // 使用 requestAnimationFrame 等待 DOM 更新
    requestAnimationFrame(() => {
      scrollToBottom(false)
    })
  }
})

// 修改 onMounted
onMounted(async () => {
  if (!messagesContainer.value || !currentUserId.value || !props.chatId) return

  // 清除未读消息数
  const chat = chatStore.getCurrentChats().find(chat => chat.id === props.chatId)
  if (chat) {
    chat.unreadCount = 0
  }

  //console.log(`初始化会话: ${props.chatId}`)
  const savedPosition = chatStore.getChatScrollPosition(currentUserId.value, props.chatId)
  //console.log(`会话保存的滚动位置: ${savedPosition}`)

  // 如果有消息和滚动位置记录，直接恢复
  if (chatStore.messagesByChat[props.chatId] && savedPosition > 0) {
    //console.log(`会话有历史消息和滚动位置，直接恢复`)
    await restoreScrollPosition()
  } else {
    // 没有消息或滚动位置记录，需要加载消息
    //console.log(`会话无历史消息或滚动位置，加载新消息`)
    await chatStore.selectChat(currentUserId.value, props.chatId)

    // 等待消息完全渲染
    await new Promise(resolve => setTimeout(resolve, 100))
    await nextTick()

    // 新会话滚动到底部
    await scrollToBottom(false)
  }

  // 监听滚动事件
  messagesContainer.value.addEventListener('scroll', handleScroll)

  // 添加 will-change 提示浏览器优化滚动
  messagesContainer.value.style.willChange = 'scroll-position'

  // 添加 CSS 属性优化滚动性能
  messagesContainer.value.style.cssText += `
    -webkit-overflow-scrolling: touch;
    scroll-behavior: smooth;
    overscroll-behavior: contain;
    contain: strict;
  `
})

const getMessageStatusText = (status: MessageStatus): string => {
  const statusMap: Record<MessageStatus, string> = {
    [MessageStatus.SENDING]: '发送中',
    [MessageStatus.SENT]: '已发送',
    [MessageStatus.DELIVERED]: '已送达',
    [MessageStatus.READ]: '已读',
    [MessageStatus.FAILED]: '发送失败',
    [MessageStatus.RECALLED]: '已撤回',
    [MessageStatus.ERROR]: '发送失败'
  }
  return statusMap[status]
}

const getMessageStatusIcon = (status: MessageStatus): string => {
  const iconMap: Record<MessageStatus, string> = {
    [MessageStatus.SENDING]: 'fas fa-spinner fa-spin',
    [MessageStatus.SENT]: 'fas fa-check',
    [MessageStatus.DELIVERED]: 'fas fa-check-double',
    [MessageStatus.READ]: 'fas fa-check-double text-primary',
    [MessageStatus.FAILED]: 'fas fa-exclamation-circle',
    [MessageStatus.RECALLED]: 'fas fa-undo',
    [MessageStatus.ERROR]: 'fas fa-exclamation-circle'
  }
  return iconMap[status]
}

// 保存滚动位置
onBeforeUnmount(() => {
  if (messagesContainer.value) {
    messagesContainer.value.removeEventListener('scroll', handleScroll)
    saveScrollPosition()
  }
})

// 格式化文件大小
const formatFileSize = (bytes?: number) => {
  if (!bytes) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  let size = bytes
  let unitIndex = 0
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024
    unitIndex++
  }
  return `${size.toFixed(1)} ${units[unitIndex]}`
}

// 格式化时长
const formatDuration = (seconds?: number) => {
  if (!seconds) return '0:00'
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = Math.floor(seconds % 60)
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
}

// 获取图片样式
const getImageStyle = (message: Message) => {
  if (!message.width || !message.height) return {}
  const ratio = message.width / message.height
  if (ratio > 1) {
    return { width: '300px', height: `${300 / ratio}px` }
  } else {
    return { width: `${400 * ratio}px`, height: '400px' }
  }
}

// 添加预览状态
const preview = ref({
  show: false,
  type: '' as 'image' | 'video',
  url: '',
  title: '',
  poster: ''
})

// 预览图片
const previewImage = (message: Message) => {
  preview.value = {
    show: true,
    type: 'image',
    url: message.fileUrl || '',
    title: message.fileName || '图片',
    poster: ''
  }
}

// 预览视频
const previewVideo = (message: Message) => {
  preview.value = {
    show: true,
    type: 'video',
    url: message.fileUrl || '',
    title: message.fileName || '视频',
    poster: message.thumbnailUrl || ''
  }
}

// 关闭预览
const closePreview = () => {
  preview.value.show = false
}

// 下载媒体文件
const downloadMedia = () => {
  const { url, title } = preview.value
  if (!url) return

  const link = document.createElement('a')
  link.href = url
  link.download = title
  link.target = '_blank'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

// 下载文件
const downloadFile = (message: Message) => {
  if (!message.fileUrl) return

  const link = document.createElement('a')
  link.href = message.fileUrl
  link.download = message.fileName || '未命名文件'
  link.target = '_blank'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

// 播放语音
const playVoice = (message: Message) => {
  if (isPlaying.value[message.id]) {
    // 如果正在播放，就停止播放
    isPlaying.value[message.id] = false
  } else {
    // 停止其他正在播放的语音
    Object.keys(isPlaying.value).forEach(key => {
      isPlaying.value[key] = false
    })
    // 开始播放当前语音
    isPlaying.value[message.id] = true

    // 模拟播放结束
    setTimeout(() => {
      isPlaying.value[message.id] = false
    }, message.fileDuration ? message.fileDuration * 1000 : 3000)
  }
}

// 添加 isPlaying 方法（用于语音消息）
const isPlaying = ref<Record<string, boolean>>({})
const isPlayingMessage = (message: Message) => {
  return isPlaying.value[message.id] || false
}

// 在 script setup 中添加 getSenderName 方法
const getSenderName = (message: Message) => {
  if (message.senderId === currentUserId.value) {
    return '我'
  }

  // 如果是客户发送的消息
  if (currentChat.value) {
    return currentChat.value.name
  }

  return '未知用户'
}

// 文件上传相关 refs
const fileInput = ref<HTMLInputElement | null>(null)
const imageInput = ref<HTMLInputElement | null>(null)
const videoInput = ref<HTMLInputElement | null>(null)

// 表情选择器状态
const showEmojiPicker = ref(false)

// 打开文件选择
const openFileUpload = (type: 'file' | 'image' | 'video') => {
  const inputMap = {
    file: fileInput,
    image: imageInput,
    video: videoInput
  }
  inputMap[type].value?.click()
}

// 处理文件上传
const handleFileUpload = async (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return

  // 模拟文件上传
  const message = {
    id: MessageIdGenerator.generate(),
    chatId: props.chatId,
    senderId: currentUserId.value,
    content: '文件消息',
    type: MessageType.FILE,
    status: MessageStatus.SENDING,
    timestamp: new Date(),
    isRead: false,
    fileName: file.name,
    fileSize: file.size,
    fileUrl: URL.createObjectURL(file)
  }

  await sendMessage(message)
  ;(event.target as HTMLInputElement).value = ''
}

// 处理图片上传
const handleImageUpload = async (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return

  // 获取图片尺寸
  const dimensions = await getImageDimensions(file)

  // 模拟图片上传
  const message = {
    id: MessageIdGenerator.generate(),
    chatId: props.chatId,
    senderId: currentUserId.value,
    content: '图片消息',
    type: MessageType.IMAGE,
    status: MessageStatus.SENDING,
    timestamp: new Date(),
    isRead: false,
    fileName: file.name,
    fileSize: file.size,
    fileUrl: URL.createObjectURL(file),
    width: dimensions.width,
    height: dimensions.height
  }

  await sendMessage(message)
  ;(event.target as HTMLInputElement).value = ''
}

// 处理视频上传
const handleVideoUpload = async (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return

  // 获取视频信息
  const videoInfo = await getVideoInfo(file)

  // 模拟视频上传
  const message = {
    id: MessageIdGenerator.generate(),
    chatId: props.chatId,
    senderId: currentUserId.value,
    content: '视频消息',
    type: MessageType.VIDEO,
    status: MessageStatus.SENDING,
    timestamp: new Date(),
    isRead: false,
    fileName: file.name,
    fileSize: file.size,
    fileUrl: URL.createObjectURL(file),
    thumbnailUrl: videoInfo.thumbnail,
    width: videoInfo.width,
    height: videoInfo.height,
    fileDuration: videoInfo.duration
  }

  await sendMessage(message)
  ;(event.target as HTMLInputElement).value = ''
}

// 获取图片尺寸
const getImageDimensions = (file: File): Promise<{ width: number, height: number }> => {
  return new Promise((resolve) => {
    const img = new Image()
    img.src = URL.createObjectURL(file)
    img.onload = () => {
      resolve({
        width: img.width,
        height: img.height
      })
    }
  })
}

// 获取视频信息
const getVideoInfo = (file: File): Promise<{
  width: number
  height: number
  duration: number
  thumbnail: string
}> => {
  return new Promise((resolve) => {
    const video = document.createElement('video')
    video.preload = 'metadata'
    video.src = URL.createObjectURL(file)

    video.onloadedmetadata = () => {
      // 创建缩略图
      const canvas = document.createElement('canvas')
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight

      video.currentTime = 1 // 跳到第1秒

      video.onseeked = () => {
        const ctx = canvas.getContext('2d')
        ctx?.drawImage(video, 0, 0, canvas.width, canvas.height)

        resolve({
          width: video.videoWidth,
          height: video.videoHeight,
          duration: video.duration,
          thumbnail: canvas.toDataURL('image/jpeg')
        })
      }
    }
  })
}

// 切换表情选择器
const toggleEmojiPicker = () => {
  showEmojiPicker.value = !showEmojiPicker.value
}

// 插入表情
const insertEmoji = (emoji: string) => {
  newMessage.value += emoji
}

// 点击其他地方关闭表情选择器
onMounted(() => {
  document.addEventListener('click', () => {
    showEmojiPicker.value = false
  })
})

// 修改发送按钮状态
const canSend = computed(() => newMessage.value.trim().length > 0)

// 统一的发送消息方法
const sendMessage = async (message: Message) => {
  if (!chatStore.messagesByChat[props.chatId]) {
    chatStore.messagesByChat[props.chatId] = []
  }

  chatStore.messagesByChat[props.chatId].push(message)
  await scrollToBottom()

  // 模拟发送延迟和状态更新
  setTimeout(() => {
    const messages = chatStore.messagesByChat[props.chatId]
    const index = messages.findIndex(m => m.id === message.id)
    if (index !== -1) {
      messages[index] = {
        ...messages[index],
        status: MessageStatus.SENT
      }
    }
  }, 1000)
}

// 添加滚动优化
const isScrolling = ref(false)

// 添加提示样式
const style = document.createElement('style')
style.textContent = `
.no-more-messages,
.error-toast {
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 14px;
  color: white;
  z-index: 1000;
  animation: fadeInOut 3s ease-in-out;
}

.no-more-messages {
  background: rgba(0, 0, 0, 0.7);
}

.error-toast {
  background: rgba(255, 0, 0, 0.7);
}

@keyframes fadeInOut {
  0% { opacity: 0; transform: translate(-50%, -20px); }
  10% { opacity: 1; transform: translate(-50%, 0); }
  90% { opacity: 1; transform: translate(-50%, 0); }
  100% { opacity: 0; transform: translate(-50%, -20px); }
}
`
document.head.appendChild(style)
</script>

<style scoped>
.chat-window {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: white;
  min-width: 600px;
}

.chat-header {
  padding: 15px 20px;
  border-bottom: 1px solid #eee;
  background: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.customer-info {
  display: flex;
  align-items: center;
}

.customer-avatar {
  position: relative;
  margin-right: 15px;
}

.customer-avatar img {
  width: 40px;
  height: 40px;
  border-radius: 50%;
}

.status-dot {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  border: 2px solid white;
}

.customer-details h2 {
  margin: 0;
  font-size: 16px;
}

.status {
  font-size: 12px;
  color: #666;
}

.chat-actions {
  display: flex;
  gap: 10px;
}

.action-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 5px;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  background: #f9f9f9;
  position: relative;

  transform: translateZ(0);
  -webkit-transform: translateZ(0);
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
  scroll-behavior: smooth;
  contain: strict;
  will-change: scroll-position;
}

.messages-wrapper {
  min-height: 100%;
  display: flex;
  flex-direction: column;
}

.loading-history {
  position: sticky;
  top: 0;
  left: 0;
  right: 0;
  z-index: 10;
  padding: 10px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(4px);
  border-radius: 0 0 10px 10px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.loading-spinner {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #666;
  font-size: 14px;
}

.loading-spinner i {
  color: #007AFF;
}

.chat-messages::-webkit-scrollbar {
  width: 6px;
}

.chat-messages::-webkit-scrollbar-track {
  background: transparent;
}

.chat-messages::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.1);
  border-radius: 3px;
}

.chat-messages::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 0, 0, 0.2);
}

.message {
  display: flex;
  align-items: flex-start;
  margin-bottom: 20px;
  transform: translateZ(0);
  will-change: transform;
}

.message.received {
  padding-right: 20%;
}

.message.sent {
  padding-left: 20%;
  flex-direction: row-reverse;
}

.message img {
  width: 35px;
  height: 35px;
  border-radius: 50%;
  margin: 0 10px;
}

.message-content {
  background: #f5f5f5;
  padding: 10px 15px;
  border-radius: 10px;
  position: relative;
}

/* .message.sent .message-content {
  background: #e3f2fd;
} */

.time {
  font-size: 11px;
  color: #999;
  margin-top: 5px;
  display: block;
}

.scroll-bottom-btn {
  position: fixed;
  right: 20px;
  bottom: 100px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: white;
  border: 1px solid #ddd;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  z-index: 1000;
  transition: transform 0.2s;
}

.scroll-bottom-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(0,0,0,0.2);
}

.scroll-bottom-btn[data-count]:not([data-count="0"])::after {
  content: attr(data-count);
  position: absolute;
  top: -5px;
  right: -5px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  background: #ff4444;
  color: white;
  border-radius: 9px;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.chat-input {
  padding: 15px 20px;
  border-top: 1px solid #eee;
  background: white;
  display: flex;
  align-items: flex-end;
  gap: 10px;
}

.input-wrapper {
  flex: 1;
  background: #f5f5f5;
  border-radius: 20px;
  padding: 8px 15px;
  display: flex;
  align-items: flex-end;
}

textarea {
  flex: 1;
  border: none;
  background: none;
  resize: none;
  max-height: 100px;
  padding: 0 10px;
  font-family: inherit;
}

textarea:focus {
  outline: none;
}

.attachment-btn,
.emoji-btn,
.voice-btn,
.send-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 5px;
  color: #666;
}

.input-actions {
  display: flex;
  gap: 5px;
}

.send-btn {
  color: #4CAF50;
}

/* 基础消息样式 */
.message-bubble {
  padding: 10px 15px;
  border-radius: 15px;
  max-width: 100%;
  word-break: break-word;
}

.sent .message-bubble {
  background: #007AFF;
  color: white;
}

.received .message-bubble {
  background: #E9ECEF;
  color: #212529;
}

/* 图片消息 */
.image-message {
  padding: 2px;
  cursor: pointer;
  transition: transform 0.2s;
}

.image-message:hover {
  transform: scale(1.02);
}

.image-message img {
  max-width: 300px;
  max-height: 400px;
  border-radius: 12px;
  object-fit: cover;
}

/* 视频消息 */
.video-message {
  padding: 2px;
  cursor: pointer;
}

.video-container {
  position: relative;
  max-width: 300px;
  border-radius: 12px;
  overflow: hidden;
}

.video-container img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.play-button {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 50px;
  height: 50px;
  background: rgba(0, 0, 0, 0.6);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.duration {
  position: absolute;
  bottom: 8px;
  right: 8px;
  background: rgba(0, 0, 0, 0.6);
  color: white;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 12px;
}

/* 文件消息 */
.file-message {
  padding: 10px;
  min-width: 240px;
}

.file-container {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
}

.file-info {
  flex: 1;
  min-width: 0;
}

.file-name {
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.file-size {
  font-size: 12px;
  opacity: 0.8;
}

/* 语音消息 */
.voice-message {
  min-width: 120px;
  cursor: pointer;
}

.voice-container {
  display: flex;
  align-items: center;
  gap: 10px;
}

.voice-wave {
  display: flex;
  align-items: center;
  gap: 2px;
  height: 20px;
}

.wave-line {
  width: 3px;
  height: 100%;
  background: currentColor;
  opacity: 0.6;
  animation: wave 1s infinite;
}

@keyframes wave {
  0%, 100% { height: 6px; }
  50% { height: 18px; }
}

/* 消息状态 */
.message-meta {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  margin-top: 4px;
}

.sent .message-meta {
  justify-content: flex-end;
  color: white;
}

.received .message-meta {
  color: #666;
}

/* 在 style 部分添加 */
.wave-line.playing {
  animation: wave 1s infinite;
}

.wave-line:not(.playing) {
  height: 10px;
  animation: none;
}

/* 确保发送者名称样式正确 */
.message-sender {
  font-size: 12px;
  color: #666;
  margin-bottom: 4px;
}

.sent .message-sender {
  text-align: right;
  color: #007AFF;
}

.received .message-sender {
  text-align: left;
  color: #666;
}

/* 添加上传按钮样式 */
.upload-buttons {
  display: flex;
  gap: 5px;
}

.emoji-container {
  position: relative;
}

/* 优化动画性能 */
@media (prefers-reduced-motion: no-preference) {
  .message-enter-active,
  .message-leave-active {
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    transform: translateZ(0);
    will-change: transform, opacity;
  }
}
</style>
