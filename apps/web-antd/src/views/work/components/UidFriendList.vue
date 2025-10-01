<template>
  <div class="contact-list-box flex h-full w-full flex-col overflow-x-hidden">
    <div class="w-full">
      <!-- 搜索和操作按钮 -->
      <filter-menu :filter-options="filterOptions" @change="handleFilterChange" />
      <Row>
        <Col :span="24">
        <div
          class="flex h-[41px] items-center justify-between bg-[#F7F8FA] px-[8px] text-base font-semibold text-stone-500">
          <span class="text-sm text-stone-400">
            <!-- <span>{{
                `会话总数:${filteredChats?.length} 总未读数:${chatWindowStore.totalUnreadCount} `
              }}</span> -->
            <span class="size-[14px] text-[#999999FF]">{{
              `共${chatStore.getTotalStatusCount.total}个
              在线:${chatStore.getTotalStatusCount.online}
              离线:${chatStore.getTotalStatusCount.offline} 封号:${chatStore.getTotalStatusCount.blocked}
              异常:${chatStore.getTotalStatusCount.abnormal}`
              }}</span>
          </span>
          <Tooltip title="刷新" color="green">
            <span class="icon-[material-symbols--refresh] cursor-pointer" style="width: 1.2em; height: 1.2em"
              @click="chatStore.initializeContacts()"></span>
          </Tooltip>
        </div>
        </Col>
      </Row>


      <!-- 提示信息 -->
      <!-- <Row>
        <Col
          class="ml-1"
          :span="24"
          style="color: rgb(153, 153, 153); font-size: 12px"
        >
          注：点击头像刷新头像，点击卡片进入聊天，点击勾选可分组
        </Col>
      </Row> -->

      <!-- 全选控制 -->
      <div class="flex h-[41px] items-center justify-between px-[12px]">
        <Checkbox v-model:checked="isAllChecked" :disabled="filteredChats.length == 0" :indeterminate="isIndeterminate"
          @change="handleCheckAll">
          全选 (已选中 {{ selectedCount }} 个)
        </Checkbox>

        <div class="flex items-center gap-2">
          <Tooltip title="批量加入分组" color="green">
            <span class="icon-btn icon-[material-symbols--add-circle-outline] cursor-pointer text-xl text-[#77706b]"
              @click="handleAddFriendGroupModal"></span>
          </Tooltip>

          <Tooltip title="批量移出分组" color="green">
            <Popconfirm :get-popup-container="getVxePopupContainer" placement="left" :title="`${$t('确认移出分组')}？`"
              @confirm="handleRemoveFriendOutGroup()">
              <span class="icon-btn icon-[material-symbols--delete-outline] cursor-pointer text-xl text-[#77706b]"
                @click.stop></span>
            </Popconfirm>
          </Tooltip>
        </div>

      </div>
    </div>

    <!-- 联系人列表 -->
    <div class="mt-2 flex-1">
      <vxe-list class="list-full" @scroll="handleScroll" ref="chatContactListRef" auto-resize height="100%"
        :loading="chatStore.isLoading" :data="filteredChats" :scroll-y="{ enabled: true }">
        <template #default="{ items }">
          <div v-for="row in items" :key="row.id" class="user-list-item online" :class="{
            'is-active':
              row.baseUserId === chatWindowStore.selectedChat.uid &&
              row.contactId === chatWindowStore.selectedChat.contactId,
          }" @click="
            chatWindowStore.selectAndClearUnreadByIds(
              row.baseUserId,
              row.contactId,
            )
            ">
            <Checkbox v-model:checked="row.checked" @change="(e) => chatStore.toggleContact(row.id, e.target.checked)"
              @click.stop></Checkbox>
            <!-- 左侧头像 -->
            <div class="user-avatar ml-2">
              <Popover trigger="manual" placement="right" :visible="row.showPopover" @visibleChange="
                (visible) => handlePopoverVisibility(visible, row)
              ">
                <template #content>
                  <p>21312</p>
                </template>
                <!-- <div>click me</div> -->
                <ContactAvatar class="avatar-wrapper" @click.stop="handleAvatarClick(row)" :showStatus="true"
                  :uid="row.baseUserId" :contactId="row.contactId" :alt="row.name" />
              </Popover>
            </div>

            <!-- 中间内容区域 -->
            <div class="user-info">
              <div class="user-id">
                <!--                {{ row.contactId }}-->
                <ContactDisplay :uid="row.baseUserId" :contactId="row.contactId" />
              </div>
              <div class="user-seat">
                坐席：{{ row.baseUserId }}
                {{
                  chatWindowStore.getUidInfo(row.baseUserId)?.nickName
                    ? `(${chatWindowStore.getUidInfo(row.baseUserId)?.nickName})`
                    : ''
                }}
              </div>
              <!-- <div class="user-seat">
                好友关系：

                <Tag
                  si
                  color="error"
                  v-if="
                    chatWindowStore.getContactMode(
                      row.baseUserId,
                      row.contactId,
                    ) == '拉黑'
                  "
                  >拉黑</Tag
                >
                <Tag
                  color="warning"
                  v-if="
                    chatWindowStore.getContactMode(
                      row.baseUserId,
                      row.contactId,
                    ) == '临时会话'
                  "
                  >临时会话</Tag
                >
                <Tag
                  color="success"
                  v-if="
                    chatWindowStore.getContactMode(
                      row.baseUserId,
                      row.contactId,
                    ) == '联系人'
                  "
                  >联系人</Tag
                >
                <Tag
                  color="success"
                  v-if="
                    chatWindowStore.getContactMode(
                      row.baseUserId,
                      row.contactId,
                    ) == '通讯录好友'
                  "
                  >通讯录好友</Tag
                >
              </div> -->
              <div class="user-group">
                <span class="group-tag">{{ row.groupName }}</span>
                <Tag color="error" v-if="
                  chatWindowStore.getContactMode(
                    row.baseUserId,
                    row.contactId,
                  ) == '拉黑'
                ">拉黑</Tag>
                <Tag color="warning" v-if="
                  chatWindowStore.getContactMode(
                    row.baseUserId,
                    row.contactId,
                  ) == '临时会话'
                ">临时会话</Tag>
                <Tag color="success" v-if="
                  chatWindowStore.getContactMode(
                    row.baseUserId,
                    row.contactId,
                  ) == '联系人'
                ">联系人</Tag>
                <Tag color="success" v-if="
                  chatWindowStore.getContactMode(
                    row.baseUserId,
                    row.contactId,
                  ) == '通讯录好友'
                ">通讯录好友</Tag>
                <Tag  color="error" v-if="
                  chatWindowStore.getUidInfoState(row.baseUserId) == '异常'
                ">异常</Tag>
                <Tag color="warning" v-if="
                  chatWindowStore.getUidInfoState(row.baseUserId) == '离线'
                ">离线</Tag>
                <Tag color="success" v-if="
                  chatWindowStore.getUidInfoState(row.baseUserId) == '在线'
                ">坐席在线</Tag>
              </div>
            </div>

            <!-- 右侧拉黑按钮 -->
            <Dropdown v-if="
              (row.contactMode !== -1 || row.contactMode === -1) &&
              chatWindowStore.getUidInfoState(row.baseUserId) === '在线'
            ">
              <img class="w-[20px]" src="./assets/more.png" />
              <template #overlay>
                <Menu>
                  <!-- <MenuItem key="0">
                    <img
                      class="inline-flex w-[14px]"
                      width="20"
                      src="./assets/title.png"
                      alt=""
                    />
                    <span class="ml-[6px] text-[12px]">置顶</span>
                  </MenuItem> -->
                  <MenuItem key="1" v-if="
                    row.contactMode != -1 &&
                    chatWindowStore.getUidInfoState(row.baseUserId) == '在线'
                  ">
                  <Popconfirm :get-popup-container="getVxePopupContainer" placement="left" :title="`${$t('确认拉黑')}？`"
                    @confirm="handleBlackedContacts(row, false)">
                    <img class="inline-flex w-[14px]" width="20" src="./assets/disable.png" alt="" />
                    <span class="ml-[6px] text-[12px]">拉黑</span>
                  </Popconfirm>
                  </MenuItem>
                  <MenuItem key="2" v-if="
                    row.contactMode == -1 &&
                    chatWindowStore.getUidInfoState(row.baseUserId) == '在线'
                  ">
                  <Popconfirm :get-popup-container="getVxePopupContainer" placement="left" :title="`${$t('确认解封')}？`"
                    @confirm="handleBlackedContacts(row, true)">
                    <img class="inline-flex w-[14px]" width="20" src="./assets/disable.png" alt="" />
                    <span class="ml-[6px] text-[12px]">解封</span>
                  </Popconfirm>
                  </MenuItem>
                </Menu>
              </template>
            </Dropdown>
            <!-- <Popconfirm
              v-if="
                row.contactMode != -1 &&
                chatWindowStore.getUidInfoState(row.baseUserId) == '在线'
              "
              :get-popup-container="getVxePopupContainer"
              placement="left"
              :title="`${$t('确认拉黑')}？`"
              @confirm="handleBlackedContacts(row, false)"
            >
              <div class="block-btn">
                <span
                  class="icon-[material-symbols--lock-outline] cursor-pointer text-base text-red-500"
                ></span>
                <span
                  class="cursor-pointer text-sm text-red-500"
                  style="font-size: 12px"
                  >拉黑</span
                >
              </div>
            </Popconfirm> -->
          </div>
        </template>
      </vxe-list>
    </div>

    <AddFriendGroupModal @reload="
      () => {
        chatStore.initializeContacts();
      }
    " />
  </div>
</template>

<script lang="ts" setup>
import ContactDisplay from './components/ContactDisplay.vue';
import addFriendGroupModal from '#/views/work/components/components/AddFriendGroupModal.vue';
import ContactAvatar from './ContactAvatar.vue';
import { LockKeyhole } from '@vben/icons';
import {
  Tooltip,
  Input,
  Dropdown,
  Menu,
  MenuItem,
  Row,
  Col,
  Tag,
  Checkbox,
  message,
  Select,
  Popconfirm,
  Button,
  Image,
} from 'ant-design-vue';
import {
  ref,
  computed,
  onUnmounted,
  onMounted,
  nextTick,
  watch,
  defineExpose,
} from 'vue';
import { VxeList } from 'vxe-pc-ui';
import { useChatStore } from '#/store/chat';
import { debounce } from 'lodash-es';
import { useChatWindowStore } from '#/store/chatWindow';
import { useVbenModal } from '@vben/common-ui';
import { getVxePopupContainer } from '@vben/utils';
import { $t } from '@vben/locales';
import { blackedContacts, batchSetGroup } from '#/api';
import filterMenu from './components/filter-menu.vue';

const chatWindowStore = useChatWindowStore();
const chatStore = useChatStore();
const chatContactListRef = ref<any | null>(null);
const isAllChecked = ref(false);

//拉黑
const handleBlackedContacts = async (row, open) => {
  try {
    await blackedContacts({
      uid: row.baseUserId,
      payload: {
        of: row.contactId,
        //true拉黑 false为非拉黑
        open: open,
      },
    });
    chatStore.initializeContacts();
  } catch (e) { }
};

const [AddFriendGroupModal, addFriendGroupModalApi] = useVbenModal({
  connectedComponent: addFriendGroupModal,
});
async function handleAddFriendGroupModal(record: SysUser) {
  if (chatStore.getSelectedContacts.length == 0) {
    //
    message.error('请先选择联系人');
    return;
  }
  // let selectContansId= chatStore.getSelectedContacts;
  const contactsIds = chatStore.getSelectedContacts.map(
    (account) => account.id,
  );
  //console.log("selectContansId",contactsIds)
  addFriendGroupModalApi.setData({ ids: contactsIds });
  addFriendGroupModalApi.open();
}

const handleAvatarClick = async (item: any) => {
  const targetItem = chatStore.UidList.find(
    (uid) => uid.uid === item.baseUserId,
  );
  console.log('targetItem', targetItem);
  if (!targetItem) return;

  // 切换当前项的 Popover 状态
  handlePopoverVisibility(!targetItem.showPopover, item);
};

const handlePopoverVisibility = (visible: boolean, item: any) => {
  const targetItem = chatStore.UidList.find(
    (uid) => uid.uid === item.baseUserId,
  );
  if (!targetItem) return;

  if (visible) {
    // 关闭其他所有 Popover
    chatStore.UidList.forEach((uid: any) => {
      if (uid.uid !== item.baseUserId) {
        uid.showPopover = false;
      }
    });
  }

  targetItem.showPopover = visible;
};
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

async function handleRemoveFriendOutGroup(record: SysUser) {
  if (chatStore.getSelectedContacts.length == 0) {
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

const isIndeterminate = computed(() => {
  const selected = selectedCount.value;
  return selected > 0 && selected < filteredChats.value.length;
});

// 筛选器数据
const filterData = ref({});

// 筛选器选项
const filterOptions = computed(() => [
  {
    label: '手机号/联系人分组名称',
    value: 'keyWord',
    isSearch: true,
  },
  {
    label: '联系人分组',
    value: 'groupId',
    options: chatStore.contactGroupList.map((group) => ({
      label: group.groupName,
      value: group.id,
    })),
  },
]);
// 筛选器选项改变
const handleFilterChange = (value) => {
  filterData.value = {
    ...value,
  };
};

// 过滤联系人列表
const filteredChats = computed(() =>
  chatStore.getAllContacts(filterData.value.keyWord, filterData.value.groupId),
);
// 监听 groupId 的变化
const groupId = computed(() => filterData.value?.groupId || null);
watch(
  // 如何优化
  groupId,
  (newValue, oldValue) => {
    console.log('groupId 变化了:', oldValue, '->', newValue);

    chatStore.toggleSelectAll(false);
    // 如果需要触发其他操作
    // doSomethingElse();
  },
  { immediate: true },
); // immediate: true 会在组件挂载时立即执行一次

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
  if (chatContactListRef.value) {
    setTimeout(() => {
      chatContactListRef.value.scrollTo(
        0,
        chatStore?.contactListScrollTop || 0,
      );
    }, 100);
  }
};

// 监听选中状态变化
watch(
  () => chatStore.selectedIds,
  () => {
    isAllChecked.value =
      filteredChats.value.length > 0 &&
      filteredChats.value.every((contact) => contact.checked);
  },
  { deep: true },
);

defineExpose({ scrollChange });
</script>

<style lang="scss" scoped>
$namespace: vben;

.user-list-item {
  padding: 12px 8px 12px 12px;
  display: flex;
  align-items: center;
  /* padding: 12px 16px; */
  //border-bottom: 1px solid #f0f0f0;
  //background-color: #fff;

  /* border: 2px solid #e9edf1; */
  /* border-radius: 16px; */
  /* box-shadow: 0 5px #fff; */
  cursor: pointer;
  transform: translateY(-2px);
  transition: all 0.3s ease;
  /* height: 100px; */
}

.list-full {
  overflow: hidden;
}

.list-full:hover {
  overflow: auto;
}

.is-active {
  /* border: 2px solid #000; */
  background: #fff;
  /* box-shadow: 0 2px #000; */
  background-color: #e9ffefff;
}

.user-list-item:hover {
  /* border: 2px solid #000; */
  background: #fff;
  background-color: #f5fff7;
}

.user-avatar {
  width: 46px;
  height: 46px;
  flex-shrink: 0;
  border-radius: 50%;
  overflow: hidden;
  margin-right: 12px;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-info {
  flex: 1;
  min-width: 0;
  /* 确保flex项可以缩小到比内容更小 */
  margin-right: 6px;
}

.user-id,
.user-seat,
.user-group {
  white-space: nowrap;
  overflow: hidden;
  margin-top: 6px;
  text-overflow: ellipsis;
  line-height: 1.4;
}

.group-tag {
  color: #999999ff;
  background: #f5f5f5;
  border-radius: 12px 12px 12px 12px;
  padding: 4px 8px;
  font-size: 10px;
  margin-right: 5px;
}

.user-id {
  font-weight: 500;
  font-size: 12px;
  color: #333;
}

.user-seat,
.user-group {
  font-size: 12px;
  color: #666;
}

.status-tag {
  display: inline-block;
  padding: 2px 6px;
  border-radius: 10px;
  font-size: 12px;
  margin-left: 6px;
}

.status-tag.online {
  background-color: #e6f7ff;
  color: #1890ff;
}

.status-tag.offline {
  background-color: #fff2f0;
  color: #ff4d4f;
}

.block-btn {
  width: 30px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #ff4d4f;
  cursor: pointer;
}

.block-icon {
  font-size: 12px;
  margin-bottom: 2px;
}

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
  overflow: auto;
}
</style>
