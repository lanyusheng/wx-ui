import { nextTick } from 'vue';

import dayjs from 'dayjs';
import isToday from 'dayjs/plugin/isToday'; // 今天判断插件
import relativeTime from 'dayjs/plugin/relativeTime'; // 相对时间插件
import { debounce, throttle } from 'lodash-es';
import { defineStore } from 'pinia';

import { externalCustomerConfigDetailInfo, userProfilePicture } from '#/api'; // 导入中文语言包
import {
  cancelMessageAsync,
  chatInfoDeatil,
  contactDetails,
  editTranslate,
  externalContactsChatsList,
  externalContactsUnReadCheck,
  googleTranslate,
  recordMessages,
  removeMessageAsync,
  sendAudioAsync,
  sendAudioCallAsync,
  sendImageAsync,
  sendTextAsync,
  sendVcardAsync,
  sendVideoAsync,
  GetUserAIOpen,
  GetUserAICloseList,
  UpdateUserAIClose
} from '#/api/';
// import axios from 'axios';
import { useChatStore } from '#/store/chat';
import { getOssUrl } from '#/utils/url';

import 'dayjs/locale/zh-cn';
import {message} from "ant-design-vue";

const chatStore = useChatStore();
// 初始化插件
dayjs.extend(relativeTime);
dayjs.extend(isToday);
dayjs.locale('zh-cn');

/**
 * 消息类型枚举
 */
export enum MessageType {
  BUSINESS_LINK = 21, // 商户超链
  CARD = 5, // 名片
  IMAGE = 1, // 图片
  IMAGE_LINK = 22, // 图文超链
  LINK = 4, // 链接
  TEXT = 0, // 文本
  VIDEO = 3, // 视频
  VIDEO_CALL = 12, // 视频通话
  VOICE = 2, // 语音
  VOICE_CALL = 11, // 语音通话
}

/**
 * 消息状态枚举
 */
export enum MessageStatus {
  FAILED = 'failed', // 发送失败
  RECALLED = 'recalled', // 已撤回
  SENDING = 'sending', // 发送中
  SUCCESS = 'success', // 发送成功
}

/**
 * 消息内容类型定义
 */
export interface MessageContext {
  text?: string; // 文本内容
  imgurls?: string[]; // 图片URL数组
  audiourl?: string; // 音频URL
  videourl?: string; // 视频URL
  linkurl?: string; // 链接URL
  contacts?: string; // 联系人ID
  contactsname?: string; // 联系人名称
  direction?: string; // 音视频通话方向
  duration?: string; // 音视频通话时长
}

/**
 * 消息负载定义
 */
export interface MessagePayload {
  type: MessageType; // 消息类型
  msgid?: string; // 消息ID(发送成功后才有)
  from: string; // 发送者ID
  to: string; // 接收者ID
  pushname?: string; // 发送者昵称
  source?: string; // 消息来源
  context: MessageContext; // 消息内容
}

/**
 * 消息事件定义
 */
export interface MessageEvent {
  payload: MessagePayload;
  aid: number;
  tid: number;
  uid: string;
  chatid?: string; // 群组ID
  isgroup: boolean;
  eventname: string;
  ts: number;
  msgDirection?: number; // 消息方向
  sendSuccess?: number; // 发送状态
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
  chatId?: string,
): MessageEvent {
  return {
    payload: {
      // 发送消息必须有的字段,不能为空为空但不能没有必须有的
      type,
      from: uid,
      to: contactId,
      context,
    },
  };
}

/**
 * 消息内容接口
 */
export interface MessageContent {
  type: MessageType; // 消息类型
  text?: string; // 文本内容
  url?: string; // 媒体URL
  duration?: number; // 语音/视频时长
  size?: number; // 文件大小
  thumbnail?: string; // 缩略图
  title?: string; // 标题(用于链接/名片)
  description?: string; // 描述(用于链接/名片)
  businessId?: string; // 商户ID
  cardUid?: string; // 名片用户ID
}

/**
 * 消息接口定义
 */
export interface Message {
  packedid: string; // 消息ID
  chatId: string; // 会话ID
  payload: {
    context: {
      audiourl?: string; // 音频URL
      contacts?: string; // 联系人ID
      contactsname?: string; // 联系人名称
      direction?: string; // 音视频通话方向
      duration?: string; // 音视频通话时长
      imgurls?: string[]; // 图片URL数组
      linkurl?: string; // 链接URL
      // 消息内容
      text?: string; // 文本内容
      videourl?: string; // 视频URL
    };
    from: string; // 发送者ID
    to: string; // 接收者ID
    // 消息负载
    type: MessageType; // 消息类型
  };
  status: MessageStatus; // 消息状态
  timestamp: number; // 时间戳
  isSelected: boolean; // 是否选中
  dr: number; // 消息方向(0:发送,1:接收)
}

interface GroupMember {
  uid: string;
  avatar: string;
  name: string;
  role: 'admin' | 'member' | 'owner';
  roleText: string;
  sortOrder: number;
}

interface GroupMemberStats {
  ownerCount: number;
  adminCount: number;
  memberCount: number;
  totalCount: number;
}

interface GroupMemberResult {
  members: GroupMember[];
  stats: GroupMemberStats;
}

function processGroupMembers(
  groupInfo: GroupInfo,
  userInfoMap?: Map<string, UserInfo>, // 设为可选参数
): GroupMemberResult {
  // 初始化统计数据
  const stats: GroupMemberStats = {
    ownerCount: 0,
    adminCount: 0,
    memberCount: 0,
    totalCount: 0,
  };

  // 如果关键数据为空，返回空结果
  if (!groupInfo?.admins && !groupInfo?.obs) {
    return { members: [], stats };
  }

  // 合并所有成员并去重
  const allMembers = new Set([
    ...(groupInfo.admins || []),
    ...(groupInfo.obs || []),
  ]);

  // 处理成员列表
  const members = [...allMembers]
    .map((uid) => {
      // 安全地获取用户信息，如果没有则使用默认值
      const defaultUserInfo = {
        avatar: '/avator.png',
        name: `用户${uid}`,
      };
      const userInfo = userInfoMap?.get(uid) || defaultUserInfo;

      let role: 'admin' | 'member' | 'owner';
      let roleText: string;
      let sortOrder: number;

      // 判断角色并统计
      if (uid === groupInfo.owner) {
        role = 'owner';
        roleText = '群主';
        sortOrder = 3;
        stats.ownerCount++;
      } else if (groupInfo.admins?.includes(uid)) {
        role = 'admin';
        roleText = '管理员';
        sortOrder = 2;
        stats.adminCount++;
      } else {
        role = 'member';
        roleText = '成员';
        sortOrder = 1;
        stats.memberCount++;
      }

      return {
        uid,
        avatar: userInfo.avatar,
        name: userInfo.name,
        role,
        roleText,
        sortOrder,
      };
    })
    .sort((a, b) => {
      if (a.sortOrder !== b.sortOrder) {
        return b.sortOrder - a.sortOrder;
      }
      return a.uid.localeCompare(b.uid);
    });

  stats.totalCount = members.length;

  return {
    members,
    stats,
  };
}

/**
 * 会话接口定义
 */
export interface Chat {
  packedid: string; // 会话唯一ID(后端字段)
  chatId?: string; // 群聊ID(后端字段，群聊时有效)
  uid: string; // 用户ID
  contactId: string; // 联系人ID
  title: string; // 会话标题
  avatar: string; // 会话头像
  unRead: number; // 未读消息数(后端字段)
  pushname: string; // 联系人昵称(后端字段)
  ts: string; // 最近交互时间戳字符串(后端字段)
  t: number; // 最近交互时间戳long(后端字段)

  // UI状态
  isMainWindowOpen: boolean; // 主窗口是否打开
  isPopupWindowOpen: boolean; // 小窗是否打开
  isRightPanelOpen: boolean; // 右侧面板是否打开
  showScrollButton: boolean; // 是否显示滚动到底部按钮

  // 消息相关
  messages: Map<string, Message>; // 消息列表
  isMessagesLoading: boolean; // 是否正在加载消息
  isMessagesInitialized: boolean; // 是否已初始化消息
  hasMoreMessages: boolean; // 是否还有更多历史消息
  currentPage: number; // 当前消息页码
  totalPages: number; // 总页数

  // 滚动位置
  messagesScrollTop: number; // 消息列表滚动位置
  rightPanelScrollTop: number; // 右侧面板滚动位置

  // 群聊相关
  isGroup: boolean; // 是否是群聊
  memberCount?: number; // 群成员数量

  // 新增字段
  isLoadingMore: boolean; // 是否正在加载更多
  noMoreMessages: boolean; // 是否没有更多消息
  hasTriggeredLoad: boolean; // 新增: 是否已触发本次加载
}

/**
 * Store状态接口定义
 */
interface ChatWindowState {
  isLoading: boolean;
  selectedPackedid: null | string; // 改为 packedid
  selectedChat: Chat | null;
  chatList: Chat[];
  messagesScrollTop: number;
  rightPanelScrollTop: number;
}

export const useChatWindowStore = defineStore('chatWindow', {
  state: (): ChatWindowState => ({
    showCall: false,
    isVideoCall: false,
    callerInfo: null,

    isLoading: false,
    selectedPackedid: null, // 改为 packedid
    selectedChat: null,
    chatList: [],
    messagesScrollTop: 0,
    rightPanelScrollTop: 0,
    chatListScrollTop: 0, // 会话列表滚动位置
    allMessagesMap: new Map<string, Message[]>(), // 存储每个会话的全量消息

    uidConfigMap: Map<string, any>, // 改名为 uidConfigs
  }),

  getters: {
    getUidInfo: (state) => {
      return (uid: string): undefined | UserConfig => {
        // 确保 Map 存在
        // console.log("修改头像触发了",uid);
        return chatStore.UidMap.get(uid);
      };
    },
    getUidInfoState: (state) => {
      return (uid: string): undefined | UserConfig => {
        // 确保 Map 存在
        // console.log("修改头像触发了",uid);
        // ?.online=='100'?'在线':'离线'
        const uidObj = chatStore.UidMap.get(uid);
        if (uidObj?.state == 0) {
          if (uidObj?.online == 100) {
            return '在线';
          }
          if (uidObj?.online == 0) {
            return '离线';
          }
        }
        if (uidObj?.state == -1) {
          return '异常';
        }
         return uidObj?.state;
      };
    },

    getContactMode: (state) => {
      return (uid: string, contactId: string): string => {
        // 获取联系人模式
        const uidObj = chatStore.contactUidMap.get(uid + ':' + contactId);
        if (!uidObj || uidObj.contactMode === undefined) {
          return '未添加联系人';
        }

        // 将联系人类型转换为中文描述
        // ContactMode 联系人类型:
        // -1=拉黑
        // 0=未创建会话
        // 2=创建会话但未添加为联系人
        // 3=主动添加为联系人
        switch (uidObj.contactMode) {
          case -1:
            return '拉黑';
          case 0:
            return '临时会话'; //未创建会话
          case 2:
            return '联系人'; //创建会话但未添加为联系人
          case 3:
            return '通讯录好友';
          default:
            return `未知(${uidObj.contactMode})`;
        }
      };
    },

    getContactInfo: (state) => {
      return (uid: string, contactId: string): undefined | UserConfig => {
        // 确保 Map 存在
        // console.log("修改头像触发了",contactId);
        // localStorage.setItem("contactInfo:"+contactId,JSON.stringify(updatedContact));

        if (chatStore.contactUidMap.has(uid + ':' + contactId)) {
          return chatStore.contactUidMap.get(uid + ':' + contactId);
        }
        //else {
        //           const contactInfoLg = localStorage.getItem(
        //             `contactInfo:${contactId}`,
        //           );
        //           return contactInfoLg ? JSON.parse(contactInfoLg) : {};
        //         }
        // return chatStore.contactUidMap.get(contactId)?chatStore.contactUidMap.get(contactId);
      };
    },
    getUidHeadImage: (state) => {
      return (uid: string): undefined | UserConfig => {
        // 确保 Map 存在
        // console.log("修改头像触发了",uid);
        return chatStore.UidMap.get(uid)?.headImage;
      };
    },
    getContactHeadImage: (state) => {
      return (uid: string, contactId: string): undefined | UserConfig => {
        // 确保 Map 存在
        // console.log("修改头像触发了",contactId);
        // return chatStore.contactUidMap.get(contactId)?.headImage;
        if (chatStore.contactUidMap.has(uid + ':' + contactId)) {
          return chatStore.contactUidMap.get(uid + ':' + contactId)?.headImage;
        }
      };
    },
    // /avator.png
    isContactDefalHeadImage: (state) => {
      return (uid: string, contactId: string): undefined | UserConfig => {
        // 确保 Map 存在
        // console.log("修改头像触发了",contactId);

        if (chatStore.contactUidMap.has(uid + ':' + contactId)) {
          return (
            chatStore.contactUidMap
              .get(uid + ':' + contactId)
              ?.headImage?.indexOf('avator.png') != -1
          );
        }

        // return chatStore.contactUidMap.get(contactId)?.headImage?.indexOf('avator.png')!=-1;
      };
    },
    /**
     * 根据 uid 获取配置的 getter
     * @param state store 状态
     * @returns 返回一个函数，该函数接收 uid 参数并返回对应的配置
     */
    /**
     * 根据 uid 获取配置的 getter
     * @param state store 状态
     * @returns 返回一个函数，该函数接收 uid 参数并返回对应的配置
     */
    getUidConfig: (state) => {
      return (uid: string): undefined | UserConfig => {
        // 确保 Map 存在
        if (!(state.uidConfigs instanceof Map)) {
          console.warn('uidConfigs is not initialized as Map');
          return undefined;
        }
        return state.uidConfigs.get(uid);
      };
    },

    getCurrentMessages(state): Message[] {
      if (!state.selectedChat?.messages) return [];
      const messages = [...state.selectedChat.messages.values()];
      return messages.sort((a, b) => a.timestamp - b.timestamp);
    },

    /**
     * 获取所有会话未读消息总数
     */
    totalUnreadCount(): number {
      return this.chatList.reduce((total, chat) => {
        // 如果 unRead 不是数字,当作 0 处理
        const unRead = typeof chat.unRead === 'number' ? chat.unRead : 0;
        return total + unRead;
      }, 0);
    },

    /**
     * 获取排序后的会话列表
     * 排序规则：
     * 1. 最后交互时间（降序）
     * 2. 未读消息数量（降序，时间相同时）
     */

    getSingleChatList:
      (state) =>
      (selectedGroup = 'all', replyGroup = 'all', waitGroup = 'all') => {
        let filteredList = [...state.chatList];
        // 筛选打开小窗标记
        filteredList = filteredList.filter((chat) => chat.isPopupWindowOpen);
        return filteredList;
      },
    getChatTabList:
      (state) =>
      (selectedGroup = 'all', replyGroup = 'all', waitGroup = 'all') => {
        let filteredList = [...state.chatList];
        // 筛选打开小窗标记
        filteredList = filteredList.filter((chat) => chat.isMainWindowOpen);
        return filteredList;
      },
    getSortedChatList:
      (state) =>
      (
        keyword = '',
        selectedGroup = 'all',
        replyGroup = 'all',
        waitGroup = 'all',
        unRead = false,
      ): Chat[] => {
        let filteredList = [...state.chatList];

        // console.log("getSortedChatList",filteredList)
        // 关键字过滤
        if (keyword) {
          const searchKey = keyword.toLowerCase();
          filteredList = filteredList.filter(
            (chat) =>
              chat.pushname?.toLowerCase().includes(searchKey) ||
              chat.contactId?.toLowerCase().includes(searchKey) ||
              chat.payload?.context?.text?.toLowerCase().includes(searchKey) ||
              chat.payload?.context?.trText
                ?.toLowerCase()
                .includes(searchKey) ||
              chat.payload?.context?.trtext
                ?.toLowerCase()
                .includes(searchKey) ||
              chat.uid?.toLowerCase().includes(searchKey),
          );
        }
        //
        if (selectedGroup != 'all') {
          switch (selectedGroup) {
            case 'chatId': {
              // 查询群聊会话
              filteredList = filteredList.filter((chat) => chat.isChat);
              break;
            }

            case 'uid': {
              // 查询单聊
              filteredList = filteredList.filter((chat) => !chat.isChat);
              break;
            }
            //
            // case 'unRead':
            //   // 查询未读数大于0的
            //   filteredList = filteredList.filter(chat =>
            //     chat.unRead>0
            //   )
            //   break;

            default: {
              // 默认处理
              break;
            }
          }
        }

        if (unRead) {
          filteredList = filteredList.filter((chat) => chat.unRead > 0);
        }

        // 客户回复次数分组
        if (replyGroup != 'all') {
          switch (replyGroup) {
            case 'reply0': {
              // 查询单聊
              filteredList = filteredList.filter((chat) => chat.reply == 0);
              break;
            }
            case 'reply1': {
              // 查询单聊
              filteredList = filteredList.filter((chat) => chat.reply == 1);
              break;
            }

            case 'reply2': {
              // 查询群聊会话
              filteredList = filteredList.filter((chat) => chat.reply == 2);
              break;
            }

            case 'reply3': {
              // 查询未读数大于0的
              filteredList = filteredList.filter((chat) => chat.reply == 3);
              break;
            }
            case 'reply4': {
              // 查询未读数大于0的
              filteredList = filteredList.filter((chat) => chat.reply == 4);
              break;
            }
            case 'reply5': {
              // 查询未读数大于0的
              filteredList = filteredList.filter((chat) => chat.reply == 5);
              break;
            }
            case 'reply6': {
              // 查询未读数大于0的
              filteredList = filteredList.filter((chat) => chat.reply > 5);
              break;
            }
            default: {
              // 默认处理
              break;
            }
          }
        }
        // 判断当前会话的dr==1 的就是待回复的
        if (waitGroup != 'all') {
          switch (waitGroup) {
            case 'wait': {
              // 查询单聊
              filteredList = filteredList.filter((chat) => chat.dr == 1);
              break;
            }
            default: {
              // 默认处理
              break;
            }
          }
        }

        // 排序逻辑
        filteredList.sort((a, b) => {
          // 处理日期格式
          const aDate = a.ts.includes('/') ? a.ts : `2024/${a.ts}`; // 确保有年份
          const bDate = b.ts.includes('/') ? b.ts : `2024/${b.ts}`; // 确保有年份

          const aTimestamp = convertStringToTimestamp(aDate);
          const bTimestamp = convertStringToTimestamp(bDate);

          // 调试输出
          // //console.log('比较:', {
          //   a: a.contactId,
          //   aDate,
          //   aTimestamp,
          //   b: b.contactId,
          //   bDate,
          //   bTimestamp
          // })

          // 先比较时间戳
          if (aTimestamp !== bTimestamp) {
            return bTimestamp - aTimestamp; // 时间新的排前面（倒序）
          }

          // 时间完全相同时，比较未读数
          return b.unRead - a.unRead;
        });

        return filteredList.map((item, index) => {
          return {
            ...item, // 保留原有属性
            uidInfo: chatStore.UidMap.get(item.uid),

            // 联系人信息
            //  contactInfo: chatStore.getChatContact(item.contactId)?chatStore.getChatContact(item.contactId):{},
          };
        });
      },

    /**
     * 获取总未读消息数
     */
    getTotalUnreadCount(state): number {
      return state.chatList.reduce((sum, chat) => sum + chat.unRead, 0);
    },
  },

  actions: {
    getShowChatList(opts) {
      const {
        keyword = '',
        selectedGroup = 'all',
        replyGroup = 'all',
        waitGroup = 'all',
        unRead = false,
      } = opts;

      let filteredList = [...this.chatList];

      // 关键字过滤;
      if (keyword) {
        const searchKey = keyword.toLowerCase();
        filteredList = filteredList.filter(
          (chat) =>
            chat.pushname?.toLowerCase().includes(searchKey) ||
            chat.contactId?.toLowerCase().includes(searchKey) ||
            chat.payload?.context?.text?.toLowerCase().includes(searchKey) ||
            chat.payload?.context?.trText?.toLowerCase().includes(searchKey) ||
            chat.payload?.context?.trtext?.toLowerCase().includes(searchKey) ||
            chat.uid?.toLowerCase().includes(searchKey),
        );
      }
      if (selectedGroup != 'all') {
        switch (selectedGroup) {
          case 'chatId': {
            // 查询群聊会话
            filteredList = filteredList.filter((chat) => chat.isChat);
            break;
          }

          case 'uid': {
            // 查询单聊
            filteredList = filteredList.filter((chat) => !chat.isChat);
            break;
          }
          default: {
            // 默认处理
            break;
          }
        }
      }

      if (unRead) {
        filteredList = filteredList.filter((chat) => chat.unRead > 0);
      }

      // 客户回复次数分组
      if (replyGroup != 'all') {
        switch (replyGroup) {
          case 'reply0': {
            // 查询单聊
            filteredList = filteredList.filter((chat) => chat.reply == 0);
            break;
          }
          case 'reply1': {
            // 查询单聊
            filteredList = filteredList.filter((chat) => chat.reply == 1);
            break;
          }

          case 'reply2': {
            // 查询群聊会话
            filteredList = filteredList.filter((chat) => chat.reply == 2);
            break;
          }

          case 'reply3': {
            // 查询未读数大于0的
            filteredList = filteredList.filter((chat) => chat.reply == 3);
            break;
          }
          case 'reply4': {
            // 查询未读数大于0的
            filteredList = filteredList.filter((chat) => chat.reply == 4);
            break;
          }
          case 'reply5': {
            // 查询未读数大于0的
            filteredList = filteredList.filter((chat) => chat.reply == 5);
            break;
          }
          case 'reply6': {
            // 查询未读数大于0的
            filteredList = filteredList.filter((chat) => chat.reply > 5);
            break;
          }
          default: {
            // 默认处理
            break;
          }
        }
      }
      // 判断当前会话的dr==1 的就是待回复的
      if (waitGroup != 'all') {
        switch (waitGroup) {
          case 'wait': {
            // 查询单聊
            filteredList = filteredList.filter((chat) => chat.dr == 1);
            break;
          }
          case 'closeAi': {
            // 查询单聊
            filteredList = filteredList.filter((chat) => !chat.closeAi );
            break;
          }
          default: {
            // 默认处理
            break;
          }
        }
      }

      // 排序逻辑
      filteredList.sort((a, b) => {
        // 处理日期格式
        const aDate = a.ts.includes('/') ? a.ts : `2024/${a.ts}`; // 确保有年份
        const bDate = b.ts.includes('/') ? b.ts : `2024/${b.ts}`; // 确保有年份

        const aTimestamp = convertStringToTimestamp(aDate);
        const bTimestamp = convertStringToTimestamp(bDate);

        // 先比较时间戳
        if (aTimestamp !== bTimestamp) {
          return bTimestamp - aTimestamp; // 时间新的排前面（倒序）
        }

        // 时间完全相同时，比较未读数
        return b.unRead - a.unRead;
      });

      return filteredList;
      // return filteredList.map((item, index) => {
      //   return {
      //     ...item, // 保留原有属性
      //     uidInfo: chatStore.UidMap.get(item.uid),
      //   };
      // });
    },
    /**
     * 获取用户配置
     * @param uid 用户ID
     * @returns 用户配置对象
     */
    async getUidConfigs(uid: string): Promise<null | UserConfig> {
      try {
        // 先检查缓存
        if (this.uidConfigs.has(uid)) {
          // 使用新名称
          return this.uidConfigs.get(uid) || null;
        }

        // 如果缓存中没有，则调用接口获取
        const response = await externalCustomerConfigDetailInfo({ uid });

        // 转换接口数据为配置对象
        const config: UserConfig = {
          uid,
          autoTranslate: response.autoTranslate ?? false,
          translateFrom: response.translateFrom,
          translateTo: response.translateTo,
          // ... 其他配置项映射
        };

        // 存入缓存
        this.uidConfigs.set(uid, config); // 使用新名称
        return config;
      } catch (error) {
        console.error('获取用户配置失败:', error);
        return null;
      }
    },

    /**
     * 更新用户配置
     */
    async updateUidConfig(uid: string, config: Partial<UserConfig>) {
      try {
        const currentConfig = await this.getUserConfig(uid);
        if (!currentConfig) {
          throw new Error('用户配置不存在');
        }

        // 合并新旧配置
        const newConfig = {
          ...currentConfig,
          ...config,
        };

        // 更新缓存
        this.uidConfigs.set(uid, newConfig); // 使用新名称

        // TODO: 调用后端接口保存配置
        // await saveUserConfig(newConfig)

        return newConfig;
      } catch (error) {
        console.error('更新用户配置失败:', error);
        throw error;
      }
    },

    /**
     * 清除用户配置缓存
     */
    clearUidConfig(uid: string) {
      this.uidConfigs.delete(uid); // 使用新名称
    },
    /**
     * 显示通话弹窗
     */
    showCallModal(options: { caller: any; isVideo: boolean }) {
      this.showCall = true;
      this.isVideoCall = options.isVideo;
      this.callerInfo = options.caller;
    },

    /**
     * 隐藏通话弹窗
     */
    hideCallModal() {
      this.showCall = false;
      this.isVideoCall = false;
      this.callerInfo = null;
    },

    /**
     * 接受通话
     */
    acceptCall() {
      // 处理接受通话的逻辑
      this.hideCallModal();
    },
    /**
     * 打开小窗口
     */
    openSingleChat(chatId: number | string, isOpen: boolean) {
      this.chatList = this.chatList.map((c) => {
        if (c.packedid === chatId) {
          c.isPopupWindowOpen = isOpen;
        }
        return c;
      });
    },

    /**
     * 拒绝通话
     */
    declineCall() {
      // 处理拒绝通话的逻辑
      this.hideCallModal();
    },
    /**
     * 更新消息的已读状态
     */
    updateMessageReadStatus(
      packedid: string,
      msgPackedid: string,
      isRead: boolean,
    ) {
      const chat = this.chatList.find((c) => c.packedid === packedid);
      if (!chat) return;

      const message = chat.messages.get(msgPackedid);
      if (message) {
        // 创建消息的新副本以触发响应式更新
        const updatedMessage = { ...message };
        updatedMessage.isRead = isRead;

        // 更新消息
        chat.messages.set(msgPackedid, updatedMessage);
      }
    },
    /**
     * 处理消息已读状态
     */
    handleMessageRead(event: {
      AccountId: string;
      EventName: string;
      PayLoad: {
        ContactId: string;
        Dr: number; // 消息方向
        From: string;
        Msgid: string; // 第三方消息ID
        MsgType: number;
        T: number;
        To: string;
        Ts: string;
        Uid: string;
      };
    }) {
      try {
        const { Payload } = event;
        const PayLoad = Payload;
        // 1. 先找到对应的会话
        const chat = this.chatList.find(
          (chat) =>
            chat.uid === PayLoad.Uid && chat.contactId === PayLoad.ContactId,
        );

        if (!chat) {
          console.warn(
            '已读事件,未找到对应会话:',
            PayLoad.Uid,
            PayLoad.ContactId,
          );
          return;
        }

        // 2. 在会话中找到对应的消息
        // 前面所有已发送成功的消息都应该变成已读 一条已读的话
        const historyMsgList = [];
        let targetMessage: Message | undefined;
        chat.messages.forEach((msg) => {
          if (msg.status === MessageStatus.SUCCESS) {
            this.updateMessageReadStatus(chat.packedid, msg.packedid, true);
          }
        });

      } catch (error) {
        console.error('处理消息已读状态失败:', error);
      }
    },

    // 更新会话列表滚动位置（防抖处理）
    updateChatListScrollTopDebounced: debounce(
      function (this: any, scrollTop: number) {
        this.chatListScrollTop = scrollTop;
        // console.log(`[防抖]更新会话列表滚动位置:`, scrollTop)
      },
      200,
      { leading: false, trailing: true },
    ),

    // 更新联系联系人头像

    // 方式1：使用 async/await
    editUserProfilePicture: debounce(
      async function (this: any, chat: number) {
        try {
          // if();
          // console.l
          // 异步操作
          const res = await userProfilePicture({
            uid: chat.uid,
            payload: {
              of: chat.contactId,
            },
          });
          console.log('获取联系人头像', res.data);
          const chat2 = this.chatList.find((c) => c.packedid === chat.packedid);
          if (!chat2) return;
          const headImgUrl = res.data;
          console.log('获取联系人头像', headImgUrl);
          this.updateChatField(chat.packedid, 'avatar', headImgUrl);
          chat2.avatar = headImgUrl;
          chatStore.updateContact(chat.contactId, { headImage: headImgUrl });
          chatStore.updateContact(chat.contactId, { headImage: headImgUrl });
          // 其他操作
        } catch (error) {
          console.error('Error:', error);
        }
      },
      300,
      { leading: false, trailing: true },
    ),
    /**
     * 初始化会话列表
     */
    async initChatList(uids) {
      try {
        this.isLoading = true;
        const response = await externalContactsChatsList({
          page: 1,
          pageSize: 10_000,
          uids,
        });

        //Result Code[{UID:917735402179,AccountID:60175677079}]  不在这个数组里面标识ai未开启  在这个数组里面表示开启了ai的
         let aiCloseResp=await GetUserAICloseList({});
        console.log("aiCloseResp",aiCloseResp)
        // if(!aiCloseResp){
        //   aiOpenResp=[]
        // }
        // const aiOpenResp= [{UID:601111168049,AccountID:60175677079}]

        const aiCloseRespMap = aiCloseResp.reduce((acc, item) => {
          acc[`${item.UID}:${item.ContactID}`] = true;
          return acc;
        }, {});
      console.log("aiCloseRespMap",aiCloseRespMap)
        // 遍历并设置 chatList
        // this.chatList = this.chatList.map(item => ({
        //   ...item,
        //   closeAi: aiOpenRespMap[`${item.uid}:${item.contactId}`] || false
        // }));
        // console.log("this.chatList",this.chatList)

        // 转换会话数据
        this.chatList = response.map((item) => ({
          // packedid: item.packedid,  // 使用 packedid
          closeAi: aiCloseRespMap[`${item.uid}:${item.contactId}`] || false,
          reply: item.reply,
          contactPushName: item.contactPushName,
          dr: item.dr,
          packedid: item.chatId
            ? `${item.uid}:${item.chatId}`
            : `${item.uid}:${item.contactId}`,
          chatId: item.chatId, // 保留 chatId
          uid: item.uid,
          isChat: item.isChat,
          isgroup: item.isChat,
          contactId: item.contactId,
          title: item.name || '未知联系人',
          avatar: item.avatar || '/avator.png',
          unRead: item.unRead,
          pushname: item.pushname,
          ts: formatStringTimeAll(item.ts),
          tss: formatStringTime(item.ts),
          t: item.t,
          // payload:item.payload,
          payload: {
            ...item.payload,
            type: item.msgType,
          },
          msgType: item.msgType,
          ...this.convertMessageFormat(item),
          isMainWindowOpen: false,
          isPopupWindowOpen: false,
          isRightPanelOpen: true,
          showScrollButton: false,
          // 历史记录
          messages: new Map(),
          // 群成员列表
          groupInfo: {
            members: [],
            stats: {
              ownerCount: 0,
              adminCount: 0,
              memberCount: 0,
              totalCount: 0,
            },
          },
          // 单聊会话备注信息
          formState: {
            remarks: '',
            gender: undefined,
          },
          // 联系人信息
          // contactInfo: chatStore.getChatContact(item.contactId)?chatStore.getChatContact(item.contactId):{},
          uidInfo: {},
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
          hasTriggeredLoad: false,
        }));
        if (this.chatList.length > 0) {
          if (!this.selectedChat) {
            this.selectAndClearUnread(this.chatList[0].packedid);
          }
        }
        // this.chatStore.UidMap
        //查询中断的ai回复的会话 UID=601139524199&AccountlD
        //UID:917735402179,AccountID:60175677079



        return this.chatList;
      } catch (error) {
        console.error('初始化会话列表失败:', error);
        throw error;
      } finally {
        this.isLoading = false;
      }
    },

    /**
     * 创建新会话并添加到列表
     */
    async createNewChat(chatInfo: {
      avatar?: string;
      chatId?: string;
      contactId: string;
      isGroup?: boolean;
      memberCount?: number;
      msgType?: number;
      name?: string;
      packedid: string;
      payload?: any;
      pushname?: string;
      t?: number;
      ts?: string;
      uid: string;
    }) {
      try {
        console.log('chatInfo', chatInfo);
        const currentTime = dayjs().format('YYYY/MM/DD HH:mm:ss');
        //
        // 创建新的会话对象
        const newChat: Chat = {
          // 必填字段
          packedid: `${chatInfo.uid}:${
            chatInfo.contactId ? chatInfo.contactId : chatInfo.chatId
          }`,
          uid: chatInfo.uid,
          contactId: chatInfo.contactId,
          // 可选字段(使用默认值)
          chatId: chatInfo.chatId || '',
          title: chatInfo.name || chatInfo.uid,
          headImage: getOssUrl(chatInfo.avatar) || '/avator.png',
          avatar: getOssUrl(chatInfo.avatar) || '/avator.png',
          pushname: chatInfo.pushname || '',
          ts: formatStringTimeAll(currentTime),
          tss: formatStringTime(currentTime),
          t: chatInfo.t || Date.now(),
          payload: chatInfo.payload || { context: '' },
          msgType: chatInfo.msgType || 0,
          isGroup: chatInfo.isGroup || false,
          memberCount: chatInfo.memberCount || 0,
          // 群成员列表
          groupInfo: {
            members: [],
            stats: {
              ownerCount: 0,
              adminCount: 0,
              memberCount: 0,
              totalCount: 0,
            },
          },
          // 单聊会话备注信息
          formState: {
            remarks: '',
            gender: undefined,
          },
          // 联系人信息
          // contactInfo: chatStore.getChatContact(item.contactId)?chatStore.getChatContact(item.contactId):{},
          uidInfo: {},
          // UI 状态初始化
          isMainWindowOpen: false,
          isPopupWindowOpen: false,
          isRightPanelOpen: true,
          showScrollButton: false,

          // 消息相关状态初始化
          messages: new Map(),
          isMessagesLoading: false,
          isMessagesInitialized: false,
          hasMoreMessages: true,
          currentPage: 1,
          totalPages: 1,

          // 滚动位置初始化
          messagesScrollTop: 0,
          rightPanelScrollTop: 0,

          // 加载状态初始化
          isLoadingMore: false,
          noMoreMessages: false,
          hasTriggeredLoad: false,

          // 未读消息初始化
          unRead: 0,
        };

        // 检查会话是否已存在
        const chat = this.chatList.find(
          (c) => c.uid === newChat.uid && c.contactId === newChat.contactId,
        );
        if (!chat) {
          // 如果不存在则添加到列表开头
          this.chatList.unshift(newChat);
          nextTick(() => {
            // 存在的话则选中他的
            setTimeout(async () => {
              await this.selectAndClearUnread(newChat.packedid, true);
              await this.loadMessages(newChat.packedid);
              await nextTick();
              await this.scrollToBottom();
              //
              //
              //
            }, 100);
          });
          return newChat;
        }

        // 加载翻译配置


        return newChat;
      } catch (error) {
        console.error('创建新会话失败:', error);
        throw error;
      }
    },

    /**
     * 转换消息格式
     * @param rawMessage 原始消息对象
     * @returns 转换后的消息对象
     */
    convertMessageFormat(rawMessage: any): Message {
      // 构建基础消息内容
      let content: MessageContext = {};

      // 根据消息类型构建content
      switch (rawMessage.msgType) {
        case MessageType.BUSINESS_LINK: {
          // BUSINESS_LINK = 21,     // 商户超链
          //   IMAGE_LINK = 22         // 图文超链
          content = JSON.parse(rawMessage.payload.linkBody);
          break;
        }
        case MessageType.CARD: {
          content = {
            contacts: rawMessage.payload.contacts,
            contactsname: rawMessage.payload.contactsname,
          };
          break;
        }
        case MessageType.IMAGE: {
          content = {
            text: rawMessage.payload.text,
            imgurls: rawMessage.payload.media
              ? [getOssUrl(rawMessage.payload.media[0])]
              : [],
            trText: rawMessage.payload.trText,
            trtext: rawMessage.payload.trText,
          };
          break;
        }
        case MessageType.IMAGE_LINK: {
          content = JSON.parse(rawMessage.payload.linkBody);
          break;
        }
        case MessageType.LINK: {
          content = {
            text: rawMessage.payload.text,
            linkurl: getOssUrl(rawMessage.payload.linkBody),
          };
          break;
        }
        case MessageType.TEXT: {
          content = {
            text: rawMessage.payload.text,
            trText: rawMessage.payload.trText,
            trtext: rawMessage.payload.trText,
          };
          break;
        }
        case MessageType.VIDEO: {
          content = {
            text: rawMessage.payload.text,
            videourl: getOssUrl(rawMessage.payload.media[0]),
            trText: rawMessage.payload.trText,
            trtext: rawMessage.payload.trText,
          };
          break;
        }
        case MessageType.VIDEO_CALL:
        case MessageType.VOICE_CALL: {
          content = {
            direction: rawMessage.payload.direction ? 'true' : 'false',
            duration: rawMessage.payload.duration || '0',
          };
          break;
        }
        case MessageType.VOICE: {
          content = {
            audiourl: getOssUrl(rawMessage.payload.media[0]),
          };
          break;
        }
      }

      // 构建完整的消息对象
      return {
        ...rawMessage,
        packedid: rawMessage.packedid,
        chatId: rawMessage.chatid || '',
        isRead: rawMessage.isRead,
        isDel: rawMessage.isDel,
        isChat: rawMessage.isChat,
        msgid: rawMessage.msgid,
        contactId: rawMessage.contactId,
        uid: rawMessage.uid,
        payload: {
          type: rawMessage.msgType,
          from: rawMessage.from,
          to: rawMessage.to,
          context: content,
          msgid: rawMessage.msgid,
          contactId: rawMessage.contactId,
          uid: rawMessage.uid,
        },
        status: MessageStatus.SUCCESS,
        timestamp: convertStringToTimestamp(rawMessage.ts),
        isSelected: false,
        dr: rawMessage.dr,
        ts: rawMessage.ts,
      };
    },

    /**
     * 加载会话消息
     */
    async loadMessages(packedid: string, page = 1, pageSize = 20) {
      try {
        const chat = this.chatList.find((c) => c.packedid === packedid);
        if (!chat) throw new Error(`Chat not found: ${packedid}`);

        chat.isMessagesLoading = true;

        // 在加载新消息前记录当前滚动容器的高度
        const messagesContainer = document.querySelector('.chat-messages');
        const oldScrollHeight = messagesContainer?.scrollHeight || 0;

        // 调用接口获取消息
        const result = await recordMessages({
          uid: chat.uid,
          contactId: chat.contactId,
          page,
          pageSize,
        });
        // console.log("recordMessages", result)

        // 更新消息列表
        if (result.items) {
          const newMessages = new Map<string, Message>();

          // 转换消息格式
          result.items.forEach((msg) => {
            const convertedMessage = this.convertMessageFormat(msg);
            newMessages.set(convertedMessage.packedid, convertedMessage);
          });

          // 合并消息列表
          chat.messages = new Map([...newMessages, ...chat.messages]);

          // 在消息更新后，使用 nextTick 确保 DOM 已更新
          nextTick(() => {
            if (messagesContainer) {
              // 计算新增内容的高度差
              const newScrollHeight = messagesContainer.scrollHeight;
              const scrollHeightDiff = newScrollHeight - oldScrollHeight;

              // 设置新的滚动位置，保持相对位置不变
              messagesContainer.scrollTop = scrollHeightDiff;
            }
          });
        }

        // 更新分页信息
        chat.currentPage = page;
        chat.totalPages = result.totalPages || 1;
        chat.hasMoreMessages = page < chat.totalPages;
        chat.isMessagesInitialized = true;

        return result;
      } catch (error) {
        console.error('加载消息失败:', error);
        throw error;
      } finally {
        const chat = this.chatList.find((c) => c.packedid === packedid);
        if (chat) chat.isMessagesLoading = false;
      }
    },

    /**
     * 更新会话的当前页消息
     */
    updateChatMessages(chat: Chat, page: number, pageSize: number = 20) {
      const allMessages = this.allMessagesMap.get(chat.packedid) || [];
      const total = allMessages.length;
      const start = (page - 1) * pageSize;
      const end = start + pageSize;

      // 更新会话的消息列表
      chat.messages.clear();
      allMessages.slice(start, end).forEach((msg) => {
        chat.messages.set(msg.packedid, msg);
      });

      // 更新分页信息
      chat.currentPage = page;
      chat.totalPages = Math.ceil(total / pageSize);
      chat.hasMoreMessages = end < total;
      chat.isMessagesInitialized = true;

      return {
        items: [...chat.messages.values()],
        total,
        page,
        pageSize,
        totalPages: chat.totalPages,
        hasPrevPage: page > 1,
        hasNextPage: chat.hasMoreMessages,
      };
    },

    // 获取指定会话的分页消息
    getMessagePage(chatId: string, page: number = 1, pageSize: number = 20) {
      const chat = this.chatList.find((c) => c.packedid === chatId);
      if (!chat) return null;

      // 获取排序后的消息数组
      const messages = [...chat.messages.values()].sort(
        (a, b) => a.timestamp - b.timestamp,
      );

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
        hasNextPage: end < total,
      };
    },
    /**
     * 清除所有会话的未读消息数
     */
    async clearAllUnread() {
      try {
        // 获取所有有未读消息的会话
        const unreadChats = this.chatList.filter((chat) => chat.unRead > 0);

        // 如果没有未读消息，直接返回
        if (unreadChats.length === 0) return;

        // 并行处理所有未读消息的清除
        await Promise.all(
          unreadChats.map((chat) =>
            externalContactsUnReadCheck({
              uid: chat.uid,
              contactId: chat.contactId,
            }),
          ),
        );

        // 更新本地状态
        unreadChats.forEach((chat) => {
          chat.unRead = 0;
        });

        // 可选: 显示成功提示
        // message.success(`已清除 ${unreadChats.length} 个会话的未读消息`)
      } catch (error) {
        console.error('清除所有未读消息失败:', error);
        throw error;
      }
    },
    /**
     * 选中会话并清理未读
     */
    async selectAndClearUnread(packedid: string, notCleanUnRead = false) {
      // 改为 packedid
      try {
        // console.log("选中并且清理会话未读")
        const chat = this.chatList.find((c) => c.packedid === packedid); // 使用 packedid 查找
        if (!chat) return;

        // 更新选中状态
        this.selectedPackedid = packedid; // 更新选中的 packedid
        // this.selectedChat = { ...chat, isMainWindowOpen: true };
        this.selectedChat = chat;
        console.log('this.selectedChat', this.selectedChat);

        // 如果有未读消息，清理未读
        if (chat.unRead > 0 && !notCleanUnRead) {
          await externalContactsUnReadCheck({
            uid: chat.uid,
            contactId: chat.contactId,
          });
          chat.unRead = 0;
        }

        // 如果消息未初始化，加载第一页
        if (!chat.isMessagesInitialized) {
          await this.loadMessages(packedid); // 传入 packedid

          // 初始化的时候滚动底部
          this.scrollToBottom();
          // 如果是群 初始化加载群成员

          if (chat.isChat) {
            // 群聊逻辑
            const chatInfoDeatilResult = await chatInfoDeatil({
              uid: chat.uid,
              chatid: chat.chatId,
              isGroup: true,
              payload: {
                of: chat.chatId,
              },
            });

            // 处理群信息
            if (chatInfoDeatilResult.data) {
              chat.groupInfo = processGroupMembers(chatInfoDeatilResult.data);
              console.info('chat.groupInfo.store:', chat.groupInfo);
            } else {
              // 重置群信息
              chat.groupInfo = {
                members: [],
                stats: {
                  ownerCount: 0,
                  adminCount: 0,
                  memberCount: 0,
                  totalCount: 0,
                },
              };
            }
          } else {
            // chat.fo

            // 单聊逻辑
            const contactDetailsResult = await contactDetails({
              baseUserId: chat.uid,
              uid: chat.uid,
              contactId: chat.contactId,
            });

            chat.formState = {
              remarks: contactDetailsResult?.remarks || '',
              gender: contactDetailsResult?.gender,
            };
            console.log('初始化好友', chat.formState);
          }

          return;
        }

        this.restoreScrollPosition();
        chatStore.getUidConfigMap(chat.uid);
        // this.getUidConfigs(chat.uid);
      } catch (error) {
        console.error('选中会话失败:', error);
        throw error;
      }
    },
    async refreshMessage(packedid) {
      try {
        // console.log("根据 uid 和 contactId 选中并清理会话未读")
        const chat = this.chatList.find((c) => c.packedid === packedid); // 使用 packedid 查找
        console.log('refreshMessage.packedid', chat);
        // chat.messages = new Map();
        chat.messages.clear();

        console.log('refreshMessage.chat.messages.map', chat.messages);
        chat.isMessagesLoading = false;
        chat.isMessagesInitialized = false;
        chat.hasMoreMessages = true;
        chat.currentPage = 1;
        chat.totalPages = 1;
        this.selectedChat = chat;
        await this.loadMessages(chat.packedid);
        await nextTick();
        this.scrollToBottom();
      } catch (error) {
        console.error('选中会话失败:', error);
        throw error;
      }
    },
    /**
     * 根据 uid 和 contactId 选中会话并清理未读
     */
    async selectAndClearUnreadByIds(uid: string, contactId: string) {
      try {
        // console.log("根据 uid 和 contactId 选中并清理会话未读")
        const chat = this.chatList.find(
          (c) => c.uid === uid && c.contactId === contactId,
        );
        if (!chat) {
          //  uid: chatInfo.uid,
          //           contactId: chatInfo.contactId,
          console.error('未创建会话:', { uid, contactId });
          await this.createNewChat({ uid, contactId });

          return;
        }
        this.selectAndClearUnread(chat.packedid);
      } catch (error) {
        console.error('选中会话失败:', error);
        throw error;
      }
    },

    /**
     * 根据 uid 和 contactId 选中会话并清理未读
     */
    /**
     * 根据 uid 和 contactId 从会话列表中删除指定会话
     */
    async removeChatByIds(uid: string, contactId: string) {
      try {
        // 从 chatList 中过滤掉匹配的会话
        this.chatList = this.chatList.filter(
          (chat) => !(chat.uid === uid && chat.contactId === contactId),
        );

        console.log('会话已删除:', { uid, contactId });
      } catch (error) {
        console.error('删除会话失败:', error);
        throw error;
      }
    },

    /**
     * 更新滚动位置（带防抖）
     */
    updateScrollPosition: debounce(function (
      this: any,
      type: 'messages' | 'rightPanel',
      position: number,
    ) {
      if (type === 'messages') {
        this.messagesScrollTop = position;
        if (this.selectedChat) {
          this.selectedChat.messagesScrollTop = position;
        }
      } else {
        this.rightPanelScrollTop = position;
        if (this.selectedChat) {
          this.selectedChat.rightPanelScrollTop = position;
        }
      }
    }, 200),



    /**
     * 恢复滚动位置
     */
    restoreScrollPosition() {
      if (!this.selectedChat) return;

      const startTime = Date.now();
      // console.log("首次打印时间",);
      // 你的方法代码

      nextTick(() => {
        const messagesContainer = document.querySelector('.chat-messages');
        if (messagesContainer) {
          messagesContainer.scrollTop = this.selectedChat!.messagesScrollTop;
        }
        const endTime = Date.now();
        // console.log(`方法执行时间: ${endTime - startTime}ms`);
        const rightPanel = document.querySelector('.chat-right-panel');
        if (rightPanel) {
          rightPanel.scrollTop = this.selectedChat!.rightPanelScrollTop;
        }
      });
    },

    /**
     * 处理消息列表滚动
     */
    handleMessagesScroll: throttle(async function (this: any, event: Event) {
      const target = event.target as HTMLElement;
      const { scrollTop, scrollHeight, clientHeight } = target;

      // 更新滚动位置
      this.updateScrollPosition('messages', scrollTop);

      // 检查是否需要加载更多消息 - 使用临界点触发
      if (
        scrollTop < 150 &&
        this.selectedChat &&
        !this.selectedChat.isMessagesLoading &&
        !this.selectedChat.isLoadingMore &&
        this.selectedChat.currentPage < this.selectedChat.totalPages
      ) {
        try {
          this.selectedChat.isLoadingMore = true;

          const nextPage = this.selectedChat.currentPage + 1;
          await this.loadMessages(this.selectedChat.packedid, nextPage);

          if (this.selectedChat.currentPage >= this.selectedChat.totalPages) {
            this.selectedChat.noMoreMessages = true;
          }
        } finally {
          this.selectedChat.isLoadingMore = false;
        }
      }

      // 更新是否显示滚动按钮
      const shouldShowButton = scrollHeight - scrollTop - clientHeight > 100;
      if (this.selectedChat) {
        this.updateShowScrollButton(
          this.selectedChat.packedid,
          shouldShowButton,
        );
      }
    }, 300),

     async openAi(chatTemp: any){
         await UpdateUserAIClose({
           UID:chatTemp.uid,
           ContactID:chatTemp.contactId,
           Close:!chatTemp.closeAi
         })
      const chat = this.chatList.find(
        (c) => c.uid === chatTemp.uid && c.contactId === chatTemp.contactId,
      );

      if (!chat) return;

      // 使用类型安全的方式更新字段
      chat['closeAi'] = !chatTemp.closeAi;

      // this.updateChatField(chatTemp.packedid,"closeAi",!chat.closeAi)
      message.success(chat.closeAi?' Ai助手关闭成功':' Ai助手开启成功');

    },

    /**
     * 更新会话字段
     */
    updateChatField(packedid: string, field: string, value: any) {
      const chat = this.chatList.find((c) => c.packedid === packedid);
      if (!chat) return;

      // 使用类型安全的方式更新字段
      if (field in chat) {
        chat[field as keyof Chat] = value;
      }
    },

    /**
     * 更新客户信息
     */
    updateCustomerInfo(packedid: string, field: string, value: any) {
      const chat = this.chatList.find((c) => c.packedid === packedid);
      if (!chat?.customerInfo) return;

      if (field in chat.customerInfo) {
        chat.customerInfo[field as keyof CustomerInfo] = value;
      }
    },

    /**
     * 添加新消息
     */
    addMessage(packedid: string, message: Message) {
      const chat = this.chatList.find((c) => c.packedid === packedid);
      if (!chat) return;

      chat.messages.set(message.packedid, message);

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
      // {
      //   "eventName": "MSGNEW",
      //   "packedid": "7f239140bd4a5fa9d61635cbc78a6d69",
      //   "chatId": "",
      //   "type": 0,
      //   "payload": {
      //   "type": 0,
      //     "from": "855718727654",
      //     "to": "919325889303",
      //     "context": {
      //     "text": "Yes"
      //   },
      //   "msgid": "3A60BA6D9878B4003921",
      //     "ts": "2025/02/27 05:42:10",
      //     "eventName": "MSGNEW"
      // },
      //   "status": "success",
      //   "timestamp": 1740606130000,
      //   "isSelected": false,
      //   "dr": 1,
      //   "uid": "919325889303"
      // }
      // 找到对应的会话
      console.log('addMessageBySoket.message', message);
      const chatIndex = this.chatList.findIndex((c) => {
        if (message.chatId) {
          // return c.chatId === message.chatId;

          // 坐席是 dr=0 客户消息是dr=1
          if (message.dr == 1) {
            // 客户发送的
            return c.uid == message.payload.to && c.chatId == message.chatId;
          } else {
            // 客服发送的
            return c.uid == message.payload.from && c.chatId == message.chatId;
          }
        } else {
          // 坐席是 dr=0 客户消息是dr=1
          if (message.dr == 1) {
            // 客户发送的
            return (
              c.uid == message.payload.to && c.contactId == message.payload.from
            );
          } else {
            // 客服发送的
            return (
              c.uid == message.payload.from && c.contactId == message.payload.to
            );
          }
        }
      });
      //
      // if (chatIndex === -1) {
      //   console.info('未找到对应的会话:', message);
      //   return;
      // }
      // 如果是没有 就是新会话
      let newChatList = [];
      let chat = null;
      if (chatIndex == -1) {
        // 这个方法只是转大小写
        // let chatInfo =this.convertMessageFormat(message);
        // console.warn('首次会话数更新新消息转化:', chatInfo);
        // chatInfo.messages = new Map();
        // chatInfo.messages.set(message.packedid, message);
        const chatInfo = {
          uid: message.dr == 1 ? message.payload.to : message.payload.from,
          contactId:
            message.dr == 1 ? message.payload.from : message.payload.to,
          chatId:
            message.chatId && message.dr == 1
              ? message.payload.from
              : message.payload.to,
          avatar: '/avator.png',
          pushname: '',
          ushname: '',
          payload: {
            ...message.payload,
            msgid: message.msgid ? message.msgid : message.payload.msgid,
            ts: message.payload.ts,
            tss: formatStringTime(message.payload.ts),
            msgid: message.msgid ? message.msgid : message.payload.msgid,
          },
          msgType: message.payload?.type,
          isGroup: !!message.chatId,
          msgType: message.payload?.type,
          ts: message.payload.ts,
          tss: formatStringTime(message.payload.ts),
        };

        const newChat: Chat = {
          // 必填字段
          packedid: `${chatInfo.uid}:${chatInfo.contactId}`,
          uid: chatInfo.uid,
          contactId: chatInfo.contactId,

          // 可选字段(使用默认值)
          chatId: chatInfo.chatId || '',
          title: chatInfo.name || chatInfo.uid,
          headImage: getOssUrl(chatInfo.avatar) || '/avator.png',
          avatar: getOssUrl(chatInfo.avatar) || '/avator.png',
          pushname: chatInfo.pushname || '',
          ts: formatStringTimeAll(
            message.payload.ts || new Date().toISOString(),
          ),
          tss: formatStringTime(message.payload.ts),
          t: chatInfo.t || Date.now(),
          payload: chatInfo.payload || { context: '' },
          msgType: chatInfo.msgType || 0,
          isGroup: chatInfo.isGroup || false,
          memberCount: chatInfo.memberCount || 0,

          // UI 状态初始化
          isMainWindowOpen: false,
          isPopupWindowOpen: false,
          isRightPanelOpen: true,
          showScrollButton: false,

          // 消息相关状态初始化
          messages: chatInfo.messages || new Map(),
          isMessagesLoading: false,
          isMessagesInitialized: false,
          hasMoreMessages: true,
          currentPage: 1,
          totalPages: 1,

          // 滚动位置初始化
          messagesScrollTop: 0,
          rightPanelScrollTop: 0,

          // 加载状态初始化
          isLoadingMore: false,
          noMoreMessages: false,
          hasTriggeredLoad: false,

          // 未读消息初始化
          unRead: 0,
        };
        // 更新未读数
        if (
          message.dr === 1 &&
          this.selectedChat?.packedid !== newChat.packedid
        ) {
          newChat.unRead++;
        }
        // 检查会话是否已存在
        // const chat = this.chatList.find(c => c.uid === chatInfo.uid && c.contactId === chatInfo.contactId)
        newChatList = [...this.chatList];
        newChatList.unshift(newChat);
        this.chatList = newChatList;
        chat = newChat;
        console.warn('首次会话数更新:', newChat);
        // // 更新消息
        // chat.messages = new Map(); // 创建 Map 的新副本
        // chat.messages.set(message.packedid, message);
        //
        // // 更新时间戳
        // chat.ts =formatStringTimeAll(message.payload.ts) ;
        // chat.t = message.timestamp;
        //
        // // 更新最新消息
        // chat.payload = this.getMessagePreview(message);
        // chat.msgType = chat.payload.type;
        //
        // // 更新未读数
        // if (message.dr === 1 && this.selectedChat?.packedid !== chat.packedid) {
        //   chat.unRead++;
        // }
        // console.warn('更新会话 的未读数:', chat);
        //
        // // chat.packedid=
        // console.info('未找到对应的会话:,创建新会话', this.convertMessageFormat(message));
      } else {
        chat = this.chatList[chatIndex];
        // 创建会话的新副本
        newChatList = [...this.chatList];

        console.warn('非首次会话数更新:', chat);
        // 更新消息
        // chat.messages = new Map(chat.messages); // 创建 Map 的新副本
        chat.messages.set(message.packedid, message);

        // 更新时间戳
        chat.ts = formatStringTimeAll(message.payload.ts);
        chat.t = message.timestamp;
        chat.tss = formatStringTime(message.payload.ts);
        // 更新最新消息
        chat.payload = this.getMessagePreview(message);
        chat.msgType = chat.payload.type;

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
      }

      // 触发语音来电
      if (
        message.eventName == 'MSGNEW' &&
        (message.payload.type == MessageType.VIDEO_CALL ||
          message.payload.type == MessageType.VOICE_CALL)
      ) {
        this.showCallModal({
          isVideo: message.payload.type == MessageType.VIDEO_CALL,
          caller: {
            // name: `${account.contactId}${account.pushname?`(${account.pushname})`:''}`,
            name: `${chat.payload.from}`,
            // avatar:account.headImage
            avatar: '/avator.png',
          },
        });
      }
      // 如果收到一条新消息则把我发出去的给用户全部标记成已读
      if (message.eventName == 'MSGNEW') {
        chat.messages.forEach((item, index) => {
          if (item.dr == 0) {
            this.updateMessageReadStatus(chat.packedid, item.packedid, true);
          }
        });
      }

      // this.showCallModal({
      //   isVideo:type==MessageType.VIDEO_CALL,
      //   caller:{
      //     // name: `${account.contactId}${account.pushname?`(${account.pushname})`:''}`,
      //     name: `${chat.contactId}}`,
      //     // avatar:account.headImage
      //     avatar:'/avator.png'
      //
      //   }
      // })
    },
    /**
     * 更新消息状态
     */
    updateMessageStatus(
      packedid: string,
      msgPackedid: string,
      status: MessageStatus,
      errInfo,
      msgid = null,
    ) {
      const chat = this.chatList.find((c) => c.packedid === packedid);
      if (!chat) return;

      const message = chat.messages.get(msgPackedid); // 使用 msgPackedid
      if (message) {
        message.status = status;
        message.errInfo = errInfo;
      }
      if (msgid) {
        message.msgid = msgid;
        message.payload.msgid = msgid;
      }
    },
    async sendHelloTextMessage(
      uid: string,
      contactId: string,
      content: string,
      type: MessageType = MessageType.TEXT,
    ) {},
    /**
     * 发送消息
     */
    async sendMessage(
      packedid: string,
      content: string,
      type: MessageType = MessageType.TEXT,
    ) {
      const chat = this.chatList.find((c) => c.packedid === packedid);
      if (!chat) return;
      //如果ai开启状态  自动调用关闭
      if(chat.closeAi){
        this.openAi(chat);
      }


      // 构建消息内容
      let context: MessageContext = {};
      switch (type) {
        case MessageType.CARD: {
          context = {
            contacts: content.contacts,
            contactsname: content.contactsname,
          };
          break;
        }
        case MessageType.IMAGE: {
          context = {
            trtext: content.trtext,
            trText: content.trText,
            text: content.text,
            imgurls: content.urls, // 假设content是图片URL
          };
          break;
        }
        case MessageType.LINK: {
          context = {
            text: content.text,
            linkurl: content.urls,
          };
          break;
        }
        case MessageType.TEXT: {
          context = {
            text: content.text,
            trtext: content.trtext,
            trText: content.trText,
          };
          break;
        }
        case MessageType.VIDEO: {
          context = {
            trtext: content.trtext,
            trText: content.trText,
            text: content.text,
            videourl: getOssUrl(content.urls[0]),
          };

          break;
        }
        case MessageType.VIDEO_CALL:
        case MessageType.VOICE_CALL: {
          context = {
            direction: true,
            duration: '3000',
          };
          break;
        }
        case MessageType.VOICE: {
          context = { audiourl: getOssUrl(content.urls[0]) };
          break;
        }
        // ... 其他类型
      }

      // 构建消息事件
      const messageEvent = buildMessageEvent(
        chat.uid,
        chat.contactId,
        type,
        context,
        chat.isGroup,
        chat.chatId,
      );

      // 创建本地消息对象
      const newMessage: Message = {
        packedid: `${chat.uid + chat.contactId}${Date.now()}`,
        chatId: chat.chatId || '',
        isChat: chat.isChat,
        isgroup: chat.isgroup,
        payload: {
          type,
          from: chat.uid,
          to: chat.contactId,
          context,
        },
        // 必传
        uid: chat.uid,
        contactId: chat.contactId,
        // 前端非必传
        status: MessageStatus.SENDING,
        errInfo: null,
        timestamp: Date.now(),
        isSelected: false,
        dr: 0,
      };

      console.log('newMessage', newMessage);
      // 添加到消息列表
      this.addMessage(packedid, newMessage);
      this.scrollToBottom();

      // console.log("发送消息",newMessage)
      switch (type) {
        case MessageType.VIDEO_CALL:
        case MessageType.VOICE_CALL: {
          // const account = chatStore.contactUidMap.get(chat.contactId)
          // //console.log("chat.contactId",chatStore.contactUidMap)
          // //console.log("chat.contactId",account)
          this.showCallModal({
            isVideo: type == MessageType.VIDEO_CALL,
            caller: {
              // name: `${account.contactId}${account.pushname?`(${account.pushname})`:''}`,
              name: `${chat.contactId}`,
              // avatar:account.headImage
              avatar: '/avator.png',
            },
          });
          setTimeout(() => {
            this.sendApi(chat, newMessage, type);
          }, 2000);
          break;
        }
        default: {
          await this.sendApi(chat, newMessage, type);
        }
      }

      // 真实异步消息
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
      return newMessage;
    },

    /**
     * 重发消息
     */
    async resendMessage(packedid: string, msgPackedid: string) {
      try {
        const chat = this.chatList.find((c) => c.packedid === packedid);
        if (!chat) return;

        const message = chat.messages.get(msgPackedid); // 使用 msgPackedid
        if (!message) return;

        // 更新状态为发送中
        this.updateMessageStatus(packedid, msgPackedid, MessageStatus.SENDING);

        // 调用发送消息接口
        // const response = await resendMessage({ ... })

        // 模拟发送延迟
        // await new Promise(resolve => setTimeout(resolve, 1000))

        await this.sendApi(chat, message, message.type);
        // 更新消息状态
        // this.updateMessageStatus(packedid, msgPackedid, MessageStatus.SUCCESS)
      } catch (error) {
        console.error('重发消息失败:', error);
        this.updateMessageStatus(packedid, msgPackedid, MessageStatus.FAILED);
        throw error;
      }
    },
    /**
     * 更新会话的最新消息和时间戳
     * @param chat 需要更新的会话
     * @param newMessage 最新的消息
     */
    updateChatLatestMessage(chat: Chat, newMessage: Message) {
      const chatIndex = this.chatList.findIndex(
        (c) => c.packedid === chat.packedid,
      );
      if (chatIndex === -1) return;
      // 获取当前客户端时间戳
      const currentTimestamp = Date.now();
      // 创建新的 chatList 以触发响应式更新
      const newChatList = [...this.chatList];
      const updatedChat = { ...newChatList[chatIndex] };

      // 更新最新消息
      updatedChat.payload = this.getMessagePreview(newMessage);
      updatedChat.msgType = updatedChat.payload.type;

      // console.log("updatedChat.payload",updatedChat.payload)
      // 更新时间戳
      // updatedChat.ts = newMessage.payload.ts
      // updatedChat.t = newMessage.timestamp
      // 使用客户端当前时间戳
      updatedChat.ts = formatStringTimeAll(
        dayjs(currentTimestamp).format('YYYY/MM/DD HH:mm:ss'),
      );
      updatedChat.tss = formatStringTime(updatedChat.ts);
      updatedChat.t = currentTimestamp;
      // 替换更新后的会话
      newChatList[chatIndex] = updatedChat;
      // console.log("updatedChat",updatedChat);

      // 更新 chatList
      this.chatList = newChatList;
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
      const currentTime = dayjs();
      const basePayload = {
        type: message.payload.type,
        from: message.payload.from,
        to: message.payload.to,
        ts: currentTime.format('YYYY/MM/DD HH:mm:ss'),
        context: {},
      };

      switch (message.payload.type) {
        case MessageType.IMAGE: {
          return {
            ...basePayload,
            context: {
              text: message.payload.context.text || '',
              imgurls: message.payload.context.imgurls || [],
            },
          };
        }

        case MessageType.LINK: {
          return {
            ...basePayload,
            context: {
              text: message.payload.context.text || '',
              linkurl: message.payload.context.linkurl || '',
            },
          };
        }

        case MessageType.TEXT: {
          return {
            ...basePayload,
            context: {
              text: message.payload.context.text || '',
              trtext: message.payload.context.trtext || '',
            },
            text: message.payload.context.text || '',
            trtext: message.payload.context.trtext || '',
          };
        }

        case MessageType.VIDEO: {
          return {
            ...basePayload,
            context: {
              text: message.payload.context.text || '',
              videourl: message.payload.context.videourl || '',
            },
          };
        }

        case MessageType.VOICE: {
          return {
            ...basePayload,
            context: {
              audiourl: message.payload.context.audiourl || '',
            },
          };
        }

        default: {
          return {
            ...basePayload,
            context: {
              text: '[未知消息类型]',
            },
          };
        }
      }
    },
    /**
     * 统一后端发消息
     */
    async sendApi(chat, newMessage, type: string) {
      console.log('sendApi发送消息的会话', chat);
      newMessage.contactId = chat.contactId;
      // 真实异步消息
      let response = {};
      try {
        switch (type) {
          case MessageType.CARD: {
            response = await sendVcardAsync(newMessage);
            break;
          }
          case MessageType.IMAGE: {
            response = await sendImageAsync(newMessage);
            break;
          }
          case MessageType.LINK: {
            response = await sendVcardAsync(newMessage);
            break;
          }
          case MessageType.TEXT: {
            response = await sendTextAsync(newMessage);
            break;
          }
          case MessageType.VIDEO: {
            response = await sendVideoAsync(newMessage);
            break;
          }
          case MessageType.VIDEO_CALL:

          case MessageType.VOICE_CALL: {
            response = await sendAudioCallAsync(newMessage);

            this.acceptCall();
            // content = {
            //   direction: rawMessage.payload.direction ? 'true' : 'false',
            //   duration: rawMessage.payload.duration || '0'
            // }
            break;
          }
          case MessageType.VOICE: {
            response = await sendAudioAsync(newMessage);
            break;
          }
          // ... 其他类型
        }
        if (!response.success) {
          await this.updateMessageStatus(
            chat.packedid,
            newMessage.packedid,
            MessageStatus.FAILED,
            response.errmsg,
          );
          return;
        }
        //       // 更新消息ID和状态

        if (response.msgid) {
          // 更新真实消息ID
          // chat.messages.delete(newMessage.packedid)
          // newMessage.msgid = response.msgid
          // newMessage.ts = response.ts
          newMessage.payload.msgid = response.msgid;
          newMessage.payload.ts = response.ts;
          await this.updateMessageStatus(
            chat.packedid,
            newMessage.packedid,
            MessageStatus.SUCCESS,
            null,
            response.msgid,
          );

          chat.messages.set(newMessage.packedid, newMessage);
          console.info('发送消息成功响应:', newMessage);
          // 更新会话的最新消息
          await this.updateChatLatestMessage(chat, newMessage);
        }
      } catch (error) {
        console.error('发送消息失败:', error);
        let errInfo = MessageStatus.FAILED;
        // if (axios.isAxiosError(err)) {  // 推荐使用这个方法判断
        //   const axiosError = err as AxiosError<ApiError>;
        //
        //   switch (axiosError.code) {
        //     case 'ECONNABORTED':
        //       errInfo='请求超时';
        //       break;
        //     case 'ERR_NETWORK':
        //       errInfo='网络连接失败，请检查网络';
        //       break;
        //     case 'ERR_BAD_REQUEST':
        //       errInfo=axiosError.response?.data?.message || '请求参数错误';
        //       break;
        //     default:
        //       if (axiosError.response) {
        //         // 处理不同的 HTTP 状态码
        //         switch (axiosError.response.status) {
        //           case 401:
        //             errInfo='未授权，请重新登录';
        //             break;
        //           case 403:
        //             errInfo='没有权限访问该资源';
        //             break;
        //           case 404:
        //             errInfo='请求的资源不存在';
        //             break;
        //           case 500:
        //             errInfo='服务器内部错误';
        //             break;
        //           default:
        //             errInfo=axiosError.response.data?.message || '请求失败，请稍后重试';
        //             break;
        //         }
        //       }
        //   }
        // }

        errInfo = '未知错误';

        if (error?.response) {
          // 有 HTTP 响应
          switch (error.response.status) {
            case 401: {
              errInfo = '未授权，请重新登录';
              break;
            }
            case 403: {
              errInfo = '没有权限访问该资源';
              break;
            }
            case 404: {
              errInfo = '请求的资源不存在';
              break;
            }
            case 500: {
              errInfo = '服务器内部错误';
              break;
            }
            default: {
              errInfo = error.response.data?.message || '请求失败，请稍后重试';
            }
          }
        } else if (error?.code) {
          // 网络错误
          switch (error.code) {
            case 'ECONNABORTED': {
              errInfo = '请求超时';
              break;
            }
            case 'ERR_BAD_REQUEST': {
              errInfo = '请求参数错误';
              break;
            }
            case 'ERR_NETWORK': {
              errInfo = '网络连接失败，请检查网络';
              break;
            }
          }
        }

        // 处理错误信息
        console.error(errInfo);

        //账号离线或者异常同步账号状态
        if (
          errInfo.indexOf('账号已异常') != -1 &&
          errInfo.indexOf('账号已离线') != -1
        ) {
          chatStore.initUidList();
        }
        // 处理非 Axios 错误
        errInfo = '网络开小差了,稍后重试';

        this.updateMessageStatus(
          chat.packedid,
          newMessage.packedid,
          MessageStatus.FAILED,
          errInfo,
        );
        // 统一的错误处理
        console.error('发送消息失败:', error);
        // 可以在这里添加统一的错误处理逻辑
        throw error; // 如果需要向上传递错误
      }
    },

    /**
     * 统一后端发消息
     */
    async sendDelAndResetApi(newMessage, type: string, botConfig) {
      // const chat = this.chatList.find(c => c.packedid === packedid)
      const chat = this.chatList.find(
        (c) => c.uid === newMessage.uid && c.contactId === newMessage.contactId,
      );
      if (!chat) {
        console.log('消息撤回||删除', { data: newMessage, msg: '未找到会话' });
        return;
      }

      const message = chat.messages.get(newMessage.packedid); // 使用 msgPackedid
      if (!message) {
        console.log('消息撤回||删除', { data: chat, msg: '未找到消息' });
        return;
      }
      // const messageTemp = JSON.parse(JSON.stringify(message));
      // console.log("sendDelAndResetApi,/",message)
      // console.log("消息撤回||删除",{data:message,msg:"获取缓存中的数据"})
      // 真实异步消息
      let response = {};
      try {
        switch (type) {
          case 'cancelMessageAsync': {
            const cancelParm = {
              payload: {
                msgid: message.payload.msgid,
                from: message.uid,
                to: message.contactId,
              },
              uid: message.uid,
              eventname: 'EVENT_MSG_SEND',
            };

            console.log('消息撤回||删除', {
              data: cancelParm,
              msg: '发送参数',
            });
            response = await cancelMessageAsync(cancelParm);
            break;
          }
          case 'removeMessageAsync': {
            const removeParm = {
              payload: {
                msgid: message.payload.msgid,
                from: message.uid,
                to: message.contactId,
              },
              uid: message.uid,
              eventname: 'EVENT_MSG_SEND',
            };
            console.log('消息撤回||删除', {
              data: removeParm,
              msg: '发送参数',
            });
            response = await removeMessageAsync(removeParm);
            break;
          }
          // 翻译
          case 'tarnsMessage': {
            // dr==1 是客服发送  dr==0用户发送
            // 坐席是 dr=0 客户消息是dr=1 坐席肯定是base语言翻译成to 客户的消息肯定是 to翻译成base
            console.log('tarnsMessage.botConfig', botConfig.translate);
            console.log('tarnsMessage.botConfig。message.dr', message.dr);
            const tarnsMessageParm = {
              from: 'auto',
              to:
                message.dr == 1
                  ? botConfig.translate.base
                  : botConfig.translate.to,
              text: newMessage.payload.context.text,
            };
            console.log('消息翻译', {
              data: tarnsMessageParm,
              msg: '发送参数',
            });
            response = await googleTranslate(tarnsMessageParm);
            await editTranslate({
              packedid: message.packedid,
              trText: response,
            });

            console.log('消息翻译', { data: response, msg: '响应' });
            break;
          }
        }

        //       // 更新消息ID和状态
        // console.log("response.success",response.success);
        if (response.success || (type == 'tarnsMessage' && response)) {
          // 更新真实消息ID
          // chat.messages.delete(newMessage.packedid)
          // newMessage.msgid = response.msgid
          // newMessage.ts = response.ts
          // this.updateMessageStatus(chat.packedid, newMessage.packedid, MessageStatus.SUCCESS)
          // newMessage.payload.msgid = response.msgid
          // newMessage.payload.ts = response.ts
          // chat.messages.set(newMessage.packedid, newMessage)
          // console.info('发送消息成功响应:', newMessage)
          // // 更新会话的最新消息
          // this.updateChatLatestMessage(chat, newMessage);
          switch (type) {
            case 'cancelMessageAsync': {
              newMessage.isReset = true;
              chat.messages.set(newMessage.packedid, newMessage);
              break;
            }
            case 'removeMessageAsync': {
              newMessage.isDel = true;
              chat.messages.set(newMessage.packedid, newMessage);
              break;
            }
            case 'tarnsMessage': {
              newMessage.payload.context = {
                ...newMessage.payload.context,
                trtext: response,
                trText: response,
              };
              console.log('tarnsMessage.newMessage', newMessage);
              chat.messages.set(newMessage.packedid, newMessage);
              // trText=rawMessage.payload.trText;
              //   trtext=rawMessage.payload.trText;
              // chat.messages.set(newMessage.packedid, newMessage)
              break;
            }
            // ... 其他类型
          }
        } else {
          this.updateMessageStatus(
            chat.packedid,
            newMessage.packedid,
            MessageStatus.FAILED,
            response.errmsg,
          );
        }
      } catch (error) {
        console.error('发送消息失败:', error);
        let errInfo = MessageStatus.FAILED;
        errInfo = '未知错误';

        if (error?.response) {
          // 有 HTTP 响应
          switch (error.response.status) {
            case 401: {
              errInfo = '未授权，请重新登录';
              break;
            }
            case 403: {
              errInfo = '没有权限访问该资源';
              break;
            }
            case 404: {
              errInfo = '请求的资源不存在';
              break;
            }
            case 500: {
              errInfo = '服务器内部错误';
              break;
            }
            default: {
              errInfo = error.response.data?.message || '请求失败，请稍后重试';
            }
          }
        } else if (error?.code) {
          // 网络错误
          switch (error.code) {
            case 'ECONNABORTED': {
              errInfo = '请求超时';
              break;
            }
            case 'ERR_BAD_REQUEST': {
              errInfo = '请求参数错误';
              break;
            }
            case 'ERR_NETWORK': {
              errInfo = '网络连接失败，请检查网络';
              break;
            }
          }
        }

        // 处理错误信息
        console.error(errInfo);

        // 处理非 Axios 错误
        errInfo = '网络开小差了,稍后重试';

        this.updateMessageStatus(
          chat.packedid,
          newMessage.packedid,
          MessageStatus.FAILED,
          errInfo,
        );
        // 统一的错误处理
        console.error('发送消息失败:', error);
        // 可以在这里添加统一的错误处理逻辑
        throw error; // 如果需要向上传递错误
      }
    },

    /**
     * 更新滚动到底部状态
     */
    updateShowScrollButton(packedid: string, show: boolean) {
      const chat = this.chatList.find((c) => c.packedid === packedid);
      if (!chat) return;
      chat.showScrollButton = show;
    },

    /**
     * 滚动到底部
     */
    scrollToBottom() {
      nextTick(() => {
        const messagesContainer = document.querySelector('.chat-messages');
        if (messagesContainer) {
          messagesContainer.scrollTop = messagesContainer.scrollHeight;
          this.updateShowScrollButton(this.selectedChat?.packedid || '', false);
        }
      });
    },

    /**
     * 加载更多消息
     */
    async loadMoreMessages() {
      if (
        !this.selectedChat ||
        this.selectedChat.isMessagesLoading ||
        !this.selectedChat.hasMoreMessages
      ) {
        return;
      }

      const nextPage = this.selectedChat.currentPage + 1;
      await this.loadMessages(this.selectedChat.packedid, nextPage);
    },
    /**
     * 实现保存客户信息的逻辑
     */
    saveCustomerInfo(packedid: string) {
      // 实现保存客户信息的逻辑
      // 可能需要调用后端 API
    },
    /**
     * 转换 socket 消息为前端格式非其他消息数据的 这种
     */
    convertSocketMessage(socketMsg: any): Message {
      const payload = socketMsg.Payload;
      console.log('convertSocketMessage.payload', payload);
      // 构建基础消息内容
      let content: MessageContext = {};

      // 根据消息类型构建 content
      switch (payload.MsgType) {
        case 0: {
          // TEXT
          content = {
            text: payload.Payload.Text,
            trtext: payload.Payload.TrText
              ? payload.Payload.TrText
              : payload.Payload.trText,
            trText: payload.Payload.TrText
              ? payload.Payload.TrText
              : payload.Payload.trText,
            TrText: payload.Payload.TrText
              ? payload.Payload.TrText
              : payload.Payload.trText,
          };
          break;
        }
        case 1: {
          // IMAGE
          content = {
            text: payload.Payload.Text || '',
            imgurls: [getOssUrl(payload.Payload.Media[0])] || [],
            trtext: payload.Payload.TrText
              ? payload.Payload.TrText
              : payload.Payload.trText,
            trText: payload.Payload.TrText
              ? payload.Payload.TrText
              : payload.Payload.trText,
            TrText: payload.Payload.TrText
              ? payload.Payload.TrText
              : payload.Payload.trText,
          };
          break;
        }
        case 2: {
          // VOICE
          content = {
            audiourl: getOssUrl(payload.Payload.Media?.[0]) || '',
          };
          break;
        }

        case 3: {
          // VIDEO
          content = {
            text: payload.Payload.Text || '',
            videourl: getOssUrl(payload.Payload.Media?.[0]) || '',
            trtext: payload.Payload.TrText
              ? payload.Payload.TrText
              : payload.Payload.trText,
            trText: payload.Payload.TrText
              ? payload.Payload.TrText
              : payload.Payload.trText,
            TrText: payload.Payload.TrText
              ? payload.Payload.TrText
              : payload.Payload.trText,
          };
          break;
        }
        case 4: {
          // LINK
          content = {
            text: payload.Payload.Text || '',
            linkurl: payload.Payload.LinkBody,
          };
          break;
        }
        case 5: {
          // CARD
          content = {
            contacts: payload.Payload.Contacts,
            contactsname: payload.Payload.Contactsname,
          };
          break;
        }
        case MessageType.BUSINESS_LINK: {
          // CARD
          content = JSON.parse(payload.Payload.LinkBody);
          break;
        }
        case MessageType.IMAGE_LINK: {
          // CARD
          content = JSON.parse(payload.Payload.LinkBody);
          break;
        }
        case 11: // VOICE_CALL
        case 12: {
          // VIDEO_CALL
          content = {
            direction: payload.Payload.Direction ? 'true' : 'false',
            duration: payload.Payload.Duration || '0',
          };
          break;
        }
      }

      // 构建完整的消息对象
      return {
        // :
        //           "MSGNEW"
        eventName: socketMsg.EventName,
        packedid: payload.Packedid,
        chatId: payload.Chatid || '',
        type: payload.MsgType,
        payload: {
          packedid: payload.Packedid,
          type: payload.MsgType,
          from: payload.From,
          to: payload.To,
          context: content,
          msgid: payload.Msgid,
          ts: payload.Ts,
          eventName: socketMsg.EventName,
        },
        status: MessageStatus.SUCCESS,
        timestamp: convertStringToTimestamp(payload.Ts),
        isSelected: false,
        dr: payload.Dr,
        uid: payload.Uid,
        contactId: payload.Dr == 1 ? payload.From : payload.To,
      };
    },
  },
});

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
  const messageTime = dayjs(timestamp);
  const now = dayjs();

  // 今天的消息
  if (messageTime.isToday()) {
    return messageTime.format('HH:mm');
  }

  // 昨天的消息
  if (now.subtract(1, 'day').isSame(messageTime, 'day')) {
    return '昨天';
  }

  // 前天的消息
  if (now.subtract(2, 'day').isSame(messageTime, 'day')) {
    return '前天';
  }

  // 本年内的消息
  if (now.isSame(messageTime, 'year')) {
    return messageTime.format('M/D');
  }

  // 其他情况
  return messageTime.format('YYYY/M/D');
};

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
  const messageTime = dayjs(timestamp);
  const now = dayjs();
  const diffMinutes = now.diff(messageTime, 'minute');

  // 1分钟内
  if (diffMinutes < 1) {
    return '刚刚';
  }

  // 今天内
  if (messageTime.isToday()) {
    return messageTime.format('HH:mm');
  }

  // 昨天
  if (now.subtract(1, 'day').isSame(messageTime, 'day')) {
    return '昨天';
  }

  // 7天内
  const diffDays = now.diff(messageTime, 'day');
  if (diffDays < 7) {
    return `${diffDays}天前`;
  }

  // 本年内
  if (now.isSame(messageTime, 'year')) {
    return messageTime.format('M/D');
  }

  // 其他情况
  return messageTime.format('YYYY/M/D');
};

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
  if (!dateStr) return '';

  const messageTime = dayjs(dateStr, 'YYYY/MM/DD HH:mm:ss');
  const now = dayjs();

  // 无效日期
  if (!messageTime.isValid()) {
    return dateStr;
  }

  // 今天显示时分
  if (messageTime.isToday()) {
    return messageTime.format('HH:mm');
  }

  // 本年内显示月日
  if (now.isSame(messageTime, 'year')) {
    return messageTime.format('MM/DD');
  }

  // 其他情况显示完整日期
  return messageTime.format('YYYY/MM/DD HH:mm:ss');
};

export const formatStringTimeAll = (dateStr: string): string => {
  if (!dateStr) return '';

  const messageTime = dayjs(dateStr, 'YYYY/MM/DD HH:mm:ss');
  const now = dayjs();

  // 无效日期
  if (!messageTime.isValid()) {
    return dateStr;
  }

  // // 今天显示时分
  // if (messageTime.isToday()) {
  //   return messageTime.format('HH:mm')
  // }
  //
  // // 本年内显示月日
  // if (now.isSame(messageTime, 'year')) {
  //   return messageTime.format('MM/DD')
  // }

  // 其他情况显示完整日期
  return messageTime.format('YYYY/MM/DD HH:mm:ss');
};

/**
 * 将日期字符串转换为时间戳
 * @param dateStr 时间字符串 (格式: YYYY/MM/DD HH:mm:ss)
 * @returns 时间戳(毫秒)
 */
export const convertStringToTimestamp = (dateStr: string): number => {
  if (!dateStr) return 0;

  const date = dayjs(dateStr, 'YYYY/MM/DD HH:mm:ss');

  // 无效日期返回0
  if (!date.isValid()) {
    return 0;
  }

  // 返回毫秒时间戳
  return date.valueOf();
};
// const closeTagChat = (packedid: string) => {
//   const chat = this.getChatByPackedid(packedid);
//   if (chat) {
//     chat.isMainWindowOpen = false;
//   }
// };
