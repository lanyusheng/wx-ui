<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';

import { $t } from '@vben/locales';

import { useVbenModal } from '@vben-core/popup-ui';

interface Props {
  // 轮训时间，分钟
  checkUpdatesInterval?: number;
  // 检查更新的地址
  checkUpdateUrl?: string;
}

defineOptions({ name: 'CheckUpdates' });

const props = withDefaults(defineProps<Props>(), {
  checkUpdatesInterval: 1,
  checkUpdateUrl: import.meta.env.BASE_URL || '/',
});

let isCheckingUpdates = false;
const currentVersionTag = ref('');
const lastVersionTag = ref('');
const timer = ref<ReturnType<typeof setInterval>>();

const [UpdateNoticeModal, modalApi] = useVbenModal({
  closable: false,
  closeOnPressEscape: false,
  closeOnClickModal: false,
  onConfirm() {
    lastVersionTag.value = currentVersionTag.value;
    window.location.reload();
    // handleSubmitLogout();
  },
});

async function getVersionTag() {
  try {
    if (
      location.hostname === 'localhost' ||
      location.hostname === '127.0.0.1'
    ) {
      return null;
    }
    const response = await fetch(props.checkUpdateUrl, {
      cache: 'no-cache',
      method: 'HEAD',
    });

    return (
      response.headers.get('etag') || response.headers.get('last-modified')
    );
  } catch {
    console.error('Failed to fetch version tag');
    return null;
  }
}

async function checkForUpdates() {
  const versionTag = await getVersionTag();
  if (!versionTag) {
    return;
  }

  // 首次运行时不提示更新
  if (!lastVersionTag.value) {
    lastVersionTag.value = versionTag;
    return;
  }

  if (lastVersionTag.value !== versionTag && versionTag) {
    clearInterval(timer.value);
    handleNotice(versionTag);
  }
}
function handleNotice(versionTag: string) {
  currentVersionTag.value = versionTag;
  modalApi.open();
}

function start() {
  if (props.checkUpdatesInterval <= 0) {
    return;
  }

  // 每 checkUpdatesInterval(默认值为1) 分钟检查一次
  timer.value = setInterval(
    checkForUpdates,
    props.checkUpdatesInterval * 60 * 1000,
  );
}

function handleVisibilitychange() {
  if (document.hidden) {
    stop();
  } else {
    if (!isCheckingUpdates) {
      isCheckingUpdates = true;
      checkForUpdates().finally(() => {
        isCheckingUpdates = false;
        start();
      });
    }
  }
}

function stop() {
  clearInterval(timer.value);
}

onMounted(() => {
  start();
  document.addEventListener('visibilitychange', handleVisibilitychange);
});

onUnmounted(() => {
  stop();
  document.removeEventListener('visibilitychange', handleVisibilitychange);
});
</script>
<template>
  <UpdateNoticeModal :cancel-text="$t('common.cancel')" :confirm-text="$t('common.refresh')" :fullscreen-button="false"
    :title="$t('ui.widgets.checkUpdatesTitle')" centered content-class="px-8 min-h-10"
    footer-class="border-none mb-3 mr-3" header-class="border-none">
    更新内容：
    <ul>
      <li>1. 更新会话未读筛选</li>
      <li>2. 更新部分ui</li>
<!--      <li>2. 点击展开折叠，右侧群成员列表问题修复</li>-->
<!--      <li>3. 刷新会话列表，右侧的会话也连带着刷新问题修复</li>-->
<!--      <li>4. 异常账号，鼠标移入文案显示问题修复</li>-->
<!--      <li>5. 鼠标hover上去后显示灰色背景</li>-->
<!--      <li>6. 群成员增加群信息显示,如果收到的群消息群聊的,pushname,uid修复</li>-->
<!--      <li>7. 停留在会话页面，头像会自动变成图二</li>-->
<!--      <li>8. 聊天记录列表名片的号码复制无效问题修复</li>-->
<!--      <li>9. 聊天记录列表图片闪烁</li>-->
<!--      <li>10. 媒体消息的描述内容补充翻译</li>-->
<!--      <li>11. ui细节调整</li>-->
    </ul>
  </UpdateNoticeModal>
</template>
