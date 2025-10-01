<template>
  <div style="width: 400px;height: 100%;">

    <vxe-list ref="contactsListRef"  @scroll="handleScroll" height="100%"  class="contact-list" :loading="chatStore.contactsLoading" :data="chatStore.getCurrentContacts" :scroll-y="{enabled: true}">


      <template #default="{ items }">

        <div v-for="(contactItem, contactIndex) in items" :key="contactItem.contactId"
             class="contact-item  online "
             :class="{ 'is-active': contactItem.isSelected }"
             @click="chatStore.selectContact(contactItem.contactId)"
        >
          <div class="chat-card-top">
            <div class="contact-info">
              <div class="avatar-wrapper"><span
                class="el-avatar el-avatar--circle avatar"
                style="--el-avatar-size: 40px;"><img
                :src="contactItem.headImage" style="object-fit: cover;"></span>
                <div class="status-dot online" title="在线"></div>
              </div>
              <div class="details">
                <div class="id-line"><span style=" margin-inline-end: 10px;">18022625527</span>
                  <Tag color="success">坐席在线</Tag>
                </div>
              </div>
            </div>
            <div class="contact-actions-right">
              <div class="add-chat-btn">
                <span class="v-btn__content">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    style="fill: rgb(255, 255, 255);">
                    <path
                      d="M19 8h-2v3h-3v2h3v3h2v-3h3v-2h-3zM4 8a3.91 3.91 0 0 0 4 4 3.91 3.91 0 0 0 4-4 3.91 3.91 0 0 0-4-4 3.91 3.91 0 0 0-4 4zm6 0a1.91 1.91 0 0 1-2 2 1.91 1.91 0 0 1-2-2 1.91 1.91 0 0 1 2-2 1.91 1.91 0 0 1 2 2zM4 18a3 3 0 0 1 3-3h2a3 3 0 0 1 3 3v1h2v-1a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v1h2z"></path></svg></span>
              </div>
            </div>
          </div>

        </div>
      </template>











    </vxe-list>
  </div>
</template>

<script lang="ts" setup>
import { Tag } from 'ant-design-vue';
import { ref, onMounted, nextTick,watch } from 'vue'
import { VxeList } from 'vxe-pc-ui'

import { useChatStore } from '#/store/chat'
import { storeToRefs } from 'pinia'
const chatStore = useChatStore();
const { selectedGroupId } = storeToRefs(chatStore)
const contactsListRef = ref<any | null>(null)
// 监听分组变化，恢复滚动位置
watch(selectedGroupId, async (newGroupId) => {
  if (!newGroupId) return

  const currentGroup = chatStore.UidGroupMap.get(newGroupId)
  if (!currentGroup) return

  // 恢复滚动位置

  await nextTick()
  setTimeout(()=>{
    contactsListRef.value.scrollTo(0,currentGroup.contactsScrollTop)
  },500);


})


// 处理滚动事件
const handleScroll = (e: { scrollTop: number }) => {
  //console.log("updateContactsScrollTopDebounced",e.scrollTop)
  chatStore.updateContactsScrollTopDebounced(selectedGroupId.value, e.scrollTop)
}





// 定义账号接口
interface Account {
  id: number
  name: string
  avatar: string
  status: AccountStatus
  lastSeen: Date
  signature: string
  isSelected: boolean
  selectedChatId: string | null
  listScrollPosition: number
  label?: string // 添加可选的 label 字段
}

enum AccountStatus {
  ONLINE = 'ONLINE',      // 在线
  OFFLINE = 'OFFLINE',    // 离线
  AWAY = 'AWAY',         // 离开
  BUSY = 'BUSY',         // 忙碌
  DND = 'DND'           // 请勿打扰
}

const loading = ref(false)
const list = ref<Account[]>([])

// 模拟后台
const mockList: Account[] = []
const getList = (size: number) => {
  return new Promise<Account[]>(resolve => {
    setTimeout(() => {
      if (size > mockList.length) {
        for (let i = mockList.length; i < size; i++) {
          mockList.push({
            id: i,
            name: `客服${i + 1}号`,
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=agent${i}`,
            status: Object.values(AccountStatus)[Math.floor(Math.random() * 5)],
            lastSeen: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000),
            signature: `我是客服${i + 1}号，很高兴为您服务`,
            isSelected: false,
            selectedChatId: null,
            listScrollPosition: 0
          })
        }
      }
      resolve(mockList.slice(0, size))
    }, 100)
  })
}

const loadData = async (size: number) => {
  loading.value = true
  list.value = await getList(size)
  loading.value = false
  const startTime = Date.now()
  await nextTick()
  // await VXETable.modal.message({
  //   content: `渲染 ${size} 行，用时 ${Date.now() - startTime}毫秒`,
  //   status: 'info'
  // })
}

// onMounted(async () => {
//   loadData(100000)
// })
</script>

<style lang="scss" scoped>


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
      .contact-actions-right{
        text-align: center;
        display: flex;
        justify-content: center;
        display: flex;
        justify-content: center;
        align-items: center;
        svg{
          display: inline;
        }
        svg:hover path {
          fill: hsl(var(--primary));
        }
        .add-chat-btn {
          border-radius: 15px;
          background: #000;
          block-size: 32px;
          inline-size: 40px!important;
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
