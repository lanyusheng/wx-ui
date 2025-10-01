<template>
  <div style="width: 320px;height: 100%;">
<!--    <p>-->
<!--      <vxe-button @click="loadData(10)">加载10条</vxe-button>-->
<!--      <vxe-button @click="loadData(500)">加载500条</vxe-button>-->
<!--      <vxe-button @click="loadData(10000)">加载1w条</vxe-button>-->
<!--      <vxe-button @click="loadData(100000)">加载10w条</vxe-button>-->
<!--      <vxe-button @click="loadData(250000)">加载25w条</vxe-button>-->
<!--    </p>-->

    <vxe-list height="100%"  class="accounts-list" :loading="chatStore.loading" :data="chatStore.getAllGroups" :scroll-y="{enabled: true,oSize:100}">
      <template #default="{ items }">
<!--        <div class="my-list-item" v-for="(item, index) in items" :key="index">-->
<!--          <span>自定义内容 {{ item.label }}</span>-->
<!--        </div>-->
<!--  :class="{ 'active': chatStore.selectedUid === account.uid }"-->
        <div v-for="(group, index) in items" :key="index"
             class="account-item hover:bg-accent"
             :class="{ active: group.isSelected }"
             @click="chatStore.selectGroup(group.groupId)"
        >
          <!--           @click="selectAccount(account.id)"-->
<!--          <img :src="account.headImage" :alt="account.name">-->
          <div class="account-info">
<!--            <h3>{{ account.uid }}</h3>-->
            <p>{{ group.groupName }}--{{group.unreadCount}}</p>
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
import { ref, onMounted, nextTick } from 'vue'
import { VxeList } from 'vxe-pc-ui'
import { useChatStore } from '#/store/chat'
const chatStore = useChatStore()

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
