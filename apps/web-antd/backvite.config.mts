import { defineConfig } from '@vben/vite-config';

export default defineConfig(async () => {
  return {
    application: {},
    vite: {
      // 构建优化选项
      build: {
        target: 'es2015',
        minify: 'terser',
        terserOptions: {
          compress: {
            drop_console: true,
            drop_debugger: true,
          },
        },
        rollupOptions: {
          output: {
            manualChunks: {
              // 将第三方库单独打包
              vendor: ['vue', 'vue-router', 'pinia'],
            },
          },
        },
        chunkSizeWarningLimit: 2000, // 提高代码分块警告限制
      },

      // 优化依赖预构建
      optimizeDeps: {
        include: ['vue', 'vue-router', 'pinia'], // 预构建常用依赖
        exclude: [], // 排除不需要预构建的依赖
      },

      // 服务器配置
      server: {
        host: true, // 监听所有地址
        hmr: {
          overlay: false, // 禁用 HMR 错误遮罩
          timeout: 30000, // HMR 超时时间
        },
        watch: {
          usePolling: false, // 使用更高效的文件监听
          interval: 100, // 轮询间隔
        },
        proxy: {
          '/api/Translate': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/api\/Translate/, ''),
            target: 'http://47.238.59.178:25001/api/Translate',
            ws: true,
            timeout: 300000, // 设置代理超时时间为 300 秒
          },
          '/example-ws': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/example-ws/, ''),
            target: 'http://47.238.59.178:25010',
            ws: true,
            timeout: 300000,
          },
          '/api': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/api/, ''),
            target: 'http://47.238.59.178:32000/api',
            ws: true,
            timeout: 300000,
          },
          '/whatimg': {
            target: 'https://pps.whatsapp.net',
            changeOrigin: true,
            ws: true,
            headers: {
              Referer: 'https://pps.whatsapp.net'
            },
            rewrite: (path) => path.replace(/^\/whatimg/, ''),
            timeout: 300000,
          }
        },
      },

      // 性能优化配置
      esbuild: {
        target: 'es2015',
        drop: ['console', 'debugger'], // 移除 console 和 debugger
      },

      // 缓存配置
      cacheDir: 'node_modules/.vite', // 缓存目录
    },
  };
});
