<script setup lang="ts">
/**
 * 坐席管理页面
 * 包含坐席列表、新增/编辑、详情查看等功能
 */

// 类型导入
import type { VbenFormProps } from "@vben/common-ui";
import type { VxeGridProps, VxeGridListeners } from "#/adapter/vxe-table";
import type { SysUser } from "#/api/core/sys/user/model";
import { ref, onMounted } from "vue";

// 组件和工具导入
import { useAccess } from "@vben/access";
import { Fallback, Page, useVbenDrawer, useVbenModal } from "@vben/common-ui";
import { getVxePopupContainer } from "@vben/utils";
import { useVbenVxeGrid, vxeCheckboxChecked, addSortParams } from "#/adapter/vxe-table";
import { $t } from "@vben/locales";
import {
  renderColorTagsH
} from "#/utils/render";
import { message } from "ant-design-vue";
import {
  whatsAppAccountOnlineStatusMap,
  whatsAppAccountStateMap,
  convertMapToOptions,
  convertOptionsToMap
} from "#/utils/enum";

const userStore = useUserStore();
// UI 组件导入
import {
  Modal,
  Popconfirm,
  Space,
  Dropdown,
  Menu,
  MenuItem,
  Tag,
  Avatar,
  Switch
} from "ant-design-vue";

// API 导入
import {
  externalCustomerConfigEdit,
  externalCustomerConfigPage,
  externalCustomerSystemBatchAssignment,
  externalCustomerSystemPage,
  externalSysUserDelete,
  externalSysUserUnlockLogin,
  externalSysUserPage, externalSysUserSetStatus,

} from "#/api/";

import botAiConfigFormModal from "#/views/whatsapp/accoutConfig/bot-ai-config-form-modal.vue";
import botEnConfigFormModal from "#/views/whatsapp/accoutConfig/bot-en-config-form-modal.vue";


// 自定义组件导入
import { TableSwitch } from "#/components/table";
import { commonDownloadExcel } from "#/utils/file/download";
import { columns, querySchema } from "./data";
import descDrawer from "./desc-drawer.vue";
import formDrawer from "./form-drawer.vue";
import resetPwdModal from "./reset-pwd-modal.vue";
import bindModal from "./bind-modal.vue";
import { useUserStore } from "@vben/stores";
import { useAuthStore } from "#/store";


const sourceLanguageOptions = [
  { label: $t("page.中文简体"), value: "zh-CN" },
  { label: $t("page.中文繁体"), value: "zh-TW" },
  { label: $t("page.英语"), value: "en" },
  { label: $t("page.日语"), value: "ja" },
  { label: $t("page.韩语"), value: "ko" },
  { label: $t("page.法语"), value: "fr" },
  { label: $t("page.德语"), value: "de" },
  { label: $t("page.西班牙语"), value: "es" },
  { label: $t("page.俄语"), value: "ru" },
  { label: $t("page.葡萄牙语"), value: "pt" },
  { label: $t("page.意大利语"), value: "it" },
  { label: $t("page.越南语"), value: "vi" },
  { label: $t("page.泰语"), value: "th" },
  { label: $t("page.印尼语"), value: "id" },
  { label: $t("page.阿拉伯语"), value: "ar" },
  { label: $t("page.马来语"), value: "ms" },
  { label: $t("page.自动检测"), value: "auto" }
];
//    if(data.translate.open&&(!data.translate.base||!data.translate.to)){
// message.error("开启翻译之前请先选择语言")
// return
// }
//
// if(data.aiBot.open&&!data.aiBot.roleId){
//   message.error("开启ai设置前请先选择ai角色")
//   return
// }


const editRow=async (data)=>{

  console.log("editRow.data",data.aiBot)
  if(data.translate.open){
    if(!data.translate.base||!data.translate.to){
      message.error("开启翻译之前请先选择语言")
      data.translate.open=!data.translate.open;
      return;
    }

  }
  if(data.aiBot.open){
    if(data.aiBot.roleId=="0"||!data.aiBot.roleKeyWord||!data.aiBot.roleNmae){
      message.error("开启ai设置前请先选择ai角色")
      data.aiBot.open=!data.aiBot.open;
      return
    }
  }
  await externalCustomerConfigEdit(data)
  tableApi.query()

}

/**
 * 表单配置
 */
const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 130,
    componentProps: {
      allowClear: true
    }
  },
  schema: querySchema(),
  wrapperClass: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
  showCollapseButton: false,
};

/**
 * 岗位的加载
 */
async function setupGroupNameOptions() {
  const groupListResp = await externalCustomerSystemPage({
    page: 1,
    pageSize: 10000
  });
  //console.log("setupGroupNameOptions", groupListResp);
  const options = groupListResp.items.map((item) => ({
    label: item.groupName,
    value: item.id
  }));

  const placeholder = options.length > 0 ? "请选择" : "该部门下暂无岗位";
  tableApi.formApi.updateSchema([
    {
      componentProps: { options, placeholder },
      fieldName: "groupId"
    }
  ]);
}

const bindSeatsMap = ref(new Map());

async function setupBindSeatsOptions() {
  const listResp = await externalSysUserPage({
    page: 1,
    pageSize: 10000
  });
  //console.log("setupBindSeatsOptions", listResp);
  const options = listResp.items.map((item) => ({
    label: item.account,
    value: item.id
  }));
  bindSeatsMap.value = convertOptionsToMap(options);
  const placeholder = options.length > 0 ? $t("请选择") : $t("暂无数据");
  tableApi.formApi.updateSchema([
    {
      componentProps: { options, placeholder },
      fieldName: "bindSeats"
    }
  ]);
}

// 页面初始化
onMounted(async () => {
  if(hasAccessByRoles(['SysAdmin'])){
    setupGroupNameOptions();
  }else {
    tableApi.formApi.updateSchema([
      {

        fieldName: "groupId",
        dependencies: {
          show: () => false,
          triggerFields: [''],
        },
      }
    ]);
  }

  // //初始化
  // setupBindSeatsOptions();
});

// async function setupGroupNameOptions() {
//   const groupListResp = await externalCustomerSystemPage({
//     page: 1,
//     pageSize: 10000,
//   });
//   //console.log("setupGroupNameOptions", groupListResp)
//   const options = groupListResp.items.map((item) => ({
//     label: item.groupName,
//     value: item.id,
//   }));
//
//   const placeholder = options.length > 0 ? '请选择' : '该部门下暂无岗位';
//   tableApi.formApi.updateSchema([
//     {
//       componentProps: {options, placeholder},
//       fieldName: 'groupId',
//     },
//   ]);
// }

async function batchsHandleBotAiConfigFormModal(record: SysUser) {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows.map((row: SysUser) => row.id);
  if (ids.length==0){
    message.error("请选择坐席账号")
    return;
  }
  console.log("ids",ids)
  botAiConfigFormModalApi.setData({ ids: ids });
  botAiConfigFormModalApi.open();
}

async function batchsHandleBotEnConfigFormModal(record: SysUser) {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows.map((row: SysUser) => row.id);
  if (ids.length==0){
    message.error("请选择坐席账号")
    return;
  }
  console.log("ids",ids)
  botEnConfigFormModalApi.setData({ ids });
  botEnConfigFormModalApi.open();
}

const [BotAiConfigFormModal, botAiConfigFormModalApi] = useVbenModal({
  connectedComponent: botAiConfigFormModal
});

async function handleBotAiConfigFormModal(record: SysUser) {
  botAiConfigFormModalApi.setData({ id: record.baseUserId });
  botAiConfigFormModalApi.open();
}
const [BotEnConfigFormModal, botEnConfigFormModalApi] = useVbenModal({
  connectedComponent: botEnConfigFormModal
});

async function handleBotEnConfigFormModal(record: SysUser) {
  botEnConfigFormModalApi.setData({ id: record.baseUserId });
  botEnConfigFormModalApi.open();
}

/**
 * 表格配置
 */
const gridOptions: VxeGridProps = {
  checkboxConfig: {
    highlight: true,    // 选中行高亮
    reserve: true,      // 跨页保持选中状态
    checkMethod: ({ row }) => row?.id !== 1  // 禁止选中 ID 为 1 的行
  },
  columns,
  height: "auto",
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page, sort }, formValues = {}) => {
        let resp = await externalCustomerConfigPage({
          page: page.currentPage,
          pageSize: page.pageSize,
          ...formValues
        });
        resp.items.map(item => {
          item.id = item.baseUserId;
          // 处理 translate 对象
          if (!item.translate) {
            item.translate = {
              open: false,  // boolean 默认值
              base: null,
              to: null,
              channel: 0  // int32 默认值
            };
          }

          // 处理 aiBot 对象
          if (!item.aiBot) {
            item.aiBot = {
              open: false,  // boolean 默认值
              roleId: null,    // int64 默认值
              roleNmae: null,  // int64 默认值
              roleKeyWord: null, // int64 默认值
              aiChannel: 0   // int64 默认值
            };
          }

          return item;
        });
        //console.log("externalCustomerConfigPage", resp);
        return resp;
      }
    }
  },
  rowConfig: {
    keyField: "id"
  },
  sortConfig: {
    // 远程排序
    remote: true
    // 支持多字段排序 默认关闭
    // multiple: true,
  },

  id: "system-tenant-index"
};
const gridEvents: VxeGridListeners<SysUser> = {
  sortChange({ field, order }) {
    // findList(field, order)
    //console.log("gridEvents.sortChange", { field, order });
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
  connectedComponent: formDrawer
});

// 初始化详情抽屉
const [DescDrawer, descDrawerApi] = useVbenDrawer({
  connectedComponent: descDrawer
});


const [ResetPwdModal, resetPwdModalApi] = useVbenModal({
  connectedComponent: resetPwdModal
});

function handleResetPwd(record: SysUser) {
  resetPwdModalApi.setData({ record });
  resetPwdModalApi.open();
}


const [BindModal, bindModalApi] = useVbenModal({
  connectedComponent: bindModal
});

function handleBind() {
  const rows = tableApi.grid.getCheckboxRecords();
  const uids = rows.map((row: SysUser) => row.uid);
// 使用 some 方法,只要找到一个满足条件就返回 true 并终止遍历
  const hasBoundSeat = rows.some(row => {
    return row.bindSeats != "0";
  });

  if (hasBoundSeat) {
    // 发现绑定座位,给出提示并返回 false 终止后续操作
    // ElMessage.warning('存在已绑定座位的数据，无法操作');
    message.error($t("page.存在已分配的的数据") + "," + $t("page.无法操作"));
    return;
  }
  //console.log("handleBind.uids", uids);

  bindModalApi.setData({ uids });
  bindModalApi.open();
}


/**
 * 处理批量删除操作
 */
function handleMultiUnBind() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows.map((row: SysUser) => row.id);
  Modal.confirm({
    title: $t("page.提示"),
    okType: "danger",
    content: $t("page.确认") + $t("page.取消分配") + ` ${ids.length} ` + $t("page.条记录吗") + "？",
    okText: $t("page.确定"),
    cancelText: $t("page.取消"),
    onOk: async () => {
      await externalCustomerSystemBatchAssignment({ uids: ids, accountId: 0 });
      await tableApi.query();
    }
  });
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
    title: $t("page.提示"),
    okType: "danger",
    content: $t("page.确认删除选中的") + ` ${ids.length} ` + $t("page.条记录吗") + "？",
    okText: $t("page.确定"),
    cancelText: $t("page.取消"),
    onOk: async () => {
      await externalSysUserDelete(ids);
      await tableApi.query();
    }
  });
}

/**
 * 处理导出 Excel 操作
 */
function handleDownloadExcel() {
  commonDownloadExcel(
    tenantExport,
    "租户数据",
    tableApi.formApi.form.values
  );
}

// 权限控制
const { hasAccessByCodes, hasAccessByRoles } = useAccess();
</script>

<template>
  <Page
    v-if="hasAccessByRoles(['CustomUser','SysAdmin'])"
    :auto-content-height="true"
  >
    <!-- 表格主体 -->
    <BasicTable :table-title="$t('page.坐席设置')">
      <!-- 工具栏 -->
      <template #toolbar-tools>
        <Space>


          <a-button
            type="primary"
            @click="batchsHandleBotEnConfigFormModal"
          >
            {{ $t('批量设置翻译') }}
          </a-button>

          <a-button
            type="primary"
            @click="batchsHandleBotAiConfigFormModal"
          >
            {{ $t('批量设置Ai') }}
          </a-button>

        </Space>
      </template>
      <template #translate.open="{ row }">

        <Tag color="success" v-if="row.translate.open" >开启</Tag>
        <Tag color="error"  v-if="!row.translate.open">关闭</Tag>
      </template>

      <template #aiBot.roleType="{ row }">
        <Tag color="success" v-if="row.aiBot.roleType==0" >Ai助手</Tag>
        <Tag color="green"  v-if="row.aiBot.roleType==1">Ai情景分析词组</Tag>
      </template>



      <template #aiBot.open="{ row }">
        <Tag color="success" v-if="row.aiBot.open" >开启</Tag>
        <Tag color="error"  v-if="!row.aiBot.open">关闭</Tag>
      </template>


      <template #aiBot.delaySec="{ row }">
        <template v-if="row.aiBot.delaySec>0">
          {{row.aiBot.delaySec}}秒
        </template>

      </template>



      <!-- 操作列 -->
      <template #action="{ row }">
        <Space>
          <ghost-button
            @click.stop="handleBotEnConfigFormModal(row)"
          >
            {{ $t("翻译设置") }}
          </ghost-button>
          <ghost-button
            danger
            @click.stop="handleBotAiConfigFormModal(row)"
          >
            {{ $t("Ai设置") }}
          </ghost-button>


        </Space>

      </template>
    </BasicTable>

    <!-- 抽屉组件 -->
    <FormDrawer @reload="tableApi.query()" />
    <DescDrawer @reload="tableApi.query()" />
    <ResetPwdModal @reload="tableApi.query()" />
    <BindModal @reload="()=>{
      tableApi.query();
      tableApi.grid.setCheckboxRow(tableApi.grid.getCheckboxRecords(), false);
    } " />
    <!--    <BindDrawer @reload="tableApi.query()" />-->

    <BotAiConfigFormModal @reload="tableApi.query()" />

    <BotEnConfigFormModal @reload="tableApi.query()" />


  </Page>

  <!-- 无权限提示 -->
  <Fallback
    v-else
    description="您没有租户的访问权限"
    status="403"
  />
</template>
