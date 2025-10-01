<script setup lang="ts">
/**
 * 坐席表单抽屉组件
 * 用于新增和编辑坐席信息
 */

// 基础导入
import { computed, onMounted, ref,reactive  } from "vue";
import { useVbenDrawer, useVbenModal } from "@vben/common-ui";
import { $t } from "@vben/locales";
import { cloneDeep } from "@vben/utils";

// 表单相关
import { useVbenForm } from "#/adapter/form";
import {
  externalAiRolePage,
  externalCustomerConfigDetailInfo,
  externalQAKeyWordPage,
  externalSysUserAdd, externalSysUserPage, externalCustomerConfigEdit
} from "#/api";
import { aiFormDrawerSchema } from "./data";
import { convertOptionsToMap } from "#/utils/enum";
import { Description } from "#/components/description";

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
    formItemClass: "col-span-2 ",
    labelWidth: 130,
    componentProps: {
      class: "w-full mt1"
    },

  },
  layout:'vertical',
  schema: aiFormDrawerSchema(),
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

const qAObj = reactive<Record<number, any>>({});
async function setupQa() {
  const qAList = await externalQAKeyWordPage({
    page: 1,
    pageSize: 100000
  });
  const options = qAList.items.map((item) => ({
    label: item.name,
    value: item.id
  }));
  qAList.items.forEach(role => {
    qAObj[role.id] = role;
  });
  formApi.updateSchema([
    {
      componentProps: {
        optionFilterProp: "label",
        optionLabelProp: "label",
        options,
        showSearch: true
      },
      fieldName: "aiBot.qaId"
    }
  ]);
}



// 页面初始化
onMounted(async () => {
  //初始化
  setupAiRoles();
  //初始化
  setupQa();
});

import { useChatStore } from '#/store/chat'
import { message } from "ant-design-vue";
const chatStore = useChatStore()
/**
 * 抽屉初始化
 */
const [BasicModal, modalApi] = useVbenModal({
  onCancel: handleCancel,
  onConfirm: handleConfirm,
  async onOpenChange(isOpen) {
    if (!isOpen) return null;

    try {

      modalApi.modalLoading(true);
      const { id,chat } = modalApi.getData() as { id?: number | string };
      isUpdate.value = !!id;

      // 编辑模式下加载数据
      if (isUpdate.value && id) {
        let result = await externalCustomerConfigDetailInfo({ id:id });
        console.log("record.result",result)
        let record= {
          aiBot:{}
        }
        // record.translate.base="auto";
        if(!result.aiBot){
          record.aiBot={}
          record.aiBot.roleId==undefined;
          record.aiBot.qaId==undefined;
          record.aiBot.open=false;
          record.roleNmae=undefined;
          record.roleKeyWord=undefined;
          record.aiBot.delaySec=7;
        }else {
          if(result.aiBot.roleType==0){
            record.aiBot.roleId=result.aiBot.roleId==0?null:result.aiBot.roleId
          }else {
            record.aiBot.qaId=result.aiBot.roleId==0?null:result.aiBot.roleId
          }
          record.aiBot.roleType=result.aiBot.roleType;
          record.roleNmae=result.aiBot.roleNmae;
          record.roleKeyWord=result.aiBot.roleKeyWord;
          record.aiBot.open=result.aiBot.open||false;
          record.aiBot.delaySec=result.aiBot.delaySec?result.aiBot.delaySec:7;
        }

        // let record=modalApi.getData();
        console.log("record",record);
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
      modalApi.modalLoading(false);
    }
  }
});
// const [BasicModal, modalApi] = useVbenModal({
//   onCancel: handleCancel,
//   onConfirm: handleSubmit,
//   onOpenChange: handleOpenChange,
// });
/**
 * 处理表单提交
 */
async function handleConfirm() {
  try {
    modalApi.modalLoading(true);

    // 表单验证
    const { valid } = await formApi.validate();
    if (!valid) return;

    // 获取表单数据并提交
    let data = cloneDeep(await formApi.getValues());
    // if(data.translate.open&&(!data.translate.base||!data.translate.to)){
    //   message.error("开启翻译之前请先选择语言")
    //   return
    // }

    if(data.aiBot.open&&(!data.aiBot.roleId&&!data.aiBot.qaId)){
      message.error("开启ai设置前请先选择ai角色或者ai情景分析词组")
      return
    }
    let record=modalApi.getData();
    data={...record,...data};
    if(data.aiBot.roleType==0){
      data.aiBot.roleNmae=aiRoleObj[data.aiBot.roleId]?.roleNmae;
      data.aiBot.roleKeyWord=aiRoleObj[data.aiBot.roleId]?.roleKeyWord;
    }

    if(data.aiBot.roleType==1){
      data.aiBot.roleId=data.aiBot.qaId;
      data.aiBot.roleNmae=qAObj[data.aiBot.qaId]?.name;
      data.aiBot.roleKeyWord=qAObj[data.aiBot.qaId]?.file;
    }

    console.log("baseUserId", data.ids);
    // 批量处理 ids
    if(data.ids && data.ids.length > 0) {
      const promises = data.ids.map(id => {
        const requestData = {
          ...data,
          baseUserId: id,
          id: id
        };
        delete requestData.ids;
        delete requestData["aiBot.open"];
        delete requestData["translate.open"];
        return externalCustomerConfigEdit(requestData);
      });

      await Promise.all(promises);
    } else {
      // 单个处理
      data.baseUserId = data.id;
      delete data["aiBot.open"];
      delete data["translate.open"];
      await externalCustomerConfigEdit(data);
    }


    // if(data.ids){
    //   data.ids.forEach((iems))
    //   const results = await Promise.all(promises)
    // }else {
    //   data.baseUserId=data.id;
    //   delete data["aiBot.open"];
    //   delete data["translate.open"];
    //   await externalCustomerConfigEdit(data);
    // }

    // 提交成功后的处理
    emit("reload");

    chatStore.updateUserConfig(data.id,data);
    await handleCancel();
  } catch (error) {
    await handleCancel();
    emit("reload");
    console.error("提交表单失败:", error);
  } finally {
    modalApi.modalLoading(false);
  }
}

/**
 * 处理取消操作
 */
async function handleCancel() {
  modalApi.close();
  await formApi.resetForm();
}
</script>

<template>
  <BasicModal
    :close-on-click-modal="false"
    :fullscreen-button="false"
    :title="$t('坐席账号Ai设置')"
  >
    <div class="flex flex-col gap-[12px]">
      <BasicForm />
    </div>
  </BasicModal>

</template>

<style lang="scss" scoped>
:deep(.ant-divider) {
  margin: 8px 0;
}
</style>
