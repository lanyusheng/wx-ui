import mqtt from 'mqtt'


// =====================
// 配置参数
// =====================

// 默认 MQTT 服务器地址
const defaultConnectUrl = 'ws://47.239.141.200:8083/mqtt'

// 当前用户ID
let userId = ''

// 新增：是否是管理员标识
let isSupervisor = false

// 新增：管理员订阅的客服ID数组缓存
let supervisorSubscribedAgentIds: string[] = []

// 新增：管理员消息处理器
const supervisorMessageHandlers: Set<MessageHandler> = new Set()

/**
 * 管理员订阅多个客服频道
 * @param agentIds 客服ID数组
 */
export function subscribeToAgents(agentIds: string[]) {
  if (!client) {
    console.log('mqtt:客户端未连接，无法订阅')
    return
  }

  // 缓存客服ID数组
  supervisorSubscribedAgentIds = [...agentIds]

  // 循环订阅每个客服的频道
  agentIds.forEach(agentId => {
    const topic = `${mqttTopicPrefix}${agentId}`
    client?.subscribe(topic, { qos: 1 }, (err) => {
      if (err) {
        console.log(`管理员订阅客服-${agentId}-主题失败`, err)
      } else {
        console.log(`管理员订阅客服-${agentId}-主题成功`)
      }
    })
  })
}


/**
 * 管理员监听消息
 * @param handler 消息处理函数
 * @returns 取消监听的函数
 */
export function onSupervisorMessage(handler: MessageHandler): () => void {
  supervisorMessageHandlers.add(handler)
  return () => supervisorMessageHandlers.delete(handler)
}

// MQTT 连接选项
const options: IClientOptions = {
  clientId: '',
  protocolVersion: 5,           // 指定使用 MQTT 5.0
  //clean: true => Clean Start/Clean Session = true（每次全新会话，不保留历史订阅和消息）
  // clean: false => Clean Start/Clean Session = false（持久会话，断线重连可收到离线消息）
  clean: false,
  properties: {
    sessionExpiryInterval: 1800 // 单位：秒，这里是1小时 如果在一个小时之内链接上了 会收到这1个小时之内的 该会话的消息
  },
  username: '', // 如有需要可传
  password: '', // 如有需要可传
  reconnectPeriod: 2000, // 断线重连间隔（毫秒）
  connectTimeout: 10 * 1000, // 连接超时时间（毫秒）
}
// 普通消息：只有持久会话（clean: false）+ QoS 1/2 + session 未过期时，才会缓存，缓存时长=会话时长。
// Retain 消息：只保存最后一条，直到被新消息覆盖或清除。
// 没有订阅者时：普通消息直接丢弃，retain 消息保留。
// {
//   protocolVersion: 5, // 使用 MQTT 5.0 协议
//     clientId: 'myClientId', // 客户端唯一标识，建议每个客户端不同
//   username: 'user1', // 用户名（可选，需服务端支持认证时填写）
//   password: 'pass123', // 密码（可选，需服务端支持认证时填写）
//   clean: true, // 是否清除会话（MQTT 5.0 推荐用 cleanStart，但 clean 兼容性更好）
//   keepalive: 60, // 心跳包间隔（秒），客户端与服务端保持连接的最大空闲时间
//   reconnectPeriod: 1000, // 断线重连间隔（毫秒），如 1000 表示1秒重连一次
//   connectTimeout: 30 * 1000, // 连接超时时间（毫秒），如 30秒未连接则超时
//
//   // MQTT 5.0 新增连接属性
//   properties: {
//   sessionExpiryInterval: 60, // 会话过期时间（秒），0为断开即清除会话
//     receiveMaximum: 20, // 服务端允许的最大未确认消息数
//     maximumPacketSize: 1048576, // 最大报文大小（字节），如 1MB
//     topicAliasMaximum: 10, // 主题别名最大数量
//     requestResponseInformation: true, // 请求服务端返回响应信息
//     requestProblemInformation: true // 请求服务端返回问题信息
// },
//
//   // 遗嘱消息配置（客户端异常断开时服务端自动发布）
//   will: {
//     topic: 'offline', // 遗嘱消息发布的主题
//       payload: 'Client offline', // 遗嘱消息内容
//       qos: 1, // 遗嘱消息的 QoS 等级
//       retain: false, // 是否保留遗嘱消息
//       properties: {
//       willDelayInterval: 10 // 遗嘱消息延迟发送时间（秒）
//     }
//   }
// }



// MQTT 客户端实例
let client: MqttClient | null = null

type MessageHandler = (topic: string, payload: any) => void
const messageHandlers: Set<MessageHandler> = new Set()

/**
 * 初始化MQTT连接
 * @param _userId 当前用户ID
 * @param username 用户名（可选）
 * @param password 密码（可选）
 * @param connectUrl MQTT服务器地址（可选）
 */
export function initMqtt(
  _userId: string,
  username?: string,
  password?: string,
  connectUrl?: string,
_isSupervisor?: boolean,
  agentIds?:boolean,
  mqttTopicPrefix
) {
  userId = _userId
  isSupervisor = _isSupervisor?true:false
  // 缓存客服ID数组
  supervisorSubscribedAgentIds = agentIds?[...agentIds]:[]
  // options.clientId = `client_${userId}_${Math.random().toString(16).substr(2, 8)}`
  if(!localStorage.getItem("clientId"+userId)){
    localStorage.setItem("clientId"+userId,`${userId}_${Date.now()}`)
  }
  options.clientId = localStorage.getItem("clientId"+userId);
  if (username) options.username = username
  if (password) options.password = password

  // 支持外部传入 connectUrl，否则用默认
  const url = connectUrl || defaultConnectUrl

  client = mqtt.connect(url, options)

  if(isSupervisor){
    client.on('connect', () => {
      // 循环订阅每个客服的频道
      supervisorSubscribedAgentIds.forEach(agentId => {
        const topic = `${mqttTopicPrefix}${agentId}`
        client?.subscribe(topic, { qos: 1 }, (err) => {
          if (err) {
            console.log(`管理员订阅客服-${agentId}-主题失败`, err)
          } else {
            console.log(`管理员订阅客服-${agentId}-主题成功`)
          }
        })
      })
    })



  }else {
    client.on('connect', () => {
      console.log('mqtt:连接成功')
      client?.subscribe(`${mqttTopicPrefix}${userId}`, { qos: 1 }, (err) => {
        if (err) {
          console.log(`用户-${`${mqttTopicPrefix}${userId}`}-主题订阅失败`, err)
        } else {
          console.log( `用户-${`${mqttTopicPrefix}${userId}`}-主题订阅成功`)
        }
      })
    })
  }


  client.on('reconnect', () => {
    console.log('mqtt:正在重连...')
  })

  client.on('error', (error) => {
    console.log('mqtt:连接失败:', error)
  })

  client.on('close', () => {
    console.log('mqtt:连接关闭')
  })

  client.on('message', (topic, message) => {
    let payload: any
    try {
      payload = JSON.parse(message.toString())
    } catch {
      payload = message.toString()
    }
    // 如果是管理员，检查是否来自订阅的客服频道
    if (isSupervisor && supervisorSubscribedAgentIds.length > 0) {
      // 提取匹配的客服ID
      const matchedAgentId = supervisorSubscribedAgentIds.find(agentId =>
        topic.includes(`${mqttTopicPrefix}${agentId}`)
      )

      if (matchedAgentId) {
        console.log('管理员收到消息收到来自客服的消息，客服ID:', matchedAgentId)
        // 分发给管理员消息处理器
        supervisorMessageHandlers.forEach(handler => handler(topic, payload,matchedAgentId))
      }
    }

    // 打印收到的消息
    console.log('收到消息:', topic, payload)
    messageHandlers.forEach(handler => handler(topic, payload))
  })
}

export function onMqttMessage(handler: MessageHandler): () => void {
  messageHandlers.add(handler)
  return () => messageHandlers.delete(handler)
}

export function sendMessage(toUserId: string, payload: any) {
  if (!client) return
  client.publish(
    `${mqttTopicPrefix}${toUserId}`,
    typeof payload === 'string' ? payload : JSON.stringify(payload),
    { qos: 2 }
  )
}

export function disconnectMqtt() {
  if (client) {
    client.end()
    client = null
    messageHandlers.clear()
    // 新增：清理管理员相关数据
    supervisorMessageHandlers.clear()
    supervisorSubscribedAgentIds = []
  }
}

export { client }

// 3. 说明
// initMqtt：初始化连接，支持传入自定义 connectUrl。
// onMqttMessage：注册消息回调，返回一个取消注册的方法，组件卸载时记得调用。
// sendMessage：发送消息到指定用户。
// disconnectMqtt：断开连接，组件卸载时调用，防止内存泄漏。
// 这样你就可以在任何 Vue 组件中灵活使用你的 mqtt 工具类了！
// 如需多端、批量订阅、动态切换 connectUrl 等场景，也可以用同样的方式扩展。
//使用demo
// <script setup lang="ts">
// import { ref, onMounted, onUnmounted } from 'vue'
// import { initMqtt, onMqttMessage, sendMessage, disconnectMqtt } from '@/utils/mqttService'
//
// // 你的用户ID
// const userId = 'userA'
//
// // 消息列表
// const messages = ref<{ topic: string, payload: any }[]>([])
//
// // 1. 初始化连接（可选传 connectUrl，默认用工具类里的）
// onMounted(() => {
//   // 只传 userId，使用默认 connectUrl
//   initMqtt(userId)
//   // 或者自定义 connectUrl
//   // initMqtt(userId, undefined, undefined, 'ws://your.mqtt.server:port/mqtt')
//
//   // 2. 注册消息回调
//   offMessage = onMqttMessage((topic, payload) => {
//     messages.value.push({ topic, payload })
//     console.log('收到消息', topic, payload)
//   })
// })
//
// // 3. 发送消息
// function sendToUserB() {
//   sendMessage('userB', {
//     type: 'private',
//     sessionId: 'xxx',
//     text: '你好，B！'
//   })
// }
//
// // 4. 组件卸载时断开连接和取消回调
// let offMessage: (() => void) | undefined
// onUnmounted(() => {
//   disconnectMqtt()
//   offMessage && offMessage()
// })
// </script>


// <script setup lang="ts">
// import { ref, onMounted, onUnmounted } from 'vue'
// import {
//   initMqtt,
//   onMqttMessage,
//   sendMessage,
//   disconnectMqtt,
//   subscribeToAgents,
//   onSupervisorMessage
// } from '@/utils/mqttService'
//
// // 管理员用户ID
// const supervisorId = 'supervisor001'
// const isSupervisor = true // 标识是管理员
//
// // 客服ID数组（从后端获取）
// const agentIds = ['agent001', 'agent002', 'agent003']
//
// // 管理员收到的消息列表
// const supervisorMessages = ref<{ topic: string, payload: any, agentId: string }[]>([])
//
// onMounted(() => {
//   // 初始化连接，传入管理员标识
//   initMqtt(supervisorId, isSupervisor)
//
//   // 管理员订阅多个客服频道
//   subscribeToAgents(agentIds)
//
//   // 注册管理员消息回调
//   offSupervisorMessage = onSupervisorMessage((topic, payload) => {
//     // 从主题中提取客服ID
//     const agentId = topic.split('/').pop() || 'unknown'
//     supervisorMessages.value.push({ topic, payload, agentId })
//     console.log('管理员收到客服消息:', topic, payload, '来自客服:', agentId)
//   })
// })
//
// let offSupervisorMessage: (() => void) | undefined
//
// onUnmounted(() => {
//   disconnectMqtt()
//   offSupervisorMessage && offSupervisorMessage()
// })
// </script>
