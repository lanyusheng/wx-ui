<script setup lang="ts">
import type { IUpdateSysUserRequest, SysUser } from '#/api/core/sys/user/model.d';

import { useVbenModal, z } from '@vben/common-ui';
import { message } from 'ant-design-vue';
import { useVbenForm } from '#/adapter/form';
import { externalSysUserResetPwd } from '#/api';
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
      component: 'Input',
      dependencies: {
        show: () => false,
        triggerFields: [''],
      },
      fieldName: 'id',
      label: '用户ID',
      rules: 'required',
    },
    {
      component: 'InputPassword',
      componentProps: {
        placeholder: $t('page.请输入')+' '+$t('page.新的密码'),
      },
      fieldName: 'passwordNew',
      label:$t('page.新的密码'),
      rules: z
        .string()
        .min(5, { message: $t('page.密码长度为')+' 5 - 20' })
        .max(20, { message:  $t('page.密码长度为')+' 5 - 20' }),
    },
  ],
  showDefaultActions: false,
  commonConfig: {
    labelWidth: 120,
  },
});

async function handleOpenChange(open: boolean) {
  if (!open) {
    return null;
  }
  const { record } = modalApi.getData() as { record: SysUser };
  setDescProps({ data: record }, true);
  await formApi.setValues({ id: record.id });
}

async function handleSubmit() {
  try {
    modalApi.modalLoading(true);
    const { valid } = await formApi.validate();
    if (!valid) {
      return;
    }
    const data = await formApi.getValues();
    data.passwordNew = sm2.doEncrypt(data.passwordNew, sm2PublicKey);
    await externalSysUserResetPwd(data as IUpdateSysUserRequest);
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
    :title="$t('page.重置密码')"
  >
    <div class="flex flex-col gap-[12px]">
      <Description @register="registerDescription" />
      <BasicForm />
    </div>
  </BasicModal>
</template>
