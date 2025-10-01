import { defineStore } from 'pinia'
import type { WhatsAppAccount } from '#/api/model/account'
import {
  sendTextAsync,
  sendImageAsync,
  sendAudioAsync,
  sendVideoAsync,
  sendVcardAsync,
  endAudioCallAsync,
  externalRecordMessagesPage,
  externalContactsChatsList,
  externalContactsUnReadCheck, recordMessages
} from "#/api/";
import { nextTick } from 'vue'
import { debounce, throttle } from 'lodash-es'
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn' // 导入中文语言包
import relativeTime from 'dayjs/plugin/relativeTime' // 相对时间插件
import isToday from 'dayjs/plugin/isToday' // 今天判断插件
import axios from 'axios';
// 初始化插件
dayjs.extend(relativeTime)
dayjs.extend(isToday)
dayjs.locale('zh-cn')

/**
 * 消息类型枚举
 */
export enum MessageType {
  TEXT = 0,               // 文本
  IMAGE = 1,              // 图片
  VOICE = 2,              // 语音
  VIDEO = 3,              // 视频
  LINK = 4,               // 链接
  CARD = 5,               // 名片
  VOICE_CALL = 11,        // 语音通话
  VIDEO_CALL = 12,        // 视频通话
  BUSINESS_LINK = 21,     // 商户超链
  IMAGE_LINK = 22         // 图文超链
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
 * 消息内容类型定义
 */
export interface MessageContext {
  text?: string           // 文本内容
  imgurls?: string[]      // 图片URL数组
  audiourl?: string       // 音频URL
  videourl?: string       // 视频URL
  linkurl?: string        // 链接URL
  contacts?: string       // 联系人ID
  contactsname?: string   // 联系人名称
  direction?: string      // 音视频通话方向
  duration?: string       // 音视频通话时长
}

/**
 * 消息负载定义
 */
export interface MessagePayload {
  type: MessageType       // 消息类型
  msgid?: string         // 消息ID(发送成功后才有)
  from: string           // 发送者ID
  to: string            // 接收者ID
  pushname?: string      // 发送者昵称
  source?: string        // 消息来源
  context: MessageContext // 消息内容
}

/**
 * 消息事件定义
 */
export interface MessageEvent {
  payload: MessagePayload
  aid: number
  tid: number
  uid: string
  chatid?: string        // 群组ID
  isgroup: boolean
  eventname: string
  ts: number
  msgDirection?: number  // 消息方向
  sendSuccess?: number   // 发送状态
}

/**
 * 构建消息事件对象
 */
function buildMessageEvent(
  uid: string,
  contactId: string,
  type: MessageType,
  context: MessageContext,
  isGroup: boolean = false,
  chatId?: string
): MessageEvent {
  return {
    payload: {
      //发送消息必须有的字段,不能为空为空但不能没有必须有的
      type,
      from: uid,
      to: contactId,
      context,
    },
  }
}

/**
 * 消息内容接口
 */
export interface MessageContent {
  type: MessageType       // 消息类型
  text?: string          // 文本内容
  url?: string           // 媒体URL
  duration?: number      // 语音/视频时长
  size?: number          // 文件大小
  thumbnail?: string     // 缩略图
  title?: string         // 标题(用于链接/名片)
  description?: string   // 描述(用于链接/名片)
  businessId?: string    // 商户ID
  cardUid?: string      // 名片用户ID
}

/**
 * 消息接口定义
 */
export interface Message {
  packedid: string        // 消息ID
  chatId: string          // 会话ID
  payload: {              // 消息负载
    type: MessageType     // 消息类型
    from: string         // 发送者ID
    to: string          // 接收者ID
    context: {           // 消息内容
      text?: string      // 文本内容
      imgurls?: string[] // 图片URL数组
      audiourl?: string  // 音频URL
      videourl?: string  // 视频URL
      linkurl?: string   // 链接URL
      contacts?: string  // 联系人ID
      contactsname?: string // 联系人名称
      direction?: string // 音视频通话方向
      duration?: string  // 音视频通话时长
    }
  }
  status: MessageStatus   // 消息状态
  timestamp: number       // 时间戳
  isSelected: boolean     // 是否选中
  dr: number             // 消息方向(0:发送,1:接收)
}

/**
 * 会话接口定义
 */
export interface Chat {
  packedid: string       // 会话唯一ID(后端字段)
  chatId?: string        // 群聊ID(后端字段，群聊时有效)
  uid: string           // 用户ID
  contactId: string     // 联系人ID
  title: string         // 会话标题
  avatar: string        // 会话头像
  unRead: number        // 未读消息数(后端字段)
  pushname: string      // 联系人昵称(后端字段)
  ts: string           // 最近交互时间戳字符串(后端字段)
  t: number            // 最近交互时间戳long(后端字段)

  // UI状态
  isMainWindowOpen: boolean      // 主窗口是否打开
  isPopupWindowOpen: boolean     // 小窗是否打开
  isRightPanelOpen: boolean      // 右侧面板是否打开
  showScrollButton: boolean      // 是否显示滚动到底部按钮

  // 消息相关
  messages: Map<string, Message>  // 消息列表
  isMessagesLoading: boolean     // 是否正在加载消息
  isMessagesInitialized: boolean // 是否已初始化消息
  hasMoreMessages: boolean       // 是否还有更多历史消息
  currentPage: number           // 当前消息页码
  totalPages: number           // 总页数

  // 滚动位置
  messagesScrollTop: number     // 消息列表滚动位置
  rightPanelScrollTop: number   // 右侧面板滚动位置

  // 群聊相关
  isGroup: boolean             // 是否是群聊
  memberCount?: number         // 群成员数量

  // 新增字段
  isLoadingMore: boolean      // 是否正在加载更多
  noMoreMessages: boolean     // 是否没有更多消息
  hasTriggeredLoad: boolean   // 新增: 是否已触发本次加载
}

/**
 * Store状态接口定义
 */
interface ChatWindowState {
  isLoading: boolean
  selectedPackedid: string | null  // 改为 packedid
  selectedChat: Chat | null
  chatList: Chat[]
  messagesScrollTop: number
  rightPanelScrollTop: number
}

export const useChatWindowStore = defineStore('chatWindow', {
  state: (): ChatWindowState => ({
    isLoading: false,
    selectedPackedid: null,  // 改为 packedid
    selectedChat: null,
    chatList: [],
          messagesScrollTop: 0,
          rightPanelScrollTop: 0,
    chatListScrollTop: 0,      // 会话列表滚动位置
    allMessagesMap: new Map<string, Message[]>(), // 存储每个会话的全量消息
  }),

  getters: {
    getCurrentMessages(state): Message[] {
      if (!state.selectedChat?.messages) return []
      const messages = Array.from(state.selectedChat.messages.values())
      return messages.sort((a, b) => a.timestamp - b.timestamp)
    },

    /**
     * 获取排序后的会话列表
     * 排序规则：
     * 1. 最后交互时间（降序）
     * 2. 未读消息数量（降序，时间相同时）
     */
    // getSortedChatList(state): Chat[] {
    //   //console.log("会话改变 重新排序")
    //   return [...state.chatList].sort((a, b) => {
    //     // 首先按最后交互时间排序（使用 t 字段，因为是 long 类型）
    //     if (a.t !== b.t) {
    //       return b.t - a.t
    //     }
    //
    //     // 时间相同时，按未读消息数排序
    //     return b.unRead - a.unRead
    //   })
    // },
    getSortedChatList(state): Chat[] {
      //console.log("会话改变 重新排序")
      return [...state.chatList].sort((a, b) => {
        // 将 ts 转换为时间戳
        const aTimestamp = convertStringToTimestamp(a.ts)
        const bTimestamp = convertStringToTimestamp(b.ts)

        // 首先按转换后的时间戳排序
        return bTimestamp - aTimestamp
        // if (aTimestamp !== bTimestamp) {
        //   return bTimestamp - aTimestamp
        // }
        //
        // // 时间相同时，按未读消息数排序
        // return b.unRead - a.unRead
      })
    },

    /**
     * 获取总未读消息数
     */
    getTotalUnreadCount(state): number {
      return state.chatList.reduce((sum, chat) => sum + chat.unRead, 0)
    }
  },

  actions: {
    // 更新会话列表滚动位置（防抖处理）
    updateChatListScrollTopDebounced: debounce(function(this: any, scrollTop: number) {
      this.chatListScrollTop = scrollTop
      //console.log(`[防抖]更新会话列表滚动位置:`, scrollTop)
    }, 200, { leading: false, trailing: true }),
    /**
     * 初始化会话列表
     */
    async initChatList(uids) {
      try {
        this.isLoading = true
        const response = await externalContactsChatsList({
          "page": 1,
          "pageSize": 1000,
          "uids": uids
        })

        // 转换会话数据
        this.chatList = response.map(item => ({
          packedid: item.packedid,  // 使用 packedid
          chatId: item.chatId,      // 保留 chatId
          uid: item.uid,
          contactId: item.contactId,
          title: item.name || '未知联系人',
          avatar: item.avatar || '/avator.png',
          unRead: item.unRead,
          pushname: item.pushname,
          ts: formatStringTime(item.ts),
          t: item.t,
          payload:item.payload,
          msgType:item.msgType,

          isMainWindowOpen: false,
          isPopupWindowOpen: false,
          isRightPanelOpen: true,
          showScrollButton: false,
          messages: new Map(),
          isMessagesLoading: false,
          isMessagesInitialized: false,
          hasMoreMessages: true,
          currentPage: 1,
          totalPages: 1,
          messagesScrollTop: 0,
          rightPanelScrollTop: 0,
          isGroup: item.isGroup || false,
          memberCount: item.memberCount,
          isLoadingMore: false,
          noMoreMessages: false,
          hasTriggeredLoad: false
        }))

        return this.chatList
      } catch (error) {
        console.error('初始化会话列表失败:', error)
        throw error
      } finally {
        this.isLoading = false
      }
      },

      /**
     * 转换消息格式
     * @param rawMessage 原始消息对象
     * @returns 转换后的消息对象
     */
    convertMessageFormat(rawMessage: any): Message {
      // 构建基础消息内容
      let content: MessageContext = {}

      // 根据消息类型构建content
      switch (rawMessage.msgType) {
        case MessageType.TEXT:
          content = {
            text: rawMessage.payload.text
          }
          break
        case MessageType.IMAGE:
          content = {
            text: rawMessage.payload.text,
            imgurls: rawMessage.payload.media ? [rawMessage.payload.media] : []
          }
          break
        case MessageType.VOICE:
          content = {
            audiourl: rawMessage.payload.media
          }
          break
        case MessageType.VIDEO:
          content = {
            text: rawMessage.payload.text,
            videourl: rawMessage.payload.media
          }
          break
        case MessageType.LINK:
          content = {
            text: rawMessage.payload.text,
            linkurl: rawMessage.payload.linkBody
          }
          break
        case MessageType.CARD:
          content = {
            contacts: rawMessage.payload.contacts,
            contactsname: rawMessage.payload.contactsname
          }
          break
        case MessageType.VOICE_CALL:
        case MessageType.VIDEO_CALL:
          content = {
            direction: rawMessage.payload.direction ? 'true' : 'false',
            duration: rawMessage.payload.duration || '0'
          }
          break
      }

      // 构建完整的消息对象
      return {
        packedid: rawMessage.packedid,
        chatId: rawMessage.chatid || '',
        payload: {
          type: rawMessage.msgType,
          from: rawMessage.from,
          to: rawMessage.to,
          context:content
        },
        status: MessageStatus.SUCCESS,
        timestamp: convertStringToTimestamp(rawMessage.ts),
        isSelected: false,
        dr: rawMessage.dr
    }
  },

  /**
     * 加载会话消息
     */
    async loadMessages(packedid: string, page = 1, pageSize = 20) {
      try {
        const chat = this.chatList.find(c => c.packedid === packedid)
        if (!chat) throw new Error(`Chat not found: ${packedid}`)

        chat.isMessagesLoading = true

        // 在加载新消息前记录当前滚动容器的高度
        const messagesContainer = document.querySelector('.chat-messages')
        const oldScrollHeight = messagesContainer?.scrollHeight || 0

        // 调用接口获取消息
        const result = await recordMessages({
          uid: chat.uid,
          contactId: chat.contactId,
          page,
          pageSize
        })
        //console.log("recordMessages", result)

        // 更新消息列表
        if (result.items) {


          const newMessages = new Map<string, Message>()

          // 转换消息格式
        // result.items.forEach(msg => {
        //     const convertedMessage = this.convertMessageFormat(msg)
        //     newMessages.set(convertedMessage.packedid, convertedMessage)
        //   })

          const allMessages = result.items
            .map(msg => this.convertMessageFormat(msg))
            .sort((a, b) => a.timestamp - b.timestamp)

          // 存入全量消息 map
          this.allMessagesMap.set(packedid, allMessages)

          // 更新会话的当前页消息
          this.updateChatMessages(chat, 1)



          // 合并消息列表
          chat.messages = new Map([...newMessages, ...chat.messages])

          // 在消息更新后，使用 nextTick 确保 DOM 已更新
          nextTick(() => {
            if (messagesContainer) {
              // 计算新增内容的高度差
              const newScrollHeight = messagesContainer.scrollHeight
              const scrollHeightDiff = newScrollHeight - oldScrollHeight

              // 设置新的滚动位置，保持相对位置不变
              messagesContainer.scrollTop = scrollHeightDiff
            }
          })
        }

        // 更新分页信息
        chat.currentPage = page
        chat.totalPages = result.totalPages || 1
        chat.hasMoreMessages = page < chat.totalPages
        chat.isMessagesInitialized = true

        return result
      } catch (error) {
        console.error('加载消息失败:', error)
        throw error
      } finally {
        const chat = this.chatList.find(c => c.packedid === packedid)
        if (chat) chat.isMessagesLoading = false
      }
    },

    /**
     * 更新会话的当前页消息
     */
    updateChatMessages(chat: Chat, page: number, pageSize: number = 20) {
      const allMessages = this.allMessagesMap.get(chat.packedid) || []
      const total = allMessages.length
      const start = (page - 1) * pageSize
      const end = start + pageSize

      // 更新会话的消息列表
      chat.messages.clear()
      allMessages.slice(start, end).forEach(msg => {
        chat.messages.set(msg.packedid, msg)
      })

      // 更新分页信息
      chat.currentPage = page
      chat.totalPages = Math.ceil(total / pageSize)
      chat.hasMoreMessages = end < total
      chat.isMessagesInitialized = true

      return {
        items: Array.from(chat.messages.values()),
        total,
        page,
        pageSize,
        totalPages: chat.totalPages,
        hasPrevPage: page > 1,
        hasNextPage: chat.hasMoreMessages
      }
    },


// 获取指定会话的分页消息
    getMessagePage(chatId: string, page: number = 1, pageSize: number = 20) {
      const chat = this.chatList.find(c => c.packedid === chatId);
      if (!chat) return null;

      // 获取排序后的消息数组
      const messages = Array.from(chat.messages.values())
        .sort((a, b) => a.timestamp - b.timestamp);

      const total = messages.length;
      const start = (page - 1) * pageSize;
      const end = start + pageSize;

      return {
        items: messages.slice(start, end),
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
        hasPrevPage: page > 1,
        hasNextPage: end < total
      };
    },
    /**
     * 选中会话并清理未读
     */
    async selectAndClearUnread(packedid: string) {  // 改为 packedid
      try {
        //console.log("选中并且清理会话未读")
        const chat = this.chatList.find(c => c.packedid === packedid)  // 使用 packedid 查找
        if (!chat) return

        // 更新选中状态
        this.selectedPackedid = packedid  // 更新选中的 packedid
        this.selectedChat = chat

        // 如果有未读消息，清理未读
        if (chat.unRead > 0) {
          await externalContactsUnReadCheck({
            uid: chat.uid,
            contactId: chat.contactId
          })
          chat.unRead = 0
        }

        // 如果消息未初始化，加载第一页
        if (!chat.isMessagesInitialized) {
          await this.loadMessages(packedid)  // 传入 packedid

          //初始化的时候滚动底部
          this.scrollToBottom();
          return
        }

        this.restoreScrollPosition()
      } catch (error) {
        console.error('选中会话失败:', error)
        throw error
      }
    },

    /**
     * 更新滚动位置（带防抖）
     */
    updateScrollPosition: debounce(function(
      this: any,
      type: 'messages' | 'rightPanel',
      position: number
    ) {
      if (type === 'messages') {
        this.messagesScrollTop = position
        if (this.selectedChat) {
          this.selectedChat.messagesScrollTop = position
        }
      } else {
        this.rightPanelScrollTop = position
        if (this.selectedChat) {
          this.selectedChat.rightPanelScrollTop = position
        }
      }
    }, 200),


    /**
     * 初始化 加载滚到最下面
     */
    // initScrollPosition() {
    //   if (!this.selectedChat) return
    //
    //   nextTick(() => {
    //     const messagesContainer = document.querySelector('.chat-messages')
    //     if (messagesContainer) {
    //       // 使用平滑滚动
    //       messagesContainer.scrollTo({
    //         top: messagesContainer.scrollHeight,
    //         behavior: 'smooth'
    //       })
    //
    //       // 或者直接跳转到底部
    //       // messagesContainer.scrollTop = messagesContainer.scrollHeight
    //
    //       this.updateShowScrollButton(this.selectedChat?.packedid || '', false)
    //     }
    //
    //     const rightPanel = document.querySelector('.chat-right-panel')
    //     if (rightPanel) {
    //       rightPanel.scrollTop = this.selectedChat!.rightPanelScrollTop
    //     }
    //   })
    // },

    /**
     * 恢复滚动位置
     */
    restoreScrollPosition() {
      if (!this.selectedChat) return;

      const startTime = Date.now();
      //console.log("首次打印时间",);
       // 你的方法代码

      nextTick(() => {
        const messagesContainer = document.querySelector('.chat-messages')
        if (messagesContainer) {
          messagesContainer.scrollTop = this.selectedChat!.messagesScrollTop
        }
        const endTime = Date.now();
        //console.log(`方法执行时间: ${endTime - startTime}ms`);
        const rightPanel = document.querySelector('.chat-right-panel')
        if (rightPanel) {
          rightPanel.scrollTop = this.selectedChat!.rightPanelScrollTop
        }
      })
    },

    /**
     * 处理消息列表滚动
     */
    handleMessagesScroll: throttle(async function(this: any, event: Event) {
      const target = event.target as HTMLElement
      const { scrollTop, scrollHeight, clientHeight } = target

      // 更新滚动位置
      this.updateScrollPosition('messages', scrollTop)

      // 检查是否需要加载更多消息 - 使用临界点触发
      if (
        scrollTop < 150 &&
        this.selectedChat &&
        !this.selectedChat.isMessagesLoading &&
        !this.selectedChat.isLoadingMore &&
        this.selectedChat.currentPage < this.selectedChat.totalPages
      ) {
        try {
          this.selectedChat.isLoadingMore = true

          const nextPage = this.selectedChat.currentPage + 1
          await this.loadMessages(this.selectedChat.packedid, nextPage)

          if (this.selectedChat.currentPage >= this.selectedChat.totalPages) {
            this.selectedChat.noMoreMessages = true
          }
        } finally {
          this.selectedChat.isLoadingMore = false
        }
      }

      // 更新是否显示滚动按钮
      const shouldShowButton = scrollHeight - scrollTop - clientHeight > 100
      if (this.selectedChat) {
        this.updateShowScrollButton(this.selectedChat.packedid, shouldShowButton)
      }
    }, 300),

    /**
     * 更新会话字段
     */
    updateChatField(packedid: string, field: string, value: any) {
      const chat = this.chatList.find(c => c.packedid === packedid)
      if (!chat) return

      // 使用类型安全的方式更新字段
      if (field in chat) {
        chat[field as keyof Chat] = value
      }
    },

    /**
     * 更新客户信息
     */
    updateCustomerInfo(packedid: string, field: string, value: any) {
      const chat = this.chatList.find(c => c.packedid === packedid)
      if (!chat?.customerInfo) return

      if (field in chat.customerInfo) {
        chat.customerInfo[field as keyof CustomerInfo] = value
      }
    },

    /**
     * 添加新消息
     */
    addMessage(packedid: string, message: Message) {
      const chat = this.chatList.find(c => c.packedid === packedid)
      if (!chat) return

      chat.messages.set(message.packedid, message)

      // // 使用数组替换方法来确保响应式更新
      // this.chatList = [
      //   ...this.chatList.slice(0, chatIndex),
      //   chat,
      //   ...this.chatList.slice(chatIndex + 1)
      // ];

    },
    /**
     * 添加新消息
     */
    addMessageBySoket(message: Message) {
      // 找到对应的会话
      const chatIndex = this.chatList.findIndex(c => {
        if (message.chatId) {
          return c.chatId === message.chatId;
      } else {
          return c.uid == message.payload.from && c.contactId == message.payload.to;

        }
      });

      if (chatIndex === -1) {
        console.info('未找到对应的会话:', message);
        return;
      }

      // 创建会话的新副本
      const newChatList = [...this.chatList];
      const chat = { ...newChatList[chatIndex] };

      // 更新消息
      chat.messages = new Map(chat.messages); // 创建 Map 的新副本
      chat.messages.set(message.packedid, message);

      // 更新时间戳
      chat.ts = message.payload.ts;
      chat.t = message.timestamp;

      // 更新未读数
      if (message.dr === 1 && this.selectedChat?.packedid !== chat.packedid) {
        chat.unRead++;
      }
      console.warn('更新会话 的未读数:', chat);
      // 替换更新后的会话
      newChatList[chatIndex] = chat;

      // 强制更新整个列表
      this.chatList = newChatList;

      // 如果是当前选中的会话，滚动到底部
      if (this.selectedChat?.packedid === chat.packedid) {
        this.scrollToBottom();
      }
    },
    /**
     * 更新消息状态
     */
    updateMessageStatus(packedid: string, msgPackedid: string, status: MessageStatus,errInfo) {
      const chat = this.chatList.find(c => c.packedid === packedid)
      if (!chat) return

      const message = chat.messages.get(msgPackedid)  // 使用 msgPackedid
      if (message) {
        message.status = status
        message.errInfo = errInfo
      }
    },

    /**
     * 发送消息
     */
    async sendMessage(packedid: string, content: string, type: MessageType = MessageType.TEXT) {
      const chat = this.chatList.find(c => c.packedid === packedid)
      if (!chat) return

      // 构建消息内容
      let context: MessageContext = {}
      switch (type) {
        case MessageType.TEXT:
          context = { text: content }
          break
        case MessageType.IMAGE:
          context = {
            text: content.text,
            imgurls: content.urls // 假设content是图片URL
          }
          break
        case MessageType.VOICE:
          context = { audiourl: content }
          break
        case MessageType.VIDEO:
          context = {
            text: content.text,
            videourl: content.urls
          }
          break
        case MessageType.LINK:
          context = {
            text: content.text,
            linkurl: content.urls
          }
          break
        // ... 其他类型
      }

      // 构建消息事件
      const messageEvent = buildMessageEvent(
        chat.uid,
        chat.contactId,
        type,
        context,
        chat.isGroup,
        chat.chatId
      )

      // 创建本地消息对象
      const newMessage: Message = {
        packedid: chat.uid+chat.contactId+`${Date.now()}`,
        chatId: chat.chatId || '',
        payload: {
          type,
          from: chat.uid,
          to: chat.contactId,
          context
        },
        //必传
        uid: chat.uid,
        //前端非必传
        status: MessageStatus.SENDING,
        errInfo:null,
        timestamp: Date.now(),
        isSelected: false,
        dr: 0,
      }

      // 添加到消息列表
      this.addMessage(packedid, newMessage)
      this.scrollToBottom()

      //console.log("发送消息",newMessage)

      await this.sendApi(chat,newMessage,type);
      //真实异步消息
      // 真实异步消息
      // let response={}
      // try {
      //   switch (type) {
      //     case MessageType.TEXT:
      //       response= await sendTextAsync(newMessage)
      //       break
      //     case MessageType.IMAGE:
      //       response= await sendImageAsync(newMessage)
      //       break
      //     case MessageType.VOICE:
      //       response=  await sendAudioAsync(newMessage)
      //       break
      //     case MessageType.VIDEO:
      //       response= await sendVideoAsync(newMessage)
      //       break
      //     case MessageType.LINK:
      //       response=  await sendVcardAsync(newMessage)
      //       break
      //     // ... 其他类型
      //   }
      //   //       // 更新消息ID和状态
      //
      //         if (response.msgid) {
      //           // 更新真实消息ID
      //           // chat.messages.delete(newMessage.packedid)
      //           // newMessage.msgid = response.msgid
      //           // newMessage.ts = response.ts
      //           this.updateMessageStatus(packedid, newMessage.packedid, MessageStatus.SUCCESS)
      //           newMessage.payload.msgid = response.msgid
      //           newMessage.payload.ts = response.ts
      //           chat.messages.set(newMessage.packedid, newMessage)
      //           console.info('发送消息成功响应:', newMessage)
      //         }
      // } catch (err) {
      //   this.updateMessageStatus(packedid, newMessage.packedid, MessageStatus.FAILED)
      //   // 统一的错误处理
      //   console.error('发送消息失败:', err)
      //   // 可以在这里添加统一的错误处理逻辑
      //   throw err  // 如果需要向上传递错误
      // }
      return newMessage
    },

    /**
     * 重发消息
     */
    async resendMessage(packedid: string, msgPackedid: string) {
      try {
        const chat = this.chatList.find(c => c.packedid === packedid)
      if (!chat) return

        const message = chat.messages.get(msgPackedid)  // 使用 msgPackedid
        if (!message) return

        // 更新状态为发送中
        this.updateMessageStatus(packedid, msgPackedid, MessageStatus.SENDING)

        // 调用发送消息接口
        // const response = await resendMessage({ ... })

        // 模拟发送延迟
        // await new Promise(resolve => setTimeout(resolve, 1000))
        await this.sendApi(chat,message,message.type);
        // 更新消息状态
        // this.updateMessageStatus(packedid, msgPackedid, MessageStatus.SUCCESS)
      } catch (error) {
        console.error('重发消息失败:', error)
        this.updateMessageStatus(packedid, msgPackedid, MessageStatus.FAILED)
        throw error
      }
    },
    /**
     * 更新会话的最新消息和时间戳
     * @param chat 需要更新的会话
     * @param newMessage 最新的消息
     */
    updateChatLatestMessage(chat: Chat, newMessage: Message) {
      const chatIndex = this.chatList.findIndex(c => c.packedid === chat.packedid)
      if (chatIndex === -1) return
          // 获取当前客户端时间戳
      const currentTimestamp = Date.now()
      // 创建新的 chatList 以触发响应式更新
      const newChatList = [...this.chatList]
      const updatedChat = { ...newChatList[chatIndex] }

      // 更新最新消息
      updatedChat.payload = this.getMessagePreview(newMessage);
      updatedChat.msgType = updatedChat.payload.type;



      //console.log("updatedChat.payload",updatedChat.payload)
      // 更新时间戳
      // updatedChat.ts = newMessage.payload.ts
      // updatedChat.t = newMessage.timestamp
      // 使用客户端当前时间戳
      updatedChat.ts =formatStringTime( dayjs(currentTimestamp).format('YYYY/MM/DD HH:mm:ss'))
      updatedChat.t = currentTimestamp
      // 替换更新后的会话
      newChatList[chatIndex] = updatedChat
      //console.log("updatedChat",updatedChat);

      // 更新 chatList
      this.chatList = newChatList
    },
    /**
     * 获取消息预览
     */
    /**
     * 获取消息预览的 payload
     * @param message 消息对象
     * @returns MessagePayload 预览对象
     */
    getMessagePreview(message: Message): MessagePayload {
      const currentTime = dayjs()
      const basePayload = {
        type: message.payload.type,
        from: message.payload.from,
        to: message.payload.to,
        ts: currentTime.format('YYYY/MM/DD HH:mm:ss'),
        context: {}
      }

      switch (message.payload.type) {
        case MessageType.TEXT:
          return {
            ...basePayload,
            context: {
              text: message.payload.context.text || ''
            },
            text:message.payload.context.text || ''
          }

        case MessageType.IMAGE:
          return {
            ...basePayload,
            context: {
              text: message.payload.context.text || '',
              imgurls: message.payload.context.imgurls || []
            }
          }

        case MessageType.VOICE:
          return {
            ...basePayload,
            context: {
              audiourl: message.payload.context.audiourl || ''
            }
          }

        case MessageType.VIDEO:
          return {
            ...basePayload,
            context: {
              text: message.payload.context.text || '',
              videourl: message.payload.context.videourl || ''
            }
          }

        case MessageType.LINK:
          return {
            ...basePayload,
            context: {
              text: message.payload.context.text || '',
              linkurl: message.payload.context.linkurl || ''
            }
          }

        default:
          return {
            ...basePayload,
            context: {
              text: '[未知消息类型]'
            }
          }
      }
    },
    /**
     * 统一后端发消息
     */
    async sendApi(chat, newMessage,type:string){
      // 真实异步消息
      let response={}
      try {
        switch (type) {
          case MessageType.TEXT:
            response= await sendTextAsync(newMessage)
            break
          case MessageType.IMAGE:
            response= await sendImageAsync(newMessage)
            break
          case MessageType.VOICE:
            response=  await sendAudioAsync(newMessage)
            break
          case MessageType.VIDEO:
            response= await sendVideoAsync(newMessage)
            break
          case MessageType.LINK:
            response=  await sendVcardAsync(newMessage)
            break
          // ... 其他类型
        }
        //       // 更新消息ID和状态

        if (response.msgid) {
          // 更新真实消息ID
          // chat.messages.delete(newMessage.packedid)
          // newMessage.msgid = response.msgid
          // newMessage.ts = response.ts
          this.updateMessageStatus(chat.packedid, newMessage.packedid, MessageStatus.SUCCESS)
          newMessage.payload.msgid = response.msgid
          newMessage.payload.ts = response.ts
          chat.messages.set(newMessage.packedid, newMessage)
          console.info('发送消息成功响应:', newMessage)
          // 更新会话的最新消息
          this.updateChatLatestMessage(chat, newMessage);
        }
      } catch (err) {
        console.error('发送消息失败:', err)
        let errInfo=MessageStatus.FAILED;
        if (axios.isAxiosError(err)) {  // 推荐使用这个方法判断
          const axiosError = err as AxiosError<ApiError>;

          switch (axiosError.code) {
            case 'ECONNABORTED':
              errInfo='请求超时';
              break;
            case 'ERR_NETWORK':
              errInfo='网络连接失败，请检查网络';
              break;
            case 'ERR_BAD_REQUEST':
              errInfo=axiosError.response?.data?.message || '请求参数错误';
              break;
            default:
              if (axiosError.response) {
                // 处理不同的 HTTP 状态码
                switch (axiosError.response.status) {
                  case 401:
                    errInfo='未授权，请重新登录';
                    break;
                  case 403:
                    errInfo='没有权限访问该资源';
                    break;
                  case 404:
                    errInfo='请求的资源不存在';
                    break;
                  case 500:
                    errInfo='服务器内部错误';
                    break;
                  default:
                    errInfo=axiosError.response.data?.message || '请求失败，请稍后重试';
                    break;
                }
              }
          }
        }

        // 处理非 Axios 错误
        errInfo="网络开小差了,稍后重试";

        this.updateMessageStatus(chat.packedid, newMessage.packedid, MessageStatus.FAILED,errInfo)
        // 统一的错误处理
        console.error('发送消息失败:', err)
        // 可以在这里添加统一的错误处理逻辑
        throw err  // 如果需要向上传递错误
      }

    },
    /**
     * 更新滚动到底部状态
     */
    updateShowScrollButton(packedid: string, show: boolean) {
      const chat = this.chatList.find(c => c.packedid === packedid)
      if (!chat) return
      chat.showScrollButton = show
    },

    /**
     * 滚动到底部
     */
    scrollToBottom() {
      nextTick(() => {
        const messagesContainer = document.querySelector('.chat-messages')
        if (messagesContainer) {
          messagesContainer.scrollTop = messagesContainer.scrollHeight
          this.updateShowScrollButton(this.selectedChat?.packedid || '', false)
        }
      })
    },

    /**
     * 加载更多消息
     */
    async loadMoreMessages() {
      if (!this.selectedChat ||
          this.selectedChat.isMessagesLoading ||
          !this.selectedChat.hasMoreMessages) {
        return
      }

      const nextPage = this.selectedChat.currentPage + 1
      await this.loadMessages(this.selectedChat.packedid, nextPage)
    },
    /**
     * 实现保存客户信息的逻辑
     */
    saveCustomerInfo(packedid: string) {
      // 实现保存客户信息的逻辑
      // 可能需要调用后端 API
    },
    /**
     * 转换 socket 消息为前端格式
     */
    convertSocketMessage(socketMsg: any): Message {
      const payload = socketMsg.PayLoad;

      // 构建基础消息内容
      let content: MessageContext = {};

      // 根据消息类型构建 content
      switch (payload.MsgType) {
        case 0: // TEXT
          content = {
            text: payload.Payload.Text
          };
          break;
        case 2: // VOICE
          content = {
            audiourl: payload.Payload.Media?.[0] || ''
          };
          break;
        case 3: // IMAGE
          content = {
            text: payload.Payload.Text || '',
            imgurls: payload.Payload.Media || []
          };
          break;
        case 4: // VIDEO
          content = {
            text: payload.Payload.Text || '',
            videourl: payload.Payload.Media?.[0] || ''
          };
          break;
        case 5: // LINK
          content = {
            text: payload.Payload.Text || '',
            linkurl: payload.Payload.LinkBody
          };
          break;
        case 6: // CARD
          content = {
            contacts: payload.Payload.Contacts,
            contactsname: payload.Payload.Contactsname
          };
          break;
        case 7: // VOICE_CALL
        case 8: // VIDEO_CALL
          content = {
            direction: payload.Payload.Direction ? 'true' : 'false',
            duration: payload.Payload.Duration || '0'
          };
          break;
      }

      // 构建完整的消息对象
      return {
        packedid: payload.Packedid,
        chatId: payload.Chatid || '',
        payload: {
          type: payload.MsgType,
          from: payload.From,
          to: payload.To,
          context: content,
          msgid: payload.Msgid,
          ts: payload.Ts
        },
        status: MessageStatus.SUCCESS,
        timestamp: convertStringToTimestamp(payload.Ts),
        isSelected: false,
        dr: payload.Dr,
        uid: payload.Uid,
        contactId:payload.Dr==1?payload.From:payload.To

      };
    }
  }
})

/**
 * 格式化聊天时间
 * @param timestamp 时间戳(毫秒)
 * @returns 格式化后的时间字符串
 *
 * 规则：
 * 1. 今天的消息显示 HH:mm
 * 2. 昨天的消息显示 昨天
 * 3. 前天的消息显示 前天
 * 4. 本年内的消息显示 MM/DD
 * 5. 其他显示 YYYY/MM/DD
 */
export const formatChatTime = (timestamp: number): string => {
  const messageTime = dayjs(timestamp)
  const now = dayjs()

  // 今天的消息
  if (messageTime.isToday()) {
    return messageTime.format('HH:mm')
  }

  // 昨天的消息
  if (now.subtract(1, 'day').isSame(messageTime, 'day')) {
    return '昨天'
  }

  // 前天的消息
  if (now.subtract(2, 'day').isSame(messageTime, 'day')) {
    return '前天'
  }

  // 本年内的消息
  if (now.isSame(messageTime, 'year')) {
    return messageTime.format('M/D')
  }

  // 其他情况
  return messageTime.format('YYYY/M/D')
}

/**
 * 格式化最后交互时间
 * @param timestamp 时间戳(毫秒)
 * @returns 格式化后的时间字符串
 *
 * 规则：
 * 1. 1分钟内显示 "刚刚"
 * 2. 今天内显示 HH:mm
 * 3. 昨天显示 "昨天"
 * 4. 7天内显示 "x天前"
 * 5. 本年内显示 MM/DD
 * 6. 其他显示 YYYY/MM/DD
 */
export const formatLastInteractionTime = (timestamp: number): string => {
  const messageTime = dayjs(timestamp)
  const now = dayjs()
  const diffMinutes = now.diff(messageTime, 'minute')

  // 1分钟内
  if (diffMinutes < 1) {
    return '刚刚'
  }

  // 今天内
  if (messageTime.isToday()) {
    return messageTime.format('HH:mm')
  }

  // 昨天
  if (now.subtract(1, 'day').isSame(messageTime, 'day')) {
    return '昨天'
  }

  // 7天内
  const diffDays = now.diff(messageTime, 'day')
  if (diffDays < 7) {
    return `${diffDays}天前`
  }

  // 本年内
  if (now.isSame(messageTime, 'year')) {
    return messageTime.format('M/D')
  }

  // 其他情况
  return messageTime.format('YYYY/M/D')
}

/**
 * 格式化字符串时间
 * @param dateStr 时间字符串 (格式: YYYY/MM/DD HH:mm:ss)
 * @returns 格式化后的时间字符串
 *
 * 规则：
 * 1. 今天显示 HH:mm
 * 2. 本年内显示 MM/DD
 * 3. 其他显示 YYYY/MM/DD
 */
export const formatStringTime = (dateStr: string): string => {
  if (!dateStr) return ''

  const messageTime = dayjs(dateStr, 'YYYY/MM/DD HH:mm:ss')
  const now = dayjs()

  // 无效日期
  if (!messageTime.isValid()) {
    return dateStr
  }

  // 今天显示时分
  if (messageTime.isToday()) {
    return messageTime.format('HH:mm')
  }

  // 本年内显示月日
  if (now.isSame(messageTime, 'year')) {
    return messageTime.format('MM/DD')
  }

  // 其他情况显示完整日期
  return messageTime.format('YYYY/MM/DD')
}

/**
 * 将日期字符串转换为时间戳
 * @param dateStr 时间字符串 (格式: YYYY/MM/DD HH:mm:ss)
 * @returns 时间戳(毫秒)
 */
export const convertStringToTimestamp = (dateStr: string): number => {
  if (!dateStr) return 0

  const date = dayjs(dateStr, 'YYYY/MM/DD HH:mm:ss')

  // 无效日期返回0
  if (!date.isValid()) {
    return 0
  }

  // 返回毫秒时间戳
  return date.valueOf()
}
