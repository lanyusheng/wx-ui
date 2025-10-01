<script setup lang="ts">
/**
 * 坐席管理页面
 * 包含坐席列表、新增/编辑、详情查看等功能
 */

// 类型导入
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridListeners, VxeGridProps } from '#/adapter/vxe-table';
import type { SysUser } from '#/api/core/sys/user/model';

import { onMounted, ref } from 'vue';
// 在 script setup 中添加以下内容
// 组件和工具导入
import { useAccess } from '@vben/access';
import { Fallback, Page, useVbenDrawer, useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';
import { useUserStore } from '@vben/stores';

import { Image, message, Tooltip } from 'ant-design-vue';
// UI 组件导入
import { Button, Modal, Popover, Space, Tag } from 'ant-design-vue';
import { VxeUI } from 'vxe-pc-ui';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
// API 导入
import {
  externalCustomerSystemUsersPage,
  externalRecordMessagesPage,
} from '#/api/';
// 自定义组件导入
import { MessageType, useChatWindowStore } from '#/store/chatWindow';
import {
  whatsAppAccountOnlineStatusMap,
  whatsAppAccountStateMap,
} from '#/utils/enum';
import { commonDownloadExcel } from '#/utils/file/download';
import { renderColorTagsH } from '#/utils/render';

import aiRolesimportModal from './ai-roles-import-modal.vue';
import bindModal from './bind-modal.vue';
import { columns, querySchema } from './data';
import descDrawer from './desc-drawer.vue';
import formDrawer from './form-drawer.vue';
import resetPwdModal from './reset-pwd-modal.vue';

/**
 * 表单配置
 */
const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 130,
    componentProps: {
      allowClear: true,
    },
  },
  schema: querySchema(),
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  showCollapseButton: false,
};

/**
 * 岗位的加载
 */
async function setupGroupNameOptions() {
  const groupListResp = await externalCustomerSystemPage({
    page: 1,
    pageSize: 10_000,
  });
  // console.log("setupGroupNameOptions", groupListResp)
  const options = groupListResp.items.map((item) => ({
    label: item.groupName,
    value: item.id,
  }));

  const placeholder = options.length > 0 ? '请选择' : '该部门下暂无岗位';
  tableApi.formApi.updateSchema([
    {
      componentProps: { options, placeholder },
      fieldName: 'groupId',
    },
  ]);
}

const bindSeatsMap = ref(new Map());

// async function setupBindSeatsOptions() {
//   const listResp = await externalSysUserPage({
//     page: 1,
//     pageSize: 10000,
//   });
//   //console.log("setupBindSeatsOptions", listResp)
//   const options = listResp.items.map((item) => ({
//     label: item.account,
//     value: item.id,
//   }));
//   bindSeatsMap.value = convertOptionsToMap(options);
//   const placeholder = options.length > 0 ? $t('请选择') : $t('暂无数据');
//   tableApi.formApi.updateSchema([
//     {
//       componentProps: {options, placeholder},
//       fieldName: 'bindSeats',
//     },
//   ]);
// }

const bindSeatsList = ref([]);
const userStore = useUserStore();
async function setupBindSeatsOptions() {
  // 调用 API 接口
  const listResp = await externalCustomerSystemUsersPage({
    page: 1,
    pageSize: 10_000_000,
    allBinds: true,
    bindSeats: userStore.userInfo.userId,
  });
  // console.log("setupBindSeatsOptions", listResp)
  const options = listResp.items.map((item) => ({
    label: item.account,
    value: item.uid,
  }));
  bindSeatsList.value = options;
  console.log('bindSeatsList.value', bindSeatsList.value);
  const placeholder = options.length > 0 ? $t('请选择') : $t('暂无数据');
  tableApi.formApi.updateSchema([
    {
      componentProps: { options, placeholder },
      fieldName: 'uids',
    },
  ]);
}

// import {useAccess} from '@vben/access';
// const { hasAccessByCodes, hasAccessByRoles } = useAccess();
// 页面初始化
onMounted(async () => {
  if (hasAccessByRoles(['CustomUser'])) {
    setupBindSeatsOptions();
  }
});

const chatWindowStore = useChatWindowStore();
/**
 * 表格配置
 */
const gridOptions: VxeGridProps = {
  checkboxConfig: {
    highlight: true, // 选中行高亮
    reserve: true, // 跨页保持选中状态
    checkMethod: ({ row }) => row?.id !== 1, // 禁止选中 ID 为 1 的行
  },
  // 虚拟滚动
  scrollY: {
    enabled: true,
    gt: 0,
  },
  columns,
  height: 'auto',
  keepSource: true,
  pagerConfig: {
    // // 默认条数
    // pageSize: 5000,
    // // 分页可选条数
    // pageSizes: [5000, 10000],
    // 默认条数
    pageSize: 100,
    // 分页可选条数
    pageSizes: [100, 200, 500],
  },
  proxyConfig: {
    ajax: {
      query: async ({ page, sort }, formValues = {}) => {
        // let params={
        //   page: page.currentPage,
        //   pageSize: page.pageSize,
        //   ...formValues,
        // }
        // // 添加排序参数
        // addSortParams(params, sort);
        // let uids=[]
        // 方式1：基础模糊匹配（支持拼音、数字、字母）
        // const fuzzySearch = (list: any[], keyword: string) => {
        //   if (!keyword) return list.map(item => item.value.toString());
        //
        //   const searchKey = keyword.toLowerCase();
        //   return list
        //     .filter(item =>
        //       item.value?.toString().toLowerCase().includes(searchKey) ||
        //       item.label?.toString().toLowerCase().includes(searchKey)
        //     )
        //     .map(item => item.value.toString());
        // };
        let uids = [];
        if (hasAccessByRoles(['CustomUser'])) {
          // if(formValues.uid){
          //   console.log("bindSeatsList.value",JSON.stringify(bindSeatsList.value))
          //    uids= bindSeatsList.value.filter(item =>
          //     item.value?.toString().toLowerCase().includes(formValues.uid)
          //   ).map(item => item.value.toString());
          //   console.log("分页查询客父账号",uids);
          //   if(uids.length==0){
          //     return ;
          //   }
          // }else {
          //    uids= bindSeatsList.value.map(item => item.value.toString());
          // }
          if (formValues.uids.length === 0) {
            message.warning('请选择账号进行查询');
            return;
          }
          if (formValues.uids.length > 5) {
            message.error('最多选择5个账号查询');
            return;
          }
          uids = formValues.uids;
        } else {
          if (formValues.uid) {
            uids = [formValues.uid];
          }
        }

        console.log('formValues', formValues);
        const result = await externalRecordMessagesPage({
          page: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
          uids,
        });

        result.items = result.items.map((item) => {
          // item.someProperty = newValue  // 直接修改
          return chatWindowStore.convertMessageFormat(item);
        });

        // console.log("externalRecordMessagesPage.result", result)

        return result;
      },
    },
  },
  rowConfig: {
    keyField: 'id',
  },
  sortConfig: {
    // 远程排序
    remote: true,
    // 支持多字段排序 默认关闭
    // multiple: true,
  },

  id: 'system-tenant-index',
};
const gridEvents: VxeGridListeners<SysUser> = {
  sortChange({ field, order }) {
    // findList(field, order)
    // console.log("gridEvents.sortChange", {field, order})
  },
};
// 初始化表格
const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
  gridEvents,
});

// 初始化表单抽屉
const [FormDrawer, formDrawerApi] = useVbenDrawer({
  connectedComponent: formDrawer,
});

// 初始化详情抽屉
const [DescDrawer, descDrawerApi] = useVbenDrawer({
  connectedComponent: descDrawer,
});

const [ResetPwdModal, resetPwdModalApi] = useVbenModal({
  connectedComponent: resetPwdModal,
});

function handleResetPwd(record: SysUser) {
  resetPwdModalApi.setData({ record });
  resetPwdModalApi.open();
}

/**
 * 导入
 */
const [AiRolesimportModal, aiRolesimportModalApi] = useVbenModal({
  connectedComponent: aiRolesimportModal,
});

function handleImport() {
  aiRolesimportModalApi.open();
}

const [BindModal, bindModalApi] = useVbenModal({
  connectedComponent: bindModal,
});
function handleBind() {
  const rows = tableApi.grid.getCheckboxRecords();
  const uids = rows.map((row: SysUser) => row.uid);
  // 使用 some 方法,只要找到一个满足条件就返回 true 并终止遍历
  const hasBoundSeat = rows.some((row) => {
    return row.bindSeats != '0';
  });

  if (hasBoundSeat) {
    // 发现绑定座位,给出提示并返回 false 终止后续操作
    // ElMessage.warning('存在已绑定座位的数据，无法操作');
    message.error(`${$t('page.存在已分配的的数据')},${$t('page.无法操作')}`);
    return;
  }
  // console.log("handleBind.uids", uids)

  bindModalApi.setData({ uids });
  bindModalApi.open();
}

/**
 * 处理编辑操作
 */
async function handleEdit(record: SysUser) {
  formDrawerApi.setData(record);
  formDrawerApi.open();
}

/**
 * 处理新增操作
 */
function handleAdd() {
  formDrawerApi.setData({});
  formDrawerApi.open();
}

/**
 * 处理查看详情操作
 */
async function handleInfo(record: SysUser) {
  descDrawerApi.setData({ id: record.id });
  descDrawerApi.open();
}

/**
 * 处理删除操作
 */
async function handleDelete(row: SysUser) {
  await externalAiRoleDeleteMany({ ids: [row.id] });
  await tableApi.query();
}

/**
 * 处理解锁登录操作
 */
async function handleUnlockLogin(row: SysUser) {
  await externalSysUserUnlockLogin({ id: row.id });
  await tableApi.query();
}

/**
 * 处理批量删除操作
 */
function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows.map((row: SysUser) => row.id);
  // console.log("ids{}",ids)

  Modal.confirm({
    title: $t('page.提示'),
    okType: 'danger',
    content: `${$t('page.确认删除选中的')} ${ids.length} ${$t(
      'page.条记录吗',
    )}？`,
    okText: $t('page.确定'),
    cancelText: $t('page.取消'),
    onOk: async () => {
      await externalAiRoleDeleteMany({ ids });
      await tableApi.query();
    },
  });
}

/**
 * 处理导出 Excel 操作
 */
function handleDownloadExcel() {
  commonDownloadExcel(tenantExport, '租户数据', tableApi.formApi.form.values);
}

// 权限控制
const { hasAccessByCodes, hasAccessByRoles } = useAccess();

const audioModalVisible = ref(false);
const videoModalVisible = ref(false);
const currentAudioUrl = ref('');
const currentVideoUrl = ref('');
const currentVideoText = ref('');

const showAudioPreview = (url) => {
  currentAudioUrl.value = url;
  audioModalVisible.value = true;
};

const closeAudioPreview = () => {
  audioModalVisible.value = false;
  currentAudioUrl.value = '';
};

const showVideoPreview = (context) => {
  currentVideoUrl.value = context.videourl;
  currentVideoText.value = context.text;
  videoModalVisible.value = true;
};

const closeVideoPreview = () => {
  videoModalVisible.value = false;
  currentVideoUrl.value = '';
  currentVideoText.value = '';
};

// 添加复制功能
const copyToClipboard = (text: string) => {
  VxeUI.clipboard.copy(text);
  message.success('已复制到剪贴板');
  // navigator.clipboard
  //   .writeText(text)
  //   .then(() => {
  //     message.success('已复制到剪贴板');
  //   })
  //   .catch(() => {
  //     message.error('复制失败');
  //   });
};
</script>

<template>
  <Page
    v-if="hasAccessByRoles(['CustomUser', 'SysAdmin'])"
    :auto-content-height="true"
  >
    <!-- 表格主体 -->
    <BasicTable
      :table-title="$t('page.聊天记录列表')"
      :table-config="{
        border: true,
        stripe: true,
        size: 'mini',
        autoResize: true,
        showOverflow: true,
        showHeaderOverflow: true,
        resizable: true,
        maxHeight: 'auto',
        fit: true,
        scrollX: {
          enabled: true,
          gt: 10,
        },
        columnConfig: {
          resizable: true,
        },
        rowConfig: {
          height: 48,
          minHeight: 48,
        },
      }"
    >
      <!-- 工具栏 -->
      <template #toolbar-tools>
        <Space>
          <!--          <a-button-->
          <!--            :disabled="!vxeCheckboxChecked(tableApi)"-->
          <!--            danger-->
          <!--            type="primary"-->
          <!--            @click="handleMultiDelete"-->
          <!--          >-->
          <!--            {{ $t('page.批量删除') }}-->
          <!--          </a-button>-->

          <!--          <a-button-->
          <!--            type="primary"-->
          <!--            @click="handleAdd"-->
          <!--          >-->
          <!--            {{ $t('page.新增') }}-->
          <!--          </a-button>-->

          <!--          <a-button-->
          <!--            type="primary"-->
          <!--            @click="handleImport"-->
          <!--          >-->
          <!--            {{ $t('page.批量导入') }}-->
          <!--          </a-button>-->
        </Space>
      </template>

      <!-- 状态列 -->
      <template #state="{ row }">
        <component :is="renderColorTagsH(row.state, whatsAppAccountStateMap)" />
      </template>
      <template #online="{ row }">
        <component
          :is="renderColorTagsH(row.online, whatsAppAccountOnlineStatusMap)"
        />
      </template>

      <template #bindSeats="{ row }">
        {{ bindSeatsMap.get(row.bindSeats)?.text }}
      </template>

      <template #dr="{ row }">
        <Tag color="orange" v-if="row.dr == 0">发送</Tag>
        <Tag color="green" v-if="row.dr == 1">接收</Tag>
      </template>

      <!-- 操作列 -->
      <template #action="{ row }">
        <Space>
          <Tag color="red" v-if="row.isDel">已删除</Tag>
          <!-- 消息文本内容 -->
          <!-- 消息文本内容 -->
          <template v-if="row.payload.type === MessageType.TEXT">
            <Tooltip
              :title="row.payload.context.text"
              placement="top"
              :min-width="300"
            >
              <div class="text-two-lines" style="width: 100%">
                {{ row.payload.context.text }}
              </div>
            </Tooltip>
            <Tooltip
              v-if="row.payload.context?.trText"
              :title="row.payload.context?.trText"
              placement="top"
              :min-width="300"
            >
              <div class="text-two-lines" style="width: 100%; color: green">
                [{{ row.payload.context?.trText }}]
              </div>
            </Tooltip>
          </template>

          <template v-else-if="row.payload.type === MessageType.IMAGE">
            <Image
              v-for="(url, index) in row.payload.context.imgurls"
              :key="index"
              :src="url"
              :alt="row.payload.context.text"
              style="width: 32px !important; height: 32px !important"
            />
            <Tooltip
              v-if="row.payload.context.text"
              :title="row.payload.context.text"
              placement="top"
              :min-width="300"
            >
              <div class="text-two-lines" style="width: 100%">
                {{ row.payload.context.text }}
              </div>
            </Tooltip>
            <Tooltip
              v-if="row.payload.context?.trText"
              :title="row.payload.context?.trText"
              placement="top"
              :min-width="300"
            >
              <div class="text-two-lines" style="width: 100%; color: green">
                [{{ row.payload.context?.trText }}]
              </div>
            </Tooltip>
          </template>

          <template v-else-if="row.payload.type === MessageType.VOICE">
            <div class="media-preview">
              <Button
                type="link"
                @click="showAudioPreview(row.payload.context.audiourl)"
              >
                <Icon icon="mdi:volume-high" /> 点击播放音频
              </Button>
            </div>
            <Modal
              v-model:visible="audioModalVisible"
              :title="$t('音频播放')"
              :footer="null"
              @cancel="closeAudioPreview"
            >
              <div class="audio-player">
                <audio :src="currentAudioUrl" controls></audio>
              </div>
            </Modal>
          </template>

          <template v-else-if="row.payload.type === MessageType.VIDEO">
            <div class="media-preview">
              <Button
                type="link"
                @click="showVideoPreview(row.payload.context)"
              >
                <Icon icon="mdi:video" /> 点击查看视频
              </Button>
            </div>
            <Modal
              v-model:visible="videoModalVisible"
              :title="$t('视频播放')"
              :footer="null"
              @cancel="closeVideoPreview"
              :width="720"
            >
              <div class="video-player">
                <video
                  class="custom-video-player"
                  :src="currentVideoUrl"
                  controls
                  controlsList="nodownload nofullscreen"
                ></video>
                <p v-if="currentVideoText" class="video-text">
                  {{ currentVideoText }}
                </p>
              </div>
            </Modal>
            <Tooltip
              v-if="row.payload.context.text"
              :title="row.payload.context.text"
              placement="top"
              :min-width="300"
            >
              <div class="text-two-lines" style="width: 100%">
                {{ row.payload.context.text }}
              </div>
            </Tooltip>
            <Tooltip
              v-if="row.payload.context?.trText"
              :title="row.payload.context?.trText"
              placement="top"
              :min-width="300"
            >
              <div class="text-two-lines" style="width: 100%; color: green">
                [{{ row.payload.context?.trText }}]
              </div>
            </Tooltip>
          </template>

          <template v-else-if="row.payload.type === MessageType.AUDIO">
            <Button
              type="link"
              @click="showAudioPreview(row.payload.context.audiourl)"
            >
              <Icon icon="mdi:music" /> 音频播放
            </Button>
            <Tooltip
              v-if="row.payload.context.text"
              :title="row.payload.context.text"
              placement="top"
              :min-width="300"
            >
              <div class="text-two-lines" style="width: 100%">
                {{ row.payload.context.text }}
              </div>
            </Tooltip>
            <Tooltip
              v-if="row.payload.context?.trText"
              :title="row.payload.context?.trText"
              placement="top"
              :min-width="300"
            >
              <div class="text-two-lines" style="width: 100%; color: green">
                [{{ row.payload.context?.trText }}]
              </div>
            </Tooltip>
          </template>

          <template v-else-if="row.payload.type === MessageType.LINK">
            <Tooltip
              v-if="row.payload.context.text"
              :title="row.payload.context.text"
              placement="top"
              :min-width="300"
            >
              <div class="text-two-lines" style="width: 100%">
                {{ row.payload.context.text }}
              </div>
            </Tooltip>
            <Tooltip
              v-if="row.payload.context?.trText"
              :title="row.payload.context?.trText"
              placement="top"
              :min-width="300"
            >
              <div class="text-two-lines" style="width: 100%; color: green">
                [{{ row.payload.context?.trText }}]
              </div>
            </Tooltip>
          </template>

          <template v-else-if="row.payload.type === MessageType.LOCATION">
            <div class="location-info">
              <Icon icon="mdi:map-marker" class="location-icon" />
              <Tooltip :title="row.payload.context.text" placement="top">
                <div class="text-two-lines" style="width: 100%">
                  {{ row.payload.context.text }}
                </div>
              </Tooltip>
            </div>
            <Tooltip
              v-if="row.payload.context?.trText"
              :title="row.payload.context?.trText"
              placement="top"
              :min-width="300"
            >
              <div class="text-two-lines" style="width: 100%; color: green">
                [{{ row.payload.context?.trText }}]
              </div>
            </Tooltip>
          </template>

          <template v-else-if="row.payload.type === MessageType.CARD">
            <Popover placement="right">
              <template #content>
                <div class="contact-card-popover">
                  <div class="contact-title">名片信息</div>
                  <div class="contact-item">
                    <span class="icon">👤</span>
                    <span>{{ row.payload.context.contactsname }}</span>
                  </div>
                  <div class="contact-item">
                    <span class="icon">📞</span>
                    <span>{{ row.payload.context.contacts }}</span>
                    <span
                      class="copy-icon"
                      @click="
                        () => copyToClipboard(row.payload.context.contacts)
                      "
                      >📋</span
                    >
                  </div>
                </div>
              </template>
              <div class="text-two-lines" style="width: 100%">
                【联系人名片】
              </div>
            </Popover>
          </template>
          <template v-else-if="row.payload.type === MessageType.IMAGE_LINK">
            <Popover placement="right">
              <template #content>
                <div class="card-msg-product">
                  <h3 class="card-title-tip">图文超链</h3>
                  <div class="card-top">
                    <div class="card-img-product">
                      <img :src="row.payload?.context?.image" alt="商品图片" />
                    </div>
                    <div class="card-content-product">
                      <h3>{{ row.payload?.context?.title }}</h3>
                      <p>{{ row.payload?.context?.body }}</p>
                      <a
                        :href="row.payload?.context?.link"
                        target="_blank"
                        style="color: #1890ff; font-size: 14px"
                        >{{ row.payload?.context?.link }}
                      </a>
                    </div>
                  </div>
                  <div class="card-text-product">
                    {{ row.payload?.context?.text }}
                  </div>
                </div>
              </template>
              <div class="text-two-lines" style="width: 100%">【图文超链】</div>
            </Popover>
          </template>
          <template v-else-if="row.payload.type === MessageType.BUSINESS_LINK">
            <Popover placement="right">
              <template #content>
                <div class="card-msg-product">
                  <h3 class="card-title-tip">商户超链</h3>
                  <div class="card-top">
                    <div class="card-content-product pl-2 pr-2">
                      <p class="card-content-product-text">
                        {{ row.payload?.context?.text }}
                      </p>
                      <h3 style="padding-block-end: 10px">
                        {{ row.payload?.context?.bid }}
                      </h3>
                    </div>
                  </div>
                  <!-- <div class="card-text-product">{{ msg?.context?.text }}</div> -->
                </div>
              </template>
              <div class="text-two-lines" style="width: 100%">【商户超链】</div>
            </Popover>
          </template>

          <!-- 音视频通话记录 -->
          <template
            v-else-if="
              [MessageType.VOICE_CALL, MessageType.VIDEO_CALL].includes(
                row.payload.type,
              )
            "
          >
            <!--            <div class="call-record">-->
            <!--                  <span class="call-type">-->
            <!--                    {{ row.payload.type === MessageType.VOICE_CALL ? '语音' : '视频' }}通话-->
            <!--                  </span>-->
            <!--              <span class="call-duration" v-if="row.payload.context.duration">-->
            <!--                    时长: {{ formatDuration(row.payload.context.duration) }}-->
            <!--                  </span>-->
            <!--            </div>-->
            <div>
              {{
                row.payload.type === MessageType.VOICE_CALL ? '语音' : '视频'
              }}通话
            </div>
          </template>
        </Space>

        <!-- 更多操作下拉菜单 -->
        <!--        <Dropdown-->
        <!--          :get-popup-container="getVxePopupContainer"-->
        <!--          placement="bottomRight"-->
        <!--        >-->
        <!--          <template #overlay>-->
        <!--            <Menu>-->
        <!--              <MenuItem key="1" @click="handleInfo(row)">-->
        <!--                {{ $t('page.账号信息') }}-->
        <!--              </MenuItem>-->
        <!--              <MenuItem key="2" @click="handleResetPwd(row)">-->
        <!--                {{ $t('page.重置密码') }}-->
        <!--              </MenuItem>-->

        <!--              <MenuItem key="3" @click="handleResetPwd(row)">-->
        <!--                {{ $t('page.编辑') }}-->
        <!--              </MenuItem>-->

        <!--            </Menu>-->
        <!--          </template>-->

        <!--          <a-button size="small" type="link">-->
        <!--            {{ $t('page.更多') }}-->
        <!--          </a-button>-->
        <!--        </Dropdown>-->
      </template>
    </BasicTable>

    <!-- 抽屉组件 -->
    <FormDrawer @reload="tableApi.query()" />
    <DescDrawer @reload="tableApi.query()" />
    <ResetPwdModal @reload="tableApi.query()" />
    <BindModal
      @reload="
        () => {
          tableApi.query();
          tableApi.grid.setCheckboxRow(
            tableApi.grid.getCheckboxRecords(),
            false,
          );
        }
      "
    />
    <AiRolesimportModal
      @reload="
        () => {
          tableApi.query();
          tableApi.grid.setCheckboxRow(
            tableApi.grid.getCheckboxRecords(),
            false,
          );
        }
      "
    />
  </Page>

  <!-- 无权限提示 -->
  <Fallback v-else description="您没有租户的访问权限" status="403" />
</template>

<style scoped>
.media-preview {
  display: inline-block;
}

.audio-player {
  display: flex;
  justify-content: center;
  padding: 20px;
}

.audio-player audio {
  width: 100%;
  max-width: 400px;
}

.video-player {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
}

.video-player video {
  width: 100%;
  max-height: 400px;
  object-fit: contain;
}

.video-text {
  margin-top: 16px;
  color: #666;
}

.contact-card-popover {
  padding: 12px;
  min-width: 200px;
  background: #fff;
}

.contact-title {
  color: #07c160;
  font-size: 14px;
  margin-bottom: 8px;
  font-weight: bold;
}

.contact-item {
  display: flex;
  align-items: center;
  margin: 8px 0;
  font-size: 14px;
  color: #333;
}

.contact-item .icon {
  margin-right: 8px;
}

.contact-item .copy-icon {
  margin-left: 8px;
  cursor: pointer;
  opacity: 0.6;
}

.contact-item .copy-icon:hover {
  opacity: 1;
}

/* 聊天内容列样式 */
:deep(.vxe-table--main-wrapper) {
  flex: 1;
}

/* 联系人卡片样式 */

/* 设置聊天内容为两行显示 */
:deep(.chat-content-col .vxe-cell) {
  white-space: normal !important;
  display: -webkit-box !important;
  -webkit-line-clamp: 2 !important;
  -webkit-box-orient: vertical !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
  line-height: 1.5 !important;
  max-height: 48px !important;
  min-height: 48px !important;
  padding: 4px 8px !important;
}

/* 定义统一的一行文本样式 */
.text-one-line {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.5;
}

/* 定义统一的两行文本样式 */
.text-two-lines {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.5;
}

/* 确保所有表格行有足够高度 */
:deep(.vxe-table--body .vxe-body--row) {
  height: 48px !important;
  min-height: 48px !important;
}

/* 让表格所有单元格可以显示多行 */
:deep(.vxe-table .vxe-cell) {
  white-space: normal;
}

/* 提高tooltip的层级，确保显示在最上层 */
/* :deep(.ant-tooltip) {
  z-index: 9999 !important;
} */

/* 商品卡片图标 */
.card-msg-product {
  display: flex;
  flex-direction: column;
  border-radius: 8px;
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 8%);
  inline-size: 100%;
  max-inline-size: 400px;
  /* 可根据需要调整卡片最大宽度 */
  text-align: start !important;
}

/* 上部分容器 */
.card-top {
  display: flex;
  gap: 12px;
}

/* 商品图片容器 */
.card-img-product {
  flex-shrink: 0;
  block-size: 80px;
  inline-size: 80px;
}

.card-img-product img {
  border-radius: 4px;
  block-size: 100%;
  inline-size: 100%;
  object-fit: cover;
}

/* 右侧内容区 */
.card-content-product {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
}

/* 标题样式 */
.card-content-product h3 {
  display: -webkit-box;
  overflow: hidden;
  margin: 0;
  -webkit-box-orient: vertical;
  font-size: 16px;
  font-weight: 500;
}

.card-content-product p {
  display: -webkit-box;

  margin: 0;
  -webkit-box-orient: vertical;
  color: #666;
  font-size: 13px;
}

/* 底部文本样式 */
.card-text-product {
  border-block-start: 1px solid #f0f0f0;
  color: #999;
  font-size: 13px;
  padding-block-start: 8px;
}

.card-msg-product {
  overflow: hidden;
  /* 确保内容不会溢出圆角 */
  border-radius: 8px;
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 8%);
  inline-size: 100%;
  max-inline-size: 400px;
}

/* 标题样式 */
.card-title-tip {
  position: sticky;
  /* 固定在顶部 */
  z-index: 1;
  /* 确保标题始终在内容之上 */
  margin: 0;
  background: #f5f5f5;
  border-block-end: 1px solid #eee;
  border-start-end-radius: 8px;
  /* 与卡片右上角圆角一致 */
  border-start-start-radius: 8px;
  /* 与卡片左上角圆角一致 */
  color: #666;
  font-size: 10px;
  inset-block-start: 0;
  padding-block: 8px;
  padding-inline: 10px;
}

/* 内容区域样式 */
.card-top {
  display: flex;
}

.card-img-product {
  flex-shrink: 0;
  block-size: 80px;
  inline-size: 80px;
}

.card-img-product img {
  border-radius: 4px;
  block-size: 100%;
  inline-size: 100%;
  object-fit: cover;
}

.card-text-product {
  padding: 12px;
  border-block-start: 1px solid #f0f0f0;
}

.card-content-product-text {
  display: -webkit-box;
  overflow: hidden;
  margin: 0;
  border-block-start: 1px solid #f0f0f0;
  -webkit-box-orient: vertical;
  color: #999 !important;
  font-size: 13px;
  padding-block: 10px 0;
}

/* 隐藏全屏按钮 */
.custom-video-player::-webkit-media-controls-fullscreen-button {
  display: none !important;
}
</style>
