<script lang="ts" setup>
import type { NotificationItem } from '@vben/layouts';
import io from "socket.io-client/dist/socket.io.js";
import { computed, ref, watch, onMounted, onUnmounted } from 'vue';
// 在 Vue 组件中使用
import { AuthenticationLoginExpiredModal } from '@vben/common-ui';
import { VBEN_DOC_URL, VBEN_GITHUB_URL } from '@vben/constants';
import { useWatermark } from '@vben/hooks';
import { BookOpenText, CircleHelp, MdiGithub } from '@vben/icons';
import { useCallModalStore } from '#/store/callModal';
import {
  BasicLayout,
  LockScreen,
  Notification,
  UserDropdown,
} from '@vben/layouts';
import { preferences } from '@vben/preferences';
import { useAccessStore, useUserStore } from '@vben/stores';
import { openWindow } from '@vben/utils';
const callModalStore = useCallModalStore();

import { $t } from '#/locales';
import { useAuthStore } from '#/store';
import LoginForm from '#/views/_core/authentication/login.vue';

const notifications = ref<NotificationItem[]>([
  {
    avatar: 'https://avatar.vercel.sh/vercel.svg?text=VB',
    date: '3小时前',
    isRead: true,
    message: '描述信息描述信息描述信息',
    title: '收到了 14 份新周报',
  },
  {
    avatar: 'https://avatar.vercel.sh/1',
    date: '刚刚',
    isRead: false,
    message: '描述信息描述信息描述信息',
    title: '朱偏右 回复了你',
  },
  {
    avatar: 'https://avatar.vercel.sh/1',
    date: '2024-01-01',
    isRead: false,
    message: '描述信息描述信息描述信息',
    title: '曲丽丽 评论了你',
  },
  {
    avatar: 'https://avatar.vercel.sh/satori',
    date: '1天前',
    isRead: false,
    message: '描述信息描述信息描述信息',
    title: '代办提醒',
  },
]);

const userStore = useUserStore();
const authStore = useAuthStore();
const accessStore = useAccessStore();
const { destroyWatermark, updateWatermark } = useWatermark();
const showDot = computed(() =>
  notifications.value.some((item) => !item.isRead),
);

const menus = computed(() => [
  // {
  //   handler: () => {
  //     openWindow(VBEN_DOC_URL, {
  //       target: '_blank',
  //     });
  //   },
  //   icon: BookOpenText,
  //   text: $t('ui.widgets.document'),
  // },
  // {
  //   handler: () => {
  //     openWindow(VBEN_GITHUB_URL, {
  //       target: '_blank',
  //     });
  //   },
  //   icon: MdiGithub,
  //   text: 'GitHub',
  // },
  // {
  //   handler: () => {
  //     openWindow(`${VBEN_GITHUB_URL}/issues`, {
  //       target: '_blank',
  //     });
  //   },
  //   icon: CircleHelp,
  //   text: $t('ui.widgets.qa'),
  // },
]);

const avatar = computed(() => {
  return userStore.userInfo?.avatar ?? preferences.app.defaultAvatar;
});

async function handleLogout() {
  await authStore.logout(false);
}

function handleNoticeClear() {
  notifications.value = [];
}

function handleMakeAll() {
  notifications.value.forEach((item) => (item.isRead = true));
}
watch(
  () => preferences.app.watermark,
  async (enable) => {
    if (enable) {
      await updateWatermark({
        content: `${userStore.userInfo?.username}`,
      });
    } else {
      destroyWatermark();
    }
  },
  {
    immediate: true,
  },
);
// import { useUserStore } from '@core/stores/user';
// const userStore = useUserStore();
import { useChatWindowStore, formatLastInteractionTime } from '#/store/chatWindow'
const chatWindowStore = useChatWindowStore()
import { useChatStore } from '#/store/chat'
import { MessageType } from '#/store/chatWindow'
const chatStore = useChatStore()
import { WebSocketClient } from '#/utils/websocket'  // 假设你的文件在 utils 目录
import { initMqtt, onMqttMessage, sendMessage, disconnectMqtt, subscribeToAgents, onSupervisorMessage } from '#/utils/mqttService'
const wsClient = ref<WebSocketClient | null>(null)
import { useAppConfig } from '@vben/hooks';
const { wssUrl } = useAppConfig(import.meta.env, import.meta.env.PROD);

const messages = ref<any[]>([])
// import { useAccessStore } from '@vben/stores';
// const accessStore = useAccessStore();
// 动态获取当前连接信息
function getConnectionInfo() {
  // 获取协议（ws 或 wss）
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';

  // 获取主机名（域名或IP）和端口
  const host = window.location.host; // 格式: 域名:端口 或 IP:端口

  // 构建完整的 WebSocket URL
  return {
    protocol,
    host,
    url: `${protocol}//${host}/${wssUrl}`
  };
}
// import { useAccessStore } from '@vben/stores';
// const accessStore = useAccessStore();
const { apiURL,mqttIp,mqttTopicPrefix } = useAppConfig(import.meta.env, import.meta.env.PROD);
watch(
  () => chatStore.getAccountUids,
  (newValue) => {
    if (newValue && newValue.length > 0) {
      console.log('getAccountUids 有值了:', newValue)
      // 执行你的逻辑
      initMqtt("kf_"+userStore.userInfo.userId+"", '', '', mqttIp,true,newValue,mqttTopicPrefix)
// // 4. 组件卸载时断开连接和取消回调
      let offMessage: (() => void) | undefined
      //   // 2. 注册消息回调
      offMessage = onMqttMessage(async (topic, payload) => {
        // messages.value.push({ topic, payload })
        console.log('组件收到消息mqtt', topic, payload)
        let data=payload;
        let socketMessage = data;
        // 触发语音来电
        if (
          socketMessage.EventName == 'MSGNEW' &&
          (socketMessage.Payload.MsgType == MessageType.VIDEO_CALL ||
            socketMessage.Payload.MsgType == MessageType.VOICE_CALL)
        ) {
          // 检查是否已经存在该用户的通话
          const existingCall = callModalStore.activeCalls.find(
            call => call.contactId === socketMessage.Payload.ContactId
          );

          // 只有当不存在该用户的活跃通话时，才添加新的通话
          if (!existingCall) {
            callModalStore.addCall({
              name: socketMessage.Payload.Pushname || socketMessage.Payload.ContactId,
              avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=" + socketMessage.Payload.From,
              isVideo: socketMessage.Payload.MsgType === MessageType.VIDEO_CALL,
              contactId: socketMessage.Payload.ContactId, // 添加contactId用于标识用户
              uid: socketMessage.Payload.Uid // 添加contactId用于标识用户
            });
          }
        }

        // 如果是账号相关事件
        if (['USERUP', 'USERDOWN', 'USERBAN', 'USERCONFLICT',
          'USERMOVEOUT', 'USERMOVEIN', 'PROFILESYNC'].includes(socketMessage.EventName)) {

          const convertedMessage = chatStore.handleAccountEvent(socketMessage)
          console.info("ws接收消息转前端报文--账号相关:", convertedMessage);
        }

        console.log(socketMessage);

        //新消息接收
        if (socketMessage.EventName == 'MSGNEW' || socketMessage.EventName == 'MSGSYNC') {
          // 转换消息
          const convertedMessage = await chatWindowStore.convertSocketMessage(socketMessage);
          console.info("ws接收消息转前端报文--消息相关:", convertedMessage);
          // console.info("toUser.convertedMessage:", convertedMessage);
          // 添加到消息列表
          chatWindowStore.addMessageBySoket(convertedMessage);
          // console.info("toUser.addMessage:", convertedMessage);

        }

        //消息已读事件
        if (socketMessage.EventName == 'MSGREAD') {
          // 转换消息
          // const convertedMessage = chatWindowStore.convertSocketMessage(socketMessage);
          //
          // console.info("toUser.convertedMessage:", convertedMessage);
          console.info("ws接收消息转前端报文--消息客户已读回执相关:", socketMessage);
          // 添加到消息列表
          chatWindowStore.handleMessageRead(socketMessage);
          // console.info("toUser.addMessage:", convertedMessage);

        }

      })
    }
  },
  { deep: true, immediate: true }
)

onMounted(() => {
  console.log("userStore.userInfo.", userStore.userInfo)

  // initMqtt(userStore.userInfo.userId+"", '', '', mqttIp,false,null,mqttTopicPrefix)
 // initMqtt("kf_"+userStore.userInfo.userId+"", '', '', mqttIp,true,agentIds,mqttTopicPrefix)



  // 创建 WebSocket 实例
  // wsClient.value = new WebSocketClient(
  //   // `ws://47.238.59.178:25010/api?UserID=${userStore.userInfo.userId}`,
  //   // `${getConnectionInfo().url}/api?JwtToken=${accessStore.accessToken}`,
  //   apiURL.indexOf('prod')!=-1?`${getConnectionInfo().url}/api?JwtToken=${accessStore.accessToken}`:`ws://47.238.59.178:25010/api?JwtToken=${accessStore.accessToken}`,
  //   //`ws://47.238.59.178:25010/api?JwtToken=${accessStore.accessToken}`,
  //   accessStore.accessToken,
  //   {
  //     heartbeatInterval: 30000,
  //     heartbeatContent: 'ping',
  //     reconnectInterval: 5000,
  //     reconnectMaxTimes: 1000
  //   }
  // );

  // 添加消息监听
  // wsClient.value.onMessage(async (data) => {
  //   console.log("ws-->接收消息", data);
  //   let socketMessage = data;
  //
  //   // 触发语音来电
  //   if (
  //     socketMessage.EventName == 'MSGNEW' &&
  //     (socketMessage.Payload.MsgType == MessageType.VIDEO_CALL ||
  //       socketMessage.Payload.MsgType == MessageType.VOICE_CALL)
  //   ) {
  //     // 检查是否已经存在该用户的通话
  //     const existingCall = callModalStore.activeCalls.find(
  //       call => call.contactId === socketMessage.Payload.ContactId
  //     );
  //
  //     // 只有当不存在该用户的活跃通话时，才添加新的通话
  //     if (!existingCall) {
  //       callModalStore.addCall({
  //         name: socketMessage.Payload.Pushname || socketMessage.Payload.ContactId,
  //         avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=" + socketMessage.Payload.From,
  //         isVideo: socketMessage.Payload.MsgType === MessageType.VIDEO_CALL,
  //         contactId: socketMessage.Payload.ContactId, // 添加contactId用于标识用户
  //         uid: socketMessage.Payload.Uid // 添加contactId用于标识用户
  //       });
  //     }
  //   }
  //
  //   // 如果是账号相关事件
  //   if (['USERUP', 'USERDOWN', 'USERBAN', 'USERCONFLICT',
  //     'USERMOVEOUT', 'USERMOVEIN', 'PROFILESYNC'].includes(socketMessage.EventName)) {
  //
  //     const convertedMessage = chatStore.handleAccountEvent(socketMessage)
  //     console.info("ws接收消息转前端报文--账号相关:", convertedMessage);
  //   }
  //
  //   console.log(socketMessage);
  //
  //   //新消息接收
  //   if (socketMessage.EventName == 'MSGNEW' || socketMessage.EventName == 'MSGSYNC') {
  //     // 转换消息
  //     const convertedMessage = await chatWindowStore.convertSocketMessage(socketMessage);
  //     console.info("ws接收消息转前端报文--消息相关:", convertedMessage);
  //     // console.info("toUser.convertedMessage:", convertedMessage);
  //     // 添加到消息列表
  //     chatWindowStore.addMessageBySoket(convertedMessage);
  //     // console.info("toUser.addMessage:", convertedMessage);
  //
  //   }
  //
  //   //消息已读事件
  //   if (socketMessage.EventName == 'MSGREAD') {
  //     // 转换消息
  //     // const convertedMessage = chatWindowStore.convertSocketMessage(socketMessage);
  //     //
  //     // console.info("toUser.convertedMessage:", convertedMessage);
  //     console.info("ws接收消息转前端报文--消息客户已读回执相关:", socketMessage);
  //     // 添加到消息列表
  //     chatWindowStore.handleMessageRead(socketMessage);
  //     // console.info("toUser.addMessage:", convertedMessage);
  //
  //   }
  //
  // })
  //
  // // 连接
  // wsClient.value.connect()
})

onUnmounted(() => {
  // 组件卸载时关闭连接
  disconnectMqtt()
})

// 发送消息方法
const sendMessage = (message: any) => {
  wsClient.value?.send(message)
}




// //soketio实现
// const socket = ref(null);
// // 初始化Socket连接和事件监听
// const initSocket = () => {
//   if (socket.value) {
//     socket.value.removeAllListeners();
//     socket.value.disconnect();
//   }
//
//   socket.value = io(
//     `http://47.239.122.98:10068?userId=${userStore.userInfo.userId}&token=123456`,
//     {
//       transports: ["websocket", "xhr-polling", "jsonp-polling"],
//       reconnection: true,
//       reconnectionAttempts: 5,
//       reconnectionDelay: 1000,
//       timeout: 1000,
//       autoConnect: true,
//       pingInterval: 1000,
//       pingTimeout: 1000,
//     }
//   );
//
//   // 连接相关事件
//   socket.value.on("connect", () => {
//     // output(
//     //   '<span class="connect-msg">Client has connected to the server!</span>'
//     // );
//     //console.log("Socket connected");
//   });
//
//   socket.value.on("disconnect", () => {
//     //console.log("Socket disconnected");
//   });
//
//   socket.value.on("connect_error", (error) => {
//     console.error("Connection error:", error);
//   });
//
//
//   socket.value.on("toUser", (socketMessage) => {
//      // console.info("toUser:", socketMessage);
//     socketMessage=JSON.parse(socketMessage);
//     console.info("ws接收消息原报文:", socketMessage);
//
//
//     // 如果是账号相关事件
//     if (['USERUP', 'USERDOWN', 'USERBAN', 'USERCONFLICT',
//       'USERMOVEOUT', 'USERMOVEIN', 'PROFILESYNC'].includes(socketMessage.EventName)) {
//
//       const convertedMessage =   chatStore.handleAccountEvent(socketMessage)
//       console.info("ws接收消息转前端报文--账号相关:", convertedMessage);
//     }
//
//
//     //新消息接收
//     if(socketMessage.EventName=='MSGNEW'||socketMessage.EventName=='MSGSYNC'){
//       // 转换消息
//       const convertedMessage = chatWindowStore.convertSocketMessage(socketMessage);
//       console.info("ws接收消息转前端报文--消息相关:", convertedMessage);
//        // console.info("toUser.convertedMessage:", convertedMessage);
//       // 添加到消息列表
//       chatWindowStore.addMessageBySoket(convertedMessage);
//       // console.info("toUser.addMessage:", convertedMessage);
//
//     }
//
//     //消息已读事件
//     if(socketMessage.EventName=='MSGREAD'){
//       // 转换消息
//       // const convertedMessage = chatWindowStore.convertSocketMessage(socketMessage);
//       //
//       // console.info("toUser.convertedMessage:", convertedMessage);
//       console.info("ws接收消息转前端报文--消息客户已读回执相关:", socketMessage);
//       // 添加到消息列表
//       chatWindowStore.handleMessageRead(socketMessage);
//       // console.info("toUser.addMessage:", convertedMessage);
//
//     }
//
//   });
//
//   socket.value.on("reconnect_attempt", (attemptNumber) => {
//     //console.log("Reconnection attempt:", attemptNumber);
//   });
//
//   socket.value.on("reconnect", (attemptNumber) => {
//     //console.log("Reconnected:", attemptNumber);
//   });
//
//   // // 业务事件监听
//   // socket.value.on("push_data_event", (data) => {
//   //   const item = subList.value.find((d) => d.key === "push_data_event");
//   //   if (item?.isSub) {
//   //     output(data);
//   //   }
//   // });
//   // // 初始化订阅
//   // subList.value.push({ key: "push_data_event", isSub: true });
//   //
//   // socket.value.on("/mass/toAll", (data) => {
//   //   const item = subList.value.find((d) => d.key === "/mass/toAll");
//   //   if (item?.isSub) {
//   //     output(data);
//   //   }
//   // });
//   // // 初始化群发订阅
//   // subList.value.push({ key: "/mass/toAll", isSub: true });
// };

// 生命周期钩子
// onMounted(() => {
//   initSocket();
// });


</script>

<template>
  <BasicLayout @clear-preferences-and-logout="handleLogout">

    <template #user-dropdown>
      <UserDropdown :avatar :menus :text="userStore.userInfo?.realName" :description="userStore.userInfo?.rolesName"
        @logout="handleLogout" />
      <!--       tag-text="Pro"-->
    </template>
    <!--    <template #notification>-->
    <!--      <Notification-->
    <!--        :dot="showDot"-->
    <!--        :notifications="notifications"-->
    <!--        @clear="handleNoticeClear"-->
    <!--        @make-all="handleMakeAll"-->
    <!--      />-->
    <!--    </template>-->
    <template #extra>
      <AuthenticationLoginExpiredModal v-model:open="accessStore.loginExpired" :avatar>
        <LoginForm />
      </AuthenticationLoginExpiredModal>
    </template>
    <template #lock-screen>
      <LockScreen :avatar @to-login="handleLogout" />
    </template>
    <CustomCallModal :auto-close-delay="30000" />
  </BasicLayout>
</template>
