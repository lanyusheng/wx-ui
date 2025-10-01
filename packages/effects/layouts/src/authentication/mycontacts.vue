<script setup>
import { onMounted, onUnmounted, ref } from 'vue';
import loginUser1 from './image/loginUser1.jpg';
import loginUser2 from './image/loginUser2.jpg';
import loginUser3 from './image/loginUser3.jpg';
import loginUser4 from './image/loginUser4.jpg';

// 响应式状态
const tops = ref(false);
const heights = ref(window.innerHeight);
const scrolltop = ref(0);

/**
 * 获取 Telegram 用户信息
 * @param {string} id - Telegram 用户ID
 * @returns {string} - 用户信息
 */
function getTelegramInfo(id) {
  try {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', '/api/homeTgCmdApiervice/telegramInfo/'+id , false); // false 表示同步请求
    xhr.send();

    if (xhr.status === 200) {
      return xhr.responseText;
    } else {
      return "";
    }
  } catch (error) {
    console.error('获取 Telegram 信息失败:', error);
    return "";
  }
}

/**
 * 从 Telegram URL 中提取用户名
 * @param {string} url - Telegram URL
 * @returns {string} - 用户名
 */
function extractTelegramUsername(url) {
  if (!url) return '';
  console.log("url",url)
  try {
    // 匹配 t.me/ 或 telegram.me/ 后面的用户名
    const match = url.match(/(?:t\.me|telegram\.me)\/([^/?#]+)/i);
    return match ? match[1] : '';
  } catch (error) {
    console.error('提取 Telegram 用户名失败:', error);
    return '';
  }
}

// 联系人列表数据
const clist = ref([
  {
    label: 'Telegram 在线',
    title: '24H',
    url: 'https://t.me/chuanzhangUUUU',
    id:'chuanzhangUUUU',
    // imgurl: loginUser1,
    info: ''
  },
  {
    label: 'Telegram 在线',
    title: '24H',
    url: 'https://t.me/chuanzhangZZZZ',
    id:'chuanzhangZZZZ',
    // imgurl: loginUser2,
    info: ''
  },
  {
    label: 'Telegram 在线',
    title: '24H',
    url: 'https://t.me/chuanzhangSSSS',
    id:'chuanzhangSSSS',
    // imgurl: loginUser3,
    info: ''
  },
  {
    label: 'Telegram 在线',
    title: '24H',
    url: 'https://t.me/chuanzhangYYYY',
    id:'chuanzhangYYYY',
    // imgurl: loginUser4,
    info: ''
  },
]);

// 加载 Telegram 信息
function loadTelegramInfo() {
  // clist.value.forEach(item => {
  //   const username = extractTelegramUsername(item.url);
  //
  //   if (username) {
  //     item.imgurl = getTelegramInfo(username);
  //     console.log("item.info",item.info)
  //     // 可以根据返回的信息更新其他属性
  //     // 例如：如果返回的信息包含在线状态，可以更新 title
  //     // if (item.info) {
  //     //   try {
  //     //     const infoObj = JSON.parse(item.info);
  //     //     if (infoObj && infoObj.status) {
  //     //       item.title = infoObj.status === 'online' ? '在线' : '离线';
  //     //     }
  //     //   } catch (e) {
  //     //     console.error('解析 Telegram 信息失败:', e);
  //     //   }
  //     // }
  //   }
  // });
}

// 滚动监听函数
const scrollToTop = () => {
  const currentScrollTop =
    window.pageYOffset ||
    document.documentElement.scrollTop ||
    document.body.scrollTop;
  scrolltop.value = currentScrollTop;

  tops.value =
    Number.parseInt(scrolltop.value) > Number.parseInt(heights.value) / 3;
};

// 返回顶部函数
const gotop = () => {
  const timer = setInterval(() => {
    document.documentElement.scrollTop = document.body.scrollTop =
      scrolltop.value - 90;
    if (scrolltop.value <= 0) {
      clearInterval(timer);
    }
  }, 15);
};

// 组件挂载时
onMounted(() => {
  // 添加滚动监听
  window.addEventListener('scroll', scrollToTop);

  // // 加载 Telegram 信息
  // loadTelegramInfo();

  // 实现抖动效果
  const images = document.querySelectorAll('.shake-image');
  let shakeInterval;

  function randomShake() {
    images.forEach((image) => {
      const randomX = Math.random() * 5 - 2;
      const randomY = Math.random() * 5 - 2;
      image.style.transform = `translate(${randomX}px, ${randomY}px)`;
    });
  }

  function startShaking() {
    shakeInterval = setInterval(randomShake, 100);
  }

  function stopShaking() {
    clearInterval(shakeInterval);
    images.forEach((image) => {
      image.style.transform = 'translate(0, 0)';
    });
  }

  images.forEach((image) => {
    image.addEventListener('mouseenter', stopShaking);
    image.addEventListener('mouseleave', startShaking);
  });

  // 初始开始抖动
  startShaking();
});

// 组件卸载时
onUnmounted(() => {
  window.removeEventListener('scroll', scrollToTop);
});
</script>

<template>
  <div :class="tops ? 'navbar' : 'navbar-top'">
    <div v-for="(itemdata, index) in clist" :key="index" class="tooltip-item">
      <div class="badge-item shake-image">
        <a :href="itemdata.url" target="_blank">
          <img
            :src="getTelegramInfo(itemdata.id)"
            :alt="itemdata.label"
            class="contact-image"
          />
          <span class="badge-value">{{ itemdata.title }}</span>
        </a>
        <div class="tooltip-text">
          {{ itemdata.label }}
          <div v-if="itemdata.info" class="info-text">{{ itemdata.info }}</div>
        </div>
      </div>
    </div>

    <div class="tooltip-item" v-if="tops">
      <a @click="gotop" class="top-button">
        <i class="top-icon">↑</i>
        <br />
        <span>顶部</span>
      </a>
      <div class="tooltip-text">返回顶部</div>
    </div>
  </div>
</template>

<style scoped>
.navbar {
  text-align: center;
  background-color: white;
  position: fixed;
  bottom: 60px;
  right: 40px; /* 修改：从2%改为0 */
  width: 55px;
  height: 220px;
  z-index: 999;
  border-radius: 10px 0 0 10px; /* 修改：只保留左侧圆角 */
  box-shadow: -2px 2px 5px rgba(0, 0, 0, 0.1); /* 添加：左侧阴影效果 */
}

.navbar-top {
  text-align: center;
  /* background-color: white; */
  position: fixed;
  bottom: 60px;
  right: 20px; /* 修改：从2%改为0 */
  width: 55px;
  height: 220px;
  z-index: 999;
  border-radius: 10px 0 0 10px; /* 修改：只保留左侧圆角 */
}

.tooltip-item {
  position: relative;
  display: inline-block;
  margin: 4px 0;
}

.tooltip-text {
  visibility: hidden;
  background-color: #333;
  color: white;
  text-align: center;
  padding: 5px 10px;
  border-radius: 6px;
  position: absolute;
  z-index: 1000;
  right: 100%;
  top: 50%;
  transform: translateY(-50%);
  margin-right: 10px;
  opacity: 0;
  transition: opacity 0.3s;
  white-space: nowrap;
}

.info-text {
  font-size: 12px;
  margin-top: 4px;
  color: #ccc;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tooltip-item:hover .tooltip-text {
  visibility: visible;
  opacity: 1;
}

.badge-item {
  position: relative;
  display: inline-block;
}

.badge-value {
  position: absolute;
  top: -5px;
  right: -5px;
  background-color: #f56c6c;
  color: white;
  font-size: 12px;
  border-radius: 10px;
  padding: 2px 6px;
  min-width: 16px;
  height: 16px;
  line-height: 16px;
  text-align: center;
}

.contact-image {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  object-fit: cover;
}

a {
  color: rgb(0, 0, 0);
  text-decoration: none;
  width: 100%;
  height: 55px;
  display: block;
  font-size: 30px;
  padding-top: 5px;
}

.navbar a:last-child,
.navbar-top a:last-child {
  color: rgb(0, 0, 0);
  text-decoration: none;
  width: 100%;
  height: 55px;
  display: block;
  font-size: 15px;
  border-radius: 0px 0px 10px 10px;
}

.navbar a:first-child,
.navbar-top a:first-child {
  color: rgb(0, 0, 0);
  text-decoration: none;
  width: 55px;
  height: 55px;
  display: block;
  font-size: 30px;
  border-radius: 10px 10px 0px 0px;
}

.navbar a:hover {
  background-color: #d9534f;
  color: white;
}

.navbar-top a:hover {
  background-color: #06b3c3;
  color: white;
}

.top-icon {
  font-size: 24px;
  font-style: normal;
}

.top-button {
  cursor: pointer;
}

@keyframes shake {
  0% {
    transform: translate(1px, 0);
  }
  25% {
    transform: translate(-1px, 0);
  }
  50% {
    transform: translate(1px, 0);
  }
  75% {
    transform: translate(-1px, 0);
  }
  100% {
    transform: translate(0, 0);
  }
}

.shake-image {
  display: inline-block;
  transition: transform 0.2s;
}
</style>
