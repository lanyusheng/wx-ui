import type { RouteRecordRaw } from 'vue-router';

import { $t } from '#/locales';

const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: 'ic:baseline-whatsapp', // WhatsApp账号
      title: "微信聊天记录管理",
      keepAlive: true,
      authority: ['SysAdmin','SuperAdmin','NormalUser'],
    },
    name: 'WxHistory',
    path: '/wx/history',
    component: () => import('#/views/wx/history/index.vue'),
  },

];

export default routes;
