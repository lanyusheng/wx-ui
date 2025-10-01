<template>
  <div style="width: 320px;height: 100%;">
<!--    <p>-->
<!--      <vxe-button @click="loadData(10)">加载10条</vxe-button>-->
<!--      <vxe-button @click="loadData(500)">加载500条</vxe-button>-->
<!--      <vxe-button @click="loadData(10000)">加载1w条</vxe-button>-->
<!--      <vxe-button @click="loadData(100000)">加载10w条</vxe-button>-->
<!--      <vxe-button @click="loadData(250000)">加载25w条</vxe-button>-->
<!--    </p>-->

    <vxe-list ref="messagesListRef" @scroll="handleScroll" height="100%"  class="accounts-list"  :loading="chatStore.messagesLoading" :data="chatStore.getCurrentMessages" :scroll-y="{enabled: true,oSize:100}">
      <template #default="{ items }">
<!--        <div class="my-list-item" v-for="(item, index) in items" :key="index">-->
<!--          <span>自定义内容 {{ item.label }}</span>-->
<!--        </div>-->
<!--  :class="{ 'active': chatStore.selectedUid === account.uid }"-->
        <div v-for="(group, index) in items" :key="group.messageId"
             class="account-item"

        >

          <!--           @click="selectAccount(account.id)"-->
<!--          <img :src="account.headImage" :alt="account.name">-->
          <div class="account-info">
<!--            <h3>{{ account.uid }}</h3>-->
            <p>消息记录{{ group.messageId }}</p>
          </div>
          <!--        <span v-if="getUnreadCount(account.id)"-->
          <!--              class="unread-badge">-->
          <!--          {{ getUnreadCount(account.id) }}-->
          <!--        </span>-->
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
const chatStore = useChatStore()
const { selectedChatId, getCurrentAccount } = storeToRefs(chatStore)
const messagesListRef = ref<any | null>(null)


// 监听选中会话变化，恢复滚动位置
watch(selectedChatId, (newChatId) => {
  if (!newChatId) return

  const currentAccount = getCurrentAccount.value
  if (!currentAccount) return

  const currentChat = currentAccount.chats.get(newChatId)
  if (!currentChat) return

  // 恢复滚动位置
  nextTick(() => {
    if (messagesListRef.value) {
      setTimeout(() => {
        messagesListRef.value.scrollTo(0, currentChat.messagesScrollTop)
      }, 2000)
    }
  })
})


// 处理滚动事件
// 处理滚动事件
const handleScroll = (e: { scrollTop: number }) => {
  //console.log("updateMessagesScrollTopDebounced", e.scrollTop)
  if (selectedChatId.value) {  // 确保有选中的会话
    chatStore.updateMessagesScrollTopDebounced(selectedChatId.value, e.scrollTop)
  }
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
