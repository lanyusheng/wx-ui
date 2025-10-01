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
import { message } from 'ant-design-vue';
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
  externalQAKeyWordPage,
  externalQAKeyWordDeleteMany
} from '#/api/';

// 自定义组件导入
import {TableSwitch} from '#/components/table';
import {commonDownloadExcel} from '#/utils/file/download';
import {columns, querySchema} from './data';
import descDrawer from './desc-drawer.vue';
import formDrawer from './form-drawer.vue';
import frmDescDrawer from './form-drawer.vue';

import resetPwdModal from './reset-pwd-modal.vue';
import bindModal from './bind-modal.vue';

import aiRolesimportModal from './ai-roles-import-modal.vue';
import viewDrawer from './view-drawer.vue';

// 初始化查看抽屉
const [ViewDrawer, viewDrawerApi] = useVbenDrawer({
  connectedComponent: viewDrawer,
});

// 修改查看处理函数
function watchHandle(record: any) {
  viewDrawerApi.setData({ record: record });
  viewDrawerApi.open();
}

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
    pageSize: 10000,
  });
  //console.log("setupGroupNameOptions", groupListResp)
  const options = groupListResp.items.map((item) => ({
    label: item.groupName,
    value: item.id,
  }));

  const placeholder = options.length > 0 ? '请选择' : '该部门下暂无岗位';
  tableApi.formApi.updateSchema([
    {
      componentProps: {options, placeholder},
      fieldName: 'groupId',
    },
  ]);
}

const bindSeatsMap = ref(new Map());


// 页面初始化
onMounted(async () => {

});
import { MessageType, useChatWindowStore } from "#/store/chatWindow";
const chatWindowStore = useChatWindowStore()
/**
 * 表格配置
 */
const gridOptions: VxeGridProps = {
  checkboxConfig: {
    highlight: true,    // 选中行高亮
    reserve: true,      // 跨页保持选中状态
    checkMethod: ({row}) => row?.id !== 1,  // 禁止选中 ID 为 1 的行
  },
  //虚拟滚动
  scrollY: {
    enabled: true,
    gt: 0,
  },
  columns,
  height: 'auto',
  keepSource: true,
  pagerConfig: {
    // 默认条数
    pageSize: 5000,
    // 分页可选条数
    pageSizes: [5000, 10000],
  },
  proxyConfig: {
    ajax: {
      query: async ({page, sort}, formValues = {}) => {
        // let params={
        //   page: page.currentPage,
        //   pageSize: page.pageSize,
        //   ...formValues,
        // }
        // // 添加排序参数
        // addSortParams(params, sort);

        let result=  await externalQAKeyWordPage({
          page: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });

        // result.items = result.items.map(item => {
        //   // item.someProperty = newValue  // 直接修改
        //   return chatWindowStore.convertMessageFormat(item);
        // })

        //console.log("externalQAKeyWordPage.result", result)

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


const [FormDescDrawer, formDescDrawerApi] = useVbenDrawer({
  connectedComponent: frmDescDrawer,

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
  descDrawerApi.setData({id: record.id});
  descDrawerApi.open();
}

/**
 * 处理删除操作
 */
async function handleDelete(row: SysUser) {
  await externalQAKeyWordDeleteMany({ids: [row.id]});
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
  //console.log("ids{}",ids)

  Modal.confirm({
    title: $t('page.提示'),
    okType: 'danger',
    content: $t('page.确认删除选中的') + ` ${ids.length} ` + $t('page.条记录吗') + "？",
    okText: $t('page.确定'),
    cancelText: $t('page.取消'),
    onOk: async () => {
      await externalQAKeyWordDeleteMany({ids});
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
    v-if="hasAccessByRoles(['CustomUser','SysAdmin'])"
    :auto-content-height="true"
  >
    <ViewDrawer />
    <!-- 表格主体 -->
    <BasicTable :table-title="$t('AI情景分析问答库')">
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

          <a-button
            type="primary"
            @click="handleAdd"
          >
            {{ $t('page.新增') }}
          </a-button>


            <a-button
              :disabled="!vxeCheckboxChecked(tableApi)"
              danger
              type="primary"
              @click="handleMultiDelete"
            >
              {{ $t('page.批量删除') }}
            </a-button>




        </Space>
      </template>

      <!-- 状态列 -->
      <template #state="{ row }">
        <component :is="renderColorTagsH(row.state,whatsAppAccountStateMap)"/>
      </template>
      <template #online="{ row }">
        <component :is="renderColorTagsH(row.online,whatsAppAccountOnlineStatusMap)"/>
      </template>

      <template #bindSeats="{ row }">
        {{ bindSeatsMap.get(row.bindSeats)?.text }}
      </template>


      <template #dr="{ row }">
        <Tag color="orange" v-if="row.dr==0" >发送</Tag>
        <Tag color="green"  v-if="row.dr==1">接收</Tag>
      </template>


      <!-- 操作列 -->
      <template #action="{ row }">

        <!-- 更多操作下拉菜单 -->
        <a-button size="small" type="link" @click="watchHandle(row)">
          {{ $t('查看') }}
        </a-button>
      </template>
    </BasicTable>

    <!-- 抽屉组件 -->
    <FormDrawer @reload="tableApi.query()"/>
    <FormDescDrawer @reload="tableApi.query()"/>

    <DescDrawer @reload="tableApi.query()"/>
    <ResetPwdModal @reload="tableApi.query()"/>
    <BindModal @reload="()=>{
      tableApi.query();
      tableApi.grid.setCheckboxRow(tableApi.grid.getCheckboxRecords(), false);
    } "/>
    <AiRolesimportModal @reload="()=>{
      tableApi.query();
      tableApi.grid.setCheckboxRow(tableApi.grid.getCheckboxRecords(), false);
    } "/>


  </Page>

  <!-- 无权限提示 -->
  <Fallback
    v-else
    description="您没有租户的访问权限"
    status="403"
  />
</template>
