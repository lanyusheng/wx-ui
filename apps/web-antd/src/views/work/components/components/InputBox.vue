<script setup lang="ts">
import {
  computed,
  defineEmits,
  defineProps,
  nextTick,
  onMounted,
  onUnmounted,
  ref,
  watch,
} from 'vue';

import { useVbenModal } from '@vben/common-ui';

import {
  Dropdown,
  Menu,
  MenuItem,
  message,
  Popover,
  Popconfirm,
} from 'ant-design-vue';
import { debounce } from 'lodash-es';
import EmojiPicker from 'vue3-emoji-picker';

import { externalCustomerConfigDetailInfo } from '#/api';
import { googleTranslate } from '#/api/';
import { useChatStore } from '#/store/chat';
import { MessageType, useChatWindowStore } from '#/store/chatWindow';
import botEnConfigFormModal from '#/views/whatsapp/accoutConfig/bot-en-config-form-modal.vue';
import { onActivated } from 'vue';
import cardMsgModal from '../components/CardMsgModal.vue';
// 导入模态框组件
import fileUploadModal from '../components/file-upload-modal.vue';
import imageUploadModal from '../components/image-upload-modal.vue';
import voiceUploadModal from '../components/voice-upload-modal.vue';

import SvgIcon from './SvgIcon.vue';

// Props
const props = defineProps({
  chatId: {
    type: String,
    required: true,
  },
  chat: {
    type: Object,
    required: false,
    default: () => ({}),
  },
  placeholder: {
    type: String,
    default: '',
  },
  minRows: {
    type: Number,
    default: 1,
  },
  maxRows: {
    type: Number,
    default: 6,
  },
  autofocus: {
    type: Boolean,
    default: false,
  },
});
// Emits
const emit = defineEmits(['send', 'input']);

const chatStore = useChatStore();

// Refs
const inputElement = ref<HTMLTextAreaElement | null>(null);
const messageInput = ref('');
const translatedText = ref('');
const showTranslation = ref(false);
const isTranslating = ref(false);
const textareaHeight = ref(calculateBaseHeight());

// 初始化bot配置状态
const botConfig = ref<{
  translate?: {
    open?: boolean;
    to?: string;
    from?: string;
  };
}>({});
const isTranslateOpen = computed(() => {
  if (
    !botConfig.value ||
    !botConfig.value?.translate ||
    !botConfig.value?.translate?.open
  ) {
    return false;
  }
  return true;
});

// 强制发送状态
const isForceSend = ref(false);

// Initialize stores
const chatWindowStore = useChatWindowStore();

// 翻译相关状态
const isManualTranslating = ref(false);
const showManualTranslation = ref(false);
const manualTranslatedText = ref('');

// Watch for messageInput changes to adjust textarea height
watch(messageInput, () => {
  nextTick(() => {
    if (inputElement.value) {
      adjustTextareaHeight();
    }
  });
});

onActivated(() => {
  // eslint-disable-next-line no-use-before-define
  // console.log('active');
  if (props.chat) {
    initBotConfig();
  }
});

// Watch for chat changes
watch(
  () => props.chat,
  async (newChat) => {
    // 检查是否有效的 chat 对象
    if (!newChat) return;
    initBotConfig();
  },
);

// 执行手动翻译
const handleManualTranslate = async () => {
  if (!messageInput.value.trim()) {
    return;
  }

  try {
    isManualTranslating.value = true;
    showManualTranslation.value = true;
    manualTranslatedText.value = await translateText(messageInput.value);
  } catch (error) {
    console.error('手动翻译失败:', error);
    manualTranslatedText.value = '翻译失败';
  } finally {
    isManualTranslating.value = false;
  }
};

// 合并的输入处理函数
const handleInput2 = debounce(async (event: Event) => {
  // 自动调整高度
  debouncedResize(event);

  try {
    // 处理翻译
    const text = messageInput.value.trim();

    if (isTranslateOpen.value && text) {
      // 确保在翻译开始前就显示翻译弹出框
      showTranslation.value = true;

      // 开始翻译
      isTranslating.value = true;
      const result = await translateText(text);
      console.log('翻译结果:', result); // 添加调试日志
      translatedText.value = result;
      isTranslating.value = false;

      // 确保即使在翻译完成后，翻译框也会显示
      nextTick(() => {
        showTranslation.value = true;
      });
    } else if (!text) {
      // 如果没有文本，清空翻译并隐藏翻译框
      translatedText.value = '';
      showTranslation.value = false;
    }
  } catch (error) {
    console.error('翻译处理出错:', error);
    isTranslating.value = false;
    translatedText.value = '翻译失败';
    // 即使翻译失败，也显示翻译框
    showTranslation.value = true;
  }
}, 300);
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
// 更完善的翻译函数
const translateText2 = async (text: string) => {
  if (!text.trim() || !botConfig.value?.translate) {
    console.log('无法翻译：空文本或未启用翻译');
    return '';
  }

  try {
    console.log('开始翻译，源文本:', text);
    console.log('翻译配置:', botConfig.value.translate);

    const response = await googleTranslate({
      query: text,
      from: botConfig.value.translate.from,
      to: botConfig.value.translate.to,
    });

    console.log('翻译API响应:', response);
    return response?.translatedText || '';
  } catch (error) {
    console.error('翻译失败:', error);
    return '翻译失败';
  }
};
const translateText3 = async (text: string) => {
  if (!text.trim() || !botConfig.value?.translate) {
    console.log('无法翻译：空文本或未启用翻译');
    return '';
  }

  try {
    console.log('开始翻译，源文本:', text);
    console.log('翻译配置:', botConfig.value.translate);

    const response = await googleTranslate({
      query: text,
      from: botConfig.value.translate.from,
      to: botConfig.value.translate.to,
    });

    console.log('翻译API响应:', response);
    return response?.translatedText || '';
  } catch (error) {
    console.error('翻译失败:', error);
    return '翻译失败';
  }
};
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

// 切换手动翻译显示
const toggleManualTranslation = () => {
  if (showManualTranslation.value) {
    showManualTranslation.value = false;
  } else {
    handleManualTranslate();
  }
};

// 初始化配置
const initBotConfig = async () => {
  try {
    // 重置相关状态
    translatedText.value = '';
    messageInput.value = '';
    showTranslation.value = false;
    isTranslating.value = false;

    // 获取配置
    console.log('正在获取配置，用户ID:', props.chat.uid);
    const botConfigResult = await externalCustomerConfigDetailInfo({
      id: props.chat.uid,
    });

    // 设置配置
    botConfig.value = botConfigResult;
    console.log('获取到的翻译配置:', botConfig.value?.translate);

    // 如果开启了翻译，并且输入框有内容，则执行翻译
    if (botConfig.value?.translate?.open && messageInput.value.trim()) {
      console.log('翻译已开启，准备执行自动翻译');
      showTranslation.value = true;
      isTranslating.value = true;
      translatedText.value = await translateText(messageInput.value);
      isTranslating.value = false;
    } else {
      console.log('不满足自动翻译条件，未开启翻译或无内容');
      translatedText.value = '';
      showTranslation.value = false;
    }

    // 处理强制发送配置
    const ForceSendKey = `ForceSend:${props.chat.uid}:${
      props.chat.isChat ? props.chat.contactId : props.chat.contactId
    }`;
    const isForceSendTemp = localStorage.getItem(ForceSendKey);
    isForceSend.value = localStorage.hasOwnProperty(ForceSendKey)
      ? isForceSendTemp !== 'false'
      : false;
  } catch (error) {
    console.error('初始化翻译配置失败:', error);
    message.error('获取翻译配置失败');
  }
};

// 打开翻译设置模态框
async function handleBotEnConfigFormModal() {
  if (props.chat && props.chat.uid) {
    botEnConfigFormModalApi.setData({ id: props.chat.uid });
    botEnConfigFormModalApi.open();
  }
}

// 切换强制发送状态
const handleForceSend = () => {
  isForceSend.value = !isForceSend.value;
  if (props.chat && props.chat.uid && props.chat.contactId) {
    const ForceSendKey = `ForceSend:${props.chat.uid}:${props.chat.contactId}`;
    localStorage.setItem(ForceSendKey, isForceSend.value);
    message.success(
      isForceSend.value
        ? '文字消息强制发送开启成功'
        : '文字消息强制发送关闭成功',
    );
  }
};

// Event handlers
const handleSend = async () => {
  if (
    !messageInput.value.trim() ||
    (isTranslateOpen.value && isTranslating.value)
  ) {
    return;
  }

  if (!isTranslateOpen.value) {
    translatedText.value = '';
  }

  console.log('发送数据', {
    isTranslateOpen: isTranslateOpen.value,
    text: messageInput.value,
    trtext: translatedText.value,
    trText: translatedText.value,
  });

  // Send the message using the store directly
  chatWindowStore.sendMessage(props.chatId, {
    text: messageInput.value,
    trtext: translatedText.value,
    trText: translatedText.value,
  });

  // Reset the input
  messageInput.value = '';
  showTranslation.value = false;
  translatedText.value = '';
  chatWindowStore.scrollToBottom();

  // Reset textarea height to base height
  textareaHeight.value = calculateBaseHeight();
  if (inputElement.value) {
    inputElement.value.style.height = `${textareaHeight.value}px`;
  }

  // Also emit the event for compatibility
  emit('send');
};

// Handle Enter key
const handleEnterPress = (event: KeyboardEvent) => {
  if (event.shiftKey) {
    // Add a new line if Shift+Enter is pressed
    const target = event.target as HTMLTextAreaElement;
    const start = target.selectionStart;
    const end = target.selectionEnd;

    messageInput.value = `${messageInput.value.slice(
      0,
      Math.max(0, start),
    )}\n${messageInput.value.slice(Math.max(0, end))}`;

    // Set cursor position after the inserted new line
    setTimeout(() => {
      if (inputElement.value) {
        inputElement.value.selectionStart = inputElement.value.selectionEnd =
          start + 1;
      }
    }, 0);
  } else {
    handleSend();
  }
};

// Calculate base height based on minRows
function calculateBaseHeight() {
  const lineHeight = 20; // Approximate line height
  return props.minRows * lineHeight;
}

// Calculate max height based on maxRows
function calculateMaxHeight() {
  const lineHeight = 20; // Approximate line height
  return props.maxRows * lineHeight;
}

// 增强输入框自适应功能
const adjustTextareaHeight = () => {
  if (!inputElement.value) return;

  // 首先重置高度以获取正确的scrollHeight
  inputElement.value.style.height = 'auto';

  // 获取内容高度，最小高度和最大高度
  const contentHeight = inputElement.value.scrollHeight;
  const minHeight = calculateBaseHeight();
  const maxHeight = calculateMaxHeight();

  // 确定新的高度
  let newHeight = Math.max(minHeight, contentHeight);
  newHeight = Math.min(newHeight, maxHeight);

  // 应用新高度
  inputElement.value.style.height = `${newHeight}px`;

  // 如果内容超出最大高度，启用滚动条
  inputElement.value.style.overflowY =
    contentHeight > maxHeight ? 'auto' : 'hidden';
};

// 修复弹出容器获取函数，将其放在onMounted生命周期内
let documentBody = null;

// 初始化 document.body 引用
onMounted(() => {
  // 确保只在客户端环境中访问document对象
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    documentBody = document.body;
  }

  nextTick(() => {
    adjustTextareaHeight();
  });

  // 监听窗口大小变化，重新调整高度
  window.addEventListener('resize', debounce(adjustTextareaHeight, 200));
  initBotConfig();
});

// 安全获取容器函数
const getSafeContainer = () => {
  return documentBody;
};

// 清理事件监听器
onUnmounted(() => {
  window.removeEventListener('resize', adjustTextareaHeight);
});

// Auto resize textarea with direct DOM access
const autoResizeTextarea = (event: Event) => {
  adjustTextareaHeight();
};

// Debounced version for performance
const debouncedResize = debounce(autoResizeTextarea, 50);

// Focus the textarea
const focusTextarea = () => {
  if (inputElement.value) {
    inputElement.value.focus();
  }
};

// Initialize
onMounted(() => {
  if (inputElement.value) {
    textareaHeight.value = calculateBaseHeight();
    inputElement.value.style.height = `${textareaHeight.value}px`;
  }
  // if (props.autofocus) {
  //   focusTextarea();
  // }

  // Initial size adjustment
  nextTick(() => {
    adjustTextareaHeight();
  });
});

// 获取弹出容器
const getVxePopupContainer = (triggerNode) => {
  return triggerNode.parentNode || document.body;
};

// 初始化上传相关模态框
const [ImageUploadModal, imageUploadApi] = useVbenModal({
  connectedComponent: imageUploadModal,
});

const [FileUploadModal, fileUploadApi] = useVbenModal({
  connectedComponent: fileUploadModal,
});

const [VoiceUploadModal, voiceUploadApi] = useVbenModal({
  connectedComponent: voiceUploadModal,
});

const [CardMsgModal, cardMsgModalApi] = useVbenModal({
  connectedComponent: cardMsgModal,
});

const [BotEnConfigFormModal, botEnConfigFormModalApi] = useVbenModal({
  connectedComponent: botEnConfigFormModal,
});

// 处理文件上传
const handleFileUpload = () => {
  if (props.chat && props.chat.packedid) {
    fileUploadApi.setData(props.chat);
    fileUploadApi.open();
  }
};

// 处理图片上传
const handleImageUpload = () => {
  if (props.chat && props.chat.packedid) {
    imageUploadApi.setData(props.chat);
    imageUploadApi.open();
  }
};

// 处理音频上传
const handleVoiceUpload = () => {
  if (props.chat && props.chat.packedid) {
    voiceUploadApi.setData(props.chat);
    voiceUploadApi.open();
  }
};

// 处理发送名片
const handleCardMsgModal = () => {
  // 只有在 chat 对象有效时才打开模态框
  if (props.chat && props.chat.packedid) {
    cardMsgModalApi.setData(props.chat);
    cardMsgModalApi.open();
  }
};

// 处理上传文件后的消息发送
const handleSendUrlsMessage = async (data, msgType) => {
  console.log('handleSendUrlsMessage', data);
  if (data && data?.text && isTranslateOpen.value) {
    let tranStr = await translateText(data.text);
    if (tranStr) {
      data['trtext'] = tranStr;
      data['trText'] = tranStr;
    }
  }
  // 确保 chat 对象和 packedid 存在
  if (props.chat && props.chat.packedid) {
    // 发送消息并立即清空输入框
    chatWindowStore.sendMessage(props.chat.packedid, data, msgType);
  }
};

// onVue3EmojiPicker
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
const getPopupContainer = () => {
  // 返回null会使组件使用默认的容器行为
  return null;
};
</script>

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
            placement="left"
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
          <!-- <button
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
          </button> -->
        </div>
      </div>

      <div class="input-actions-right">
        <button
          class="action-button send-button has-text"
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
            <span class="icon-[line-md--loading-loop] mr-1 animate-spin"></span>
            <span>翻译中...</span>
          </div>
          <!-- 添加关闭按钮 -->
          <button class="close-btn" @click="showTranslation = false">
            <span class="icon-[material-symbols--close]"></span>
          </button>
        </div>
        <textarea
          v-model="translatedText"
          class="translated-textarea"
          :placeholder="isTranslating ? '正在翻译...' : '翻译结果将显示在这里'"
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
  <BotEnConfigFormModal
    @register="botEnConfigFormModalApi"
    @reload="initBotConfig"
  />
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
  overflow: visible;
  border: 1px solid #e8e8e8;
  background-color: #fff;
  transition: all 0.3s;

  &:focus-within {
    // box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
    // border-color: #40a9ff;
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
    transform: translateZ(0); /* 启用硬件加速，防止渲染问题 */
    pointer-events: auto !important; /* 确保事件不被父容器拦截 */
    overflow: visible !important; /* 确保内容不被截断 */

    .translation-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 12px;
      border-bottom: 1px solid #f0f0f0;
      background: #f9f9f9;
      border-top-left-radius: 8px;
      border-top-right-radius: 8px;

      span {
        font-size: 14px;
        color: #666;
      }
    }

    .translation-content {
      padding: 12px;
      max-height: 200px;
      overflow-y: auto;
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
