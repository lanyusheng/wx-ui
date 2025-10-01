<script setup lang="ts">
import { computed, ref, defineEmits } from 'vue';
import { message, Modal, Upload, Button, Slider } from 'ant-design-vue';
import type { UploadProps } from 'ant-design-vue';
import { PlusOutlined } from '@ant-design/icons-vue';

const emit = defineEmits(['register', 'reload', 'onUpload']);

// 模态框可见性状态
const visible = ref(false);
const confirmLoading = ref(false);
const chatData = ref(null);

// 图片相关状态
const imageUrl = ref('');
const fileList = ref([]);
const previewVisible = ref(false);
const imageScale = ref(1); // 图片缩放比例
const imageQuality = ref(1); // 图片质量（0.1~1）

// 当前背景图（如果存在）
const currentBackgroundImage = computed(() => {
  // 从localStorage获取已保存的背景图
  const storedImage = localStorage.getItem('chatBackgroundImage');
  return storedImage || '';
});

// 上传前验证
const beforeUpload = (file: File) => {
  const isImage = file.type.startsWith('image/');
  if (!isImage) {
    message.error('您只能上传图片文件!');
    return false;
  }

  const isLt2M = file.size / 1024 / 1024 < 2;
  if (!isLt2M) {
    message.error('图片必须小于2MB!');
    return false;
  }

  // 读取文件并转换为base64
  const reader = new FileReader();
  reader.addEventListener('load', (e) => {
    imageUrl.value = e.target?.result as string;
  });
  reader.readAsDataURL(file);

  // 阻止自动上传
  return false;
};

// 自定义上传方法
const customRequest: UploadProps['customRequest'] = ({ onSuccess }) => {
  // 这里我们不实际上传，而是在保存时处理
  setTimeout(() => {
    onSuccess?.('ok');
  }, 100);
};

// 调整图片比例
const adjustScale = (scale) => {
  imageScale.value = scale;
};

// 保存图片
const handleOk = async () => {
  if (!imageUrl.value) {
    message.warning('请先上传背景图片');
    return;
  }

  confirmLoading.value = true;

  try {
    // 保存背景图到localStorage
    const chatId = chatData.value?.packedid;
    if (chatId) {
      // 保存到特定聊天的背景图
      localStorage.setItem(`chatBackgroundImage:${chatId}`, imageUrl.value);
      console.log('已保存特定聊天背景图');
    }

    // 保存为全局背景图
    currentBackgroundImage.value = imageUrl.value;
    localStorage.setItem('globalChatBackgroundImage', imageUrl.value);

    // 通知父组件背景已更新
    emit('onUpload', imageUrl.value, chatData.value?.packedid);

    message.success('背景图设置成功');
    closeModal();
  } catch (error) {
    console.error('保存背景图失败:', error);
    message.error('保存背景图失败');
  } finally {
    confirmLoading.value = false;
  }
};

// 移除背景图
const handleRemoveBackground = () => {
  const chatId = chatData.value?.packedid;

  if (chatId) {
    // 移除特定聊天的背景图
    localStorage.removeItem(`chatBackgroundImage:${chatId}`);
  }

  // 通知父组件背景已移除
  emit('onUpload', '', chatData.value?.packedid);

  message.success('已移除背景图');
  closeModal();
};

// 打开模态框
const openModal = () => {
  visible.value = true;

  // 从localStorage获取当前聊天ID
  const currentChatId = localStorage.getItem('currentChatId') || '';
  const currentChatUid = localStorage.getItem('currentChatUid') || '';

  // 设置聊天数据
  chatData.value = {
    packedid: currentChatId,
    uid: currentChatUid
  };

  // 尝试加载特定聊天的背景图
  let specificBackground = currentChatId ?
    localStorage.getItem(`chatBackgroundImage:${currentChatId}`) : null;

  // 如果有特定聊天的背景图，优先使用
  if (specificBackground) {
    imageUrl.value = specificBackground;
  }
  // 否则使用全局背景图
  else if (currentBackgroundImage.value) {
    imageUrl.value = currentBackgroundImage.value;
  }
};

// 关闭模态框
const closeModal = () => {
  visible.value = false;
  confirmLoading.value = false;
  imageUrl.value = '';
  fileList.value = [];

  // 清除临时存储的聊天ID
  localStorage.removeItem('currentChatId');
  localStorage.removeItem('currentChatUid');
};

// 预览图片
const handlePreview = () => {
  previewVisible.value = true;
};

// 定义组件接口
defineExpose({
  open: openModal,
  close: closeModal
});
</script>

<template>
  <Modal
    title="更换聊天背景"
    :visible="visible"
    :confirm-loading="confirmLoading"
    @cancel="closeModal"
    :footer="null"
    width="700px"
  >
    <div class="background-upload-container">
      <div class="upload-section">
        <Upload
          v-model:file-list="fileList"
          list-type="picture-card"
          :before-upload="beforeUpload"
          :custom-request="customRequest"
          :show-upload-list="false"
        >
          <div v-if="!imageUrl">
            <PlusOutlined />
            <div class="ant-upload-text">点击上传背景图</div>
          </div>
        </Upload>

        <div class="buttons-container mt-4">
          <Button
            type="primary"
            @click="handleOk"
            :loading="confirmLoading"
            :disabled="!imageUrl"
          >
            保存背景图
          </Button>

          <Button
            danger
            @click="handleRemoveBackground"
            :disabled="!currentBackgroundImage"
            class="ml-3"
          >
            移除背景图
          </Button>

          <Button @click="closeModal" class="ml-3">取消</Button>
        </div>
      </div>

      <div class="preview-section">
        <div v-if="imageUrl" class="image-preview-container">
          <h3>背景图预览</h3>

          <div class="image-controls mt-4">
            <div class="control-item">
              <span>预览缩放:</span>
              <Slider
                v-model:value="imageScale"
                :min="0.5"
                :max="2"
                :step="0.1"
                class="ml-2"
                style="width: 200px"
                @change="adjustScale"
              />
            </div>

            <div class="control-item">
              <span>图片质量:</span>
              <Slider
                v-model:value="imageQuality"
                :min="0.1"
                :max="1"
                :step="0.1"
                class="ml-2"
                style="width: 200px"
              />
            </div>
          </div>

          <div class="image-preview">
            <img
              :src="imageUrl"
              :style="{ transform: `scale(${imageScale})` }"
              class="preview-image"
            />
          </div>
        </div>

        <div class="background-preview" v-if="imageUrl">
          <h3>聊天效果预览</h3>
          <div
            class="preview-chat-area"
            :style="{ backgroundImage: `url(${imageUrl})` }"
          >
            <div class="preview-message sent">
              <div class="preview-bubble">您好，这是一条测试消息</div>
            </div>
            <div class="preview-message received">
              <div class="preview-bubble">您好，我已收到您的消息</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Modal>
</template>

<style scoped>
.background-upload-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.upload-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 20px;
}

.preview-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.image-preview-container {
  width: 100%;
  margin-bottom: 20px;
}

.image-preview {
  height: 300px;
  width: 100%;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f5f5f5;
  border-radius: 8px;
}

.preview-image {
  max-width: 100%;
  max-height: 100%;
  transition: transform 0.3s ease;
}

.image-controls {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 16px;
}

.control-item {
  display: flex;
  align-items: center;
}

.background-preview {
  width: 100%;
}

.preview-chat-area {
  width: 100%;
  height: 200px;
  background-size: cover;
  background-position: center;
  border-radius: 8px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  overflow-y: auto;
}

.preview-message {
  display: flex;
  margin-bottom: 8px;
}

.preview-message.sent {
  justify-content: flex-end;
}

.preview-message.received {
  justify-content: flex-start;
}

.preview-bubble {
  padding: 8px 12px;
  border-radius: 12px;
  max-width: 80%;
  word-break: break-word;
}

.preview-message.sent .preview-bubble {
  background-color: #e1f3ff;
}

.preview-message.received .preview-bubble {
  background-color: #ffffff;
}

.buttons-container {
  display: flex;
  justify-content: center;
  width: 100%;
}

.mt-2 {
  margin-top: 8px;
}

.mt-4 {
  margin-top: 16px;
}

.ml-2 {
  margin-left: 8px;
}

.ml-3 {
  margin-left: 12px;
}
</style>
