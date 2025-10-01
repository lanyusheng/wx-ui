<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from 'vue';

import { Page } from '@vben/common-ui';

import { TabPane, Tabs } from 'ant-design-vue';
// import { Icon } from '@iconify/vue';
import { storeToRefs } from 'pinia';

import { useChatStore } from '#/store/chat';
import { useChatWindowStore } from '#/store/chatWindow';
import ChatBox from '#/views/work/components/ChatBox.vue';
import SingleWin from '#/views/work/components/SingleWin.vue';
import UidChatList from '#/views/work/components/UidChatList.vue';
import UidFriendList from '#/views/work/components/UidFriendList.vue';
import UidList from '#/views/work/components/UidList.vue';
// import ChatList from "#/views/work/components/ChatList.vue";
import ChatList from '#/components/ChatList.vue';
const activeKey = ref('UidChatList');
// 获取 vxe-list 实例
const uidListRef = ref<any | null>(null);
const uidChatListRef = ref<any | null>(null);
const uidFriendListRef = ref<any | null>(null);
const UidFriendGroupListRef = ref<any | null>(null);

const chatStore = useChatStore();
const chatWindowStore = useChatWindowStore();
const { selectedChat } = storeToRefs(chatWindowStore);
// 使用 storeToRefs 保持响应性
// const { selectedChat, chatList } = storeToRefs(chatStore)

const showCall = ref(true);
const isVideoCall = ref(false);
const callerInfo = ref({
  name: '张三',
  avatar: '/avatar.png',
});

const handleAcceptCall = () => {
  showCall.value = false;
  // 处理接听逻辑
};

const handleDeclineCall = () => {
  showCall.value = false;
  // 处理拒绝逻辑
};

const settingList = [
  {
    component: 'UidList',
    key: 'UidList',
    name: '账号',
  },
  {
    component: 'UidChatList',
    key: 'UidChatList',
    name: '会话',
  },
  {
    component: 'UidContactList',
    key: 'UidContactList',
    name: '联系人',
  },
  {
    component: 'UidFriendGroupList',
    key: 'UidFriendGroupList',
    name: '联系人分组',
  },

  {
    component: 'UidMessageList',
    key: 'UidMessageList',
    name: '设置',
  },
];

// 页面初始化
onMounted(async () => {
  try {
    // 初始化uid账号
    await chatStore.initUidList();

    await chatStore.initializeContacts();

    // 初始化聊天窗口会话列表
    await chatWindowStore.initChatList(chatStore.getAccountUids);

    // // 监听会话切换
    // watchChatChange()
  } catch (error) {
    console.error('初始化失败:', error);
  }
});

// 监听会话切换
const watchChatChange = () => {
  watch(
    () => selectedChat.value,
    async (newChat, oldChat) => {
      if (!newChat) return;

      // 如果有旧会话，保存其滚动位置
      if (oldChat) {
        const messagesContainer = document.querySelector('.chat-messages');
        if (messagesContainer) {
          chatWindowStore.updateScrollPosition(
            'messages',
            messagesContainer.scrollTop,
          );
        }
      }

      // 切换聊天窗口的会话
      await chatWindowStore.selectChat(newChat.chatId);

      // 重置未读消息数
      if (newChat.unread > 0) {
        chatStore.updateChatProperty(newChat.chatId, 'unread', 0);
      }
    },
  );
};

// 切换会话
const handleChatSelect = async (chatId: string) => {
  try {
    // 选中会话并清理未读
    await chatWindowStore.selectAndClearUnread(chatId);
  } catch (error) {
    console.error('切换会话失败:', error);
  }
};

const tabsChange = async (val) => {
  await nextTick();
  if (val == 'UidList') {
    // console.log("tabsChange",val)
    uidListRef.value.scrollChange();
    return;
  }
  if (val == 'UidChatList') {
    // console.log("tabsChange",val)
    uidChatListRef.value.scrollChange();
    return;
  }
  if (val == 'UidContactList') {
    // console.log("tabsChange",val)
    uidFriendListRef.value.scrollChange();
    return;
  }

  if (val == 'UidFriendGroupList') {
    // console.log("tabsChange",val)
    UidFriendGroupListRef.value.scrollChange();
  }

  //
};

// 处理消息滚动
const handleMessagesScroll = (event: Event) => {
  chatWindowStore.handleMessagesScroll(event);
};
</script>

<template>
  <Page auto-content-height content-class="chat-view2">
    <div
      style="
        background-color: #f7f8fa !important;
        /* background-image: url(/wsBg.png) !important; */
        background-repeat: repeat;
      "
      class="flex h-full w-full rounded-[var(&#45;&#45;radius)]"
    >
      <!--      <div class="chat-view p-4 rounded-[var(&#45;&#45;radius)]"  >-->
      <div
        class="flex h-full"
        style="
          width: 400px;
          border-radius: 12px;
          background: white;
          /* padding: 16px; */
        "
      >
        <div class="h-full w-full">
          <Tabs
            class="h-full w-full"
            :tab-bar-style="{ height: '42px', marginBottom: 0 }"
            v-model:active-key="activeKey"
            @change="tabsChange"
          >
            <TabPane
              class="h-full w-full overflow-hidden"
              key="UidChatList"
              tab="会话"
            >
              <UidChatList
                ref="uidChatListRef"
                @select-chat="handleChatSelect"
              />
              <!--              <ChatList></ChatList>-->
            </TabPane>

            <TabPane
              class="h-full w-full overflow-hidden"
              key="UidList"
              tab="账号"
            >
              <UidList ref="uidListRef" />
            </TabPane>

            <TabPane class="h-full w-full" key="UidContactList" tab="联系人">
              <!--              <uid-contact-list  />-->

              <!--              UidFriendList-->
              <UidFriendList ref="uidFriendListRef" />
            </TabPane>

            <!--            <TabPane  class="w-full h-full" key="UidFriendGroupList" tab="联系人分组">-->
            <!--              <uid-friend-group-list ref="UidFriendGroupListRef" />-->
            <!--            </TabPane>-->

            <!--            <TabPane  class="w-full h-full" key="UidMessageList" tab="设置">-->
            <!--              <uid-message-list  />-->
            <!--            </TabPane>-->
          </Tabs>
        </div>
      </div>

      <div v-if="chatWindowStore.selectedChat" class="flex-1">
        <ChatBox
          :chat="chatWindowStore.selectedChat"
          @scroll="handleMessagesScroll"
        />
        <SingleWin
          v-for="singleChat in chatWindowStore.getSingleChatList()"
          :chat="singleChat"
          style="display: none"
        />
      </div>
      <div
        v-else
        class="flex h-full w-full flex-1 border-spacing-1 items-center justify-center text-gray-400"
      >
        请选择一个会话
      </div>

      <!--      <uid-group-list />-->
      <!--      <uid-list />-->
      <!--      <uid-contact-list />-->
      <!--      <uid-chat-list />-->
      <!--      <uid-message-list />-->
      <!--      <account-list />-->
      <!--      <chat-list />-->
      <!--      <chat-window-->
      <!--        v-if="selectedChat"-->
      <!--        :chat-id="selectedChat.id"-->
      <!--      />-->
      <!--    <div v-else class="no-chat-selected">-->
      <!--      请选择一个会话-->
      <!--    </div>-->
    </div>
    <!--    <CallModal-->
    <!--      :visible="showCall"-->
    <!--      :is-video="isVideoCall"-->
    <!--      :caller="callerInfo"-->
    <!--      @accept="handleAcceptCall"-->
    <!--      @decline="handleDeclineCall"-->
    <!--    />-->
  </Page>
</template>
<!--<style lang="scss" scoped>-->
<!--:deep(#app, body, html) {-->
<!--  overflow: hidden !important;-->
<!--  /* scrollbar-gutter: stable; */-->
<!--}-->
<!--</style>-->

<style>
#app,
body,
html {
  overflow: hidden !important;
}
</style>
<style lang="scss">
.ant-tabs-content-top {
  height: 100% !important;
  overflow: auto !important;

  .contact-list {
    flex: 1;
  }

  //.vxe-list--virtual-wrapper{
  //  height: 100%!important;
  //}
}

.contact-list-box {
  //overflow-y: hidden;
  overflow-y: auto;

  &::-webkit-scrollbar {
    width: 0;
    height: 0;
  }

  -ms-overflow-style: none;
  scrollbar-width: none;
}

.contact-list-box::-webkit-scrollbar {
  //overflow-y: hidden;
  width: 0;
  height: 0;
  -ms-overflow-style: none;
  scrollbar-width: none;
}

//.contact-list-box {
//  height: 100%;
//  overflow-y: auto;
//
//  // 基础滚动条样式
//  &::-webkit-scrollbar {
//    width: 6px;
//    height: 6px;
//    background-color: transparent;
//  }
//
//  // 轨道样式
//  &::-webkit-scrollbar-track {
//    background-color: rgba(0, 0, 0, 0.02);
//    border-radius: 4px;
//    margin: 2px 0;  // 轨道与边界的间距
//  }
//
//  // 滑块样式
//  &::-webkit-scrollbar-thumb {
//    background-color: rgba(144, 147, 153, 0.3);
//    border-radius: 4px;
//    transition: background-color 0.3s;
//
//    // 悬停效果
//    &:hover {
//      background-color: rgba(144, 147, 153, 0.5);
//    }
//
//    // 激活效果
//    &:active {
//      background-color: rgba(144, 147, 153, 0.7);
//    }
//  }
//
//  // 滚动条角落
//  &::-webkit-scrollbar-corner {
//    background-color: transparent;
//  }
//
//  // Firefox 样式
//  scrollbar-width: thin;
//  scrollbar-color: rgba(144, 147, 153, 0.3) transparent;
//
//  // 暗色主题
//  @media (prefers-color-scheme: dark) {
//    &::-webkit-scrollbar-thumb {
//      background-color: rgba(255, 255, 255, 0.2);
//
//      &:hover {
//        background-color: rgba(255, 255, 255, 0.3);
//      }
//
//      &:active {
//        background-color: rgba(255, 255, 255, 0.4);
//      }
//    }
//  }
//}
//.contact-list{
//  overflow-y: auto !important;
//}
</style>
<style lang="scss" scoped>
.chat-view2 {
  height: 100vh;
  /* 或固定高度 */
  display: flex;
  flex-direction: column;
  overflow: hidden !important;

  :deep(
    :where(.css-dev-only-do-not-override-1krqlr6).ant-tabs .ant-tabs-tabpane
  ) {
    overflow: auto !important;
  }

  :deep(.ant-tabs-content-top) {
    //height: 100%!important;
    overflow: auto !important;
  }
}

.chat-view {
  flex: 1;
  display: flex;
  //防止左右两边滚动
  overflow: hidden !important;
  background: white;
  height: 90vh;
  //border-radius: ;
}

.no-chat-selected {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #666;
  font-size: 16px;
}

:deep(.ant-tabs-nav-list) {
  width: 100%;
  display: flex;
  justify-content: space-around;
}
</style>
