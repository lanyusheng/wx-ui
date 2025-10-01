<script setup lang="ts">
/**
 * 坐席管理页面
 * 包含坐席列表、新增/编辑、详情查看等功能
 */

// 类型导入
import type {VbenFormProps} from '@vben/common-ui';
import type {VxeGridProps, VxeGridListeners} from '#/adapter/vxe-table';
import type {SysUser} from '#/api/core/sys/user/model';
import {ref, onMounted} from 'vue';

// 组件和工具导入
import {useAccess} from '@vben/access';
import {Fallback, Page, useVbenDrawer, useVbenModal} from '@vben/common-ui';
import {getVxePopupContainer} from '@vben/utils';
import {useVbenVxeGrid, vxeCheckboxChecked, addSortParams} from '#/adapter/vxe-table';
import {$t} from "@vben/locales";
import {
  renderColorTagsH
} from '#/utils/render';
import { message,Image,Select } from 'ant-design-vue';
import {
  whatsAppAccountOnlineStatusMap,
  whatsAppAccountStateMap,
  convertMapToOptions,
  convertOptionsToMap
} from "#/utils/enum";

// UI 组件导入
import {
  Modal,
  Popconfirm,
  Space,
  Dropdown,
  Menu,
  MenuItem,
  Tag,
  Avatar
} from 'ant-design-vue';

// API 导入
import {
  contactPage,
  externalCustomerSystemBatchAssignment,
  externalCustomerSystemPage,
  externalSysUserDelete,
  externalSysUserUnlockLogin,
  onlineList,
  deletaSession
} from '#/api/';

// 自定义组件导入
import {commonDownloadExcel} from '#/utils/file/download';
import {columns, querySchema} from './data';
import descDrawer from './desc-drawer.vue';
import formDrawer from './form-drawer.vue';
import resetPwdModal from './reset-pwd-modal.vue';
import bindModal from './bind-modal.vue';
import chatModal from './chat-modal.vue';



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

const selectWx = ref(null);
const bindSeatsMap = ref(new Map());
const bindSeatSoptions = ref([]);
const bindSeatsValue = ref();
async function setupBindSeatsOptions() {
  const listResp = await onlineList({
    page: 1,
    pageSize: 10000,
  });
  console.log("setupBindSeatsOptions", listResp)
  const options = listResp.map((item) => ({
    label: item.nickName || item.id ,
    value: item.id,
    ...item
  }));
  bindSeatSoptions.value=options;
  // bindSeatsMap.value = convertOptionsToMap(options);
  options.forEach(item => {
    bindSeatsMap.value.set(item.id, item);
  });
  const placeholder = options.length > 0 ? $t('请选择') : $t('暂无数据');
  tableApi.formApi.updateSchema([
    {
      componentProps: {options, placeholder},
      fieldName: 'baseUserId',
    },
  ]);
}

// 页面初始化
onMounted(async () => {
  //初始化
  setupBindSeatsOptions();
});
/**
 * 表格配置
 */
const gridOptions: VxeGridProps = {
  checkboxConfig: {
    highlight: true,    // 选中行高亮
    reserve: true,      // 跨页保持选中状态
    checkMethod: ({row}) => row?.id !== 1,  // 禁止选中 ID 为 1 的行
  },
  columns,
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    autoLoad: false,
    ajax: {
      query: async ({page, sort}, formValues = {}) => {
        // let params={
        //   page: page.currentPage,
        //   pageSize: page.pageSize,
        //   ...formValues,
        // }
        // // 添加排序参数
        // addSortParams(params, sort);
        //console.log("addSortParams", sort)
        if(!bindSeatsValue.value){
          message.error($t('请选择微信号'));
          return;
        }
        return await contactPage({
          page: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
          baseUserId:bindSeatsValue.value
        });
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
  sortChange({field, order}) {
    // findList(field, order)
    //console.log("gridEvents.sortChange", {field, order})
  }
};
// 初始化表格
const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
  gridEvents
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
  resetPwdModalApi.setData({record});
  resetPwdModalApi.open();
}

const [ChatModal, chatModalApi] = useVbenModal({
  connectedComponent: chatModal,
});
function handleChat(row) {
  chatModalApi.setData({
    ...row,
    baseUserId: row.baseUserId,
    contactId: row.contactId,
    nickName: row.nickName,
    baseObj: bindSeatsMap.value.get(row.baseUserId),
    contactObj: row,
  });
  console.log("baseObj",bindSeatsMap.value.get(row.baseUserId))
  chatModalApi.open();
}



const [BindModal, bindModalApi] = useVbenModal({
  connectedComponent: bindModal,
});

function handleBind() {
  const rows = tableApi.grid.getCheckboxRecords();
  const uids = rows.map((row: SysUser) => row.uid);
// 使用 some 方法,只要找到一个满足条件就返回 true 并终止遍历
  const hasBoundSeat = rows.some(row => {
    return row.bindSeats!="0";
  });

  if (hasBoundSeat) {
    // 发现绑定座位,给出提示并返回 false 终止后续操作
    // ElMessage.warning('存在已绑定座位的数据，无法操作');
    message.error($t('page.存在已分配的的数据') + "," + $t('page.无法操作'));
    return;
  }
  //console.log("handleBind.uids", uids)

  bindModalApi.setData({uids});
  bindModalApi.open();
}


/**
 * 处理批量删除操作
 */
function handleMultiUnBind() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows.map((row: SysUser) => row.uid);
  Modal.confirm({
    title: $t('page.提示'),
    okType: 'danger',
    content: $t('page.确认') + $t('page.取消分配') + ` ${ids.length} ` + $t('page.条记录吗') + "？",
    okText: $t('page.确定'),
    cancelText: $t('page.取消'),
    onOk: async () => {
      await externalCustomerSystemBatchAssignment({uids: ids, accountId: 0});
      await tableApi.query();
    },
  });
}


/**
 * 处理编辑操作
 */
async function handleEdit(record: SysUser) {
  formDrawerApi.setData({id: record.id});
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
  descDrawerApi.setData({id: record.id});
  descDrawerApi.open();
}

/**
 * 处理删除操作
 */
async function handleDelete(row: SysUser) {
  await deletaSession({id: row.id});
  await setupBindSeatsOptions();
  if(row.id==selectWx.value.id){
    selectWx.value=null;
    bindSeatsValue.value=null;
  }
  await tableApi.query();
}

/**
 * 处理解锁登录操作
 */
async function handleUnlockLogin(row: SysUser) {
  await externalSysUserUnlockLogin({id: row.id});
  await tableApi.query();
}

/**
 * 处理批量删除操作
 */
function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows.map((row: SysUser) => row.id);

  Modal.confirm({
    title: $t('page.提示'),
    okType: 'danger',
    content: $t('page.确认删除选中的') + ` ${ids.length} ` + $t('page.条记录吗') + "？",
    okText: $t('page.确定'),
    cancelText: $t('page.取消'),
    onOk: async () => {
      await externalSysUserDelete(ids);
      await tableApi.query();
    },
  });
}

/**
 * 处理导出 Excel 操作
 */
function handleDownloadExcel() {
  commonDownloadExcel(
    tenantExport,
    '租户数据',
    tableApi.formApi.form.values
  );
}

// 权限控制
const {hasAccessByCodes, hasAccessByRoles} = useAccess();
</script>

<template>
  <Page
    v-if="hasAccessByRoles(['SysAdmin','SuperAdmin','NormalUser'])"
    :auto-content-height="true"
  >
    <!-- 表格主体 -->
    <BasicTable table-title="微信聊天记录管理" class="pt-8">
      <!-- 你的 option 模板，右侧多了一个删除按钮 -->
      <template #form-baseUserId="{ model, field }">
        <div class="relative w-full">
          <!-- 顶部悬浮选中卡片（脱离文档流、不遮交互） -->
          <div v-if="selectWx" class="absolute left-0 right-0 top-0 -translate-y-full z-20 pointer-events-none">
            <div class="flex w-full items-center px-3 py-2 rounded-md border border-green-400 bg-white/95 shadow-sm">
              <div class="mr-3">
                <template v-if="selectWx.hdImgUrl">
                  <Image :src="selectWx.hdImgUrl" :alt="selectWx.hdImgUrl"
                         style="width:28px !important;height:28px !important" class="rounded-full" />
                </template>
                <template v-else>
                  <div class="w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center">
                    <span class="text-gray-500 text-xs">无</span>
                  </div>
                </template>
              </div>
              <div class="flex-1 min-w-0">
                <div class="flex items-center justify-between">
                  <div class="text-sm font-medium text-gray-900 truncate">
                    {{ selectWx.nickName || '未知用户' }}
                    <span v-if="selectWx.remark">
                      备注: {{ selectWx.remark }}
                    </span>
                  </div>
                  <span :class="selectWx.isOnline ? 'text-green-500' : 'text-gray-400'" class="text-xs">
              {{ selectWx.isOnline ? '在线' : '离线' }}
            </span>
                </div>
                <div class="text-xs text-gray-500 truncate">ID: {{ selectWx.baseUserId }}</div>
              </div>
            </div>
          </div>

          <!-- 下拉选择框 -->
          <Select
            v-model:value="bindSeatsValue"
            :options="bindSeatSoptions"
            placeholder="请选择"
            show-search
            style="width:100%;"
            class="relative z-10"
            @dropdownVisibleChange="(open)=>{ if(open){ setupBindSeatsOptions() } }"
            @change="(value, option)=>{ selectWx = option; }"
          >
            <!-- 下拉选项（与上方卡片完全相同的结构，直接写一遍） -->
            <template #option="{ isOnline, hdImgUrl, baseUserId, nickName,id,remark }">
              <div class="flex w-full items-center ">
                <div class="mr-3">
                  <template v-if="hdImgUrl">
                    <Image :src="hdImgUrl" :alt="hdImgUrl"
                           style="width:28px !important;height:28px !important" class="rounded-full" />
                  </template>
                  <template v-else>
                    <div class="w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center">
                      <span class="text-gray-500 text-xs">无</span>
                    </div>
                  </template>
                </div>
                <div class="flex-1 min-w-0">
                  <div class="flex items-center justify-between">
                    <div class="text-sm font-medium text-gray-900 truncate">{{ nickName || '未知用户' }}
                      <span v-if="remark">
                       备注: {{ remark }}
                    </span>
                    </div>
                    <div class="flex items-center ">
                        <span :class="isOnline ? 'text-green-500' : 'text-gray-400'" class="text-xs">
                {{ isOnline ? '在线' : '离线' }}
              </span>


                      <Popconfirm
                        placement="rightTop"
                        :title="`${$t('page.确认删除')}？`"
                        @confirm="handleDelete({id})"
                      >
                         <span
                           class="text-red-500 hover:text-red-600 active:text-red-700 text-sm leading-none
         inline-flex items-center justify-center cursor-pointer select-none ml-2"
                           @click.stop=""
                           title="删除"
                         >✖</span>
                      </Popconfirm>

                    </div>

                  </div>
                  <div class="text-xs text-gray-500 truncate">ID: {{ baseUserId }}</div>
                </div>
              </div>
            </template>
          </Select>
        </div>
      </template>
      <!-- 工具栏 -->
      <template #toolbar-tools>
        <Space>
          <a-button
            type="primary"
            @click="handleBind"
          >
            {{ $t('扫码上号') }}
          </a-button>
        </Space>
      </template>

      <!-- 状态列 -->
      <template #hdimg="{ row }">
        <Image
          v-if="row.hdimg"
          :src="row.hdimg"
          :alt="row.hdimg"
          style="width: 32px !important; height: 32px !important"
        />
        <template v-else>
          <div class="w-[32px] h-[32px] bg-gray-200 rounded-full flex items-center justify-center mx-auto">
            <span class="text-gray-500 text-xs">无</span>
          </div>
        </template>
      </template>
      <template #isChat="{ row }">
        {{row.isChat?'是':'否'}}
      </template>
      <template #sex="{ row }">
        {{ row.sex === 0 ? '未设置' : row.sex === 1 ? '男' : row.sex === 2 ? '女' : '未知' }}

      </template>

      <!-- 操作列 -->
      <template #action="{ row }">
        <Space>
          <ghost-button
            @click.stop="handleChat(row)"
          >
            {{ '聊天记录' }}
          </ghost-button>

        </Space>
      </template>
    </BasicTable>

    <!-- 抽屉组件 -->
    <FormDrawer @reload="tableApi.query()"/>
    <DescDrawer @reload="tableApi.query()"/>
    <ResetPwdModal @reload="tableApi.query()"/>
    <ChatModal @reload="()=>{
      tableApi.query();
      tableApi.grid.setCheckboxRow(tableApi.grid.getCheckboxRecords(), false);
    } "/>
    <BindModal @reload="()=>{
      tableApi.query();
      tableApi.grid.setCheckboxRow(tableApi.grid.getCheckboxRecords(), false);
    } "/>
    <!--    <BindDrawer @reload="tableApi.query()" />-->
  </Page>

  <!-- 无权限提示 -->
  <Fallback
    v-else
    description="您没有租户的访问权限"
    status="403"
  />
</template>
