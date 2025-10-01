<template>
  <div class="px-[12px] pt-[16px] pb-[10px] ">
    <div class="flex gap-[10px] items-center">
      <img :src="memberGroupIcon" alt="memberGroupIcon" class="w-[32px] h-[32px] mr-10px">
      <span class="text-#000 text-18px">群成员列表({{ groupInfo?.stats.memberCount }})</span>
    </div>
    <div class="mt-[10px]">
      <Input v-model:value="searchValue" placeholder="群成员/昵称" class="customInput w-full rounded-[10px] bg-[#fbfbfb]"
        @change="handleSearch">
      <template #suffix>
        <SearchOutlined />
      </template>
      </Input>
    </div>

    <div class="mt-[16px]">
      <div class="max-h-[200px] overflow-y-auto space-y-[20px]">
        <!-- 群每一项 -->
        <div class="flex items-center" v-for="row in filteredMembers" :key="row.id">
          <img class="w-[36px] h-[36px] rounded-[50%] mr-[3px]" :src="row.avatar" />
          <span class="text-#333 text-16px">{{ row.uid }}</span>
          <div class="ml-auto">
            <Tag color="success" v-if="row.role == 'owner'">{{ row.roleText }}</Tag>
            <Tag color="green" v-if="row.role == 'admin'">{{ row.roleText }}</Tag>
            <Tag color="orange" v-if="row.role == 'member'">{{ row.roleText }}</Tag>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup lang="ts">
import { Input, Tag } from 'ant-design-vue'
import { useChatStore } from '#/store/chat';
import { computed, ref, watch, onMounted } from 'vue';
import memberGroupIcon from "#/assets/img/memberGroupIcon.png";
import { SearchOutlined } from '@ant-design/icons-vue'
interface Props {
  groupInfo: {
    stats: {
      ownerCount: number
      adminCount: number
      memberCount: number
    }
    members: Array<{
      id: string | number
      uid: string | number
      avatar: string
      role: 'owner' | 'admin' | 'member'
      roleText: string
      selectedContactId?: string | number
    }>
  }
}

const props = defineProps<Props>()

const searchValue = ref('')
const chatStore = useChatStore()
// const selectedContactId = computed(() => chatStore.selectedContactId)

const uMembers = ref([]);
watch(() => props.groupInfo, (newVal) => {
  uMembers.value = [...newVal.members]
})

onMounted(() => {
  uMembers.value = [...props.groupInfo.members]
})

const filteredMembers = computed(() => {
  return uMembers.value.filter(item => item.uid.toString().indexOf(searchValue.value) !== -1)
})

function handleSearch(e: Event) {
  console.log(e)
}

</script>

<style lang="scss" scoped>
.customInput {
  :deep(.ant-input) {
    background-color: #fbfbfb;
  }
}

.group-members-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-height: 300px;
  overflow-y: auto;
  padding-right: 4px;

  .member-item {
    display: flex;
    align-items: center;
    padding: 8px 12px;
    border-radius: 8px;
    background: #fafafa;
    transition: all 0.2s;
    border: 1px solid transparent;

    &:hover {
      background: #f0f7ff;
      border-color: #e6f4ff;
      transform: translateX(4px);
    }

    .member-info {
      margin-left: 12px;
      flex: 1;
      min-width: 0;

      .member-name {
        display: block;
        font-size: 14px;
        color: #333;
        font-weight: 500;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .member-id {
        display: block;
        font-size: 12px;
        color: #999;
        margin-top: 2px;
      }
    }
  }

  &::-webkit-scrollbar {
    width: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: #e8e8e8;
    border-radius: 2px;
  }

  &:hover::-webkit-scrollbar-thumb {
    background: #ccc;
  }
}
</style>
