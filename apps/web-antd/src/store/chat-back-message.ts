import { defineStore } from 'pinia'
import { externalCustomerSystemUsersPage } from '#/api/'
import { getTextAvatar } from '#/utils/uUid'
import { debounce } from 'lodash-es'  // 使用 lodash-es 以支持 tree-shaking

/**
 * 消息类型枚举
 */
enum MessageType {
  TEXT = 'text',           // 文本
  IMAGE = 'image',         // 图片
  AUDIO = 'audio',         // 音频
  VIDEO = 'video',         // 视频
  RICH_TEXT = 'rich_text'  // 图文
}

/**
 * 消息状态枚举
 */
enum MessageStatus {
  SENDING = 'sending',      // 发送中
  SUCCESS = 'success',      // 发送成功
  FAILED = 'failed',        // 发送失败
  READ = 'read'            // 已读
}

/**
 * 类型定义
 */
interface Message {
  messageId: string
  chatId: string           // 关联的会话ID
  content: string
  status: MessageStatus
  type: MessageType
  timestamp: number
  isSelected: boolean
}

interface Contact {
  contactId: string
  name: string
  avatar: string
  groupId: string
  groupName: string
  isSelected: boolean
  unreadCount: number      // 未读消息数
}

interface Chat {
  chatId: string
  content: string
  timestamp: number
  isSelected: boolean
  isMessagesInitialized: boolean
  messagesScrollTop: number
  messages: Map<string, Message>
  unreadCount: number      // 未读消息数
  contactId: string        // 关联的联系人ID
}

interface Account {
  uid: string
  name: string
  headImage: string
  groupId: string
  groupName: string
  isSelected: boolean
  isContactsInitialized: boolean
  isChatsInitialized: boolean
  contacts: Map<string, Contact>
  chats: Map<string, Chat>
  unreadCount: number      // 未读消息数
}

interface Group {
  groupId: string
  groupName: string
  isSelected: boolean
  count: number
  unreadCount: number      // 未读消息数
  accounts: Map<string, Account>
  accountsScrollTop: number
  contactsScrollTop: number
  chatsScrollTop: number
}

// 未读消息分组类型
interface UnreadGroup extends Group {
  isUnreadGroup: true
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
      groupName: generateRandomData.randomContactGroup(),
      unreadCount: 0
    })
  }

  return {
    items,
    total: items.length
  }
}

// 模拟会话列表接口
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
      isSelected: false,
      isMessagesInitialized: false,
      messagesScrollTop: 0,
      messages: new Map(),
      unreadCount: 0,
      contactId: generateRandomData.randomString('contact')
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
      status: MessageStatus.SUCCESS,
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
 * Store 实现
 */
export const useChatStore = defineStore('chat', {
  /**
   * 状态定义
   */
  state: () => ({
    loading: false,
    contactsLoading: false,
    chatsLoading: false,
    messagesLoading: false,

    // 分组相关
    UidGroupMap: new Map<string, Group>(),
    UidGroupList: [],
    selectedGroupId: '',

    // 账号相关
    UidList: [],
    UidMap: new Map<string, Account>(),
    selectedUid: '',

    // 联系人和会话相关
    selectedContactId: '',
    selectedChatId: '',

    // 消息相关
    selectedMessageId: '',

    // 未读消息分组
    unreadGroup: {
      groupId: 'unread',
      groupName: '未读消息',
      isSelected: false,
      count: 0,
      unreadCount: 0,
      accounts: new Map<string, Account>(),
      accountsScrollTop: 0,
      contactsScrollTop: 0,
      chatsScrollTop: 0,
      isUnreadGroup: true as const
    } as UnreadGroup,
  }),

  /**
   * Getters
   */
  getters: {
    // 获取所有分组（包括未读分组）
    getAllGroups(): (Group | UnreadGroup)[] {
      return [this.unreadGroup, ...this.UidGroupList]
    },

    // 获取当前分组的账号列表
    getCurrentGroupAccounts(): Account[] {
      const group = this.UidGroupMap.get(this.selectedGroupId)
      return group ? Array.from(group.accounts.values()) : []
    },

    // 获取当前选中的账号
    getCurrentAccount(): Account | undefined {
      return this.UidMap.get(this.selectedUid)
    },

    // 获取当前账号的联系人列表
    getCurrentContacts(): Contact[] {
      const account = this.getCurrentAccount
      return account ? Array.from(account.contacts.values()) : []
    },

    // 获取当前账号的会话列表
    getCurrentChats(): Chat[] {
      const account = this.getCurrentAccount
      return account ? Array.from(account.chats.values()) : []
    },

    // 获取当前会话的消息列表
    getCurrentMessages(): Message[] {
      const currentAccount = this.getCurrentAccount
      if (!currentAccount) return []

      const currentChat = currentAccount.chats.get(this.selectedChatId)
      if (!currentChat || !currentChat.messages) return []

      return Array.from(currentChat.messages.values())
    }
  },

  /**
   * Actions
   */
  actions: {
    /**
     * 更新账号列表滚动位置（防抖处理）
     */
    updateAccountsScrollTopDebounced: debounce(function(this: any, groupId: string, scrollTop: number) {
      const group = this.UidGroupMap.get(groupId)
      if (group) {
        group.accountsScrollTop = scrollTop
        //console.log(`[防抖]更新分组 ${groupId} 的账号列表滚动位置:`, scrollTop)
      }
    }, 200, { leading: false, trailing: true }),

    /**
     * 更新联系人列表滚动位置（防抖处理）
     */
    updateContactsScrollTopDebounced: debounce(function(this: any, groupId: string, scrollTop: number) {
      const group = this.UidGroupMap.get(groupId)
      if (group) {
        group.contactsScrollTop = scrollTop
        //console.log(`[防抖]更新分组 ${groupId} 的联系人列表滚动位置:`, scrollTop)
      }
    }, 200, { leading: false, trailing: true }),

    /**
     * 更新会话列表滚动位置（防抖处理）
     */
    updateChatsScrollTopDebounced: debounce(function(this: any, groupId: string, scrollTop: number) {
      const group = this.UidGroupMap.get(groupId)
      if (group) {
        group.chatsScrollTop = scrollTop
        //console.log(`[防抖]更新分组 ${groupId} 的会话列表滚动位置:`, scrollTop)
      }
    }, 200, { leading: false, trailing: true }),

    /**
     * 更新消息列表滚动位置（防抖处理）
     */
    updateMessagesScrollTopDebounced: debounce(function(this: any, chatId: string, scrollTop: number) {
      const currentAccount = this.getCurrentAccount
      if (!currentAccount) return

      const chat = currentAccount.chats.get(chatId)
      if (chat) {
        chat.messagesScrollTop = scrollTop
        //console.log(`[防抖]更新会话 ${chatId} 的消息列表滚动位置:`, scrollTop)
      }
    }, 200, { leading: false, trailing: true }),

    /**
     * 加载消息记录
     */
    async loadMessages(chatId: string) {
      const currentAccount = this.getCurrentAccount
      if (!currentAccount) return

      const chat = currentAccount.chats.get(chatId)
      if (!chat || chat.isMessagesInitialized) return

      try {
        this.messagesLoading = true
        const startTime = performance.now()

        const messagesResponse = await mockGetMessageList(chatId)

        //console.log(`加载消息记录 ${messagesResponse.total} 条`)
        messagesResponse.items.forEach(item => {
          chat.messages.set(item.messageId, {
            ...item,
            isSelected: false
          })
        })

        chat.isMessagesInitialized = true

        //console.log(`消息记录加载耗时: ${performance.now() - startTime}ms`)
      } catch (error) {
        console.error('加载消息记录失败:', error)
        throw error
      } finally {
        this.messagesLoading = false
      }
    },

    /**
     * 处理新消息
     */
    /**
     * 处理新消息
     */
    handleNewMessage(message: Message) {
      const startTime = performance.now()

      // 1. 查找对应的会话
      let targetAccount: Account | undefined
      let targetChat: Chat | undefined

      for (const account of this.UidMap.values()) {
        const chat = account.chats.get(message.chatId)
        if (chat) {
          targetAccount = account
          targetChat = chat
          break
        }
      }

      if (!targetAccount || !targetChat) {
        console.warn('未找到对应的会话:', message.chatId)
        return
      }

      // 2. 添加新消息
      const newMessages = new Map(targetChat.messages)
      newMessages.set(message.messageId, message)
      targetChat.messages = newMessages
      targetChat.content = message.content
      targetChat.timestamp = message.timestamp

      // 3. 如果不是当前选中的会话，增加未读数
      if (message.chatId !== this.selectedChatId) {
        // 更新会话未读数
        targetChat.unreadCount++
        //console.log('会话未读数更新为:', targetChat.unreadCount)

        // 更新联系人未读数
        const contact = targetAccount.contacts.get(targetChat.contactId)
        if (contact) {
          contact.unreadCount++
          // 强制更新联系人 Map
          const newContacts = new Map(targetAccount.contacts)
          targetAccount.contacts = newContacts
          //console.log('联系人未读数更新为:', contact.unreadCount)
        }

        // 更新账号未读数
        targetAccount.unreadCount++
        // 强制更新账号的会话 Map
        const newChats = new Map(targetAccount.chats)
        targetAccount.chats = newChats
        // 强制更新账号 Map
        const newUidMap = new Map(this.UidMap)
        this.UidMap = newUidMap
        //console.log('账号未读数更新为:', targetAccount.unreadCount)

        // 更新分组未读数
        const group = this.UidGroupMap.get(targetAccount.groupId)
        if (group) {
          group.unreadCount++
          // 强制更新分组的账号 Map
          const newGroupAccounts = new Map(group.accounts)
          group.accounts = newGroupAccounts
          // 强制更新分组 Map
          const newGroupMap = new Map(this.UidGroupMap)
          this.UidGroupMap = newGroupMap
          // 更新分组列表
          this.UidGroupList = Array.from(this.UidGroupMap.values())
          //console.log('分组未读数更新为:', group.unreadCount)
        }

        // 更新未读分组
        this.unreadGroup.unreadCount++
        //console.log('未读分组总未读数更新为:', this.unreadGroup.unreadCount)

        if (!this.unreadGroup.accounts.has(targetAccount.uid)) {
          // 强制更新未读分组账号 Map
          const newUnreadAccounts = new Map(this.unreadGroup.accounts)
          newUnreadAccounts.set(targetAccount.uid, targetAccount)
          this.unreadGroup.accounts = newUnreadAccounts
          this.unreadGroup.count = this.unreadGroup.accounts.size
          //console.log('未读分组账号数更新为:', this.unreadGroup.count)
        }
      }

      //console.log(`新消息处理耗时: ${performance.now() - startTime}ms`)
    },

    /**
     * 清理会话未读数
     */
    clearUnreadCount(chatId: string) {
      const startTime = performance.now()

      // 1. 查找对应的会话
      let targetAccount: Account | undefined
      let targetChat: Chat | undefined

      for (const account of this.UidMap.values()) {
        const chat = account.chats.get(chatId)
        if (chat) {
          targetAccount = account
          targetChat = chat
          break
        }
      }

      if (!targetAccount || !targetChat) return

      const unreadCount = targetChat.unreadCount
      if (unreadCount === 0) return

      // 2. 清理会话未读数
      targetChat.unreadCount = 0

      // 3. 更新联系人未读数
      const contact = targetAccount.contacts.get(targetChat.contactId)
      if (contact) {
        contact.unreadCount = Math.max(0, contact.unreadCount - unreadCount)
      }

      // 4. 更新账号未读数
      targetAccount.unreadCount = Math.max(0, targetAccount.unreadCount - unreadCount)

      // 5. 更新分组未读数
      const group = this.UidGroupMap.get(targetAccount.groupId)
      if (group) {
        group.unreadCount = Math.max(0, group.unreadCount - unreadCount)
      }

      // 6. 更新未读分组
      this.unreadGroup.unreadCount = Math.max(0, this.unreadGroup.unreadCount - unreadCount)

      // 如果账号没有未读消息了，从未读分组移除
      if (targetAccount.unreadCount === 0) {
        this.unreadGroup.accounts.delete(targetAccount.uid)
        this.unreadGroup.count = this.unreadGroup.accounts.size
      }

      //console.log(`清理未读数耗时: ${performance.now() - startTime}ms`)
    },
    /**
     * 根据选中的联系人查找并选中对应会话
     */
    findAndSelectChatByContact(contactId: string) {
      const currentAccount = this.getCurrentAccount
      if (!currentAccount) return

      // 查找该联系人对应的会话
      let targetChatId = ''
      for (const chat of currentAccount.chats.values()) {
        if (chat.contactId === contactId) {
          targetChatId = chat.chatId
          break
        }
      }

      if (targetChatId) {
        // 如果找到对应会话，则选中它
        this.selectChat(targetChatId)
      } else {
        //console.log('未找到该联系人对应的会话')
        // 可以选择创建新会话或其他处理
      }
    },
    /**
     * 自动选中逻辑
     */
    autoSelect(collection: Map<string, any>, currentSelectedId: string): string {
      if (collection.size === 0) return ''

      if (currentSelectedId && collection.has(currentSelectedId)) {
        const current = collection.get(currentSelectedId)
        if (current.isSelected) return currentSelectedId
      }

      for (const [id, item] of collection.entries()) {
        if (item.isSelected) return id
      }

      return Array.from(collection.keys())[0]
    },

    /**
     * 级联选中处理
     */
    async cascadeSelect(groupId?: string, uid?: string, contactId?: string, chatId?: string) {
      const startTime = performance.now()

      // 1. 处理分组选中
      const targetGroupId = groupId || this.autoSelect(this.UidGroupMap, this.selectedGroupId)
      if (targetGroupId !== this.selectedGroupId) {
        if (this.selectedGroupId) {
          const oldGroup = this.UidGroupMap.get(this.selectedGroupId)
          if (oldGroup) {
            oldGroup.isSelected = false
          }
        }

        const newGroup = this.UidGroupMap.get(targetGroupId)
        if (newGroup) {
          newGroup.isSelected = true
          this.selectedGroupId = targetGroupId
        }
      }

      // 2. 处理账号选中
      const currentGroup = this.UidGroupMap.get(this.selectedGroupId)
      if (currentGroup) {
        const targetUid = uid || this.autoSelect(currentGroup.accounts, this.selectedUid)

        if (targetUid !== this.selectedUid || groupId) {
          currentGroup.accounts.forEach(account => {
            if (account.isSelected) {
              account.isSelected = false
            }
          })

          const newAccount = currentGroup.accounts.get(targetUid)
          if (newAccount) {
            newAccount.isSelected = true
            this.selectedUid = targetUid

            if (!newAccount.isContactsInitialized || !newAccount.isChatsInitialized) {
              await this.loadAccountData(targetUid)
            }
          }
        }
      }

      // 3. 处理联系人选中
      const currentAccount = this.getCurrentAccount
      if (currentAccount) {
        const targetContactId = contactId || this.autoSelect(currentAccount.contacts, this.selectedContactId)
        if (targetContactId !== this.selectedContactId) {
          currentAccount.contacts.forEach(contact => {
            if (contact.isSelected) {
              contact.isSelected = false
            }
          })

          const newContact = currentAccount.contacts.get(targetContactId)
          if (newContact) {
            newContact.isSelected = true
            this.selectedContactId = targetContactId
          }
        }
      }

      // 4. 处理会话选中
      if (currentAccount) {
        const targetChatId = chatId || this.autoSelect(currentAccount.chats, this.selectedChatId)
        if (targetChatId !== this.selectedChatId) {
          currentAccount.chats.forEach(chat => {
            if (chat.isSelected) {
              chat.isSelected = false
            }
          })

          const newChat = currentAccount.chats.get(targetChatId)
          if (newChat) {
            newChat.isSelected = true
            this.selectedChatId = targetChatId

            if (!newChat.isMessagesInitialized) {
              await this.loadMessages(newChat.chatId)
            }

            // 清理未读数
            this.clearUnreadCount(newChat.chatId)
          }
        }
      }

      //console.log(`级联选中处理耗时: ${performance.now() - startTime}ms`)
    },

    /**
     * 初始化数据
     */
    async initUidList() {
      try {
        this.loading = true
        const startTime = performance.now()

        const response = await externalCustomerSystemUsersPage({
          page: 1,
          pageSize: 10000000,
          allBinds: true,
          bindSeats: "632613622493253"
        })

        this.UidGroupMap.clear()
        this.UidMap.clear()

        this.UidList = response.items.map(item => {
          const processedAccount = {
            ...item,
            isSelected: false,
            headImage: !item.headImage ? getTextAvatar(item.uid) : item.headImage,
            isContactsInitialized: false,
            isChatsInitialized: false,
            contacts: new Map(),
            chats: new Map(),
            unreadCount: 0
          }

          this.UidMap.set(processedAccount.uid, processedAccount)

          if (!this.UidGroupMap.has(item.groupId)) {
            this.UidGroupMap.set(item.groupId, {
              groupId: item.groupId,
              groupName: item.groupName,
              isSelected: false,
              count: 0,
              unreadCount: 0,
              accounts: new Map(),
              accountsScrollTop: 0,
              contactsScrollTop: 0,
              chatsScrollTop: 0
            })
          }

          const group = this.UidGroupMap.get(item.groupId)
          group.accounts.set(processedAccount.uid, processedAccount)
          group.count = group.accounts.size

          return processedAccount
        })

        this.UidGroupList = Array.from(this.UidGroupMap.values())
        this.cascadeSelect()

        //console.log(`数据初始化耗时: ${performance.now() - startTime}ms`)
      } catch (error) {
        console.error('初始化账号列表失败:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    /**
     * 加载账号数据
     */
    async loadAccountData(uid: string) {
      const account = this.UidMap.get(uid)
      if (!account) return

      try {
        const startTime = performance.now()

        // 加载联系人数据
        if (!account.isContactsInitialized) {
          this.contactsLoading = true
          const contactsResponse = await mockGetContactList(uid)

          //console.log(`加载联系人数据 ${contactsResponse.total} 条`)
          contactsResponse.items.forEach(item => {
            account.contacts.set(item.contactId, {
              ...item,
              isSelected: false,
              unreadCount: 0
            })
          })

          account.isContactsInitialized = true
        }

        // 加载会话数据
        if (!account.isChatsInitialized) {
          this.chatsLoading = true
          const chatsResponse = await mockGetChatList(uid)

          //console.log(`加载会话数据 ${chatsResponse.total} 条`)
          chatsResponse.items.forEach(item => {
            account.chats.set(item.chatId, {
              ...item,
              isSelected: false,
              isMessagesInitialized: false,
              messagesScrollTop: 0,
              messages: new Map(),
              unreadCount: 0
            })
          })

          account.isChatsInitialized = true
        }

        //console.log(`账号数据加载耗时: ${performance.now() - startTime}ms`)
      } catch (error) {
        console.error('加载账号数据失败:', error)
        throw error
      } finally {
        this.contactsLoading = false
        this.chatsLoading = false
      }
    },
    /**
     * 初始化默认选中
     */
    async initDefaultSelection() {
      const startTime = performance.now()

      try {
        // 1. 确保有数据
        if (this.UidGroupList.length === 0) {
          await this.initUidList()
        }

        // 2. 执行级联选中
        await this.cascadeSelect()

        //console.log(`默认选中初始化耗时: ${performance.now() - startTime}ms`)
      } catch (error) {
        console.error('初始化默认选中失败:', error)
        throw error
      }
    },
    /**
     * 选择分组
     */
    selectGroup(groupId: string) {
      this.cascadeSelect(groupId)
    },

    /**
     * 选择账号
     */
    selectUid(uid: string) {
      this.cascadeSelect(this.selectedGroupId, uid)
    },

    /**
     * 选择联系人
     */
    selectContact(contactId: string) {
      this.cascadeSelect(this.selectedGroupId, this.selectedUid, contactId);

      // // 然后查找并选中对应的会话
      // this.findAndSelectChatByContact(contactId)
    },

    /**
     * 选择会话
     */
    selectChat(chatId: string) {
      this.cascadeSelect(this.selectedGroupId, this.selectedUid, this.selectedContactId, chatId)
    }
  }
})
