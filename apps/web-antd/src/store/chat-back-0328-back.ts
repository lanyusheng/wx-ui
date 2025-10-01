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
/**
 * 类型定义
 */
interface Contact {
  contactId: string
  name: string
  avatar: string
  groupId: string
  groupName: string
  isSelected: boolean
}

interface Chat {
  chatId: string
  content: string
  timestamp: number
  isSelected: boolean
  isMainWindowOpen: boolean     // 是否在主窗口打开
  isPopupWindowOpen: boolean    // 是否在小窗口打开
  isRightPanelOpen: boolean     // 是否打开右侧面板
  isUploading: boolean          // 是否正在上传文件
  isMessagesInitialized: boolean
  messagesScrollTop: number
  messages: Map<string, Message>
}

interface Account {
  uid: string
  name: string
  headImage: string
  groupId: string
  groupName: string
  isSelected: boolean
  isContactsInitialized: boolean  // 是否已初始化联系人
  isChatsInitialized: boolean     // 是否已初始化会话
  contacts: Map<string, Contact>  // 联系人列表
  chats: Map<string, Chat>       // 会话列表
}

interface Group {
  groupId: string
  groupName: string
  isSelected: boolean
  count: number
  accounts: Map<string, Account>,
  accountsScrollTop: number      // 账号列表滚动位置
  contactsScrollTop: number      // 联系人列表滚动位置
  chatsScrollTop: number         // 会话列表滚动位置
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
 * Store 实现
 */
export const useChatStore = defineStore('chat', {
  /**
   * 状态定义
   */
  state: () => ({
    loading: false,
    contactsLoading: false,  // 联系人加载状态
    chatsLoading: false,     // 会话加载状态
    messagesLoading: false,  // 消息记录加载状态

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
    selectedMessageId: ''
  }),

  /**
   * Getters
   */
  getters: {
    // 获取所有分组（包括未读分组）
    getAllGroups(): (Group )[] {
      return this.UidGroupList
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
     * @param groupId 分组ID
     * @param scrollTop 滚动位置
     */
    updateAccountsScrollTopDebounced: debounce(function(this: any, groupId: string, scrollTop: number) {
      const group = this.UidGroupMap.get(groupId)
      if (group) {
        group.accountsScrollTop = scrollTop
        //console.log(`[防抖]更新分组 ${groupId} 的账号列表滚动位置:`, scrollTop)
      }
    }, 200, { leading: false, trailing: true }),  // 配置防抖选项

    /**
     * 更新联系人列表滚动位置（防抖处理）
     * @param groupId 分组ID
     * @param scrollTop 滚动位置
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
     * @param groupId 分组ID
     * @param scrollTop 滚动位置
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
     * @param chatId 会话ID
     * @param scrollTop 滚动位置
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
     * @param chatId 会话ID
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
     * 自动选中逻辑
     * @param collection 要处理的集合
     * @param currentSelectedId 当前选中的 ID
     */
    autoSelect(collection: Map<string, any>, currentSelectedId: string): string {
      if (collection.size === 0) return ''

      // 1. 如果当前有选中项且在集合中，直接返回
      if (currentSelectedId && collection.has(currentSelectedId)) {
        const current = collection.get(currentSelectedId)
        if (current.isSelected) return currentSelectedId
      }

      // 2. 查找集合中已选中的项
      for (const [id, item] of collection.entries()) {
        if (item.isSelected) return id
      }

      // 3. 如果没有选中项，返回第一个
      return Array.from(collection.keys())[0]
    },

    /**
     * 级联选中处理
     * @param groupId 要选中的分组 ID
     * @param uid 要选中的账号 ID
     * @param contactId 要选中的联系人 ID
     * @param chatId 要选中的会话 ID
     */
    async cascadeSelect(groupId?: string, uid?: string, contactId?: string, chatId?: string) {
      const startTime = performance.now()

      // 1. 处理分组选中（分组是单选的）
      const targetGroupId = groupId || this.autoSelect(this.UidGroupMap, this.selectedGroupId)
      if (targetGroupId !== this.selectedGroupId) {
        // 清除旧分组选中状态
        if (this.selectedGroupId) {
          const oldGroup = this.UidGroupMap.get(this.selectedGroupId)
          if (oldGroup) {
            oldGroup.isSelected = false
          }
        }

        // 设置新分组选中状态
        const newGroup = this.UidGroupMap.get(targetGroupId)
        if (newGroup) {
          newGroup.isSelected = true
          this.selectedGroupId = targetGroupId
        }
      }

      // 2. 处理账号选中（每个分组内账号是单选的）
      const currentGroup = this.UidGroupMap.get(this.selectedGroupId)
      if (currentGroup) {
        const targetUid = uid || this.autoSelect(currentGroup.accounts, this.selectedUid)

        if (targetUid !== this.selectedUid || groupId) {
          // 清除当前分组内旧账号选中状态
          currentGroup.accounts.forEach(account => {
            if (account.isSelected) {
              account.isSelected = false
            }
          })

          // 设置新账号选中状态
          const newAccount = currentGroup.accounts.get(targetUid)
          if (newAccount) {
            newAccount.isSelected = true
            this.selectedUid = targetUid

            // 如果账号数据未初始化，加载数据
            if (!newAccount.isContactsInitialized || !newAccount.isChatsInitialized) {
              await this.loadAccountData(targetUid)
            }
          }
        }
      }

      // 3. 处理联系人选中（账号内联系人是单选的）
      const currentAccount = this.getCurrentAccount
      if (currentAccount) {
        const targetContactId = contactId || this.autoSelect(currentAccount.contacts, this.selectedContactId)
        if (targetContactId !== this.selectedContactId) {
          // 清除旧联系人选中状态
          currentAccount.contacts.forEach(contact => {
            if (contact.isSelected) {
              contact.isSelected = false
            }
          })

          // 设置新联系人选中状态
          const newContact = currentAccount.contacts.get(targetContactId)
          if (newContact) {
            newContact.isSelected = true
            this.selectedContactId = targetContactId
          }
        }
      }

      // 4. 处理会话选中（账号内会话是单选的）
      if (currentAccount) {
        const targetChatId = chatId || this.autoSelect(currentAccount.chats, this.selectedChatId)
        if (targetChatId !== this.selectedChatId) {
          // 清除旧会话选中状态
          currentAccount.chats.forEach(chat => {
            if (chat.isSelected) {
              chat.isSelected = false
            }
          })

          // 设置新会话选中状态
          const newChat = currentAccount.chats.get(targetChatId)
          if (newChat) {
            newChat.isSelected = true
            this.selectedChatId = targetChatId

            // 在这里添加消息记录加载逻辑
            if (!newChat.isMessagesInitialized) {
              await this.loadMessages(newChat.chatId)
            }
          }
        }
      }

      //console.log(`级联选中处理耗时: ${performance.now() - startTime}ms`)
    },

    /**
     * 加载账号相关数据
     * @param uid 账号 ID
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
              headImage: !item.headImage ? "https://im.wszone.net/assets/avator2.S5LYExLx.png" : item.headImage,
              isSelected: false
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
              isSelected: false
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
            headImage: !item.headImage ? "https://im.wszone.net/assets/avator2.S5LYExLx.png" : item.headImage,
            isContactsInitialized: false,
            isChatsInitialized: false,
            contacts: new Map(),
            chats: new Map()
          }

          this.UidMap.set(processedAccount.uid, processedAccount)

          if (!this.UidGroupMap.has(item.groupId)) {
            this.UidGroupMap.set(item.groupId, {
              groupId: item.groupId,
              groupName: item.groupName,
              isSelected: false,
              count: 0,
              accounts: new Map(),
              accountsScrollTop: 0,    // 初始化为 0
              contactsScrollTop: 0,    // 初始化为 0
              chatsScrollTop: 0        // 初始化为 0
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
     * 初始化默认选中第一行数据
     */
    async initDefaultSelection() {
      try {
        const startTime = performance.now()

        // 1. 选中第一个分组
        const firstGroup = this.UidGroupList[0]
        if (!firstGroup) {
          //console.log('没有可用的分组数据')
          return
        }

        // 2. 选中第一个账号
        const firstAccount = Array.from(firstGroup.accounts.values())[0]
        if (!firstAccount) {
          //console.log('没有可用的账号数据')
          return
        }

        // 3. 加载第一个账号的数据
        await this.loadAccountData(firstAccount.uid)

        // 4. 选中第一个联系人和会话
        const firstContact = Array.from(firstAccount.contacts.values())[0]
        const firstChat = Array.from(firstAccount.chats.values())[0]

        // 5. 执行级联选中
        await this.cascadeSelect(
          firstGroup.groupId,
          firstAccount.uid,
          firstContact?.contactId,
          firstChat?.chatId
        )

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
      this.cascadeSelect(this.selectedGroupId, this.selectedUid, contactId)
    },

    /**
     * 选择会话
     */
    selectChat(chatId: string) {
      this.cascadeSelect(this.selectedGroupId, this.selectedUid, this.selectedContactId, chatId)
    },

    /**
     * 切换主窗口状态
     * @param chatId 会话ID
     * @param isOpen 是否打开
     */
    toggleMainWindow(chatId: string, isOpen?: boolean) {
      const currentAccount = this.getCurrentAccount
      if (!currentAccount) return

      const chat = currentAccount.chats.get(chatId)
      if (!chat) return

      // 如果提供了 isOpen 参数就使用它，否则切换当前状态
      chat.isMainWindowOpen = isOpen ?? !chat.isMainWindowOpen

      // 如果打开主窗口，关闭小窗
      if (chat.isMainWindowOpen) {
        chat.isPopupWindowOpen = false
      }

      //console.log(`会话 ${chatId} 主窗口状态:`, chat.isMainWindowOpen)
    },

    /**
     * 切换小窗状态
     * @param chatId 会话ID
     * @param isOpen 是否打开
     */
    togglePopupWindow(chatId: string, isOpen?: boolean) {
      const currentAccount = this.getCurrentAccount
      if (!currentAccount) return

      const chat = currentAccount.chats.get(chatId)
      if (!chat) return

      chat.isPopupWindowOpen = isOpen ?? !chat.isPopupWindowOpen

      // 如果打开小窗，关闭主窗口
      if (chat.isPopupWindowOpen) {
        chat.isMainWindowOpen = false
      }

      //console.log(`会话 ${chatId} 小窗状态:`, chat.isPopupWindowOpen)
    },

    /**
     * 切换右侧面板状态
     * @param chatId 会话ID
     * @param isOpen 是否打开
     */
    toggleRightPanel(chatId: string, isOpen?: boolean) {
      const currentAccount = this.getCurrentAccount
      if (!currentAccount) return

      const chat = currentAccount.chats.get(chatId)
      if (!chat) return

      chat.isRightPanelOpen = isOpen ?? !chat.isRightPanelOpen
      //console.log(`会话 ${chatId} 右侧面板状态:`, chat.isRightPanelOpen)
    },

    /**
     * 添加上传文件任务
     * @param chatId 会话ID
     * @param fileId 文件ID
     * @param fileName 文件名
     */
    addUploadingFile(chatId: string, fileId: string, fileName: string) {
      const currentAccount = this.getCurrentAccount
      if (!currentAccount) return

      const chat = currentAccount.chats.get(chatId)
      if (!chat) return

      chat.uploadingFiles.set(fileId, {
        fileId,
        fileName,
        progress: 0,
        status: 'uploading'
      })

      //console.log(`会话 ${chatId} 添加上传文件:`, fileName)
    },

    /**
     * 更新文件上传进度
     * @param chatId 会话ID
     * @param fileId 文件ID
     * @param progress 上传进度(0-100)
     */
    updateUploadProgress(chatId: string, fileId: string, progress: number) {
      const currentAccount = this.getCurrentAccount
      if (!currentAccount) return

      const chat = currentAccount.chats.get(chatId)
      if (!chat) return

      const uploadingFile = chat.uploadingFiles.get(fileId)
      if (!uploadingFile) return

      uploadingFile.progress = Math.min(Math.max(progress, 0), 100)
      //console.log(`会话 ${chatId} 文件 ${fileId} 上传进度:`, progress)
    },

    /**
     * 完成文件上传
     * @param chatId 会话ID
     * @param fileId 文件ID
     * @param success 是否成功
     * @param error 错误信息
     */
    completeFileUpload(chatId: string, fileId: string, success: boolean, error?: string) {
      const currentAccount = this.getCurrentAccount
      if (!currentAccount) return

      const chat = currentAccount.chats.get(chatId)
      if (!chat) return

      const uploadingFile = chat.uploadingFiles.get(fileId)
      if (!uploadingFile) return

      if (success) {
        uploadingFile.status = 'success'
        uploadingFile.progress = 100
      } else {
        uploadingFile.status = 'error'
        uploadingFile.error = error
      }

      // 可选：成功后一段时间自动清除记录
      if (success) {
        setTimeout(() => {
          chat.uploadingFiles.delete(fileId)
        }, 3000)
      }

      //console.log(`会话 ${chatId} 文件 ${fileId} 上传${success ? '成功' : '失败'}`)
    },

    /**
     * 取消文件上传
     * @param chatId 会话ID
     * @param fileId 文件ID
     */
    cancelFileUpload(chatId: string, fileId: string) {
      const currentAccount = this.getCurrentAccount
      if (!currentAccount) return

      const chat = currentAccount.chats.get(chatId)
      if (!chat) return

      chat.uploadingFiles.delete(fileId)
      //console.log(`会话 ${chatId} 取消文件 ${fileId} 上传`)
    },

    /**
     * 获取会话的上传文件列表
     * @param chatId 会话ID
     */
    getUploadingFiles(chatId: string) {
      const currentAccount = this.getCurrentAccount
      if (!currentAccount) return []

      const chat = currentAccount.chats.get(chatId)
      if (!chat) return []

      return Array.from(chat.uploadingFiles.values())
    },

    /**
     * 检查会话是否有文件正在上传
     * @param chatId 会话ID
     */
    hasUploadingFiles(chatId: string): boolean {
      const currentAccount = this.getCurrentAccount
      if (!currentAccount) return false

      const chat = currentAccount.chats.get(chatId)
      if (!chat) return false

      return Array.from(chat.uploadingFiles.values()).some(
        file => file.status === 'uploading'
      )
    },

    // 在现有的 mockGetChatList 方法中初始化新属性
    async mockGetChatList(uid: string) {
      // ... 保持现有代码不变

      const items = []
      for (let i = 0; i < count; i++) {
        items.push({
          // ... 保持现有属性不变
          isMainWindowOpen: false,
          isPopupWindowOpen: false,
          isRightPanelOpen: false,
          isUploading: false,
          isMessagesInitialized: false,  // 初始化消息记录状态
          messagesScrollTop: 0,          // 初始化滚动位置
          messages: new Map(),            // 初始化消息 Map
        })
      }

      // ... 保持现有代码不变
    },

    /**
     * 设置会话上传状态
     * @param chatId 会话ID
     * @param isUploading 是否正在上传
     */
    setUploadingStatus(chatId: string, isUploading: boolean) {
      const currentAccount = this.getCurrentAccount
      if (!currentAccount) return

      const chat = currentAccount.chats.get(chatId)
      if (!chat) return

      chat.isUploading = isUploading
      //console.log(`会话 ${chatId} 上传状态:`, isUploading)
    },

    /**
     * 检查会话是否正在上传
     * @param chatId 会话ID
     */
    isUploading(chatId: string): boolean {
      const currentAccount = this.getCurrentAccount
      if (!currentAccount) return false

      const chat = currentAccount.chats.get(chatId)
      return chat?.isUploading ?? false
    }
  }
})
