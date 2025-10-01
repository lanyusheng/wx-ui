<script setup lang="ts">
import type { IUpdateSysUserRequest, SysUser } from '#/api/core/sys/user/model.d';

import { useVbenModal, z } from '@vben/common-ui';
import { message } from 'ant-design-vue';
import { useVbenForm } from '#/adapter/form';
import { externalSysUserPage,externalCustomerSystemBatchAssignment } from '#/api';
import { Description, useDescription } from '#/components/description';
import {$t} from "@vben/locales";
import { useAppConfig } from '@vben/hooks';
import { sm2 } from 'sm-crypto';
const { sm2PublicKey } = useAppConfig(import.meta.env, import.meta.env.PROD);
const emit = defineEmits<{ reload: [] }>();
import {ref, onMounted} from 'vue';
import ChatDialog from './ChatDialog.vue';

const chatDialogVisible = ref(false);
const selectedContact = ref({});

// 打开聊天记录
const openChat = (row) => {
  selectedContact.value = row;
  chatDialogVisible.value = true;
};
const [BasicModal, modalApi] = useVbenModal({
  onCancel: handleCancel,
  onConfirm: handleSubmit,
  onOpenChange: handleOpenChange,
});

const [registerDescription, { setDescProps }] = useDescription({
  column: 1,
  schema: [
    {
      field: 'id',
      label: $t('page.用户ID'),
    },
    {
      field: 'account',
      label: $t('page.用户名'),
    },
    {
      field: 'nickName',
      label: $t('page.昵称'),
    },
  ],
});

const [BasicForm, formApi] = useVbenForm({
  schema: [
    {
      component: 'Select',
      fieldName: 'accountId',
      label: $t('page.客服'),
      rules: 'required',
      // wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
    },

  ],
  showDefaultActions: false,
  commonConfig: {
    formItemClass: 'col-span-2',
    labelWidth: 60,
    componentProps: {
      class: 'w-full mt-2',
    },
  },
});
/**
 *
 * 初始化坐席下拉选项
 * */
async function setupBindSeatsOptions() {
  const listResp = await externalSysUserPage({
    page: 1,
    pageSize: 10000,
  });
  //console.log("setupBindSeatsOptions",listResp)
  const options = listResp.items.map((item) => ({
    label: item.account+"/"+item.nickName,
    value: item.id,
  }));

  const placeholder = options.length > 0 ? '请选择' : '暂无坐席';
  formApi.updateSchema([
    {
      componentProps: { options, placeholder },
      fieldName: 'accountId',
      wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
    },
  ]);
}

async function handleOpenChange(open: boolean) {
  if (!open) {
    return null;
  }
  const row = modalApi.getData() as { record: SysUser };
  console.log("handleOpenChange",row)
  // setDescProps({ data: record }, true);
  // await setupBindSeatsOptions();
  openChat(row)
}

async function handleSubmit() {
  try {
    modalApi.modalLoading(true);
    const { valid } = await formApi.validate();
    if (!valid) {
      return;
    }
    const data = await formApi.getValues();
    const { uids } = modalApi.getData() as { record: SysUser };
    data.uids=uids;
    await externalCustomerSystemBatchAssignment(data as IUpdateSysUserRequest);
    emit('reload');
    message.success($t('page.操作成功'));
    handleCancel();
  } catch (error) {
    console.error(error);
  } finally {
    modalApi.modalLoading(false);
  }
}

async function handleCancel() {
  modalApi.close();
  await formApi.resetForm();
}
</script>

<template>
  <BasicModal
    :close-on-click-modal="false"
    :fullscreen-button="false"
    :title="$t('聊天记录')"
    class="w-[60%] h-[80%]"
    :showCancelButton="false"
    :showConfirmButton="false"
  >
    <ChatDialog
      :contact-info="selectedContact"
      :visible="chatDialogVisible"
      @close="chatDialogVisible = false"
    />
  </BasicModal>
</template>
