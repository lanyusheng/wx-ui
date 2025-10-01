export default function createRightBar(container) {
  // 创建主容器
  const navbar = document.createElement('div');
  navbar.className = 'custom-navbar';

  // 客服列表数据
  const clist = [
    { label: 'Telegram 在线', title: '24H', url: 'https://t.me/chuanzhangUUUU', imgurl: 'https://cdn5.cdn-telegram.org/file/NuU4MhFj7WnTsdxCjE7xrbSNMlOO9C7tscc0ucra0jZDlie_9w9SUotLF2g332ZYpsJaPc597-olhAhk_KAljiNpF8lpNfgEzP_d-QkVYZAsh-RuZqOD7ryAkxKq_omI-tR5b0d-1_2FV16VpbcbmMcFN2O2V56JkrpA_fifFEJX9d5AcBuqKVVMISEcHYkDQiSTZjmtdUVVvObnB0MlQ6Uce1L3xR_mt2AP23tI3xDCjawxQGhjvaY-MHgcFhqkhImuQZbkRmMk0I5eHmIj06_nYemQ_sNen2P-9ss9wNLJwy90cGvmkNrs_8DL5wCd4jd9qa3Bb-YMkQV8y7ehqg.jpg' },
    { label: 'Telegram 在线', title: '24H', url: 'https://t.me/chuanzhangZZZZ', imgurl: 'https://cdn1.cdn-telegram.org/file/AZOartUvkzWVWNjInsXcwfug_9gT6lpBEUv7pCcl2c-n9Ubw8pNEJKfNmtN-XXk0y2LS6eNt8qe7bz9I0KhdLF57Yg7xiBSKdMhYdZgbXejtlWmbSvJ-6w_cvZZ8GTWGKhELLhcGawpdsO1f6ALtrjZoarAFtE6DBA789IneIeWtdYXZuE2-bNwVSxHynlp9aaCjzumkU8n45TJvkfWiebLdAA2FtZ7Cu0mL_M5rNdyfyMayF4tdkThdOQ7Y_N_BupfYtyCHEPwxejEqbWGLZMhshRMb13gtQUQYoSBKsKORrD6p8vRBfNFYryj8GtMQ7qHiXVJjffL2zHfaDHGJLg.jpg' },
    { label: 'Telegram 在线', title: '24H', url: 'https://t.me/chuanzhangSSSS', imgurl: 'https://cdn1.cdn-telegram.org/file/IbNOAPo4YGmiRGDe6ZzVtX1ItwZipAjFwa1H2MHn0zR53IpbNmk5WibD0O3JMj5prn712_5FZjtKd9mhUna_5g5fDHtWSK0PwTxyn70CGy326Krl5qKaf-UeMjoKlJ5urHfPHwbB4nx78AAw9zh_pruwtMxLD59hgUjuj7gpnZh35iG3Cxhuivt4kTD0PngU3Y4RSam0_j4LqwMbYw25cy1tceqTpfspVqYLyVw_CA0f7lkniiLtFppViUCF_JEiaPSCQGoddUre130L2cYfssa68noj3HvABCo-Uq60Mrjc7LFd1yAkHtkX9OZvlb8j3AMzq-nD3hztQJSaIHdG2Q.jpg' },
    { label: 'Telegram 在线', title: '24H', url: 'https://t.me/chuanzhangYYYY', imgurl: 'https://cdn5.cdn-telegram.org/file/lRGf5N8CiVUjK9nsesKVdlIR-OL_KFXbRvEkNDwHpdOYVNr2XQKbrrV1scza6pT56Ne1utHfMP_fYju6a0vRtSK63kJLixPioZ7U8x8OpRceXy7rWwjyp2wbI6WroFR1kUVFTNB_n5Dh8ixAy0WL9Ok_KrWHpTD2ZApRhQq3DWXT7nUYgj3zw6uGkyDT4RxOdrmMJd5YzGMUCFeO69AsDOxM3xPIZhmqtrH0nsh0FSvqCgzYGLBZ0bApv4oWbcmcam6AX4FsDZ01K5qUV4s4nWLMe0B5Hbt7FWeg2AiSJ_M547tUCgQMSQg2aBKZnJN69_tBv2Gb0GQr1BDcDmtKkA.jpg' }
  ];

  // 状态变量
  let tops = false;
  let heights = window.innerHeight;
  let scrolltop = 0;
  let shakeInterval;

  // 创建客服图标
  clist.forEach(item => {
    const itemContainer = document.createElement('div');
    itemContainer.className = 'custom-tooltip-item';

    // 创建徽章容器
    const badge = document.createElement('div');
    badge.className = 'custom-badge shake-image';

    // 创建链接和图片
    const link = document.createElement('a');
    link.href = item.url;
    link.target = '_blank';

    const image = document.createElement('img');
    image.src = item.imgurl;
    image.style.width = '48px';
    image.style.height = '48px';
    image.style.borderRadius = '8px';

    // 创建徽章值
    const badgeValue = document.createElement('span');
    badgeValue.className = 'badge-value';
    badgeValue.textContent = item.title;

    // 创建提示框
    const tooltip = document.createElement('div');
    tooltip.className = 'custom-tooltip';
    tooltip.textContent = item.label;

    // 组装元素
    link.appendChild(image);
    badge.appendChild(link);
    badge.appendChild(badgeValue);
    itemContainer.appendChild(badge);
    itemContainer.appendChild(tooltip);
    navbar.appendChild(itemContainer);

    // 添加鼠标悬停事件
    badge.addEventListener('mouseenter', () => {
      tooltip.style.display = 'block';
      clearInterval(shakeInterval);
      badge.style.transform = 'translate(0, 0)';
    });

    badge.addEventListener('mouseleave', () => {
      tooltip.style.display = 'none';
      startShaking();
    });
  });

  // 创建返回顶部按钮
  const topButton = document.createElement('div');
  topButton.className = 'custom-tooltip-item top-button';
  topButton.style.display = 'none';

  const topLink = document.createElement('a');
  topLink.innerHTML = '<i class="top-icon">▲</i><br><span>顶部</span>';

  const topTooltip = document.createElement('div');
  topTooltip.className = 'custom-tooltip';
  topTooltip.textContent = '返回顶部';

  topButton.appendChild(topLink);
  topButton.appendChild(topTooltip);
  navbar.appendChild(topButton);

  // 添加返回顶部事件
  topLink.addEventListener('click', () => {
    gotop();
  });

  topButton.addEventListener('mouseenter', () => {
    topTooltip.style.display = 'block';
  });

  topButton.addEventListener('mouseleave', () => {
    topTooltip.style.display = 'none';
  });

  // 添加到容器
  container.appendChild(navbar);

  // 添加滚动监听
  window.addEventListener('scroll', scrollToTop);

  // 开始抖动效果
  startShaking();

  // 函数定义
  function randomShake() {
    const images = navbar.querySelectorAll('.shake-image');
    images.forEach(image => {
      const randomX = Math.random() * 5 - 2;
      const randomY = Math.random() * 5 - 2;
      image.style.transform = `translate(${randomX}px, ${randomY}px)`;
    });
  }

  function startShaking() {
    shakeInterval = setInterval(randomShake, 100);
  }

  function scrollToTop() {
    scrolltop = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop;
    if (parseInt(scrolltop) > (parseInt(heights) / 3)) {
      tops = true;
      navbar.className = 'custom-navbar';
      topButton.style.display = 'block';
    } else {
      tops = false;
      navbar.className = 'custom-navbar-top';
      topButton.style.display = 'none';
    }
  }

  function gotop() {
    let timer = setInterval(() => {
      document.documentElement.scrollTop = document.body.scrollTop = scrolltop - 90;
      scrolltop = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop;
      if (scrolltop <= 0) {
        clearInterval(timer);
      }
    }, 15);
  }

  // 清理函数
  function cleanup() {
    window.removeEventListener('scroll', scrollToTop);
    clearInterval(shakeInterval);
    if (container.contains(navbar)) {
      container.removeChild(navbar);
    }
  }

  // 返回清理函数
  return cleanup;
}

// 添加样式
const style = document.createElement('style');
style.textContent = `
.custom-navbar, .custom-navbar-top {
  text-align: center;
  position: fixed;
  top: 68%;
  right: 2%;
  width: 55px;
  z-index: 999;
  border-radius: 10px;
}

.custom-navbar {
  background-color: white;
}

.custom-tooltip-item {
  position: relative;
  margin-bottom: 10px;
}

.custom-badge {
  position: relative;
  display: inline-block;
}

.badge-value {
  position: absolute;
  top: -8px;
  right: -8px;
  background-color: #f56c6c;
  color: white;
  border-radius: 10px;
  padding: 2px 6px;
  font-size: 12px;
}

.custom-tooltip {
  display: none;
  position: absolute;
  right: 60px;
  top: 10px;
  background-color: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 5px 10px;
  border-radius: 4px;
  white-space: nowrap;
}

.custom-tooltip::after {
  content: '';
  position: absolute;
  top: 50%;
  right: -6px;
  margin-top: -6px;
  border-width: 6px 0 6px 6px;
  border-style: solid;
  border-color: transparent transparent transparent rgba(0, 0, 0, 0.8);
}

.top-button a {
  color: rgb(0, 0, 0);
  text-decoration: none;
  width: 100%;
  height: 55px;
  display: block;
  font-size: 15px;
  cursor: pointer;
}

.top-button a:hover {
  background-color: #06b3c3;
  color: white;
  border-radius: 10px;
}

.top-icon {
  font-style: normal;
  font-size: 20px;
}

.shake-image {
  display: inline-block;
  transition: transform 0.2s;
}

@keyframes shake {
  0% { transform: translate(1px, 0); }
  25% { transform: translate(-1px, 0); }
  50% { transform: translate(1px, 0); }
  75% { transform: translate(-1px, 0); }
  100% { transform: translate(0, 0); }
}
`;

document.head.appendChild(style);
