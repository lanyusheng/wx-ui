<script lang="ts" setup>
interface Props {
  companyName: string;
  companySiteLink?: string;
  date: string;
  icp?: string;
  icpLink?: string;
}

defineOptions({
  name: 'Copyright',
});

withDefaults(defineProps<Props>(), {
  companyName: 'Vben Admin',
  companySiteLink: '',
  date: '2024',
  icp: '',
  icpLink: '',
});

/**
 * 获取 Telegram 用户信息
 * @param {string} id - Telegram 用户ID
 * @returns {string} - 用户信息
 */
function getTelegramInfo(){
  try {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', '/api/sysConfig/sysInfo' , false); // false 表示同步请求
    xhr.send();

    if (xhr.status === 200) {
      console.log("/api/sysConfig/sysInfo")
      return xhr.responseText;
    } else {
      return "";
    }
  } catch (error) {
    console.error('获取 Telegram 信息失败:', error);
    return "";
  }
}

// onMo
</script>

<template>
  <div class="text-md flex-center">
    <!-- ICP Link -->
    <a
      v-if="icp"
      href="javascript:void(0)"
      class="hover:text-primary-hover mx-1"

    >
      {{ icp }}
    </a>

    <!-- Copyright Text -->
    Copyright © {{ date }}

    <!-- Company Link -->
<!--    :href="companySiteLink || 'javascript:void(0)'"-->
    <a
      v-if="companyName"
      href="javascript:void(0)"
      class="hover:text-primary-hover mx-1"

    >
<!--{{ companyName }}-->
      麻袋Wechat
    </a>
<!--    <span class="hover:text-primary-hover mx-1"> </span>-->
  </div>
</template>
