<script lang="ts" setup>
import {
  computed,
  defineExpose,
  nextTick,
  onMounted,
  onUnmounted,
  ref,
} from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { LockKeyhole } from '@vben/icons';

import {
  Button,
  Checkbox,
  Col,
  Dropdown,
  Input,
  Menu,
  MenuItem,
  message,
  Popconfirm,
  Popover,
  Row,
  Select,
  Tag,
  Tooltip,
} from 'ant-design-vue';
import { debounce } from 'lodash-es';
import { VxeList } from 'vxe-pc-ui';

import { batchSetGroup, blackedContacts } from '#/api';
import { useChatStore } from '#/store/chat';
import { useChatWindowStore } from '#/store/chatWindow';
import addFriendGroupModal from '#/views/work/components/components/AddFriendGroupModal.vue';

import addFriendModal from './components/AddFriendModal.vue';
import filterMenu from './components/filter-menu.vue';
// 监听选中状态变化
// watch(() => chatStore.selectedIds, () => {
//   isAllChecked.value = filteredChats.value.length > 0 &&
//     filteredChats.value.every(contact => contact.checked);
// }, { deep: true });
import UpdateUidInfo from './UpdateUidInfo.vue';
const chatWindowStore = useChatWindowStore();

const statusOptions: StatusOption[] = [
  { label: '在线', value: 'online' },
  { label: '离线', value: 'offline' },
  { label: '异常', value: 'abnormal' },
  { label: '封号', value: 'blocked' },
];

const chatStore = useChatStore();
const accountsListRef = ref<any | null>(null);

const filterGroupOption = (input: string, option: any) => {
  return option.groupName.toLowerCase().includes(input.toLowerCase());
};

// 筛选器数据
const filterData = ref({});
// 筛选器选项
const filterOptions = [
  {
    label: '手机号/联系人分组名称',
    value: 'keyWord',
    isSearch: true,
  },
  {
    label: '账号状态',
    value: 'selectedStatus',
    options: [
      { label: '在线', value: 'online' },
      { label: '离线', value: 'offline' },
      { label: '异常', value: 'abnormal' },
      { label: '封号', value: 'blocked' },
    ],
  },
  {
    label: '账号分组',
    value: 'groupId',
    options: chatStore.UidGroupList.map((group) => ({
      label: group.groupName,
      value: group.groupId,
    })),
  },
];
// 筛选器选项改变
const handleFilterChange = (value) => {
  filterData.value = {
    ...value,
  };
};

// 使用 getter 时传入参数
const filteredUids = computed(() => {
  return chatStore.getSortedAccountList(
    filterData.value.keyWord,
    filterData.value.groupId,
    filterData.value.selectedStatus,
  );
});
// 拉黑
const handleBlackedContacts = async (row) => {
  try {
    await blackedContacts({
      uid: row.baseUserId,
      payload: {
        of: row.contactId,
      },
    });
    chatStore.initializeContacts();
  } catch {}
};

const [AddFriendModal, addFriendModalApi] = useVbenModal({
  connectedComponent: addFriendModal,
});

function handleAddFriend(record: SysUser) {
  addFriendModalApi.setData({ id: record.uid, ...record });
  addFriendModalApi.open();
}

const [AddFriendGroupModal, addFriendGroupModalApi] = useVbenModal({
  connectedComponent: addFriendGroupModal,
});
async function handleAddFriendGroupModal(record: SysUser) {
  if (chatStore.getSelectedContacts.length === 0) {
    //
    message.error('请先选择联系人');
    return;
  }
  // let selectContansId= chatStore.getSelectedContacts;
  const contactsIds = chatStore.getSelectedContacts.map(
    (account) => account.id,
  );
  // console.log("selectContansId",contactsIds)
  addFriendGroupModalApi.setData({ ids: contactsIds });
  addFriendGroupModalApi.open();
}

async function handleRemoveFriendOutGroup(record: SysUser) {
  if (chatStore.getSelectedContacts.length === 0) {
    //
    message.error('请先选择联系人');
    return;
  }
  // let selectContansId= chatStore.getSelectedContacts;
  const contactsIds = chatStore.getSelectedContacts.map(
    (account) => account.id,
  );
  await batchSetGroup({
    ids: contactsIds,
    groupId: 0,
  });
  chatStore.initializeContacts();
}

// 选中状态计算
const selectedCount = computed(
  () => Object.values(chatStore.selectedIds).filter(Boolean).length,
);

// 过滤联系人列表

// 处理全选/取消全选
const handleCheckAll = (e: Event) => {
  chatStore.toggleSelectAll((e.target as HTMLInputElement).checked);
};

// 处理滚动事件
const handleScroll = debounce((e: { scrollTop: number }) => {
  chatStore.updateContactListScrollTopDebounced(e.scrollTop);
}, 100);

// 恢复滚动位置
const scrollChange = async () => {
  await nextTick();
  if (accountsListRef.value) {
    setTimeout(() => {
      accountsListRef.value.scrollTo(0, chatStore?.contactListScrollTop || 0);
    }, 100);
  }
};

const handleUpdateUidInfo = (uidItem, newInfo) => {
  const index = chatStore.UidList.findIndex((item) => item.uid === uidItem.uid);
  if (index !== -1) {
    chatStore.UidList[index] = newInfo;
  }
  chatStore.initUidList();
};

// 添加全局点击事件处理函数
const handleGlobalClick = (event: MouseEvent) => {
  // 检查是否点击了 Popover 内容或头像
  const isPopoverContent = (event.target as HTMLElement).closest(
    '.ant-popover',
  );
  const isAvatarClick = (event.target as HTMLElement).closest(
    '.avatar-wrapper',
  );

  // 如果既不是点击 Popover 内容也不是头像，则关闭所有 Popover
  if (!isPopoverContent && !isAvatarClick) {
    chatStore.UidList.forEach((uid: any) => {
      uid.showPopover = false;
    });
  }
};

// 在组件挂载时添加全局点击事件监听
onMounted(() => {
  // 初始化 showPopover 属性
  chatStore.UidList.forEach((item: any) => {
    if (!item.hasOwnProperty('showPopover')) {
      item.showPopover = false;
    }
  });

  // 添加全局点击事件监听
  document.addEventListener('click', handleGlobalClick);
});

// 在组件卸载时移除全局点击事件监听
onUnmounted(() => {
  document.removeEventListener('click', handleGlobalClick);
});

const handlePopoverVisibility = (visible: boolean, item: any) => {
  const targetItem = chatStore.UidList.find((uid) => uid.uid === item.uid);
  if (!targetItem) return;

  if (visible) {
    // 关闭其他所有 Popover
    chatStore.UidList.forEach((uid: any) => {
      if (uid.uid !== item.uid) {
        uid.showPopover = false;
      }
    });
  }

  targetItem.showPopover = visible;
};

const handleAvatarClick = (item: any) => {
  const targetItem = chatStore.UidList.find((uid) => uid.uid === item.uid);
  if (!targetItem) return;

  // 切换当前项的 Popover 状态
  handlePopoverVisibility(!targetItem.showPopover, item);
};

defineExpose({ scrollChange });
</script>

<template>
  <div class="contact-list-box flex h-full w-full flex-col overflow-x-hidden">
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
              <span class="size-[14px] text-[#999999FF]">{{
                `共${chatStore.getTotalStatusCount.total}个 在线:${chatStore.getTotalStatusCount.online}
              离线:${chatStore.getTotalStatusCount.offline} 封号:${chatStore.getTotalStatusCount.blocked}
              异常:${chatStore.getTotalStatusCount.abnormal}`
              }}</span>
            </span>
            <Tooltip title="刷新" color="green">
              <span
                class="icon-[material-symbols--refresh] cursor-pointer"
                style="width: 1.2em; height: 1.2em"
                @click="chatStore.initUidList()"
              ></span>
            </Tooltip>
          </div>
        </Col>
      </Row>
    </div>

    <!-- 联系人列表 -->
    <!--    <div class=" flex-1 mt-2">-->
    <!--      123-->
    <!--    </div>-->
    <div class="mt-2 flex-1">
      <VxeList
        @scroll="handleScroll"
        ref="accountsListRef"
        auto-resize
        height="100%"
        :loading="chatStore.isLoading"
        :data="filteredUids"
        :scroll-y="{ enabled: true }"
      >
        <template #default="{ items }">
          <div
            v-for="(uidItem, index) in items"
            :key="uidItem.uid"
            class="contact-item online"
            :class="{ 'is-active': uidItem.isSelected }"
            @click="chatStore.selectUid(uidItem.uid)"
          >
            <div class="chat-card-top">
              <div class="contact-info">
                <Popover
                  placement="right"
                  trigger="manual"
                  :visible="uidItem.showPopover"
                  @visibleChange="
                    (visible) => handlePopoverVisibility(visible, uidItem)
                  "
                >
                  <template #content>
                    <UpdateUidInfo
                      :record="uidItem"
                      @update:record="
                        (newValue) => handleUpdateUidInfo(uidItem, newValue)
                      "
                    />
                  </template>
                  <div
                    class="avatar-wrapper"
                    @click.stop="handleAvatarClick(uidItem)"
                  >
                    <span
                      class="el-avatar el-avatar--circle avatar"
                      style="--el-avatar-size: 40px"
                    >
                      <img :src="uidItem.headImage" style="object-fit: cover" />
                    </span>
                    <!-- :title="uidItem.online == 100 ? '在线' : uidItem.online == 0 ? '离线' : uidItem.state == -1 ? '异常' : '封号'" -->
                    <div
                      class="status-dot"
                      :title="chatWindowStore.getUidInfoState(uidItem.uid)"
                      :class="{
                        online: uidItem.online == 100,
                        offline: uidItem.online == 0,
                        abnormal: uidItem.state == -1,
                      }"
                    ></div>
                  </div>
                </Popover>

                <div class="details">
                  <div class="id-line text-ellipsis font-semibold">
                    <span style="margin-inline-end: 10px">
                      {{ uidItem.uid
                      }}{{ uidItem.nickName ? `(${uidItem.nickName})` : `` }}
                    </span>
                  </div>

                  <div class="id-line">
                    <span class="tag-txt text-[10px]">{{
                      uidItem.groupName
                    }}</span>
                    <Tag  color="error" v-if="
                  chatWindowStore.getUidInfoState(uidItem.uid) == '异常'
                ">异常</Tag>
                    <Tag color="warning" v-if="
                  chatWindowStore.getUidInfoState(uidItem.uid) == '离线'
                ">离线</Tag>
                    <Tag color="success" v-if="
                  chatWindowStore.getUidInfoState(uidItem.uid) == '在线'
                ">坐席在线</Tag>
                  </div>
                </div>
              </div>
              <div class="contact-actions-right">
                <Dropdown

                  v-if="
            chatWindowStore.getUidInfoState(uidItem.uid) == '在线'
        "
                >
                  <img class="w-[20px]" src="./assets/more.png" />
                  <template #overlay>
                    <Menu>
                      <MenuItem key="0">
                        <div
                          @click="handleAddFriend(uidItem)"
                          class="flex items-center"
                        >
                          <img
                            class="inline-flex w-[14px]"
                            width="25"
                            src="../../../assets/img/account_list_add@2x.png"
                            alt=""
                          />
                          <!-- <UserAddOutlined /> -->
                          <span class="ml-[6px] text-[12px]">添加</span>
                        </div>
                      </MenuItem>
                    </Menu>
                  </template>
                </Dropdown>
                <!-- <div class="add-chat-btn" @click="handleAddFriend(uidItem)">
                  <img src="../../../assets/img/account_list_add@2x.png" />
                </div> -->
              </div>
            </div>
          </div>
        </template>
      </VxeList>
    </div>

    <AddFriendModal />
  </div>
</template>

<style lang="scss" scoped>
// 保留原有样式...
</style>

<style lang="scss" scoped>
.contact-item {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: start;
  justify-content: space-between;
  /* border: 2px solid #e9edf1; */
  /* border-radius: 16px; */
  /* box-shadow: 0 5px #fff; */
  cursor: pointer;
  gap: 13px;
  inline-size: 100%;
  /* margin-block-end: 8px; */
  /* padding-block: 10px; */
  /* padding-inline: 15px; */
  transform: translateY(-2px);
  transition: all 0.3s ease;
  /* height: 95px; */
  padding: 8px;

  .chat-card-top {
    display: flex;
    align-items: center;
    gap: 13px;
    inline-size: 100%;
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
          inset-block-start: 2px;
          inset-inline-start: -2px;
        }

        .online {
          background: #52c41a !important;
        }

        .offline {
          background: #bfbfbf !important;
          /* 离线 - 灰色 */
        }

        .abnormal {
          background: #ff4d4f !important;
          /* 账号异常 - 红色 */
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
          font-size: 12px;
          margin-left: 2px;
        }
      }
    }

    .tag-txt {
      background: #f5f5f5;
      padding: 4px 6px;
      color: #999;
      border-radius: 12px 12px 12px 12px;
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
        width: 26px;
        height: 26px;

        img {
          width: 100%;
          height: 100%;
        }
      }
    }
  }
}

.contact-item.is-active {
  /* border: 2px solid #000;
  background: #fff;
  box-shadow: 0 2px #000; */
  background-color: #e9ffefff;
}

.contact-item:hover {
  background-color: #f5fff7;
  /* border: 2px solid #000;
  background: #fff; */
  //box-shadow: 0 1px #000;
}

.online {
}

.chat-card:hover {
  border: 3px solid #000;
  border-radius: 16px;
  background: #fff;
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
  border: 3px solid #e9edf1;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 5px 0 0 #fff;
  cursor: pointer;
  cursor: pointer;
  //inline-size: 100%;
  width: calc(100% - 8px);
  /* 总宽度减去两边各20px */
  margin-block-end: 8px;
  padding-block: 10px;
  padding-inline: 15px;
  height: 140px;
  margin-top: 12px;

  .chat-card-top {
    display: flex;
    border-block-end: 1px solid #e9edf1;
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
          font-size: 16px;
          font-weight: 600;
          margin-block-end: 4px;
        }
      }

      .user-ids {
        display: flex;
        color: #7a8a9d;
        font-size: 13px;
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
        font-size: 13px;
        margin-block-end: 8px;
        max-inline-size: 200px;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .time {
        color: #000;
        font-size: 13px;
        inline-size: 45px;
        text-align: end;
      }
    }
  }
}

.chat-card.is-active {
  border: 2px solid #000;
  background: #fff;
  box-shadow: 0 3px #000;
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
            /* inset-block-start: -2px;
            inset-inline-start: -2px; */
            top: -2px;
            left: -2px;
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

:deep(.vxe-list--virtual-wrapper):hover {
  overflow: overlay;
}
</style>
