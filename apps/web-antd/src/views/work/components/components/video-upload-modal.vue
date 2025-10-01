




<script lang="ts" setup>
import { useVbenModal, z } from '@vben/common-ui';

import { ref, watch, computed ,defineEmits} from 'vue'
import { Description, useDescription } from '#/components/description';
import { useAppConfig } from '@vben/hooks';
import {$t} from "@vben/locales";
import { PlusOutlined } from '@vben/icons';
// import type { UploadChangeParam, UploadFile } from 'ant-design-vue'
import { Alert, message  } from 'ant-design-vue'
// import { FILE_DISPLAY_PREFIX, parseFileRespon, UPLOAD_URL, getVideoFrameImage } from '@/api/upload'
import { useVbenForm } from "#/adapter/form";
import type { SysUser } from "#/api/core/sys/user/model";


// const emit = defineEmits<{ reload: [] }>();
const accept = ref(['mp4', 'avi']);
const maxNumber = ref(5);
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
// const fileList = ref<string[]>([]);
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
    //组装图片消息
    let dataTemp={
      text:data.text,
      urls:fileList.value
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

interface Props {
  showThumbnail?: boolean
  limit?: number
  fileSize?: number
  requiresUpload?: boolean
  acceptType?: string
  text?: string
  value?: string | string[]
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  showThumbnail: false,
  limit: 1,
  fileSize: 0,
  requiresUpload: false,
  acceptType: '.mp4, .3gp, .rmvb, .wmv, .flv, .avi',
  text: '点击上传',
  value: '',
  disabled: false
})

const emit = defineEmits<{
  (e: 'change', value: string | string[]): void
  (e: 'update:value', value: string | string[]): void
}>()

// 状态定义
const fileList = ref<UploadFile[]>([])
const previewVisible = ref(false)
const videoUrl = ref('')
const uploadVideo = `${UPLOAD_URL}/files`
import { uploadFile } from '#/api/';
// 生成唯一ID
const generateUid = (): string => `-${Math.floor(Math.random() * 10000 + 1)}`

// 获取文件名
const getFileName = (path: string): string => {
  if (path.lastIndexOf('\\') >= 0) {
    path = path.replace(/\\/g, '/')
  }
  return path.substring(path.lastIndexOf('/') + 1)
}

// 初始化文件列表
const initFileList = async (paths: string) => {
  if (!paths) {
    fileList.value = []
    return
  }

  const arr = paths.split(',')
  const newFileList: UploadFile[] = []

  for (const path of arr) {
    const fileItem: UploadFile = {
      uid: generateUid(),
      name: getFileName(path),
      status: 'done',
      url: props.showThumbnail ? await getVideoFrameImage(FILE_DISPLAY_PREFIX + path) : FILE_DISPLAY_PREFIX + path,
      response: {
        code: 10000,
        status: 'history',
        message: path,
        result: [path]
      }
    }
    newFileList.push(fileItem)
  }

  fileList.value = newFileList
}

// 监听值变化
watch(() => props.value, (newVal) => {
  if (Array.isArray(newVal)) {
    initFileList(newVal.join(','))
  } else {
    initFileList(newVal)
  }
}, { immediate: true })

// 处理上传前校验
const beforeUpload = (file: File) => {
  if (props.fileSize > 0) {
    const isLtSize = file.size / 1024 / 1024 < props.fileSize
    if (!isLtSize) {
      message.error(`视频大小不能超过 ${props.fileSize}MB!`)
      return false
    }
  }
  return true
}

// 处理上传状态变化
const handleChange = async (info: UploadChangeParam) => {
  const { file, fileList: newFileList } = info

  fileList.value = newFileList

  if (file.status === 'done') {
    if (file.response?.code === 10000) {
      const fileIndex = newFileList.length - 1
      const filePath = parseFileRespon(file.response)

      if (props.showThumbnail) {
        try {
          const thumbnail = await getVideoFrameImage(FILE_DISPLAY_PREFIX + filePath)
          fileList.value[fileIndex].url = thumbnail
        } catch (error) {
          console.error('获取缩略图失败:', error)
        }
      } else {
        fileList.value[fileIndex].url = FILE_DISPLAY_PREFIX + filePath
      }

      emit('change', getUrls())
    } else {
      message.error('上传视频失败!')
      fileList.value.pop()
    }
  } else if (file.status === 'removed') {
    emit('change', getUrls())
  }
}

// 处理预览
const handlePreview = (file: UploadFile) => {
  videoUrl.value = FILE_DISPLAY_PREFIX + file.response?.message
  previewVisible.value = true
}

// 处理预览取消
const handleVideoCancel = () => {
  previewVisible.value = false
  document.querySelectorAll('video').forEach(video => video.pause())
}

// 获取上传的视频地址
const getUrls = (): string => {
  return fileList.value
    .map(item => item.response ?
      parseFileRespon(item.response) :
      item.url?.replace('/uploads', '')
    )
    .filter(Boolean)
    .join(',')
}

// 获取视频信息
const getVideoInfo = (file: File): Promise<{
  thumbnail: string
  width: number
  height: number
  videoName: string
}> => {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => {
      const video = document.createElement('video')
      video.src = reader.result as string
      video.currentTime = 3

      video.oncanplay = () => {
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')!
        canvas.width = 100
        canvas.height = 100
        video.width = 100
        video.height = 100

        ctx.drawImage(video, 0, 0, video.width, video.height)

        resolve({
          thumbnail: canvas.toDataURL('image/png'),
          width: video.videoWidth,
          height: video.videoHeight,
          videoName: file.name
        })
      }
    }
  })
}
</script>


<template>
  <BasicModal
    :close-on-click-modal="false"
    :fullscreen-button="false"
    :title="$t('page.重置密码')"
  >
    <div class="flex flex-col gap-[12px]">
      <Alert :message="uploadMessage" show-icon type="info">aaa</Alert>
      <a-upload
        listType="picture-card"
        :accept="acceptType"
        :action="uploadVideo"
        :fileList="fileList"
        :multiple="false"
        :disabled="disabled"
        @preview="handlePreview"
        :beforeUpload="beforeUpload"
        @change="event => handleChange(event, 'fileList')"
        v-decorator="['fileList', {rules:[{required: requiresUpload, message: '请上传视频!'}]}]"
      >
        <div v-if="fileList.length < limit"> <a-icon type="plus"/> </div>
      </a-upload>
      <a-modal :visible="previewVisible" :footer="null" @cancel="handleVideoCancel">
        <video alt="example" style="width: 100%" :src="videoUrl" controls>
          当前浏览器不支持 video 功能
        </video>
      </a-modal>

      <BasicForm />
    </div>







  </BasicModal>
</template>
