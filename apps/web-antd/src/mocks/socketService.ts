import { type Store } from 'pinia'
import {
  AccountStatus,
  MessageType,
  MessageStatus,
  type Message,
  type ChatState
} from '../stores/chatStore'
import { generateUUID } from '../utils/uuid'
import MessageIdGenerator from '../utils/messageId'

export class MockSocketService {
  private static instance: MockSocketService
  private chatStore: any = null
  private updateInterval: number | null = null

  private constructor() {}

  // 单例模式
  static getInstance() {
    if (!this.instance) {
      this.instance = new MockSocketService()
    }
    return this.instance
  }

  // 初始化 store
  initStore(store: Store) {
    this.chatStore = store
  }

  // 启动模拟服务
  startMockService() {
    if (this.updateInterval || !this.chatStore) return

    // 每 5-15 秒随机触发一次更新
    this.updateInterval = window.setInterval(() => {
      const random = Math.random()

      if (random < 0.3) {
        // 30% 概率更新账号状态
        this.mockAccountStatusUpdate()
      } else if (random < 0.6) {
        // 30% 概率更新会话状态
        this.mockChatUpdate()
      } else {
        // 40% 概率发送新消息
        this.mockNewMessage()
      }
    }, Math.random() * 10000 + 5000)
  }

  // 停止模拟服务
  stopMockService() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval)
      this.updateInterval = null
    }
  }

  // 添加状态中文映射
  private AccountStatusLabel: Record<AccountStatus, string> = {
    [AccountStatus.ONLINE]: '在线',
    [AccountStatus.OFFLINE]: '离线',
    [AccountStatus.AWAY]: '离开',
    [AccountStatus.BUSY]: '忙碌',
    [AccountStatus.DND]: '请勿打扰'
  }

  // 修改模拟账号状态更新方法
  private mockAccountStatusUpdate() {
    const accounts = this.chatStore.accounts
    const randomAccount = accounts[Math.floor(Math.random() * accounts.length)]

    if (randomAccount) {
      // 记录旧状态
      const oldStatus = randomAccount.status

      // 随机选择一个状态
      const statuses = [
        AccountStatus.ONLINE,
        AccountStatus.OFFLINE,
        AccountStatus.AWAY,
        AccountStatus.BUSY,
        AccountStatus.DND
      ]
      randomAccount.status = statuses[Math.floor(Math.random() * statuses.length)]

      // 根据状态设置签名
      const signatures: Record<AccountStatus, string[]> = {
        [AccountStatus.ONLINE]: ['在线为您服务', '有什么可以帮您的吗？'],
        [AccountStatus.OFFLINE]: ['已离线', '暂时离开'],
        [AccountStatus.AWAY]: ['暂时离开', '稍后回来'],
        [AccountStatus.BUSY]: ['正在处理其他事务', '忙碌中'],
        [AccountStatus.DND]: ['请勿打扰', '重要会议中']
      }

      const statusSignatures = signatures[randomAccount.status]
      randomAccount.signature = statusSignatures[Math.floor(Math.random() * statusSignatures.length)]
      randomAccount.lastSeen = new Date()

      // 打印详细的状态更新日志
      //console.log(
        `账号状态更新:
        - 账号: ${randomAccount.name} (ID: ${randomAccount.id})
        - 状态: ${this.AccountStatusLabel[oldStatus]} -> ${this.AccountStatusLabel[randomAccount.status]}
        - 签名: ${randomAccount.signature}
        - 时间: ${randomAccount.lastSeen.toLocaleTimeString()}`
      )

      // 触发排序
      this.chatStore.handleAccountUpdate(randomAccount.id)
    }
  }

  // 修改模拟会话更新方法
  private mockChatUpdate() {
    const accounts = this.chatStore.accounts
    const randomAccount = accounts[Math.floor(Math.random() * accounts.length)]

    if (randomAccount) {
      const chats = this.chatStore.chatsByAccount[randomAccount.id]
      if (chats && chats.length > 0) {
        const randomChat = chats[Math.floor(Math.random() * chats.length)]
        const oldUnreadCount = randomChat.unreadCount

        // 更新会话状态
        const updatedChat: Partial<ChatState> = {
          lastActiveTime: new Date(),
          unreadCount: randomChat.unreadCount + 1
        }

        Object.assign(randomChat, updatedChat)

        // 打印详细的更新日志
        //console.log(
          `会话更新:
          - 账号: ${randomAccount.name} (ID: ${randomAccount.id})
          - 会话: ${randomChat.name} (ID: ${randomChat.id})
          - 未读数: ${oldUnreadCount} -> ${randomChat.unreadCount}
          - 时间: ${randomChat.lastActiveTime.toLocaleTimeString()}`
        )

        // 触发排序
        this.chatStore.handleChatUpdate(randomAccount.id, randomChat.id)
      }
    }
  }

  // 修改模拟新消息方法
  private mockNewMessage() {
    const accounts = this.chatStore.accounts
    const randomAccount = accounts[Math.floor(Math.random() * accounts.length)]

    if (randomAccount) {
      const chats = this.chatStore.chatsByAccount[randomAccount.id]
      if (chats && chats.length > 0) {
        const randomChat = chats[Math.floor(Math.random() * chats.length)]
        const oldUnreadCount = randomChat.unreadCount

        // 创建新消息
        const newMessage: Message = {
          id: MessageIdGenerator.generate(),
          chatId: randomChat.id,
          senderId: randomChat.participants[1], // 客户ID
          receiverId: randomAccount.id,
          content: `这是一条模拟消息 ${new Date().toLocaleTimeString()}`,
          type: MessageType.TEXT,
          status: MessageStatus.DELIVERED,
          timestamp: new Date(),
          isRead: false
        }

        // 打印详细的消息日志
        //console.log(
          `新消息:
          - 账号: ${randomAccount.name} (ID: ${randomAccount.id})
          - 会话: ${randomChat.name} (ID: ${randomChat.id})
          - 消息ID: ${newMessage.id}
          - 内容: ${newMessage.content}
          - 未读数: ${oldUnreadCount} -> ${oldUnreadCount + 1}
          - 时间: ${newMessage.timestamp.toLocaleTimeString()}`
        )

        // 更新消息列表
        const messages = this.chatStore.messagesByChat[randomChat.id] || []
        this.chatStore.messagesByChat[randomChat.id] = [...messages, newMessage]

        // 更新会话状态
        randomChat.lastMessage = newMessage
        randomChat.lastActiveTime = new Date()
        randomChat.unreadCount++

        // 触发排序
        this.chatStore.handleChatUpdate(randomAccount.id, randomChat.id)
      }
    }
  }
}

// 导出单例实例
export const mockSocketService = MockSocketService.getInstance()
