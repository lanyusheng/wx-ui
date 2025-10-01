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
  externalAiRolePage,
  externalAiRoleDelete, externalAiRoleDeleteMany
} from '#/api/';

// 自定义组件导入
import {TableSwitch} from '#/components/table';
import {commonDownloadExcel} from '#/utils/file/download';
import {columns, querySchema} from './data';
import descDrawer from './desc-drawer.vue';
import formDrawer from './form-drawer.vue';
import resetPwdModal from './reset-pwd-modal.vue';
import bindModal from './bind-modal.vue';

import aiRolesimportModal from './ai-roles-import-modal.vue';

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

async function setupBindSeatsOptions() {
  const listResp = await externalSysUserPage({
    page: 1,
    pageSize: 10000,
  });
  //console.log("setupBindSeatsOptions", listResp)
  const options = listResp.items.map((item) => ({
    label: item.account,
    value: item.id,
  }));
  bindSeatsMap.value = convertOptionsToMap(options);
  const placeholder = options.length > 0 ? $t('请选择') : $t('暂无数据');
  tableApi.formApi.updateSchema([
    {
      componentProps: {options, placeholder},
      fieldName: 'bindSeats',
    },
  ]);
}

// 页面初始化
onMounted(async () => {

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
        return await externalAiRolePage({
          page: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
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
  await externalAiRoleDeleteMany({ids: [row.id]});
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
      await externalAiRoleDeleteMany({ids});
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
    <!-- 表格主体 -->
    <BasicTable :table-title="$t('page.Ai角色模版设置')">
      <!-- 工具栏 -->
      <template #toolbar-tools>
        <Space>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            danger
            type="primary"
            @click="handleMultiDelete"
          >
            {{ $t('page.批量删除') }}
          </a-button>

          <a-button
            type="primary"
            @click="handleAdd"
          >
            {{ $t('page.新增') }}
          </a-button>

          <a-button
            type="primary"
            @click="handleImport"
          >
            {{ $t('page.批量导入') }}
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


      <!-- 操作列 -->
      <template #action="{ row }">
        <Space>
<!--          <Popconfirm-->
<!--            :get-popup-container="getVxePopupContainer"-->
<!--            placement="left"-->
<!--            :title="`${$t('page.解锁登录')}？`"-->
<!--            @confirm="handleUnlockLogin(row)"-->
<!--          >-->
<!--            <ghost-button-->
<!--              @click.stop=""-->
<!--            >-->
<!--              {{ $t('page.解锁') }}-->
<!--            </ghost-button>-->
<!--          </Popconfirm>-->

          <Popconfirm
            :get-popup-container="getVxePopupContainer"
            placement="left"
            :title="`${$t('page.确认删除')}？`"
            @confirm="handleDelete(row)"
          >
            <ghost-button
              danger
              @click.stop=""
            >
              {{ $t('page.删除') }}
            </ghost-button>
          </Popconfirm>

          <!-- <ghost-button
            @click.stop="handleEdit(row)"
          >
            {{ $t('page.编辑') }}
          </ghost-button> -->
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
    <FormDrawer @reload="tableApi.query()"/>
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
