import { defineStore } from 'pinia'
import { externalCustomerSystemUsersPage } from '#/api/'
import { getTextAvatar } from '#/utils/uUid'
import { debounce } from 'lodash-es'  // 使用 lodash-es 以支持 tree-shaking
import { ref, reactive, computed } from 'vue'

/**
 * 消息类型枚举
 */
export enum MessageType {
  TEXT = 0,           // 文本消息
  IMAGE = 1,          // 图片消息
  VOICE = 2,          // 语音消息
  VIDEO = 3,          // 视频消息
  LINK = 4,           // 链接消息
  CARD = 5,           // 名片消息
  VOICE_CALL = 11,    // 语音通话
  VIDEO_CALL = 12,    // 视频通话
  AUDIO = 6,
  RICH_TEXT = 7
}

/**
 * 消息状态枚举
 */
export enum MessageStatus {
  SENDING = 'sending',  // 发送中
  SENT = 'sent',       // 已发送
  FAILED = 'failed',   // 发送失败
  SUCCESS = 'success'
}

/**
 * 消息接口定义
 */
export interface Message {
  msgid: string         // 消息唯一ID
  packedId: string      // 会话ID
  from: string          // 发送者ID
  to: string           // 接收者ID
  dr: number           // 消息方向(0:发送,1:接收)
  msgType: MessageType  // 消息类型
  content: string      // 消息内容
  media?: string[]     // 媒体文件地址
  ts: number          // 消息时间戳
  t: number           // 排序时间戳
  isRead: boolean     // 是否已读
  isDel: boolean      // 是否已删除
  status?: MessageStatus // 消息状态
}

/**
 * 联系人接口定义
 */
interface Contact {
  contactId: string       // 联系人唯一标识
  name: string           // 联系人名称
  avatar: string         // 联系人头像
  groupId: string        // 所属分组ID
  groupName: string      // 所属分组名称
  isSelected: boolean    // 是否被选中
}

/**
 * 会话接口定义
 */
export interface Chat {
  packedId: string      // 会话唯一ID
  tenantId?: number     // 租户ID
  uid: string           // 坐席ID
  contactId: string     // 联系人ID
  pushname: string      // 显示名称
  isChat: boolean       // 是否群聊
  chatid?: string       // 群ID
  unRead: number        // 未读消息数
  avatar: string        // 头像
  text?: string         // 最后一条消息文本
  ts?: number           // 最后一条消息时间戳
  showPanel: boolean    // 是否显示右侧面板
  isMainWindowOpen: boolean  // 是否打开主窗口
  isPopupWindowOpen: boolean // 是否打开小窗口
  messages: Map<string, Message>  // 消息列表
  messagesScrollTop: number   // 消息滚动位置
  isMessagesInitialized: boolean  // 是否已初始化消息
}

/**
 * 账号接口定义
 */
interface Account {
  uid: string
  name: string
  headImage: string      // 头像URL，默认使用本地头像
  groupId: string
  groupName: string
  isSelected: boolean
  online: number
}

/**
 * 分组接口定义
 */
interface Group {
  groupId: string        // 分组唯一标识
  groupName: string      // 分组名称
  isSelected: boolean    // 是否被选中
  count: number         // 分组内账号数量
  accounts: Map<string, Account>  // 账号列表映射
  accountsScrollTop: number      // 账号列表滚动位置
  contactsScrollTop: number      // 联系人列表滚动位置
  chatsScrollTop: number         // 会话列表滚动位置
}

/**
 * Store状态接口定义
 */
interface State {
  loading: boolean
  contactsLoading: boolean
  chatsLoading: boolean
  messagesLoading: boolean

  // 分组相关
  UidGroupMap: Map<string, Group>
  UidGroupList: Group[]
  activeGroupKeys: string[]      // 分组展开状态

  // 账号相关
  UidList: Account[]
  UidMap: Map<string, Account>
  selectedUid: string
  selectedAccount: Account | null

  // 联系人相关
  contactList: Contact[]          // 所有联系人列表
  contactListScrollTop: number    // 联系人列表滚动位置
  selectedContactId: string       // 当前选中的联系人ID
  selectedContact: Contact | null // 当前选中的联系人对象

  // 会话相关
  chatList: Chat[]               // 所有会话列表
  chatListScrollTop: number      // 会话列表滚动位置
  selectedChatId: string         // 当前选中的会话ID
  selectedChat: Chat | null      // 当前选中的会话对象

  // 消息相关
  selectedMessageId: string
  selectedMessage: Message | null
}

/**
 * 辅助函数：生成随机数据
 */
const generateRandomData = {
  // 生成随机字符串
  randomString(prefix: string): string {
    return `${prefix}_${Math.random().toString(36).substring(2, 8)}`
  },

  // 生成随机头像URL
  randomAvatar(): string {
    const colors = ['1abc9c', '2ecc71', '3498db', 'e74c3c', 'f1c40f']
    const color = colors[Math.floor(Math.random() * colors.length)]
    return `https://via.placeholder.com/50/${color}/ffffff`
  },

  // 生成随机联系人分组
  randomContactGroup(): string {
    const groups = ['好友', '同事', '客户', 'VIP', '商家', '陌生人']
    return groups[Math.floor(Math.random() * groups.length)]
  },

  // 生成随机会话内容
  randomChatContent(): string {
    const contents = [
      '你好，请问有什么可以帮您的？',
      '好的，我明白了',
      '这个问题我需要确认一下',
      '请稍等，我查看一下相关信息',
      '已经处理完成，请查收',
      '抱歉，让您久等了',
      '这个情况比较特殊，需要进一步处理',
      '感谢您的耐心等待',
      '请问还有其他需要帮助的吗？',
      '祝您生活愉快！'
    ]
    return contents[Math.floor(Math.random() * contents.length)]
  },

  // 生成随机时间戳（最近7天内）
  randomTimestamp(): number {
    const now = Date.now()
    const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000
    return sevenDaysAgo + Math.random() * (now - sevenDaysAgo)
  },

  // 生成随机消息类型
  randomMessageType(): MessageType {
    const types = Object.values(MessageType)
    return types[Math.floor(Math.random() * types.length)]
  },

  // 根据消息类型生成随机内容
  randomMessageContent(type: MessageType): string {
    switch (type) {
      case MessageType.TEXT:
        return this.randomChatContent()
      case MessageType.IMAGE:
        return `https://picsum.photos/300/200?random=${Math.random()}`
      case MessageType.AUDIO:
        return `audio_file_${Math.random().toString(36).substring(2)}.mp3`
      case MessageType.VIDEO:
        return `video_file_${Math.random().toString(36).substring(2)}.mp4`
      case MessageType.RICH_TEXT:
        return JSON.stringify({
          title: '图文消息',
          content: this.randomChatContent(),
          image: `https://picsum.photos/300/200?random=${Math.random()}`
        })
      default:
        return ''
    }
  }
}

/**
 * 模拟接口
 */
// 模拟联系人接口
const mockGetContactList = async (uid: string) => {
  // 模拟接口延迟 300-800ms
  await new Promise(resolve => setTimeout(resolve, 300 + Math.random() * 500))

  // 生成500-1000条随机联系人数据
  const count = 500 + Math.floor(Math.random() * 500)
  const items = []

  for (let i = 0; i < count; i++) {
    items.push({
      contactId: generateRandomData.randomString(`contact_${i}`),
      name: `联系人${i + 1}`,
      avatar: generateRandomData.randomAvatar(),
      groupId: generateRandomData.randomString('group'),
      groupName: generateRandomData.randomContactGroup()
    })
  }

  return {
    items,
    total: items.length
  }
}

// 模拟会话列表接口
// 修改 mockGetChatList 方法
const mockGetChatList = async (uid: string) => {
  // 模拟接口延迟 200-600ms
  await new Promise(resolve => setTimeout(resolve, 200 + Math.random() * 400))

  // 生成500-1000条随机会话数据
  const count = 500 + Math.floor(Math.random() * 500)
  const items = []

  for (let i = 0; i < count; i++) {
    items.push({
      chatId: generateRandomData.randomString(`chat_${i}`),
      content: generateRandomData.randomChatContent(),
      timestamp: generateRandomData.randomTimestamp(),
      headImage: "https://im.wszone.net/assets/avator2.S5LYExLx.png",
      isSelected: false,
      isMainWindowOpen: false,
      isPopupWindowOpen: false,
      isRightPanelOpen: false,
      isUploading: false,
      isMessagesInitialized: false,  // 初始化消息记录状态
      messagesScrollTop: 0,          // 初始化滚动位置
      messages: new Map(),            // 初始化消息 Map
    })
  }

  // 按时间戳降序排序
  items.sort((a, b) => b.timestamp - a.timestamp)

  return {
    items,
    total: items.length
  }
}

// 模拟消息记录接口
const mockGetMessageList = async (chatId: string) => {
  // 模拟接口延迟 200ms
  await new Promise(resolve => setTimeout(resolve, 200))

  // 生成500-1000条随机消息数据
  const count = 500 + Math.floor(Math.random() * 500)
  const items = []

  for (let i = 0; i < count; i++) {
    const type = generateRandomData.randomMessageType()
    items.push({
      messageId: generateRandomData.randomString(`msg_${i}`),
      chatId: chatId,
      content: generateRandomData.randomMessageContent(type),
      status: MessageStatus.SUCCESS, // 默认都是成功状态
      type: type,
      timestamp: generateRandomData.randomTimestamp(),
      isSelected: false
    })
  }

  // 按时间戳升序排序
  items.sort((a, b) => a.timestamp - b.timestamp)

  return {
    items,
    total: items.length
  }
}

/**
 * 模拟消息服务
 */
const mockMessageService = {
  /**
   * 生成随机消息
   */
  generateMessage(chatId: string, isReply = false): Message {
    const contents = isReply ? [
      '好的,我明白了',
      '请稍等,我查看一下',
      '这个问题我来处理',
      '已经帮您处理好了',
      '还有什么可以帮您的吗?'
    ] : [
      '你好,请问有什么可以帮忙的?',
      '这个问题能具体说明一下吗?',
      '我遇到一个问题需要咨询',
      '谢谢你的帮助',
      '好的,我知道了'
    ]

    return {
      messageId: `msg_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      chatId,
      content: contents[Math.floor(Math.random() * contents.length)],
      type: MessageType.TEXT,
      status: MessageStatus.SUCCESS,
      timestamp: Date.now(),
      isSelected: false,
      senderId: isReply ? 'system' : 'user',
      senderName: isReply ? '客服小美' : '访客',
      senderAvatar: isReply ? '/avatar_system.png' : '/avatar_user.png'
    }
  },

  /**
   * 模拟获取历史消息
   */
  async getHistoryMessages(chatId: string, page = 1, pageSize = 20) {
    await new Promise(resolve => setTimeout(resolve, 800))
    const total = 100
    const totalPages = Math.ceil(total / pageSize)
    const startIndex = (page - 1) * pageSize

    const items: Message[] = []
    for(let i = 0; i < pageSize; i++) {
      if(startIndex + i >= total) break
      const isReply = (startIndex + i) % 2 === 0
      items.push(this.generateMessage(chatId, isReply))
    }

    items.sort((a, b) => a.timestamp - b.timestamp)

    return {
      items,
      total,
      hasMore: page < totalPages,
      currentPage: page,
      totalPages
    }
  },

  /**
   * 模拟消息撤回
   */
  async recallMessage(messageId: string): Promise<boolean> {
    await new Promise(resolve => setTimeout(resolve, 500))
    return true
  },

  /**
   * 模拟自动回复
   */
  async simulateReply(chatId: string): Promise<Message> {
    const delay = 1000 + Math.random() * 2000
    await new Promise(resolve => setTimeout(resolve, delay))
    return this.generateMessage(chatId, true)
  }
}

/**
 * 模拟文件上传服务
 */
const mockUploadService = {
  /**
   * 模拟图片上传
   */
  async uploadImage(file: File): Promise<string> {
    await new Promise(resolve => setTimeout(resolve, 1000))
    return URL.createObjectURL(file)
  },

  /**
   * 模拟视频上传
   */
  async uploadVideo(file: File): Promise<string> {
    await new Promise(resolve => setTimeout(resolve, 2000))
    return URL.createObjectURL(file)
    },

    /**
   * 模拟音频上传
   */
  async uploadAudio(file: File | Blob): Promise<string> {
    await new Promise(resolve => setTimeout(resolve, 1000))
    return URL.createObjectURL(file)
  }
}

/**
 * 模拟录音服务
 */
const mockRecordService = {
  mediaRecorder: null as MediaRecorder | null,
  chunks: [] as Blob[],

  /**
   * 开始录音
   */
  async startRecording(): Promise<void> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      this.mediaRecorder = new MediaRecorder(stream)
      this.chunks = []

      this.mediaRecorder.ondataavailable = (e) => {
        this.chunks.push(e.data)
      }

      this.mediaRecorder.start()
      } catch (error) {
      console.error('录音失败:', error)
        throw error
      }
    },

    /**
   * 停止录音
   */
  async stopRecording(): Promise<string> {
    return new Promise((resolve, reject) => {
      if (!this.mediaRecorder) {
        reject(new Error('录音未开始'))
        return
      }

      this.mediaRecorder.onstop = () => {
        const blob = new Blob(this.chunks, { type: 'audio/webm' })
        const url = URL.createObjectURL(blob)
        resolve(url)
      }

      this.mediaRecorder.stop()
      this.mediaRecorder.stream.getTracks().forEach(track => track.stop())
    })
  }
}

/**
 * 格式化时间工具函数
 */
export const formatTime = (timestamp: number): string => {
  const date = new Date(timestamp)
  const hours = date.getHours().toString().padStart(2, '0')
  const minutes = date.getMinutes().toString().padStart(2, '0')
  return `${hours}:${minutes}`
}

/**
 * 消息模拟生成器
 */
export const mockDataGenerator = {
  // 模拟消息内容
  mockMessages: [
    {
      content: "您好,请问有什么可以帮您的?",
      type: "received"
    },
    {
      content: "我想咨询一下产品的价格",
      type: "sent"
    },
    {
      content: "好的,我们目前有以下几个型号...",
      type: "received"
    },
    {
      content: "这个价格能优惠吗?",
      type: "sent"
    },
    {
      content: "抱歉,这个是最优惠的价格了",
      type: "received"
    },
    {
      content: "好的,我再考虑一下",
      type: "sent"
    },
    {
      content: "如果您决定购买,我们可以提供安装服务",
      type: "received"
    },
    {
      content: "谢谢,我稍后联系您",
      type: "sent"
    }
  ],

  // 生成随机会话
  generateChat(): Chat {
    const packedId = `chat_${Date.now()}_${Math.random().toString(36).slice(2)}`
    const isGroup = Math.random() > 0.7

    return {
      packedId,
      uid: 'staff_001',
      contactId: `customer_${Math.random().toString(36).slice(2)}`,
      pushname: isGroup ? `群聊${Math.floor(Math.random() * 100)}` : `客户${Math.floor(Math.random() * 1000)}`,
      isChat: isGroup,
      unRead: 0,
      avatar: `https://picsum.photos/48?random=${Math.random()}`,
      showPanel: false,
      isMainWindowOpen: true,
      isPopupWindowOpen: false,
      messages: new Map(),
      messagesScrollTop: 0,
      isMessagesInitialized: false
    }
  },

  // 生成初始消息记录
  generateInitialMessages(chat: Chat) {
    const messages = new Map()
    const count = 5 + Math.floor(Math.random() * 5) // 5-10条消息

    for(let i = 0; i < count; i++) {
      const mock = this.mockMessages[i % this.mockMessages.length]
      const message = {
        msgid: `msg_${Date.now()}_${i}`,
        packedId: chat.packedId,
        from: mock.type === 'sent' ? chat.uid : chat.contactId,
        to: mock.type === 'sent' ? chat.contactId : chat.uid,
        dr: mock.type === 'sent' ? 0 : 1,
        msgType: MessageType.TEXT,
        content: mock.content,
        ts: Date.now() - (count - i) * 60000, // 每条消息间隔1分钟
        t: Date.now() - (count - i) * 60000,
        isRead: true,
        isDel: false,
        status: MessageStatus.SENT
      }
      messages.set(message.msgid, message)
    }
    return messages
  },

  // 生成随机回复消息
  generateReplyMessage(chat: Chat): Message {
    const mock = this.mockMessages[Math.floor(Math.random() * this.mockMessages.length)]
    return {
      msgid: `msg_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      packedId: chat.packedId,
      from: chat.contactId,
      to: chat.uid,
      dr: 1,
      msgType: MessageType.TEXT,
      content: mock.content,
      ts: Date.now(),
      t: Date.now(),
      isRead: false,
      isDel: false,
      status: MessageStatus.SENT
    }
  }
}

/**
 * Store 实现
 */
export const useChatStore = defineStore('chat', () => {
  // 状态
  const loading = ref(false)
  const currentChat = ref<Chat | null>(null)
  const chats = reactive(new Map<string, Chat>())
  const searchKeyword = ref('')
  const unreadTotal = ref(0)

  // 计算属性
  const getCurrentMessages = computed(() => {
    if (!currentChat.value) return []
    return Array.from(currentChat.value.messages.values())
      .sort((a, b) => a.t - b.t)
  })

  // Actions
  function setCurrentChat(chat: Chat) {
    if (currentChat.value?.packedId === chat.packedId) return

    if (currentChat.value) {
      const messagesEl = document.getElementById('chatMessages')
      if (messagesEl) {
        currentChat.value.messagesScrollTop = messagesEl.scrollTop
      }
    }

    currentChat.value = chat
    chat.unRead = 0
    updateUnreadTotal()

    // 如果消息未初始化，初始化消息
    if (!chat.isMessagesInitialized) {
      chat.messages = mockDataGenerator.generateInitialMessages(chat)
      chat.isMessagesInitialized = true
    }
  }

  function togglePanel(show?: boolean) {
    if (!currentChat.value) return

    if (show === undefined) {
      show = !currentChat.value.showPanel
    }

    currentChat.value.showPanel = show
  }

  function updateUnreadTotal() {
    unreadTotal.value = Array.from(chats.values())
      .reduce((total, chat) => total + chat.unRead, 0)
  }

  async function sendMessage(content: string) {
    if (!currentChat.value || !content.trim()) return

    const message: Message = {
      msgid: `msg_${Date.now()}`,
      packedId: currentChat.value.packedId,
      from: currentChat.value.uid,
      to: currentChat.value.contactId,
      dr: 0,
      msgType: MessageType.TEXT,
      content: content,
      ts: Date.now(),
      t: Date.now(),
      isRead: false,
      isDel: false,
      status: MessageStatus.SENDING
    }

    currentChat.value.messages.set(message.msgid, message)
    simulateMessageStatus(message)
  }

  function simulateMessageStatus(message: Message) {
    setTimeout(() => {
      if (Math.random() > 0.1) {
        message.status = MessageStatus.SENT
        message.isRead = true

        setTimeout(() => {
          if (currentChat.value) {
            const reply = mockDataGenerator.generateReplyMessage(currentChat.value)
            currentChat.value.messages.set(reply.msgid, reply)
          }
        }, 1000 + Math.random() * 2000)
      } else {
        message.status = MessageStatus.FAILED
      }
    }, 1000)
  }

  // 启动定时消息
  function startRandomMessageInterval() {
    setInterval(() => {
      chats.forEach(chat => {
        if ((!currentChat.value || chat.packedId !== currentChat.value.packedId)
          && !chat.showPanel) {
          if (Math.random() > 0.5) {
            const newMessage = mockDataGenerator.generateReplyMessage(chat)
            chat.messages.set(newMessage.msgid, newMessage)
            chat.text = newMessage.content
            chat.ts = newMessage.ts
            chat.unRead = (chat.unRead || 0) + 1
            updateUnreadTotal()
          }
        }
      })
    }, 20000)
  }

  return {
    loading,
    currentChat,
    chats,
    searchKeyword,
    unreadTotal,
    getCurrentMessages,
    setCurrentChat,
    togglePanel,
    sendMessage,
    startRandomMessageInterval,
    mockDataGenerator
  }
})

// 导出模拟服务供组件使用
export {
  mockMessageService,
  mockUploadService,
  mockRecordService
}
