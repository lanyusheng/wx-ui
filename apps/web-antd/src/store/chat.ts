import { defineStore } from 'pinia'
import {
  externalCustomerSystemUsersPage,
  contactsPage,
  groupList,
  externalCustomerConfigDetailInfo
} from "#/api/";
import { getTextAvatar } from '#/utils/uUid'
import { debounce } from 'lodash-es'  // 使用 lodash-es 以支持 tree-shaking
import { useAccessStore, useUserStore } from '@vben/stores';
const userStore = useUserStore();
import type { Record } from 'typescript';
import { getOssUrl } from "#/utils/url";  // 添加这行

/**
 * 消息类型枚举
 */
export enum MessageType {
  TEXT = 'text',           // 文本消息
  IMAGE = 'image',         // 图片消息
  AUDIO = 'audio',         // 音频消息
  VIDEO = 'video',         // 视频消息
  RICH_TEXT = 'rich_text'  // 富文本消息
}

/**
 * 消息状态枚举
 */
export enum MessageStatus {
  SENDING = 'sending',     // 发送中
  SUCCESS = 'success',     // 发送成功
  FAILED = 'failed',       // 发送失败
  RECALLED = 'recalled'    // 已撤回
}

/**
 * 消息接口定义
 */
export interface Message {
  messageId: string        // 消息ID
  chatId: string          // 会话ID
  content: string         // 消息内容
  type: MessageType       // 消息类型
  status: MessageStatus   // 消息状态
  timestamp: number       // 时间戳
  isSelected: boolean     // 是否选中
  senderId: string        // 发送者ID
  senderName: string      // 发送者名称
  senderAvatar: string    // 发送者头像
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
 * 带状态统计的分组类型
 */
interface GroupWithStatus extends Group {
  statusCount: StatusCount
}

/**
 * 添加上传文件接口定义
 */
interface UploadingFile {
  fileId: string
  fileName: string
  progress: number
  status: 'uploading' | 'success' | 'error'
  error?: string
}

/**
 * 添加状态统计接口定义
 */
interface StatusCount {
  online: number
  offline: number
  abnormal: number
  blocked: number
  total: number
}

/**
 * 客户信息接口
 */
interface CustomerInfo {
  id: string
  name: string
  avatar: string
  job: string
  salary: string
  age: string
  gender: string
  address: string
  note: string
}

/**
 * 会话接口定义
 */
export interface Chat {
  // 基础信息
  chatId: string          // 会话ID
  title: string           // 会话标题
  avatar: string          // 会话头像
  unread: number          // 未读消息数
  lastMessage?: Message   // 最后一条消息

  // UI状态
  isMainWindowOpen: boolean      // 主窗口是否打开
  isPopupWindowOpen: boolean     // 小窗是否打开
  isRightPanelOpen: boolean      // 右侧面板是否打开(默认true)
  showScrollButton: boolean      // 是否显示滚动到底部按钮

  // 滚动位置记录
  messagesScrollTop: number      // 消息列表滚动位置
  rightPanelScrollTop: number    // 右侧面板滚动位置

  // 消息相关
  messages: Map<string, Message>  // 消息列表
  isMessagesLoading: boolean     // 是否正在加载消息
  isMessagesInitialized: boolean // 是否已初始化消息
  hasMoreMessages: boolean       // 是否还有更多历史消息
  currentPage: number           // 当前消息页码

  // 文件上传
  uploadingFiles: Map<string, UploadingFile>  // 正在上传的文件
  isUploading: boolean         // 是否正在上传文件

  // 客户信息
  customerInfo: CustomerInfo   // 客户信息
  contactInfo?: Contact       // 联系人信息

  // 新增字段
  isGroup: boolean         // 是否是群聊
  memberCount?: number     // 群成员数量(群聊时有效)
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
  online: number     // 在线状态：100-在线，0-离线，1-异常
  state: number      // 账号状态：0-正常，100-封号，其他-异常
}

/**
 * 总状态统计接口
 */
interface TotalStatusCount {
  online: number
  offline: number
  abnormal: number
  blocked: number
  total: number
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
 * 模拟数据生成器接口
 */
interface MockDataGenerator {
  generateChat(): Chat
  generateInitialMessages(chat: Chat): Map<string, Message>
  generateMessage(chatId: string, isReply?: boolean): Message
}

/**
 * Store 实现
 */
export const useChatStore = defineStore('chat', {
  /**
   * 状态定义
   */
  state: () => ({
    // 加载状态相关
    loading: false,                // 全局数据加载状态标识
    contactsLoading: false,        // 联系人列表加载状态标识
    chatsLoading: false,          // 会话列表加载状态标识
    messagesLoading: false,       // 消息记录加载状态标识

    // 分组相关
    UidGroupMap: new Map<string, Group>(),  // 分组映射，key为groupId
    UidGroupList: [],                       // 分组列表，用于展示
    activeGroupKeys: [],                    // 当前展开的分组keys
    selectedGroupId: '',                    // 当前选中的分组ID
    selectedGroup: null,                    // 当前选中的分组对象

    // 账号相关
    UidList: [],                           // 账号列表，用于展示和遍历
    UidMap: new Map<string, Account>(),    // 账号映射，key为uid
    selectedUid: '',                       // 当前选中的账号ID
    selectedAccount: null,                 // 当前选中的账号对象


    UidConfigMap: new Map<string, Account>(),    // 账号映射，key为uid


    // 联系人相关
    contactList: [],
    contactListScrollTop: 0,
    selectedContactId: '',
    selectedContact: null,
    isLoading: false,
    contactMap: new Map<string, Contact>(),  // 使用 id 作为 key
    contactUidMap: new Map<string, Contact>(),  // 使用 uid 作为 key
    selectedIds: { },  // 使用对象类型替代 Record

    //联系人分组
    contactGroupList: [],
    contactGroupMap: new Map<string, Group>(),



    // 联系人和会话相关
    selectedChatId: '',                    // 当前选中的会话ID
    selectedChat: null,                    // 当前选中的会话对象

    // 消息相关
    selectedMessageId: '',                 // 当前选中的消息ID
    selectedMessage: null,                  // 当前选中的消息对象

    // 添加模拟数据生成器
    mockDataGenerator: {
      /**
       * 生成模拟会话数据
       */
      generateChat(): Chat {
        const chatId = `chat_${Date.now()}_${Math.random().toString(36).slice(2)}`
        const customerId = `customer_${Date.now()}_${Math.random().toString(36).slice(2)}`
        const contactId = `contact_${Date.now()}_${Math.random().toString(36).slice(2)}`

        return {
          chatId,
          title: '新会话',
          avatar: 'https://im.wszone.net/assets/avator2.S5LYExLx.png',
          unread: 0,
          isMessagesInitialized: true,
          messagesScrollTop: 0,
          rightPanelScrollTop: 0,
          messages: new Map(),
          isMessagesLoading: false,
          hasMoreMessages: false,
          currentPage: 1,
          uploadingFiles: new Map(),
          isUploading: false,
          customerInfo: {
            id: customerId,
            name: '访客' + customerId.slice(-6),
            avatar: 'https://im.wszone.net/assets/avatar_user.png',
            job: '',
            salary: '',
            age: '',
            gender: '',
            address: '',
            note: ''
          },
          contactInfo: {
            contactId: contactId,
            name: '联系人' + contactId.slice(-6),
      avatar: generateRandomData.randomAvatar(),
      groupId: generateRandomData.randomString('group'),
            groupName: generateRandomData.randomContactGroup(),
            isSelected: false
          },
      isMainWindowOpen: false,
      isPopupWindowOpen: false,
          isRightPanelOpen: true,
          showScrollButton: true,
          isGroup: false,
          memberCount: undefined
        }
      },

      /**
       * 为会话生成初始消息
       * @param chat 会话对象
       * @returns 消息Map
       */
      generateInitialMessages(chat: Chat): Map<string, Message> {
        const messages = new Map<string, Message>()

        // 生成欢迎消息
        const welcomeMessage = this.generateMessage(chat.chatId, true)
        welcomeMessage.content = '您好！我是智能客服助手，很高兴为您服务。请问有什么可以帮您的吗？'
        messages.set(welcomeMessage.messageId, welcomeMessage)

        // 生成系统提示消息
        const tipMessage = this.generateMessage(chat.chatId, true)
        tipMessage.content = '温馨提示：我可以帮您解答产品使用、订单查询、售后服务等相关问题。'
        messages.set(tipMessage.messageId, tipMessage)

        return messages
      },

      /**
       * 生成单条消息
       * @param chatId 会话ID
       * @param isReply 是否是回复消息
       * @returns 消息对象
   */
  generateMessage(chatId: string, isReply = false): Message {
        const messageId = `msg_${Date.now()}_${Math.random().toString(36).slice(2)}`

    return {
          messageId,
      chatId,
          content: '',  // 由调用方设置具体内容
      type: MessageType.TEXT,
      status: MessageStatus.SUCCESS,
      timestamp: Date.now(),
      isSelected: false,
      senderId: isReply ? 'system' : 'user',
          senderName: isReply ? '智能助手' : '访客',
          senderAvatar: isReply
            ? 'https://im.wszone.net/assets/avatar_system.png'
            : 'https://im.wszone.net/assets/avatar_user.png'
        }
      }
    } as MockDataGenerator,
    chatList: [],                 // 初始化空数组
  }),

  /**
   * Getters
   */
  getters: {
    getUidConfigByUid: (state) => {
      return (uid: string): any | undefined => {
        // 确保 Map 存在
        if (!(state.UidConfigMap instanceof Map)) {
          console.warn('UidConfigMap is not initialized as Map')
          return undefined
        }
        return state.UidConfigMap.get(uid)
      }
    },
    isOpenTrans: (state) => {
      return (uid: string): any | undefined => {
        // 确保 Map 存在
        if (!(state.UidConfigMap instanceof Map)) {
          console.warn('UidConfigMap is not initialized as Map')
          return undefined
        }
        return state.UidConfigMap.get(uid)
      }
    },
    isOpenAi: (state) => {
      return (uid: string): any | undefined => {
        // 确保 Map 存在
        if (!(state.UidConfigMap instanceof Map)) {
          console.warn('UidConfigMap is not initialized as Map')
          return undefined
        }
        return state.UidConfigMap.get(uid)
      }
    },
    // 获取联系人列表 - 支持 groupName 搜索
    getAllContacts: (state) => {
      return (keyword?: string, groupId?: string | number) => {
        let contacts = [...state.contactList];

        // 如果指定了分组ID,优先筛选该分组的联系人
        if (groupId) {
          contacts = contacts.filter(contact => contact.groupId === groupId);
        }
        //console.log("!groupId",groupId);
        //
        // 先按 groupId 排序，然后在相同 groupId 内按 baseUserId 排序
        contacts.sort((a, b) => {
          // 1. 首先按 groupId 排序
          if (a.groupId !== b.groupId) {
            return a.groupId - b.groupId; // groupId 升序
          }

          // 2. groupId 相同时，按 baseUserId 降序排序
          const baseUserIdA = a.baseUserId || '';
          const baseUserIdB = b.baseUserId || '';

          // baseUserId 空值处理
          if (!baseUserIdA && !baseUserIdB) return 0;
          if (!baseUserIdA) return 1;
          if (!baseUserIdB) return -1;

          // baseUserId 降序
          return baseUserIdB.localeCompare(baseUserIdA);
        });

        // 关键词过滤
        if (keyword) {
          const loweredKeyword = keyword.toLowerCase();
          contacts = contacts.filter(contact =>
            contact.baseUserId?.toLowerCase().includes(loweredKeyword) ||
            contact.contactId?.includes(keyword) ||
            contact.pushname?.toLowerCase().includes(loweredKeyword) ||
            contact.groupName?.toLowerCase().includes(loweredKeyword)
          );
        }

        return contacts;
      };
    },

    // 获取分组统计信息
    getGroupStats: (state) => {
      const stats = new Map<string, number>();

      // 初始化所有分组的计数为0
      state.contactGroupList.forEach(group => {
        stats.set(group.id, 0);
      });

      // 统计每个分组的联系人数量
      state.contactList.forEach(contact => {
        if (contact.groupId) {
          const count = stats.get(contact.groupId) || 0;
          stats.set(contact.groupId, count + 1);
        }
      });

      return Array.from(state.contactGroupMap.values()).map(group => ({
        id: group.id,
        groupName: group.groupName,
        count: stats.get(group.id) || 0
      }));
    },

    // 获取选中的联系人
    getSelectedContacts: (state) => {
      return state.contactList.filter(contact =>
        state.selectedIds[contact.id]
      );
    },
    /**
     * 获取所有账号的 uid 列表
     * @returns {{ uids: string[] }} uid 数组对象
     */
    getAccountUids(): { uids: string[] } {
      // 从 UidList 中提取所有 uid
      const uids = this.UidList.map(account => account.uid);

      return uids;
    },
    /**
     * 获取总的在线状态统计，包括在线、离线、异常、封号等状态的统计
     * @returns { online: number, offline: number, abnormal: number }
     */
    getTotalStatusCount(state): TotalStatusCount {
      //console.log("触发账号面板更新")
      const result = state.UidList.reduce((acc, account) => {
        // 增加总数统计
        acc.total++

        if (account.state === 0) { // 正常状态
          if (account.online === 100) {
            acc.online++
          } else if (account.online === 0) {
            acc.offline++
          } else if (account.online === 1) {
            acc.abnormal++
          }
        } else if (account.state === 100) { // 封号状态
          acc.blocked++
        } else { // 其他异常状态
          acc.abnormal++
        }
        return acc
      }, {
        online: 0,
        offline: 0,
        blocked: 0,
        abnormal: 0,
        total: 0  // 初始化总数为0
      })

      return result
    },
    // 获取所有分组(包含状态统计)，并按状态排序
    // 获取所有分组(包含状态统计)，并按状态和在线数量排序
    // getAllAccounts(): (Account & { groupName: string })[] {
    //   return Array.from(this.UidList.values())
    //     .map(account => ({
    //       ...account,
    //       // 从 UidGroupListMap 获取组名，如果没有则使用空字符串
    //       groupName: this.UidGroupListMap.get(account.groupId || '')?.name || ''
    //     }))
    //     .sort((a, b) => {
    //       // 首先按 groupId 分组排序
    //       if (a.groupId !== b.groupId) {
    //         return (a.groupId || '').localeCompare(b.groupId || '')
    //       }
    //
    //       // 如果是同一组，按状态优先级排序
    //       const getPriority = (account: Account): number => {
    //         if (account.state === 0) {  // 正常状态
    //           if (account.online === 100) return 4      // 在线最优先
    //           else if (account.online === 0) return 2   // 离线次之
    //           else if (account.online === 1) return 1   // 异常再次之
    //         } else if (account.state === 100) {
    //           return 0  // 封号最后
    //         }
    //         return 1   // 其他异常情况
    //       }
    //
    //       const priorityA = getPriority(a)
    //       const priorityB = getPriority(b)
    //
    //       if (priorityA !== priorityB) {
    //         return priorityB - priorityA  // 高优先级在前
    //       }
    //
    //       // 如果优先级相同，按照uid排序
    //       return a.uid.localeCompare(b.uid)
    //     })
    // },
    getSortedAccountList: (state) => (keyword = '', groupId = '', status = 'all'): (Account & { groupName: string })[] => {
     console.log("getSortedAccountList",keyword)
      return Array.from(state.UidList.values())
        .map(account => ({
          ...account,
          // groupName: state.UidGroupMap.get(account.groupId || '')?.name || ''
        }))
        .filter(account => {
          // // 如果指定了 groupId，优先进行精确匹配
          // if (groupId) {
          //   return account.groupId === groupId
          // }
          //
          // // 如果有关键词，进行模糊匹配
          // if (keyword) {
          //   const searchText = keyword.toLowerCase()
          //   return (
          //     // 匹配手机号
          //     account.uid.toLowerCase().includes(searchText) ||
          //     // 匹配分组名称
          //     account.groupName.toLowerCase().includes(searchText) ||
          //     // 匹配分组ID
          //     account.groupId.toLowerCase().includes(searchText)
          //   )
          // }
          //
          // // 如果没有搜索条件，返回所有数据
          // return true
          let matchGroup = true
          let matchKeyword = true
          let matchStatus = true

          // 分组筛选
          if (groupId) {
            matchGroup = account.groupId === groupId
          }

          // 关键词筛选
          if (keyword) {
            const searchText = keyword.toLowerCase()
            matchKeyword = (
              account.uid.toLowerCase().includes(searchText) ||
              account.groupName.toLowerCase().includes(searchText)
            )
          }

          // 状态筛选
          if (status !== 'all') {
            switch (status) {
              case 'online':
                matchStatus = account.state === 0 && account.online === 100
                break
              case 'offline':
                matchStatus = account.state === 0 && account.online === 0
                break
              case 'abnormal':
                matchStatus = (account.state === 0 && account.online === 1) ||
                  (account.state !== 0 && account.state !== 100)
                break
              case 'blocked':
                matchStatus = account.state === 100
                break
            }
          }

          return matchGroup && matchKeyword && matchStatus
        })
        .sort((a, b) => {
          // 首先按 groupId 分组排序
          if (a.groupId !== b.groupId) {
            return (a.groupId || '').localeCompare(b.groupId || '')
          }

          // 如果是同一组，按状态优先级排序
          const getPriority = (account: Account): number => {
            if (account.state === 0) {  // 正常状态
              if (account.online === 100) return 4      // 在线最优先
              else if (account.online === 0) return 2   // 离线次之
              else if (account.online === 1) return 1   // 异常再次之
            } else if (account.state === 100) {
              return 0  // 封号最后
            }
            return 1   // 其他异常情况
          }

          const priorityA = getPriority(a)
          const priorityB = getPriority(b)

          if (priorityA !== priorityB) {
            return priorityB - priorityA  // 高优先级在前
          }

          // 如果优先级相同，按照uid排序
          return a.uid.localeCompare(b.uid)
        })
    },

    // 获取当前选中的账号
    getCurrentAccount(): Account | undefined {
      return this.UidMap.get(this.selectedUid)
    },

    // 获取当前联系人列表
    getCurrentContacts(): Contact[] {
      return this.contactList
    },

    // 获取当前会话列表
    getCurrentChats(): Chat[] {
      return this.chatList
    },

    // 获取当前选中的联系人
    getCurrentContact(): Contact | null {
      return this.selectedContact
    },

    // 获取当前选中的会话
    getCurrentChat(): Chat | null {
      return this.selectedChat
    },

    // 获取当前会话的消息列表
    getCurrentMessages(state): Message[] {
      if (!state.selectedChat?.messages) return []
      return Array.from(state.selectedChat.messages.values())
        .sort((a, b) => a.timestamp - b.timestamp)
    },

    // 获取当前会话的联系人信息
    getCurrentChatContact(state): Contact | null {
      if (!state.selectedChat) return null
      return state.selectedChat.contactInfo || null
    },

    // 获取当前会话的客户信息
    getCurrentChatCustomer(state): CustomerInfo {
      // 始终返回一个有效的客户信息对象
      return state.selectedChat?.customerInfo || {
        id: '',
        name: '未知访客',
        avatar: 'https://im.wszone.net/assets/avatar_user.png',
        job: '',
        salary: '',
        age: '',
        gender: '',
        address: '',
        note: ''
      }
    },

    // 获取指定会话的联系人信息
    getChatContact: (state) => {
      return (chatId: string): Contact | null => {
        const chat = state.chatList.find(c => c.chatId === chatId)
        return chat?.contactInfo || null
      }
    },

    getContact: (state) => {
      return (contactId: string): Contact | null => {
        return state?.contactMap[contactId]
      }
    },

    // 获取指定会话的客户信息
    getChatCustomer: (state) => {
      return (chatId: string): CustomerInfo => {
        const chat = state.chatList.find(c => c.chatId === chatId)
        return chat?.customerInfo || {
          id: '',
          name: '未知访客',
          avatar: 'https://im.wszone.net/assets/avatar_user.png',
          job: '',
          salary: '',
          age: '',
          gender: '',
          address: '',
          note: ''
        }
      }
    },

    // 获取会话的未读消息数
    getChatUnreadCount: (state) => {
      return (chatId: string): number => {
        const chat = state.chatList.find(c => c.chatId === chatId)
        return chat?.unread || 0
      }
    },

    // 获取所有未读消息总数
    getTotalUnreadCount(state): number {
      return state.chatList.reduce((sum, chat) => sum + chat.unread, 0)
    },

    // 检查会话是否有更多历史消息
    hasMoreMessages: (state) => {
      return (chatId: string): boolean => {
        const chat = state.chatList.find(c => c.chatId === chatId)
        return chat?.hasMoreMessages || false
      }
    }
  },

  /**
   * Actions
   */
  actions: {
    /**
     * 获取用户配置
     */
    async getUidConfigMap(uid: string): Promise<UserConfig | null> {
      try {
        // 确保 Map 已初始化
        if (!(this.UidConfigMap instanceof Map)) {
          this.UidConfigMap = new Map<string, UserConfig>()
        }

        // 先检查缓存
        if (this.UidConfigMap.has(uid)) {
          return this.UidConfigMap.get(uid) || null
        }

        // 如果缓存中没有，则调用接口获取
        const response = await externalCustomerConfigDetailInfo({ id:uid })

        // 转换接口数据为配置对象
        const config: any = response

        // 存入缓存
        this.UidConfigMap.set(uid, config)
        return config

      } catch (error) {
        console.error('获取用户配置失败:', error)
        return null
      }
    },

    /**
     * 更新用户配置
     */
    async updateUserConfig(uid: string, config: Partial<UserConfig>) {
      // 确保 Map 已初始化
      if (!(this.UidConfigMap instanceof Map)) {
        this.UidConfigMap = new Map<string, UserConfig>()
      }

      try {
        this.UidConfigMap.set(uid, config)
        console.error('更新用户配置1:', config)
        return config
      } catch (error) {
        console.error('更新用户配置失败:', error)
        throw error
      }
    },

    /**
     * 清除用户配置缓存
     */
    clearUserConfig(uid: string) {
      if (this.UidConfigMap instanceof Map) {
        this.UidConfigMap.delete(uid)
      }
    },
    // // 初始化联系人数据
    // async initializeContacts() {
    //   try {
    //     this.isLoading = true;
    //     const response = await contactsPage();
    //
    //     // 清空现有数据
    //     this.contactMap.clear();
    //     this.selectedIds = {};
    //
    //     // 使用 id 作为 key 存储联系人
    //     response.forEach(contact => {
    //       this.contactMap.set(contact.id, {
    //         ...contact,
    //         headImage: contact.headImage || '/avator.png',
    //         checked: false
    //       });
    //     });
    //
    //     // 更新联系人列表
    //     this.contactList = Array.from(this.contactMap.values());
    //
    //   } catch (error) {
    //     console.error('Failed to initialize contacts:', error);
    //   } finally {
    //     this.isLoading = false;
    //   }
    // },
    // 初始化联系人数据
    // 初始化联系人数据
    async initializeContacts() {
      try {
        this.isLoading = true;

        // 1. 初始化分组数据
        const groupListResp = await groupList();
        this.contactGroupList = groupListResp;

        // 更新分组 Map
        this.contactGroupMap.clear();

        groupListResp.forEach(group => {
          this.contactGroupMap.set(group.id, group);
        });
        //console.log("this.groupListResp",groupListResp)
        // 2. 获取联系人数据
        const response = await contactsPage();

        // 清空现有数据
        this.contactMap.clear();
        this.selectedIds = {};

        // 处理联系人数据
        response.forEach(contact => {
          // 获取分组信息
          const group = this.contactGroupMap.get(contact.groupId);

          this.contactMap.set(contact.id, {
            ...contact,
            headImage: getOssUrl(contact.headImage) ,
            checked: false,
            groupName: group?.groupName || '未分组' // 设置 groupName
          });
          this.contactUidMap.set(contact.baseUserId+":"+contact.contactId, {
            ...contact,
            id:contact.baseUserId+":"+contact.contactId,
            headImage: getOssUrl(contact.headImage)|| '/avator.png',
            checked: false,
            groupName: group?.groupName || '未分组' // 设置 groupName
          });

        });

        // 更新联系人列表
         this.contactList = Array.from(this.contactMap.values());
         // console.log("this.contactList",this.contactList.length)
        //this.contactList =response;
      } catch (error) {
        console.error('初始化联系人失败:', error);
      } finally {
        this.isLoading = false;
      }
    },

    // 可选: 添加更新联系人分组的方法
    updateContactGroup(contactId: string, newGroupId: string) {
      const contact = this.contactMap.get(contactId);
      const group = this.contactGroupMap.get(newGroupId);

      if (contact && group) {
        contact.groupId = newGroupId;
        contact.groupName = group.groupName;

        // 更新 Map
        this.contactMap.set(contactId, contact);

        // 更新列表
        this.contactList = Array.from(this.contactMap.values());
      }
    },

    // 更新选中状态
    updateSelection(selectedIds: Record<string, boolean>) {
      this.selectedIds = selectedIds;
    },

    // 选中/取消选中单个联系人
    toggleContact(id: string, checked: boolean) {
      //console.log("toggleContact",checked);
      this.selectedIds[id] = checked;
      this.contactList.map(contact => {
       if(contact.id==id){

         contact.checked=checked;
         this.selectedIds[id]=checked
       }
      });
    },

    // 全选/取消全选
    toggleSelectAll(checked: boolean) {
      const newSelectedIds = {};
      this.contactList.map(contact => {
        newSelectedIds[contact.id] = checked;
        contact.checked=checked;
      });
      this.selectedIds = newSelectedIds;
    },

    // 清空选择
    clearSelection() {
      this.selectedIds = {};
    },

    // 更新滚动位置
    // 使用防抖更新滚动位置
    updateContactListScrollTopDebounced: debounce(function(this: any, scrollTop: number) {
      this.contactListScrollTop = scrollTop;
      //console.log('[防抖]更新联系人列表滚动位置:', scrollTop);
    }, 200, {
      leading: false,  // 不立即执行
      trailing: true   // 延迟后执行
    }),

    // 选择联系人
    selectContact(contactId: string) {
      this.selectedContactId = contactId;
      this.selectedContact = this.contactMap.get(contactId) || null;
    },

    // 更新联系人信息
    updateContact(contactId: string, updates: Partial<Contact>) {
      const contact = this.contactUidMap.get(contactId);
      if (contact) {
        // 更新 Map 中的对象
        const updatedContact = { ...contact, ...updates };

        this.contactUidMap.set(contactId, updatedContact);
        localStorage.setItem("contactInfo:"+contactId,JSON.stringify(updatedContact))
        this.contactMap.set(contact.id, updatedContact);


        // 更新 List 中的对象
        const index = this.contactList.findIndex(c => c.contactId === contactId);
        if (index !== -1) {
          this.contactList[index] = updatedContact;
        }

        // 如果更新的是当前选中的联系人，也更新 selectedContact
        if (this.selectedContactId === contactId) {
          this.selectedContact = updatedContact;
        }
      }else {
        const updatedContact = { id:contactId,contactId, ...updates };
        this.contactUidMap.set(contactId, updatedContact);
        localStorage.setItem("contactInfo:"+contactId,JSON.stringify(updatedContact))
      }
    },

    // 批量更新联系人列表
    updateContactList(contacts: Contact[]) {
      this.contactList = contacts;
      // 同步更新 Map
      this.contactMap.clear();
      contacts.forEach(contact => {
        this.contactMap.set(contact.contactId, contact);
      });
    },

    // 根据字段更新特定联系人
    updateContactField(contactId: string, field: keyof Contact, value: any) {
      const contact = this.contactMap.get(contactId);
      if (contact) {
        const updatedContact = { ...contact, [field]: value };
        this.updateContact(contactId, updatedContact);
      }

    },


    /**
     * 处理账号事件
     * @param event 事件数据
     */
    handleAccountEvent(event: {
      EventName: string
      AccountId: string
      PayLoad: {
        TenantId: number
        Uid: string
        Ts: string
        T: number
        // ... 其他字段
      }
      Ext?: {
        ChangeHeadImage?: string
        ChangeSignature?: string
        ChangeNickName?: string
      }
    }) {
      const { EventName, Payload, Ext } = event
      let PayLoad=Payload;
      const uid = PayLoad.Uid

      // 获取账号
      const account = this.UidMap.get(uid)
      if (!account) {
        console.info(`未找到账号: ${uid}`)
        return
      }

      switch (EventName) {
        case 'USERUP': // 上线
          this.updateAccountInfo(uid, { online: 100, state: 0  })
          break

        case 'USERDOWN': // 离线
          this.updateAccountInfo(uid, { online: 0, state: 0  })
          break

        case 'USERBAN': // 账号异常
          this.updateAccountInfo(uid, {
            online: 0,
            state: -1 // 异常状态
          })
          break

        case 'USERCONFLICT': // 被顶
          // this.updateAccountInfo(uid, {
          //   online: 0,
          //   state: 2 // 被顶状态
          // })
          // 需要重新获取账号列表
          this.initUidList()
          break

        case 'USERMOVEOUT': // 被移除
          // 从列表中移除该账号
          this.UidMap.delete(uid)
          this.UidList = this.UidList.filter(a => a.uid !== uid)
          // 如果是当前选中的账号，选择第一个可用账号
          if (this.selectedUid === uid) {
            const firstAccount = this.UidList[0]
            if (firstAccount) {
              this.selectUid(firstAccount.uid)
            }
          }
          break

        case 'USERMOVEIN': // 被移入
          // 需要重新获取账号列表
          this.initUidList()
          break

        case 'PROFILESYNC': // 资料更新
          if (Ext) {
            const updates: Partial<Account> = {}

            if (Ext.ChangeHeadImage) {
              updates.headImage = Ext.ChangeHeadImage
            }
            if (Ext.ChangeNickName) {
              updates.pushname = Ext.ChangeNickName
              updates.pushname = Ext.ChangeNickName
            }
            // 如果有其他需要更新的字段，在这里添加

            if (Object.keys(updates).length > 0) {
              this.updateAccountInfo(uid, updates)
            }
          }
          break

        default:
          console.warn(`未处理的账号事件: ${EventName}`)
      }
    },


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
     * 加载会话的历史消息
     */
    async loadMessages(chatId: string, page = 1, pageSize = 20): Promise<MessageQueryResult> {
      try {
        const chat = this.chatList.find(c => c.chatId === chatId)
        if (!chat) throw new Error(`Chat not found: ${chatId}`)

        chat.isMessagesLoading = true

        // 调用消息查询接口
        const result = await mockMessageService.getHistoryMessages(
          chatId,
          page,
          pageSize,
          chat.isGroup // 传入是否群聊参数
        )

        // 更新消息列表
        result.items.forEach(msg => {
          chat.messages.set(msg.messageId, msg)
        })

        // 更新分页状态
        chat.hasMoreMessages = result.hasMore
        chat.currentPage = result.currentPage
        chat.isMessagesInitialized = true

        return result
      } catch (error) {
        console.error('加载历史消息失败:', error)
        throw error
      } finally {
        const chat = this.chatList.find(c => c.chatId === chatId)
        if (chat) chat.isMessagesLoading = false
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

      // 1. 处理账号选中
      if (uid && uid !== this.selectedUid) {
        // 清除旧账号选中状态
        if (this.selectedAccount) {
          this.selectedAccount.isSelected = false
        }

        // 设置新账号选中状态
        const newAccount = this.UidMap.get(uid)
        if (newAccount) {
          newAccount.isSelected = true
          this.selectedUid = uid
          this.selectedAccount = newAccount
        }
      }

      // 2. 处理联系人选中
      if (contactId && contactId !== this.selectedContactId) {
        // 清除旧联系人选中状态
        if (this.selectedContact) {
          this.selectedContact.isSelected = false
        }

        // 设置新联系人选中状态
        const newContact = this.contactList.find(c => c.contactId === contactId)
        if (newContact) {
          newContact.isSelected = true
          this.selectedContactId = contactId
          this.selectedContact = newContact
        }
      }

      // 3. 处理会话选中
      if (chatId && chatId !== this.selectedChatId) {
        // 清除旧会话选中状态
        if (this.selectedChat) {
          this.selectedChat.isSelected = false
        }

        // 设置新会话选中状态
        const newChat = this.chatList.find(c => c.chatId === chatId)
        if (newChat) {
          newChat.isSelected = true
          this.selectedChatId = chatId
          this.selectedChat = newChat
        }
      }

      //console.log(`级联选中处理耗时: ${performance.now() - startTime}ms`)
    },
    /**
     * 辅助方法：自动选择第一个可用项
     * @param map 数据Map
     * @param currentId 当前选中ID
     */
    autoSelect<T extends { isSelected: boolean }>(
      map: Map<string, T>,
      currentId: string
    ): string {
      // 如果当前选中项有效，则保持选中
      if (currentId && map.has(currentId)) {
        return currentId
      }

      // 否则选择第一个可用项
      const firstItem = Array.from(map.keys())[0]
      return firstItem || ''
    },
    /**
     * 初始化数据
     */
    async initUidList() {
      try {
        this.isLoading = true;
        const startTime = performance.now()

        const response = await externalCustomerSystemUsersPage({
          pageNum: 1,
          pageSize: 100000,
          allBinds: true,
          // bindSeats:"632613622493253"
          bindSeats:userStore.userInfo.userId

        })

        // 重置分组和选中状态
        this.UidGroupMap.clear()
        this.activeGroupKeys = []

        // 处理账号列表
        this.UidList = (response.items as any[]).map(item => ({
          uid: item.uid,
          groupId: item.groupId,
          groupName: item.groupName,
          isSelected: false,
          online: item.online,
          state: item.state,
          ...item,
          headImage: getOssUrl(item.headImage)  || this.getDefaultAvatar(),
        }))

        // 初始化分组
        this.initGroups()

        // 选择第一个账号
        if (this.UidList.length > 0) {
          const firstAccount = this.UidList[0]
          this.selectUid(firstAccount.uid)
        }

        //console.log(`账号列表初始化耗时: ${performance.now() - startTime}ms`)
      } catch (error) {
        console.error('初始化账号列表失败:', error)
      } finally {
        this.isLoading = false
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

        // 3. 选中第一个账号
        this.selectUid(firstAccount.uid)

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
      // 清除旧选中状态
      if (this.selectedAccount) {
        this.selectedAccount.isSelected = false
      }

      // 设置新选中状态
      const newAccount = this.UidMap.get(uid)
      if (newAccount) {
        newAccount.isSelected = true
        this.selectedUid = uid
        this.selectedAccount = newAccount
      }
    },

    /**
     * 选择联系人
     */
    selectContact(contactId: string) {
      // 清除旧选中状态
      if (this.selectedContact) {
        this.selectedContact.isSelected = false
      }

      // 设置新选中状态
      const newContact = this.contactList.find(c => c.contactId === contactId)
      if (newContact) {
        newContact.isSelected = true
        this.selectedContactId = contactId
        this.selectedContact = newContact
      }
    },

    /**
     * 选择会话
     */
    selectChat(chatId: string) {
      // 清除旧选中状态
      if (this.selectedChat) {
        this.selectedChat.isSelected = false
      }

      // 设置新选中状态
      const newChat = this.chatList.find(c => c.chatId === chatId)
      if (newChat) {
        newChat.isSelected = true
        this.selectedChatId = chatId
        this.selectedChat = newChat
      }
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
    },

    // 更新联系人列表滚动位置（防抖处理）
    // updateContactListScrollTopDebounced: debounce(function(this: any, scrollTop: number) {
    //   this.contactListScrollTop = scrollTop
    //   //console.log(`[防抖]更新联系人列表滚动位置:`, scrollTop)
    // }, 200, { leading: false, trailing: true }),

    // 更新会话列表滚动位置（防抖处理）
    updateChatListScrollTopDebounced: debounce(function(this: any, scrollTop: number) {
      this.chatListScrollTop = scrollTop
      //console.log(`[防抖]更新会话列表滚动位置:`, scrollTop)
    }, 200, { leading: false, trailing: true }),

    // 获取默认头像
    getDefaultAvatar() {
      return '/avator.png'  // 使用本地头像
    },


    /**
     * 修改账号信息
     * @param uid 要修改的账号ID
     * @param updateFields 要更新的字段对象
     * @returns Promise<boolean> 修改是否成功
     * @example
     * // 修改账号名称和头像
     * await updateAccountInfo('123', {
     *   name: '新名称',
     *   headImage: '新头像URL'
     * })
     */
    async updateAccountInfo(uid: string, updateFields: Partial<Account>): Promise<boolean> {
      try {
        // 模拟接口调用延迟
        // await new Promise(resolve => setTimeout(resolve, 500))

        // 获取要修改的账号
        const account = this.UidMap.get(uid)
        if (!account) {
          console.error('账号不存在:', uid)
          return false
        }

        // 更新账号信息
        const updatedAccount = {
          ...account,
          ...updateFields,
          // 如果更新头像，检查是否需要使用默认头像
          headImage: updateFields.headImage
            ? (!updateFields.headImage || updateFields.headImage === "https://im.wszone.net/assets/avator2.S5LYExLx.png")
              ? this.getDefaultAvatar()
              : updateFields.headImage
            : account.headImage
        }

        // 更新 UidMap
        this.UidMap.set(uid, updatedAccount)

        // 更新 UidList
        const accountIndex = this.UidList.findIndex(a => a.uid === uid)
        if (accountIndex !== -1) {
          this.UidList[accountIndex] = updatedAccount
        }

        // 更新分组中的账号信息
        const group = this.UidGroupMap.get(updatedAccount.groupId)
        if (group) {
          group.accounts.set(uid, updatedAccount)
        }

        // 如果是当前选中的账号，更新选中状态
        if (this.selectedUid === uid) {
          this.selectedAccount = updatedAccount
        }

        //console.log(`账号 ${uid} 信息更新成功:`, updateFields)
        return true
      } catch (error) {
        console.error('更新账号信息失败:', error)
        return false
      }
    },

    /**
     * 修改联系人信息
     * @param contactId 要修改的联系人ID
     * @param updateFields 要更新的字段对象
     * @returns Promise<boolean> 修改是否成功
     * @example
     * // 修改联系人名称和头像
     * await updateContactInfo('123', {
     *   name: '新名称',
     *   avatar: '新头像URL'
     * })
     */
    async updateContactInfo(contactId: string, updateFields: Partial<Contact>): Promise<boolean> {
      try {
        // 模拟接口调用延迟
        await new Promise(resolve => setTimeout(resolve, 500))

        // 获取要修改的联系人
        const contactIndex = this.contactList.findIndex(c => c.contactId === contactId)
        if (contactIndex === -1) {
          console.error('联系人不存在:', contactId)
          return false
        }

        // 更新联系人信息
        const oldContact = this.contactList[contactIndex]
        const updatedContact = {
          ...oldContact,
          ...updateFields,
          // 如果更新头像，检查是否需要使用默认头像
          avatar: updateFields.avatar
            ? updateFields.avatar || this.getDefaultAvatar()
            : oldContact.avatar
        }

        // 更新 contactList
        this.contactList[contactIndex] = updatedContact

        // 如果是当前选中的联系人，更新选中状态
        if (this.selectedContactId === contactId) {
          this.selectedContact = updatedContact
        }

        //console.log(`联系人 ${contactId} 信息更新成功:`, updateFields)
        return true
      } catch (error) {
        console.error('更新联系人信息失败:', error)
        return false
      }
    },

    // 初始化分组
    initGroups() {
      this.UidGroupMap.clear()
      this.activeGroupKeys = []

      // 根据 UidList 创建分组
      this.UidList.forEach(account => {
        if (!this.UidGroupMap.has(account.groupId)) {
          this.UidGroupMap.set(account.groupId, {
            groupId: account.groupId,
            groupName: account.groupName,
            isSelected: true,
            count: 0,
            accounts: new Map()
          })
          this.activeGroupKeys.push(account.groupId)
        }

        const group = this.UidGroupMap.get(account.groupId)!
        group.accounts.set(account.uid, account)
        group.count = group.accounts.size
        this.UidMap.set(account.uid,account);
      })

      // 更新分组列表
      this.UidGroupList = Array.from(this.UidGroupMap.values())
    },

    /**
     * 初始化会话列表
     */
    async initChatList() {
      try {
        this.chatsLoading = true
        // 生成一个默认会话
        const defaultChat = this.mockDataGenerator.generateChat()
        defaultChat.messages = this.mockDataGenerator.generateInitialMessages(defaultChat)

        // 添加到会话列表
        this.chatList = [defaultChat]

        // 选中默认会话
        this.selectedChatId = defaultChat.chatId
        this.selectedChat = defaultChat

        return defaultChat
      } catch (error) {
        console.error('初始化会话列表失败:', error)
        throw error
      } finally {
        this.chatsLoading = false
      }
    },

    /**
     * 更新会话的客户信息
     */
    async updateCustomerInfo(chatId: string, customerInfo: Partial<CustomerInfo>) {
      try {
        const chat = this.chatList.find(c => c.chatId === chatId)
        if (!chat) {
          throw new Error(`Chat not found: ${chatId}`)
        }

        // 更新客户信息
        chat.customerInfo = {
          ...chat.customerInfo,
          ...customerInfo
        }

        // TODO: 调用后端接口保存客户信息
        // await api.saveCustomerInfo(chatId, customerInfo)

        //console.log(`更新会话 ${chatId} 的客户信息:`, customerInfo)
        return true
      } catch (error) {
        console.error('更新客户信息失败:', error)
        return false
      }
    },

    /**
     * 更新会话的通用属性
     */
    updateChatProperty(chatId: string, property: keyof Chat, value: any) {
      const chat = this.chatList.find(c => c.chatId === chatId)
      if (!chat) return

      // 更新属性
      chat[property] = value

      // 特殊处理
      if (property === 'unread' && value === 0) {
        chat.showScrollButton = false
      }
    },

    /**
     * 更新滚动位置
     */
    updateScrollPosition: debounce(function(
      this: any,
      chatId: string,
      type: 'messages' | 'rightPanel',
      position: number
    ) {
      const chat = this.chatList.find(c => c.chatId === chatId)
      if (!chat) return

      if (type === 'messages') {
        chat.messagesScrollTop = position
      } else {
        chat.rightPanelScrollTop = position
      }
    }, 200),


  }
})

// 添加类型导出
export type { MockDataGenerator }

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



/**
 * 模拟消息服务
 */
const mockMessageService = {
  /**
   * 模拟获取历史消息
   */
  async getHistoryMessages(
    chatId: string,
    page = 1,
    pageSize = 20,
    isGroup = false
  ) {
    await new Promise(resolve => setTimeout(resolve, 800))

    // 模拟3-5页数据
    const pagesCount = 3 + Math.floor(Math.random() * 3)
    const total = pagesCount * pageSize
    const totalPages = Math.ceil(total / pageSize)
    const startIndex = (page - 1) * pageSize

    const items: Message[] = []
    for(let i = 0; i < pageSize; i++) {
      if(startIndex + i >= total) break

      if (isGroup) {
        // 群聊消息，随机成员发送
        const members = [
          { id: 'member1', name: '张三', avatar: '/avatar1.png' },
          { id: 'member2', name: '李四', avatar: '/avatar2.png' },
          { id: 'member3', name: '王五', avatar: '/avatar3.png' }
        ]
        const sender = members[Math.floor(Math.random() * members.length)]
        items.push(this.generateMessage(chatId, false, sender))
      } else {
        // 单聊消息，固定发送者
        const isReply = (startIndex + i) % 2 === 0
        items.push(this.generateMessage(chatId, isReply))
      }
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
   * 生成消息
   */
  generateMessage(
    chatId: string,
    isReply = false,
    sender?: { id: string; name: string; avatar: string }
  ): Message {
    return {
      messageId: `msg_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      chatId,
      content: this.getRandomContent(isReply),
      type: MessageType.TEXT,
      status: MessageStatus.SUCCESS,
      timestamp: Date.now() - Math.random() * 1000000,
      isSelected: false,
      senderId: sender?.id || (isReply ? 'system' : 'user'),
      senderName: sender?.name || (isReply ? '客服小美' : '访客'),
      senderAvatar: sender?.avatar || (isReply ? '/avatar_system.png' : '/avatar_user.png')
    }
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

// 导出模拟服务供组件使用
export {
  mockMessageService,
  mockUploadService,
  mockRecordService
}


// const store = useChatStore()
//
// // 加载更多消息
// await store.loadMessages(chatId, page)
//
// // 更新属性
// store.updateChatProperty(chatId, 'unread', 0)
//
// // 更新滚动位置
// store.updateScrollPosition(chatId, 'messages', scrollTop)
//
// // 切换面板
// store.toggleChatPanel(chatId, 'right', true)
