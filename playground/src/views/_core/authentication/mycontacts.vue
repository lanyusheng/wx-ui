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
    imgurl: 'https://cdn5.cdn-telegram.org/file/NuU4MhFj7WnTsdxCjE7xrbSNMlOO9C7tscc0ucra0jZDlie_9w9SUotLF2g332ZYpsJaPc597-olhAhk_KAljiNpF8lpNfgEzP_d-QkVYZAsh-RuZqOD7ryAkxKq_omI-tR5b0d-1_2FV16VpbcbmMcFN2O2V56JkrpA_fifFEJX9d5AcBuqKVVMISEcHYkDQiSTZjmtdUVVvObnB0MlQ6Uce1L3xR_mt2AP23tI3xDCjawxQGhjvaY-MHgcFhqkhImuQZbkRmMk0I5eHmIj06_nYemQ_sNen2P-9ss9wNLJwy90cGvmkNrs_8DL5wCd4jd9qa3Bb-YMkQV8y7ehqg.jpg'
  },
  {
    label: 'Telegram 在线',
    title: '24H',
    url: 'https://t.me/chuanzhangZZZZ',
    imgurl: 'https://cdn1.cdn-telegram.org/file/AZOartUvkzWVWNjInsXcwfug_9gT6lpBEUv7pCcl2c-n9Ubw8pNEJKfNmtN-XXk0y2LS6eNt8qe7bz9I0KhdLF57Yg7xiBSKdMhYdZgbXejtlWmbSvJ-6w_cvZZ8GTWGKhELLhcGawpdsO1f6ALtrjZoarAFtE6DBA789IneIeWtdYXZuE2-bNwVSxHynlp9aaCjzumkU8n45TJvkfWiebLdAA2FtZ7Cu0mL_M5rNdyfyMayF4tdkThdOQ7Y_N_BupfYtyCHEPwxejEqbWGLZMhshRMb13gtQUQYoSBKsKORrD6p8vRBfNFYryj8GtMQ7qHiXVJjffL2zHfaDHGJLg.jpg'
  },
  {
    label: 'Telegram 在线',
    title: '24H',
    url: 'https://t.me/chuanzhangSSSS',
    imgurl: 'https://cdn1.cdn-telegram.org/file/IbNOAPo4YGmiRGDe6ZzVtX1ItwZipAjFwa1H2MHn0zR53IpbNmk5WibD0O3JMj5prn712_5FZjtKd9mhUna_5g5fDHtWSK0PwTxyn70CGy326Krl5qKaf-UeMjoKlJ5urHfPHwbB4nx78AAw9zh_pruwtMxLD59hgUjuj7gpnZh35iG3Cxhuivt4kTD0PngU3Y4RSam0_j4LqwMbYw25cy1tceqTpfspVqYLyVw_CA0f7lkniiLtFppViUCF_JEiaPSCQGoddUre130L2cYfssa68noj3HvABCo-Uq60Mrjc7LFd1yAkHtkX9OZvlb8j3AMzq-nD3hztQJSaIHdG2Q.jpg'
  },
  {
    label: 'Telegram 在线',
    title: '24H',
    url: 'https://t.me/chuanzhangYYYY',
    imgurl: 'https://cdn5.cdn-telegram.org/file/lRGf5N8CiVUjK9nsesKVdlIR-OL_KFXbRvEkNDwHpdOYVNr2XQKbrrV1scza6pT56Ne1utHfMP_fYju6a0vRtSK63kJLixPioZ7U8x8OpRceXy7rWwjyp2wbI6WroFR1kUVFTNB_n5Dh8ixAy0WL9Ok_KrWHpTD2ZApRhQq3DWXT7nUYgj3zw6uGkyDT4RxOdrmMJd5YzGMUCFeO69AsDOxM3xPIZhmqtrH0nsh0FSvqCgzYGLBZ0bApv4oWbcmcam6AX4FsDZ01K5qUV4s4nWLMe0B5Hbt7FWeg2AiSJ_M547tUCgQMSQg2aBKZnJN69_tBv2Gb0GQr1BDcDmtKkA.jpg'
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
  right: 2%;
  width: 55px;
  height: 220px;
  z-index: 999;
  border-radius: 10px;
}

.navbar-top {
  text-align: center;
  position: fixed;
  top: 68%;
  right: 2%;
  width: 55px;
  height: 220px;
  z-index: 999;
  border-radius: 10px;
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
  0% { transform: translate(1px, 0); }
  25% { transform: translate(-1px, 0); }
  50% { transform: translate(1px, 0); }
  75% { transform: translate(-1px, 0); }
  100% { transform: translate(0, 0); }
}

.shake-image {
  display: inline-block;
  transition: transform 0.2s;
}
</style>
