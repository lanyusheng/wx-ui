<script setup lang="ts">
import type { IUpdateSysUserRequest, SysUser } from '#/api/core/sys/user/model.d';

import { useVbenModal, z } from '@vben/common-ui';
import { Col, Input, message, Row } from "ant-design-vue";
import { useVbenForm } from '#/adapter/form';
import { externalSysUserResetPwd,initChatConversation,groupList ,groupAdd} from '#/api';
import { Description, useDescription } from '#/components/description';
import {$t} from "@vben/locales";
import { useAppConfig } from '@vben/hooks';
import { sm2 } from 'sm-crypto';
const { sm2PublicKey } = useAppConfig(import.meta.env, import.meta.env.PROD);
const emit = defineEmits<{ reload: [],reloadGroup:[] }>();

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
  ],
});






const [BasicForm, formApi] = useVbenForm({
  schema: [
    {
      component: 'Input',
      fieldName: 'groupName',
      label: '分组名称',
      rules: 'required',
    },
    {
      component: 'Input',
      fieldName: 'remarks',
      label: '分组备注',
      // rules: 'required',
    },
  ],
  showDefaultActions: false,
  commonConfig: {
    formItemClass: 'col-span-2',
    labelWidth: 90,
    componentProps: {
      class: 'w-full mt-2',
    },
  },
});


/**
 *
 * 初始化分组
 * */
async function setupFriendGroupOptions() {
  const listResp = await groupList({
    page: 1,
    pageSize: 10000,
  });

  const options = listResp.map((item) => ({
    label: item.groupName,
    value: item.id,
  }));

  const placeholder = options.length > 0 ? '请选择' : '暂无分组';

  formApi.updateSchema([
    {
      componentProps: { options, placeholder },
      fieldName: 'groupId',
      wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
    },
  ]);
}


async function handleOpenChange(open: boolean) {
  if (!open) {
    return null;
  }
  await setupFriendGroupOptions();
  const record = modalApi.getData() as { record: SysUser };
  setDescProps({ data: record }, true);
  await formApi.setValues({ ids: record.ids });
}

async function handleSubmit() {
  try {
    modalApi.modalLoading(true);
    const { valid } = await formApi.validate();
    if (!valid) {
      return;
    }
    // const record = modalApi.getData() as { record: SysUser };
    const data = await formApi.getValues();
    // data.passwordNew = sm2.doEncrypt(data.passwordNew, sm2PublicKey);
    // data.uid=record.uid;
    let result=await groupAdd(data as IUpdateSysUserRequest);
    emit('reload');
    emit('reloadGroup');
    message.success($t('page.操作成功'));
    handleCancel();
    return;
    // message.error($t('page.操作失败'))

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
    :title="$t('新增分组')"
  >
    <div class="flex flex-col gap-[12px]">
      <BasicForm />
    </div>
  </BasicModal>
</template>
