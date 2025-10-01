<template>
  <div class="scan-login-container">
    <div class="scan-login-content">
      <!-- 二维码显示区域 -->
      <div class="qr-code-container">
        <img
          v-if="qrCodeImage"
          :src="qrCodeImage"
          alt="扫码登录"
          class="qr-code-image"
        />
        <div v-else class="loading-placeholder">
          <div class="loading-spinner"></div>
          <p>正在生成二维码...</p>
        </div>
      </div>

      <!-- 状态文本 -->
      <div class="status-text" :class="statusClass">
        {{ statusText }}
      </div>

      <!-- 操作按钮 -->
      <div class="action-buttons">
        <a-button @click="refreshQrCode" :loading="isLoading">
          刷新二维码
        </a-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue';
import { message } from 'ant-design-vue';
import { EventSourcePolyfill } from 'event-source-polyfill';
import { useAccessStore } from '@vben/stores'
interface ScanLoginData {
  Code: number;
  Content: string;
  Title: string;
}

const props = defineProps<{
  visible: boolean;
  apiUrl?: string;
  token?: string; // 可选：JWT 或已带 Bearer 前缀
}>();

const emit = defineEmits<{
  success: [data: any];
  error: [error: any];
  close: [];
}>();

// 响应式数据
const qrCodeImage = ref<string>('');
const statusText = ref<string>('正在连接服务器...');
const isLoading = ref<boolean>(false);
const eventSource = ref<EventSource | EventSourcePolyfill | null>(null);

// 状态样式类
const statusClass = ref<string>('status-loading');

// 建立 SSE 连接（使用 EventSourcePolyfill，并通过 headers 携带 Authorization）
const connectSSE = () => {
  if (eventSource.value) {
    eventSource.value.close();
  }
  const accessStore = useAccessStore();
  const baseUrl = props.apiUrl || 'http://8.217.130.45:38383/Api/Scan/ScanLogin';

  // 优先使用 props.token，其次尝试从本地存储读取（可按需删除本地读取逻辑）
  const fromProps = (props.token || '').trim();
  const fromStorage = (localStorage.getItem('token') || '').trim();
  const raw = fromProps || fromStorage;
  const authHeader = raw ? (raw.startsWith('Bearer ') ? raw : `Bearer ${raw}`) : '';

  eventSource.value = new EventSourcePolyfill(baseUrl, {
    headers: { Authorization: 'Bearer '+accessStore.accessToken } ,
    // withCredentials: true, // 如果后端使用 Cookie 会话再打开
    heartbeatTimeout: 60000,
  });

  eventSource.value.onmessage = (event) => {
    try {
      const data: ScanLoginData = JSON.parse(event.data);
      handleSSEMessage(data);
    } catch (error) {
      console.error('解析 SSE 数据失败:', error);
      statusText.value = '数据解析失败';
      statusClass.value = 'status-error';
    }
  };

  eventSource.value.onerror = (error) => {
    console.error('SSE 连接错误:', error);
    statusText.value = '连接失败，请检查网络';
    statusClass.value = 'status-error';
    isLoading.value = false;
  };

  eventSource.value.onopen = () => {
    console.log('SSE 连接已建立');
    statusText.value = '正在生成二维码...';
    statusClass.value = 'status-loading';
  };
};

// 处理 SSE 消息
const handleSSEMessage = (data: ScanLoginData) => {
  switch (data.Code) {
    case 1:
      // 显示二维码
      qrCodeImage.value = `data:image/png;base64,${data.Content}`;
      statusText.value = data.Title || '请使用微信扫描二维码';
      statusClass.value = 'status-waiting';
      isLoading.value = false;
      break;
    case 2:
      // 扫码登录成功
      statusText.value = data.Title || '登录成功！';
      statusClass.value = 'status-success';
      message.success('登录成功！');
      emit('success', data);
      closeConnection();
      break;
    case 0:
      // 倒计时/提示信息
      statusText.value = data.Title || '等待扫码...';
      statusClass.value = 'status-waiting';
      break;

    case -1:
      // 超时未扫码
      statusText.value = '扫码结束,登录失败，请点击“刷新二维码”重新获取';
      statusClass.value = 'status-error';
      message.warning('扫码结束,登录失败，请点击“刷新二维码”重新获取');
      emit('error', { ...data, reason: 'timeout' });
      closeConnection();
      break;

    case -2:
      // 登录失败（保留原语义；若后端有其它“成功”码，请告知再同步）
      statusText.value = '登录失败，请重试';
      statusClass.value = 'status-error';
      message.error('登录失败，请重试');
      emit('error', data);
      closeConnection();
      break;

    default:
      // 其他状态
      statusText.value = data.Title || '等待扫码...';
      statusClass.value = 'status-waiting';
      break;
  }
};

// 刷新二维码
const refreshQrCode = () => {
  isLoading.value = true;
  qrCodeImage.value = '';
  statusText.value = '正在刷新二维码...';
  statusClass.value = 'status-loading';
  connectSSE();
};

// 关闭连接
const closeConnection = () => {
  if (eventSource.value) {
    eventSource.value.close();
    eventSource.value = null;
  }
};

// 关闭弹框
const closeModal = () => {
  closeConnection();
  emit('close');
};

// 组件挂载时建立连接
onMounted(() => {
  connectSSE();
});

// 组件卸载时关闭连接
onUnmounted(() => {
  closeConnection();
});

// 监听 visible 变化
watch(() => props.visible, (newVal) => {
  if (newVal) {
    connectSSE();
    console.log("创建sse链接开始");
  } else {
    closeConnection();
  }
}, {
  immediate: true
});
</script>

<style scoped>
.scan-login-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
  min-height: 400px;
  width: 100%;
  height: 100%;
}

.scan-login-content {
  text-align: center;
  max-width: 300px;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.qr-code-container {
  margin-bottom: 20px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.qr-code-image {
  max-width: 200px;
  max-height: 200px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  display: block;
  margin: 0 auto;
}

.loading-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 200px;
  height: 200px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background: #f5f5f5;
  margin: 0 auto;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #07c160;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 10px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.status-text {
  margin-bottom: 20px;
  font-size: 16px;
  font-weight: 500;
  text-align: center;
  width: 100%;
}

.status-loading {
  color: #1890ff;
}

.status-waiting {
  color: #52c41a;
}

.status-success {
  color: #52c41a;
}

.status-error {
  color: #ff4d4f;
}

.action-buttons {
  display: flex;
  gap: 12px;
  justify-content: center;
  align-items: center;
  width: 100%;
}
</style>
