import { MessageType, MessageStatus } from '#/store/chat'

// 模拟消息数据接口
interface MockMessageResponse {
  items: Message[]
  total: number
  hasMore: boolean
  currentPage: number
  totalPages: number
}

// 模拟消息数据生成
export const mockMessageService = {
  // 生成随机消息内容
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

  // 模拟获取历史消息
  async getHistoryMessages(chatId: string, page = 1, pageSize = 20): Promise<MockMessageResponse> {
    // 模拟延迟
    await new Promise(resolve => setTimeout(resolve, 800))

    const total = 100 // 总消息数
    const totalPages = Math.ceil(total / pageSize)
    const startIndex = (page - 1) * pageSize
    
    const items: Message[] = []
    for(let i = 0; i < pageSize; i++) {
      if(startIndex + i >= total) break
      
      // 交替生成用户和系统消息
      const isReply = (startIndex + i) % 2 === 0
      items.push(this.generateMessage(chatId, isReply))
    }

    // 按时间戳排序
    items.sort((a, b) => a.timestamp - b.timestamp)

    return {
      items,
      total,
      hasMore: page < totalPages,
      currentPage: page,
      totalPages
    }
  },

  // 模拟消息撤回
  async recallMessage(messageId: string): Promise<boolean> {
    await new Promise(resolve => setTimeout(resolve, 500))
    return true
  },

  // 模拟自动回复
  async simulateReply(chatId: string): Promise<Message> {
    // 随机延迟1-3秒
    const delay = 1000 + Math.random() * 2000
    await new Promise(resolve => setTimeout(resolve, delay))
    return this.generateMessage(chatId, true)
  }
} 