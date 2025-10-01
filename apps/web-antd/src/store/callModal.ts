import { defineStore } from 'pinia';
import { ref } from 'vue';

interface CallRecord {
  id: string;
  caller: {
    name: string;
    avatar?: string;
  };
  contactId: string;
  isVideo: boolean;
  timestamp: number;
  status: 'active' | 'ended' | 'declined';
}

export const useCallModalStore = defineStore('callModal', () => {
  const activeCalls = ref<CallRecord[]>([]);

  // 添加新的通话记录
  const addCall = (call: {
    name: string;
    avatar?: string;
    isVideo?: boolean;
    contactId: string;
    uid: string;

  }) => {
    const newCall: CallRecord = {
      id: `call_${Date.now()}`,
      caller: {
        name: call.name,
        avatar:
          call.avatar ||
          `https://api.dicebear.com/7.x/avataaars/svg?seed=${call.name}`,
      },
      contactId: call.contactId,
      uid: call.uid,
      isVideo: call.isVideo || false,
      timestamp: Date.now(),
      status: 'active',
    };
    activeCalls.value.push(newCall);
    return newCall.id;
  };

  // 更新通话状态
  const updateCallStatus = (callId: string, status: CallRecord['status']) => {
    const call = activeCalls.value.find((c) => c.id === callId);
    if (call) {
      call.status = status;
    }
  };

  // 移除通话记录
  const removeCall = (callId: string) => {
    const index = activeCalls.value.findIndex((c) => c.id === callId);
    if (index !== -1) {
      activeCalls.value.splice(index, 1);
    }
  };

  // 获取活跃通话数量
  const getActiveCallsCount = () => {
    return activeCalls.value.filter((c) => c.status === 'active').length;
  };
  // 添加 $reset 方法，避免使用 store.$reset() 时出错
  const $reset = () => {
    activeCalls.value = [];
  };
  return {
    activeCalls,
    addCall,
    updateCallStatus,
    removeCall,
    getActiveCallsCount,
    $reset
  };
});
