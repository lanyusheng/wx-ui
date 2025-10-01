<script setup lang="tsx">
import { Avatar, Button, Input, Spin, message } from 'ant-design-vue';
import { computed, defineProps, nextTick, ref } from 'vue';
// import { useI18n } from 'vue-i18n';
// import { Icon } from '@iconify/vue';

import {
  modiflyNickName,
  modiflyHeadImage,
  modiflySignature,
} from '#/api/core/externalCustomerSystem';
import { uploadFile } from '#/api/core/history/list';

// const { t } = useI18n();

interface UidInfo {
  id: string;
  online: number;
  state: number;
  uid: string;
  groupId: string;
  groupName: string;
  tenantId: string;
  nickName: string;
  signature: string | null;
  headImage: string;
  bindSeats: string;
  createTime: string;
}

interface Props {
  record: UidInfo;
  statusMap: Record<string | number, string>;
  colorMap: Record<string | number, string>;
  sexMap: Record<string | number, string>;
  statusBgColorMap: Record<string | number, string>;
}

// const record: UidInfo = {
//     id: 'usr_8472916305',
//     online: 1,
//     state: 0,
//     uid: 'uid_937465',
//     groupId: 'grp_2023',
//     groupName: '客服一组',
//     tenantId: 'tenant_789456',
//     nickName: '张小明',
//     signature: '专业解决您的问题，竭诚为您服务！',
//     headImage: 'https://randomuser.me/api/portraits/men/32.jpg',
//     bindSeats: 'SEAT_001,SEAT_002',
//     createTime: '2023-12-15 09:30:45'
// }

const props = defineProps<Props>();
const uRecord = ref<UidInfo>(props.record);

// 移除 isEditingUsername，改为分别控制每个字段的编辑状态
const isEditingNickname = ref(false);
const isEditingSignature = ref(false);
const editedUsername = ref('');
const editedSignature = ref('');
const usernameError = ref('');
const usernameLoading = ref(false);

const avatarStyle = computed(() => ({
  width: '66px',
  height: '66px',
  background: '#ffecd2',
  border: '3px solid #fff',
  boxShadow: '0px 0px 4px 0px rgba(0, 0, 0, 0.3)',
  borderRadius: '4px',
  fontWeight: '500',
  fontSize: '20px',
  lineHeight: '48px',
  color: '#1a1a1a',
  cursor: 'pointer',
}));

const emit = defineEmits(['update:record']);

// 上传文件ref
const fileInputRef = ref<HTMLInputElement | null>(null);

// 点击头像
const handleAvatarClick = () => {
  fileInputRef.value?.click();
};

// 上传文件
const handleFileChange = async (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];

  if (!file) return;

  // 仅允许上传图片
  if (!file.type.startsWith('image/')) {
    message.error('只能上传图片文件');
    return;
  }

  try {
    const data = {
      file: file,
    };
    const fileResp: any = await uploadFile({ mp3cv: false, ...data });
    const res = await modiflyHeadImage({
      uid: uRecord.value.uid,
      imageFileUrl: fileResp,
    });

    if (res.success) {
      message.success('更新成功');

      const url = fileResp.replace(/-internal/g, '');
      emit('update:record', { ...uRecord.value, headImage: url });
      uRecord.value.headImage = url;
    } else {
      message.error(res?.errmsg || '更新失败');
    }
  } catch (error) {
    console.error('Upload failed:', error);
    message.error('上传失败');
  }

  // 清空文件
  target.value = '';
};

// 添加 refs
const nicknameInputRef = ref();
const signatureInputRef = ref();

// 双击编辑昵称
const handleNicknameDoubleClick = () => {
  if (isEditingSignature.value) {
    handleSignatureSave();
  }
  editedUsername.value = uRecord.value.nickName || '';
  isEditingNickname.value = true;
  nextTick(() => {
    nicknameInputRef.value?.focus();
  });
};

// 双击编辑签名
const handleSignatureDoubleClick = () => {
  if (isEditingNickname.value) {
    handleNicknameSave();
  }
  editedSignature.value = uRecord.value.signature || '';
  isEditingSignature.value = true;
  nextTick(() => {
    signatureInputRef.value?.focus();
  });
};

// 保存昵称
const handleNicknameSave = async () => {
  if (
    !editedUsername.value ||
    editedUsername.value === uRecord.value.nickName
  ) {
    isEditingNickname.value = false;
    return;
  }

  const regex = /^[\u4e00-\u9fa5a-zA-Z0-9_]{2,32}$/;
  if (!regex.test(editedUsername.value)) {
    usernameError.value = '用户名只能包含中文、英文、数字和下划线，长度2-32位';
    return;
  }

  usernameLoading.value = true;
  try {
    const res = await modiflyNickName({
      uid: uRecord.value.uid,
      nickName: editedUsername.value,
    });

    if (res.success) {
      message.success('更新成功');
      emit('update:record', {
        ...uRecord.value,
        nickName: editedUsername.value,
      });
      uRecord.value.nickName = editedUsername.value;
      isEditingNickname.value = false;
      usernameError.value = '';
    } else {
      message.error(res?.errmsg || '更新失败');
    }
  } catch (error) {
    console.error('Update failed:', error);
    message.error('更新失败');
  } finally {
    usernameLoading.value = false;
  }
};

// 保存签名
const handleSignatureSave = async () => {
  if (editedSignature.value === uRecord.value.signature) {
    isEditingSignature.value = false;
    return;
  }

  try {
    const res = await modiflySignature({
      uid: uRecord.value.uid,
      signature: editedSignature.value,
    });

    if (res.success) {
      message.success('更新成功');
      emit('update:record', {
        ...uRecord.value,
        signature: editedSignature.value,
      });
      uRecord.value.signature = editedSignature.value;
      isEditingSignature.value = false;
    } else {
      message.error(res?.errmsg || '更新失败');
    }
  } catch (error) {
    console.error('Update failed:', error);
    message.error('更新失败');
  }
};

// 处理输入框按键事件
const handleNicknameKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    handleNicknameSave();
  } else if (e.key === 'Escape') {
    e.preventDefault();
    isEditingNickname.value = false;
  }
};

const handleSignatureKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Enter' && e.ctrlKey) {
    e.preventDefault();
    handleSignatureSave();
  } else if (e.key === 'Escape') {
    e.preventDefault();
    isEditingSignature.value = false;
  }
};

// 处理失去焦点事件
const handleNicknameBlur = () => {
  // 移除 setTimeout，直接保存
  handleNicknameSave();
};

const handleSignatureBlur = () => {
  // 移除 setTimeout，直接保存
  handleSignatureSave();
};

const allInfoSave = handleNicknameSave;
</script>

<template>
  <div class="robot-info-card">
    <div class="card-header">
      <div class="avatar-wrapper" @click="handleAvatarClick">
        <Avatar :style="avatarStyle" :src="uRecord?.headImage"> </Avatar>
        <input
          ref="fileInputRef"
          type="file"
          accept="image/*"
          style="display: none"
          @change="handleFileChange"
        />
        <div class="avatar-mask">
          <Icon
            icon="material-symbols:photo-camera-outline"
            class="camera-icon"
          />
          <span class="mask-text">更换头像</span>
        </div>
      </div>
      <div class="header-info">
        <div class="editable" @dblclick="handleNicknameDoubleClick">
          <template v-if="!isEditingNickname">
            {{ uRecord.nickName || '暂无昵称' }}
            <Icon icon="material-symbols:edit-outline" class="edit-icon" />
          </template>
          <template v-else>
            <Input
              ref="nicknameInputRef"
              v-model:value="editedUsername"
              class="title-input"
              :maxlength="32"
              @keydown="handleNicknameKeydown"
              @blur="handleNicknameBlur"
            />
            <div v-if="usernameError" class="error">{{ usernameError }}</div>
          </template>
        </div>
        <div class="editable" @dblclick="handleSignatureDoubleClick">
          <template v-if="!isEditingSignature">
            {{ uRecord.signature || '暂无个性签名' }}
            <Icon icon="material-symbols:edit-outline" class="edit-icon" />
          </template>
          <template v-else>
            <Input.TextArea
              ref="signatureInputRef"
              v-model:value="editedSignature"
              class="signature-input"
              :maxlength="200"
              :auto-size="{ minRows: 2, maxRows: 4 }"
              @keydown="handleSignatureKeydown"
              @blur="handleSignatureBlur"
            />
          </template>
        </div>
        <div class="edit-tip">
          <Icon icon="ri:information-line" class="info-icon" />
          双击文字可进行编辑
        </div>
      </div>
    </div>
    <ASpin :spinning="usernameLoading" size="large">
      <!-- Remove the duplicate info section -->
    </ASpin>
  </div>
</template>

<style lang="scss" scoped>
.robot-info-card {
  width: 330px;
  padding: 20px;
  background: var(--chat-bg-color) !important;
  border-radius: 12px;
  // box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);

  .card-header {
    display: flex;
    align-items: flex-start;
    gap: 20px;

    .avatar-wrapper {
      position: relative;
      display: inline-block;
      cursor: pointer;
      flex-shrink: 0;

      :deep(.ant-avatar) {
        width: 56px;
        height: 56px;
        background: #ffecd2;
        border: 2px solid #fff;
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
        border-radius: 6px;
        font-weight: 500;
        font-size: 20px;
        line-height: 56px;
        color: #1a1a1a;
      }

      .avatar-mask {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.4);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        opacity: 0;
        transition: opacity 0.2s ease;
        border-radius: 6px;

        .camera-icon {
          font-size: 18px;
          color: #fff;
        }

        .mask-text {
          font-size: 12px;
          color: #fff;
          margin-top: 4px;
        }
      }

      &:hover .avatar-mask {
        opacity: 1;
      }
    }

    .header-info {
      flex: 1;
      min-width: 0;

      .editable {
        position: relative;
        cursor: pointer;
        margin-bottom: 8px;
        display: flex;
        align-items: center;
        gap: 8px;

        .edit-icon {
          font-size: 16px;
          color: #8c8c8c;
          opacity: 0;
          transition: opacity 0.2s ease;
        }

        &:hover .edit-icon {
          opacity: 1;
        }
      }

      .title {
        font-size: 18px;
        font-weight: 600;
        color: #1a1a1a;
        margin-bottom: 8px;
        height: 36px;
        line-height: 36px;
      }

      .signature {
        font-size: 14px;
        color: #666;
        line-height: 1.6;
        min-height: 32px;
        margin-bottom: 12px;
      }

      .edit-tip {
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: 12px;
        color: #8c8c8c;
        padding: 8px 0;
        margin-top: 4px;
        border-top: 1px dashed #e8e8e8;

        .info-icon {
          font-size: 14px;
          color: #40a9ff;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(4px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        animation: fadeIn 0.3s ease-out;
      }

      .title-input {
        width: 100%;
        margin: 4px 0;

        :deep(.ant-input) {
          height: 36px;
          font-size: 18px;
          font-weight: 600;
          padding: 4px 12px;
          border-radius: 6px;
        }
      }

      .signature-input {
        width: 100%;
        margin: 4px 0;

        :deep(.ant-input) {
          font-size: 14px;
          line-height: 1.6;
          padding: 6px 12px;
          min-height: 32px;
          resize: none;
          border-radius: 6px;
        }
      }

      .title-input,
      .signature-input {
        :deep(.ant-input) {
          border: 1px solid #d9d9d9;
          transition: all 0.2s ease;

          &:hover {
            border-color: #40a9ff;
          }

          &:focus {
            border-color: #40a9ff;
            box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.1);
          }
        }
      }
    }
  }
}

.error {
  color: #ff4d4f;
  font-size: 12px;
  margin-top: 4px;
  padding-left: 12px;
}
</style>
