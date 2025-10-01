
<template>
  <div class="input-box-container">
    <div class="input-area">
      <div class="left-wrap">
        <div class="input-field">
          <textarea
            ref="inputElement"
            v-model="messageInput"
            :placeholder="placeholder"
            class="message-textarea"
            :style="{ resize: 'none' }"
            @input="handleInput"
            @keydown.enter.prevent="handleEnterPress"
          ></textarea>
        </div>
        <div class="input-actions-left">
          <Popover
            title="选择表情"
            placement="top"
            trigger="click"
            :get-popup-container="getSafeContainer"
          >
            <template #content>
              <EmojiPicker
                :native="true"
                @select="onVue3EmojiPicker"
                :disable-skin-tones="true"
              />
            </template>
            <button class="action-button emoji-btn" title="选择表情">
              <span
                class="icon-[material-symbols--sentiment-satisfied-outline]"
              ></span>
            </button>
          </Popover>

          <Dropdown
            :get-popup-container="getSafeContainer"
            placement="topLeft"
            trigger="click"
            :overlay-style="{ zIndex: 99999 }"
          >
            <template #overlay>
              <Menu>
                <MenuItem key="1" @click="handleImageUpload">
                  <span
                    class="icon-[material-symbols--image-outline] mr-2"
                  ></span>
                  {{ $t('上传图片') }}
                </MenuItem>

                <MenuItem key="2" @click="handleFileUpload">
                  <span
                    class="icon-[material-symbols--upload-file-outline] mr-2"
                  ></span>
                  {{ $t('上传视频') }}
                </MenuItem>

                <MenuItem key="3" @click="handleVoiceUpload">
                  <span class="icon-[material-symbols--audio-file] mr-2"></span>
                  {{ $t('上传音频') }}
                </MenuItem>

                <MenuItem
                  key="4"
                  @click="
                    props.chat &&
                    props.chat.packedid &&
                    chatWindowStore.sendMessage(
                      props.chat.packedid,
                      JSON.stringify({}),
                      MessageType.VIDEO_CALL,
                    )
                  "
                >
                  <span class="icon-[material-symbols--video-call] mr-2"></span>
                  {{ $t('视频通话') }}
                </MenuItem>

                <MenuItem
                  key="5"
                  @click="
                    props.chat &&
                    props.chat.packedid &&
                    chatWindowStore.sendMessage(
                      props.chat.packedid,
                      JSON.stringify({}),
                      MessageType.VOICE_CALL,
                    )
                  "
                >
                  <span class="icon-[material-symbols--call] mr-2"></span>
                  {{ $t('语音通话') }}
                </MenuItem>

                <!-- 发送名片的菜单项 -->
                <MenuItem key="6" @click="handleCardMsgModal">
                  <span
                    class="icon-[material-symbols--contact-page-outline] mr-2"
                  ></span>
                  {{ $t('发送名片') }}
                </MenuItem>
              </Menu>
            </template>

            <button class="action-button attachment-btn" title="发送文件">
              <span class="icon-[material-symbols--attach-file]"></span>
            </button>
          </Dropdown>
          <button
            :disabled="chatStore.UidMap.get(props.chat.uid)?.online != 100"
            :class="[isTranslateOpen ? 'icon-hover' : '']"
            class="action-button translate-btn"
            title="翻译设置"
            @click.stop="handleBotEnConfigFormModal"
          >
            <span
              class="icon-[material-symbols--translate] transition-opacity duration-300"
            ></span>
            <!--                {{isTranslateOpen?'icon-hover':'node'}}-->
          </button>
          <!--强制发送对账号有一定影响。慎用-->
          <Popconfirm
            :get-popup-container="getSafeContainer"
            placement="left"
            :title="`${$t(isForceSend ? '确认关闭文字消息强制发送吗?' : '强制发送对账号有一定影响,确认开启文字消息强制发送吗？')}`"
            @confirm="handleForceSend()"
          >
            <button
              :disabled="chatStore.UidMap.get(props.chat.uid)?.online != 100"
              class="action-button translate-btn ml-2"
              :class="[isForceSend ? 'icon-hover' : '']"
              title="文字消息强制发送"
            >
              <span
                class="icon-[material-symbols--electric-bolt] transition-opacity duration-300"
              ></span>
            </button>
          </Popconfirm>

          <!-- 添加手动翻译按钮 -->
          <button
            v-if="isTranslateOpen"
            class="action-button translate-action-btn ml-2"
            :class="{
              'icon-hover': showManualTranslation,
              'disabled': !messageInput.trim() || isManualTranslating
            }"
            :disabled="!messageInput.trim() || isManualTranslating"
            @click="toggleManualTranslation"
            title="手动翻译"
          >
            <template v-if="isManualTranslating">
              <span class="icon-[line-md--loading-loop] animate-spin"></span>
            </template>
            <template v-else>
              <span class="icon-[material-symbols--translate-rounded]"></span>
            </template>
          </button>
        </div>
      </div>

      <div class="input-actions-right">
        <button
          class="action-button send-button"
          :class="{ 'has-text': messageInput.trim() }"
          :disabled="!messageInput.trim() || (isTranslateOpen && isTranslating)"
          @click="handleSend"
          title="发送消息"
        >
          <template v-if="isTranslating">
            <span class="icon-[line-md--loading-loop] animate-spin"></span>
          </template>
          <template v-else>
            <span
              class="icon-[material-symbols--send]"
              style="rotate: -30deg"
            ></span>
          </template>
        </button>
      </div>
    </div>
    <!-- Translation popup -->
    <div
      v-show="showTranslation && isTranslateOpen"
      class="translation-popup"
      :class="{ 'is-translating': isTranslating }"
    >
      <div class="translation-content">
        <div class="translation-header">
          <span>实时翻译</span>
          <div class="translation-status" v-if="isTranslating">
            <span class="icon-[line-md--loading-loop] animate-spin mr-1"></span>
            <span>翻译中...</span>
          </div>
        </div>
        <textarea
          v-model="translatedText"
          class="translated-textarea"
          readonly
          :placeholder="isTranslating ? '正在翻译...' : '翻译结果将显示在这里'"
        ></textarea>
      </div>
    </div>

    <!-- Manual Translation popup -->
    <div
      v-show="showManualTranslation && isTranslateOpen"
      class="manual-translation-popup"
    >
      <div class="translation-header">
        <span>翻译结果</span>
        <div class="translation-status" v-if="isManualTranslating">
          <span class="icon-[line-md--loading-loop] animate-spin mr-1"></span>
          <span>翻译中...</span>
        </div>
        <button class="close-btn" @click="showManualTranslation = false">
          <span class="icon-[material-symbols--close]"></span>
        </button>
      </div>
      <div class="translation-content">
        <textarea
          v-model="manualTranslatedText"
          class="translated-textarea"
          readonly
          :placeholder="isManualTranslating ? '正在翻译...' : '翻译结果将显示在这里'"
        ></textarea>
      </div>
    </div>
  </div>

  <!-- 添加模态框组件 -->
  <ImageUploadModal
    @register="imageUploadApi"
    @reload="(data) => handleSendUrlsMessage(data, MessageType.IMAGE)"
  />
  <FileUploadModal
    @register="fileUploadApi"
    @reload="(data) => handleSendUrlsMessage(data, MessageType.VIDEO)"
  />
  <VoiceUploadModal
    @register="voiceUploadApi"
    @reload="(data) => handleSendUrlsMessage(data, MessageType.VOICE)"
  />
  <CardMsgModal
    @register="cardMsgModalApi"
    @reload="(data) => handleSendUrlsMessage(data, MessageType.CARD)"
  />
  <BotEnConfigFormModal @register="botEnConfigFormModalApi" />
</template>

<style lang="scss" scoped>
.has-text {
  background-color: #000 !important;
  color: #fff !important;
  border-radius: 8px !important;
  padding: 8px !important;
  border: 1px solid #e8e8e8 !important;
  &:hover {
    color: #1890ff;
  }
}
.input-box-container {
  position: relative;
  width: 100%;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #e8e8e8;
  background-color: #fff;
  transition: all 0.3s;

  &:focus-within {
    box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
    border-color: #40a9ff;
  }

  .input-area {
    display: flex;
    align-items: flex-end;
    padding: 8px;
  }

  .left-wrap {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
    margin-right: 8px;
  }

  .input-field {
    flex: 1;
    min-width: 0;
  }

  .message-textarea {
    width: 100%;
    border: none;
    outline: none;
    resize: none;
    font-size: 15px;
    line-height: 1.5;
    max-height: 120px;
    overflow-y: auto;
  }

  .input-actions-left {
    display: flex;
    align-items: center;
    margin-top: 8px;
    gap: 6px;
  }

  .input-actions-right {
    display: flex;
    align-items: center;
    margin-bottom: 8px;
  }

  .action-button {
    background: transparent;
    border: none;
    border-radius: 50%;
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: #666;
    transition: all 0.2s;
    font-size: 20px;

    &:hover {
      background-color: rgba(0, 0, 0, 0.05);
      color: #1890ff;
    }

    &:focus {
      outline: none;
    }
  }

  .attachment-btn {
    background: transparent;
    border: none;
    border-radius: 50%;
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: #666;
    transition: all 0.2s;

    &:hover {
      background-color: rgba(0, 0, 0, 0.05);
      color: #1890ff;
    }

    &:focus {
      outline: none;
    }
  }

  /* Menu styles */
  .ant-dropdown {
    z-index: 10001 !important;
  }

  /* Translation popup styles */
  .translation-popup {
    position: absolute;
    bottom: 100%;
    left: 0;
    right: 0;
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
    border: 1px solid #f0f0f0;
    z-index: 99999;
    margin-bottom: 8px;

    .translation-content {
      padding: 12px;
    }

    .translated-textarea {
      width: 100%;
      min-height: 24px;
      max-height: 150px;
      padding: 8px 12px;
      border: none;
      background: #f5f5f5;
      color: #1890ff;
      font-size: 14px;
      line-height: 1.5;
      resize: none;
      overflow-y: auto;
      word-break: break-word;
      white-space: pre-wrap;

      &:focus {
        outline: none;
        border: none;
        box-shadow: none;
      }

      // 自定义滚动条
      &::-webkit-scrollbar {
        width: 4px;
      }

      &::-webkit-scrollbar-thumb {
        background-color: #e8e8e8;
        border-radius: 2px;
      }

      &::-webkit-scrollbar-track {
        background-color: transparent;
      }
    }
  }

  .manual-translation-popup {
    position: absolute;
    bottom: 100%;
    left: 0;
    right: 0;
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
    border: 1px solid #f0f0f0;
    z-index: 99999;
    margin-bottom: 8px;

    .translation-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 12px;
      border-bottom: 1px solid #f0f0f0;

      span {
        color: #666;
        font-size: 14px;
      }

      .close-btn {
        background: transparent;
        border: none;
        padding: 4px;
        cursor: pointer;
        color: #999;

        &:hover {
          color: #666;
        }
      }
    }

    .translation-content {
      padding: 12px;
    }

    .translated-textarea {
      width: 100%;
      min-height: 60px;
      max-height: 150px;
      padding: 8px 12px;
      border: none;
      background: #f5f5f5;
      color: #1890ff;
      font-size: 14px;
      line-height: 1.5;
      resize: none;
      overflow-y: auto;
      word-break: break-word;
      white-space: pre-wrap;

      &:focus {
        outline: none;
        border: none;
        box-shadow: none;
      }

      // 自定义滚动条
      &::-webkit-scrollbar {
        width: 4px;
      }

      &::-webkit-scrollbar-thumb {
        background-color: #e8e8e8;
        border-radius: 2px;
      }

      &::-webkit-scrollbar-track {
        background-color: transparent;
      }
    }
  }
}

// 高亮效果的样式
.icon-hover {
  color: #1890ff !important;

  span {
    color: #1890ff !important;
  }
}

// 对话框样式适配暗色主题
:deep(.ant-popover-inner) {
  background-color: #fff;
  box-shadow: 0 3px 6px rgba(0, 0, 0, 0.15);
}
</style>

<style>
/* 全局样式确保菜单正确显示 */
.ant-dropdown {
  z-index: 99999 !important;
}

.ant-dropdown-menu {
  z-index: 99999 !important;
  max-height: 400px;
  overflow-y: auto;
}

.ant-dropdown-menu-item {
  white-space: nowrap;
  padding: 8px 12px;
}

/* 修复菜单项内容溢出 */
.ant-dropdown-menu-item .mr-2 {
  display: inline-flex;
  vertical-align: middle;
}

/* 翻译相关的全局样式 */
.translated-message-wrapper {
  .original-text {
    color: #333;
    margin-bottom: 8px;
  }

  .translation-divider {
    position: relative;
    background: repeating-linear-gradient(
      90deg,
      #e8e8e8 0px,
      #e8e8e8 4px,
      transparent 4px,
      transparent 8px
    );
    margin: 4px 0;
  }

  .translated-text {
    color: #1890ff;
    margin-top: 4px;
    font-size: 12px;
  }
}
</style>

<script setup lang="ts">
import MessageImagePreview from '#/components/MessageImagePreview/index.vue';
import CustomCallModal from '#/views/work/components/CustomCallModal.vue';
import MessageVideoPreview from '#/components/MessageVideoPreview/index.vue';
import AudioMessagePlayer from '#/components/AudioMessagePlayer/index.vue';
import ContactAvatar from '../ContactAvatar.vue';
import ContactDisplay from './ContactDisplay.vue';
import QuickReply from './quick-reply.vue';
import { useChatStore } from '#/store/chat';
import CallModal from '#/views/work/components/CallModal.vue';
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue';
import {
  formatChatTime,
  MessageStatus,
  MessageType,
  useChatWindowStore,
} from '#/store/chatWindow';
import type { Chat } from '#/store/chatWindow';
import { getVxePopupContainer } from '@vben/utils';
import { $t } from '@vben/locales';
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
// import 'emoji-picker-element';
// import "vue3-emoji-picker/css";
// import "emoji-picker-element";
import fileUploadModal from './file-upload-modal.vue';
import imageUploadModal from './image-upload-modal.vue';

import voiceUploadModal from './voice-upload-modal.vue';

import {
  contactDetails,
  editContactDetails,
  externalQuickMessagesAdd,
  externalQuickMessagesDelete,
  externalQuickMessagesList,
  googleTranslate,
  initChatConversation,
} from '#/api/';

// import botConfigFormModal from "#/views/whatsapp/accoutConfig/bot-config-form-modal.vue";

import botAiConfigFormModal from '#/views/whatsapp/accoutConfig/bot-ai-config-form-modal.vue';
import botEnConfigFormModal from '#/views/whatsapp/accoutConfig/bot-en-config-form-modal.vue';
import { useVbenModal } from '@vben/common-ui';
import EmojiPicker from 'vue3-emoji-picker';
import 'vue3-emoji-picker/css';

import { debounce } from 'lodash-es';
import { externalCustomerConfigDetailInfo } from '#/api';

import { VxeUI } from 'vxe-pc-ui';
import quickRepliesModal from './quick-replies-modal.vue';

import cardMsgModal from './CardMsgModal.vue';
import { Input as AntInput } from 'ant-design-vue';

const { TextArea } = AntInput;  // 解构出 TextArea 组件

const chatStore = useChatStore();

const messageInput = ref('');
const translatedText = ref('');
const showTranslation = ref(false);
const isTranslating = ref(false);

const copyEvent = (val) => {
  VxeUI.clipboard.copy(val);
  message.success('复制成功');
};

// 快捷回复数据
const quickReplies = ref<QuickMessage[]>([]);

// 定义快捷回复类型
interface QuickMessage {
  id: number;
  content: string;
  sort?: number;
  createTime?: string;
}

// 获取快捷回复列表
const getQuickReplies = async () => {
  try {
    const res = await externalQuickMessagesList();
    quickReplies.value = res;
  } catch (error) {
    console.error('获取快捷回复失败:', error);
    message.error('获取快捷回复失败');
  }
};
// 打开小窗
const handleOpenChat = () => {
  chatWindowStore.openSingleChat(props.chat.packedid, true);
};
// 添加快捷回复
const handleAddQuickReply = async (content: string) => {
  try {
    await externalQuickMessagesAdd({
      content,
      sort: quickReplies.value.length + 1,
    });
    message.success('添加成功');
    getQuickReplies(); // 重新获取列表
  } catch (error) {
    console.error('添加快捷回复失败:', error);
    message.error('添加快捷回复失败');
  }
};

// 删除快捷回复
const handleDeleteQuickReply = async (id: number) => {
  try {
    await externalQuickMessagesDelete({ id });
    message.success('删除成功');
    getQuickReplies(); // 重新获取列表
  } catch (error) {
    console.error('删除快捷回复失败:', error);
    message.error('删除快捷回复失败');
  }
};

// 初始化获取列表
onMounted(() => {
  getQuickReplies();
});
const refreshMessage = async () => {
  await chatWindowStore.refreshMessage(props.chat.packedid);
};

const [QuickRepliesModal, quickRepliesModalApi] = useVbenModal({
  connectedComponent: quickRepliesModal,
});

async function handleQuickRepliesModal(record: SysUser) {
  quickRepliesModalApi.setData({ context: '' });
  quickRepliesModalApi.open();
}

const [CardMsgModal, cardMsgModalApi] = useVbenModal({
  connectedComponent: cardMsgModal,
});

async function handleCardMsgModal(record: SysUser) {
  cardMsgModalApi.setData({ context: '' });
  cardMsgModalApi.open();
}

// 模拟群成员数据
const mockGroupMembers = [
  {
    id: 1,
    contactId: '8618666666666',
    pushname: '张三',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=1',
  },
  {
    id: 2,
    contactId: '8618777777777',
    pushname: '李四',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=2',
  },
  {
    id: 3,
    contactId: '8618888888888',
    pushname: '王五',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=3',
  },
  {
    id: 4,
    contactId: '8618999999999',
    pushname: '赵六',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=4',
  },
  {
    id: 5,
    contactId: '8617666666666',
    pushname: '小明',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=5',
  },
  {
    id: 6,
    contactId: '8617777777777',
    pushname: '小红',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=6',
  },
  {
    id: 7,
    contactId: '8617888888888',
    pushname: '小华',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=7',
  },
];
// 使用计算属性来获取群成员列表
const groupMembers = computed(() => {
  // if (!props.chat.isGroup) return []
  // 实际项目中这里应该从 API 获取数据
  return mockGroupMembers;
});

// 模拟翻译API调用
const translateText = async (text: string) => {
  // 这里替换为实际的翻译API调用
  // const config = chatStore.getUidConfigByUid(props.chat.uid)
  // if (!config?.translate?.base || !config?.translate?.to) {
  //   return
  // }
  // botConfig.value.translate.base
  if (!isTranslateOpen.value) {
    return;
  }
  return await googleTranslate({
    from: 'auto',
    to: botConfig.value.translate.to,
    text,
  });
};

// 翻译处理函数
// 自动调整高度的函数
const autoResizeTextarea = (event: Event) => {
  const textarea = event.target as HTMLTextAreaElement;
  textarea.style.height = 'auto'; // 先重置高度
  textarea.style.height = `${textarea.scrollHeight}px`; // 设置新高度
};

// 合并的输入处理函数
const handleInput = debounce(async (event: Event) => {
  // 自动调整高度
  autoResizeTextarea(event);
  // if(!showTranslation.value){
  //   return;
  // }

  try {
    console.log('handleInput', event.target.value);
    // 处理翻译
    const text = (event.target as HTMLTextAreaElement).value;
    if (!text.trim()) {
      showTranslation.value = false;
      translatedText.value = '';
      return;
    }

    showTranslation.value = true;
    // 开始翻译
    isTranslating.value = true;
    translatedText.value = await translateText(text);
    isTranslating.value = false;
  } catch (error) {
    console.error('翻译失败:', error);
    translatedText.value = '翻译失败';
  }
}, 300); // 减小延迟以提高响应速度
// 使用翻译结果
const useTranslation = () => {
  if (translatedText.value) {
    messageInput.value = translatedText.value.replace('翻译内容: ', '');
    showTranslation.value = false;
  }
};

const text_1 = ref('');
const onVue3EmojiPicker = (emoji) => {
  // text_1.value += emoji.i;
  console.log('s', emoji);
  messageInput.value += emoji.i;
  if (isTranslateOpen.value) {
    translatedText.value += emoji.i;
  } else {
    translatedText.value = '';
  }

  // {
  //     i: "ernes", // 表情图标
  //     n: ["kissing face"],
  //     r: "1f61a", // 包含肤色
  //     t: "neutral", // 肤色
  //     u: "1f61a" // 不带肤色
  // }
};
// Props
const props = defineProps<{
  chat: Chat;
  customHeight?: number;
  showRight?: boolean;
  showSingleBtn?: boolean;
}>();

const formState = ref<any>({
  remarks: '',
  gender: 1,
});

// const formState = () => {
//
// }



const handleSaveRemark = async () => {
  if (!formState.value?.remarks && !formState.value?.gender) {
    message.error('请输入客户信息');
    return;
  }
  // if()
  // 获取前端所有的联系人如果没在则主动调用一下初始化
  // let allContactsList=chatStore.getAllContacts();
  // console.log("allContactsList",allContactsList);
  //
  // const contact = allContactsList.find(c => c.uid === props.chat.uid && c.contactId === props.chat.contactId)
  // console.log("contact",contact);
  // return;
  // const result = await contactsPage({
  //   "uid":props.chat.uid,
  //   "contactId":props.chat.contactId,
  // })
  // console.log("res",result);
  //
  // const res = result.find(c => c.uid === props.chat.uid && c.baseUserId === props.chat.contactId)
  // console.log("res",res);

  const result = await contactDetails({
    baseUserId: props.chat.uid,
    uid: props.chat.uid,
    contactId: props.chat.contactId,
  });

  // /externalCustomerSystem/initChatConversation
  if (!result || result.contactMode == 0) {
    await initChatConversation({
      uid: props.chat.uid,
      payload: {
        of: props.chat.contactId,
        noadd: true,
      },
    });
    console.log('初始化好友', result);
  }

  // 修
  await editContactDetails({
    // id:res.id,
    baseUserId: props.chat.uid,
    contactId: props.chat.contactId,
    gender: formState.value?.gender,
    remarks: formState.value?.remarks,
  });
  chatStore.initializeContacts();
  // localStorage.setItem(
  //   `remark:${props.chat.contactId}`,
  //   JSON.stringify(props.chat.formState),
  // );
  message.success('保存成功');
};

const botConfig = reactive({
  isTranslating: false,
  text: '',
  count: 0,
});
// 是否开启ai
const isAiOpen = computed(() => {
  if (
    !botConfig.value ||
    !botConfig.value?.aiBot ||
    !botConfig.value?.aiBot?.open
  ) {
    return false;
  }
  console.log('isAiOpen', botConfig.value?.aiBot?.open ?? false);
  return true;
});

// 方式4：更安全的写法（防止空值）
const isTranslateOpen = computed(() => {
  if (
    !botConfig.value ||
    !botConfig.value?.translate ||
    !botConfig.value?.translate?.open
  ) {
    return false;
  }
  console.log('isTranslateOpen', botConfig.value?.translate?.open ?? false);
  return true;
});

const isForceSend = ref(false);
const handleForceSend = () => {
  isForceSend.value = !isForceSend.value;
  // console.log("'ForceSend:'+props.chat.uid+\":\"+props.chat.isChat?props.chat.chatId:props.chat.contactId",);
  localStorage.setItem(
    `ForceSend:${props.chat.uid}:${props.chat.isChat ? props.chat.contactId : props.chat.contactId
    }`,
    isForceSend.value,
  );
  message.success(
    isForceSend.value ? '文字消息强制发送开启成功' : '文字消息强制发送关闭成功',
  );
};

const initBotConfig = async () => {
  translatedText.value = '';
  messageInput.value = '';
  const botConfigResult = await externalCustomerConfigDetailInfo({
    id: props.chat.uid,
  });

  botConfig.value = botConfigResult;
  console.log('botConfigResult', botConfig.value);

  if (botConfig.value?.translate?.open) {
    // 如果是开启翻译并且翻译狂没有值
    if (messageInput.value && !translatedText.value) {
      isTranslating.value = true;
      translatedText.value = await translateText(messageInput.value);
      isTranslating.value = false;
    }
  } else {
    translatedText.value = '';
  }
  const ForceSendKey = `ForceSend:${props.chat.uid}:${props.chat.isChat ? props.chat.contactId : props.chat.contactId
  }`;
  //
  const isForceSendTemp = localStorage.getItem(ForceSendKey);
  console.log('isForceSendTemp', localStorage.hasOwnProperty(ForceSendKey));
  console.log('isForceSendTemp22', localStorage.getItem(ForceSendKey));
  isForceSend.value = localStorage.hasOwnProperty(ForceSendKey)
    ? isForceSendTemp != 'false'
    : false;
  // isTranslateOpen.value=botConfigResult.translate.open
};

interface GroupMember {
  uid: string;
  avatar: string;
  name: string;
  role: 'admin' | 'member' | 'owner';
  roleText: string;
  sortOrder: number; // 用于排序：群主 > 管理员 > 普通成员
}

interface GroupInfo {
  chatId: null | string;
  chatTitle: null | string;
  admins: null | string[];
  obs: null | string[];
  owner: null | string;
  addMode: boolean;
}

// function processGroupMembers(groupInfo: GroupInfo): GroupMember[] {
//   // 如果关键数据为空，返回空数组
//   if (!groupInfo.admins && !groupInfo.obs) {
//     return []
//   }
//
//   // 合并所有成员并去重
//   const allMembers = new Set([
//     ...(groupInfo.admins || []),
//     ...(groupInfo.obs || [])
//   ])
//
//   // 转换为对象数组并添加角色信息
//   return Array.from(allMembers).map(uid => {
//     let role: 'owner' | 'admin' | 'member'
//     let roleText: string
//     let sortOrder: number
//
//     // 判断角色
//     if (uid === groupInfo.owner) {
//       role = 'owner'
//       roleText = '群主'
//       sortOrder = 3
//     } else if (groupInfo.admins?.includes(uid)) {
//       role = 'admin'
//       roleText = '管理员'
//       sortOrder = 2
//     } else {
//       role = 'member'
//       roleText = '成员'
//       sortOrder = 1
//     }
//
//     return {
//       uid,
//       avatar:  '/avator.png',  // 这个函数需要你自己实现，获取头像URL
//       name: uid,   // 这个函数需要你自己实现，获取显示名称
//       role,
//       roleText,
//       sortOrder
//     }
//   }).sort((a, b) => {
//     // 首先按角色权重排序
//     if (a.sortOrder !== b.sortOrder) {
//       return b.sortOrder - a.sortOrder
//     }
//     // 如果角色相同，按uid排序
//     return a.uid.localeCompare(b.uid)
//   })
// }

// // 使用示例：
// const groupInfo = {
//   chatId: "group123",
//   chatTitle: "测试群",
//   admins: ["601135807500", "60142516014", "601169560597", "60102185701", "60173592986", "60122287137"],
//   obs: ["601136530812", "60108821981", "60103075423", "601151565829"],
//   owner: "60122287137",
//   addMode: true
// }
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

// 快捷回复数据
const groupMeberList = ref<QuickMessage[]>([]);
const groupInfo = ref<GroupMemberResult>({
  members: [],
  stats: {
    ownerCount: 0,
    adminCount: 0,
    memberCount: 0,
    totalCount: 0,
  },
});

onMounted(() => {
  // initBotConfig()
  // messageInput.value = ""
  // translatedText.value = ""
})
// 监听 chat 变化
// 监听 chat 变化
watch(
  () => props.chat,
  async (newChat, oldChat) => {
    // 检查是否有效的 chat 对象
    if (!newChat) return;

    console.log('props.chat', chatStore.UidMap.get(props.chat.uid));
    // 重置状态

    initBotConfig();

    try {
      if (newChat.contactId) {
        if (newChat.isChat) {
          // // 群聊逻辑
          // const result = await chatInfoDeatil({
          //   uid: newChat.uid,
          //   chatid: newChat.chatId,
          //   isGroup: true,
          //   payload: {
          //     of: newChat.chatId
          //   }
          // })
          //
          // // 处理群信息
          // if (result.data) {
          //   groupInfo.value = processGroupMembers(result.data)
          //   console.info('groupMeberInfo:', groupInfo.value)
          // } else {
          //   // 重置群信息
          //   groupInfo.value = {
          //     members: [],
          //     stats: {
          //       ownerCount: 0,
          //       adminCount: 0,
          //       memberCount: 0,
          //       totalCount: 0
          //     }
          //   }
          // }
        } else {
          // 单聊逻辑
          // const result = await contactDetails({
          //   baseUserId: newChat.uid,
          //   uid: newChat.uid,
          //   contactId: newChat.contactId,
          // })
          //
          // formState.value = {
          //   remarks: result?.remarks || '',
          //   gender: result?.gender
          // }
          // console.log("初始化好友", formState.value)
          // console.log("chatWindowStore.getContactInfo(newChat.contactId)",chatWindowStore.getContactInfo(newChat.uid,newChat.contactId));
          setTimeout(() => {
            formState.value.remarks = chatWindowStore.getContactInfo(newChat.uid, newChat.contactId)?.remarks ? `${chatWindowStore.getContactInfo(newChat.uid, newChat.contactId)?.remarks}` : ""
            formState.value.gender = chatWindowStore.getContactInfo(newChat.uid, newChat.contactId)?.gender ? chatWindowStore.getContactInfo(newChat.uid, newChat.contactId)?.gender : 1
          }, 50)

        }
      }
    } catch (error) {
      console.error('获取联系人详情失败:', error);
      message.error('获取联系人详情失败');
    }
  },
  {
    immediate: true, // 立即执行
    // deep: true       // 深度监听
  },
);

// import packData from 'v-emoji-picker/data/emojis.json';

// 插入表情到消息
const selectEmoji = (emoji: string) => {
  // message.value += emoji
  // console.log("selectEmoji", emoji);
};
// const selectEmoji = (emoji) => {
//   //console.log("selectEmoji",emoji);
// }

// Store
const chatWindowStore = useChatWindowStore();

function isImageFile(ext: string) {
  const supportList = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
  return supportList.some((item) => ext.toLocaleLowerCase().includes(item));
}

// const [BotConfigFormModal, botConfigFormModalApi] = useVbenModal({
//   connectedComponent: botConfigFormModal
// });
//
// async function handleBotConfigFormModal(record: SysUser) {
//   botConfigFormModalApi.setData({ id: chatWindowStore.selectedChat.uid });
//   botConfigFormModalApi.open();
// }
const [BotAiConfigFormModal, botAiConfigFormModalApi] = useVbenModal({
  connectedComponent: botAiConfigFormModal,
});

async function handleBotAiConfigFormModal(record: SysUser) {
  botAiConfigFormModalApi.setData({ id: chatWindowStore.selectedChat.uid });
  botAiConfigFormModalApi.open();
}

const [BotEnConfigFormModal, botEnConfigFormModalApi] = useVbenModal({
  connectedComponent: botEnConfigFormModal,
});

async function handleBotEnConfigFormModal(record: SysUser) {
  botEnConfigFormModalApi.setData({ id: chatWindowStore.selectedChat.uid });
  botEnConfigFormModalApi.open();
}

const [ImageUploadModal, imageUploadApi] = useVbenModal({
  connectedComponent: imageUploadModal,
});

const [FileUploadModal, fileUploadApi] = useVbenModal({
  connectedComponent: fileUploadModal,
});

const [VoiceUploadModal, voiceUploadApi] = useVbenModal({
  connectedComponent: voiceUploadModal,
});

/**
 * 处理查看详情操作
 */
async function handleFileUpload(record: SysUser) {
  fileUploadApi.setData(record);
  fileUploadApi.open();
}

/**
 * 处理查看详情操作
 */
async function handleImageUpload(record: SysUser) {
  imageUploadApi.setData(record);
  imageUploadApi.open();
}

// Refs
// const messageInput = ref('')
const messagesContainer = ref<HTMLElement | null>(null);
const inputElement = ref<HTMLTextAreaElement | null>(null);

// 计算属性
const sortedMessages = computed(() => {
  return [...props.chat.messages.values()].sort(
    (a, b) => a.timestamp - b.timestamp,
  );
});

// 快捷回复列表
// const quickReplies = [
//   "好的,我明白了",
//   "请稍等,我查看一下",
//   "这个问题我来处理",
//   "已经帮您处理好了",
//   "还有什么可以帮您的吗?",
//   "抱歉让您久等了"
// ];

// 监听 chat 属性变化
// watch(() => props.chat,
//   async (newChat) => {
//     if (!newChat) return
//
//     try {
//       // 获取用户配置
//       const uidConfig = await externalCustomerConfigDetailInfo({ id: newChat.uid })
//
//       // 设置翻译状态
//       showTranslation.value = !!(uidConfig?.translate?.open)
//
//     } catch (error) {
//       console.error('获取用户配置失败:', error)
//       showTranslation.value = false
//     }
//   },
//   {
//     immediate: true,  // 立即执行一次
//     deep: true       // 深度监听
//   }
// )
const screenshotStatus = ref<boolean>(false);
// 销毁组件函数
const destroyComponent = function (status: boolean) {
  screenshotStatus.value = status;
};
// 获取裁剪区域图片信息
const getImg = function (base64: string) {
  // console.log("截图组件传递的图片信息", base64);
};

/**
 * 发送消息
 */
const handleSendMessage = async () => {
  if (
    !messageInput.value.trim() ||
    (isTranslateOpen.value && isTranslating.value)
  )
    return;
  console.log(
    'handleSendMessage',
    !messageInput.value.trim() ||
    (isTranslateOpen.value && isTranslating.value),
  );
  // const newMessage: Message = {
  //   msgid: `msg_${Date.now()}`,
  //   packedId: props.chat.packedid,
  //   from: props.chat.uid,
  //   to: props.chat.contactId,
  //   dr: 0,
  //   msgType: MessageType.TEXT,
  //   content: messageInput.value,
  //   media: [],
  //   ts: Date.now(),
  //   t: Date.now(),
  //   isRead: false,
  //   isDel: false,
  //   status: MessageStatus.SENDING
  // };
  // if(isTranslateOpen&&!translatedText.value){
  //   return;
  // }
  if (!isTranslateOpen.value) {
    translatedText.value = '';
  }
  console.log('发送数据', {
    isTranslateOpen: isTranslateOpen.value,
    text: messageInput.value,
    trtext: translatedText.value,
    trText: translatedText.value,
  });
  chatWindowStore.sendMessage(props.chat.packedid, {
    text: messageInput.value,
    trtext: translatedText.value,
    trText: translatedText.value,
  });
  messageInput.value = '';
  showTranslation.value = false;
  translatedText.value = '';
  await nextTick();
  chatWindowStore.scrollToBottom();

  // try {
  //   // 开始翻译
  //   isTranslating.value = true;
  //
  //   // 模拟较长的翻译延迟 (2-4秒)
  //   await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 2000));
  //
  //   // 60%概率发送失败
  //   if (Math.random() < 0.6) {
  //     newMessage.status = MessageStatus.FAILED;
  //   } else {
  //     newMessage.status = MessageStatus.SUCCESS;
  //     simulateReply();
  //   }
  // } finally {
  //   // 无论成功失败都要重置翻译状态
  //   isTranslating.value = false;
  // }
};

const handleSendUrlsMessage = (data, msgType) => {
  // if (!data.urls) return;
  console.log('handleSendUrlsMessage', data);
  // 发送消息并立即清空输入框
  chatWindowStore.sendMessage(props.chat.packedid, data, msgType);
};

/**
 * 处理回车发送
 */
const handleEnterPress = (e: KeyboardEvent) => {
  if (e.shiftKey) return;
  if (isTranslating.value) {
    return;
  }
  handleSendMessage();
};

/**
 * 发送快捷回复
 */
const handleQuickReply = async (content: string) => {
  // 调用翻译接口
  const config = chatStore.getUidConfigByUid(props.chat.uid);

  let trtext = null;
  // trtext =
  //   !config?.translate?.base || !config?.translate?.to
  //     ? ''
  //     : await translateText(content.text);
  //快捷回复不翻译
  content = {
    ...content,
    trtext,
  };
  chatWindowStore.sendMessage(props.chat.packedid, content);
};

/**
 * 重发消息
 */
const handleResendMessage = async (messageId: string) => {
  try {
    await chatWindowStore.resendMessage(props.chat.packedid, messageId);
  } catch (error) {
    console.error('重发消息失败:', error);
  }
};

/**
 * 切换右侧面板
 */
const handleTogglePanel = () => {
  chatWindowStore.updateChatField(
    props.chat.packedid,
    'isRightPanelOpen',
    !props.chat.isRightPanelOpen,
  );
};

/**
 * 处理消息滚动
 */
const handleMessagesScroll = (event: Event) => {
  chatWindowStore.handleMessagesScroll(event);
};


/**
 * 格式化消息时间
 */
const formatMessageTime = (timestamp: number) => {
  return formatChatTime(timestamp);
};

// 格式化通话时长
const formatDuration = (duration: string) => {
  const seconds = Number.parseInt(duration) / 1000;
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
};

const rowClick = (message: string, type) => {
  // message.value += emoji
  console.log('消息撤回||删除||翻译', message);
  chatWindowStore.sendDelAndResetApi(
    {
      ...message,
    },
    type,
    botConfig.value,
  );
};
</script>
