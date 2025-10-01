import type { RouteRecordRaw } from 'vue-router';

import { $t } from '#/locales';
//CustomUser SysAdmin
const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: 'ic:baseline-view-in-ar',
      keepAlive: true,
      order: 1000,
      title: $t('page.客服管理'),
      authority: ['SysAdmin'],
    },
    name: 'system',
    path: '/system',
    children: [
      {
        meta: {
          title: $t('page.客服管理'),
          keepAlive: true,
        },
        name: 'user',
        path: '/system/user',
        component: () => import('#/views/system/user/index.vue'),
      },
    ],
  },





  {
    meta: {
      icon: 'ic:baseline-view-in-ar',
      keepAlive: true,
      order: 1000,
      title: $t('page.WhatsApp账号管理')

    },
    name: 'whatsapp',
    path: '/whatsapp',
    children: [
      {
        meta: {
          title: $t('page.WhatsApp账号'),
          keepAlive: true,
          authority: ['SysAdmin'],
        },
        name: 'accout',
        path: '/whatsapp/accout',
        component: () => import('#/views/whatsapp/accout/index.vue'),
      },
      {
        meta: {
          title: $t('page.WhatsApp账号设置'),
          keepAlive: true,
          authority: ['CustomUser','SysAdmin'],
        },
        name: 'accoutConfig',
        path: '/whatsapp/accoutConfig',
        component: () => import('#/views/whatsapp/accoutConfig/index.vue'),
      },
    ],
  },

  {
    meta: {
      icon: 'ic:baseline-view-in-ar',
      keepAlive: true,
      order: 1000,
      title: $t('page.客服工作台'),
      authority: ['CustomUser','SysAdmin'],
    },
    name: 'work',
    path: '/work',
    children: [
      {
        meta: {
          title: $t('page.客服工作台'),
          keepAlive: true,
          authority: ['CustomUser','SysAdmin'],
        },
        name: 'workList',
        path: '/work/list',
        component: () => import('#/views/work/index.vue'),
      },
    ],
  },



  {
    meta: {
      icon: 'ic:baseline-view-in-ar',
      keepAlive: true,
      order: 1000,
      title: $t('page.GPT设置'),
      authority: ['SysAdmin'],
    },
    name: 'Ai',
    path: '/ai',
    children: [
      {
        meta: {
          title: $t('page.Ai角色模版设置'),
          keepAlive: true,
          authority: ['SysAdmin'],
        },
        name: 'AiRoles',
        path: '/ai/ai-roles-list',
        component: () => import('#/views/ai/ai-roles-list/index.vue'),
      },
      {
        meta: {
          title: $t('AI情景分析问答库'),
          keepAlive: true,
          authority: ['SysAdmin'],
        },
        name: 'qa',
        path: '/ai/qa',
        component: () => import('#/views/qa/list/index.vue'),
      }
    ],
  },

  {
    meta: {
      icon: 'ic:baseline-view-in-ar',
      keepAlive: true,
      order: 1000,
      title: $t('page.聊天记录管理'),
      authority: ['CustomUser','SysAdmin'],
    },
    name: 'history',
    path: '/history',
    children: [
      {
        meta: {
          title: $t('page.聊天记录列表'),
          keepAlive: true,
        },
        name: 'historyList',
        path: '/history/list',
        component: () => import('#/views/history/list/index.vue'),
      }
    ],
  },



  // {
  //   meta: {
  //     icon: 'ic:baseline-view-in-ar',
  //     keepAlive: true,
  //     order: 1000,
  //     title: $t('demos.title'),
  //     authority: ['SysAdmin'],
  //   },
  //   name: 'Dict',
  //   path: '/dict',
  //   children: [
  //     {
  //       meta: {
  //         title: $t('demos.antd'),
  //       },
  //       name: 'AntDesignDemos',
  //       path: '/dict/tenant',
  //       component: () => import('#/views/system/tenant/index.vue'),
  //     },
  //   ],
  // },



];

export default routes;
