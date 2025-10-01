export enum MessageType {
  TEXT = 'text',
  IMAGE = 'image',
  AUDIO = 'audio',
  VIDEO = 'video',
  RICH_TEXT = 'rich_text'
}

export enum MessageStatus {
  SENDING = 'sending',
  SUCCESS = 'success',
  FAILED = 'failed',
  RECALLED = 'recalled'
}

export interface Message {
  messageId: string
  chatId: string
  content: string
  type: MessageType
  status: MessageStatus
  timestamp: number
  isSelected: boolean
  senderId: string
  senderName: string
  senderAvatar: string
}

export interface Chat {
  chatId: string
  title: string
  avatar: string
  unread: number
  lastMessage?: Message
  isMessagesInitialized: boolean
  messagesScrollTop: number
} 