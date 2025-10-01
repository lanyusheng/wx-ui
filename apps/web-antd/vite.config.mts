import { defineConfig } from '@vben/vite-config';

export default defineConfig(async () => {
  return {

    application: {},
    vite: {
      server: {
        proxy: {
          // '/api/GetUserAIOpen': {
          //   changeOrigin: true,
          //   rewrite: (path) => path.replace(/^\/api\/GetUserAIOpen/, ''),
          //   // mock代理目标地址
          //   target: 'http://47.238.59.178:25010/Api/User/GetUserAIOpen',
          //   timeout: 300000, // 设置代理超时时间为 300 秒
          // },
          // UpdateUserAIClose = '/UpdateUserAIClose',
          // GetUserAICloseList='/GetUserAICloseList'
          '/pord/api/GetUserAICloseList': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/prod\/api\/GetUserAICloseList/, ''),
            // mock代理目标地址
            target: 'http://47.238.59.178:25010/Api/User/GetUserAICloseList',
            timeout: 300000, // 设置代理超时时间为 300 秒
          },
          '/pord/api/UpdateUserAIClose': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/prod\/api\/UpdateUserAIClose/, ''),
            // mock代理目标地址
            target: 'http://47.238.59.178:25010/Api/User/UpdateUserAIClose',
            timeout: 300000, // 设置代理超时时间为 300 秒
          },
          '/pord/api/GetUserAIOpen': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/prod\/api\/GetUserAIOpen/, ''),
            // mock代理目标地址
            target: 'http://47.238.59.178:25010/Api/User/GetUserAIOpen',
            timeout: 300000, // 设置代理超时时间为 300 秒
          },

          '/pord/api/Translate': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/prod\/api\/Translate/, ''), // 修改这里
            target: 'http://47.238.59.178:25001/api/Translate',  // 修改这里
            ws: true,
            timeout: 300000, // 设置代理超时时间为 300 秒
          },
          '/pord/example-ws': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/prod\/example-ws/, ''),
            // mock代理目标地址
            target: 'http://47.238.59.178:25010',
            ws: true,
            timeout: 300000, // 设置代理超时时间为 300 秒
          },

          '/pord/api': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/prod\/api/, ''),
            // mock代理目标地址
            target: 'http://47.238.59.178:32000/api',
            ws: true,
            timeout: 300000, // 设置代理超时时间为 300 秒
          },

          '/api/GetUserAICloseList': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/api\/GetUserAICloseList/, ''),
            // mock代理目标地址
            target: 'http://47.238.59.178:25010/Api/User/GetUserAICloseList',
            timeout: 300000, // 设置代理超时时间为 300 秒
          },
          '/api/UpdateUserAIClose': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/api\/UpdateUserAIClose/, ''),
            // mock代理目标地址
            target: 'http://47.238.59.178:25010/Api/User/UpdateUserAIClose',
            timeout: 300000, // 设置代理超时时间为 300 秒
          },
          '/api/GetUserAIOpen': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/api\/GetUserAIOpen/, ''),
            // mock代理目标地址
            target: 'http://47.238.59.178:25010/Api/User/GetUserAIOpen',
            timeout: 300000, // 设置代理超时时间为 300 秒
          },


          '/api/Translate': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/api\/Translate/, ''), // 修改这里
            target: 'http://47.238.59.178:25001/api/Translate',  // 修改这里
            ws: true,
            timeout: 300000, // 设置代理超时时间为 300 秒
          },
          '/example-ws': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/example-ws/, ''),
            // mock代理目标地址
            target: 'http://47.238.59.178:25010',
            ws: true,
            timeout: 300000, // 设置代理超时时间为 300 秒
          },

          '/api': {
            changeOrigin: true,
             rewrite: (path) => path.replace(/^\/api/, ''),
            // mock代理目标地址
            target: 'http://47.238.59.178:32000/api',
            ws: true,
            timeout: 300000, // 设置代理超时时间为 300 秒
          },
          // 外网 47.238.59.178
          // 内网 172.20.150.66

          // 添加 OSS 代理配置
          '/oss-proxy': {
            target: 'http://nb666-2.oss-cn-hongkong.aliyuncs.com',
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/oss-proxy/, ''),
            headers: {
              'Access-Control-Allow-Origin': '*',
            },
          },
          '/whatimg': {
            // target: 'http://47.109.189.214:3000',
            // target: 'http://47.242.8.7:3000',
            // target: 'http://47.242.156.82:3000',
            target: 'https://pps.whatsapp.net', //wj
            // target: 'http://lys.xa.yicode.net', //wj
            changeOrigin: true,
            ws: true,
            headers: {
              Referer: 'https://pps.whatsapp.net'
            },
            timeout: 300000, // 设置代理超时时间为 300 秒
            rewrite: (path) => path.replace(/^\/whatimg/, ''),
          }
        },
      },
    },
  };
});
