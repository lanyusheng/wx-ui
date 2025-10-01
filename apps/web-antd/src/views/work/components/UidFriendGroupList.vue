<template>
  <div class="h-full w-full flex-col contact-list-box">
    <div>
      <!-- 搜索和操作按钮 -->
      <Row :gutter="8">
        <Col :span="16">
          <Input v-model:value="keyWord" placeholder="手机号/最近消息/联系人" />
        </Col>
        <Col :span="8">
          <div class="flex gap-3 items-center align--center h-full">
            <span class="icon-btn icon-[material-symbols--add-circle-outline] text-2xl cursor-pointer"></span>
            <span class="icon-btn icon-[material-symbols--refresh] text-2xl cursor-pointer" @click="chatStore.initializeContacts()"></span>
            <span class="icon-btn icon-[material-symbols--delete-outline] text-2xl cursor-pointer"></span>
          </div>
        </Col>
      </Row>

      <!-- 统计信息 -->
      <Row class="pl-2">
        <Col :span="24" style="color: #666;font-size: 14px;" class="mt-2 font-semibold">
          共 <span style="color: red">{{ filteredChats.length }}个</span> 联系人
        </Col>
      </Row>

      <!-- 提示信息 -->
      <Row>
        <Col :span="24" style="color: rgb(153, 153, 153);font-size: 12px;">
          注：点击头像刷新头像，点击卡片进入聊天，点击勾选可分组
        </Col>
      </Row>

      <!-- 全选控制 -->
      <Row>
        <Col :span="24" class="mt-2">
          <Checkbox
            v-model:checked="isAllChecked"
            :indeterminate="isIndeterminate"
            @change="handleCheckAll"
          >
            全选 (已选中 {{ selectedCount }} 个)
          </Checkbox>
        </Col>
      </Row>
    </div>

    <!-- 联系人列表 -->
    <div class="h-full mt-2">
      <vxe-list
        @scroll="handleScroll"
        ref="chatContactListRef"
        auto-resize
        height="100%"
        :loading="chatStore.isLoading"
        :data="filteredChats"
        :scroll-y="{enabled: true}"
      >
        <template #default="{ items }">
          <div v-for="row in items"
               :key="row.id"
               class="contact-item online"
               :class="{ 'is-active': row.selectedContactId == chatStore.selectedContactId }"
               @click="chatWindowStore.selectAndClearUnreadByIds(row.baseUserId,row.contactId)"
          >
            <div class="chat-card-top">
              <div class="contact-info">
                <Checkbox
                  v-model:checked="row.checked"
                  @change="(e) => chatStore.toggleContact(row.id, e.target.checked)"
                  @click.stop
                ></Checkbox>

                <div class="avatar-wrapper">
                  <span class="el-avatar el-avatar--circle avatar" style="--el-avatar-size: 40px;">
                    <img :src="row.headImage" style="object-fit: cover;">
                  </span>
                  <div class="status-dot" title="在线" :class="{'online':row.online==100}"></div>
                </div>

                <div class="details">
                  <div class="id-line">
                    <span style="margin-inline-end: 10px;">
                      {{ row.contactId }}{{row.pushname?`(${row.pushname})`:''}}
                    </span>
                    <template v-if="row.state == 0">
                      <Tag color="success" v-if="row.online==100">坐席在线</Tag>
                      <Tag color="warning" v-if="row.online==0">离线</Tag>
                    </template>
                    <template v-if="row.state != 0">
                      <Tag color="error" v-if="row.state==100">封号</Tag>
                      <Tag color="error" v-if="row.online==1">异常</Tag>
                    </template>
                  </div>
                  <div style="font-size: 12px;margin-top: 2px;color: grey;">
                    坐席：{{row.baseUserId}}
                  </div>
                </div>
              </div>

              <div class="contact-actions-right">
                <div class="inline-flex items-center gap-1 cursor-pointer hover:text-blue-500">
                  <span class="icon-[material-symbols--block] text-xl cursor-pointer"></span>
                  <span class="cursor-pointer">拉黑</span>
                </div>
              </div>
            </div>
          </div>
        </template>
      </vxe-list>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { Input, Row, Col, Tag, Checkbox } from "ant-design-vue";
import { ref, computed, onMounted, nextTick, watch, defineExpose } from "vue";
import { VxeList } from "vxe-pc-ui";
import { useChatStore } from "#/store/chat";
import { debounce } from 'lodash-es';

const chatStore = useChatStore();
const chatContactListRef = ref<any | null>(null);
const keyWord = ref('');
const isAllChecked = ref(false);

// 选中状态计算
const selectedCount = computed(() =>
  Object.values(chatStore.selectedIds).filter(Boolean).length
);

const isIndeterminate = computed(() => {
  const selected = selectedCount.value;
  return selected > 0 && selected < filteredChats.value.length;
});

// 过滤联系人列表
const filteredChats = computed(() => chatStore.getAllContacts(keyWord.value));

// 处理全选/取消全选
const handleCheckAll = (e: Event) => {
  chatStore.toggleSelectAll((e.target as HTMLInputElement).checked);
};

// 处理滚动事件
const handleScroll = debounce((e: { scrollTop: number }) => {
  chatStore.updateContactListScrollTopDebounced(e.scrollTop);
}, 100);

// 恢复滚动位置
const scrollChange = async () => {
  await nextTick();
  if (chatContactListRef.value) {
    setTimeout(() => {
      chatContactListRef.value.scrollTo(0, chatStore?.contactListScrollTop || 0);
    }, 100);
  }
};

// 监听选中状态变化
watch(() => chatStore.selectedIds, () => {
  isAllChecked.value = filteredChats.value.length > 0 &&
    filteredChats.value.every(contact => contact.checked);
}, { deep: true });

defineExpose({ scrollChange });
</script>

<style lang="scss" scoped>
// 保留原有样式...
</style>

<style lang="scss" scoped>

.contact-item {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: start;
  justify-content: space-between;
  border: 2px solid #e9edf1;
  border-radius: 16px;
  box-shadow: 0 5px #fff;
  cursor: pointer;
  gap: 13px;
  inline-size: 100%;
  margin-block-end: 8px;
  padding-block: 10px;
  padding-inline: 15px;
  transform: translateY(-2px);
  transition: all .3s ease;
  height: 80px;
  margin: 12px 0px;

  .chat-card-top {
    display: flex;
    gap: 13px;
    inline-size: 100%;
    border-bottom: 1px solid #f0f0f0;
    padding-bottom: 8px;

    .contact-info {
      display: flex;
      flex: 1;
      align-items: center;
      gap: 8px;

      .avatar-wrapper {
        position: relative;
        block-size: 40px;
        inline-size: 40px;

        img {
          height: 100%;
          width: 100%;
          border-radius: 100%;
        }

        .status-dot {
          position: absolute;
          border: 2px solid #fff;
          border-radius: 50%;
          background: #d9d9d9;
          block-size: 12px;
          inline-size: 12px;
          inset-block-end: -2px;
          inset-inline-end: -2px;
        }

        .online {
          background: #52c41a !important;
        }
      }

      .details {
        display: flex;
        flex-direction: column;
        font-weight: 500;

        .id-line {
          display: flex;
          align-items: center;
          gap: 1px;
        }
      }
    }

    .contact-actions-right {
      text-align: center;
      display: flex;
      justify-content: center;
      display: flex;
      justify-content: center;
      align-items: center;

      svg {
        display: inline;
      }

      svg:hover path {
        fill: hsl(var(--primary));
      }

      .add-chat-btn {
        border-radius: 15px;
        background: #000;
        block-size: 32px;
        inline-size: 40px !important;
      }

      .add-chat-btn:hover {
        //background: hsl(var(--primary) / 15%);

        //background-color: hsl(var(--primary) / 15%)!important;
        box-shadow: 0 2px 4px hsl(var(--primary));;
        background: hsl(var(--primary) / 15%);
        color: hsl(var(--primary));

        svg:hover path {
          fill: hsl(var(--primary));
        }
      }

    }
  }
}

.contact-item.is-active {
  border: 2px solid #000;
  background: #fff;
  box-shadow: 0 2px #000;
}

.contact-item:hover {
  border: 2px solid #000;
  background: #fff;
  //box-shadow: 0 1px #000;
}

.online {

}


.chat-card:hover {
  border: 3px solid #000;
  border-radius: 16px;
  background: #fff;
}
.chat-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: start;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: start;
  border: 3px solid #e9edf1;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 5px 0 0 #fff;
  cursor: pointer;
  cursor: pointer;
  //inline-size: 100%;
  width: calc(100% - 8px); /* 总宽度减去两边各20px */
  margin-block-end: 8px;
  padding-block: 10px;
  padding-inline: 15px;
  height: 140px;
  margin-top: 12px;


  .chat-card-top {
    display: flex;
    border-block-end: 1px solid #e9edf1;
    gap: 13px;
    inline-size: 100%;

    .avatar-wrapper {
      position: relative;
      block-size: 40px;
      inline-size: 40px;

      img {
        height: 100%;
        width: 100%;
        border-radius: 100%;
      }

      .status-dot {
        position: absolute;
        border: 2px solid #fff;
        border-radius: 50%;
        background: #ccc;
        block-size: 11px;
        inline-size: 11px;
        inset-block-end: -2px;
        inset-inline-end: -2px;
      }

      .badge {
        position: absolute;
        border-radius: 9px;
        background: #f56c6c;
        block-size: 18px;
        color: #fff;
        font-size: 12px;
        inset-block-start: -6px;
        inset-inline-end: -6px;
        line-height: 18px;
        min-inline-size: 18px;
        padding-block: 0;
        padding-inline: 5px;
        text-align: center;
      }
    }

    .content-section {
      flex: 1;
      min-inline-size: 0;

      .name-wrap {
        display: flex;
        align-items: center;
        justify-content: space-between;

        .username {
          font-size: 16px;
          font-weight: 600;
          margin-block-end: 4px;
        }
      }

      .user-ids {
        display: flex;
        color: #7a8a9d;
        font-size: 13px;
        gap: 5px;
        margin-block-end: 4px;
      }

    }
    .message-preview-wrap {
      display: flex;
      align-items: center;
      justify-content: space-between;
      .message-preview {
        overflow: hidden;
        color: #7a8a9d;
        font-size: 13px;
        margin-block-end: 8px;
        max-inline-size: 200px;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .time {
        color: #000;
        font-size: 13px;
        inline-size: 45px;
        text-align: end;
      }
    }

  }
}

.chat-card.is-active {
  border: 2px solid #000;
  background: #fff;
  box-shadow: 0 3px #000;
}
//.scroll-container {
//  overflow-y: auto;
//  scroll-behavior: smooth;
//}
.header {
  background: url('/wsBg.png') center/cover repeat;
  width: 100%;
  height: 180px;
  background-size: 60%;
  background-color: #e5ddd5f2;
  color: #7a8a9d;
  padding-block: 30px;
  padding-inline: 0;
  border-radius: 12px;
  display: flex;
  justify-content: center;
  align-items: center;

  .header-desc {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }


}

.contact-list {
  //padding-block: 8px;
  padding-inline: 0;
  //margin: 20px 0px;

  .contact-item {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: start;
    justify-content: space-between;
    border: 2px solid #e9edf1;
    border-radius: 16px;
    box-shadow: 0 5px #fff;
    cursor: pointer;
    gap: 13px;
    inline-size: 100%;
    margin-block-end: 8px;
    padding-block: 10px;
    padding-inline: 15px;
    transform: translateY(-2px);
    transition: all .3s ease;
    height: 80px;
    margin: 12px 0px;

    .chat-card-top {
      display: flex;
      gap: 13px;
      inline-size: 100%;
      border-bottom: 1px solid #f0f0f0;
      padding-bottom: 8px;

      .contact-info {
        display: flex;
        flex: 1;
        align-items: center;
        gap: 8px;

        .avatar-wrapper {
          position: relative;
          block-size: 40px;
          inline-size: 40px;

          img {
            height: 100%;
            width: 100%;
            border-radius: 100%;
          }

          .status-dot {
            position: absolute;
            border: 2px solid #fff;
            border-radius: 50%;
            background: #d9d9d9;
            block-size: 12px;
            inline-size: 12px;
            inset-block-end: -2px;
            inset-inline-end: -2px;
          }

          .online {
            background: #52c41a !important;
          }
        }

        .details {
          display: flex;
          flex-direction: column;
          font-weight: 500;

          .id-line {
            display: flex;
            align-items: center;
            gap: 1px;
          }
        }
      }

      .contact-actions-right {
        text-align: center;
        display: flex;
        justify-content: center;
        display: flex;
        justify-content: center;
        align-items: center;

        svg {
          display: inline;
        }

        svg:hover path {
          fill: hsl(var(--primary));
        }

        .add-chat-btn {
          border-radius: 15px;
          background: #000;
          block-size: 32px;
          inline-size: 40px !important;
        }

        .add-chat-btn:hover {
          //background: hsl(var(--primary) / 15%);

          //background-color: hsl(var(--primary) / 15%)!important;
          box-shadow: 0 2px 4px hsl(var(--primary));;
          background: hsl(var(--primary) / 15%);
          color: hsl(var(--primary));

          svg:hover path {
            fill: hsl(var(--primary));
          }
        }

      }
    }
  }

  .contact-item.is-active {
    border: 2px solid #000;
    background: #fff;
    box-shadow: 0 2px #000;
  }

  .contact-item:hover {
    border: 2px solid #000;
    background: #fff;
    //box-shadow: 0 1px #000;
  }

  .online {

  }

}


.search-bar {
  display: flex;
  gap: 12px;
  align-items: center;
  padding: 12px;
}

.search-input {
  flex: 1;
  min-width: 200px;
}

.group-filter {
  width: 150px;
}

.stats-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
  color: #666;
}

//.my-list {
//  border: 1px solid #e8eaec;
//}
//.my-list .my-list-item {
//  height: 28px;
//  padding-left: 15px;
//}
</style>
<style lang="scss" scoped>
$namespace: vben;

@mixin menu-item-active {
  color: var(--menu-item-active-color);
  text-decoration: none;
  cursor: pointer;
  background: var(--menu-item-active-background-color) !important;
}

.accounts-list {
  //flex: 1;
  //overflow-y: hidden;
  //height: calc(100vh - 40px); // 减去上下各20px的总和

}

.account-item {
  display: flex;
  align-items: center;
  padding: 10px 15px;
  cursor: pointer;
  transition: background-color 0.2s;
  font-weight: 500;
}

.account-item:hover {
  background: #f5f5f5;
  border-radius: calc(var(--radius) - 2px);
}

.account-item.active {
  background: hsl(var(--primary) / 15%);
  color: hsl(var(--primary));
  font-weight: 500;
  border-radius: calc(var(--radius) - 2px);
}

.account-item img {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  margin-right: 10px;
}

.account-info {
  flex: 1;
  min-width: 0;
}

.account-info h3 {
  margin: 0 0 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.account-info p {
  margin: 0;
  display: flex;
  align-items: center;
}


.status {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 4px;
}

.status.online {
  background: #4CAF50;
}

.status.offline {
  background: #9e9e9e;
}

.unread-badge {
  position: absolute;
  top: -5px;
  right: 5px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  background: #ff4444;
  color: white;
  border-radius: 9px;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}


// 自定义滚动条样式
//:deep(.accounts-list) {
//  &::-webkit-scrollbar {
//    width: 6px;
//  }
//
//  &::-webkit-scrollbar-track {
//    background: #f1f1f1;
//    border-radius: 3px;
//  }
//
//  &::-webkit-scrollbar-thumb {
//    background: #c1c1c1;
//    border-radius: 3px;
//
//    &:hover {
//      background: #a8a8a8;
//    }
//  }
//}
//
// 自定义滚动条样式
:deep(.vxe-list--virtual-wrapper) {
  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 3px;
  }

  &::-webkit-scrollbar-thumb {
    background: #c1c1c1;
    border-radius: 3px;

    &:hover {
      background: #a8a8a8;
    }
  }
}

</style>
