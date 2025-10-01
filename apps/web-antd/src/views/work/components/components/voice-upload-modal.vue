<script setup lang="ts">
import type { UploadFile } from 'ant-design-vue/es/upload/interface';

import { computed, h, ref, unref } from "vue";

import { useVbenModal } from '@vben/common-ui';
import { ExcelIcon, InBoxIcon } from '@vben/icons';
import {$t} from "@vben/locales";
import { Alert, message, Modal, Switch, Upload } from "ant-design-vue";
import { uploadFile } from '#/api/';
import { externalAiRoleBatchAdd } from '#/api';
import { commonDownloadExcel } from '#/utils/file/download';
import { useVbenForm } from "#/adapter/form";

const emit = defineEmits<{ reload: [] }>();

const UploadDragger = Upload.Dragger;

const [BasicModal, modalApi] = useVbenModal({
  onCancel: handleCancel,
  onConfirm: handleSubmit,
});

const fileList = ref<UploadFile[]>([]);
const checked = ref(false);

async function handleSubmit() {
  try {
    modalApi.modalLoading(true);
    if(fileList.value.length==0){
      message.error( $t('请选择文件'));
      return;
    }

    if (fileList.value.length !== 1) {
      handleCancel();
      return;
    }
    //console.log("fileList",fileList)
    //console.log("fileList.originFileObj",fileList.value[0]!.originFileObj)
    // if(){
    // }
    const data = {
      file: fileList.value[0]!.originFileObj as Blob,
      updateSupport: unref(checked),
      mp3cv:fileList.value[0]!.originFileObj.name.indexOf(".ogg")==-1
    };
    //const { code,message }
    let fileRsep= await uploadFile(data);

    let dataTemp={
      text:data.text,
      urls:[fileRsep]

    }
    fileList.value=[];
    emit('reload',dataTemp);
    //console.log("fileRsep",fileRsep)
    handleCancel();
     message.success($t('操作成功'));
  } catch (error) {
    console.warn(error);
    modalApi.close();
  } finally {
    modalApi.modalLoading(false);
  }
}

function handleCancel() {
  modalApi.close();
  fileList.value = [];
  checked.value = false;
}

const accept = ref([
  '.mp3',
  '.wav',
  '.ogg'
]);
const maxNumber = ref(1);
const uploadMessage = computed(() => {
  return `支持 [${accept.value.join(', ')}] 格式 `;
});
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
</script>

<template>
  <BasicModal
    :close-on-click-modal="false"
    :fullscreen-button="false"
    :title="$t('上传音频')"
  >
    <Alert :message="uploadMessage" show-icon type="info">aaa</Alert>
    <!-- z-index不设置会遮挡模板下载loading -->
    <!-- 手动处理 而不是放入文件就上传 -->
    <UploadDragger
      v-model:file-list="fileList"
      :before-upload="() => false"
      :max-count="1"
      :show-upload-list="true"
      :accept="accept"
    >
      <p class="ant-upload-drag-icon flex items-center justify-center">
        <InBoxIcon class="text-primary size-[48px]" />
      </p>
      <p class="ant-upload-text">{{$t('点击或者拖拽到此处上传文件')}} </p>
    </UploadDragger>
    <div class="mt-2 flex flex-col gap-2">

<!--      <BasicForm />-->
    </div>
  </BasicModal>
</template>
