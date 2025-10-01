import type { RouteRecordRaw } from 'vue-router';

import { $t } from '#/locales';
//CustomUser SysAdmin
const routes: RouteRecordRaw[] = [
  // {
  //   meta: {
  //     icon: 'material-symbols:manage-accounts', // 客服管理
  //     keepAlive: true,
  //     title: $t('page.客服管理'),
  //     authority: ['SysAdmin'],
  //   },
  //   name: 'SystemUser',
  //   path: '/system/user',
  //   component: () => import('#/views/system/user/index.vue'),
  // },

  {
    meta: {
      icon: 'ic:baseline-whatsapp', // WhatsApp账号
      title: "微信聊天记录管理",
      keepAlive: true,
      authority: ['SysAdmin'],
    },
    name: 'WhatsappAccout',
    path: '/whatsapp/accout',
    component: () => import('#/views/whatsapp/accout/index.vue'),
  },

  // {
  //   meta: {
  //     icon: 'material-symbols:settings-account-box', // WhatsApp账号设置
  //     title: $t('page.WhatsApp账号设置'),
  //     keepAlive: true,
  //     authority: ['CustomUser'],
  //   },
  //   name: 'WhatsappAccoutConfig',
  //   path: '/whatsapp/accoutConfig',
  //   component: () => import('#/views/whatsapp/accoutConfig/index.vue'),
  // },
  //
  // {
  //   meta: {
  //     icon: 'material-symbols:dashboard', // 客服工作台
  //     title: $t('page.客服工作台'),
  //     keepAlive: true,
  //     authority: ['CustomUser'],
  //   },
  //   name: 'workList',
  //   path: '/work/list',
  //   component: () => import('#/views/work/index.vue'),
  // },
  //
  // {
  //   meta: {
  //     icon: 'material-symbols:robot', // AI角色模版
  //     title: $t('page.Ai角色模版设置'),
  //     keepAlive: true,
  //     authority: ['SysAdmin'],
  //   },
  //   name: 'AiRoles',
  //   path: '/ai/ai-roles-list',
  //   component: () => import('#/views/ai/ai-roles-list/index.vue'),
  // },
  //
  // {
  //   meta: {
  //     icon: 'material-symbols:quiz-outline',// AI问答库
  //     title: $t('AI情景分析问答库'),
  //     keepAlive: true,
  //     authority: ['SysAdmin'],
  //   },
  //   name: 'qa',
  //   path: '/ai/qa',
  //   component: () => import('#/views/qa/list/index.vue'),
  // },
  //
  // {
  //   meta: {
  //     icon: 'material-symbols:history', // 聊天记录
  //     title: $t('page.聊天记录列表'),
  //     keepAlive: true,
  //   },
  //   name: 'historyList',
  //   path: '/history/list',
  //   component: () => import('#/views/history/list/index.vue'),
  // }



];

export default routes;
