<template>
  <div :class="tops ? 'navbar' : 'navbar-top'">
    <div v-for="(itemdata, index) in clist" :key="index" class="tooltip-item">
      <div class="badge-item shake-image">
        <a :href="itemdata.url" target="_blank">
          <img
            :src="itemdata.imgurl"
            :alt="itemdata.label"
            class="contact-image"
          />
          <span class="badge-value">{{ itemdata.title }}</span>
        </a>
        <div class="tooltip-text">{{ itemdata.label }}</div>
      </div>
    </div>

    <div class="tooltip-item" v-if="tops">
      <a @click="gotop" class="top-button">
        <i class="top-icon">↑</i>
        <br>
        <span>顶部</span>
      </a>
      <div class="tooltip-text">返回顶部</div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

// 响应式状态
const tops = ref(false);
const heights = ref(window.innerHeight);
const scrolltop = ref(0);

// 联系人列表数据
const clist = ref([
  {
    label: 'Telegram 在线',
    title: '24H',
    url: 'https://t.me/chuanzhangUUUU',
    imgurl: 'https://cdn5.cdn-telegram.org/file/ZeR_uLJVDzl_kd8_reBBI3Y891hkkNV9udTAJvwbdyQACR2V9kUaZzds5oB2jwdT7UUTcOPY9c3TyfHIbMhxB1GaCbBLCJUV6M-uym8ZacrYmpFMS8LUt65caxxPETh6E8owOAzFvQFcx0Low8JshbmCsjMl_3_DgAAZX6_tKLDL5_M0yf0_2WTvRTT8PwB6XMrjYtdXMnoWXJ4nTubCMHziQXdnceoYjkNCdNgT-XUopQB5GJvW8ddi7VEZQsqy_hdVMrAgmUoohDlUOHr1Yw9Ql65ZZa828F3yARCapiw_EXW3iLxGX8qmlcEjhgqNHUJ1x23xvzfps_lyY5KewA.jpg'
  },
  {
    label: 'Telegram 在线',
    title: '24H',
    url: 'https://t.me/chuanzhangZZZZ',
    imgurl: 'https://cdn1.cdn-telegram.org/file/PN1B8OrTcXZGuOLlnO45wgHkNx7uvx1QpGncuvpd85_UPyVvkeD84jHxSmCAScQfXlTbHe1YiOH_SyJZYQO6JAKsioy7Yjcg0_Rc4SlmLCQ4KxzfXxCF8YcuIv_gnEg6LUug3jLbrHm05DJQiOcjJk9IWEFc_DxgfLVJVqI7vLlpYEygGQM1RulYAgrd9finyx8Jz5VXw7IMtoqgx2UrEzlixj92U1DtBooL4TezJWg7jR6ElIeZXzgB6TfWGSQO_SBlUDoQUZlHxXY7O43Y-_i5oa8rnM04iAIRUGqClkP7q41zosOyA5wmxrkNMojDNXFKSIUD2GhgtJ5vQ0qVQw.jpg'
  },
  {
    label: 'Telegram 在线',
    title: '24H',
    url: 'https://t.me/chuanzhangSSSS',
    imgurl: 'https://cdn1.cdn-telegram.org/file/X1T7b3ecdgeCxBwUtXSnoEYElx26esD9wEMWeoK2rgFJh9WXKIVPAJk4_09xRrHlfOnEgKfvFJRQT3rwNU89n6ZvIYBB_YfgR8RAmTuEssH0D0NrzDXTSiH5BF4F1Ua0WA02qdSCDPPnnoUzzPlOqnZTtm-JfavL1dpxmq2PoJ0LFkD61nZk66Q9XMyHXicdnBEz4S9KvHXGHfOSrGOgruGuPztPJE-Le4HyK80kbKfZGXJqvdgjlnAfNzsdgE5weOZoTfaJVXlQcSolbr6sNmMv58hH-6ljp3LJSrvREnwrgxnLe0G8O8oLv_XLiIUJzriDe-HVabBLvXw0o8KlCQ.jpg'
  },
  {
    label: 'Telegram 在线',
    title: '24H',
    url: 'https://t.me/chuanzhangYYYY',
    imgurl: 'https://cdn5.cdn-telegram.org/file/d6Otxv8E4fOUH8Av5b1fX4yu-9VhHJhNN62otoIvq5AyFmrV3RWtJthQlHc-inYISdE4x8aSgR-Qtd1NYGtQl6FUBy-p3aOxKGbwdLXsJ9paXFuUn7Ii3ZUMbpRicuOaulnqKV2TiPXFKKqMpWk9khci0ZGiEZLBI3f9qQCXaB_RrunQpMr9H-dGZZlt-TFyzoTyzupww_lP8i-epRG40vKzc5lPsCmtl8oJ_aVA0GByNrkgFm2-R_23G0I5j6o0cbPOvaNQXn95wsxH3f9BhZ5MpHMV1UBjXn6BtvvqeUm48cpmJnHBCqFrT-H_7PbeTRJrkfJ94-F1dQgkPxt3vQ.jpg'
  }
]);

// 滚动监听函数
const scrollToTop = () => {
  const currentScrollTop = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop;
  scrolltop.value = currentScrollTop;

  if (parseInt(scrolltop.value) > (parseInt(heights.value) / 3)) {
    tops.value = true;
  } else {
    tops.value = false;
  }
};

// 返回顶部函数
const gotop = () => {
  let timer = setInterval(() => {
    document.documentElement.scrollTop = document.body.scrollTop = scrolltop.value - 90;
    if (scrolltop.value <= 0) {
      clearInterval(timer);
    }
  }, 15);
};

// 组件挂载时
onMounted(() => {
  // 添加滚动监听
  window.addEventListener('scroll', scrollToTop);

  // 实现抖动效果
  const images = document.querySelectorAll('.shake-image');
  let shakeInterval;

  function randomShake() {
    images.forEach(image => {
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
    images.forEach(image => {
      image.style.transform = 'translate(0, 0)';
    });
  }

  images.forEach(image => {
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

<style scoped>
.navbar {
  text-align: center;
  background-color: white;
  position: fixed;
  top: 68%;
  right: 0 !important; /* 修改：从2%改为0 */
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
  top: 68%;
  right: 0; /* 修改：从2%改为0 */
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
