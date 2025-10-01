<script setup lang="ts">
import type { IUpdateSysUserRequest, SysUser } from '#/api/core/sys/user/model.d';

import { useVbenModal, z } from '@vben/common-ui';
import { message } from 'ant-design-vue';
import { useVbenForm } from '#/adapter/form';
import { externalSysUserResetPwd,externalQuickMessagesAdd ,} from '#/api';
import { Description, useDescription } from '#/components/description';
import {$t} from "@vben/locales";
import { useAppConfig } from '@vben/hooks';
import { sm2 } from 'sm-crypto';
const { sm2PublicKey } = useAppConfig(import.meta.env, import.meta.env.PROD);
const emit = defineEmits<{ reload: [] }>();

const [BasicModal, modalApi] = useVbenModal({
  onCancel: handleCancel,
  onConfirm: handleSubmit,
  onOpenChange: handleOpenChange,
});

const [registerDescription, { setDescProps }] = useDescription({
  column: 1,
  schema: [
    // {
    //   field: 'uid',
    //   label: $t('坐席号'),
    // },
    // {
    //   field: 'contactId',
    //   label: $t('联系人'),
    // },
  ],
});

const [BasicForm, formApi] = useVbenForm({
  schema: [
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.请输入'),
      },
      fieldName: 'contactsname',
      label:$t('联系人名称'),
      rules:"required"
      // rules: z
      //   .string()
      //   .min(5, { message: $t('page.密码长度为')+' 5 - 20' })
      //   .max(20, { message:  $t('page.密码长度为')+' 5 - 20' }),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.请输入'),
      },
      fieldName: 'contacts',
      label:$t('联系人手机号'),
      rules:"required"
      // rules: z
      //   .string()
      //   .min(5, { message: $t('page.密码长度为')+' 5 - 20' })
      //   .max(20, { message:  $t('page.密码长度为')+' 5 - 20' }),
    },


    // {
    //   component: 'Select',
    //   fieldName: 'newUid',
    //   label: '新坐席号',
    //   rules: 'required',
    //   componentProps: {
    //     class: 'w-full',
    //     optionFilterProp: 'label',
    //     optionLabelProp: 'label',
    //     showSearch: true,
    //   },
    //
    // },
    // {
    //   component: 'Switch',
    //   fieldName: 'payload.noadd',
    //   label: '特殊通道',
    //   rules: 'required',
    //   defaultValue:true
    // },
  ],
  showDefaultActions: false,
  commonConfig: {
    // formItemClass: 'col-span-2',
    labelWidth: 100,
    // componentProps: {
    //   class: 'w-full',
    // },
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
async function setupUidOptions() {
  const record = modalApi.getData() as { record: SysUser };
  //console.log("chatStore.getAccountUids",chatStore.getAccountUids)
  let uids = chatStore.getAccountUids.filter(accout => accout !== record.uid);

  const options = uids.map((item) => ({
    label: item,
    value:item,
  }));

  const placeholder = options.length > 0 ? '请选择' : '暂无坐席号';

  formApi.updateSchema([
    {
      componentProps: { options, placeholder },
      fieldName: 'newUid',
      wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
    },
  ]);
}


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

    // let result=await externalQuickMessagesAdd(data as IUpdateSysUserRequest);
    // message.success($t('page.操作成功'));
    // handleCancel()
    emit('reload',data)
    handleCancel()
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
    :title="$t('添加名片信息')"
  >
    <div class="flex flex-col gap-[12px]">
<!--      <Description @register="registerDescription" />-->
      <BasicForm />
    </div>
  </BasicModal>
</template>
