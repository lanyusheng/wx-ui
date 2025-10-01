<script setup lang="ts">
import type { IUpdateSysUserRequest, SysUser } from '#/api/core/sys/user/model.d';

import { useVbenModal } from '@vben/common-ui';
import { message } from 'ant-design-vue';
import { useVbenForm } from '#/adapter/form';
import { externalQuickMessagesAdd, } from '#/api';
import { useDescription } from '#/components/description';
import { $t } from "@vben/locales";
import { useAppConfig } from '@vben/hooks';
import { sm2 } from 'sm-crypto';
const emit = defineEmits<{ reload: [] }>();

const [BasicModal, modalApi] = useVbenModal({
  onCancel: handleCancel,
  onConfirm: handleSubmit,
  onOpenChange: handleOpenChange,
});

const [BasicForm, formApi] = useVbenForm({
  schema: [
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.请输入') + ' ' + $t('回复内容'),
      },
      fieldName: 'context',
      label: $t('回复内容'),
      rules: 'required',
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.请输入') + ' ' + $t('备注'),
      },
      fieldName: 'desc',
      label: $t('备注'),
      rules: 'required',
    },
  ],
  showDefaultActions: false,
  commonConfig: {
    labelWidth: 100,
  },
});

async function handleOpenChange(open: boolean) {
  if (!open) {
    return null;
  }
  // await setupUidOptions();
  // const record = modalApi.getData() as { record: SysUser };
  // setDescProps({ data: record }, true);
  // await formApi.setValues({ id: record.id,uid: record.uid,payload:{
  //     of:null,
  //     noadd:true
  //   } });
}

import { useChatStore } from '#/store/chat'
const chatStore = useChatStore()
/**
 *
 * 初始化分组
 * */
// async function setupUidOptions() {
//   const record = modalApi.getData() as { record: SysUser };
//   //console.log("chatStore.getAccountUids",chatStore.getAccountUids)
//   let uids = chatStore.getAccountUids.filter(accout => accout !== record.uid);

//   const options = uids.map((item) => ({
//     label: item,
//     value:item,
//   }));

//   const placeholder = options.length > 0 ? '请选择' : '暂无坐席号';

//   formApi.updateSchema([
//     {
//       componentProps: { options, placeholder },
//       fieldName: 'newUid',
//       wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
//     },
//   ]);
// }

async function handleSubmit() {
  try {
    modalApi.modalLoading(true);
    const { valid } = await formApi.validate();
    if (!valid) {
      return;
    }
    const record = modalApi.getData() as { record: SysUser };
    const data = await formApi.getValues();
    // data.passwordNew = sm2.doEncrypt(data.passwordNew, sm2PublicKey);
    // data.uid=record.uid;
    // data.record=record.contactId;

    let result = await externalQuickMessagesAdd(data as IUpdateSysUserRequest);
    message.success($t('page.操作成功'));
    handleCancel()
    emit('reload')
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
  <BasicModal :close-on-click-modal="false" :fullscreen-button="false" :title="$t('新增快捷回复')">
    <div class="flex flex-col gap-[12px]">
      <BasicForm />
    </div>
  </BasicModal>
</template>
