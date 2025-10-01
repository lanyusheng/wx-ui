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
import { enFormDrawerSchema } from "./data";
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
    formItemClass: "col-span-2",
    labelWidth: 130,
    componentProps: {
      class: "w-full mt1"

    },

  },
  layout:'vertical',
  schema: enFormDrawerSchema(),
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
      const { id } = modalApi.getData() as { id?: number | string };
      isUpdate.value = !!id;

      // 编辑模式下加载数据
      if (isUpdate.value && id) {
        let result = await externalCustomerConfigDetailInfo({ id:id });

        let record= {  }

        if(!result.translate){
          record.translate={}
          record.translate.base=undefined;
          record.translate.to=undefined;
          record.translate.open=false;
        }else {
          record.translate={}
          record.translate.open=result.translate.open;
          record.translate.base=result.translate.base;
          record.translate.to=result.translate.to;
        }


        // record.translate.base="auto";
        console.log("record.record",record)
        // let record=modalApi.getData();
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
      modalApi.modalLoading(false);
    }
  }
});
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
    if(data.translate.open&&(!data.translate.base&&!data.translate.to)){
      message.error("开启翻译之前请先选择语言")
      return
    }

    let record=modalApi.getData();
    data={...record,...data};

    data.baseUserId=data.id;

    //console.log("datafor,m",data);
    // delete data["aiBot.open"];
    // delete data["translate.open"];
    // await externalCustomerConfigEdit(data);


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
    :title="$t('坐席账号翻译设置')"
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
