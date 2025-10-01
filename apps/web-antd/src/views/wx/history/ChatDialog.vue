<template>
  <div class="chat-dialog">
    <!-- 头部 -->
    <div class="chat-header">
      <div class="header-info">
        <span class="wechat-tag">微信[{{ props.contactInfo.baseObj?.nickName || '' }}] ({{ props.contactInfo.baseObj?.baseUserId || '' }})</span>
        <button @click="refrsh" class="w-8 h-8 border border-gray-300 rounded-full bg-white hover:bg-gray-50 flex items-center justify-center transition-colors">
          <svg class="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>
    </div>

    <!-- 主要内容区域 -->
    <div class="chat-main-content">
      <!-- 聊天内容区域 -->
      <div
        ref="messagesContainer"
        class="chat-messages"
        :class="{ 'with-member-list': props.contactInfo.isChat }"
        @scroll="handleScroll"
      >
      <div v-if="loading && (!messages || messages.length === 0)" class="loading">
        加载中...
      </div>

      <div v-for="(message, index) in (messages || [])" :key="message.newMsgId"
           :class="['message-wrapper', message.dr === 1 ? 'received' : 'sent']"
      >

        <!-- 头像 -->
        <div class="message-avatar">
          <template v-if="props.contactInfo.isChat">
            <template v-if="message.dr==0">
              <img
                v-if="groupMap[props.contactInfo.baseUserId]?.hdimg"
                :src="groupMap[props.contactInfo.baseUserId]?.hdimg"
                :alt="message.groupMember || message.baseUserId"
                @error="handleAvatarError"
              />
              <template v-else>
                <div class="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                  <span class="text-gray-500 text-xs">无</span>
                </div>
              </template>

            </template>

            <template v-if="message.dr==1">
              <img
                v-if="groupMap[message.groupMember]?.hdimg"
                :src="groupMap[message.groupMember]?.hdimg"
                :alt="message.groupMember || message.baseUserId"
                @error="handleAvatarError"
              />
              <template v-else>
                <div class="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                  <span class="text-gray-500 text-xs">无</span>
                </div>
              </template>

            </template>

          </template>

          <template v-if="!props.contactInfo.isChat">
            <template v-if="message.dr==1">
              <img
                v-if="props.contactInfo.contactObj?.hdimg"
                :src="props.contactInfo.contactObj?.hdimg"
                :alt="message.groupMember || message.baseUserId"
                @error="handleAvatarError"
              />
              <template v-else>
                <div class="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                  <span class="text-gray-500 text-xs">无</span>
                </div>
              </template>
            </template>

            <template v-if="message.dr==0">
              <img
                v-if="props.contactInfo.baseObj?.hdimg"
                :src="props.contactInfo.baseObj?.hdimg"
                :alt="message.groupMember || message.baseUserId"
                @error="handleAvatarError"
              />
              <template v-else>
                <div class="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                  <span class="text-gray-500 text-xs">无</span>
                </div>
              </template>
            </template>
            </template>

        </div>

        <!-- 消息内容区域（上：发送者信息，下：消息气泡） -->
        <div class="message-content-area">
          <!-- 发送者信息（昵称+时间） -->
          <div class="sender-info">
            <!-- 接收消息：昵称 + 时间 -->
            <template v-if="message.dr === 1">
              <template v-if="props.contactInfo.isChat">
                <span class="sender-name">[{{ groupMap[message.groupMember]?.nickName || '' }}] ({{ groupMap[message.groupMember]?.memberId || '' }})
                 <span v-if="groupMap[message.groupMember]?.remark">[备注:{{groupMap[message.groupMember]?.remark}}]</span>
                </span>
              </template>
              <template v-if="!props.contactInfo.isChat">
                <span class="sender-name">[{{ props.contactInfo?.nickName || '' }}] ({{ props.contactInfo?.contactId || '' }})
                  <span v-if="props.contactInfo?.remark">[备注:{{props.contactInfo?.remark}}]</span>
                </span>
              </template>
              <span class="message-time">{{ formatTime(message.createTime) }}</span>
            </template>

            <!-- 发送消息：时间 + 昵称 -->
            <template v-if="message.dr === 0">
              <span class="message-time">{{ formatTime(message.createTime) }}</span>
              <template v-if="props.contactInfo.isChat">
                <span class="sender-name mr-2">({{ groupMap[props.contactInfo.baseUserId]?.memberId || '' }})[{{ groupMap[props.contactInfo.baseUserId]?.nickName || '' }}] </span>
                <span v-if="groupMap[props.contactInfo.baseUserId]?.remark">[备注:{{groupMap[props.contactInfo.baseUserId]?.remark}}]</span>
              </template>
              <template v-if="!props.contactInfo.isChat">
                <span class="sender-name mr-2">({{ props.contactInfo?.baseObj?.baseUserId || '' }}) [{{ props.contactInfo?.baseObj?.nickName || '' }}]
                <span v-if="props.contactInfo?.baseObj?.remark">[备注:{{props.contactInfo?.baseObj?.remark}}]</span>
                </span>
              </template>
            </template>
          </div>

          <!-- 消息气泡 -->
          <div class="message-bubble">
            <!-- 文本消息 -->
            <div v-if="message.msgType === 1" class="text-message">
              {{ message.content }}
            </div>
            <div v-else-if="message.msgType === 49" class="text-message">
              {{ message.content }}
            </div>
            <!-- 图片消息 -->
            <div v-else-if="message.msgType === 3 || message.msgType ===47" class="image-message">
              <Image class="image-message max-w-[100px] h-auto"
                     :src="message.mediaFile?.replace('-internal', '') || ''" />
            </div>

            <!-- 语音消息 -->
            <div v-else-if="message.msgType === 34" class="voice-message">
              <AudioMessagePlayer :url="message.mediaFile?.replace('-internal', '') || ''" :isSent="true" />
            </div>

            <!-- 视频消息 -->
            <div v-else-if="message.msgType === 43" class="video-message">
              <MessageVideoPreview :url="message.mediaFile?.replace('-internal', '') || ''" :isSent="true" />
            </div>

            <div v-else-if="message.msgType === 48 " class="text-message">
              <div>{{message.content}}</div>
            </div>
            <div v-else-if="message.msgType === 42 " class="text-message">
              <div>{{message.content}}</div>
            </div>

            <!-- 其他类型消息 -->
            <div v-else class="other-message">
              <div>
                <span>{{ getMessageTypeText(message.msgType) }}</span>
              </div>

            </div>
          </div>
        </div>
      </div>

      <!-- 加载更多提示 -->
      <div v-if="loading && messages && messages.length > 0" class="load-more">
        加载更多消息...
      </div>

      <!-- 没有更多消息提示 -->
      <div v-if="!hasMore && messages && messages.length > 0" class="no-more">
        没有更多消息了
      </div>
    </div>

    <!-- 群聊成员列表（仅群聊时显示） -->
    <div v-if="props.contactInfo.isChat" class="group-members-panel">
      <div class="members-header">
        <h4>群成员 ({{ Object.keys(groupMap).length }}人)</h4>
      </div>
      <div class="members-list">
        <div
          v-for="(member, memberId) in groupMap"
          :key="memberId"
          class="member-item"
        >
          <!-- 成员头像 -->
          <div class="member-avatar">
            <img
              v-if="member.hdimg"
              :src="member.hdimg"
              :alt="member.nickName || member.memberId"
              @error="handleAvatarError"
            />
            <template v-else>
              <div class="default-avatar">
                <span class="avatar-text">{{ (member.nickName || member.memberId).charAt(0) }}</span>
              </div>
            </template>
          </div>

          <!-- 成员信息 -->
          <div class="member-info">
            <div class="member-nickname">{{ member.nickName || '未知' }}</div>
            <div class="member-id">{{ member.memberId }}</div>
            <div class="member-sex">{{ member.sex === 0 ? '未设置' : member.sex === 1 ? '男' : member.sex === 2 ? '女' : '未知' }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick, watch } from 'vue';
import { messagePage,groupInfo } from '#/api/core/wx';
import MessageVideoPreview from '#/components/MessageVideoPreview/index.vue';
import AudioMessagePlayer from '#/components/AudioMessagePlayer/index.vue';
import {
  Button,
  Col,
  Dropdown,
  Image,
  Input,
  Menu,
  MenuItem,
  message,
  Popconfirm,
  Popover,
  RadioGroup,
  Row,
  Tag,
  Tooltip,
} from 'ant-design-vue';
interface ChatMessage {
  newMsgId: string;
  dr: number;
  msgType: number;
  isChat: boolean;
  baseUserId: string;
  contactId: string;
  createTime: string;
  content: string;
  mediaFile: string;
  source: string;
  groupMember: string;
  // 添加头像相关字段
  avatar?: string;
  hdimg?: string;
}

interface ContactInfo {
  baseUserId: string;
  contactId: string;
  nickName: string;
  avatar?: string;
  hdimg?: string;
}

interface PageData {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  items: ChatMessage[];
}

const props = defineProps<{
  contactInfo: ContactInfo;
  visible: boolean;
}>();

const emit = defineEmits<{
  close: [];
}>();

// 响应式数据
const messages = ref<ChatMessage[]>([]);
const loading = ref(false);
const hasMore = ref(true);
const currentPage = ref(1);
const messagesContainer = ref<HTMLElement>();

// 消息类型映射
const messageTypeMap: Record<number, string> = {
  1: '文本',
  3: '图片',
  34: '语音',
  42: '名片',
  43: '视频',
  47: '自定义表情',
  50: '视频通话',
  48: '地理位置',
  10002: '系统消息',
};

// 统一的时间解析（兼容 "YYYY-MM-DD HH:mm:ss" 等）
const toDate = (input: string): Date => {
  if (!input) return new Date(0);
  // 将 2025-09-24 12:08:12 转换为 2025/09/24 12:08:12，兼容性更好
  const s = input.replace('T', ' ').replace(/-/g, '/');
  const d = new Date(s);
  return isNaN(d.getTime()) ? new Date(input) : d;
};
const toTime = (input: string): number => toDate(input).getTime();

// 获取头像URL
const getAvatarUrl = (message: ChatMessage): string => {
  // 优先使用消息中的头像字段
  if (message.avatar) return message.avatar;
  if (message.hdimg) return message.hdimg;

  // 如果是群聊，可以根据群成员生成头像
  if (message.isChat && message.groupMember) {
    return `https://api.dicebear.com/7.x/avataaars/svg?seed=${message.groupMember}`;
  }

  // 默认头像
  return `https://api.dicebear.com/7.x/avataaars/svg?seed=${message.baseUserId}`;
};

// 处理头像加载错误
const handleAvatarError = (event: Event) => {
  const img = event.target as HTMLImageElement;
  img.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMjAiIGZpbGw9IiNGNUY1RjUiLz4KPHN2ZyB4PSI4IiB5PSI4IiB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTEyIDJDMTMuMSAyIDE0IDIuOSAxNCA0QzE0IDUuMSAxMy4xIDYgMTIgNkMxMC45IDYgMTAgNS4xIDEwIDRDMTAgMi45IDEwLjkgMiAxMiAyWk0yMSA5VjIwQzIxIDIxLjEgMjAuMSAyMiAxOSAyMkg1QzMuOSAyMiAzIDIxLjEgMyAyMFY5SDIxWk0xOSA3SDUuM0w3IDlIMTdWMTlIMTlWN1oiIGZpbGw9IiM5OTk5OTkiLz4KPC9zdmc+Cjwvc3ZnPgo=';
};

// 获取消息类型文本
const getMessageTypeText = (msgType: number): string => {
  return messageTypeMap[msgType] || '未知类型';
};

// 格式化时间
const formatTime = (timeStr: string): string => {
  if (!timeStr) return '';
  const date = toDate(timeStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) {
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  } else if (days === 1) {
    return '昨天 ' + date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  } else if (days < 7) {
    return `${days}天前`;
  } else {
    return date.toLocaleDateString('zh-CN');
  }
};

// 加载消息数据（按 createTime 升序排序）
const loadMessages = async (page: number = 1, isLoadMore: boolean = false) => {
  if (loading.value || !props.contactInfo?.baseUserId || !props.contactInfo?.contactId) return;

  loading.value = true;

  try {
    const response = await messagePage({
      baseUserId: props.contactInfo.baseUserId,
      contactId: props.contactInfo.contactId,
      page,
      pageSize: 20
    });
    console.log("messagePage", response);

    const data: PageData = response;

    if (isLoadMore) {
      // 加载更多时，将新消息插入到数组开头，然后统一升序排序
      let merged = [ ...(data.items || []), ...(messages.value || []) ];

      messages.value = merged.sort((a, b) => toTime(a.createTime) - toTime(b.createTime));
    } else {
      // 首次加载：设置并升序排序
      messages.value = (data.items || []).slice().sort((a, b) => toTime(a.createTime) - toTime(b.createTime));
    }
    messages.value = messages.value.filter((item)=>{
      return item.msgType != 10002
    })
    messages.value = messages.value.filter((item) =>{
      console.log("!item.content.includes('未解析')",{item:item.content,bos:!item.content.includes('未解析')})
      return !item.content.includes('未解析')
    })
    //如果群聊消息是自己的 应该显示在右边
    if(props.contactInfo.isChat){
      messages.value.forEach((item)=>{
        if(item.groupMember==props.contactInfo.baseUserId){
          item.dr=0;
        }
      })
    }

    hasMore.value = data.page < data.totalPages;
    currentPage.value = data.page;

    // 如果不是加载更多，滚动到底部
    if (!isLoadMore) {
      await nextTick();
      scrollToBottom();
    }

  } catch (error) {
    console.error('加载消息失败:', error);
    messages.value = [];
  } finally {
    loading.value = false;
  }
};

// 滚动到底部
const scrollToBottom = () => {
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight;
  }
};

// 处理滚动事件
const handleScroll = (event: Event) => {
  const container = event.target as HTMLElement;

  // 滚动到顶部时加载更多
  if (container.scrollTop === 0 && hasMore.value && !loading.value) {
    loadMessages(currentPage.value + 1, true);
  }
};

// 处理图片加载
const handleImageLoad = () => {
  // 图片加载完成后的处理
};

// 处理图片加载错误
const handleImageError = (event: Event) => {
  const img = event.target as HTMLImageElement;
  img.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2Y1ZjVmNSIvPjx0ZXh0IHg9IjUwIiB5PSI1MCIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE0IiBmaWxsPSIjOTk5IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+5Zu+54mH5Yqg6L295aSx6LSlPC90ZXh0Pjwvc3ZnPg==';
};
const refrsh=async ()=>{
  if(props.contactInfo.isChat){
    let groupResp=await groupInfo({id:props.contactInfo.contactId})
    groupResp.forEach((item)=>{
      groupMap.value[item.memberId]=item;
    })
    console.log("groupResp",groupMap.value)
  }
  loadMessages();
}
// 组件挂载时加载数据
onMounted(async () => {
  if(props.contactInfo.isChat){
    let groupResp=await groupInfo({id:props.contactInfo.contactId})
    groupResp.forEach((item)=>{
      groupMap.value[item.memberId]=item;
    })
    console.log("groupResp",groupMap.value)
  }
});
const groupMap = ref({});
// 监听 visible 变化
watch([() => props.visible, () => props.contactInfo], async ([visible, contactInfo]) => {
  console.log('props changed:', { visible, contactInfo });
  if (visible && contactInfo && contactInfo.baseUserId) {
    loadMessages();


  }
}, { immediate: true, deep: true });
</script>

<style scoped>
.chat-dialog {
  width: 100%;
  height: 100%;
  background: #f0f0f0;
  display: flex;
  flex-direction: column;
  border-radius: 8px;
  overflow: hidden;
}

.chat-main-content {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.chat-header {
  background: #07c160;
  color: white;
  padding: 12px 16px;
  border-bottom: 1px solid #e0e0e0;
}

.header-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.wechat-tag,
.contact-tag {
  background: rgba(255, 255, 255, 0.2);
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.chat-messages {
  flex: 1;
  padding: 10px 16px;
  overflow-y: auto;
  background: #f0f0f0;
  display: flex;
  flex-direction: column;
}

/* 当有成员列表时，聊天区域宽度调整 */
.chat-messages.with-member-list {
  border-right: 1px solid #e0e0e0;
}

/* 消息容器 - 微信风格左右布局 */
.message-wrapper {
  display: flex;
  align-items: flex-start;
  margin-bottom: 12px;
  gap: 8px;
  width: 100%;
}

/* 接收消息靠左 - 头像在左，内容在右 */
.message-wrapper.received {
  justify-content: flex-start;
  max-width: 80%;
}

/* 发送消息靠右 - 整体右对齐，内容在左，头像在右 */
.message-wrapper.sent {
  align-self: flex-end;
  flex-direction: row-reverse;
  max-width: 80%;
}

/* 头像固定大小 */
.message-avatar {
  flex-shrink: 0;
  width: 32px;
  height: 32px;
}

.message-avatar img {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid #e0e0e0;
}

/* 消息内容区域（包含发送者信息和消息气泡） */
.message-content-area {
  max-width: calc(100% - 50px);
  display: flex;
  flex-direction: column;
}

/* 发送者信息样式调整 */
.sender-info {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  margin-bottom: 4px;
}

/* 接收消息：发送者信息左对齐 */
.message-wrapper.received .sender-info {
  justify-content: flex-start;
}

/* 发送消息：发送者信息右对齐 */
.message-wrapper.sent .sender-info {
  justify-content: flex-end;
}

.sender-name {
  font-size: 11px;
  color: #07c160;
  font-weight: 500;
  flex-shrink: 1;
  min-width: 0;
}

.message-time {
  font-size: 10px;
  color: #999;
  flex-shrink: 0;
  white-space: nowrap;
}

/* 消息气泡 - 微信风格 */
.message-bubble {
  position: relative;
  width: fit-content;
  max-width: 100%;
}

/* 接收消息气泡 - 白色背景，左对齐 */
.message-wrapper.received .message-bubble {
  align-self: flex-start;
}

/* 发送消息气泡 - 绿色背景，右对齐 */
.message-wrapper.sent .message-bubble {
  align-self: flex-end;
}

.text-message {
  background: white;
  padding: 10px 14px;
  border-radius: 18px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  word-wrap: break-word;
  white-space: pre-wrap;
  line-height: 1.4;
  font-size: 14px;
  max-width: 260px;
  position: relative;
}

/* 接收消息：白色气泡，左下角尖角 */
.message-wrapper.received .text-message {
  background: white;
  border-bottom-left-radius: 4px;
}

/* 发送消息：绿色气泡，右下角尖角 */
.message-wrapper.sent .text-message {
  background: #95ec69;
  border-bottom-right-radius: 4px;
}

.image-message {
  width: fit-content;
  max-width: 100%;
}

.image-message img {
  max-width: 200px;
  max-height: 200px;
  border-radius: 8px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.voice-message,
.video-message,
.other-message {
  background: white;
  padding: 10px 14px;
  border-radius: 18px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 8px;
  max-width: 260px;
  font-size: 13px;
}

/* 接收消息：白色背景，左下角尖角 */
.message-wrapper.received .voice-message,
.message-wrapper.received .video-message,
.message-wrapper.received .other-message {
  background: white;
  border-bottom-left-radius: 4px;
}

/* 发送消息：绿色背景，右下角尖角 */
.message-wrapper.sent .voice-message,
.message-wrapper.sent .video-message,
.message-wrapper.sent .other-message {
  background: #95ec69;
  border-bottom-right-radius: 4px;
}

.voice-icon,
.video-icon,
.other-icon {
  font-size: 14px;
  margin-left: 14px;
}

.loading,
.load-more,
.no-more {
  text-align: center;
  color: #999;
  font-size: 11px;
  padding: 8px;
}

/* 滚动条样式 */
.chat-messages::-webkit-scrollbar {
  width: 4px;
}

.chat-messages::-webkit-scrollbar-track {
  background: #f1f1f1;
}

.chat-messages::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 2px;
}

.chat-messages::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

/* 群成员面板样式 */
.group-members-panel {
  width: 280px;
  background: white;
  border-left: 1px solid #e0e0e0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.members-header {
  padding: 16px;
  border-bottom: 1px solid #e0e0e0;
  background: #fafafa;
}

.members-header h4 {
  margin: 0;
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

.members-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.member-item {
  display: flex;
  align-items: center;
  padding: 8px;
  border-radius: 6px;
  margin-bottom: 4px;
  transition: background-color 0.2s;
}

.member-item:hover {
  background: #f5f5f5;
}

.member-avatar {
  width: 36px;
  height: 36px;
  margin-right: 12px;
  flex-shrink: 0;
}

.member-avatar img {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
}

.default-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #07c160;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-text {
  color: white;
  font-size: 14px;
  font-weight: 500;
}

.member-info {
  flex: 1;
  min-width: 0;
}

.member-nickname {
  font-size: 13px;
  color: #333;
  font-weight: 500;
  margin-bottom: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.member-id {
  font-size: 11px;
  color: #999;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.member-sex {
  font-size: 12px;
  color: #666;
  margin-top: 2px;
}

/* 成员列表滚动条样式 */
.members-list::-webkit-scrollbar {
  width: 4px;
}

.members-list::-webkit-scrollbar-track {
  background: #f1f1f1;
}

.members-list::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 2px;
}

.members-list::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>
