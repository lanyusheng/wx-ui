<script lang="tsx" setup>
import { defineProps, onMounted, ref, useSlots, watch } from 'vue';

import { VxeUI } from 'vxe-pc-ui';

import { useChatWindowStore } from '#/store/chatWindow';

import ChatBox from './ChatBox.vue';

const props = defineProps({
  chat: {
    type: Object,
    default: () => ({}),
  },
});
const chatWindowStore = useChatWindowStore();
// 保存静态偏移量
let num = 1;
let windowCount = 0;
const slots = useSlots();
// 使用ref来存储chatBoxHeight，使其具有响应性
const chatBoxHeight = ref(0);
const modalHeight = ref(0);
const showRight = ref(true); // 设置初始值为true

// 添加一个计算chatBox高度的函数
const updateChatBoxHeight = (height) => {
  chatBoxHeight.value = height - 70; // 减去边框和标题栏高度
};
const openEvent = () => {
  windowCount++;
  console.log('openEvent 被调用，当前窗口数:', windowCount);
  chatWindowStore.openSingleChat(props.chat.packedid, true);

  // 根据当前窗口计数计算偏移量
  const offsetX = (windowCount % 10) * 20; // 每个窗口横向偏移20px
  const offsetY = (windowCount % 8) * 15; // 每个窗口纵向偏移15px

  // 根据屏幕大小确定窗口尺寸
  const screenWidth = window.innerWidth;
  const screenHeight = window.innerHeight;

  // 窗口大小随屏幕大小变化，最小370px宽，最大700px宽
  const modalWidth = Math.min(Math.max(screenWidth * 0.4, 370), 700);
  // 高度也根据屏幕高度缩放，保持合理比例
  modalHeight.value = Math.min(Math.max(screenHeight * 0.6, 450), 650);

  // 初始设置ChatBox高度
  updateChatBoxHeight(modalHeight.value);
  const modal = VxeUI.modal.open({
    title: props.chat?.pushname || props.chat?.contactId || `聊天窗口 ${num++}`,
    mask: false,
    lockView: false,
    escClosable: true,
    width: modalWidth,
    height: modalHeight.value - 10,
    showZoom: true,
    showClose: true,
    resize: true,
    showFooter: false,
    showConfirmButton: false,
    showCancelButton: false,
    customClass: 'chat-window-modal custom-header-modal',
    slots: {
      default() {
        // 使用ChatBox组件显示聊天内容，并传递高度参数
        return (
          <div
            class="single-win-content"
            style={{ height: `${chatBoxHeight.value - 5}px` }} // 减少内容区域的高度
          >
            <ChatBox
              chat={props.chat}
              class="mini-chat-box"
              customHeight={chatBoxHeight.value}
              showRight={showRight.value}
              showSingleBtn={false}
            />
          </div>
        );
      },
      title() {
        const handleToggleRightPanel = () => toggleRightPanel();

        return (
          <div class="title-container">
            <span>{props.chat.toName || '聊天窗口'}</span>
            <button
              class="icon-button sidebar-toggle"
              onClick={handleToggleRightPanel}
              title={showRight.value ? '隐藏侧边栏' : '显示侧边栏'}
            >
              <i
                class={
                  showRight.value
                    ? 'icon-[material-symbols--view-sidebar]'
                    : 'icon-[material-symbols--view-sidebar-outline]'
                }
              ></i>
            </button>
          </div>
        );
      },
      toolbar() {
        const handleToggleRightPanel = () => toggleRightPanel();
        const handleMinimizeWindow = () => minimizeWindow();
        const handleMaximizeWindow = () => maximizeWindow();
        const handleCloseWindowClick = () => closeWindow();

        return (
          <div class="button-container" style="margin-top:30px">
            <button
              class="icon-button sidebar-toggle"
              onClick={handleToggleRightPanel}
              title={showRight.value ? '隐藏侧边栏' : '显示侧边栏'}
            >
              <i
                class={
                  showRight.value
                    ? 'icon-[material-symbols--view-sidebar]'
                    : 'icon-[material-symbols--view-sidebar-outline]'
                }
              ></i>
            </button>
            <button
              class="icon-button minimize-btn"
              onClick={handleMinimizeWindow}
              title="最小化"
            >
              <i class="icon-[material-symbols--minimize]"></i>
            </button>
            <button
              class="icon-button maximize-btn"
              onClick={handleMaximizeWindow}
              title="最大化"
            >
              <i class="icon-[material-symbols--crop-square]"></i>
            </button>
            <button
              class="icon-button close-btn"
              onClick={handleCloseWindowClick}
              title="关闭"
            >
              <i class="icon-[material-symbols--close]"></i>
            </button>
          </div>
        );
      },
    },
    closed() {
      if (modalInstance === modal) {
        modalInstance = null;
        handleCloseChat();
        console.log('聊天窗口已关闭');
      }
    },
  });

  // 保存当前模态窗口实例
  modalInstance = modal;

  // 使用setTimeout确保模态框已渲染到DOM
  setTimeout(() => {
    try {
      // 获取所有模态窗口
      const modalElements = document.querySelectorAll('.vxe-modal--wrapper');
      if (modalElements && modalElements.length > 0) {
        // 获取最后一个（最新的）模态窗口
        const latestModal = modalElements[modalElements.length - 1];
        if (latestModal) {
          // 查找模态框主体元素
          const boxElement = latestModal.querySelector('.vxe-modal--box');
          if (boxElement) {
            // 设置偏移样式
            (boxElement as HTMLElement).style.marginLeft = `${offsetX}px`;
            (boxElement as HTMLElement).style.marginTop = `${offsetY}px`;
            console.log(`应用偏移: X=${offsetX}px, Y=${offsetY}px`);

            // 添加ResizeObserver监听窗口大小变化
            const observer = new ResizeObserver((entries) => {
              for (const entry of entries) {
                const { height } = entry.contentRect;
                if (height && Math.abs(height - modalHeight.value) > 5) {
                  modalHeight.value = height;
                  updateChatBoxHeight(height);
                  console.log('窗口大小已改变，新高度:', height);
                }
              }
            });

            // 观察模态框的大小变化
            observer.observe(boxElement);
          } else {
            console.warn('未找到模态框主体元素');
          }
        } else {
          console.warn('未找到最新的模态窗口');
        }
      } else {
        console.warn('未找到任何模态窗口');
      }
    } catch (error) {
      console.error('设置窗口位置失败:', error);
    }
  }, 50); // 50ms延迟，确保DOM已渲染
};
// 打开小窗
const handleCloseChat = () => {
  // chatWindowStore.openChat(props.chat.packedid);
  chatWindowStore.openSingleChat(props.chat.packedid, false);
};

// 监听chat属性的变化，当chat有值时自动打开窗口
let currentChatId = null;
let modalInstance = null;

// 使用深度监听确保能检测到chat对象内部属性的变化
watch(
  () => props.chat,
  (newChat) => {
    if (newChat && Object.keys(newChat).length > 0) {
      // 避免同一个会话多次触发打开窗口
      if (currentChatId !== newChat.packedid) {
        // 如果有之前的窗口实例，先关闭它
        if (modalInstance) {
          try {
            modalInstance.close();
          } catch (error) {
            console.error('关闭旧窗口失败:', error);
          }
        }

        currentChatId = newChat.packedid;
        openEvent();
      }
    } else {
      // 如果chat为空，关闭当前窗口
      if (modalInstance) {
        try {
          modalInstance.close();
        } catch (error) {
          console.error('关闭窗口失败:', error);
        }
        modalInstance = null;
        currentChatId = null;
      }
    }
  },
  { immediate: false, deep: true },
);

// 组件挂载时，如果chat有值，自动打开窗口
onMounted(() => {
  if (props.chat && Object.keys(props.chat).length > 0) {
    currentChatId = props.chat.packedid;
    openEvent();
  }
});

// 添加一个切换showRight的方法
const toggleRightPanel = () => {
  showRight.value = !showRight.value;
};

// 添加关闭窗口的方法
const closeWindow = () => {
  if (modalInstance) {
    try {
      modalInstance.close();
    } catch (error) {
      console.error('关闭窗口失败:', error);
    }
    modalInstance = null;
    currentChatId = null;
  }
};

// 添加最小化窗口的方法
const minimizeWindow = () => {
  // 这里实现最小化窗口的逻辑
  if (modalInstance) {
    try {
      // 查找当前窗口的DOM元素
      const modalElement = document.querySelector('.vxe-modal--wrapper.active');
      if (modalElement) {
        // 隐藏窗口内容，保留标题栏
        const modalBox = modalElement.querySelector('.vxe-modal--box');
        if (modalBox) {
          if (modalBox.classList.contains('minimized-modal')) {
            // 恢复窗口
            modalBox.classList.remove('minimized-modal');
            modalBox.style.height = `${modalHeight.value}px`;
            console.log('恢复窗口');
          } else {
            // 最小化窗口
            modalBox.classList.add('minimized-modal');
            modalBox.style.height = '40px';
            console.log('最小化窗口');
          }
        }
      }
    } catch (error) {
      console.error('最小化窗口失败:', error);
    }
  }
};

// 添加最大化窗口的方法
const maximizeWindow = () => {
  if (modalInstance) {
    try {
      // 使用VxeUI的缩放功能
      modalInstance.zoom();
      console.log('最大化/还原窗口');
    } catch (error) {
      console.error('最大化窗口失败:', error);
    }
  }
};

// 导出 openEvent 方法供父组件调用
defineExpose({
  openEvent,
  toggleRightPanel,
  minimizeWindow,
  maximizeWindow,
});
</script>

<template>
  <div>
    <div v-if="windowState === 'open'" class="chat-window-overlay">
      <div class="chat-window-modal" :class="{ 'with-panel': showRight }">
        <!-- 顶部栏 -->
        <div class="window-header">
          <div class="window-title">聊天窗口</div>
          <div class="window-controls">
            <button
              class="control-button minimize-button"
              @click="minimizeWindow"
              title="最小化"
            >
              <span>─</span>
            </button>
            <button
              class="control-button maximize-button"
              @click="maximizeWindow"
              title="最大化"
            >
              <span>□</span>
            </button>
            <button
              class="control-button close-button"
              @click="closeWindow"
              title="关闭"
            >
              <span>×</span>
            </button>
          </div>
        </div>
        <slot></slot>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.single-win-content {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  overflow: hidden;
}
</style>

<style>
/* 确保模态框可以被正确定位 */
.vxe-modal--wrapper {
  position: fixed !important;
}

/* 自定义标题栏样式 - 匹配图示红框位置 */
.custom-header-modal .vxe-modal--header {
  background-color: #f7f7f7 !important;
  padding: 5px 12px !important;
  border-bottom: 1px solid #eaeaea !important;
  height: 38px !important;
  line-height: 38px !important;
}

/* 标题文本 */
.custom-header-modal .vxe-modal--title {
  font-size: 14px !important;
  font-weight: normal !important;
  color: #333 !important;
}

/* 工具栏样式 */
.custom-header-modal .vxe-modal--header .button-container {
  position: absolute !important;
  right: 10px !important;
  top: 5px !important;
  display: flex !important;
  gap: 8px !important;
}

/* 关闭按钮样式 */
.custom-header-modal .vxe-modal--close {
  position: absolute !important;
  right: 0 !important;
  top: 0 !important;
  font-size: 18px !important;
  visibility: hidden !important;
}

/* 图标按钮样式 */
.custom-header-modal .icon-button {
  background: none !important;
  border: none !important;
  padding: 4px 8px !important;
  cursor: pointer !important;
  color: #666 !important;
  font-size: 14px !important;
}

.custom-header-modal .icon-button:hover {
  color: #333 !important;
}

.custom-header-modal .close-btn:hover {
  color: #ff0000 !important;
}

/* 标题容器样式 */
.custom-header-modal .title-container {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  width: calc(100% - 120px) !important; /* 留出右侧按钮的空间 */
}

.custom-header-modal .title-container span {
  white-space: nowrap !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
  max-width: calc(100% - 40px) !important;
}

.custom-header-modal .sidebar-toggle {
  margin-left: 8px !important;
  padding: 4px !important;
}

/* 修改模态框内部内容区域 */
.vxe-modal--body {
  overflow: hidden !important;
  padding: 0 !important;
}
.vxe-modal--body-default {
  padding: 0 !important;
}

/* 调整聊天框在模态窗口中的样式 */
.vxe-modal--box .chat-window {
  height: 100% !important;
  border-radius: 0 !important;
  box-shadow: none !important;
}

/* 提高模态框内容区域的高度利用率 */
.vxe-modal--box .vxe-modal--body {
  height: calc(100% - 50px) !important;
  overflow: hidden !important;
  padding: 0 !important;
}

/* 调整聊天框在模态窗口中的样式 */
.vxe-modal--box .chat-window {
  height: 100% !important;
  border-radius: 0 !important;
  padding: 0 !important;
}

/* 特定聊天窗口模态框样式 */
.chat-window-modal {
  overflow: hidden !important;
}

.chat-window-modal .vxe-modal--body {
  overflow: hidden !important;
}

.chat-window-modal .chat-window {
  width: 100% !important;
  height: 100% !important;
  display: flex !important;
  flex-direction: column !important;
}

/* 确保聊天框内容正确显示 */
.chat-window-modal .chat-container {
  flex: 1 !important;
  height: 100% !important;
  overflow: hidden !important;
}

/* 小窗口中的聊天框自适应样式 */
.chat-window-modal .chat-main {
  height: 100% !important;
  display: flex !important;
  flex-direction: column !important;
}

/* 调整聊天头部在小窗口中的显示 */
.chat-window-modal .chat-header {
  flex-shrink: 0 !important;
  padding: 8px !important;
  font-size: 0.9em !important;
}

/* 调整聊天消息区域在小窗口中的显示 */
.chat-window-modal .chat-messages {
  flex: 1 !important;
  overflow-y: auto !important;
}

/* 调整头像大小 */
.chat-window-modal .chat-header img {
  width: 32px !important;
  height: 32px !important;
}

/* 调整消息字体大小 */
.chat-window-modal .message {
  font-size: 0.9em !important;
}

/* 调整输入区域 */
.chat-window-modal .chat-input-area {
  padding: 8px !important;
}

/* 确保按钮和图标适合小窗口 */
.chat-window-modal button {
  padding: 4px 8px !important;
}

/* 优化滚动条 */
.chat-window-modal ::-webkit-scrollbar {
  width: 6px !important;
}

.chat-window-modal ::-webkit-scrollbar-thumb {
  background-color: rgba(0, 0, 0, 0.2) !important;
  border-radius: 3px !important;
}

/* 特定样式用于小窗口中的ChatBox */
.mini-chat-box {
  font-size: 0.9em !important;
}

.mini-chat-box .chat-window {
  border-radius: 0 !important;
  box-shadow: none !important;
}

.mini-chat-box .chat-messages {
  block-size: auto !important;
  flex: 1 !important;
}

.mini-chat-box .chat-input-area {
  min-height: auto !important;
}

.mini-chat-box .message-content {
  max-width: 80% !important;
}

/* 确保小窗口中的消息有合适的大小 */
.mini-chat-box .message-image img,
.mini-chat-box .message-video video {
  max-width: 200px !important;
  max-height: 150px !important;
}

/* 在小窗中减小一些装饰元素的尺寸 */
.mini-chat-box .chat-actions button,
.mini-chat-box .file-actions button {
  width: 28px !important;
  height: 28px !important;
}

/* 确保VxeUI的最大化/缩放按钮可见 */
.vxe-modal--header .vxe-modal--zoom {
  display: none !important; /* 隐藏默认按钮 */
}

/* 控制按钮悬停效果 */
.custom-header-modal .icon-button.minimize-btn:hover,
.custom-header-modal .icon-button.maximize-btn:hover {
  color: #1890ff !important;
}

/* 当窗口最小化时，隐藏内容部分 */
.minimized-modal .vxe-modal--body {
  display: none !important;
}

.minimized-modal .vxe-modal--box {
  height: 40px !important;
  transition: height 0.3s ease-in-out !important;
}

/* 普通模态框的过渡效果 */
.vxe-modal--box {
  transition: height 0.3s ease-in-out !important;
}
</style>
