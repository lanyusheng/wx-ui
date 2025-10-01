<script setup lang="ts">
import type { IUpdateSysUserRequest, SysUser } from '#/api/core/sys/user/model.d';

import { useVbenModal, z } from '@vben/common-ui';
import { Alert, message } from "ant-design-vue";
import { useVbenForm } from '#/adapter/form';
import { externalSysUserResetPwd } from '#/api';
import { Description, useDescription } from '#/components/description';
import {$t} from "@vben/locales";
import { useAppConfig } from '@vben/hooks';
import { sm2 } from 'sm-crypto';
import { ImageUpload } from "#/components/upload";
import { computed, ref } from "vue";
const { sm2PublicKey } = useAppConfig(import.meta.env, import.meta.env.PROD);
const emit = defineEmits<{ reload: [] }>();
const accept = ref(['jpg', 'jpeg', 'png', 'gif', 'webp']);
const maxNumber = ref(1);
const uploadMessage = computed(() => {
  return `支持 [${accept.value.join(', ')}] 格式，最多上传 ${maxNumber.value} 张图片`;
});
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
const fileList = ref<string[]>([]);
const [BasicForm, formApi] = useVbenForm({
  schema: [

    {
      component: 'Input',
      componentProps: {
        placeholder: $t('page.请输入')+' '+$t('描述'),
      },
      fieldName: 'text',
      label:$t('描述'),
      // rules: z
      //   .string()
      //   .min(5, { message: $t('page.密码长度为')+' 5 - 20' })
      //   .max(20, { message:  $t('page.密码长度为')+' 5 - 20' }),
    },
  ],
  showDefaultActions: false,
  commonConfig: {
    labelWidth: 35,
  },
});

async function handleOpenChange(open: boolean) {
  if (!open) {
    return null;
  }
  const { record } = modalApi.getData() as { record: SysUser };
  setDescProps({ data: record }, true);
  await formApi.setValues({  });
}

async function handleSubmit() {
  try {
    if(fileList.value.length==0){
      message.error( $t('请选择图片'));
      return;
    }
    modalApi.modalLoading(true);
    const { valid } = await formApi.validate();
    if (!valid) {
      return;
    }
    const data = await formApi.getValues();
    // data.passwordNew = sm2.doEncrypt(data.passwordNew, sm2PublicKey);
    // await externalSysUserResetPwd(data as IUpdateSysUserRequest);
    console.log("dataTemp",fileList.value);
    //组装图片消息
    let dataTemp={
      text:data.text,
      urls: [fileList.value]
    }
    fileList.value=[];
    emit('reload',dataTemp);
    // message.success($t('page.操作成功'));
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
    :title="$t('上传图片')"
  >
    <div class="flex flex-col gap-[12px]">
      <Alert :message="uploadMessage" show-icon type="info">aaa</Alert>
      <ImageUpload
        v-model:value="fileList"
        :accept="accept"
        :max-number="maxNumber"
      />
      <BasicForm />
    </div>
  </BasicModal>
</template>
