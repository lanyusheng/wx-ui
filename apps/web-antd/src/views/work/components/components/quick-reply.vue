<template>
  <div class="quick-reply-container">
    <div class="quick-reply-section">
      <div class="quick-reply-section-item">
        <img class="reply-icon" :src="replyIcon" alt="快速回复">
        <span>快捷回复</span>
      </div>

      <div class="quick-reply-add">
        <img class="reply-add-icon" :src="replyAddIcon" alt="添加" @click="handleQuickRepliesModal">
      </div>
    </div>

    <div class="quick-reply-list">
      <Tooltip :title="item.context" v-for="item in quickReplies" :key="item.id" placement="left">
        <div class="quick-reply-item" @mouseenter="handleMouseEnter(item)" @mouseleave="handleMouseLeave(item)"
             @click="handleQuickReply(item)">
          <span>{{ item.desc }}</span>

          <Popconfirm :get-popup-container="getVxePopupContainer" placement="left"
                      :title="`${$t('page.确认删除')}？`" @confirm="handleConfirmDelete(item)"
                      @cancel="handleCancelDelete(item)" @visibleChange="onPopconfirmVisibleChange">
                        <span v-if="item.isHover" @click.stop
                              class="icon-[material-symbols--delete-outline] delete-icon text-2xl hover:transition-all"></span>
          </Popconfirm>
        </div>
      </Tooltip>
    </div>

    <QuickRepliesModal @reload="getQuickReplies" />
  </div>
</template>

<script lang="ts" setup>
import { Tooltip, message, Popconfirm } from 'ant-design-vue';
import replyIcon from '#/assets/img/replyIcon.png';
import replyAddIcon from '#/assets/img/replyAddIcon.png';
import { useVbenModal } from '@vben/common-ui';
import quickRepliesModal from './quick-replies-modal.vue';
import { onMounted, ref } from 'vue';
import {
  externalQuickMessagesList,
  externalQuickMessagesDelete,
} from '#/api/';

import { getVxePopupContainer } from '@vben/utils';


const [QuickRepliesModal, quickRepliesModalApi] = useVbenModal({
  connectedComponent: quickRepliesModal,
});

const quickReplies = ref([]);
const isPopconfirmVisible = ref(false);

const emit = defineEmits(['quickReply']);

async function handleQuickRepliesModal() {
  quickRepliesModalApi.setData({ context: '' });
  quickRepliesModalApi.open();
}

// 获取快捷回复
async function getQuickReplies() {
  try {
    const res = await externalQuickMessagesList();
    quickReplies.value = res;
    console.log(quickReplies.value);
  } catch (error) {
    // console.error('获取快捷回复失败:', error);
    // message.error('获取快捷回复失败');
  }
}

function handleQuickReply(item: any) {
  emit('quickReply', {
    text: item.context
  });
}

// 处理确认删除
const handleConfirmDelete = async (item: any) => {
  try {
    await handleDeleteQuickReply(item.id);
    isPopconfirmVisible.value = false;
    item.isHover = false;
  } catch (error) {
    // 错误处理已经在 handleDeleteQuickReply 中完成
  }
};

// 处理取消删除
const handleCancelDelete = (item: any) => {
  isPopconfirmVisible.value = false;
  item.isHover = false;
};

// 删除快捷回复
const handleDeleteQuickReply = async (id: number) => {
  try {
    await externalQuickMessagesDelete({ id });
    await getQuickReplies(); // 重新获取列表
    message.success('删除成功');
  } catch (error) {
    console.error('删除快捷回复失败:', error);
    message.error('删除快捷回复失败');
  }
};

onMounted(() => {
  getQuickReplies();
})

function handleMouseEnter(item: any) {
  if (!isPopconfirmVisible.value) {
    item.isHover = true;
  }
}

function handleMouseLeave(item: any) {
  if (!isPopconfirmVisible.value) {
    item.isHover = false;
  }
}

// Add these handlers for Popconfirm
function onPopconfirmVisibleChange(visible: boolean) {
  isPopconfirmVisible.value = visible;
  if (!visible) {
    const hoveredItem = quickReplies.value.find(item => item.isHover);
    if (hoveredItem) {
      hoveredItem.isHover = false;
    }
  }
}
</script>

<style lang="scss" scoped>
.reply-icon {
  width: 32px;
  height: 32px;
}

.reply-add-icon {
  width: 24px;
  height: 24px;
  cursor: pointer;
}

.quick-reply-container {
  padding: 16px 12px;
}

.quick-reply-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.quick-reply-section-item {
  display: flex;
  align-items: center;
  gap: 8px;
}


.quick-reply-list {
  margin-top: 15px;

  .quick-reply-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 16px 8px 12px;
    font-size: 14px;
    background: #fff;
    border: 1px solid #F1F3F4;
    border-radius: 10px;
    opacity: 0.94;
    margin-bottom: 8px;
    box-sizing: border-box;
    color: #676767;
    cursor: pointer;


    span {
      display: block;
      max-width: 200px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
}

.delete-icon {
  color: #ff4d4f;
}
</style>
