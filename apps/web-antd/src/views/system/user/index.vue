<script setup lang="ts">
/**
 * 坐席管理页面
 * 包含坐席列表、新增/编辑、详情查看等功能
 */

// 类型导入
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridListeners, VxeGridProps } from '#/adapter/vxe-table';
import type { SysUser } from '#/api/core/sys/user/model';

// 组件和工具导入
import { useAccess } from '@vben/access';
import { Fallback, Page, useVbenDrawer, useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';
import { getVxePopupContainer } from '@vben/utils';

// UI 组件导入
import {
  Dropdown,
  Menu,
  MenuItem,
  message,
  Modal,
  Popconfirm,
  Space,
} from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
// API 导入
import {
  externalSysUserDelete,
  externalSysUserPage,
  externalSysUserSetStatus,
  externalSysUserUnlockLogin,
} from '#/api/';
// 自定义组件导入
import { TableSwitch } from '#/components/table';
import { accountTypeNameMap } from '#/utils/enum';
import { commonDownloadExcel } from '#/utils/file/download';
import {
  renderColorTagsH,
  renderOsIconH,
  renderTimeAgoH,
} from '#/utils/render';

import { columns, querySchema } from './data';
import descDrawer from './desc-drawer.vue';
import formDrawer from './form-drawer.vue';
import resetPwdModal from './reset-pwd-modal.vue';
/**
 * 表单配置
 */
const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 80,
    componentProps: {
      allowClear: true,
    },
  },
  schema: querySchema(),
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  showCollapseButton: false,
};

/**
 * 表格配置
 */
const gridOptions: VxeGridProps = {
  checkboxConfig: {
    highlight: true, // 选中行高亮
    reserve: true, // 跨页保持选中状态
    checkMethod: ({ row }) => row?.id !== 1, // 禁止选中 ID 为 1 的行
  },
  columns,
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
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
        // console.log("addSortParams",sort)
        return await externalSysUserPage({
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
  sortChange({ field, order }) {
    // findList(field, order)
    // console.log("gridEvents.sortChange", {field,order})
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
 * 处理编辑操作
 */
async function handleEdit(record: SysUser) {
  formDrawerApi.setData({ id: record.id });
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
  descDrawerApi.setData(record);
  descDrawerApi.open();
}

/**
 * 处理删除操作
 */
async function handleDelete(row: SysUser) {
  await externalSysUserDelete({ id: row.id });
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

  Modal.confirm({
    title: $t('page.提示'),
    okType: 'danger',
    content: `${$t('page.确认删除选中的')} ${ids.length} ${$t(
      'page.条记录吗',
    )}？`,
    okText: $t('page.确定'),
    cancelText: $t('page.取消'),
    onOk: async () => {
      const deletePromises = ids.map((id) => externalSysUserDelete({ id }));
      const results = await Promise.all(deletePromises);
      message.success($t('page.操作成功'));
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
</script>

<template>
  <Page v-if="hasAccessByRoles(['SysAdmin'])" :auto-content-height="true">
    <!-- 表格主体 -->
    <BasicTable :table-title="$t('page.客服管理')">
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

          <a-button type="primary" @click="handleAdd">
            {{ $t('page.新增') }}
          </a-button>
        </Space>
      </template>

      <!-- 状态列 -->
      <template #accountType="{ row }">
        <component
          :is="renderColorTagsH(row.accountType, accountTypeNameMap)"
        />
      </template>
      <template #lastLoginDevice="{ row }">
        <component :is="renderOsIconH(row.lastLoginDevice)" />
        <!--        |<component :is="renderBrowserIconH(row.lastLoginDevice)" />-->
      </template>
      <template #lastLoginTime="{ row }">
        <component :is="renderTimeAgoH(row.lastLoginTime)" />
      </template>

      <!-- 状态列 -->
      <template #status="{ row }">
        <TableSwitch
          v-model="row.status"
          :checked-value="1"
          :un-checked-value="2"
          :disabled="row.id === 1"
          :api="
            () =>
              externalSysUserSetStatus({
                id: row.id,
                status: row.status,
              })
          "
          :reload="() => tableApi.query()"
        />
      </template>

      <!-- 操作列 -->
      <template #action="{ row }">
        <Space>
          <Popconfirm
            :get-popup-container="getVxePopupContainer"
            placement="left"
            :title="`${$t('page.解锁登录')}？`"
            @confirm="handleUnlockLogin(row)"
          >
            <ghost-button @click.stop="">
              {{ $t('page.解锁') }}
            </ghost-button>
          </Popconfirm>

          <Popconfirm
            :get-popup-container="getVxePopupContainer"
            placement="left"
            :title="`${$t('page.确认删除')}？`"
            @confirm="handleDelete(row)"
          >
            <ghost-button danger @click.stop="">
              {{ $t('page.删除') }}
            </ghost-button>
          </Popconfirm>
        </Space>

        <!-- 更多操作下拉菜单 -->
        <Dropdown
          :get-popup-container="getVxePopupContainer"
          placement="bottomRight"
        >
          <template #overlay>
            <Menu>
              <MenuItem key="1" @click="handleInfo(row)">
                {{ $t('page.账号信息') }}
              </MenuItem>
              <MenuItem key="2" @click="handleResetPwd(row)">
                {{ $t('page.重置密码') }}
              </MenuItem>

              <!--              <MenuItem key="3" @click="handleResetPwd(row)">-->
              <!--                {{ $t('page.编辑') }}-->
              <!--              </MenuItem>-->
            </Menu>
          </template>

          <a-button size="small" type="link">
            {{ $t('page.更多') }}
          </a-button>
        </Dropdown>
      </template>
    </BasicTable>

    <!-- 抽屉组件 -->
    <FormDrawer @reload="tableApi.query()" />
    <DescDrawer @reload="tableApi.query()" />
    <ResetPwdModal @reload="tableApi.query()" />
  </Page>

  <!-- 无权限提示 -->
  <Fallback v-else description="您没有租户的访问权限" status="403" />
</template>
