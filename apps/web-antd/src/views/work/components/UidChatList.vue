<template>
  <div class="contact-list-box flex h-full w-full flex-col overflow-x-hidden">
    <!--    style="background-image: url(&quot;/assets/chatbg.DT48QGfO.png&quot;); background-size: cover; background-position: center center; background-repeat: repeat;"-->

    <!--auto-resize sync-resize-->
    <div class="w-full">
      <!-- 搜索和操作按钮 -->
      <filter-menu
        :filter-options="filterOptions"
        @change="handleFilterChange"
      />
      <Row>
        <Col :span="24">
          <div
            class="flex h-[41px] items-center justify-between bg-[#F7F8FA] px-[8px] text-base font-semibold text-stone-500"
          >
            <span class="text-sm text-stone-400">
              <!-- <span>{{
                `会话总数:${filteredChats?.length} 总未读数:${chatWindowStore.totalUnreadCount} `
              }}</span> -->
<!--               <span class="size-[14px] text-[#999999FF]">{{-->
<!--                   `会话总数:${filteredChats?.length} 总未读数:${chatWindowStore.totalUnreadCount}`-->
<!--                 }}</span>-->
              <span class="size-[14px] text-[#999999FF]">{{
                `会话总数:${filteredChats?.length} 总未读数:${chatWindowStore.totalUnreadCount} 异常:${chatStore.getTotalStatusCount.abnormal}`
              }}</span>
            </span>
            <Tooltip title="刷新" color="green">
              <span
                class="icon-[material-symbols--refresh] cursor-pointer"
                style="width: 1.2em; height: 1.2em"
                @click="chatWindowStore.initChatList(chatStore.getAccountUids)"
              ></span>
            </Tooltip>
          </div>
        </Col>
      </Row>
      <!-- <Row :gutter="4" class="mt-2">
        <Col :span="16">
          <Checkbox v-model:checked="unRead">只看未读消息</Checkbox>
        </Col>
      </Row> -->
    </div>
    <div class="mt-2 flex-1">
      <vxe-list
        @scroll="handleScroll"
        ref="chatsListRef"
        auto-resize
        height="100%"
        class=" "
        :loading="chatWindowStore.isLoading"
        :data="filteredChats"
        :scroll-y="{ enabled: true }"
      >
        <template #default="{ items }">
          <div
            v-for="(chatItem, chatIndex) in items"
            :key="chatItem.packedid"
            class="chat-card"
            :class="{
              'is-active':
                chatItem.packedid == chatWindowStore.selectedPackedid,
            }"
            @click="
              chatWindowStore.selectAndClearUnread(chatItem.packedid, false)
            "
          >
            <!--            selectedGroup=='unRead'?true:false-->

            <div class="chat-card-top">
              <div
                class="avatar-wrapper"
                @click.stop="chatWindowStore.editUserProfilePicture(chatItem)"
              >
                <ContactAvatar
                  :uid="chatItem.uid"
                  :contactId="chatItem.contactId"
                  :alt="chatItem.name"
                />
              </div>
              <div class="content-section">
                <div class="user-info">
                  <div class="name-wrap">
                    <span class="username">
                      <ContactDisplay
                        :uid="chatItem.uid"
                        :contactId="chatItem.contactId"
                        :contactPushName="chatItem.contactPushName"
                      />
                    </span>
                    <span class="color-[#999999FF] font-noraml text-[12px]">
                      {{ chatItem.tss }}
                    </span>
                  </div>
                  <div class="user-ids">
                    <span
                      class="el-only-child__content el-tooltip__trigger el-tooltip__trigger"
                      >坐席：{{ chatItem.uid }}

                      {{
                        chatWindowStore.getUidInfo(chatItem.uid)?.nickName
                          ? `(${chatWindowStore.getUidInfo(chatItem.uid)?.nickName})`
                          : ''
                      }}
                    </span>
                  </div>
                </div>
                <div class="message-preview-wrap">
                  <div class="message-preview">
                    <template v-if="chatItem.payload.type === MessageType.TEXT">
                      <p>
                        {{
                          chatItem.payload.context.trtext
                            ? chatItem.payload.context.trtext
                            : chatItem.payload.context.text
                        }}
                      </p>
                    </template>

                    <template
                      v-else-if="chatItem.msgType === MessageType.IMAGE"
                    >
                      <p>图文消息</p>
                    </template>

                    <template
                      v-else-if="chatItem.msgType === MessageType.VOICE"
                    >
                      <p>音频文件</p>
                    </template>

                    <template
                      v-else-if="chatItem.msgType === MessageType.VIDEO"
                    >
                      <p>视频文件</p>
                    </template>

                    <template v-else-if="chatItem.msgType === MessageType.LINK">
                      <p>超链接</p>
                    </template>

                    <template
                      v-else-if="chatItem.msgType === MessageType.IMAGE_LINK"
                    >
                      <p>图文超链</p>
                    </template>
                    <template
                      v-else-if="chatItem.msgType === MessageType.BUSINESS_LINK"
                    >
                      <p>商户超链</p>
                    </template>

                    <template v-else-if="chatItem.msgType === MessageType.CARD">
                      <p>名片</p>
                    </template>

                    <!-- 音视频通话记录 -->
                    <template
                      v-else-if="
                        [
                          MessageType.VOICE_CALL,
                          MessageType.VIDEO_CALL,
                        ].includes(chatItem.msgType)
                      "
                    >
                      <div class="call-record">
                        <span class="call-type"> 音视频通话记录 </span>
                        <!--                        <span class="call-duration" v-if="chatItem.payload.context.duration">-->
                        <!--                    时长: {{ formatDuration(chatItem.payload.context.duration) }}-->
                        <!--                  </span>-->
                      </div>
                    </template>
                  </div>
                  <div class="badge" v-if="chatItem.unRead > 0">
                    <Badge size="small" :count="chatItem.unRead" />
                  </div>
                </div>
                <div class="mt-2 flex w-full justify-between">
                  <!--                <span style="font-size: 14px">单聊</span>-->
                  <!--                <span style="font-size: 14px">单聊</span>-->
                  <!--                              <Tag color="pink">pink</Tag>-->
                  <!--                              <Tag color="red">red</Tag>-->
                  <div class="align--center flex">
                    <Tag color="orange" v-if="chatItem.isChat">群聊</Tag>
                    <Tag color="green" v-if="!chatItem.isChat">单聊</Tag>
                    <Tag color="cyan">被动聊天</Tag>
                    <!--                <Tag color="error"  v-if="!chatItem.isChat">账号异常</Tag>-->

                    <!--                <template v-if="chatItem.uidInfo.state== 0">-->
                    <!--                  <Tag color="success" v-if="chatItem.uidInfo.online==100">坐席在线</Tag>-->
                    <!--                  <Tag color="warning" v-if="chatItem.uidInfo.online==0">离线</Tag>-->
                    <!--                </template>-->
                    <!--                <template v-if="chatItem.uidInfo.state!= 0">-->
                    <!--                  <Tag color="error" v-if="chatItem.uidInfo.state==100">封号</Tag>-->
                    <!--                  <Tag color="error" v-if="chatItem.uidInfo.state==-1">异常</Tag>-->
                    <!--                </template>-->

                    <Tag
                      color="error"
                      size="small"
                      v-if="
                        chatWindowStore.getUidInfoState(chatItem.uid) == '异常'
                      "
                      >异常</Tag
                    >
                    <Tag
                      color="warning"
                      size="small"
                      v-if="
                        chatWindowStore.getUidInfoState(chatItem.uid) == '离线'
                      "
                      >离线</Tag
                    >
                    <Tag
                      size="small"
                      color="success"
                      v-if="
                        chatWindowStore.getUidInfoState(chatItem.uid) == '在线'
                      "
                      >坐席在线</Tag
                    >

                    <Tag
                      size="small"
                      color="error"
                      v-if="
                        chatWindowStore.getContactMode(
                          chatItem.uid,
                          chatItem.contactId,
                        ) == '拉黑'
                      "
                      >拉黑</Tag
                    >
                    <Tag
                      size="small"
                      color="warning"
                      v-if="
                        chatWindowStore.getContactMode(
                          chatItem.uid,
                          chatItem.contactId,
                        ) == '临时会话'
                      "
                      >临时会话</Tag
                    >
                    <Tag
                      color="success"
                      v-if="
                        chatWindowStore.getContactMode(
                          chatItem.uid,
                          chatItem.contactId,
                        ) == '联系人'
                      "
                      >联系人</Tag
                    >
                    <Tag
                      color="success"
                      v-if="
                        chatWindowStore.getContactMode(
                          chatItem.uid,
                          chatItem.contactId,
                        ) == '通讯录好友'
                      "
                      >通讯录好友</Tag
                    >
                    <!--                <Tag color="blue">blue</Tag>-->
                    <!--                <Tag color="purple">purple</Tag>-->
                  </div>
                  <Tooltip title="继承聊天">
                    <img
                      @click.stop="handleTransChatModal(chatItem)"
                      src="./assets/inherit.png"
                      class="h-[10px] w-[15px]"
                    />
                  </Tooltip>
                  <!-- <Button
                    v-if="!chatItem.isChat"
                    size="small"
                    @click.stop="handleTransChatModal(chatItem)"
                    type="primary"
                    class="items-center"
                  >
                    <span
                      class="icon-[material-symbols--sync-alt] mr-1 text-sm"
                    ></span>
                    继承聊天
                  </Button> -->
                </div>
              </div>
            </div>
          </div>
        </template>
      </vxe-list>
    </div>
    <TransChatModal />
  </div>
</template>

<script lang="ts" setup>
import ContactAvatar from './ContactAvatar.vue';
import ContactDisplay from './components/ContactDisplay.vue';
import transChatModal from '#/views/work/components/components/TransChatModal.vue';
import { useChatStore } from '#/store/chat';
const chatStore = useChatStore();
import {
  Checkbox,
  Form,
  FormItem,
  Tag,
  Radio,
  Input,
  Badge,
  DropdownButton,
  Row,
  Col,
  MenuItem,
  Menu,
  Button,
  message,
  Select,
  Tooltip,
  Image,
  Dropdown,
} from 'ant-design-vue';
import { computed, ref, onMounted, nextTick, watch, defineExpose } from 'vue';
import { VxeList } from 'vxe-pc-ui';
import { MessageType, useChatWindowStore } from '#/store/chatWindow';
import { $t } from '@vben/locales';
import { useVbenModal } from '@vben/common-ui';
import addFriendGroupModal from '#/views/work/components/components/AddFriendGroupModal.vue';
import { DownOutlined, UpOutlined } from '@ant-design/icons-vue';
import filterMenu from './components/filter-menu.vue';

const chatWindowStore = useChatWindowStore();
// 获取 vxe-list 实例
const chatsListRef = ref<any | null>(null);
// 处理滚动事件
const handleScroll = (e: { scrollTop: number }) => {
  //console.log("updateAccountsScrollTopDebounced", e.scrollTop)
  chatWindowStore.updateChatListScrollTopDebounced(e.scrollTop);
};

const [TransChatModal, transChatModalApi] = useVbenModal({
  connectedComponent: transChatModal,
});
async function handleTransChatModal(record: SysUser) {
  // // let selectContansId= chatStore.getSelectedContacts;
  // const contactsIds = chatStore.getSelectedContacts.map(account => account.id);
  // //console.log("selectContansId",contactsIds)
  transChatModalApi.setData(record);
  transChatModalApi.open();
}

//不能靠监听分组变化 因为还没show出来 监听分组变化，恢复滚动位置
const scrollChange = async () => {
  //console.log(" chatWindowStore?.chatListScrollTop", chatWindowStore?.chatListScrollTop);
  await nextTick();
  if (chatsListRef) {
    setTimeout(() => {
      chatsListRef.value.scrollTo(0, chatWindowStore?.chatListScrollTop || 0);
    }, 100);
  }
};

const unRead = ref(false);

// 筛选器数据
const filterData = ref({});
// 筛选器选项
const filterOptions = [
  {
    label: '手机号/最近消息/联系人',
    value: 'keyWord',
    isSearch: true,
  },
  {
    label: '客户回复次数分组',
    value: 'replyGroup',
    options: [
      { label: '客户未回', value: 'reply0' },
      { label: '一回会话', value: 'reply1' },
      { label: '二回会话', value: 'reply2' },
      { label: '三回会话', value: 'reply3' },
      { label: '四回会话', value: 'reply4' },
      { label: '五回会话', value: 'reply5' },
      { label: '五回以上', value: 'reply6' },
    ],
  },
  {
    label: '聊天类型',
    value: 'selectedGroup',
    options: [
      { label: '单聊', value: 'uid' },
      { label: '群聊', value: 'chatId' },
    ],
  },
  {
    label: '待回复分组',
    value: 'waitGroup',
    options: [{ label: '待回复', value: 'wait' },{ label: 'Ai中断回复', value: 'isOpenAi' }],
  },
  {
    label: '未读分组',
    value: 'unRead',
    options: [
      { label: '未读会话', value:true},
    ],
  },
];
// 筛选器选项改变
const handleFilterChange = (value) => {
  filterData.value = {
    ...value,
  };
};

// 使用 getter 时传入参数
const filteredChats = computed(() => {
  const object = {
    keyword: filterData.value.keyWord,
    selectedGroup: filterData.value.selectedGroup,
    replyGroup: filterData.value.replyGroup,
    waitGroup: filterData.value.waitGroup,
    unRead: filterData.value.unRead,
  };

  return chatWindowStore.getShowChatList(object);
});

// 暴露方法和属性给父组件
defineExpose({
  scrollChange,
});
</script>

<style lang="scss" scoped>
.chat-card:hover {
  /* border: 3px solid #000; */
  /* border-radius: 16px; */
  background: rgb(246, 253, 248);
}

.chat-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: start;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: start;
  /* border: 3px solid #e9edf1; */
  /* border-radius: 16px; */
  background: #fff;
  /* box-shadow: 0 5px 0 0 #fff; */
  cursor: pointer;
  cursor: pointer;
  //inline-size: 100%;
  width: calc(100% - 8px);
  /* 总宽度减去两边各20px */
  padding-block: 10px;
  padding-inline: 15px;

  .chat-card-top {
    display: flex;
    /* border-block-end: 1px solid #e9edf1; */
    gap: 13px;
    inline-size: 100%;

    .avatar-wrapper {
      position: relative;
      block-size: 40px;
      inline-size: 40px;

      img {
        height: 100%;
        width: 100%;
        border-radius: 100%;
      }

      .status-dot {
        position: absolute;
        border: 2px solid #fff;
        border-radius: 50%;
        background: #ccc;
        block-size: 11px;
        inline-size: 11px;
        inset-block-end: -2px;
        inset-inline-end: -2px;
      }

      .badge {
        position: absolute;
        border-radius: 9px;
        background: #f56c6c;
        block-size: 18px;
        color: #fff;
        font-size: 12px;
        inset-block-start: -6px;
        inset-inline-end: -6px;
        line-height: 18px;
        min-inline-size: 18px;
        padding-block: 0;
        padding-inline: 5px;
        text-align: center;
      }
    }

    .content-section {
      flex: 1;
      min-inline-size: 0;

      .name-wrap {
        display: flex;
        align-items: center;
        justify-content: space-between;

        .username {
          font-size: 13px;
          font-weight: 500;
          margin-block-end: 4px;

          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 1;
          /* 设置最多显示行数 */
          overflow: hidden;
        }
      }

      .user-ids {
        display: flex;
        color: #7a8a9d;
        font-size: 12px;
        gap: 5px;
        margin-block-end: 4px;
      }
    }

    .message-preview-wrap {
      display: flex;
      align-items: center;
      justify-content: space-between;

      .message-preview {
        overflow: hidden;
        color: #7a8a9d;
        font-size: 12px;
        /* margin-block-end: 8px; */
        max-inline-size: 200px;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .time {
        color: #999999ff;
        font-size: 12px;
        inline-size: 45px;
        text-align: end;
        display: inline-block;
      }
    }
  }
}

.chat-card.is-active {
  /* border: 2px solid #000; */
  background: #e9ffefff;
  /* box-shadow: 0 3px #000; */
}

//.scroll-container {
//  overflow-y: auto;
//  scroll-behavior: smooth;
//}
.header {
  background: url('/wsBg.png') center/cover repeat;
  width: 100%;
  height: 180px;
  background-size: 60%;
  background-color: #e5ddd5f2;
  color: #7a8a9d;
  padding-block: 30px;
  padding-inline: 0;
  border-radius: 12px;
  display: flex;
  justify-content: center;
  align-items: center;

  .header-desc {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }
}

.contact-list {
  //padding-block: 8px;
  padding-inline: 0;
  //margin: 20px 0px;

  .contact-item {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: start;
    justify-content: space-between;
    border: 2px solid #e9edf1;
    border-radius: 16px;
    box-shadow: 0 5px #fff;
    cursor: pointer;
    gap: 13px;
    inline-size: 100%;
    margin-block-end: 8px;
    padding-block: 10px;
    padding-inline: 15px;
    transform: translateY(-2px);
    transition: all 0.3s ease;
    height: 80px;
    margin: 12px 0px;

    .chat-card-top {
      display: flex;
      gap: 13px;
      inline-size: 100%;
      border-bottom: 1px solid #f0f0f0;
      padding-bottom: 8px;

      .contact-info {
        display: flex;
        flex: 1;
        align-items: center;
        gap: 8px;

        .avatar-wrapper {
          position: relative;
          block-size: 40px;
          inline-size: 40px;

          img {
            height: 100%;
            width: 100%;
            border-radius: 100%;
          }

          .status-dot {
            position: absolute;
            border: 2px solid #fff;
            border-radius: 50%;
            background: #d9d9d9;
            block-size: 12px;
            inline-size: 12px;
            inset-block-end: -2px;
            inset-inline-end: -2px;
          }

          .online {
            background: #52c41a !important;
          }
        }

        .details {
          display: flex;
          flex-direction: column;
          font-weight: 500;

          .id-line {
            display: flex;
            align-items: center;
            gap: 1px;
          }
        }
      }

      .contact-actions-right {
        text-align: center;
        display: flex;
        justify-content: center;
        display: flex;
        justify-content: center;
        align-items: center;

        svg {
          display: inline;
        }

        svg:hover path {
          fill: hsl(var(--primary));
        }

        .add-chat-btn {
          border-radius: 15px;
          background: #000;
          block-size: 32px;
          inline-size: 40px !important;
        }

        .add-chat-btn:hover {
          //background: hsl(var(--primary) / 15%);

          //background-color: hsl(var(--primary) / 15%)!important;
          box-shadow: 0 2px 4px hsl(var(--primary));
          background: hsl(var(--primary) / 15%);
          color: hsl(var(--primary));

          svg:hover path {
            fill: hsl(var(--primary));
          }
        }
      }
    }
  }

  .contact-item.is-active {
    border: 2px solid #000;
    background: #fff;
    box-shadow: 0 2px #000;
  }

  .contact-item:hover {
    border: 2px solid #000;
    background: #fff;
    //box-shadow: 0 1px #000;
  }

  .online {
  }
}

.search-bar {
  display: flex;
  gap: 12px;
  align-items: center;
  padding: 12px;
}

.search-input {
  flex: 1;
  min-width: 200px;
}

.group-filter {
  width: 150px;
}

.stats-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
  color: #666;
}

//.my-list {
//  border: 1px solid #e8eaec;
//}
//.my-list .my-list-item {
//  height: 28px;
//  padding-left: 15px;
//}
</style>
<style lang="scss" scoped>
$namespace: vben;

@mixin menu-item-active {
  color: var(--menu-item-active-color);
  text-decoration: none;
  cursor: pointer;
  background: var(--menu-item-active-background-color) !important;
}

.accounts-list {
  //flex: 1;
  //overflow-y: hidden;
  //height: calc(100vh - 40px); // 减去上下各20px的总和
}

.account-item {
  display: flex;
  align-items: center;
  padding: 10px 15px;
  cursor: pointer;
  transition: background-color 0.2s;
  font-weight: 500;
}

.account-item:hover {
  background: #f5f5f5;
  border-radius: calc(var(--radius) - 2px);
}

.account-item.active {
  background: hsl(var(--primary) / 15%);
  color: hsl(var(--primary));
  font-weight: 500;
  border-radius: calc(var(--radius) - 2px);
}

.account-item img {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  margin-right: 10px;
}

.account-info {
  flex: 1;
  min-width: 0;
}

.account-info h3 {
  margin: 0 0 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.account-info p {
  margin: 0;
  display: flex;
  align-items: center;
}

.status {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 4px;
}

.status.online {
  background: #4caf50;
}

.status.offline {
  background: #9e9e9e;
}

.unread-badge {
  position: absolute;
  top: -5px;
  right: 5px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  background: #ff4444;
  color: white;
  border-radius: 9px;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

// 自定义滚动条样式
//:deep(.accounts-list) {
//  &::-webkit-scrollbar {
//    width: 6px;
//  }
//
//  &::-webkit-scrollbar-track {
//    background: #f1f1f1;
//    border-radius: 3px;
//  }
//
//  &::-webkit-scrollbar-thumb {
//    background: #c1c1c1;
//    border-radius: 3px;
//
//    &:hover {
//      background: #a8a8a8;
//    }
//  }
//}
//
// 自定义滚动条样式
:deep(.vxe-list--virtual-wrapper) {
  /* overflow: hidden; */
  /* width: calc(100% - 40px); */
  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 3px;
  }

  &::-webkit-scrollbar-thumb {
    background: #c1c1c1;
    border-radius: 3px;

    &:hover {
      background: #a8a8a8;
    }
  }
}

.filter-menu {
  .filter-menu-modal {
    width: 100%;
    z-index: 99;
    background: #ffffff;
    box-shadow: 0px 3px 6px 1px rgba(0, 0, 0, 0.16);
    border-radius: 5px 5px 5px 5px;
    position: absolute;
    left: 0;
    top: 32px;
    padding: 16px 16px 24px;
    color: #333333;
    display: flex;
    flex-direction: column;
    gap: 24px;

    .show-box {
      .show-box-label {
        margin-bottom: 12px;
      }

      .show-box-content {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px 15px;

        span {
          line-height: 28px;
          text-align: center;
          border-radius: 5px;
          background: #f1f4f9;
          user-select: none;
          cursor: pointer;

          &.active {
            background: #25d466;
            color: #ffffff;
          }

          &:hover {
            background: #25d466;
            color: #ffffff;
          }
        }
      }
    }
  }
}

:deep(.vxe-list--virtual-wrapper):hover {
  overflow-y: overlay;
}
</style>
