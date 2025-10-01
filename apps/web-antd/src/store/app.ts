import { defineStore } from 'pinia';

export const useAppStore = defineStore('appStore', {
  state: () => ({
    //机器人设置
    botConfig:{},
  }),

  actions: {
    // 设置 isTrans 的 action
    setSysInfo(value) {

      this.sysInfo = value;
      console.log("setSysInfo")
    },
    // 设置 isTrans 的 action
    setIsJwtauth(value: Boolean) {
      this.isJwtauth = value;
    },

    // 设置 isTrans 的 action
    setIsTrans(value: Boolean) {
      this.isTrans = value;
    },
  },

  persist: true, // 开启持久化
});
