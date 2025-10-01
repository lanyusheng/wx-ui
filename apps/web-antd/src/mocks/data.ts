/**
 * 用户性别枚举
 */
export enum Gender {
  MALE = 'male',
  FEMALE = 'female',
  UNKNOWN = 'unknown'
}

/**
 * 用户基本信息接口
 */
export interface UserInfo {
  /** 用户ID */
  id: string;
  /** 用户名称 */
  name: string;
  /** 用户性别 */
  gender: Gender;
  /** 头像URL */
  avatar: string;
  /** 用户状态 */
  status: 'online' | 'offline' | 'away';
  /** 最后在线时间 */
  lastSeen?: Date;
  /** 个性签名 */
  signature?: string;
}

/**
 * 用户认证状态接口
 */
export interface UserAuth {
  /** 是否已登录 */
  isLoggedIn: boolean;
  /** 登录令牌 */
  token?: string;
  /** 登录过期时间 */
  expiresAt?: Date;
}
// import { Conversation, Message, MessageType, MessageStatus } from '#/types/chat'
import { generateUUID } from '../utils/uuid'


/**
 * 消息类型枚举
 */
export enum MessageType {
  TEXT = 'text',
  IMAGE = 'image',
  FILE = 'file',
  SYSTEM = 'system'
}

/**
 * 消息状态枚举
 */
export enum MessageStatus {
  SENDING = 'sending',
  SENT = 'sent',
  DELIVERED = 'delivered',
  READ = 'read',
  FAILED = 'failed',
  RECALLED = 'recalled',
  ERROR = 'error'
}

/**
 * 错误消息类型
 */
export interface ErrorMessage {
  code: string;
  message: string;
}

/**
 * 账号状态枚举
 */
export enum AccountStatus {
  ONLINE = 'ONLINE',      // 在线
  OFFLINE = 'OFFLINE',    // 离线
  AWAY = 'AWAY',         // 离开
  BUSY = 'BUSY',         // 忙碌
  DND = 'DND'           // 请勿打扰
}

/**
 * 账号状态
 */
export interface AccountState {
  id: string;
  name: string;
  avatar: string;
  status: AccountStatus;  // 使用枚举类型
  lastSeen: Date;
  signature: string;
  isSelected: boolean;
  selectedChatId: string | null;
  listScrollPosition: number;
}

/**
 * 会话状态
 */
export interface ChatState {
  id: string;
  name: string;
  avatar: string;
  unreadCount: number;
  lastMessage?: Message;
  lastActiveTime: Date;
  participants: string[];
  isSelected: boolean;           // 是否选中
  listScrollPosition: number;    // 会话列表滚动位置
  chatScrollPosition: number;    // 聊天记录滚动位置
  hasMoreMessages: boolean;      // 是否还有更多历史消息
  totalPages: number;           // 总页数
}

/**
 * 消息接口
 */
export interface Message {
  /** 消息ID */
  id: string;
  /** 会话ID */
  chatId: string;
  /** 发送者ID */
  senderId: string;
  /** 消息内容 */
  content: string;
  /** 消息类型 */
  type: MessageType;
  /** 消息状态 */
  status: MessageStatus;
  /** 发送时间 */
  timestamp: Date;
  /** 是否已读 */
  isRead: boolean;
  /** 错误信息 */
  error?: ErrorMessage;
  /** 媒体URL(图片/文件等) */
  mediaUrl?: string;
  /** 引用的消息ID */
  replyTo?: string;
}

/**
 * 账号会话状态接口
 */
export interface AccountChatState {
  selectedChatId?: string;  // 当前选中的会话ID
  scrollPosition: number;   // 会话列表的滚动位置
}

/**
 * 会话接口
 */
export interface Conversation {
  /** 会话ID */
  id: string;
  /** 会话类型 */
  type: 'private' | 'group';
  /** 会话名称 */
  name: string;
  /** 会话头像 */
  avatar: string;
  /** 最后一条消息 */
  lastMessage?: Message;
  /** 未读消息数 */
  unreadCount: number;
  /** 会话参与者ID列表 */
  participants: string[];
  /** 是否置顶 */
  isPinned: boolean;
  /** 是否免打扰 */
  isMuted: boolean;
  /** 最后活跃时间 */
  lastActiveTime: Date;
  /** 滚动位置记忆 */
  scrollPosition: number;
  /** 已加载的历史消息页数 */
  loadedPages: number;
  /** 每页消息数量 */
  pageSize: number;
  /** 总页数 */
  totalPages: number;
  /** 是否还有更多历史消息 */
  hasMoreMessages: boolean;
  accountStates: Record<string, AccountChatState>; // 每个账号的状态
}

// Store 状态接口
export interface ChatStoreState {
  accounts: AccountState[];
  currentAccountId: string | null;
  // 使用 Map 存储会话列表，key 是账号 ID
  chatsByAccount: Map<string, ChatState[]>;
  // 使用 Map 存储消息记录，key 是会话 ID
  messagesByChat: Map<string, Message[]>;
}

// 错误消息列表
const errorMessages = [
  { code: 'NETWORK_ERROR', message: '网络错误，请重试' },
  { code: 'SERVER_ERROR', message: '服务器错误' },
  { code: 'TIMEOUT', message: '请求超时' },
  { code: 'SEND_FAILED', message: '发送失败' }
]

// 生成随机时间
function getRandomTime(hoursAgo = 24): Date {
  const date = new Date()
  date.setHours(date.getHours() - Math.floor(Math.random() * hoursAgo))
  date.setMinutes(date.getMinutes() - Math.floor(Math.random() * 60))
  return date
}

// 生成随机数量
function getRandomNumber(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

// 添加随机姓名生成
const firstNames = [
  '张', '王', '李', '赵', '刘', '陈', '杨', '黄', '周', '吴',
  '郑', '孙', '朱', '马', '胡', '郭', '林', '何', '高', '梁',
  '郝', '邓', '罗', '崔', '周', '文', '金', '苏'
]

const secondNames = [
  '伟', '芳', '娜', '秀英', '敏', '静', '丽', '强', '磊', '军',
  '洋', '勇', '艳', '杰', '娟', '涛', '明', '超', '秀兰', '霞',
  '平', '刚', '桂英', '小红', '丹', '建华', '淑珍', '光', '玉英', '建国',
  '华', '建军', '建平', '建设', '国庆', '国强', '红梅', '玉兰', '慧', '亮'
]

// 生成随机中文名
function getRandomName(): string {
  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)]
  const secondName = secondNames[Math.floor(Math.random() * secondNames.length)]
  return firstName + secondName
}

// 修改随机头像样式，只保留稳定可用的样式
const avatarStyles = [
  'initials',     // 文字头像
  'bottts',       // 机器人风格
  'pixel-art',    // 像素风格
  'identicon',    // 几何图案
  'rings',        // 环形图案
  'marble',       // 大理石纹理
  'sunset-city'   // 城市剪影
]

// 添加随机颜色
const bgColors = [
  '2196f3', // 蓝色
  '4caf50', // 绿色
  'ff9800', // 橙色
  'e91e63', // 粉色
  '9c27b0', // 紫色
  '00bcd4', // 青色
  '3f51b5', // 靛蓝
  'f44336'  // 红色
]

// 修改随机头像生成函数
function getRandomAvatar(seed: string): string {
  const style = avatarStyles[Math.floor(Math.random() * avatarStyles.length)]
  const bgColor = bgColors[Math.floor(Math.random() * bgColors.length)]

  // 根据不同风格设置不同的参数
  let params: string[] = []
  switch (style) {
    case 'initials':
      params = [
        'backgroundColor=' + bgColor,
        'bold=true',
        'fontSize=42'
      ]
      break
    case 'bottts':
    case 'pixel-art':
      params = [
        'backgroundColor=' + bgColor,
        'colors=amber',
        'size=128'
      ]
      break
    case 'identicon':
    case 'rings':
    case 'marble':
    case 'sunset-city':
      params = [
        'backgroundColor=' + bgColor,
        'size=256'
      ]
      break
  }

  return `https://api.dicebear.com/7.x/${style}/svg?seed=${encodeURIComponent(seed)}&${params.join('&')}`
}

// 修改客服账号头像生成
export const mockAccounts: UserInfo[] = Array.from({ length: 500 }, (_, i) => ({
  id: `${i + 24}`,
  name: `客服号${i + 24}`,
  gender: i % 2 === 0 ? Gender.MALE : Gender.FEMALE,
  avatar: getRandomAvatar(`agent-${i}-${Date.now()}`), // 添加时间戳避免缓存
  status: i % 3 === 0 ? 'online' : 'offline',
  lastSeen: getRandomTime(),
  signature: i % 3 === 0 ? '在线' : '离线'
}))

// 修改随机消息生成函数
function getRandomMessage(customerName: string, messageIndex: number): string {
  const templates = [
    `${customerName}: 这是第${messageIndex}条消息`,
    `${customerName}: 问题${messageIndex}`,
    `${customerName}: 咨询${messageIndex}号问题`,
    `${customerName}: 请求${messageIndex}`,
    `${customerName}: 反馈${messageIndex}号内容`,
    `${customerName}: 询问${messageIndex}号事项`,
    `${customerName}: 处理${messageIndex}号工单`,
    `${customerName}: 反馈${messageIndex}号建议`,
    `${customerName}: 提交${messageIndex}号申请`,
    `${customerName}: 确认${messageIndex}号订单`
  ]
  return templates[Math.floor(Math.random() * templates.length)]
}

// 修改历史消息生成函数
export function generateHistoryMessages(chatId: string, startId: number, count: number): Message[] {
  const conversation = mockConversations.find(c => c.id === chatId)
  if (!conversation) return []

  return Array.from({ length: count }, (_, i) => {
    const isAgent = Math.random() > 0.5
    return {
      id: generateUUID(),
      chatId,
      senderId: isAgent ? '24' : 'user1',
      content: isAgent
        ? `客服回复: 第${startId + i + 1}条`
        : getRandomMessage(conversation.name, startId + i + 1),
      type: MessageType.TEXT,
      status: MessageStatus.DELIVERED,
      timestamp: getRandomTime(startId + i + 1),
      isRead: true
    }
  })
}

// 添加一个计数器来确保客户编号唯一
let customerCounter = 28009

// 修改会话生成逻辑
const totalConversations: Conversation[] = []
mockAccounts.forEach(account => {
  const conversationCount = getRandomNumber(100, 300)
  const accountConversations = Array.from({ length: conversationCount }, () => {
    const conversationId = generateUUID()
    // 使用递减计数器确保每个客户编号唯一
    const customerNumber = customerCounter--
    const customerName = `客户${customerNumber}`

    // 随机生成总页数(3-5页)
    const totalPages = getRandomNumber(3, 5)

    return {
      id: conversationId,
      type: 'private',
      name: customerName,
      avatar: getRandomAvatar(`customer-${customerName}-${customerNumber}-${Date.now()}`),
      unreadCount: Math.random() > 0.7 ? Math.floor(Math.random() * 5) + 1 : 0,
      participants: [account.id, `user${customerNumber}`],
      isPinned: Math.random() > 0.95,
      isMuted: Math.random() > 0.9,
      lastActiveTime: getRandomTime(),
      loadedPages: 0,
      pageSize: 20,
      totalPages,
      hasMoreMessages: true,
      lastMessage: {
        id: generateUUID(),
        chatId: conversationId,
        senderId: Math.random() > 0.5 ? account.id : `user${customerNumber}`,
        content: getRandomMessage(customerName, 1),
        type: MessageType.TEXT,
        status: MessageStatus.DELIVERED,
        timestamp: getRandomTime(2),
        isRead: Math.random() > 0.3
      }
    }
  })
  totalConversations.push(...accountConversations)
})

export const mockConversations = totalConversations

// 初始化每个会话的首屏消息记录
export const mockMessages: Record<string, Message[]> = {}
mockConversations.forEach(conv => {
  // 初始只加载20条消息,其他消息通过滚动加载
  mockMessages[conv.id] = generateHistoryMessages(conv.id, 20, 20)
})

// 添加虚拟滚动支持
export function getVirtualMessages(chatId: string, startIndex: number, endIndex: number): Message[] {
  const conversation = mockConversations.find(c => c.id === chatId)
  if (!conversation) return []

  // 如果请求的消息不在缓存中,则生成新消息
  if (!mockMessages[chatId]) {
    mockMessages[chatId] = []
  }

  // 确保有足够的消息
  while (mockMessages[chatId].length < endIndex) {
    const newMessages = generateHistoryMessages(
      chatId,
      mockMessages[chatId].length + 20,
      20
    )
    mockMessages[chatId].push(...newMessages)
  }

  return mockMessages[chatId].slice(startIndex, endIndex)
}
