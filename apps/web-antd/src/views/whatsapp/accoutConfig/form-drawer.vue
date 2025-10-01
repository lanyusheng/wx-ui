<script setup lang="ts">
/**
 * 坐席表单抽屉组件
 * 用于新增和编辑坐席信息
 */

// 基础导入
import { computed, onMounted, ref,reactive  } from "vue";
import { useVbenDrawer } from "@vben/common-ui";
import { $t } from "@vben/locales";
import { cloneDeep } from "@vben/utils";

// 表单相关
import { useVbenForm } from "#/adapter/form";
import {
  externalAiRolePage,
  externalSysUserBaseInfo,
  externalSysUserAdd, externalSysUserPage, externalCustomerConfigEdit
} from "#/api";
import { formDrawerSchema } from "./data";
import { convertOptionsToMap } from "#/utils/enum";
import { message } from "ant-design-vue";

// 定义事件
const emit = defineEmits<{
  reload: []
}>();

/**
 * 状态管理
 */
const isUpdate = ref(false);
const title = computed(() => {
  return isUpdate.value ? $t("page.编辑") : $t("page.新增");
});

/**
 * 表单初始化
 */
const [BasicForm, formApi] = useVbenForm({
  commonConfig: {
    formItemClass: "col-span-2",
    labelWidth: 120,
    componentProps: {
      class: "w-full"
    }
  },
  schema: formDrawerSchema(),
  showDefaultActions: false,
  wrapperClass: "grid-cols-2"
});


/**
 * 初始化下拉选项
 * TODO: 当前未使用，根据需要启用
 */
const aiRoleObj = reactive<Record<number, any>>({});
async function setupAiRoles() {
  const aiRoleList = await externalAiRolePage({
    page: 1,
    pageSize: 100000
  });
  const options = aiRoleList.items.map((item) => ({
    label: item.roleNmae,
    value: item.id
  }));
  aiRoleList.items.forEach(role => {
    aiRoleObj[role.id] = role;
  });
  formApi.updateSchema([
    {
      componentProps: {
        optionFilterProp: "label",
        optionLabelProp: "label",
        options,
        showSearch: true
      },
      fieldName: "aiBot.roleId"
    }
  ]);
}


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

// 页面初始化
onMounted(async () => {
  //初始化
  setupAiRoles();
});
/**
 * 抽屉初始化
 */
const [BasicDrawer, drawerApi] = useVbenDrawer({
  onCancel: handleCancel,
  onConfirm: handleConfirm,
  async onOpenChange(isOpen) {
    if (!isOpen) return null;

    try {
      drawerApi.drawerLoading(true);
      const { id } = drawerApi.getData() as { id?: number | string };
      isUpdate.value = !!id;

      // 编辑模式下加载数据
      if (isUpdate.value && id) {
        let record = await externalSysUserBaseInfo(id);
        record=drawerApi.getData();
        if(!record.aiBot){
          record.aiBot={}
          record.aiBot.roleId==0
        }
        record.aiBot.roleId=record.aiBot.roleId==0?null:record.aiBot.roleId
        //console.log("record",record);
        await formApi.setValues(record);
      }

      // 更新表单字段属性
      // formApi.updateSchema([
      //   {
      //     fieldName: "id",
      //     componentProps: {
      //       disabled: isUpdate.value
      //     }
      //   }
      // ]);
    } catch (error) {
      console.error("初始化抽屉失败:", error);
    } finally {
      drawerApi.drawerLoading(false);
    }
  }
});

/**
 * 处理表单提交
 */
async function handleConfirm() {
  try {
    drawerApi.drawerLoading(true);

    // 表单验证
    const { valid } = await formApi.validate();
    if (!valid) return;

    // 获取表单数据并提交
    let data = cloneDeep(await formApi.getValues());

    if(data.translate.open&&(!data.translate.base||!data.translate.to)){
      message.error("开启翻译之前请先选择语言")
      return
    }

    if(data.aiBot.open&&!data.aiBot.roleId){
      message.error("开启ai设置前请先选择ai角色")
      return
    }

    let record=drawerApi.getData();
    data={...record,...data};
    // data.aiBot.roleNmae=aiRoleObj[data.aiBot.roleId].roleNmae;
    // data.aiBot.roleKeyWord=aiRoleObj[data.aiBot.roleId].roleKeyWord;
    if(data.aiBot.roleId){
      data.aiBot.roleNmae=aiRoleObj[data.aiBot.roleId]?.roleNmae;
      data.aiBot.roleKeyWord=aiRoleObj[data.aiBot.roleId]?.roleKeyWord;
    }
    data.baseUserId=data.id;
    //console.log("datafor,m",data);
    delete data["aiBot.open"];
    delete data["translate.open"];
    await externalCustomerConfigEdit(data);

    // 提交成功后的处理
    emit("reload");
    await handleCancel();
  } catch (error) {
    console.error("提交表单失败:", error);
  } finally {
    drawerApi.drawerLoading(false);
  }
}

/**
 * 处理取消操作
 */
async function handleCancel() {
  drawerApi.close();
  await formApi.resetForm();
}
</script>

<template>
  <BasicDrawer
    :close-on-click-modal="false"
    :title="title"
    class="w-[600px]"
  >
    <BasicForm />
  </BasicDrawer>
</template>

<style lang="scss" scoped>
:deep(.ant-divider) {
  margin: 8px 0;
}
</style>
